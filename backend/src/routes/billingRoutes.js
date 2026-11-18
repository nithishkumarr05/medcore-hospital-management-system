import express from 'express';
import { 
  getInvoices, 
  createInvoice, 
  collectPayment, 
  processRefund,
  getInsuranceClaims,
  createInsuranceClaim,
  updateInsuranceClaimStatus
} from '../controllers/billingController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/invoices')
  .get(getInvoices)
  .post(logAudit('CREATE_INVOICE', 'BILLING'), createInvoice);

router.route('/invoices/:id/pay')
  .post(logAudit('COLLECT_PAYMENT', 'BILLING'), collectPayment);

router.route('/invoices/:id/refund')
  .post(logAudit('PROCESS_REFUND', 'BILLING'), processRefund);

router.route('/insurance-claims')
  .get(getInsuranceClaims)
  .post(logAudit('CREATE_INSURANCE_CLAIM', 'INSURANCE'), createInsuranceClaim);

router.route('/insurance-claims/:id')
  .put(logAudit('UPDATE_INSURANCE_CLAIM', 'INSURANCE'), updateInsuranceClaimStatus);

export default router;
