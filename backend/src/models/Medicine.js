import mongoose from 'mongoose';

const batchSchema = new mongoose.Schema({
  batchNumber: { type: String, required: true },
  expiryDate: { type: Date, required: true },
  purchasePrice: { type: Number, required: true },
  mrp: { type: Number, required: true },
  sellingPrice: { type: Number, required: true },
  quantity: { type: Number, required: true, default: 0 },
  supplierName: String
}, {
  timestamps: true
});

const medicineSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  code: { type: String, required: true },
  brandName: { type: String, required: true }, // e.g. "Augmentin 625 Duo"
  genericName: { type: String, required: true }, // e.g. "Amoxicillin and Clavulanate Potassium"
  category: { 
    type: String, 
    enum: ['TABLET', 'CAPSULE', 'SYRUP', 'INJECTION', 'OINTMENT', 'DROPS', 'INHALER', 'IV_FLUID'],
    default: 'TABLET'
  },
  strength: { type: String, default: '500mg' },
  manufacturer: { type: String },
  reorderLevel: { type: Number, default: 20 },
  unit: { type: String, default: 'Strip' },
  taxPercent: { type: Number, default: 12 }, // GST rate
  batches: [batchSchema],
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' }
}, {
  timestamps: true
});

medicineSchema.virtual('totalStock').get(function() {
  return this.batches.reduce((sum, b) => sum + (b.quantity || 0), 0);
});

medicineSchema.index({ hospital: 1, brandName: 1 });
medicineSchema.index({ genericName: 1 });

export const Medicine = mongoose.model('Medicine', medicineSchema);

const pharmacyDispenseSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  dispenseNumber: { type: String, required: true, unique: true }, // e.g. PH-2026-0001
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  prescribedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  dispensedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine' },
    medicineName: String,
    batchNumber: String,
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true }
  }],
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  taxAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['PAID', 'PENDING', 'BILLED_TO_IPD'], default: 'PAID' }
}, {
  timestamps: true
});

export const PharmacyDispense = mongoose.model('PharmacyDispense', pharmacyDispenseSchema);
