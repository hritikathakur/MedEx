import * as historyService from '../services/medicalHistoryService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const listHistory = asyncHandler(async (req, res) => {
  const entries = await historyService.listMedicalHistory(
    req.user._id,
    req.query
  );
  return sendSuccess(res, { data: { entries, count: entries.length } });
});

export const getHistoryEntry = asyncHandler(async (req, res) => {
  const entry = await historyService.getMedicalHistoryById(
    req.user._id,
    req.params.id
  );
  return sendSuccess(res, { data: { entry } });
});

export const createHistoryEntry = asyncHandler(async (req, res) => {
  const entry = await historyService.createMedicalHistory(
    req.user._id,
    req.body
  );
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Medical history entry created',
    data: { entry },
  });
});

export const updateHistoryEntry = asyncHandler(async (req, res) => {
  const entry = await historyService.updateMedicalHistory(
    req.user._id,
    req.params.id,
    req.body
  );
  return sendSuccess(res, {
    message: 'Medical history entry updated',
    data: { entry },
  });
});

export const deleteHistoryEntry = asyncHandler(async (req, res) => {
  await historyService.deleteMedicalHistory(req.user._id, req.params.id);
  return sendSuccess(res, { message: 'Medical history entry deleted' });
});
