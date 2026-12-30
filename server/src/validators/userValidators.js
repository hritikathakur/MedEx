import { body } from 'express-validator';

export const updateProfileValidator = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters'),
  body('profile').optional().isObject().withMessage('Profile must be an object'),
  body('profile.dateOfBirth')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('Date of birth must be a valid ISO date'),
  body('profile.phone')
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Phone cannot exceed 30 characters'),
  body('profile.preferredUnits')
    .optional()
    .isIn(['metric', 'imperial'])
    .withMessage('Preferred units must be metric or imperial'),
  body('profile.preferredLanguage')
    .optional()
    .trim()
    .isLength({ min: 2, max: 10 })
    .withMessage('Preferred language must be 2 to 10 characters'),
  body('profile.notifications.reportAlerts')
    .optional()
    .isBoolean()
    .withMessage('reportAlerts must be a boolean'),
  body('profile.notifications.reminderAlerts')
    .optional()
    .isBoolean()
    .withMessage('reminderAlerts must be a boolean'),
];

export const changePasswordValidator = [
  body('currentPassword')
    .isString()
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isString()
    .isLength({ min: 8, max: 128 })
    .withMessage('New password must be between 8 and 128 characters'),
];
