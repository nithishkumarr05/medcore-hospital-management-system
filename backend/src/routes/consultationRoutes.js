import express from 'express';
import { getEncounters, createEncounter, getEncounterById } from '../controllers/consultationController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { logAudit } from '../middlewares/auditMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getEncounters)
  .post(logAudit('CREATE_ENCOUNTER', 'OPD_CONSULTATION'), createEncounter);

router.route('/:id')
  .get(getEncounterById);

export default router;
