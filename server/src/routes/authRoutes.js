import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import {
  loginValidator,
  registerValidator,
} from '../validators/authValidators.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.post('/register', registerValidator, validateRequest, authController.register);
router.post('/login', loginValidator, validateRequest, authController.login);

export default router;
