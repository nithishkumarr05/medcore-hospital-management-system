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
import { authorizeRoles } from '../middlewares/rbacMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

const BILLING_STAFF = ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING_CASHIER', 'PHARMACIST', 'RECEPTIONIST'];

router.route('/invoices')
  .get(getInvoices)
  .post(authorizeRoles(...BILLING_STAFF), logAudit('CREATE_INVOICE', 'BILLING'), createInvoice);

router.route('/invoices/:id/pay')
  .post(authorizeRoles(...BILLING_STAFF), logAudit('COLLECT_PAYMENT', 'BILLING'), collectPayment);

router.route('/invoices/:id/refund')
  .post(authorizeRoles(...BILLING_STAFF), logAudit('PROCESS_REFUND', 'BILLING'), processRefund);

router.route('/insurance-claims')
  .get(authorizeRoles(...BILLING_STAFF), getInsuranceClaims)
  .post(authorizeRoles(...BILLING_STAFF), logAudit('CREATE_INSURANCE_CLAIM', 'INSURANCE'), createInsuranceClaim);

router.route('/insurance-claims/:id')
  .put(authorizeRoles(...BILLING_STAFF), logAudit('UPDATE_INSURANCE_CLAIM', 'INSURANCE'), updateInsuranceClaimStatus);

export default router;
