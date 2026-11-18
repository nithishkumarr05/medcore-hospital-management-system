import { OTSchedule } from '../models/OperationTheatre.js';

export const getOTSchedules = async (req, res) => {
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;

  const schedules = await OTSchedule.find(query)
    .populate('patient', 'firstName lastName mrn dateOfBirth gender bloodGroup')
    .populate('leadSurgeon', 'name specialty')
    .populate('anesthetist', 'name')
    .sort({ scheduledStartTime: 1 });

  res.json({ success: true, count: schedules.length, data: schedules });
};

export const createOTSchedule = async (req, res) => {
  const schedule = await OTSchedule.create({
    ...req.body,
    hospital: req.hospitalId || req.body.hospital
  });
  res.status(201).json({ success: true, data: schedule });
};

export const updateOTStatus = async (req, res) => {
  const { id } = req.params;
  const schedule = await OTSchedule.findByIdAndUpdate(id, req.body, { new: true });
  res.json({ success: true, data: schedule });
};
