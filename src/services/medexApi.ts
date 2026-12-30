import { apiRequest, buildQuery } from './apiClient';
import type {
  AiBiologyResponse,
  AiChatMessage,
  AiChatResponse,
  AiNutritionResponse,
  AiPrescriptionResponse,
  AiReportResponse,
  AiStatusResponse,
  DeficiencyEntry,
  DocumentCategory,
  HealthData,
  HistoryEntryType,
  HistoryStatus,
  MedicalHistoryEntry,
  MedicalReport,
  MedicalTerm,
  MedicationItem,
  NutritionCategory,
  NutritionGuide,
  Prescription,
  PrescriptionStatus,
  ReportCategory,
  TerminologyCategory,
  UploadedDocument,
  UserAccount,
  UserProfile,
} from '../types/api';

export const medexApi = {
  getHealth: () => apiRequest<HealthData>('/health'),

  // User profile (demo user in prototype mode)
  getProfile: () => apiRequest<{ user: UserAccount }>('/users/me'),
  updateProfile: (payload: {
    fullName?: string;
    profile?: Partial<UserProfile>;
  }) =>
    apiRequest<{ user: UserAccount }>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Medical Reports
  listReports: (params?: { category?: ReportCategory; search?: string }) =>
    apiRequest<{ reports: MedicalReport[]; count: number }>(
      `/reports${buildQuery({ category: params?.category, search: params?.search })}`
    ),
  getReport: (id: string) =>
    apiRequest<{ report: MedicalReport }>(`/reports/${id}`),
  createReport: (payload: {
    title: string;
    category?: ReportCategory;
    reportDate?: string | null;
    providerName?: string;
    notes?: string;
    documentMeta?: {
      fileName?: string;
      mimeType?: string;
      sizeBytes?: number | null;
    };
  }) =>
    apiRequest<{ report: MedicalReport }>('/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteReport: (id: string) =>
    apiRequest<void>(`/reports/${id}`, { method: 'DELETE' }),
  updateReport: (id: string, payload: Partial<MedicalReport>) =>
    apiRequest<{ report: MedicalReport }>(`/reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Prescriptions
  listPrescriptions: (params?: {
    status?: PrescriptionStatus;
    search?: string;
  }) =>
    apiRequest<{ prescriptions: Prescription[]; count: number }>(
      `/prescriptions${buildQuery({ status: params?.status, search: params?.search })}`
    ),
  createPrescription: (payload: {
    title: string;
    status?: PrescriptionStatus;
    prescribedBy?: string;
    issuedDate?: string | null;
    notes?: string;
    medications?: MedicationItem[];
  }) =>
    apiRequest<{ prescription: Prescription }>('/prescriptions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deletePrescription: (id: string) =>
    apiRequest<void>(`/prescriptions/${id}`, { method: 'DELETE' }),
  updatePrescription: (id: string, payload: Partial<Prescription>) =>
    apiRequest<{ prescription: Prescription }>(`/prescriptions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Medical Terminology
  listTerms: (params?: { category?: TerminologyCategory; search?: string }) =>
    apiRequest<{ terms: MedicalTerm[]; count: number }>(
      `/terminology${buildQuery({ category: params?.category, search: params?.search })}`
    ),

  // Nutrition & Deficiency Guide
  listNutrition: (params?: {
    category?: NutritionCategory;
    search?: string;
  }) =>
    apiRequest<{ guides: NutritionGuide[]; count: number }>(
      `/nutrition${buildQuery({ category: params?.category, search: params?.search })}`
    ),
  getNutritionById: (id: string) =>
    apiRequest<{ guide: NutritionGuide }>(`/nutrition/${encodeURIComponent(id)}`),
  listDeficiencies: () =>
    apiRequest<{ deficiencies: DeficiencyEntry[]; count?: number }>(
      '/nutrition/deficiencies'
    ),

  // Medical History
  listHistory: (params?: {
    entryType?: HistoryEntryType;
    status?: HistoryStatus;
    search?: string;
  }) =>
    apiRequest<{ entries: MedicalHistoryEntry[]; count: number }>(
      `/medical-history${buildQuery({
        entryType: params?.entryType,
        status: params?.status,
        search: params?.search,
      })}`
    ),
  createHistory: (payload: {
    entryType: HistoryEntryType;
    title: string;
    status?: HistoryStatus;
    recordedDate?: string | null;
    notes?: string;
  }) =>
    apiRequest<{ entry: MedicalHistoryEntry }>('/medical-history', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateHistory: (
    id: string,
    payload: {
      entryType?: HistoryEntryType;
      title?: string;
      status?: HistoryStatus;
      recordedDate?: string | null;
      notes?: string;
    }
  ) =>
    apiRequest<{ entry: MedicalHistoryEntry }>(`/medical-history/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteHistory: (id: string) =>
    apiRequest<void>(`/medical-history/${id}`, { method: 'DELETE' }),

  // Gemini AI endpoints
  getAiStatus: () => apiRequest<AiStatusResponse>('/ai/status'),
  askAiChat: (payload: { message: string; history?: AiChatMessage[] }) =>
    apiRequest<AiChatResponse>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  explainReportAi: (payload: {
    reportText: string;
    title?: string;
    category?: string;
  }) =>
    apiRequest<AiReportResponse>('/ai/explain-report', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  explainPrescriptionAi: (payload: {
    prescriptionText?: string;
    medications?: MedicationItem[];
  }) =>
    apiRequest<AiPrescriptionResponse>('/ai/explain-prescription', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getNutritionAi: (payload: { topic: string; question?: string }) =>
    apiRequest<AiNutritionResponse>('/ai/nutrition', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  explainBiologyAi: (payload: {
    system: string;
    topic?: string;
    depth?: 'simple' | 'standard' | 'detailed';
  }) =>
    apiRequest<AiBiologyResponse>('/ai/explain-biology', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Private Document Upload & Processing System
  listDocuments: (category: DocumentCategory) =>
    apiRequest<{ documents: UploadedDocument[]; count: number }>(
      `/documents${buildQuery({ category })}`
    ),
  uploadDocument: (
    file: File,
    category: DocumentCategory,
    displayName: string,
    onProgress?: (percent: number) => void
  ) =>
    new Promise<{ document: UploadedDocument }>((resolve, reject) => {
      const base = (
        import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
      ).replace(/\/+$/, '');
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${base}/documents/upload`);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        try {
          const json = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300 && json?.success) {
            resolve(json.data);
          } else {
            reject(new Error(json?.message || `Upload failed (${xhr.status})`));
          }
        } catch {
          reject(new Error(`Upload failed (${xhr.status})`));
        }
      };

      xhr.onerror = () => {
        reject(new Error('Network error while uploading document.'));
      };

      const form = new FormData();
      form.append('file', file);
      form.append('category', category);
      if (displayName.trim()) {
        form.append('displayName', displayName.trim());
      }
      xhr.send(form);
    }),
  fetchDocumentBlob: async (id: string): Promise<Blob> => {
    const base = (
      import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
    ).replace(/\/+$/, '');
    const res = await fetch(`${base}/documents/${encodeURIComponent(id)}/file`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`Unable to load document preview (${res.status})`);
    }
    return res.blob();
  },
  renameDocument: (id: string, displayName: string) =>
    apiRequest<{ document: UploadedDocument }>(
      `/documents/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ displayName }),
      }
    ),
  extractDocument: (id: string, consent: boolean) =>
    apiRequest<{ document: UploadedDocument }>(
      `/documents/${encodeURIComponent(id)}/extract`,
      {
        method: 'POST',
        body: JSON.stringify({ consent }),
      }
    ),
  explainDocument: (id: string, consent: boolean) =>
    apiRequest<{ document: UploadedDocument; disclaimer: string }>(
      `/documents/${encodeURIComponent(id)}/explain`,
      {
        method: 'POST',
        body: JSON.stringify({ consent }),
      }
    ),
  deleteDocument: (id: string) =>
    apiRequest<void>(`/documents/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};
