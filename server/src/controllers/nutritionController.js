import * as nutritionService from '../services/nutritionService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const listGuides = asyncHandler(async (req, res) => {
  const guides = await nutritionService.listNutritionGuides(req.query);
  return sendSuccess(res, { data: { guides, count: guides.length } });
});

export const getGuide = asyncHandler(async (req, res) => {
  const guide = await nutritionService.getNutritionGuideByIdOrSlug(
    req.params.identifier
  );
  return sendSuccess(res, { data: { guide } });
});

export const createGuide = asyncHandler(async (req, res) => {
  const guide = await nutritionService.createNutritionGuide(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Nutrition guide entry created',
    data: { guide },
  });
});

export const updateGuide = asyncHandler(async (req, res) => {
  const guide = await nutritionService.updateNutritionGuide(
    req.params.id,
    req.body
  );
  return sendSuccess(res, {
    message: 'Nutrition guide entry updated',
    data: { guide },
  });
});

export const deleteGuide = asyncHandler(async (req, res) => {
  await nutritionService.deleteNutritionGuide(req.params.id);
  return sendSuccess(res, { message: 'Nutrition guide entry deleted' });
});
