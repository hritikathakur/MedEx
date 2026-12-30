import { body, param, query } from 'express-validator';

const ENTRY_TYPES = [
  'condition',
  'allergy',
  'procedure',
  'immunization',
  'family_history',
  'note',
];
const STATUSES = ['active', 'resolved', 'monitoring', 'historical'];

export const historyIdValidator = [
  param('id').trim().notEmpty().withMessage('Medical history entry ID is required'),
];

export const listHistoryValidator = [
  query('entryType').optional().isIn(ENTRY_TYPES),
  query('status').optional().isIn(STATUSES),
  query('search').optional().trim().isLength({ max: 120 }),
];

export const createHistoryValidator = [
  body('entryType').isIn(ENTRY_TYPES),
  body('title').trim().notEmpty().isLength({ max: 200 }),
  body('status').optional().isIn(STATUSES),
  body('recordedDate').optional({ nullable: true }).isISO8601(),
  body('notes').optional().trim().isLength({ max: 3000 }),
  body('relatedReport').optional({ nullable: true }).isString(),
  body('relatedPrescription').optional({ nullable: true }).isString(),
];

export const updateHistoryValidator = [
  ...historyIdValidator,
  body('entryType').optional().isIn(ENTRY_TYPES),
  body('title').optional().trim().notEmpty().isLength({ max: 200 }),
  body('status').optional().isIn(STATUSES),
  body('recordedDate').optional({ nullable: true }).isISO8601(),
  body('notes').optional().trim().isLength({ max: 3000 }),
  body('relatedReport').optional({ nullable: true }).isString(),
  body('relatedPrescription').optional({ nullable: true }).isString(),
];
