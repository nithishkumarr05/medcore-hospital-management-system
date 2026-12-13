import express from 'express';
import { getPatients, getPatientById, getMyPortal, createPatient, updatePatient } from '../controllers/patientController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/rbacMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

// Dedicated self-service endpoint for authenticated patient portal
router.get('/my/portal', getMyPortal);

router.route('/')
  .get(getPatients)
  .post(
    authorizeRoles('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'RECEPTIONIST', 'DOCTOR', 'NURSE'),
    logAudit('CREATE_PATIENT', 'PATIENT_MODULE'),
    createPatient
  );

router.route('/:id')
  .get(getPatientById)
  .put(
    authorizeRoles('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'RECEPTIONIST', 'DOCTOR', 'NURSE'),
    logAudit('UPDATE_PATIENT', 'PATIENT_MODULE'),
    updatePatient
  );

export default router;
