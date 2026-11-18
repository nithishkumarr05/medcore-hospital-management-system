import mongoose from 'mongoose';

const invoiceItemSchema = new mongoose.Schema({
  itemType: { 
    type: String, 
    enum: ['CONSULTATION', 'BED_CHARGE', 'NURSING_FEE', 'MEDICINE', 'LAB_TEST', 'RADIOLOGY_TEST', 'OT_PROCEDURE', 'MISC'],
    required: true
  },
  description: { type: String, required: true },
  quantity: { type: Number, default: 1 },
  unitPrice: { type: Number, required: true },
  totalPrice: { type: Number, required: true }
});

const invoiceSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  invoiceNumber: { type: String, required: true, unique: true }, // e.g. INV-2026-0001
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  type: { type: String, enum: ['OPD', 'IPD', 'PHARMACY', 'LAB', 'EMERGENCY'], default: 'OPD' },
  referenceId: { type: String }, // Appointment ID, Admission ID, or Dispense ID
  items: [invoiceItemSchema],
  subtotal: { type: Number, required: true },
  discountPercent: { type: Number, default: 0 },
  discountAmount: { type: Number, default: 0 },
  taxPercent: { type: Number, default: 0 },
  taxAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  paidAmount: { type: Number, default: 0 },
  balanceAmount: { type: Number, required: true },
  paymentStatus: { 
    type: String, 
    enum: ['PAID', 'PARTIALLY_PAID', 'UNPAID', 'REFUNDED'],
    default: 'UNPAID'
  },
  payments: [{
    receiptNumber: String,
    amount: Number,
    paymentMethod: { type: String, enum: ['CASH', 'UPI', 'CREDIT_CARD', 'DEBIT_CARD', 'NET_BANKING', 'INSURANCE_TPA'], default: 'CASH' },
    transactionRef: String,
    paidAt: { type: Date, default: Date.now },
    receivedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  refunds: [{
    refundNumber: String,
    amount: Number,
    reason: String,
    refundedAt: { type: Date, default: Date.now },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }]
}, {
  timestamps: true
});

invoiceSchema.index({ hospital: 1, paymentStatus: 1 });
invoiceSchema.index({ patient: 1 });
invoiceSchema.index({ createdAt: -1 });

export const Invoice = mongoose.model('Invoice', invoiceSchema);

const insuranceClaimSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  claimNumber: { type: String, required: true, unique: true }, // e.g. CLM-2026-0001
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  admission: { type: mongoose.Schema.Types.ObjectId, ref: 'Admission' },
  insuranceCompany: { type: String, required: true }, // e.g. "Star Health", "HDFC ERGO", "Max Bupa"
  tpaName: { type: String, default: 'Direct In-House TPA' },
  policyNumber: { type: String, required: true },
  preAuthStatus: { 
    type: String, 
    enum: ['REQUESTED', 'APPROVED', 'DENIED', 'ENHANCEMENT_REQUESTED'],
    default: 'REQUESTED'
  },
  preAuthAmount: { type: Number, default: 0 },
  preAuthApprovedAmount: { type: Number, default: 0 },
  totalBillAmount: { type: Number, required: true },
  claimedAmount: { type: Number, required: true },
  settledAmount: { type: Number, default: 0 },
  deductionsAmount: { type: Number, default: 0 },
  deductionReason: String,
  claimStatus: { 
    type: String, 
    enum: ['PRE_AUTH', 'SUBMITTED', 'UNDER_QUERY', 'APPROVED', 'SETTLED', 'REJECTED'],
    default: 'PRE_AUTH'
  },
  settlementDate: Date,
  documents: [{ name: String, fileUrl: String, uploadedAt: { type: Date, default: Date.now } }]
}, {
  timestamps: true
});

export const InsuranceClaim = mongoose.model('InsuranceClaim', insuranceClaimSchema);
