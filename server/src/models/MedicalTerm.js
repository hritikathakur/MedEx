import mongoose from 'mongoose';

const medicalTermSchema = new mongoose.Schema(
  {
    term: {
      type: String,
      required: [true, 'Term name is required'],
      unique: true,
      trim: true,
      maxlength: [150, 'Term cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'hematology',
        'metabolic',
        'imaging',
        'cardiology',
        'endocrine',
        'abbreviations',
        'general',
      ],
      index: true,
    },
    shortDefinition: {
      type: String,
      required: [true, 'Short definition is required'],
      trim: true,
      maxlength: [400, 'Short definition cannot exceed 400 characters'],
    },
    detailedExplanation: {
      type: String,
      trim: true,
      maxlength: [5000, 'Detailed explanation cannot exceed 5000 characters'],
      default: '',
    },
    abbreviations: {
      type: [String],
      default: [],
    },
    relatedTerms: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    bodySystem: {
      type: String,
      trim: true,
      maxlength: [80, 'Body system cannot exceed 80 characters'],
      default: '',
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

medicalTermSchema.index({ term: 'text', shortDefinition: 'text', tags: 'text' });

export const MedicalTerm = mongoose.model('MedicalTerm', medicalTermSchema);
