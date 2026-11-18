import express from 'express';
import { getAppointments, createAppointment, updateAppointmentStatus } from '../controllers/appointmentController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getAppointments)
  .post(logAudit('BOOK_APPOINTMENT', 'APPOINTMENTS'), createAppointment);

router.route('/:id/status')
  .patch(logAudit('UPDATE_APPOINTMENT_STATUS', 'APPOINTMENTS'), updateAppointmentStatus);

export default router;
