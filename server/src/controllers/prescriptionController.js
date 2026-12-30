import * as prescriptionService from '../services/prescriptionService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const listPrescriptions = asyncHandler(async (req, res) => {
  const prescriptions = await prescriptionService.listPrescriptions(
    req.user._id,
    req.query
  );
  return sendSuccess(res, {
    data: { prescriptions, count: prescriptions.length },
  });
});

export const getPrescription = asyncHandler(async (req, res) => {
  const prescription = await prescriptionService.getPrescriptionById(
    req.user._id,
    req.params.id
  );
  return sendSuccess(res, { data: { prescription } });
});

export const createPrescription = asyncHandler(async (req, res) => {
  const prescription = await prescriptionService.createPrescription(
    req.user._id,
    req.body
  );
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Prescription created',
    data: { prescription },
  });
});

export const updatePrescription = asyncHandler(async (req, res) => {
  const prescription = await prescriptionService.updatePrescription(
    req.user._id,
    req.params.id,
    req.body
  );
  return sendSuccess(res, {
    message: 'Prescription updated',
    data: { prescription },
  });
});

export const deletePrescription = asyncHandler(async (req, res) => {
  await prescriptionService.deletePrescription(req.user._id, req.params.id);
  return sendSuccess(res, { message: 'Prescription deleted' });
});
