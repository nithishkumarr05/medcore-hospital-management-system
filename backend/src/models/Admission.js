import mongoose from 'mongoose';

const nursingNoteSchema = new mongoose.Schema({
  nurse: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  nurseName: String,
  recordedAt: { type: Date, default: Date.now },
  vitals: {
    bloodPressureSys: Number,
    bloodPressureDia: Number,
    pulseRate: Number,
    temperatureF: Number,
    respiratoryRate: Number,
    spo2: Number
  },
  intakeOralMl: { type: Number, default: 0 },
  intakeIvMl: { type: Number, default: 0 },
  outputUrineMl: { type: Number, default: 0 },
  notes: { type: String, required: true },
  shift: { type: String, enum: ['MORNING', 'EVENING', 'NIGHT'], default: 'MORNING' }
});

const medicationAdminSchema = new mongoose.Schema({
  medicineName: { type: String, required: true },
  dosage: { type: String, required: true },
  route: { type: String, default: 'ORAL' }, // ORAL, IV, IM, SC
  administeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  administeredByName: String,
  administeredAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['GIVEN', 'REFUSED', 'HELD'], default: 'GIVEN' },
  remarks: String
});

const admissionSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  admissionNumber: { type: String, required: true, unique: true }, // e.g. IPD-2026-0001
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  admittingDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward', required: true },
  bed: { type: mongoose.Schema.Types.ObjectId, ref: 'Bed', required: true },
  admissionDate: { type: Date, default: Date.now },
  dischargeDate: { type: Date },
  reasonForAdmission: { type: String, required: true },
  provisionalDiagnosis: { type: String },
  finalDiagnosis: { type: String },
  status: { 
    type: String, 
    enum: ['ADMITTED', 'DISCHARGE_PLANNED', 'DISCHARGED'],
    default: 'ADMITTED'
  },
  
  // Bed Transfer History
  bedHistory: [{
    ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward' },
    bed: { type: mongoose.Schema.Types.ObjectId, ref: 'Bed' },
    transferredAt: { type: Date, default: Date.now },
    transferReason: String
  }],
  
  // Daily Nursing Observations & MAR
  nursingNotes: [nursingNoteSchema],
  medicationAdministrations: [medicationAdminSchema],
  
  // Discharge Summary
  dischargeSummary: {
    hospitalCourse: String,
    proceduresPerformed: String,
    dischargeCondition: { type: String, enum: ['STABLE', 'IMPROVED', 'AGAINST_MEDICAL_ADVICE', 'DECEASED'], default: 'STABLE' },
    dischargeMedications: [{
      medicineName: String,
      dosage: String,
      duration: String,
      instructions: String
    }],
    followUpInstructions: String,
    preparedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    preparedAt: Date
  }
}, {
  timestamps: true
});

admissionSchema.index({ hospital: 1, status: 1 });
admissionSchema.index({ patient: 1 });

export const Admission = mongoose.model('Admission', admissionSchema);
