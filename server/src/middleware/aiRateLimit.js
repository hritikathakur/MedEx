import { AppError } from '../utils/apiResponse.js';

/**
 * Simple zero-dependency sliding-window rate limiter for AI endpoints.
 * Defaults to 20 requests per 60 seconds per client IP.
 */
export function createAiRateLimiter({
  windowMs = 60_000,
  maxRequests = 20,
} = {}) {
  const hits = new Map();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const timestamps = (hits.get(key) || []).filter((ts) => now - ts < windowMs);

    if (timestamps.length >= maxRequests) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((windowMs - (now - timestamps[0])) / 1000)
      );
      res.set('Retry-After', String(retryAfterSeconds));
      return next(
        new AppError(
          'Too many AI requests. Please wait a moment and try again.',
          429
        )
      );
    }

    timestamps.push(now);
    hits.set(key, timestamps);
    return next();
  };
}
