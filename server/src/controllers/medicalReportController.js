import * as reportService from '../services/medicalReportService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const listReports = asyncHandler(async (req, res) => {
  const reports = await reportService.listReports(req.user._id, req.query);
  return sendSuccess(res, { data: { reports, count: reports.length } });
});

export const getReport = asyncHandler(async (req, res) => {
  const report = await reportService.getReportById(req.user._id, req.params.id);
  return sendSuccess(res, { data: { report } });
});

export const createReport = asyncHandler(async (req, res) => {
  const report = await reportService.createReport(req.user._id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Medical report created',
    data: { report },
  });
});

export const updateReport = asyncHandler(async (req, res) => {
  const report = await reportService.updateReport(
    req.user._id,
    req.params.id,
    req.body
  );
  return sendSuccess(res, {
    message: 'Medical report updated',
    data: { report },
  });
});

export const deleteReport = asyncHandler(async (req, res) => {
  await reportService.deleteReport(req.user._id, req.params.id);
  return sendSuccess(res, { message: 'Medical report deleted' });
});
