import bcrypt from 'bcryptjs';
import { store } from '../store/memoryStore.js';
import { AppError } from '../utils/apiResponse.js';

function sanitizeUser(user) {
  const { passwordHash: _removed, ...safe } = user;
  return safe;
}

export async function getUserProfile(userId) {
  const user = store.users.find((u) => u._id === userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return sanitizeUser(user);
}

export async function updateUserProfile(userId, updates) {
  const user = store.users.find((u) => u._id === userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (updates.fullName !== undefined) {
    user.fullName = updates.fullName;
  }

  if (updates.profile) {
    const allowedProfileFields = [
      'dateOfBirth',
      'phone',
      'preferredUnits',
      'preferredLanguage',
    ];
    for (const field of allowedProfileFields) {
      if (updates.profile[field] !== undefined) {
        user.profile[field] = updates.profile[field];
      }
    }
    if (updates.profile.notifications) {
      if (updates.profile.notifications.reportAlerts !== undefined) {
        user.profile.notifications.reportAlerts =
          updates.profile.notifications.reportAlerts;
      }
      if (updates.profile.notifications.reminderAlerts !== undefined) {
        user.profile.notifications.reminderAlerts =
          updates.profile.notifications.reminderAlerts;
      }
    }
  }

  user.updatedAt = new Date().toISOString();
  return sanitizeUser(user);
}

export async function changeUserPassword(userId, currentPassword, newPassword) {
  const user = store.users.find((u) => u._id === userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  if (!user.passwordHash) {
    throw new AppError(
      'Demo profile does not have a password configured. Register a user account to change passwords.',
      400
    );
  }

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 400);
  }

  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(newPassword, salt);
  user.updatedAt = new Date().toISOString();
}

export async function deactivateUserAccount(userId) {
  const user = store.users.find((u) => u._id === userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  user.isActive = false;
  user.updatedAt = new Date().toISOString();
}
