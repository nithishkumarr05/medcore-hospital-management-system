import mongoose from 'mongoose';
import { Invoice, InsuranceClaim } from '../models/Invoice.js';
import { Patient } from '../models/Patient.js';
import { Appointment } from '../models/Appointment.js';
import { emitRealtimeEvent } from '../utils/eventBus.js';
import { createUnpaidInvoice } from '../utils/invoiceHelper.js';

export const getInvoices = async (req, res) => {
  const { paymentStatus, type, patientId, search } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  if (paymentStatus) query.paymentStatus = paymentStatus;
  if (type) query.type = type;
  if (patientId) query.patient = patientId;

  // Privacy guard: PATIENT role can only retrieve their own invoices
  if (req.user?.role === 'PATIENT') {
    const conditions = [];
    if (req.user.email) conditions.push({ email: req.user.email.toLowerCase() });
    if (req.user.phone) conditions.push({ phone: req.user.phone });
    const myPatient = conditions.length > 0 ? await Patient.findOne({ $or: conditions }) : null;
    if (!myPatient) {
      return res.json({ success: true, count: 0, data: [] });
    }
    query.patient = myPatient._id;
  }

  const invoices = await Invoice.find(query)
    .populate('patient', 'firstName lastName mrn phone email')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: invoices.length, data: invoices });
};

export const createInvoice = async (req, res) => {
  const hospital = req.hospitalId || req.body.hospital;
  const { items, discountPercent = 0, taxPercent = 0, patient, type, referenceId } = req.body;

  const invoice = await createUnpaidInvoice({
    hospital,
    patient,
    type: type || 'OPD',
    referenceId,
    items,
    discountPercent,
    taxPercent
  });

  res.status(201).json({ success: true, data: invoice });
};

export const collectPayment = async (req, res) => {
  const { id } = req.params;
  const { amount, paymentMethod, transactionRef } = req.body;

  const invoice = await Invoice.findById(id).populate('patient', 'firstName lastName mrn phone');
  if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });

  const payAmount = Number(amount);
  if (payAmount <= 0 || payAmount > invoice.balanceAmount) {
    return res.status(400).json({ success: false, message: `Invalid payment amount. Balance due is ₹${invoice.balanceAmount}` });
  }

  const receiptNumber = `REC-${Date.now().toString().slice(-6)}`;

  invoice.payments.push({
    receiptNumber,
    amount: payAmount,
    paymentMethod: paymentMethod || 'CASH',
    transactionRef,
    paidAt: new Date(),
    receivedBy: req.user._id
  });

  invoice.paidAmount += payAmount;
  invoice.balanceAmount -= payAmount;

  if (invoice.balanceAmount === 0) {
    invoice.paymentStatus = 'PAID';
  } else {
    invoice.paymentStatus = 'PARTIALLY_PAID';
  }

  await invoice.save();

  // Sync OPD Appointment paid status when linked invoice is fully settled
  if (
    invoice.paymentStatus === 'PAID' &&
    invoice.type === 'OPD' &&
    invoice.referenceId &&
    mongoose.Types.ObjectId.isValid(invoice.referenceId)
  ) {
    await Appointment.findByIdAndUpdate(invoice.referenceId, { isPaid: true });
    emitRealtimeEvent('appointments', {
      action: 'PAYMENT_COLLECTED',
      appointmentId: invoice.referenceId
    });
  }

  emitRealtimeEvent('billing', { action: 'PAYMENT_COLLECTED', invoiceId: invoice._id, paymentStatus: invoice.paymentStatus });

  res.json({
    success: true,
    message: `Payment of ₹${payAmount} collected successfully. Receipt #${receiptNumber}`,
    data: invoice
  });
};

export const processRefund = async (req, res) => {
  const { id } = req.params;
  const { amount, reason } = req.body;

  const invoice = await Invoice.findById(id);
  if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });

  const refundAmt = Number(amount);
  if (refundAmt <= 0 || refundAmt > invoice.paidAmount) {
    return res.status(400).json({ success: false, message: `Refund amount cannot exceed already paid amount of ₹${invoice.paidAmount}` });
  }

  const refundNumber = `REF-${Date.now().toString().slice(-6)}`;

  invoice.refunds.push({
    refundNumber,
    amount: refundAmt,
    reason,
    refundedAt: new Date(),
    approvedBy: req.user._id
  });

  invoice.paidAmount -= refundAmt;
  invoice.balanceAmount += refundAmt;
  if (invoice.paidAmount === 0) {
    invoice.paymentStatus = 'REFUNDED';
    if (
      invoice.type === 'OPD' &&
      invoice.referenceId &&
      mongoose.Types.ObjectId.isValid(invoice.referenceId)
    ) {
      await Appointment.findByIdAndUpdate(invoice.referenceId, { isPaid: false });
      emitRealtimeEvent('appointments', {
        action: 'REFUNDED',
        appointmentId: invoice.referenceId
      });
    }
  }

  await invoice.save();
  emitRealtimeEvent('billing', { action: 'REFUNDED', invoiceId: invoice._id, paymentStatus: invoice.paymentStatus });
  res.json({ success: true, message: `Refund processed. Voucher #${refundNumber}`, data: invoice });
};

// Insurance / TPA Claims
export const getInsuranceClaims = async (req, res) => {
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;

  const claims = await InsuranceClaim.find(query)
    .populate('patient', 'firstName lastName mrn phone')
    .populate('admission', 'admissionNumber admissionDate dischargeDate')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: claims.length, data: claims });
};

export const createInsuranceClaim = async (req, res) => {
  const count = await InsuranceClaim.countDocuments();
  const claimNumber = `CLM-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

  const claim = await InsuranceClaim.create({
    ...req.body,
    hospital: req.hospitalId || req.body.hospital,
    claimNumber
  });

  res.status(201).json({ success: true, data: claim });
};

export const updateInsuranceClaimStatus = async (req, res) => {
  const { id } = req.params;
  const claim = await InsuranceClaim.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: claim });
};
