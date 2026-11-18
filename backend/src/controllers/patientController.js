import { Patient } from '../models/Patient.js';
import { Encounter } from '../models/Encounter.js';
import { Admission } from '../models/Admission.js';
import { LabOrder } from '../models/LabTest.js';
import { Invoice } from '../models/Invoice.js';

// Generate Sequential MRN e.g. GP-2026-0001
const generateMRN = async (hospitalId) => {
  const count = await Patient.countDocuments();
  const year = new Date().getFullYear();
  return `GP-${year}-${String(count + 1).padStart(4, '0')}`;
};

export const getPatients = async (req, res) => {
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

  // Aggregate Longitudinal Patient Timeline
  const [encounters, admissions, labOrders, invoices] = await Promise.all([
    Encounter.find({ patient: patient._id }).populate('doctor', 'name specialty').sort({ encounterDate: -1 }),
    Admission.find({ patient: patient._id }).populate('ward bed admittingDoctor', 'name bedNumber specialty').sort({ admissionDate: -1 }),
    LabOrder.find({ patient: patient._id }).populate('tests.test').sort({ createdAt: -1 }),
    Invoice.find({ patient: patient._id }).sort({ createdAt: -1 })
  ]);

  res.json({
    success: true,
    data: {
      patient,
      timeline: {
        encounters,
        admissions,
        labOrders,
        invoices
      }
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

  res.status(201).json({ success: true, data: patient });
};

export const updatePatient = async (req, res) => {
  const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!patient) {
    return res.status(404).json({ success: false, message: 'Patient not found' });
  }
  res.json({ success: true, data: patient });
};
