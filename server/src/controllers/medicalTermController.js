import * as termService from '../services/medicalTermService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const listTerms = asyncHandler(async (req, res) => {
  const terms = await termService.listMedicalTerms(req.query);
  return sendSuccess(res, { data: { terms, count: terms.length } });
});

export const getTerm = asyncHandler(async (req, res) => {
  const term = await termService.getMedicalTermByIdOrSlug(req.params.identifier);
  return sendSuccess(res, { data: { term } });
});

export const createTerm = asyncHandler(async (req, res) => {
  const term = await termService.createMedicalTerm(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Medical term created',
    data: { term },
  });
});

export const updateTerm = asyncHandler(async (req, res) => {
  const term = await termService.updateMedicalTerm(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Medical term updated',
    data: { term },
  });
});

export const deleteTerm = asyncHandler(async (req, res) => {
  await termService.deleteMedicalTerm(req.params.id);
  return sendSuccess(res, { message: 'Medical term deleted' });
});
