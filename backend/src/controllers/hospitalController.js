import { Hospital, Branch, Department } from '../models/Hospital.js';
import { Ward, Bed } from '../models/Ward.js';
import { emitRealtimeEvent } from '../utils/eventBus.js';

// Hospitals
export const getHospitals = async (req, res) => {
  const hospitals = await Hospital.find();
  res.json({ success: true, count: hospitals.length, data: hospitals });
};

export const createHospital = async (req, res) => {
  const hospital = await Hospital.create(req.body);
  res.status(201).json({ success: true, data: hospital });
};

// Departments
export const getDepartments = async (req, res) => {
  const filter = {};
  if (req.hospitalId) filter.hospital = req.hospitalId;
  const departments = await Department.find(filter).populate('headOfDepartment', 'name specialty');
  res.json({ success: true, count: departments.length, data: departments });
};

export const createDepartment = async (req, res) => {
  const data = { ...req.body, hospital: req.hospitalId || req.body.hospital };
  const department = await Department.create(data);
  res.status(201).json({ success: true, data: department });
};

// Wards & Beds
export const getWards = async (req, res) => {
  const filter = {};
  if (req.hospitalId) filter.hospital = req.hospitalId;
  const wards = await Ward.find(filter);
  res.json({ success: true, count: wards.length, data: wards });
};

export const createWard = async (req, res) => {
  const data = { ...req.body, hospital: req.hospitalId || req.body.hospital };
  const ward = await Ward.create(data);
  res.status(201).json({ success: true, data: ward });
};

export const getBeds = async (req, res) => {
  const filter = {};
  if (req.hospitalId) filter.hospital = req.hospitalId;
  if (req.query.ward) filter.ward = req.query.ward;
  if (req.query.status) filter.status = req.query.status;

  const beds = await Bed.find(filter).populate('ward', 'name type chargePerDay floor').populate({
    path: 'currentAdmission',
    populate: { path: 'patient', select: 'firstName lastName mrn gender' }
  });

  res.json({ success: true, count: beds.length, data: beds });
};

export const updateBedStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const bed = await Bed.findByIdAndUpdate(id, { status }, { new: true });
  emitRealtimeEvent('beds', { action: 'STATUS_UPDATED', bedId: id, status });
  res.json({ success: true, data: bed });
};
