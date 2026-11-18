import { Invoice, InsuranceClaim } from '../models/Invoice.js';

const generateInvoiceNumber = async () => {
  const count = await Invoice.countDocuments();
  const year = new Date().getFullYear();
  return `INV-${year}-${String(count + 1).padStart(4, '0')}`;
};

export const getInvoices = async (req, res) => {
  const { paymentStatus, type, patientId, search } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  if (paymentStatus) query.paymentStatus = paymentStatus;
  if (type) query.type = type;
  if (patientId) query.patient = patientId;

  const invoices = await Invoice.find(query)
    .populate('patient', 'firstName lastName mrn phone email')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: invoices.length, data: invoices });
};

export const createInvoice = async (req, res) => {
  const hospital = req.hospitalId || req.body.hospital;
  const invoiceNumber = await generateInvoiceNumber();

  const { items, discountPercent = 0, taxPercent = 0, patient, type } = req.body;

  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const discountAmount = (subtotal * discountPercent) / 100;
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = (taxableAmount * taxPercent) / 100;
  const totalAmount = taxableAmount + taxAmount;

  const invoice = await Invoice.create({
    hospital,
    invoiceNumber,
    patient,
    type: type || 'OPD',
    items,
    subtotal,
    discountPercent,
    discountAmount,
    taxPercent,
    taxAmount,
    totalAmount,
    paidAmount: 0,
    balanceAmount: totalAmount,
    paymentStatus: 'UNPAID'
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
  }

  await invoice.save();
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
