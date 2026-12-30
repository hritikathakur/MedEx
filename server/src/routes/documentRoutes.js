import { Router } from 'express';
import * as documentController from '../controllers/documentController.js';
import { authenticate } from '../middleware/auth.js';
import { handleUploadMiddleware } from '../middleware/upload.js';
import { createAiRateLimiter } from '../middleware/aiRateLimit.js';

const router = Router();
const aiLimiter = createAiRateLimiter({ windowMs: 60_000, maxRequests: 15 });

// All private document operations require authentication (demo user fallback only in prototype mode)
router.use(authenticate);

router.get('/', documentController.listDocuments);
router.post('/upload', handleUploadMiddleware, documentController.uploadDocument);
router.get('/:id', documentController.getDocumentMetadata);
router.get('/:id/file', documentController.streamDocumentFile);
router.patch('/:id', documentController.renameDocument);
router.post('/:id/extract', aiLimiter, documentController.extractDocument);
router.post('/:id/explain', aiLimiter, documentController.explainDocument);
router.delete('/:id', documentController.removeDocument);

export default router;
