import {
  deletePrivateDocument,
  getPrivateDocument,
  listPrivateDocuments,
  savePrivateDocument,
  updatePrivateDocument,
} from '../store/documentStore.js';
import { verifyFileSignature } from '../middleware/upload.js';
import {
  explainExtractedDocumentWithGemini,
  extractDocumentWithGemini,
} from '../services/ai/documentAiService.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listDocuments = asyncHandler(async (req, res) => {
  const { category } = req.query;
  if (category && !['report', 'prescription'].includes(category)) {
    throw new AppError('Invalid document category', 400);
  }
  const documents = listPrivateDocuments(req.user._id, category);
  return sendSuccess(res, { data: { documents, count: documents.length } });
});

export const uploadDocument = asyncHandler(async (req, res) => {
  const { category, displayName } = req.body;
  if (!['report', 'prescription'].includes(category)) {
    throw new AppError(
      'Document category must be "report" or "prescription"',
      400
    );
  }

  if (!req.file) {
    throw new AppError('No file uploaded. Select a PDF, JPG, or PNG file.', 400);
  }

  if (!verifyFileSignature(req.file.buffer, req.file.mimetype)) {
    throw new AppError(
      'File content does not match the declared file type. Upload a valid PDF, JPG, or PNG.',
      400
    );
  }

  const metadata = savePrivateDocument({
    userId: req.user._id,
    category,
    displayName: typeof displayName === 'string' ? displayName.trim() : '',
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    buffer: req.file.buffer,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Document uploaded securely to temporary session storage',
    data: { document: metadata },
  });
});

export const getDocumentMetadata = asyncHandler(async (req, res) => {
  const entry = getPrivateDocument(req.user._id, req.params.id);
  if (!entry) {
    throw new AppError('Document not found', 404);
  }
  return sendSuccess(res, { data: { document: { ...entry.metadata } } });
});

/**
 * Serves the document binary strictly through an authorized backend endpoint.
 * Never exposes files via a public static folder or permanent URL.
 */
export const streamDocumentFile = asyncHandler(async (req, res) => {
  const entry = getPrivateDocument(req.user._id, req.params.id);
  if (!entry || !entry.buffer) {
    throw new AppError('Document not found', 404);
  }

  res.setHeader('Content-Type', entry.metadata.mimeType);
  res.setHeader(
    'Content-Disposition',
    `inline; filename="${entry.metadata.fileName}"`
  );
  res.setHeader('Cache-Control', 'no-store, private');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.send(entry.buffer);
});

export const renameDocument = asyncHandler(async (req, res) => {
  const { displayName } = req.body;
  const trimmed = typeof displayName === 'string' ? displayName.trim() : '';
  if (!trimmed || trimmed.length > 180) {
    throw new AppError(
      'Document name must be between 1 and 180 characters',
      400
    );
  }

  const updated = updatePrivateDocument(req.user._id, req.params.id, {
    displayName: trimmed,
  });
  if (!updated) {
    throw new AppError('Document not found', 404);
  }

  return sendSuccess(res, {
    message: 'Document renamed successfully',
    data: { document: updated },
  });
});

export const extractDocument = asyncHandler(async (req, res) => {
  const { consent } = req.body || {};
  if (consent !== true) {
    throw new AppError(
      'Explicit user consent is required before sending a document to Gemini AI for text extraction.',
      400
    );
  }

  const entry = getPrivateDocument(req.user._id, req.params.id);
  if (!entry || !entry.buffer) {
    throw new AppError('Document not found', 404);
  }

  updatePrivateDocument(req.user._id, req.params.id, {
    status: 'extracting',
    aiConsentAt: new Date().toISOString(),
  });

  try {
    const result = await extractDocumentWithGemini({
      buffer: entry.buffer,
      mimeType: entry.metadata.mimeType,
      category: entry.metadata.category,
    });

    const updated = updatePrivateDocument(req.user._id, req.params.id, {
      status: 'extracted',
      extractionMethod: result.extractionMethod,
      extractedData: result.extractedData,
      rawExtractedText: result.rawExtractedText,
      aiModel: result.model,
    });

    return sendSuccess(res, {
      message: 'Document contents extracted successfully',
      data: { document: updated },
    });
  } catch (err) {
    updatePrivateDocument(req.user._id, req.params.id, {
      status: 'failed',
    });
    throw err;
  }
});

export const explainDocument = asyncHandler(async (req, res) => {
  const { consent } = req.body || {};
  if (consent !== true) {
    throw new AppError(
      'Explicit user consent is required before sending extracted information to Gemini AI.',
      400
    );
  }

  const entry = getPrivateDocument(req.user._id, req.params.id);
  if (!entry) {
    throw new AppError('Document not found', 404);
  }

  if (!entry.metadata.extractedData && !entry.metadata.rawExtractedText) {
    throw new AppError(
      'Extract the document contents before requesting an AI explanation.',
      400
    );
  }

  const result = await explainExtractedDocumentWithGemini({
    category: entry.metadata.category,
    extractedData: entry.metadata.extractedData,
    rawText: entry.metadata.rawExtractedText,
  });

  const updated = updatePrivateDocument(req.user._id, req.params.id, {
    aiExplanation: result.explanation,
    aiModel: result.model,
    aiGeneratedAt: new Date().toISOString(),
    aiConsentAt: entry.metadata.aiConsentAt || new Date().toISOString(),
  });

  return sendSuccess(res, {
    message: 'AI explanation generated successfully',
    data: {
      document: updated,
      disclaimer: result.disclaimer,
    },
  });
});

export const removeDocument = asyncHandler(async (req, res) => {
  const deleted = deletePrivateDocument(req.user._id, req.params.id);
  if (!deleted) {
    throw new AppError('Document not found', 404);
  }
  return sendSuccess(res, { message: 'Document permanently deleted from session' });
});
