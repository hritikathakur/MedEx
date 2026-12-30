import { store, generateId } from '../store/memoryStore.js';
import { AppError } from '../utils/apiResponse.js';

function validateLinkedRecords(userId, payload) {
  if (payload.relatedReport) {
    const exists = store.reports.some(
      (r) => r._id === payload.relatedReport && r.user === userId
    );
    if (!exists) {
      throw new AppError('Related medical report not found', 404);
    }
  }
  if (payload.relatedPrescription) {
    const exists = store.prescriptions.some(
      (p) => p._id === payload.relatedPrescription && p.user === userId
    );
    if (!exists) {
      throw new AppError('Related prescription not found', 404);
    }
  }
}

export async function listMedicalHistory(
  userId,
  { entryType, status, search } = {}
) {
  const q = search ? search.toLowerCase() : '';
  return store.medicalHistory
    .filter((h) => h.user === userId)
    .filter((h) => (entryType ? h.entryType === entryType : true))
    .filter((h) => (status ? h.status === status : true))
    .filter((h) => (q ? h.title.toLowerCase().includes(q) : true))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getMedicalHistoryById(userId, entryId) {
  const entry = store.medicalHistory.find(
    (h) => h._id === entryId && h.user === userId
  );
  if (!entry) {
    throw new AppError('Medical history entry not found', 404);
  }
  return entry;
}

export async function createMedicalHistory(userId, payload) {
  validateLinkedRecords(userId, payload);
  const timestamp = new Date().toISOString();
  const entry = {
    _id: generateId('hist'),
    user: userId,
    entryType: payload.entryType,
    title: payload.title,
    status: payload.status ?? 'active',
    recordedDate: payload.recordedDate ?? null,
    notes: payload.notes ?? '',
    relatedReport: payload.relatedReport ?? null,
    relatedPrescription: payload.relatedPrescription ?? null,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  store.medicalHistory.push(entry);
  return entry;
}

export async function updateMedicalHistory(userId, entryId, updates) {
  validateLinkedRecords(userId, updates);
  const entry = await getMedicalHistoryById(userId, entryId);
  Object.assign(entry, updates, { updatedAt: new Date().toISOString() });
  return entry;
}

export async function deleteMedicalHistory(userId, entryId) {
  const index = store.medicalHistory.findIndex(
    (h) => h._id === entryId && h.user === userId
  );
  if (index === -1) {
    throw new AppError('Medical history entry not found', 404);
  }
  const [removed] = store.medicalHistory.splice(index, 1);
  return removed;
}
