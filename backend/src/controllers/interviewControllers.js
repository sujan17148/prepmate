import { UPLOAD_FIELDS } from '../multer/constant.js';
import { BadRequestError, UnauthorizedError } from '../utility/apiError.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import * as interviewService from '../services/interviewService.js';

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

  const results = await interviewService.startInterview(interviewId);

  const statusCode = results.data.questionStatus === 'ready' ? 200 : 202;
  return res.status(statusCode).json({
    message: results.message,
    data: results.data,
  });
});
