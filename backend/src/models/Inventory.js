import mongoose from 'mongoose';

const supplierSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  name: { type: String, required: true },
  contactPerson: String,
  phone: { type: String, required: true },
  email: String,
  address: String,
  gstin: String,
  rating: { type: Number, default: 5 },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' }
}, {
  timestamps: true
});

export const Supplier = mongoose.model('Supplier', supplierSchema);

const inventoryItemSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  itemCode: { type: String, required: true },
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['SURGICAL_CONSUMABLES', 'PPE_HYGIENE', 'DIAGNOSTIC_REAGENTS', 'LINEN_LAUNDRY', 'GENERAL_STORE', 'BIOMEDICAL_PARTS'],
    default: 'SURGICAL_CONSUMABLES'
  },
  unit: { type: String, default: 'Box' },
  currentStock: { type: Number, default: 0 },
  reorderLevel: { type: Number, default: 10 },
  unitCost: { type: Number, default: 100 },
  preferredSupplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  locationShelf: String
}, {
  timestamps: true
});

inventoryItemSchema.index({ hospital: 1, itemCode: 1 }, { unique: true });

export const InventoryItem = mongoose.model('InventoryItem', inventoryItemSchema);

const purchaseOrderSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  poNumber: { type: String, required: true, unique: true }, // e.g. PO-2026-0001
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  items: [{
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem' },
    itemName: String,
    quantityOrdered: Number,
    quantityReceived: { type: Number, default: 0 },
    unitPrice: Number,
    totalPrice: Number
  }],
  totalAmount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['REQUISITION', 'APPROVED', 'ORDERED', 'GRN_RECEIVED', 'CANCELLED'],
    default: 'REQUISITION'
  },
  grnNumber: String,
  grnDate: Date,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  orderedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  remarks: String
}, {
  timestamps: true
});

export const PurchaseOrder = mongoose.model('PurchaseOrder', purchaseOrderSchema);
