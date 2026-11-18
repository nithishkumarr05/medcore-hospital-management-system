import { Appointment } from '../models/Appointment.js';
import { addJob } from '../queues/queueService.js';
import { Patient } from '../models/Patient.js';
import { User } from '../models/User.js';

export const getAppointments = async (req, res) => {
  const { date, doctorId, status, patientId } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  if (doctorId) query.doctor = doctorId;
  if (patientId) query.patient = patientId;
  if (status) query.status = status;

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
    .sort({ tokenNumber: 1, appointmentDate: 1 });

  res.json({ success: true, count: appointments.length, data: appointments });
};

export const createAppointment = async (req, res) => {
  const { patient, doctor, department, appointmentDate, slotTime, type, reason } = req.body;
  const hospital = req.hospitalId || req.body.hospital;

  // Compute next token number for this doctor on this day
  const startOfDay = new Date(appointmentDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(appointmentDate);
  endOfDay.setHours(23, 59, 59, 999);

  const existingCount = await Appointment.countDocuments({
    hospital,
    doctor,
    appointmentDate: { $gte: startOfDay, $lte: endOfDay }
  });

  const tokenNumber = existingCount + 1;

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

  // Background queue job for appointment reminder
  const pat = await Patient.findById(patient);
  addJob('notification-queue', 'APPOINTMENT_REMINDER', {
    patientName: `${pat?.firstName} ${pat?.lastName}`,
    doctorName: doc?.name,
    slotTime,
    appointmentDate
  });

  res.status(201).json({ success: true, data: appointment });
};

export const updateAppointmentStatus = async (req, res) => {
  const { id } = req.params;
  const { status, isPaid } = req.body;

  const update = {};
  if (status) update.status = status;
  if (isPaid !== undefined) update.isPaid = isPaid;

  const appointment = await Appointment.findByIdAndUpdate(id, update, { new: true })
    .populate('patient', 'firstName lastName mrn phone')
    .populate('doctor', 'name specialty');

  res.json({ success: true, data: appointment });
};
