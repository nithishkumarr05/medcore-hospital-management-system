import mongoose from 'mongoose';

const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  email: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: { type: String, default: 'India' }
  },
  registrationNumber: { type: String, trim: true },
  gstin: { type: String, trim: true },
  website: { type: String },
  logo: { type: String },
  currency: { type: String, default: 'INR' },
  currencySymbol: { type: String, default: '₹' },
  timezone: { type: String, default: 'Asia/Kolkata' },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' }
}, {
  timestamps: true
});

export const Hospital = mongoose.model('Hospital', hospitalSchema);

const branchSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  name: { type: String, required: true },
  code: { type: String, required: true },
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String
  },
  phone: { type: String },
  email: { type: String },
  isMainBranch: { type: Boolean, default: false }
}, {
  timestamps: true
});

export const Branch = mongoose.model('Branch', branchSchema);

const departmentSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  name: { type: String, required: true },
  code: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['CLINICAL', 'DIAGNOSTIC', 'PHARMACY', 'ADMINISTRATIVE', 'SUPPORT'],
    default: 'CLINICAL' 
  },
  headOfDepartment: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  description: { type: String },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' }
}, {
  timestamps: true
});

export const Department = mongoose.model('Department', departmentSchema);
