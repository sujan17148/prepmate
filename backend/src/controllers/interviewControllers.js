import { UPLOAD_FIELDS } from '../multer/constant.js';
import { BadRequestError, UnauthorizedError } from '../utility/apiError.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import * as interviewService from '../services/interviewService.js';
import * as interviewModel from '../models/interviewModels.js';

export const listUsersInterviews = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const interviews = await interviewModel.listUsersInterviews(userId);
  return res.status(200).json({ message: 'Interviews fetched successfully', data: interviews });
});

export const getUsersInterviewSummary = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const interviewStats = await interviewService.getUsersInterviewSummary(userId);
  return res.status(200).json({ message: 'Summary fetched successfully', data: interviewStats });
});

export const scheduleInterview = asyncHandler(async (req, res) => {
  const resumeFile = req?.files?.[UPLOAD_FIELDS.RESUME]?.[0];
  const { role, difficultyLevel, resumeId } = req.body;
  const userId = req.user.id;
  if (!userId) throw new UnauthorizedError('Unauthorized request');
  if (!role) throw new BadRequestError('Role is required');
  if (!difficultyLevel)
    throw new BadRequestError('Interview difficulty level needs to be specified');
  if (!resumeFile && !resumeId) throw new BadRequestError('Resume file or cvId is required');

  const payload = {
    userId,
    role,
    difficultyLevel,
    resumeFile,
    resumeId,
  };
  const scheduledInterview = await interviewService.scheduleInterview(payload);
  return res
    .status(201)
    .json({ message: 'Interview scheduled successfully', data: scheduledInterview });
});

export const startInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  if (!interviewId) throw new BadRequestError('Interview id is required');

  const interview = await interviewService.startInterview(interviewId);
  res.status(200).json({ message: 'Interview started', data: interview });
});

export const endInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  if (!interviewId) throw new BadRequestError('Interview id is required');
  const updatedInterview = await interviewService.endInterview(interviewId);

  res.status(200).json({
    message: `Interview ${updatedInterview.status}`,
    data: updatedInterview,
  });
});

export const resumeInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  if (!interviewId) throw new BadRequestError('Interview id is required');
  const interview = await interviewService.resumeInterview(interviewId);
  res.status(200).json({
    message: 'Interview resumed successfully',
    data: interview,
  });
});
export const retakeInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  if (!interviewId) throw new BadRequestError('Interview id is required');
  await interviewService.retakeInterview(interviewId);
  res.status(200).json({
    message: 'Interview reset successfully',
  });
});
