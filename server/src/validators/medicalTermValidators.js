import { body, param, query } from 'express-validator';

const CATEGORIES = [
  'hematology',
  'metabolic',
  'imaging',
  'cardiology',
  'endocrine',
  'abbreviations',
  'general',
];

export const termIdValidator = [
  param('id').trim().notEmpty().withMessage('Term ID is required'),
];

export const listTermsValidator = [
  query('category').optional().isIn(CATEGORIES),
  query('search').optional().trim().isLength({ max: 120 }),
  query('bodySystem').optional().trim().isLength({ max: 80 }),
];

export const createTermValidator = [
  body('term').trim().notEmpty().isLength({ max: 150 }),
  body('slug')
    .trim()
    .notEmpty()
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Slug must contain only lowercase letters, numbers, and hyphens'),
  body('category').isIn(CATEGORIES),
  body('shortDefinition').trim().notEmpty().isLength({ max: 400 }),
  body('detailedExplanation').optional().trim().isLength({ max: 5000 }),
  body('abbreviations').optional().isArray(),
  body('relatedTerms').optional().isArray(),
  body('tags').optional().isArray(),
  body('bodySystem').optional().trim().isLength({ max: 80 }),
];

export const updateTermValidator = [
  ...termIdValidator,
  body('term').optional().trim().notEmpty().isLength({ max: 150 }),
  body('slug')
    .optional()
    .trim()
    .matches(/^[a-z0-9-]+$/),
  body('category').optional().isIn(CATEGORIES),
  body('shortDefinition').optional().trim().notEmpty().isLength({ max: 400 }),
  body('detailedExplanation').optional().trim().isLength({ max: 5000 }),
  body('abbreviations').optional().isArray(),
  body('relatedTerms').optional().isArray(),
  body('tags').optional().isArray(),
  body('bodySystem').optional().trim().isLength({ max: 80 }),
];
