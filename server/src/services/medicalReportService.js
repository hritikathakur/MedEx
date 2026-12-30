import { store, generateId } from '../store/memoryStore.js';
import { AppError } from '../utils/apiResponse.js';

export async function listReports(userId, { category, search } = {}) {
  const q = search ? search.toLowerCase() : '';
  return store.reports
    .filter((r) => r.user === userId)
    .filter((r) => (category ? r.category === category : true))
    .filter((r) => (q ? r.title.toLowerCase().includes(q) : true))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getReportById(userId, reportId) {
  const report = store.reports.find(
    (r) => r._id === reportId && r.user === userId
  );
  if (!report) {
    throw new AppError('Medical report not found', 404);
  }
  return report;
}

export async function createReport(userId, payload) {
  const timestamp = new Date().toISOString();
  const report = {
    _id: generateId('rep'),
    user: userId,
    title: payload.title,
    category: payload.category ?? 'other',
    reportDate: payload.reportDate ?? null,
    providerName: payload.providerName ?? '',
    documentMeta: payload.documentMeta ?? {},
    notes: payload.notes ?? '',
    metrics: payload.metrics ?? [],
    aiAnalysis: {
      status: 'pending',
      summaryText: null,
      model: null,
      generatedAt: null,
    },
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  store.reports.push(report);
  return report;
}

export async function updateReport(userId, reportId, updates) {
  const report = await getReportById(userId, reportId);
  Object.assign(report, updates, { updatedAt: new Date().toISOString() });
  return report;
}

export async function deleteReport(userId, reportId) {
  const index = store.reports.findIndex(
    (r) => r._id === reportId && r.user === userId
  );
  if (index === -1) {
    throw new AppError('Medical report not found', 404);
  }
  const [removed] = store.reports.splice(index, 1);
  return removed;
}
