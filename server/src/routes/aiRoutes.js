import { Router } from 'express';
import * as aiController from '../controllers/aiController.js';
import { createAiRateLimiter } from '../middleware/aiRateLimit.js';
import { validateRequest } from '../middleware/validate.js';
import {
  chatValidator,
  explainBiologyValidator,
  explainPrescriptionValidator,
  explainReportValidator,
  nutritionValidator,
} from '../validators/aiValidators.js';

const router = Router();
const aiLimiter = createAiRateLimiter({ windowMs: 60_000, maxRequests: 20 });

router.get('/status', aiController.getStatus);

router.post('/chat', aiLimiter, chatValidator, validateRequest, aiController.chat);
router.post(
  '/explain-report',
  aiLimiter,
  explainReportValidator,
  validateRequest,
  aiController.explainReport
);
router.post(
  '/explain-prescription',
  aiLimiter,
  explainPrescriptionValidator,
  validateRequest,
  aiController.explainPrescription
);
router.post(
  '/nutrition',
  aiLimiter,
  nutritionValidator,
  validateRequest,
  aiController.nutrition
);
router.post(
  '/explain-biology',
  aiLimiter,
  explainBiologyValidator,
  validateRequest,
  aiController.explainBiology
);

export default router;
