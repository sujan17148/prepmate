import { UPLOAD_FIELDS } from '../multer/constant.js';
import { BadRequestError, UnauthorizedError } from '../utility/apiError.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import * as interviewService from '../services/interview.service.js';
import * as interviewRepository from '../repository/interview.repository.js';

const ALLOWED_STATUSES = ['scheduled', 'in_progress', 'completed', 'abandoned'];
const ALLOWED_DIFFICULTY = ['easy', 'medium', 'hard'];

export const listInterviews = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const status = ALLOWED_STATUSES.includes(req.query.status) ? req.query.status : null;
  const difficultyLevel = ALLOWED_DIFFICULTY.includes(req.query.difficultyLevel)
    ? req.query.difficultyLevel
    : null;
  const search = req.query.search?.trim() ?? null;

  const page = Math.max(Number(req.query.page || 1), 1);
  const limit = 10;
  const listInterviewPayload = {
    userId,
    status,
    difficultyLevel,
    search,
    page,
    limit,
  };
  const interviews = await interviewService.listInterviews(listInterviewPayload);
  return res.status(200).json({ message: 'Interviews fetched successfully', data: interviews });
});

export const getInterviewDashboard = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const dashboardData = await interviewService.getInterviewDashboard(userId);
  return res.status(200).json({ message: 'Summary fetched successfully', data: dashboardData });
});

export const scheduleInterview = asyncHandler(async (req, res) => {
  const resumeFile = req?.files?.[UPLOAD_FIELDS.RESUME]?.[0];
  const { role, difficultyLevel, resumeId, jobDescription } = req.body;
  const userId = req.user.id;
  if (!userId) throw new UnauthorizedError('Unauthorized request');
  if (!role) throw new BadRequestError('Role is required');
  if (!difficultyLevel)
    throw new BadRequestError('Interview difficulty level needs to be specified');
  const hasResumeId = Boolean(resumeId);
  const hasResumeFile = Boolean(resumeFile);
  const hasJobDescription = Boolean(jobDescription?.trim());
  if (!hasResumeId && !hasResumeFile && !hasJobDescription)
    throw new BadRequestError('Provide resume, existing resume, or job description');

  const payload = {
    userId,
    role,
    difficultyLevel,
    resumeFile,
    resumeId,
    jobDescription,
  };
  const scheduledInterview = await interviewService.scheduleInterview(payload);
  return res
    .status(201)
    .json({ message: 'Interview scheduled successfully', data: scheduledInterview });
});

export const startInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  if (!interviewId) throw new BadRequestError('Interview id is required');

  const updatedInterview = await interviewService.startInterview(interviewId);
  res.status(200).json({ message: 'Interview started', data: updatedInterview });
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
  const updatedInterview = await interviewService.resumeInterview(interviewId);
  res.status(200).json({
    message: 'Interview resumed successfully',
    data: updatedInterview,
  });
});
export const retakeInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  if (!interviewId) throw new BadRequestError('Interview id is required');
  const updatedInterview = await interviewService.retakeInterview(interviewId);
  res.status(200).json({
    message: 'Interview reset successfully',
    data: updatedInterview,
  });
});

export const pingInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  if (!interviewId) throw new BadRequestError('Interview id is required');
  await interviewService.pingInterview(interviewId);
  return res.status(200).json({ message: 'pinged successfully' });
});

export const deleteInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  if (!interviewId) throw new BadRequestError('Interview id is required');
  await interviewService.deleteInterview(interviewId);
  return res.status(204).end();
});

export const listInterviewQA = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  if (!interviewId) throw new BadRequestError('Interview id is required');
  const questionAnswers = await interviewRepository.getInterviewQA(interviewId);
  return res
    .status(200)
    .json({ message: 'Questions answers fetched successfully', data: questionAnswers });
});
