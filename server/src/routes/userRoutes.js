import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import {
  changePasswordValidator,
  updateProfileValidator,
} from '../validators/userValidators.js';

const router = Router();

router.use(authenticate);

router.get('/me', userController.getMe);
router.patch('/me', updateProfileValidator, validateRequest, userController.updateMe);
router.patch(
  '/me/password',
  changePasswordValidator,
  validateRequest,
  userController.changePassword
);
router.delete('/me', userController.deactivateMe);

export default router;
