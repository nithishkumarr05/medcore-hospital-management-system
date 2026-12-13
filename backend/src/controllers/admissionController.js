import { Admission } from '../models/Admission.js';
import { Bed } from '../models/Ward.js';
import { HousekeepingTask } from '../models/Housekeeping.js';
import { emitRealtimeEvent } from '../utils/eventBus.js';
import { createUnpaidInvoice } from '../utils/invoiceHelper.js';

const generateIPDNumber = async () => {
  const count = await Admission.countDocuments();
  const year = new Date().getFullYear();
  return `IPD-${year}-${String(count + 1).padStart(4, '0')}`;
};

export const getAdmissions = async (req, res) => {
  const { status, patientId, wardId } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  if (status) query.status = status;
  if (patientId) query.patient = patientId;
  if (wardId) query.ward = wardId;

  const admissions = await Admission.find(query)
    .populate('patient', 'firstName lastName mrn phone gender dateOfBirth bloodGroup')
    .populate('admittingDoctor', 'name specialty')
    .populate('ward', 'name type chargePerDay floor')
    .populate('bed', 'bedNumber roomNumber status')
    .sort({ admissionDate: -1 });

  res.json({ success: true, count: admissions.length, data: admissions });
};

export const createAdmission = async (req, res) => {
  const hospital = req.hospitalId || req.body.hospital;
  const { patient, admittingDoctor, department, ward, bed, reasonForAdmission, provisionalDiagnosis } = req.body;

  // Check if bed is available
  const bedDoc = await Bed.findById(bed);
  if (!bedDoc || bedDoc.status !== 'AVAILABLE') {
    return res.status(400).json({ success: false, message: 'Selected bed is not currently available for admission.' });
  }

  const admissionNumber = await generateIPDNumber();

  const admission = await Admission.create({
    hospital,
    admissionNumber,
    patient,
    admittingDoctor,
    department,
    ward,
    bed,
    reasonForAdmission,
    provisionalDiagnosis,
    status: 'ADMITTED'
  });

  // Mark bed as OCCUPIED and assign admission
  await Bed.findByIdAndUpdate(bed, {
    status: 'OCCUPIED',
    currentAdmission: admission._id
  });

  emitRealtimeEvent('beds', { action: 'ADMITTED', bedId: bed, admissionId: admission._id });

  res.status(201).json({ success: true, data: admission });
};

export const transferBed = async (req, res) => {
  const { id } = req.params;
  const { newWard, newBed, transferReason } = req.body;

  const admission = await Admission.findById(id);
  if (!admission) return res.status(404).json({ success: false, message: 'Admission not found' });

  // Free old bed
  await Bed.findByIdAndUpdate(admission.bed, { status: 'AVAILABLE', currentAdmission: null });

  // Occupy new bed
  await Bed.findByIdAndUpdate(newBed, { status: 'OCCUPIED', currentAdmission: admission._id });

  // Update admission record
  admission.bedHistory.push({
    ward: admission.ward,
    bed: admission.bed,
    transferredAt: new Date(),
    transferReason
  });

  admission.ward = newWard;
  admission.bed = newBed;
  await admission.save();

  emitRealtimeEvent('beds', { action: 'TRANSFERRED', bedId: newBed, admissionId: admission._id });

  res.json({ success: true, message: 'Bed transferred successfully', data: admission });
};

export const addNursingNote = async (req, res) => {
  const { id } = req.params;
  const { vitals, intakeOralMl, intakeIvMl, outputUrineMl, notes, shift } = req.body;

  const admission = await Admission.findById(id);
  if (!admission) return res.status(404).json({ success: false, message: 'Admission not found' });

  admission.nursingNotes.push({
    nurse: req.user._id,
    nurseName: req.user.name,
    vitals,
    intakeOralMl,
    intakeIvMl,
    outputUrineMl,
    notes,
    shift: shift || 'MORNING',
    recordedAt: new Date()
  });

  await admission.save();
  res.status(201).json({ success: true, data: admission });
};

export const addMedicationAdministration = async (req, res) => {
  const { id } = req.params;
  const { medicineName, dosage, route, remarks, status } = req.body;

  const admission = await Admission.findById(id);
  if (!admission) return res.status(404).json({ success: false, message: 'Admission not found' });

  admission.medicationAdministrations.push({
    medicineName,
    dosage,
    route: route || 'ORAL',
    administeredBy: req.user._id,
    administeredByName: req.user.name,
    administeredAt: new Date(),
    status: status || 'GIVEN',
    remarks
  });

  await admission.save();
  res.status(201).json({ success: true, data: admission });
};

export const dischargePatient = async (req, res) => {
  const { id } = req.params;
  const { dischargeSummary } = req.body;

  const admission = await Admission.findById(id).populate('ward');
  if (!admission) return res.status(404).json({ success: false, message: 'Admission not found' });

  admission.status = 'DISCHARGED';
  admission.dischargeDate = new Date();
  admission.dischargeSummary = {
    ...dischargeSummary,
    preparedBy: req.user._id,
    preparedAt: new Date()
  };

  await admission.save();

  // Release bed and set for cleaning + create Housekeeping ticket
  const releasedBed = await Bed.findByIdAndUpdate(
    admission.bed,
    { status: 'CLEANING', currentAdmission: null },
    { new: true }
  );

  await HousekeepingTask.create({
    hospital: admission.hospital,
    bed: admission.bed,
    title: `Post-Discharge Bed Sanitization (${releasedBed?.bedNumber || 'Bed'})`,
    areaType: 'BED_TURNOVER',
    locationDescription: `${admission.ward?.name || 'Ward'} • Bed ${releasedBed?.bedNumber || ''}`.trim(),
    assignedTo: 'Infection Control & Bed Turnover Team',
    priority: 'URGENT',
    status: 'PENDING'
  });

  // Calculate Days Admitted and Bed Charges for Billing
  const days = Math.max(1, Math.ceil((new Date() - new Date(admission.admissionDate)) / (1000 * 60 * 60 * 24)));
  const bedRate = admission.ward?.chargePerDay || 1500;
  const bedCharges = days * bedRate;

  // Generate automated Final IPD Bill
  const invoice = await createUnpaidInvoice({
    hospital: admission.hospital,
    patient: admission.patient,
    type: 'IPD',
    referenceId: admission._id.toString(),
    items: [
      {
        itemType: 'BED_CHARGE',
        description: `IPD Bed Accommodation (${admission.ward?.name} - ${days} Days @ ₹${bedRate}/day)`,
        quantity: days,
        unitPrice: bedRate,
        totalPrice: bedCharges
      },
      {
        itemType: 'NURSING_FEE',
        description: `Inpatient Nursing & Care Charges (${days} Days)`,
        quantity: days,
        unitPrice: 500,
        totalPrice: days * 500
      }
    ]
  });

  emitRealtimeEvent('beds', { action: 'DISCHARGED', bedId: admission.bed, admissionId: admission._id });

  res.json({
    success: true,
    message: 'Patient discharged successfully. Bed released to cleaning status. Final IPD bill generated.',
    data: { admission, invoice }
  });
};
