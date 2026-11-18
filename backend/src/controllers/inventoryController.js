import { Supplier, InventoryItem, PurchaseOrder } from '../models/Inventory.js';

export const getSuppliers = async (req, res) => {
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  const suppliers = await Supplier.find(query);
  res.json({ success: true, count: suppliers.length, data: suppliers });
};

export const createSupplier = async (req, res) => {
  const supplier = await Supplier.create({
    ...req.body,
    hospital: req.hospitalId || req.body.hospital
  });
  res.status(201).json({ success: true, data: supplier });
};

export const getInventoryItems = async (req, res) => {
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  const items = await InventoryItem.find(query).populate('preferredSupplier', 'name phone');
  res.json({ success: true, count: items.length, data: items });
};

export const createInventoryItem = async (req, res) => {
  const item = await InventoryItem.create({
    ...req.body,
    hospital: req.hospitalId || req.body.hospital
  });
  res.status(201).json({ success: true, data: item });
};

export const getPurchaseOrders = async (req, res) => {
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  const pos = await PurchaseOrder.find(query)
    .populate('supplier', 'name phone contactPerson')
    .sort({ createdAt: -1 });
  res.json({ success: true, count: pos.length, data: pos });
};

export const createPurchaseOrder = async (req, res) => {
  const count = await PurchaseOrder.countDocuments();
  const poNumber = `PO-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

  const po = await PurchaseOrder.create({
    ...req.body,
    hospital: req.hospitalId || req.body.hospital,
    poNumber,
    orderedBy: req.user._id,
    status: 'REQUISITION'
  });

  res.status(201).json({ success: true, data: po });
};

export const receiveGRN = async (req, res) => {
  const { id } = req.params;
  const { grnNumber } = req.body;

  const po = await PurchaseOrder.findById(id);
  if (!po) return res.status(404).json({ success: false, message: 'PO not found' });

  po.status = 'GRN_RECEIVED';
  po.grnNumber = grnNumber || `GRN-${Date.now().toString().slice(-6)}`;
  po.grnDate = new Date();

  // Increment item stock
  for (const itm of po.items) {
    if (itm.item) {
      await InventoryItem.findByIdAndUpdate(itm.item, {
        $inc: { currentStock: itm.quantityOrdered }
      });
    }
  }

  await po.save();
  res.json({ success: true, message: 'GRN received and inventory levels incremented.', data: po });
};
