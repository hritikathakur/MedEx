import * as authService from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password } = req.body;
  const result = await authService.registerUser({ fullName, email, password });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Account registered successfully',
    data: result,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.loginUser({ email, password });

  return sendSuccess(res, {
    message: 'Login successful',
    data: result,
  });
});
