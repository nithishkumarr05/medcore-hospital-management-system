import express from 'express';
import { getUsers, getDoctors, createUser, updateUser } from '../controllers/userController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/rbacMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getUsers)
  .post(authorizeRoles('SUPER_ADMIN', 'HOSPITAL_ADMIN'), createUser);

router.get('/doctors', getDoctors);

router.route('/:id')
  .put(authorizeRoles('SUPER_ADMIN', 'HOSPITAL_ADMIN'), updateUser);

export default router;
