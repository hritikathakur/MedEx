import { Router } from 'express';
import * as termController from '../controllers/medicalTermController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  createTermValidator,
  listTermsValidator,
  termIdValidator,
  updateTermValidator,
} from '../validators/medicalTermValidators.js';

const router = Router();

// Public read access for educational terminology reference
router.get('/', listTermsValidator, validateRequest, termController.listTerms);
router.get('/:identifier', termController.getTerm);

// Admin-only write access
router.post(
  '/',
  authenticate,
  authorizeRoles('admin'),
  createTermValidator,
  validateRequest,
  termController.createTerm
);
router.patch(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  updateTermValidator,
  validateRequest,
  termController.updateTerm
);
router.delete(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  termIdValidator,
  validateRequest,
  termController.deleteTerm
);

export default router;
