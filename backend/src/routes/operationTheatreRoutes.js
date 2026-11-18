import express from 'express';
import { getOTSchedules, createOTSchedule, updateOTStatus } from '../controllers/operationTheatreController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getOTSchedules)
  .post(logAudit('SCHEDULE_OT', 'OPERATION_THEATRE'), createOTSchedule);

router.route('/:id')
  .put(logAudit('UPDATE_OT', 'OPERATION_THEATRE'), updateOTStatus);

export default router;
