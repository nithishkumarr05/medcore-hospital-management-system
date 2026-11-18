import express from 'express';
import { getRadiologyOrders, createRadiologyOrder, updateRadiologyStudy } from '../controllers/radiologyController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getRadiologyOrders)
  .post(logAudit('CREATE_RADIOLOGY_ORDER', 'RADIOLOGY'), createRadiologyOrder);

router.route('/:id/report')
  .post(logAudit('REPORT_RADIOLOGY_STUDY', 'RADIOLOGY'), updateRadiologyStudy);

export default router;
