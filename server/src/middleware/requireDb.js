import mongoose from 'mongoose';
import { AppError } from '../utils/apiResponse.js';

/**
 * Fails fast with 503 when MongoDB is not connected so database-dependent
 * endpoints do not hang waiting for Mongoose query buffering.
 */
export function requireDatabase(_req, _res, next) {
  if (mongoose.connection.readyState !== 1) {
    return next(
      new AppError(
        'Database is currently unavailable. Connect MongoDB to use this endpoint.',
        503
      )
    );
  }
  return next();
}
