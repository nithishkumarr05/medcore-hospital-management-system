import express from 'express';
import { login, getMe, switchRoleDemo } from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/switch-role', switchRoleDemo);

export default router;
