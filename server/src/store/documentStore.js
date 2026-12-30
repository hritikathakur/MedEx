import path from 'node:path';
import { randomUUID } from 'node:crypto';

/**
 * Private in-memory binary document store for the MedEx hackathon prototype.
 * WARNING: Documents are held ONLY in Node.js process memory and reset on server restart.
 * NOT production-ready storage. Production requires encrypted object storage (e.g. S3/GCS)
 * and a persistent database (MongoDB).
 *
 * Files are NEVER stored in public/ folders and have NO public URLs.
 */

const documents = new Map(); // id -> { metadata, buffer }

export function sanitizeFileName(rawName = 'document') {
  const base = path.basename(String(rawName));
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_+/g, '_');
  return cleaned.slice(0, 120) || 'document';
}

export function savePrivateDocument({
  userId,
  category, // 'report' | 'prescription'
  displayName,
  originalName,
  mimeType,
  buffer,
}) {
  const id = `doc-${randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  const safeName = sanitizeFileName(originalName);

  const metadata = {
    _id: id,
    user: userId,
    category,
    displayName: (displayName || safeName.replace(/\.[^.]+$/, '')).slice(0, 180),
    fileName: safeName,
    mimeType,
    sizeBytes: buffer.length,
    status: 'uploaded', // 'uploaded' | 'extracting' | 'extracted' | 'failed'
    extractionMethod: null, // 'gemini_pdf' | 'gemini_vision' | 'manual_text'
    extractedData: null,
    rawExtractedText: '',
    aiExplanation: null,
    aiModel: null,
    aiGeneratedAt: null,
    aiConsentAt: null,
    uploadedAt: now,
    updatedAt: now,
  };

  documents.set(id, { metadata, buffer });
  return { ...metadata };
}

export function listPrivateDocuments(userId, category) {
  const list = [];
  for (const { metadata } of documents.values()) {
    if (metadata.user !== userId) continue;
    if (category && metadata.category !== category) continue;
    list.push({ ...metadata });
  }
  return list.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
}

export function getPrivateDocument(userId, id) {
  const entry = documents.get(id);
  if (!entry || entry.metadata.user !== userId) return null;
  return entry;
}

export function updatePrivateDocument(userId, id, updates) {
  const entry = documents.get(id);
  if (!entry || entry.metadata.user !== userId) return null;
  Object.assign(entry.metadata, updates, {
    updatedAt: new Date().toISOString(),
  });
  return { ...entry.metadata };
}

export function deletePrivateDocument(userId, id) {
  const entry = documents.get(id);
  if (!entry || entry.metadata.user !== userId) return false;
  // Zero out reference before deleting
  entry.buffer = null;
  documents.delete(id);
  return true;
}

export function getDocumentCounts() {
  let reports = 0;
  let prescriptions = 0;
  for (const { metadata } of documents.values()) {
    if (metadata.category === 'report') reports += 1;
    else if (metadata.category === 'prescription') prescriptions += 1;
  }
  return { reports, prescriptions, total: reports + prescriptions };
}
