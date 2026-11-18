import mongoose from 'mongoose';

const labTestSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  code: { type: String, required: true }, // e.g. "CBC", "LFT", "KFT", "LIPID"
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['HEMATOLOGY', 'BIOCHEMISTRY', 'MICROBIOLOGY', 'SEROLOGY', 'HISTOPATHOLOGY', 'URINALYSIS'],
    default: 'BIOCHEMISTRY'
  },
  sampleType: { type: String, default: 'Whole Blood' }, // EDTA Blood, Serum, Urine, Swab
  price: { type: Number, required: true },
  turnaroundHours: { type: Number, default: 4 },
  parameters: [{
    name: { type: String, required: true },
    unit: String,
    referenceRangeMale: String,
    referenceRangeFemale: String,
    referenceRangeGeneral: String
  }],
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' }
}, {
  timestamps: true
});

export const LabTest = mongoose.model('LabTest', labTestSchema);

const labOrderSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  orderNumber: { type: String, required: true, unique: true }, // e.g. LAB-2026-0001
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tests: [{
    test: { type: mongoose.Schema.Types.ObjectId, ref: 'LabTest', required: true },
    testName: String,
    price: Number,
    status: { 
      type: String, 
      enum: ['PENDING', 'SAMPLE_COLLECTED', 'PROCESSING', 'RESULT_ENTERED', 'VERIFIED'], 
      default: 'PENDING' 
    },
    results: [{
      parameterName: String,
      observedValue: String,
      unit: String,
      referenceRange: String,
      isAbnormal: { type: Boolean, default: false }
    }]
  }],
  sampleCollectedAt: Date,
  barcode: { type: String },
  technician: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: Date,
  clinicalNotes: String,
  overallStatus: { 
    type: String, 
    enum: ['ORDERED', 'COLLECTED', 'PROCESSING', 'COMPLETED', 'VERIFIED'],
    default: 'ORDERED'
  }
}, {
  timestamps: true
});

labOrderSchema.index({ hospital: 1, overallStatus: 1 });
labOrderSchema.index({ patient: 1 });

export const LabOrder = mongoose.model('LabOrder', labOrderSchema);

const radiologyOrderSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  orderNumber: { type: String, required: true, unique: true }, // e.g. RAD-2026-0001
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  modality: { 
    type: String, 
    enum: ['X_RAY', 'CT_SCAN', 'MRI', 'ULTRASOUND', 'DOPPLER', 'MAMMOGRAPHY'],
    required: true
  },
  studyName: { type: String, required: true }, // e.g. "Chest X-Ray PA View", "Brain MRI with Contrast"
  clinicalIndication: { type: String },
  scheduledDate: { type: Date },
  technician: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  findings: { type: String },
  impression: { type: String },
  dicomAccessionNumber: { type: String },
  status: { 
    type: String, 
    enum: ['ORDERED', 'SCHEDULED', 'IN_PROGRESS', 'REPORTED', 'VERIFIED'],
    default: 'ORDERED'
  },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reportedAt: Date
}, {
  timestamps: true
});

radiologyOrderSchema.index({ hospital: 1, status: 1 });

export const RadiologyOrder = mongoose.model('RadiologyOrder', radiologyOrderSchema);
