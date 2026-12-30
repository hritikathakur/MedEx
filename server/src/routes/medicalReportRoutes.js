import { Router } from 'express';
import * as reportController from '../controllers/medicalReportController.js';
import { authenticate } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  createReportValidator,
  listReportsValidator,
  reportIdValidator,
  updateReportValidator,
} from '../validators/medicalReportValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', listReportsValidator, validateRequest, reportController.listReports);
router.get('/:id', reportIdValidator, validateRequest, reportController.getReport);
router.post('/', createReportValidator, validateRequest, reportController.createReport);
router.patch('/:id', updateReportValidator, validateRequest, reportController.updateReport);
router.delete('/:id', reportIdValidator, validateRequest, reportController.deleteReport);

export default router;
