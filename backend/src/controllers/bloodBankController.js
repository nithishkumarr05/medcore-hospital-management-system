import { BloodUnit } from '../models/BloodBank.js';

export const getBloodUnits = async (req, res) => {
  const { bloodGroup, status } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  if (bloodGroup) query.bloodGroup = bloodGroup;
  if (status) query.status = status;

  const units = await BloodUnit.find(query).populate('issuedToPatient', 'firstName lastName mrn');
  res.json({ success: true, count: units.length, data: units });
};

export const registerBloodUnit = async (req, res) => {
  const count = await BloodUnit.countDocuments();
  const unitNumber = `BLD-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

  const unit = await BloodUnit.create({
    ...req.body,
    hospital: req.hospitalId || req.body.hospital,
    unitNumber
  });

  res.status(201).json({ success: true, data: unit });
};

export const issueBloodUnit = async (req, res) => {
  const { id } = req.params;
  const { patientId } = req.body;

  const unit = await BloodUnit.findById(id);
  if (!unit) return res.status(404).json({ success: false, message: 'Blood unit not found' });

  unit.status = 'ISSUED';
  unit.issuedToPatient = patientId;
  unit.issuedAt = new Date();
  await unit.save();

  res.json({ success: true, message: `Blood unit ${unit.unitNumber} issued to patient`, data: unit });
};
