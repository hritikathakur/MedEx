import { body } from 'express-validator';

export const chatValidator = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('message is required')
    .isLength({ max: 2000 })
    .withMessage('message cannot exceed 2000 characters'),
  body('history').optional().isArray({ max: 20 }),
  body('history.*.role')
    .optional()
    .isIn(['user', 'assistant'])
    .withMessage('history role must be user or assistant'),
  body('history.*.content')
    .optional()
    .isString()
    .isLength({ max: 2000 }),
];

export const explainReportValidator = [
  body('reportText')
    .trim()
    .notEmpty()
    .withMessage('reportText is required')
    .isLength({ max: 12000 })
    .withMessage('reportText cannot exceed 12000 characters'),
  body('title').optional().trim().isLength({ max: 200 }),
  body('category').optional().trim().isLength({ max: 80 }),
];

export const explainPrescriptionValidator = [
  body().custom((value) => {
    const hasText =
      typeof value?.prescriptionText === 'string' &&
      value.prescriptionText.trim().length > 0;
    const hasMeds =
      Array.isArray(value?.medications) && value.medications.length > 0;
    if (!hasText && !hasMeds) {
      throw new Error(
        'Provide either prescriptionText or a non-empty medications array'
      );
    }
    return true;
  }),
  body('prescriptionText').optional().trim().isLength({ max: 8000 }),
  body('medications').optional().isArray({ max: 30 }),
  body('medications.*.name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Each medication entry must include a name'),
];

export const nutritionValidator = [
  body('topic')
    .trim()
    .notEmpty()
    .withMessage('topic is required')
    .isLength({ max: 150 }),
  body('question').optional().trim().isLength({ max: 1000 }),
];

export const explainBiologyValidator = [
  body('system')
    .trim()
    .notEmpty()
    .withMessage('system is required')
    .isLength({ max: 120 }),
  body('topic').optional().trim().isLength({ max: 200 }),
  body('depth')
    .optional()
    .isIn(['simple', 'standard', 'detailed'])
    .withMessage('depth must be simple, standard, or detailed'),
];
