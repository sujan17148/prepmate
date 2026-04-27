import { BadRequestError } from '../utility/apiError.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import * as interviewService from '../services/interview.service.js';
import * as interviewRepository from '../repository/interview.repository.js';
import { ApiError } from '@google/genai';

export const listInterviews = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { status, difficultyLevel, search, page } = req.query;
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
  const resumeFile = req?.file;
  const userId = req.user.id;
  const { role, difficultyLevel, resumeId, jobDescription, questionCount } = req.body;
  if (!resumeId && !resumeFile && !jobDescription.trim())
    throw new BadRequestError('Provide resume, existing resume, or job description');

  const payload = {
    userId,
    role,
    difficultyLevel,
    resumeFile,
    resumeId,
    jobDescription,
    questionCount,
  };
  const scheduledInterview = await interviewService.scheduleInterview(payload);
  return res
    .status(201)
    .json({ message: 'Interview scheduled successfully', data: scheduledInterview });
});

export const startInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  const updatedInterview = await interviewService.startInterview(interviewId);
  res.status(200).json({ message: 'Interview started', data: updatedInterview });
});

export const endInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  const updatedInterview = await interviewService.endInterview(interviewId);
  res.status(200).json({
    message: `Interview ${updatedInterview.status}`,
    data: updatedInterview,
  });
});

export const resumeInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  const updatedInterview = await interviewService.resumeInterview(interviewId);
  res.status(200).json({
    message: 'Interview resumed successfully',
    data: updatedInterview,
  });
});
export const retakeInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  const updatedInterview = await interviewService.retakeInterview(interviewId);
  res.status(200).json({
    message: 'Interview reset successfully',
    data: updatedInterview,
  });
});

export const pingInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  await interviewService.pingInterview(interviewId);
  return res.status(200).json({ message: 'pinged successfully' });
});

export const deleteInterview = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  await interviewService.deleteInterview(interviewId);
  return res.status(204).end();
});

export const listInterviewQA = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  const questionAnswers = await interviewRepository.getInterviewQA(interviewId);
  return res
    .status(200)
    .json({ message: 'Questions answers fetched successfully', data: questionAnswers });
});

export const explainInterviewQuestion = asyncHandler(async (req, res) => {
  const { question, answer, role, difficultyLevel } = req.body;

  const explanation = await interviewService.explainInterviewQuestion({
    question,
    answer,
    role,
    difficultyLevel,
  });
  return res.status(200).json({
    message: 'Question explained successfully',
    data: explanation,
  });
});
