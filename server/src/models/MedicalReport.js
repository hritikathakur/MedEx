import mongoose from 'mongoose';

const reportMetricSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    value: { type: String, trim: true, maxlength: 60, default: '' },
    unit: { type: String, trim: true, maxlength: 40, default: '' },
    referenceRange: { type: String, trim: true, maxlength: 80, default: '' },
    flag: {
      type: String,
      enum: ['unknown', 'normal', 'low', 'high', 'critical'],
      default: 'unknown',
    },
  },
  { _id: false }
);

const aiSummarySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
    summaryText: { type: String, default: null },
    model: { type: String, default: null },
    generatedAt: { type: Date, default: null },
  },
  { _id: false }
);

const medicalReportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Report title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    category: {
      type: String,
      enum: ['lab_panel', 'imaging', 'discharge_summary', 'pathology', 'other'],
      default: 'other',
      index: true,
    },
    reportDate: {
      type: Date,
      default: null,
    },
    providerName: {
      type: String,
      trim: true,
      maxlength: [150, 'Provider name cannot exceed 150 characters'],
      default: '',
    },
    documentMeta: {
      fileName: { type: String, trim: true, maxlength: 255, default: '' },
      mimeType: { type: String, trim: true, maxlength: 120, default: '' },
      storageKey: { type: String, trim: true, maxlength: 500, default: '' },
      sizeBytes: { type: Number, min: 0, default: null },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [5000, 'Notes cannot exceed 5000 characters'],
      default: '',
    },
    metrics: {
      type: [reportMetricSchema],
      default: [],
    },
    aiAnalysis: {
      type: aiSummarySchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

medicalReportSchema.index({ user: 1, createdAt: -1 });

export const MedicalReport = mongoose.model(
  'MedicalReport',
  medicalReportSchema
);
