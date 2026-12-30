import { Router } from 'express';
import * as prescriptionController from '../controllers/prescriptionController.js';
import { authenticate } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  createPrescriptionValidator,
  listPrescriptionsValidator,
  prescriptionIdValidator,
  updatePrescriptionValidator,
} from '../validators/prescriptionValidators.js';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  listPrescriptionsValidator,
  validateRequest,
  prescriptionController.listPrescriptions
);
router.get(
  '/:id',
  prescriptionIdValidator,
  validateRequest,
  prescriptionController.getPrescription
);
router.post(
  '/',
  createPrescriptionValidator,
  validateRequest,
  prescriptionController.createPrescription
);
router.patch(
  '/:id',
  updatePrescriptionValidator,
  validateRequest,
  prescriptionController.updatePrescription
);
router.delete(
  '/:id',
  prescriptionIdValidator,
  validateRequest,
  prescriptionController.deletePrescription
);

export default router;
