import express from 'express';
import { getEmergencies, createEmergency, updateEmergency } from '../controllers/emergencyController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getEmergencies)
  .post(logAudit('CREATE_EMERGENCY', 'EMERGENCY_MODULE'), createEmergency);

router.route('/:id')
  .put(logAudit('UPDATE_EMERGENCY', 'EMERGENCY_MODULE'), updateEmergency);

export default router;
