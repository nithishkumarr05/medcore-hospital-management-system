import express from 'express';
import { getDashboardSummary, getDepartmentRevenue } from '../controllers/reportController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/dashboard-summary', getDashboardSummary);
router.get('/department-revenue', getDepartmentRevenue);

export default router;
