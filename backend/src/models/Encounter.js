import mongoose from 'mongoose';

const prescriptionItemSchema = new mongoose.Schema({
  medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine' },
  medicineName: { type: String, required: true },
  dosage: { type: String, required: true }, // e.g. "500 mg"
  frequency: { type: String, required: true }, // e.g. "1-0-1 (Twice daily after food)"
  duration: { type: String, required: true }, // e.g. "5 days"
  instructions: { type: String }
});

const encounterSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  encounterDate: { type: Date, default: Date.now },
  type: { type: String, enum: ['OPD', 'EMERGENCY', 'IPD_ROUNDS'], default: 'OPD' },
  
  // Clinical assessment
  chiefComplaints: [{ complaint: String, duration: String }],
  historyOfPresentIllness: { type: String },
  vitals: {
    bloodPressureSys: Number,
    bloodPressureDia: Number,
    pulseRate: Number,
    temperatureF: Number,
    respiratoryRate: Number,
    spo2: Number,
    weightKg: Number,
    heightCm: Number,
    bmi: Number
  },
  physicalExamination: { type: String },
  diagnoses: [{
    icd10Code: String,
    description: String,
    type: { type: String, enum: ['PROVISIONAL', 'FINAL'], default: 'PROVISIONAL' }
  }],
  clinicalNotes: { type: String },
  
  // Prescriptions & Orders
  prescriptions: [prescriptionItemSchema],
  labOrders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LabOrder' }],
  radiologyOrders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'RadiologyOrder' }],
  
  // Follow up
  followUpDate: { type: Date },
  referralToDepartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  referralDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['IN_PROGRESS', 'COMPLETED', 'AMENDED'], default: 'COMPLETED' }
}, {
  timestamps: true
});

encounterSchema.index({ hospital: 1, patient: 1, encounterDate: -1 });
encounterSchema.index({ doctor: 1 });

export const Encounter = mongoose.model('Encounter', encounterSchema);
