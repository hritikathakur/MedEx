import mongoose from 'mongoose';

const medicalHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    entryType: {
      type: String,
      required: [true, 'Entry type is required'],
      enum: [
        'condition',
        'allergy',
        'procedure',
        'immunization',
        'family_history',
        'note',
      ],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    status: {
      type: String,
      enum: ['active', 'resolved', 'monitoring', 'historical'],
      default: 'active',
    },
    recordedDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Notes cannot exceed 3000 characters'],
      default: '',
    },
    relatedReport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MedicalReport',
      default: null,
    },
    relatedPrescription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Prescription',
      default: null,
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

medicalHistorySchema.index({ user: 1, entryType: 1, recordedDate: -1 });

export const MedicalHistory = mongoose.model(
  'MedicalHistory',
  medicalHistorySchema
);
