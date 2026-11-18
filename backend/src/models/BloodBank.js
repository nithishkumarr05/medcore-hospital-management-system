import mongoose from 'mongoose';

const bloodUnitSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  unitNumber: { type: String, required: true, unique: true }, // e.g. BLD-2026-0042
  donorName: { type: String, required: true },
  donorPhone: String,
  bloodGroup: { 
    type: String, 
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: true
  },
  componentType: { 
    type: String, 
    enum: ['WHOLE_BLOOD', 'PRBC', 'FFP', 'PLATELETS', 'CRYOPRECIPITATE'],
    default: 'WHOLE_BLOOD'
  },
  collectionDate: { type: Date, required: true },
  expiryDate: { type: Date, required: true },
  storageLocation: { type: String, default: 'Refrigerator-1 (Shelf A)' },
  screeningResults: {
    hiv: { type: Boolean, default: false }, // false = Negative
    hcv: { type: Boolean, default: false },
    hbsag: { type: Boolean, default: false },
    syphilis: { type: Boolean, default: false },
    malaria: { type: Boolean, default: false }
  },
  isScreenedSafe: { type: Boolean, default: true },
  status: { 
    type: String, 
    enum: ['AVAILABLE', 'RESERVED_CROSSMATCH', 'ISSUED', 'DISCARDED_EXPIRED'],
    default: 'AVAILABLE'
  },
  issuedToPatient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
  issuedAt: Date
}, {
  timestamps: true
});

bloodUnitSchema.index({ hospital: 1, bloodGroup: 1, status: 1 });

export const BloodUnit = mongoose.model('BloodUnit', bloodUnitSchema);
