import express from 'express';
import { 
  getHospitals, 
  createHospital, 
  getDepartments, 
  createDepartment, 
  getWards, 
  createWard, 
  getBeds, 
  updateBedStatus 
} from '../controllers/hospitalController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/rbacMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getHospitals)
  .post(protect, authorizeRoles('SUPER_ADMIN'), createHospital);

router.route('/departments')
  .get(protect, getDepartments)
  .post(protect, authorizeRoles('SUPER_ADMIN', 'HOSPITAL_ADMIN'), createDepartment);

router.route('/wards')
  .get(protect, getWards)
  .post(protect, authorizeRoles('SUPER_ADMIN', 'HOSPITAL_ADMIN'), createWard);

router.route('/beds')
  .get(protect, getBeds);

router.route('/beds/:id/status')
  .patch(protect, updateBedStatus);

export default router;
