import express from 'express';
import { login, getMe, forgotPassword } from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.get('/me', protect, getMe);

export default router;
