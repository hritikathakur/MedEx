import { body, param, query } from 'express-validator';

const CATEGORIES = [
  'vitamins',
  'minerals',
  'macronutrients',
  'deficiency_overview',
];

export const nutritionIdValidator = [
  param('id').trim().notEmpty().withMessage('Nutrition guide ID is required'),
];

export const listNutritionValidator = [
  query('category').optional().isIn(CATEGORIES),
  query('search').optional().trim().isLength({ max: 120 }),
];

export const createNutritionValidator = [
  body('name').trim().notEmpty().isLength({ max: 150 }),
  body('slug')
    .trim()
    .notEmpty()
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Slug must contain only lowercase letters, numbers, and hyphens'),
  body('category').isIn(CATEGORIES),
  body('summary').trim().notEmpty().isLength({ max: 500 }),
  body('keyRoles').optional().isArray(),
  body('dietarySources').optional().isArray(),
  body('deficiencyContext').optional().trim().isLength({ max: 3000 }),
  body('relatedLabMarkers').optional().isArray(),
  body('clinicalNotes').optional().trim().isLength({ max: 2000 }),
];

export const updateNutritionValidator = [
  ...nutritionIdValidator,
  body('name').optional().trim().notEmpty().isLength({ max: 150 }),
  body('slug')
    .optional()
    .trim()
    .matches(/^[a-z0-9-]+$/),
  body('category').optional().isIn(CATEGORIES),
  body('summary').optional().trim().notEmpty().isLength({ max: 500 }),
  body('keyRoles').optional().isArray(),
  body('dietarySources').optional().isArray(),
  body('deficiencyContext').optional().trim().isLength({ max: 3000 }),
  body('relatedLabMarkers').optional().isArray(),
  body('clinicalNotes').optional().trim().isLength({ max: 2000 }),
];
