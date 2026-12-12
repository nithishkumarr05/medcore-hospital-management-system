import { LabTest, LabOrder } from '../models/LabTest.js';
import { emitRealtimeEvent } from '../utils/eventBus.js';
import { createUnpaidInvoice } from '../utils/invoiceHelper.js';

const generateLabOrderNumber = async () => {
  const count = await LabOrder.countDocuments();
  const year = new Date().getFullYear();
  return `LAB-${year}-${String(count + 1).padStart(4, '0')}`;
};

// Catalogue
export const getLabTests = async (req, res) => {
  const filter = {};
  if (req.hospitalId) filter.hospital = req.hospitalId;
  const tests = await LabTest.find(filter);
  res.json({ success: true, count: tests.length, data: tests });
};

export const createLabTest = async (req, res) => {
  const test = await LabTest.create({
    ...req.body,
    hospital: req.hospitalId || req.body.hospital
  });
  res.status(201).json({ success: true, data: test });
};

// Orders
export const getLabOrders = async (req, res) => {
  const { status, patientId } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  if (status) query.overallStatus = status;
  if (patientId) query.patient = patientId;

  const orders = await LabOrder.find(query)
    .populate('patient', 'firstName lastName mrn dateOfBirth gender phone')
    .populate('doctor', 'name specialty')
    .populate('tests.test')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: orders.length, data: orders });
};

export const createLabOrder = async (req, res) => {
  const orderNumber = await generateLabOrderNumber();
  const barcode = `BAR-${Date.now().toString().slice(-6)}`;
  const hospital = req.hospitalId || req.body.hospital;

  const order = await LabOrder.create({
    ...req.body,
    hospital,
    doctor: req.user._id,
    orderNumber,
    barcode,
    overallStatus: 'ORDERED'
  });

  // Auto-generate UNPAID Lab Invoice if tests have pricing
  if (Array.isArray(req.body.tests) && req.body.tests.length > 0) {
    const testIds = req.body.tests.map(t => t.test).filter(Boolean);
    const catalogTests = testIds.length > 0 ? await LabTest.find({ _id: { $in: testIds } }).lean() : [];
    const catalogMap = new Map(catalogTests.map(ct => [ct._id.toString(), ct]));

    const invoiceItems = req.body.tests
      .map((t) => {
        const cat = t.test ? catalogMap.get(t.test.toString()) : null;
        const unitPrice = Number(t.price ?? cat?.price ?? 0);
        if (unitPrice <= 0) return null;
        return {
          itemType: 'LAB_TEST',
          description: t.testName || cat?.name || 'Laboratory Investigation',
          quantity: 1,
          unitPrice,
          totalPrice: unitPrice
        };
      })
      .filter(Boolean);

    if (invoiceItems.length > 0) {
      await createUnpaidInvoice({
        hospital,
        patient: req.body.patient,
        type: 'LAB',
        referenceId: order._id.toString(),
        items: invoiceItems
      });
    }
  }

  emitRealtimeEvent('laboratory', { action: 'CREATED', orderNumber: order.orderNumber });

  res.status(201).json({ success: true, data: order });
};

export const collectSample = async (req, res) => {
  const { id } = req.params;
  const order = await LabOrder.findById(id);
  if (!order) return res.status(404).json({ success: false, message: 'Lab order not found' });

  order.sampleCollectedAt = new Date();
  order.technician = req.user._id;
  order.overallStatus = 'COLLECTED';
  order.tests.forEach(t => {
    t.status = 'SAMPLE_COLLECTED';
  });

  await order.save();
  emitRealtimeEvent('laboratory', { action: 'COLLECTED', orderId: order._id });
  res.json({ success: true, message: 'Sample collected and barcode assigned.', data: order });
};

export const enterResults = async (req, res) => {
  const { id } = req.params;
  const { testIndex, results } = req.body;

  const order = await LabOrder.findById(id);
  if (!order) return res.status(404).json({ success: false, message: 'Lab order not found' });

  if (order.tests[testIndex]) {
    order.tests[testIndex].results = results;
    order.tests[testIndex].status = 'RESULT_ENTERED';
  }

  order.overallStatus = 'PROCESSING';
  await order.save();
  emitRealtimeEvent('laboratory', { action: 'RESULT_ENTERED', orderId: order._id });
  res.json({ success: true, data: order });
};

export const verifyReport = async (req, res) => {
  const { id } = req.params;

  const order = await LabOrder.findById(id);
  if (!order) return res.status(404).json({ success: false, message: 'Lab order not found' });

  order.verifiedBy = req.user._id;
  order.verifiedAt = new Date();
  order.overallStatus = 'VERIFIED';
  order.tests.forEach(t => {
    t.status = 'VERIFIED';
  });

  await order.save();
  emitRealtimeEvent('laboratory', { action: 'VERIFIED', orderId: order._id });
  res.json({ success: true, message: 'Laboratory report verified and released.', data: order });
};
