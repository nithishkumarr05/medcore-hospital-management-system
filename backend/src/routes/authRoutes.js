import express from 'express';
import { login, getMe, forgotPassword, registerPatient } from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/login', login);
router.post('/register-patient', registerPatient);
router.post('/forgot-password', forgotPassword);
router.get('/me', protect, getMe);

export default router;
