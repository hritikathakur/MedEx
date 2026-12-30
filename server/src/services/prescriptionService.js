import { store, generateId } from '../store/memoryStore.js';
import { AppError } from '../utils/apiResponse.js';

function ensureReportOwnership(userId, reportId) {
  if (!reportId) return;
  const exists = store.reports.some(
    (r) => r._id === reportId && r.user === userId
  );
  if (!exists) {
    throw new AppError('Linked medical report not found', 404);
  }
}

export async function listPrescriptions(userId, { status, search } = {}) {
  const q = search ? search.toLowerCase() : '';
  return store.prescriptions
    .filter((p) => p.user === userId)
    .filter((p) => (status ? p.status === status : true))
    .filter((p) => (q ? p.title.toLowerCase().includes(q) : true))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getPrescriptionById(userId, prescriptionId) {
  const prescription = store.prescriptions.find(
    (p) => p._id === prescriptionId && p.user === userId
  );
  if (!prescription) {
    throw new AppError('Prescription not found', 404);
  }
  return prescription;
}

export async function createPrescription(userId, payload) {
  ensureReportOwnership(userId, payload.linkedReport);
  const timestamp = new Date().toISOString();
  const prescription = {
    _id: generateId('rx'),
    user: userId,
    title: payload.title,
    status: payload.status ?? 'active',
    prescribedBy: payload.prescribedBy ?? '',
    issuedDate: payload.issuedDate ?? null,
    endDate: payload.endDate ?? null,
    medications: payload.medications ?? [],
    notes: payload.notes ?? '',
    linkedReport: payload.linkedReport ?? null,
    aiExplanation: {
      status: 'pending',
      explanationText: null,
      model: null,
      generatedAt: null,
    },
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  store.prescriptions.push(prescription);
  return prescription;
}

export async function updatePrescription(userId, prescriptionId, updates) {
  ensureReportOwnership(userId, updates.linkedReport);
  const prescription = await getPrescriptionById(userId, prescriptionId);
  Object.assign(prescription, updates, { updatedAt: new Date().toISOString() });
  return prescription;
}

export async function deletePrescription(userId, prescriptionId) {
  const index = store.prescriptions.findIndex(
    (p) => p._id === prescriptionId && p.user === userId
  );
  if (index === -1) {
    throw new AppError('Prescription not found', 404);
  }
  const [removed] = store.prescriptions.splice(index, 1);
  return removed;
}
