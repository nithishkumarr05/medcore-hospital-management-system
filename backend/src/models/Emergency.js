import mongoose from 'mongoose';

const emergencySchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  caseNumber: { type: String, required: true, unique: true }, // e.g. EM-2026-001
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  attendingDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  triagePriority: { 
    type: String, 
    enum: ['RED_RESUSCITATION', 'YELLOW_EMERGENT', 'GREEN_NON_URGENT'],
    default: 'YELLOW_EMERGENT',
    required: true
  },
  arrivalMode: { type: String, enum: ['AMBULANCE', 'WALK_IN', 'POLICE', 'TRANSFER'], default: 'WALK_IN' },
  arrivalTime: { type: Date, default: Date.now },
  chiefComplaints: { type: String, required: true },
  vitals: {
    bloodPressureSys: Number,
    bloodPressureDia: Number,
    pulseRate: Number,
    temperatureF: Number,
    respiratoryRate: Number,
    spo2: Number,
    gcsScore: Number // Glasgow Coma Scale
  },
  emergencyNotes: { type: String },
  immediateTreatmentGiven: { type: String },
  disposition: { 
    type: String, 
    enum: ['OBSERVATION', 'ADMITTED_IPD', 'DISCHARGED', 'TRANSFERRED', 'DECEASED'],
    default: 'OBSERVATION'
  },
  dispositionNotes: { type: String },
  status: { type: String, enum: ['ACTIVE', 'DISCHARGED', 'TRANSFERRED'], default: 'ACTIVE' }
}, {
  timestamps: true
});

emergencySchema.index({ hospital: 1, status: 1 });

export const Emergency = mongoose.model('Emergency', emergencySchema);
