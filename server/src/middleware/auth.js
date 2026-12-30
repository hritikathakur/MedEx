import { DEMO_USER_ID, store } from '../store/memoryStore.js';
import { verifyAuthToken } from '../utils/token.js';
import { AppError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Prototype authentication middleware:
 * - If a Bearer JWT is provided, validates it against the in-memory store.
 * - If no Authorization header is provided, attaches the temporary Demo User
 *   so hackathon prototype endpoints can be demonstrated immediately.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';

  if (!authHeader) {
    const demoUser = store.users.find((u) => u._id === DEMO_USER_ID);
    if (!demoUser) {
      throw new AppError('Demo user not available', 500);
    }
    req.user = demoUser;
    return next();
  }

  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Invalid Authorization header format', 401);
  }

  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch {
    throw new AppError('Invalid or expired authentication token', 401);
  }

  const user = store.users.find((u) => u._id === payload.sub && u.isActive);
  if (!user) {
    throw new AppError('Account not found or inactive', 401);
  }

  req.user = user;
  return next();
});

export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    // Prototype mode allows demo user to test reference CRUD; restrict only if explicitly needed later
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (
      req.user._id !== DEMO_USER_ID &&
      !allowedRoles.includes(req.user.role)
    ) {
      return next(
        new AppError('You do not have permission to perform this action', 403)
      );
    }
    return next();
  };
}
