import express from 'express';
import { 
  getMedicines, 
  createMedicine, 
  addBatch, 
  dispensePrescription, 
  getDispenseHistory 
} from '../controllers/pharmacyController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/medicines')
  .get(getMedicines)
  .post(createMedicine);

router.route('/medicines/:id/batches')
  .post(logAudit('ADD_MEDICINE_BATCH', 'PHARMACY'), addBatch);

router.route('/dispense')
  .post(logAudit('DISPENSE_MEDICINE', 'PHARMACY'), dispensePrescription);

router.route('/dispense-history')
  .get(getDispenseHistory);

export default router;
