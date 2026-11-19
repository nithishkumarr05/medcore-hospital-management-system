import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  loginId: { type: String, trim: true, index: true }, // Optional custom login ID/staff ID
  password: { type: String, required: true, select: false },
  role: { 
    type: String, 
    required: true,
    enum: [
      'SUPER_ADMIN',
      'HOSPITAL_ADMIN',
      'RECEPTIONIST',
      'DOCTOR',
      'NURSE',
      'LAB_TECHNICIAN',
      'RADIOLOGY_TECHNICIAN',
      'PHARMACIST',
      'BILLING_CASHIER',
      'INSURANCE_TPA',
      'STORE_INVENTORY',
      'MANAGEMENT',
      'PATIENT'
    ],
    default: 'RECEPTIONIST'
  },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  branch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch' },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  phone: { type: String, trim: true },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'], default: 'ACTIVE' },
  avatar: { type: String },
  loginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date },
  lastLogin: { type: Date },
  isMfaEnabled: { type: Boolean, default: false },
  mfaSecret: { type: String, select: false },
  specialty: { type: String },
  licenseNumber: { type: String },
  consultationFee: { type: Number, default: 500 }
}, {
  timestamps: true
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export const User = mongoose.model('User', userSchema);
