import express from 'express';
import { getBloodUnits, registerBloodUnit, issueBloodUnit } from '../controllers/bloodBankController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getBloodUnits)
  .post(logAudit('REGISTER_BLOOD_UNIT', 'BLOOD_BANK'), registerBloodUnit);

router.route('/:id/issue')
  .post(logAudit('ISSUE_BLOOD_UNIT', 'BLOOD_BANK'), issueBloodUnit);

export default router;
