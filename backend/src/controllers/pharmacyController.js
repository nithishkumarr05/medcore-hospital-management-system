import { Medicine, PharmacyDispense } from '../models/Medicine.js';
import { Invoice } from '../models/Invoice.js';
import { addJob } from '../queues/queueService.js';
import { emitRealtimeEvent } from '../utils/eventBus.js';
import { generateUniqueInvoiceNumber } from '../utils/invoiceHelper.js';

const generateDispenseNumber = async () => {
  const count = await PharmacyDispense.countDocuments();
  const year = new Date().getFullYear();
  return `PH-${year}-${String(count + 1).padStart(4, '0')}`;
};

export const getMedicines = async (req, res) => {
  const { search, category, lowStock } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  if (category) query.category = category;

  if (search) {
    query.$or = [
      { brandName: { $regex: search, $options: 'i' } },
      { genericName: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } }
    ];
  }

  const medicines = await Medicine.find(query).sort({ brandName: 1 });

  let result = medicines;
  if (lowStock === 'true') {
    result = medicines.filter(m => {
      const stock = m.batches.reduce((sum, b) => sum + (b.quantity || 0), 0);
      return stock <= m.reorderLevel;
    });
  }

  res.json({ success: true, count: result.length, data: result });
};

export const createMedicine = async (req, res) => {
  const medicine = await Medicine.create({
    ...req.body,
    hospital: req.hospitalId || req.body.hospital
  });
  res.status(201).json({ success: true, data: medicine });
};

export const addBatch = async (req, res) => {
  const { id } = req.params;
  const medicine = await Medicine.findById(id);
  if (!medicine) return res.status(404).json({ success: false, message: 'Medicine not found' });

  medicine.batches.push(req.body);
  await medicine.save();

  res.status(201).json({ success: true, message: 'Batch added successfully', data: medicine });
};

export const dispensePrescription = async (req, res) => {
  const { patient, prescribedBy, items, discount = 0, paymentStatus = 'UNPAID' } = req.body;
  const hospital = req.hospitalId || req.body.hospital;

  // Validate and deduct stock from specific batches
  let subtotal = 0;
  const dispensedItems = [];

  for (const item of items) {
    const med = await Medicine.findById(item.medicineId);
    if (!med) throw new Error(`Medicine not found: ${item.medicineId}`);

    const batch = med.batches.find(b => b.batchNumber === item.batchNumber);
    if (!batch || batch.quantity < item.quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for ${med.brandName} (Batch: ${item.batchNumber}). Available: ${batch ? batch.quantity : 0}`
      });
    }

    // Deduct stock
    batch.quantity -= item.quantity;
    await med.save();

    const lineTotal = item.quantity * batch.sellingPrice;
    subtotal += lineTotal;

    dispensedItems.push({
      medicine: med._id,
      medicineName: med.brandName,
      batchNumber: batch.batchNumber,
      quantity: item.quantity,
      unitPrice: batch.sellingPrice,
      totalPrice: lineTotal
    });

    // Check low stock trigger
    const currentStock = med.batches.reduce((acc, b) => acc + (b.quantity || 0), 0);
    if (currentStock <= med.reorderLevel) {
      addJob('inventory-alerts', 'LOW_STOCK_ALERT', {
        medicineName: med.brandName,
        currentStock,
        reorderLevel: med.reorderLevel
      });
    }
  }

  const taxAmount = (subtotal - discount) * 0.12; // 12% GST average
  const totalAmount = subtotal - discount + taxAmount;
  const dispenseNumber = await generateDispenseNumber();

  const dispense = await PharmacyDispense.create({
    hospital,
    dispenseNumber,
    patient,
    prescribedBy,
    dispensedBy: req.user._id,
    items: dispensedItems,
    subtotal,
    discount,
    taxAmount,
    totalAmount,
    paymentStatus
  });

  // Create an automated invoice for pharmacy POS
  const invoiceNumber = await generateUniqueInvoiceNumber();
  
  const invoice = await Invoice.create({
    hospital,
    invoiceNumber,
    patient,
    type: 'PHARMACY',
    referenceId: dispense._id.toString(),
    items: dispensedItems.map(d => ({
      itemType: 'MEDICINE',
      description: `${d.medicineName} (Batch: ${d.batchNumber})`,
      quantity: d.quantity,
      unitPrice: d.unitPrice,
      totalPrice: d.totalPrice
    })),
    subtotal,
    discountAmount: discount,
    taxPercent: 12,
    taxAmount,
    totalAmount,
    paidAmount: paymentStatus === 'PAID' ? totalAmount : 0,
    balanceAmount: paymentStatus === 'PAID' ? 0 : totalAmount,
    paymentStatus: paymentStatus === 'PAID' ? 'PAID' : 'UNPAID',
    ...(paymentStatus === 'PAID' ? {
      payments: [{
        receiptNumber: `REC-${Date.now().toString().slice(-6)}`,
        amount: totalAmount,
        paymentMethod: 'CASH',
        paidAt: new Date(),
        receivedBy: req.user._id
      }]
    } : {})
  });

  emitRealtimeEvent('billing', { action: 'CREATED', invoiceId: invoice._id, invoiceNumber: invoice.invoiceNumber });

  res.status(201).json({
    success: true,
    message: 'Medicines dispensed and stock deducted successfully.',
    data: { dispense, invoice }
  });
};

export const getDispenseHistory = async (req, res) => {
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;

  const history = await PharmacyDispense.find(query)
    .populate('patient', 'firstName lastName mrn phone')
    .populate('dispensedBy', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: history.length, data: history });
};
