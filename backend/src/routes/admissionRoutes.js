import express from 'express';
import { 
  getAdmissions, 
  createAdmission, 
  transferBed, 
  addNursingNote, 
  addMedicationAdministration, 
  dischargePatient 
} from '../controllers/admissionController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getAdmissions)
  .post(logAudit('CREATE_ADMISSION', 'IPD_MANAGEMENT'), createAdmission);

router.route('/:id/transfer')
  .post(logAudit('TRANSFER_BED', 'IPD_MANAGEMENT'), transferBed);

router.route('/:id/nursing-notes')
  .post(logAudit('ADD_NURSING_NOTE', 'NURSING'), addNursingNote);

router.route('/:id/medication-admin')
  .post(logAudit('RECORD_MAR', 'NURSING'), addMedicationAdministration);

router.route('/:id/discharge')
  .post(logAudit('DISCHARGE_PATIENT', 'IPD_MANAGEMENT'), dischargePatient);

export default router;
