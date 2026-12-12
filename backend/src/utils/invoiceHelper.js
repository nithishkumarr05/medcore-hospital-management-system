import { Invoice } from '../models/Invoice.js';
import { emitRealtimeEvent } from './eventBus.js';

export const generateUniqueInvoiceNumber = async () => {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;
  const existing = await Invoice.find({ invoiceNumber: { $regex: `^${prefix}\\d+$` } })
    .select('invoiceNumber')
    .lean();

  let maxNum = 0;
  for (const inv of existing) {
    const seq = parseInt(inv.invoiceNumber.replace(prefix, ''), 10);
    if (!Number.isNaN(seq) && seq > maxNum) {
      maxNum = seq;
    }
  }

  return `${prefix}${String(maxNum + 1).padStart(4, '0')}`;
};

export const createUnpaidInvoice = async ({
  hospital,
  patient,
  type = 'OPD',
  referenceId,
  items = [],
  discountPercent = 0,
  taxPercent = 0
}) => {
  const invoiceNumber = await generateUniqueInvoiceNumber();

  const normalizedItems = items.map((item) => {
    const quantity = Number(item.quantity || 1);
    const unitPrice = Number(item.unitPrice || 0);
    const totalPrice = item.totalPrice !== undefined ? Number(item.totalPrice) : quantity * unitPrice;
    return {
      itemType: item.itemType || 'MISC',
      description: item.description,
      quantity,
      unitPrice,
      totalPrice
    };
  });

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const discountAmount = (subtotal * Number(discountPercent)) / 100;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = (taxableAmount * Number(taxPercent)) / 100;
  const totalAmount = Math.round((taxableAmount + taxAmount) * 100) / 100;

  const invoice = await Invoice.create({
    hospital,
    invoiceNumber,
    patient,
    type,
    referenceId,
    items: normalizedItems,
    subtotal,
    discountPercent: Number(discountPercent),
    discountAmount,
    taxPercent: Number(taxPercent),
    taxAmount,
    totalAmount,
    paidAmount: 0,
    balanceAmount: totalAmount,
    paymentStatus: 'UNPAID'
  });

  emitRealtimeEvent('billing', { action: 'CREATED', invoiceId: invoice._id, invoiceNumber: invoice.invoiceNumber });
  return invoice;
};
