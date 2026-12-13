import { Encounter } from '../models/Encounter.js';
import { Appointment } from '../models/Appointment.js';
import { LabOrder, LabTest } from '../models/LabTest.js';
import { RadiologyOrder } from '../models/LabTest.js';
import { emitRealtimeEvent } from '../utils/eventBus.js';

export const getEncounters = async (req, res) => {
  const { patientId, doctorId } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  if (patientId) query.patient = patientId;
  if (doctorId) query.doctor = doctorId;

  const encounters = await Encounter.find(query)
    .populate('patient', 'firstName lastName mrn dateOfBirth gender bloodGroup allergies chronicConditions')
    .populate('doctor', 'name specialty')
    .populate('labOrders')
    .populate('radiologyOrders')
    .sort({ encounterDate: -1 });

  res.json({ success: true, count: encounters.length, data: encounters });
};

export const createEncounter = async (req, res) => {
  const hospital = req.hospitalId || req.body.hospital;
  const doctor = req.user._id;

  const encounter = await Encounter.create({
    ...req.body,
    hospital,
    doctor
  });

  // If tied to an appointment, mark appointment as completed
  if (req.body.appointment) {
    await Appointment.findByIdAndUpdate(req.body.appointment, { status: 'COMPLETED' });
    emitRealtimeEvent('appointments', { action: 'COMPLETED', appointmentId: req.body.appointment });
  }

  emitRealtimeEvent('consultations', { action: 'CREATED', encounterId: encounter._id });

  res.status(201).json({ success: true, data: encounter });
};

export const getEncounterById = async (req, res) => {
  const encounter = await Encounter.findById(req.params.id)
    .populate('patient')
    .populate('doctor', 'name specialty qualification licenseNumber')
    .populate('labOrders')
    .populate('radiologyOrders');

  if (!encounter) {
    return res.status(404).json({ success: false, message: 'Encounter not found' });
  }

  res.json({ success: true, data: encounter });
};
