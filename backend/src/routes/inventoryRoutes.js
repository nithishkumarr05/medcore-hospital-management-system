import express from 'express';
import { 
  getSuppliers, 
  createSupplier, 
  getInventoryItems, 
  createInventoryItem, 
  getPurchaseOrders, 
  createPurchaseOrder, 
  receiveGRN 
} from '../controllers/inventoryController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/suppliers')
  .get(getSuppliers)
  .post(logAudit('CREATE_SUPPLIER', 'INVENTORY'), createSupplier);

router.route('/items')
  .get(getInventoryItems)
  .post(logAudit('CREATE_INVENTORY_ITEM', 'INVENTORY'), createInventoryItem);

router.route('/purchase-orders')
  .get(getPurchaseOrders)
  .post(logAudit('CREATE_PURCHASE_ORDER', 'INVENTORY'), createPurchaseOrder);

router.route('/purchase-orders/:id/grn')
  .post(logAudit('RECEIVE_GRN', 'INVENTORY'), receiveGRN);

export default router;
