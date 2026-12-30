import mongoose from 'mongoose';

const medicationItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Medication name is required'],
      trim: true,
      maxlength: [150, 'Medication name cannot exceed 150 characters'],
    },
    dosage: { type: String, trim: true, maxlength: 80, default: '' },
    frequency: { type: String, trim: true, maxlength: 100, default: '' },
    route: { type: String, trim: true, maxlength: 60, default: '' },
    duration: { type: String, trim: true, maxlength: 80, default: '' },
    instructions: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { _id: false }
);

const prescriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Prescription title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'archived'],
      default: 'active',
      index: true,
    },
    prescribedBy: {
      type: String,
      trim: true,
      maxlength: [150, 'Prescriber name cannot exceed 150 characters'],
      default: '',
    },
    issuedDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    medications: {
      type: [medicationItemSchema],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Notes cannot exceed 3000 characters'],
      default: '',
    },
    linkedReport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MedicalReport',
      default: null,
    },
    aiExplanation: {
      status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending',
      },
      explanationText: { type: String, default: null },
      model: { type: String, default: null },
      generatedAt: { type: Date, default: null },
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

prescriptionSchema.index({ user: 1, status: 1, createdAt: -1 });

export const Prescription = mongoose.model('Prescription', prescriptionSchema);
