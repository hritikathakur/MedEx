import mongoose from 'mongoose';

const nutritionGuideSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Nutrient or guide name is required'],
      unique: true,
      trim: true,
      maxlength: [150, 'Name cannot exceed 150 characters'],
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
      enum: ['vitamins', 'minerals', 'macronutrients', 'deficiency_overview'],
      index: true,
    },
    summary: {
      type: String,
      required: [true, 'Summary is required'],
      trim: true,
      maxlength: [500, 'Summary cannot exceed 500 characters'],
    },
    keyRoles: {
      type: [String],
      default: [],
    },
    dietarySources: {
      type: [String],
      default: [],
    },
    deficiencyContext: {
      type: String,
      trim: true,
      maxlength: [3000, 'Deficiency context cannot exceed 3000 characters'],
      default: '',
    },
    relatedLabMarkers: {
      type: [String],
      default: [],
    },
    clinicalNotes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Clinical notes cannot exceed 2000 characters'],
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

nutritionGuideSchema.index({ name: 'text', summary: 'text', keyRoles: 'text' });

export const NutritionGuide = mongoose.model(
  'NutritionGuide',
  nutritionGuideSchema
);
