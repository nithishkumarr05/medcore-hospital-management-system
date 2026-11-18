import express from 'express';
import { getHousekeepingTasks, createHousekeepingTask, updateHousekeepingStatus } from '../controllers/housekeepingController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getHousekeepingTasks)
  .post(logAudit('CREATE_HOUSEKEEPING_TASK', 'HOUSEKEEPING'), createHousekeepingTask);

router.route('/:id')
  .patch(logAudit('UPDATE_HOUSEKEEPING_TASK', 'HOUSEKEEPING'), updateHousekeepingStatus);

export default router;
