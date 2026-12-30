import { body, param, query } from 'express-validator';

const CATEGORIES = [
  'lab_panel',
  'imaging',
  'discharge_summary',
  'pathology',
  'other',
];

export const reportIdValidator = [
  param('id').trim().notEmpty().withMessage('Report ID is required'),
];

export const listReportsValidator = [
  query('category')
    .optional()
    .isIn(CATEGORIES)
    .withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  query('search').optional().trim().isLength({ max: 120 }),
];

export const createReportValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Report title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('category')
    .optional()
    .isIn(CATEGORIES)
    .withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('reportDate')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('reportDate must be a valid ISO date'),
  body('providerName').optional().trim().isLength({ max: 150 }),
  body('notes').optional().trim().isLength({ max: 5000 }),
  body('documentMeta').optional().isObject(),
  body('metrics').optional().isArray(),
  body('metrics.*.name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Metric name is required'),
  body('metrics.*.flag')
    .optional()
    .isIn(['unknown', 'normal', 'low', 'high', 'critical']),
];

export const updateReportValidator = [
  ...reportIdValidator,
  body('title').optional().trim().notEmpty().isLength({ max: 200 }),
  body('category').optional().isIn(CATEGORIES),
  body('reportDate').optional({ nullable: true }).isISO8601(),
  body('providerName').optional().trim().isLength({ max: 150 }),
  body('notes').optional().trim().isLength({ max: 5000 }),
  body('documentMeta').optional().isObject(),
  body('metrics').optional().isArray(),
];
