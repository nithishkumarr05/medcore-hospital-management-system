import { Patient } from '../models/Patient.js';
import { Encounter } from '../models/Encounter.js';
import { Admission } from '../models/Admission.js';
import { LabOrder } from '../models/LabTest.js';
import { Invoice } from '../models/Invoice.js';
import { Appointment } from '../models/Appointment.js';
import { emitRealtimeEvent } from '../utils/eventBus.js';

// Generate Sequential MRN e.g. GP-2026-0001
const generateMRN = async (hospitalId) => {
  const count = await Patient.countDocuments();
  const year = new Date().getFullYear();
  return `GP-${year}-${String(count + 1).padStart(4, '0')}`;
};

// Resolve the Patient record linked to an authenticated PATIENT user
const findPatientForUser = async (user) => {
  if (!user) return null;
  const conditions = [];
  if (user.email) conditions.push({ email: user.email.toLowerCase() });
  if (user.phone) conditions.push({ phone: user.phone });
  if (conditions.length === 0) return null;
  return Patient.findOne({ $or: conditions });
};

// Build full longitudinal timeline for a patient
const buildPatientTimeline = async (patientId) => {
  const [encounters, admissions, labOrders, invoices, appointments] = await Promise.all([
    Encounter.find({ patient: patientId }).populate('doctor', 'name specialty').sort({ encounterDate: -1 }),
    Admission.find({ patient: patientId }).populate('ward bed admittingDoctor', 'name bedNumber specialty').sort({ admissionDate: -1 }),
    LabOrder.find({ patient: patientId }).populate('tests.test doctor', 'name specialty').sort({ createdAt: -1 }),
    Invoice.find({ patient: patientId }).sort({ createdAt: -1 }),
    Appointment.find({ patient: patientId }).populate('doctor', 'name specialty').populate('department', 'name').sort({ appointmentDate: -1, tokenNumber: -1 })
  ]);

  return {
    encounters,
    admissions,
    labOrders,
    invoices,
    appointments
  };
};

// @desc    Get authenticated patient's own portal data & longitudinal timeline
// @route   GET /api/v1/patients/my/portal
export const getMyPortal = async (req, res) => {
  let patient = null;

  if (req.user.role === 'PATIENT') {
    patient = await findPatientForUser(req.user);
  } else if (req.query.patientId) {
    patient = await Patient.findById(req.query.patientId);
  } else {
    // Admin/Staff preview fallback
    const query = req.hospitalId ? { hospital: req.hospitalId } : {};
    patient = await Patient.findOne(query).sort({ createdAt: 1 });
  }

  if (!patient) {
    return res.status(404).json({
      success: false,
      message: 'No patient profile linked to this account.'
    });
  }

  const timeline = await buildPatientTimeline(patient._id);

  res.json({
    success: true,
    data: {
      patient,
      timeline
    }
  });
};

export const getPatients = async (req, res) => {
  // Privacy guard: PATIENT role can only retrieve their own record
  if (req.user?.role === 'PATIENT') {
    const myPatient = await findPatientForUser(req.user);
    return res.json({
      success: true,
      total: myPatient ? 1 : 0,
      page: 1,
      pages: 1,
      data: myPatient ? [myPatient] : []
    });
  }

  const { search, bloodGroup, limit = 50, page = 1 } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;

  if (search) {
    query.$or = [
      { mrn: { $regex: search, $options: 'i' } },
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } }
    ];
  }

  if (bloodGroup) {
    query.bloodGroup = bloodGroup;
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Patient.countDocuments(query);
  const patients = await Patient.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  res.json({
    success: true,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: patients
  });
};

export const getPatientById = async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) {
    return res.status(404).json({ success: false, message: 'Patient record not found' });
  }

  // Ownership check for PATIENT role
  if (req.user?.role === 'PATIENT') {
    const emailMatch = req.user.email && patient.email && patient.email.toLowerCase() === req.user.email.toLowerCase();
    const phoneMatch = req.user.phone && patient.phone && patient.phone === req.user.phone;
    if (!emailMatch && !phoneMatch) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own medical records.'
      });
    }
  }

  const timeline = await buildPatientTimeline(patient._id);

  res.json({
    success: true,
    data: {
      patient,
      timeline
    }
  });
};

export const createPatient = async (req, res) => {
  const hospital = req.hospitalId || req.body.hospital;
  
  // Duplicate check by phone + DOB or National ID
  const duplicate = await Patient.findOne({
    $or: [
      { phone: req.body.phone, firstName: req.body.firstName },
      ...(req.body.nationalIdNumber ? [{ nationalIdNumber: req.body.nationalIdNumber }] : [])
    ]
  });

  if (duplicate) {
    return res.status(409).json({
      success: false,
      message: `A patient with matching credentials already exists (MRN: ${duplicate.mrn}, Name: ${duplicate.firstName} ${duplicate.lastName}).`,
      existingPatient: duplicate
    });
  }

  const mrn = await generateMRN(hospital);
  const patient = await Patient.create({
    ...req.body,
    hospital,
    mrn,
    registeredBy: req.user?._id
  });

  emitRealtimeEvent('patients', { action: 'CREATED', mrn: patient.mrn });

  res.status(201).json({ success: true, data: patient });
};

export const updatePatient = async (req, res) => {
  const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!patient) {
    return res.status(404).json({ success: false, message: 'Patient not found' });
  }
  emitRealtimeEvent('patients', { action: 'UPDATED', patientId: patient._id });
  res.json({ success: true, data: patient });
};
