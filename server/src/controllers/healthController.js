import { getDBStatus } from '../config/db.js';
import { getStorageStatus } from '../store/memoryStore.js';
import { getDocumentCounts } from '../store/documentStore.js';
import { getGeminiClientStatus } from '../services/ai/geminiClient.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function getHealth(_req, res) {
  const storage = getStorageStatus();
  const docCounts = getDocumentCounts();

  return sendSuccess(res, {
    message: 'MedEx prototype API is running',
    data: {
      service: 'medex-backend',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      storage: {
        ...storage,
        counts: {
          ...storage.counts,
          reports: storage.counts.reports + docCounts.reports,
          prescriptions: storage.counts.prescriptions + docCounts.prescriptions,
          uploadedReportFiles: docCounts.reports,
          uploadedPrescriptionFiles: docCounts.prescriptions,
        },
      },
      database: getDBStatus(),
      ai: getGeminiClientStatus(),
    },
  });
}
