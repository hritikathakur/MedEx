import bcrypt from 'bcryptjs';
import { store, generateId } from '../store/memoryStore.js';
import { AppError } from '../utils/apiResponse.js';
import { signAuthToken } from '../utils/token.js';

function sanitizeUser(user) {
  const { passwordHash: _removed, ...safe } = user;
  return safe;
}

export async function registerUser({ fullName, email, password }) {
  const normalized = email.toLowerCase();
  const existing = store.users.find((u) => u.email === normalized);
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const timestamp = new Date().toISOString();

  const user = {
    _id: generateId('usr'),
    fullName,
    email: normalized,
    passwordHash,
    role: 'user',
    profile: {
      dateOfBirth: null,
      phone: '',
      preferredUnits: 'metric',
      preferredLanguage: 'en',
      notifications: { reportAlerts: false, reminderAlerts: false },
    },
    isActive: true,
    lastLoginAt: timestamp,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  store.users.push(user);
  const token = signAuthToken(user);
  return { user: sanitizeUser(user), token };
}

export async function loginUser({ email, password }) {
  const normalized = email.toLowerCase();
  const user = store.users.find((u) => u.email === normalized && u.isActive);
  if (!user || !user.passwordHash) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  user.lastLoginAt = new Date().toISOString();
  user.updatedAt = user.lastLoginAt;

  const token = signAuthToken(user);
  return { user: sanitizeUser(user), token };
}
