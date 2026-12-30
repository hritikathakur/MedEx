import * as userService from '../services/userService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getMe = asyncHandler(async (req, res) => {
  const user = await userService.getUserProfile(req.user._id);
  return sendSuccess(res, { data: { user } });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await userService.updateUserProfile(req.user._id, req.body);
  return sendSuccess(res, {
    message: 'Profile updated successfully',
    data: { user },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await userService.changeUserPassword(
    req.user._id,
    currentPassword,
    newPassword
  );
  return sendSuccess(res, { message: 'Password updated successfully' });
});

export const deactivateMe = asyncHandler(async (req, res) => {
  await userService.deactivateUserAccount(req.user._id);
  return sendSuccess(res, { message: 'Account deactivated successfully' });
});
