import { RadiologyOrder } from '../models/LabTest.js';

const generateRadOrderNumber = async () => {
  const count = await RadiologyOrder.countDocuments();
  const year = new Date().getFullYear();
  return `RAD-${year}-${String(count + 1).padStart(4, '0')}`;
};

export const getRadiologyOrders = async (req, res) => {
  const { status, patientId, modality } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  if (status) query.status = status;
  if (patientId) query.patient = patientId;
  if (modality) query.modality = modality;

  const orders = await RadiologyOrder.find(query)
    .populate('patient', 'firstName lastName mrn dateOfBirth gender phone')
    .populate('doctor', 'name specialty')
    .populate('technician', 'name')
    .populate('reportedBy', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: orders.length, data: orders });
};

export const createRadiologyOrder = async (req, res) => {
  const orderNumber = await generateRadOrderNumber();
  const dicomAccessionNumber = `ACC-${Date.now().toString().slice(-8)}`;

  const order = await RadiologyOrder.create({
    ...req.body,
    hospital: req.hospitalId || req.body.hospital,
    doctor: req.user._id,
    orderNumber,
    dicomAccessionNumber,
    status: 'ORDERED'
  });

  res.status(201).json({ success: true, data: order });
};

export const updateRadiologyStudy = async (req, res) => {
  const { id } = req.params;
  const { findings, impression, status } = req.body;

  const update = {
    findings,
    impression,
    status: status || 'REPORTED',
    reportedBy: req.user._id,
    reportedAt: new Date()
  };

  const order = await RadiologyOrder.findByIdAndUpdate(id, update, { new: true })
    .populate('patient', 'firstName lastName mrn');

  res.json({ success: true, data: order });
};
