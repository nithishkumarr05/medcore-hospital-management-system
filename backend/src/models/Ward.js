import mongoose from 'mongoose';

const wardSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  name: { type: String, required: true }, // General, ICU, NICU, Maternity, Pediatric, Post-Op
  code: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['GENERAL', 'ICU', 'NICU', 'SEMI_PRIVATE', 'PRIVATE', 'EMERGENCY', 'DAY_CARE'],
    default: 'GENERAL'
  },
  floor: { type: String, default: '1st Floor' },
  chargePerDay: { type: Number, default: 1500 }
}, {
  timestamps: true
});

export const Ward = mongoose.model('Ward', wardSchema);

const bedSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward', required: true },
  bedNumber: { type: String, required: true },
  roomNumber: { type: String, default: '101' },
  status: { 
    type: String, 
    enum: ['AVAILABLE', 'OCCUPIED', 'CLEANING', 'MAINTENANCE'],
    default: 'AVAILABLE'
  },
  currentAdmission: { type: mongoose.Schema.Types.ObjectId, ref: 'Admission' },
  features: [{ type: String }] // Oxygen, Ventilator, Monitor, Electric Bed
}, {
  timestamps: true
});

bedSchema.index({ hospital: 1, ward: 1, bedNumber: 1 }, { unique: true });

export const Bed = mongoose.model('Bed', bedSchema);
