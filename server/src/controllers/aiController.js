import { getGeminiClientStatus } from '../services/ai/geminiClient.js';
import * as aiService from '../services/ai/explanationService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function getStatus(_req, res) {
  return sendSuccess(res, {
    data: {
      ai: getGeminiClientStatus(),
    },
  });
}

export const chat = asyncHandler(async (req, res) => {
  const { message, history } = req.body;
  const result = await aiService.askMedExChat({ message, history });
  return sendSuccess(res, { data: result });
});

export const explainReport = asyncHandler(async (req, res) => {
  const { reportText, title, category } = req.body;
  const result = await aiService.explainMedicalReport({
    reportText,
    title,
    category,
  });
  return sendSuccess(res, { data: result });
});

export const explainPrescription = asyncHandler(async (req, res) => {
  const { prescriptionText, medications } = req.body;
  const result = await aiService.explainPrescription({
    prescriptionText,
    medications,
  });
  return sendSuccess(res, { data: result });
});

export const nutrition = asyncHandler(async (req, res) => {
  const { topic, question } = req.body;
  const result = await aiService.getNutritionGuidance({ topic, question });
  return sendSuccess(res, { data: result });
});

export const explainBiology = asyncHandler(async (req, res) => {
  const { system, topic, depth } = req.body;
  const result = await aiService.explainBiology({ system, topic, depth });
  return sendSuccess(res, { data: result });
});
