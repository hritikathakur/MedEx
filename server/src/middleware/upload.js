import multer from 'multer';
import path from 'node:path';
import { AppError } from '../utils/apiResponse.js';

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
]);

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png']);

const storage = multer.memoryStorage();

export const uploadSingleDocument = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
      return cb(
        new AppError(
          'Unsupported file type. Please upload a PDF (.pdf), JPEG (.jpg, .jpeg), or PNG (.png) file.',
          400
        )
      );
    }
    return cb(null, true);
  },
}).single('file');

/**
 * Verifies file magic bytes match the declared MIME type to guard against spoofed extensions.
 */
export function verifyFileSignature(buffer, mimeType) {
  if (!buffer || buffer.length < 4) return false;

  if (mimeType === 'application/pdf') {
    // %PDF
    return (
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46
    );
  }
  if (mimeType === 'image/jpeg') {
    // FF D8 FF
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    // 89 50 4E 47
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  return false;
}

export function handleUploadMiddleware(req, res, next) {
  uploadSingleDocument(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(
          new AppError(
            'File exceeds the 10 MB size limit. Please upload a smaller file.',
            400
          )
        );
      }
      return next(new AppError(`Upload error: ${err.message}`, 400));
    }
    return next(err);
  });
}
