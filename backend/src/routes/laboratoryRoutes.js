import express from 'express';
import { 
  getLabTests, 
  createLabTest, 
  getLabOrders, 
  createLabOrder, 
  collectSample, 
  enterResults, 
  verifyReport 
} from '../controllers/laboratoryController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/tests')
  .get(getLabTests)
  .post(createLabTest);

router.route('/orders')
  .get(getLabOrders)
  .post(logAudit('CREATE_LAB_ORDER', 'LABORATORY'), createLabOrder);

router.route('/orders/:id/collect')
  .post(logAudit('COLLECT_LAB_SAMPLE', 'LABORATORY'), collectSample);

router.route('/orders/:id/results')
  .post(logAudit('ENTER_LAB_RESULTS', 'LABORATORY'), enterResults);

router.route('/orders/:id/verify')
  .post(logAudit('VERIFY_LAB_REPORT', 'LABORATORY'), verifyReport);

export default router;
