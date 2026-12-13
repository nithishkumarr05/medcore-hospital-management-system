import { HousekeepingTask } from '../models/Housekeeping.js';
import { Bed } from '../models/Ward.js';
import { emitRealtimeEvent } from '../utils/eventBus.js';

export const getHousekeepingTasks = async (req, res) => {
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  const tasks = await HousekeepingTask.find(query).sort({ scheduledTime: -1 });
  res.json({ success: true, count: tasks.length, data: tasks });
};

export const createHousekeepingTask = async (req, res) => {
  const task = await HousekeepingTask.create({
    ...req.body,
    hospital: req.hospitalId || req.body.hospital
  });
  res.status(201).json({ success: true, data: task });
};

export const updateHousekeepingStatus = async (req, res) => {
  const { id } = req.params;
  const { status, inspectionNotes, bedId } = req.body;

  const task = await HousekeepingTask.findByIdAndUpdate(id, {
    status,
    inspectionNotes,
    ...(status === 'COMPLETED' ? { completedAt: new Date() } : {})
  }, { new: true });

  // If this was a bed turnover and completed, mark bed as AVAILABLE
  const resolvedBedId = bedId || task?.bed;
  if (resolvedBedId && status === 'COMPLETED') {
    await Bed.findByIdAndUpdate(resolvedBedId, { status: 'AVAILABLE', currentAdmission: null });
    emitRealtimeEvent('beds', { action: 'CLEANED', bedId: resolvedBedId });
  }

  res.json({ success: true, data: task });
};
