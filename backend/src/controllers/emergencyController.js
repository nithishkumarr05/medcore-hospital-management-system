import { Emergency } from '../models/Emergency.js';
import { emitRealtimeEvent } from '../utils/eventBus.js';

const generateEmergencyNumber = async () => {
  const count = await Emergency.countDocuments();
  const year = new Date().getFullYear();
  return `EM-${year}-${String(count + 1).padStart(4, '0')}`;
};

export const getEmergencies = async (req, res) => {
  const { status, priority } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  if (status) query.status = status;
  if (priority) query.triagePriority = priority;

  const emergencies = await Emergency.find(query)
    .populate('patient', 'firstName lastName mrn dateOfBirth gender bloodGroup phone allergies')
    .populate('attendingDoctor', 'name specialty')
    .sort({ triagePriority: 1, arrivalTime: -1 });

  res.json({ success: true, count: emergencies.length, data: emergencies });
};

export const createEmergency = async (req, res) => {
  const hospital = req.hospitalId || req.body.hospital;
  const caseNumber = await generateEmergencyNumber();

  const emergency = await Emergency.create({
    ...req.body,
    hospital,
    caseNumber
  });

  emitRealtimeEvent('emergency', { action: 'CREATED', caseNumber: emergency.caseNumber });

  res.status(201).json({ success: true, data: emergency });
};

export const updateEmergency = async (req, res) => {
  const emergency = await Emergency.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!emergency) return res.status(404).json({ success: false, message: 'Emergency case not found' });
  emitRealtimeEvent('emergency', { action: 'UPDATED', emergencyId: emergency._id });
  res.json({ success: true, data: emergency });
};
