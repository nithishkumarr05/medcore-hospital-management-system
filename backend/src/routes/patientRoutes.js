import express from 'express';
import { getPatients, getPatientById, createPatient, updatePatient } from '../controllers/patientController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getPatients)
  .post(logAudit('CREATE_PATIENT', 'PATIENT_MODULE'), createPatient);

router.route('/:id')
  .get(getPatientById)
  .put(logAudit('UPDATE_PATIENT', 'PATIENT_MODULE'), updatePatient);

export default router;
