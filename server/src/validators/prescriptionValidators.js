import { body, param, query } from 'express-validator';

const STATUSES = ['active', 'completed', 'archived'];

export const prescriptionIdValidator = [
  param('id').trim().notEmpty().withMessage('Prescription ID is required'),
];

export const listPrescriptionsValidator = [
  query('status')
    .optional()
    .isIn(STATUSES)
    .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  query('search').optional().trim().isLength({ max: 120 }),
];

export const createPrescriptionValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Prescription title is required')
    .isLength({ max: 200 }),
  body('status').optional().isIn(STATUSES),
  body('prescribedBy').optional().trim().isLength({ max: 150 }),
  body('issuedDate').optional({ nullable: true }).isISO8601(),
  body('endDate').optional({ nullable: true }).isISO8601(),
  body('notes').optional().trim().isLength({ max: 3000 }),
  body('linkedReport').optional({ nullable: true }).isString(),
  body('medications').optional().isArray(),
  body('medications.*.name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Medication name is required'),
];

export const updatePrescriptionValidator = [
  ...prescriptionIdValidator,
  body('title').optional().trim().notEmpty().isLength({ max: 200 }),
  body('status').optional().isIn(STATUSES),
  body('prescribedBy').optional().trim().isLength({ max: 150 }),
  body('issuedDate').optional({ nullable: true }).isISO8601(),
  body('endDate').optional({ nullable: true }).isISO8601(),
  body('notes').optional().trim().isLength({ max: 3000 }),
  body('linkedReport').optional({ nullable: true }).isString(),
  body('medications').optional().isArray(),
];
