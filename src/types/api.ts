export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: ApiFieldError[];
}

export interface HealthData {
  service: string;
  timestamp: string;
  uptimeSeconds: number;
  storage: {
    mode: string;
    persistent: boolean;
    warning: string;
    counts: {
      users: number;
      reports: number;
      prescriptions: number;
      terminology: number;
      nutrition: number;
      medicalHistory: number;
    };
  };
  database: {
    state: string;
    readyState: number;
    name: string | null;
    host: string | null;
  };
  ai: {
    configured: boolean;
    model: string;
    stage: string;
  };
}

export interface UserProfile {
  dateOfBirth: string | null;
  phone: string;
  preferredUnits: 'metric' | 'imperial';
  preferredLanguage: string;
  notifications: {
    reportAlerts: boolean;
    reminderAlerts: boolean;
  };
}

export interface UserAccount {
  _id: string;
  fullName: string;
  email: string;
  role: 'user' | 'admin';
  profile: UserProfile;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ReportCategory =
  | 'lab_panel'
  | 'imaging'
  | 'discharge_summary'
  | 'pathology'
  | 'other';

export interface MedicalReport {
  _id: string;
  user: string;
  title: string;
  category: ReportCategory;
  reportDate: string | null;
  providerName: string;
  documentMeta: {
    fileName?: string;
    mimeType?: string;
    storageKey?: string;
    sizeBytes?: number | null;
  };
  notes: string;
  metrics: {
    name: string;
    value?: string;
    unit?: string;
    referenceRange?: string;
    flag?: 'unknown' | 'normal' | 'low' | 'high' | 'critical';
  }[];
  aiAnalysis: {
    status: string;
    summaryText: string | null;
    model: string | null;
    generatedAt: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

export type PrescriptionStatus = 'active' | 'completed' | 'archived';

export interface MedicationItem {
  name: string;
  dosage?: string;
  frequency?: string;
  route?: string;
  duration?: string;
  instructions?: string;
}

export interface Prescription {
  _id: string;
  user: string;
  title: string;
  status: PrescriptionStatus;
  prescribedBy: string;
  issuedDate: string | null;
  endDate: string | null;
  medications: MedicationItem[];
  notes: string;
  linkedReport: string | null;
  aiExplanation: {
    status: string;
    explanationText: string | null;
    model: string | null;
    generatedAt: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

export type TerminologyCategory =
  | 'hematology'
  | 'metabolic'
  | 'imaging'
  | 'cardiology'
  | 'endocrine'
  | 'abbreviations'
  | 'general';

export interface MedicalTerm {
  _id: string;
  term: string;
  slug: string;
  category: TerminologyCategory;
  shortDefinition: string;
  detailedExplanation: string;
  abbreviations: string[];
  relatedTerms: string[];
  tags: string[];
  bodySystem: string;
  createdAt: string;
  updatedAt: string;
}

export type NutritionCategory =
  | 'vitamins'
  | 'minerals'
  | 'macronutrients'
  | 'deficiency_overview';

export interface NutritionGuide {
  _id: string;
  name: string;
  slug: string;
  category: NutritionCategory;
  summary: string;
  keyRoles: string[];
  dietarySources: string[];
  deficiencyContext: string;
  relatedLabMarkers: string[];
  clinicalNotes: string;
  recommendedIntake?: string;
  deficiencyEffects?: string;
  excessIntakeEffects?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeficiencyEntry {
  _id: string;
  name: string;
  description?: string;
  causes?: string[];
  symptoms?: string[];
  effectsOnBody?: string[];
  foodSources?: string[];
  prevention?: string[];
  whenToSeekCare?: string;
}

export type HistoryEntryType =
  | 'condition'
  | 'allergy'
  | 'procedure'
  | 'immunization'
  | 'family_history'
  | 'note';

export type HistoryStatus = 'active' | 'resolved' | 'monitoring' | 'historical';

export interface MedicalHistoryEntry {
  _id: string;
  user: string;
  entryType: HistoryEntryType;
  title: string;
  status: HistoryStatus;
  recordedDate: string | null;
  notes: string;
  relatedReport: string | null;
  relatedPrescription: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AiStatusResponse {
  ai: {
    configured: boolean;
    model: string;
    stage: string;
  };
}

export interface AiChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiChatResponse {
  reply: string;
  model: string;
  disclaimer: string;
  usage: {
    promptTokens: number | null;
    outputTokens: number | null;
    totalTokens: number | null;
  } | null;
}

export interface AiReportResponse {
  explanation: string;
  model: string;
  disclaimer: string;
  usage: AiChatResponse['usage'];
}

export interface AiPrescriptionResponse {
  explanation: string;
  model: string;
  disclaimer: string;
  usage: AiChatResponse['usage'];
}

export interface AiNutritionResponse {
  topic: string;
  guidance: string;
  model: string;
  disclaimer: string;
  usage: AiChatResponse['usage'];
}

export interface AiBiologyStructured {
  system: string;
  title: string;
  overview: string;
  keyOrgans: string[];
  howItWorks: string[];
  relatedFunctions: string[];
  commonAssociatedTests: string[];
  funFactOrNote: string;
}

export interface AiBiologyResponse {
  explanation: AiBiologyStructured;
  model: string;
  disclaimer: string;
  usage: AiChatResponse['usage'];
}

export type DocumentCategory = 'report' | 'prescription';

export interface ExtractedReportData {
  documentType?: 'text_pdf' | 'scanned_pdf' | 'image';
  patientDetails?: {
    name?: string | null;
    age?: string | null;
    sex?: string | null;
    id?: string | null;
  };
  reportDate?: string | null;
  laboratoryName?: string | null;
  tests?: {
    name: string;
    value?: string | null;
    unit?: string | null;
    referenceRange?: string | null;
    flag?: 'normal' | 'high' | 'low' | 'abnormal' | 'unspecified';
  }[];
  observations?: string[];
  unclearItems?: string[];
  rawTextSummary?: string;
}

export interface ExtractedPrescriptionData {
  prescriptionDate?: string | null;
  doctorName?: string | null;
  medications?: {
    name: string;
    dosage?: string | null;
    frequency?: string | null;
    duration?: string | null;
    administration?: string | null;
    uncertain?: boolean;
    uncertaintyNote?: string | null;
  }[];
  doctorInstructions?: string[];
  unclearItems?: string[];
  rawTextSummary?: string;
}

export interface UploadedDocument {
  _id: string;
  user: string;
  category: DocumentCategory;
  displayName: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  status: 'uploaded' | 'extracting' | 'extracted' | 'failed';
  extractionMethod: 'gemini_pdf' | 'gemini_vision' | 'manual_text' | null;
  extractedData: ExtractedReportData | ExtractedPrescriptionData | null;
  rawExtractedText: string;
  aiExplanation: string | null;
  aiModel: string | null;
  aiGeneratedAt: string | null;
  aiConsentAt: string | null;
  uploadedAt: string;
  updatedAt: string;
}
