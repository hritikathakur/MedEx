import { Router } from 'express';
import * as nutritionController from '../controllers/nutritionController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  createNutritionValidator,
  listNutritionValidator,
  nutritionIdValidator,
  updateNutritionValidator,
} from '../validators/nutritionValidators.js';

const router = Router();

// Public read access for educational nutrition reference
router.get(
  '/',
  listNutritionValidator,
  validateRequest,
  nutritionController.listGuides
);
router.get('/:identifier', nutritionController.getGuide);

// Admin-only write access
router.post(
  '/',
  authenticate,
  authorizeRoles('admin'),
  createNutritionValidator,
  validateRequest,
  nutritionController.createGuide
);
router.patch(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  updateNutritionValidator,
  validateRequest,
  nutritionController.updateGuide
);
router.delete(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  nutritionIdValidator,
  validateRequest,
  nutritionController.deleteGuide
);

export default router;
