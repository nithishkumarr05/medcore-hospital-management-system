import mongoose from 'mongoose';
import { Appointment } from '../models/Appointment.js';
import { addJob } from '../queues/queueService.js';
import { Patient } from '../models/Patient.js';
import { User } from '../models/User.js';
import { Hospital, Department } from '../models/Hospital.js';
import { emitRealtimeEvent } from '../utils/eventBus.js';
import { createUnpaidInvoice } from '../utils/invoiceHelper.js';

// Helper to resolve Patient document for an authenticated PATIENT user
const resolvePatientForUser = async (user) => {
  if (!user) return null;
  const conditions = [];
  if (user.email) conditions.push({ email: user.email.toLowerCase() });
  if (user.phone) conditions.push({ phone: user.phone });
  if (conditions.length === 0) return null;
  return Patient.findOne({ $or: conditions });
};

// Helper to compute next token number for a doctor on a specific date
const getNextTokenNumber = async (hospital, doctorId, appointmentDate) => {
  const startOfDay = new Date(appointmentDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(appointmentDate);
  endOfDay.setHours(23, 59, 59, 999);

  const existingCount = await Appointment.countDocuments({
    hospital,
    doctor: doctorId,
    appointmentDate: { $gte: startOfDay, $lte: endOfDay }
  });

  return existingCount + 1;
};

// @desc    Public read-only live OPD Token Display Board (Privacy-Safe)
// @route   GET /api/v1/appointments/public/token-board
export const getPublicTokenBoard = async (req, res) => {
  const { doctorId, date } = req.query;

  const baseQuery = {};
  if (doctorId) baseQuery.doctor = doctorId;

  const targetDate = date ? new Date(date) : new Date();
  const start = new Date(targetDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(targetDate);
  end.setHours(23, 59, 59, 999);

  let appointments = await Appointment.find({
    ...baseQuery,
    appointmentDate: { $gte: start, $lte: end }
  })
    .populate('patient', 'firstName lastName mrn')
    .populate('doctor', 'name specialty consultationFee')
    .populate('department', 'name')
    .sort({ tokenNumber: 1, appointmentDate: 1 });

  let queueMode = 'TODAY';

  if (!date && appointments.length === 0) {
    appointments = await Appointment.find({
      ...baseQuery,
      status: { $in: ['IN_CONSULTATION', 'CHECKED_IN', 'SCHEDULED', 'COMPLETED'] }
    })
      .populate('patient', 'firstName lastName mrn')
      .populate('doctor', 'name specialty consultationFee')
      .populate('department', 'name')
      .sort({ appointmentDate: -1, tokenNumber: 1 })
      .limit(25);
    queueMode = 'LATEST';
  }

  const sanitized = appointments.map((appt) => {
    const first = appt.patient?.firstName || 'Patient';
    const lastInitial = appt.patient?.lastName ? `${appt.patient.lastName.charAt(0)}.` : '';
    return {
      _id: appt._id,
      tokenNumber: appt.tokenNumber,
      slotTime: appt.slotTime,
      type: appt.type,
      status: appt.status,
      appointmentDate: appt.appointmentDate,
      patientDisplay: `${first} ${lastInitial}`.trim(),
      mrn: appt.patient?.mrn || '',
      doctor: appt.doctor ? {
        _id: appt.doctor._id,
        name: appt.doctor.name,
        specialty: appt.doctor.specialty,
        consultationFee: appt.doctor.consultationFee
      } : null,
      department: appt.department ? {
        _id: appt.department._id,
        name: appt.department.name
      } : null
    };
  });

  const doctors = await User.find({ role: 'DOCTOR', status: 'ACTIVE' })
    .select('name specialty consultationFee')
    .populate('department', 'name');

  res.json({
    success: true,
    queueMode,
    updatedAt: new Date().toISOString(),
    doctors,
    data: sanitized
  });
};

// @desc    Public Landing Page OPD Appointment Booking (saves directly to MongoDB)
// @route   POST /api/v1/appointments/public/book
export const createPublicAppointment = async (req, res) => {
  try {
    const {
      patientName,
      phone,
      email,
      doctorId,
      doctorName,
      department,
      appointmentDate,
      slotTime,
      reason
    } = req.body;

    if (!patientName || !phone || !appointmentDate || !slotTime) {
      return res.status(400).json({
        success: false,
        message: 'Patient name, mobile phone number, date, and time slot are required.'
      });
    }

    const hospitalDoc = await Hospital.findOne();
    if (!hospitalDoc) {
      return res.status(500).json({ success: false, message: 'Hospital master record not initialized.' });
    }
    const hospitalId = hospitalDoc._id;

    // Resolve target doctor from ObjectId, name, or department fallback
    let doc = null;
    if (doctorId && mongoose.Types.ObjectId.isValid(doctorId)) {
      doc = await User.findOne({ _id: doctorId, role: 'DOCTOR' }).populate('department');
    }
    if (!doc && doctorName) {
      const cleanDocName = doctorName.replace(/\s*\(.*?\)\s*/g, '').trim();
      doc = await User.findOne({
        role: 'DOCTOR',
        name: { $regex: cleanDocName, $options: 'i' }
      }).populate('department');
    }
    if (!doc && department) {
      const deptDoc = await Department.findOne({
        hospital: hospitalId,
        name: { $regex: department, $options: 'i' }
      });
      if (deptDoc) {
        doc = await User.findOne({ role: 'DOCTOR', department: deptDoc._id }).populate('department');
      }
    }
    if (!doc) {
      doc = await User.findOne({ role: 'DOCTOR', status: 'ACTIVE' }).populate('department');
    }

    if (!doc) {
      return res.status(404).json({ success: false, message: 'No active consultant doctor available.' });
    }

    // Find existing patient by phone/email or create a new MPI Patient record
    const cleanPhone = phone.trim();
    const cleanEmail = email ? email.toLowerCase().trim() : '';

    let patientDoc = await Patient.findOne({
      $or: [
        { phone: cleanPhone },
        ...(cleanEmail ? [{ email: cleanEmail }] : [])
      ]
    });

    let isNewPatient = false;
    if (!patientDoc) {
      const parts = patientName.trim().split(/\s+/);
      const firstName = parts[0] || 'Patient';
      const lastName = parts.slice(1).join(' ') || 'Visitor';
      const count = await Patient.countDocuments();
      const year = new Date().getFullYear();
      const mrn = `GP-${year}-${String(count + 1).padStart(4, '0')}`;

      patientDoc = await Patient.create({
        hospital: hospitalId,
        mrn,
        firstName,
        lastName,
        dateOfBirth: new Date('1995-01-01'),
        gender: 'OTHER',
        bloodGroup: 'UNKNOWN',
        phone: cleanPhone,
        ...(cleanEmail ? { email: cleanEmail } : {}),
        status: 'ACTIVE'
      });
      isNewPatient = true;
    }

    const tokenNumber = await getNextTokenNumber(hospitalId, doc._id, appointmentDate);
    const consultationFee = doc.consultationFee || 500;

    const appointment = await Appointment.create({
      hospital: hospitalId,
      patient: patientDoc._id,
      doctor: doc._id,
      department: doc.department?._id || doc.department,
      appointmentDate: new Date(appointmentDate),
      slotTime,
      tokenNumber,
      type: 'ONLINE',
      reason: reason || `Online OPD booking (${department || doc.specialty || 'Consultation'})`,
      consultationFee,
      status: 'SCHEDULED'
    });

    if (consultationFee > 0) {
      await createUnpaidInvoice({
        hospital: hospitalId,
        patient: patientDoc._id,
        type: 'OPD',
        referenceId: appointment._id.toString(),
        items: [
          {
            itemType: 'CONSULTATION',
            description: `OPD Consultation - ${doc.name} (Token #${tokenNumber})`,
            quantity: 1,
            unitPrice: consultationFee,
            totalPrice: consultationFee
          }
        ]
      });
    }

    addJob('notification-queue', 'APPOINTMENT_REMINDER', {
      patientName: `${patientDoc.firstName} ${patientDoc.lastName}`,
      doctorName: doc.name,
      slotTime,
      appointmentDate
    });

    if (isNewPatient) {
      emitRealtimeEvent('patients', { action: 'CREATED', mrn: patientDoc.mrn });
    }
    emitRealtimeEvent('appointments', {
      action: 'CREATED',
      appointmentId: appointment._id,
      tokenNumber: appointment.tokenNumber,
      doctorName: doc.name
    });

    res.status(201).json({
      success: true,
      message: `Appointment confirmed! Assigned OPD Token #${appointment.tokenNumber}`,
      data: {
        _id: appointment._id,
        tokenNumber: appointment.tokenNumber,
        mrn: patientDoc.mrn,
        patientName: `${patientDoc.firstName} ${patientDoc.lastName}`.trim(),
        doctorName: doc.name,
        specialty: doc.specialty || doc.department?.name || department || 'OPD',
        appointmentDate: appointment.appointmentDate,
        slotTime: appointment.slotTime,
        consultationFee
      }
    });
  } catch (error) {
    console.error('Public Appointment Booking Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Unable to book OPD appointment right now.'
    });
  }
};

export const getAppointments = async (req, res) => {
  const { date, doctorId, status, patientId } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  if (doctorId) query.doctor = doctorId;
  if (patientId) query.patient = patientId;
  if (status) query.status = status;

  if (req.user?.role === 'PATIENT') {
    const myPatient = await resolvePatientForUser(req.user);
    if (!myPatient) {
      return res.json({ success: true, count: 0, data: [] });
    }
    query.patient = myPatient._id;
  }

  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    query.appointmentDate = { $gte: start, $lte: end };
  }

  const appointments = await Appointment.find(query)
    .populate('patient', 'firstName lastName mrn phone gender bloodGroup')
    .populate('doctor', 'name specialty consultationFee')
    .populate('department', 'name')
    .sort({ appointmentDate: -1, tokenNumber: 1 });

  res.json({ success: true, count: appointments.length, data: appointments });
};

export const createAppointment = async (req, res) => {
  let { patient, doctor, department, appointmentDate, slotTime, type, reason } = req.body;
  let hospital = req.hospitalId || req.body.hospital;

  if (req.user?.role === 'PATIENT') {
    const myPatient = await resolvePatientForUser(req.user);
    if (!myPatient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found for your account.'
      });
    }
    patient = myPatient._id;
    hospital = hospital || myPatient.hospital;
    type = type || 'ONLINE';
  }

  if (!patient || !doctor || !appointmentDate || !slotTime) {
    return res.status(400).json({
      success: false,
      message: 'Patient, doctor, appointment date, and time slot are required.'
    });
  }

  const tokenNumber = await getNextTokenNumber(hospital, doctor, appointmentDate);

  const doc = await User.findById(doctor);
  const consultationFee = doc?.consultationFee || 500;

  const appointment = await Appointment.create({
    hospital,
    patient,
    doctor,
    department: department || doc?.department,
    appointmentDate,
    slotTime,
    tokenNumber,
    type: type || 'OPD',
    reason,
    consultationFee,
    status: 'SCHEDULED'
  });

  if (consultationFee > 0) {
    await createUnpaidInvoice({
      hospital,
      patient,
      type: 'OPD',
      referenceId: appointment._id.toString(),
      items: [
        {
          itemType: 'CONSULTATION',
          description: `OPD Consultation - ${doc?.name || 'Specialist'} (Token #${tokenNumber})`,
          quantity: 1,
          unitPrice: consultationFee,
          totalPrice: consultationFee
        }
      ]
    });
  }

  await appointment.populate([
    { path: 'doctor', select: 'name specialty consultationFee' },
    { path: 'department', select: 'name' }
  ]);

  const pat = await Patient.findById(patient);
  addJob('notification-queue', 'APPOINTMENT_REMINDER', {
    patientName: `${pat?.firstName} ${pat?.lastName}`,
    doctorName: doc?.name,
    slotTime,
    appointmentDate
  });

  emitRealtimeEvent('appointments', {
    action: 'CREATED',
    appointmentId: appointment._id,
    tokenNumber: appointment.tokenNumber
  });

  res.status(201).json({ success: true, data: appointment });
};

export const updateAppointmentStatus = async (req, res) => {
  const { id } = req.params;
  const { status, isPaid } = req.body;

  if (req.user?.role === 'PATIENT') {
    const myPatient = await resolvePatientForUser(req.user);
    const existing = await Appointment.findById(id);
    if (!existing || !myPatient || existing.patient.toString() !== myPatient._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are only allowed to manage your own appointments.'
      });
    }
    if (status !== 'CANCELLED') {
      return res.status(403).json({
        success: false,
        message: 'Patients may only cancel scheduled appointments.'
      });
    }
  }

  const update = {};
  if (status) update.status = status;
  if (isPaid !== undefined && req.user?.role !== 'PATIENT') update.isPaid = isPaid;

  const appointment = await Appointment.findByIdAndUpdate(id, update, { new: true })
    .populate('patient', 'firstName lastName mrn phone')
    .populate('doctor', 'name specialty');

  emitRealtimeEvent('appointments', {
    action: 'UPDATED',
    appointmentId: id,
    status: appointment?.status,
    tokenNumber: appointment?.tokenNumber
  });

  res.json({ success: true, data: appointment });
};
