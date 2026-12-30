import { Router } from 'express';
import * as historyController from '../controllers/medicalHistoryController.js';
import { authenticate } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  createHistoryValidator,
  historyIdValidator,
  listHistoryValidator,
  updateHistoryValidator,
} from '../validators/medicalHistoryValidators.js';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  listHistoryValidator,
  validateRequest,
  historyController.listHistory
);
router.get(
  '/:id',
  historyIdValidator,
  validateRequest,
  historyController.getHistoryEntry
);
router.post(
  '/',
  createHistoryValidator,
  validateRequest,
  historyController.createHistoryEntry
);
router.patch(
  '/:id',
  updateHistoryValidator,
  validateRequest,
  historyController.updateHistoryEntry
);
router.delete(
  '/:id',
  historyIdValidator,
  validateRequest,
  historyController.deleteHistoryEntry
);

export default router;
