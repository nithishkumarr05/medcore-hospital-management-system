import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  mrn: { type: String, required: true, unique: true, uppercase: true }, // Medical Record Number e.g. GP-2026-0001
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  dateOfBirth: { type: Date, required: true },
  gender: { type: String, enum: ['MALE', 'FEMALE', 'OTHER'], required: true },
  bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'UNKNOWN'], default: 'UNKNOWN' },
  phone: { type: String, required: true, trim: true },
  email: { type: String, lowercase: true, trim: true },
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: { type: String, default: 'India' }
  },
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String
  },
  nationalIdType: { type: String, enum: ['AADHAAR', 'PAN', 'PASSPORT', 'VOTER_ID', 'OTHER'], default: 'AADHAAR' },
  nationalIdNumber: { type: String, trim: true },
  allergies: [{ 
    allergen: String, 
    severity: { type: String, enum: ['MILD', 'MODERATE', 'SEVERE'] },
    reaction: String 
  }],
  chronicConditions: [{ type: String }],
  insuranceInfo: {
    provider: String,
    policyNumber: String,
    validUntil: Date
  },
  consentSigned: { type: Boolean, default: true },
  registeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' }
}, {
  timestamps: true
});

patientSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

patientSchema.index({ hospital: 1, mrn: 1 });
patientSchema.index({ phone: 1 });
patientSchema.index({ firstName: 'text', lastName: 'text', phone: 'text' });

export const Patient = mongoose.model('Patient', patientSchema);
