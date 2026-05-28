import { BadRequestError } from '../utility/apiError.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import * as interviewService from '../services/interview.service.js';
import * as interviewRepository from '../repository/interview.repository.js';
import type { Request, Response } from 'express';
import { sendApiResponse, sendPaginatedApiResponse } from '../utility/apiResponse.js';
import type { TypedRequest } from '../types/express.js';
import type {
  ExplainInterviewQuestionPayload,
  InterviewIdPayload,
  InterviewParams,
  ScheduleInterviewPayload,
} from '../zodSchema/interview.schema.js';
import { flattenQAPayload } from '../services/interviewScore.service.js';

export const listInterviews = asyncHandler(
  async (req: TypedRequest<unknown, unknown, InterviewParams>, res: Response) => {
    const userId = req.user!.id;
    const { status, difficultyLevel, search, page } = req.query;
    const listInterviewPayload = {
      ...(status && { status }),
      ...(difficultyLevel && { difficultyLevel }),
      ...(search && { search }),
      ...(page && { page: Number(page) }),
    };
    const { results, hasNext, hasPrevious, count } = await interviewService.listInterviews(
      userId,
      listInterviewPayload,
    );
    return sendPaginatedApiResponse({
      res,
      results,
      statusCode: 200,
      message: 'Interviews fetched successfully',
      count,
      hasNext,
      hasPrevious,
    });
  },
);

export const getInterviewDetails = asyncHandler(
  async (req: TypedRequest<unknown, InterviewIdPayload>, res: Response) => {
    const interviewId = req.params.id;
    const interviewDetails = await interviewService.getInterviewDetails(interviewId);
    return sendApiResponse({
      statusCode: 200,
      message: 'Interview details fetched successfully',
      data: interviewDetails,
      res,
    });
  },
);

export const getInterviewDashboard = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const dashboardData = await interviewService.getInterviewDashboard(userId);
  return res.status(200).json({ message: 'Summary fetched successfully', data: dashboardData });
});

export const scheduleInterview = asyncHandler(
  async (req: TypedRequest<ScheduleInterviewPayload>, res: Response) => {
    const resumeFile = req?.file;
    const userId = req.user!.id;
    const { role, difficultyLevel, resumeId, jobDescription, questionCount } = req.body;
    if (!resumeId && !resumeFile && !jobDescription?.trim())
      throw new BadRequestError('Provide resume, existing resume, or job description');

    const payload = {
      userId,
      role,
      difficultyLevel,
      ...(resumeFile && { resumeFile }),
      ...(resumeId && { resumeId }),
      ...(jobDescription && { jobDescription }),
      questionCount,
    };
    const scheduledInterview = await interviewService.scheduleInterview(payload);
    return sendApiResponse({
      statusCode: 201,
      message: 'Interview scheduled successfully',
      data: scheduledInterview,
      res,
    });
  },
);

export const startInterview = asyncHandler(
  async (req: TypedRequest<unknown, InterviewIdPayload>, res: Response) => {
    const interviewId = req.params.id;
    const updatedInterview = await interviewService.startInterview(interviewId);
    return sendApiResponse({
      statusCode: 200,
      message: 'Interview started successfully',
      data: updatedInterview,
      res,
    });
  },
);

export const endInterview = asyncHandler(
  async (req: TypedRequest<unknown, InterviewIdPayload>, res: Response) => {
    const interviewId = req.params.id;
    const updatedInterview = await interviewService.endInterview(interviewId);

    return sendApiResponse({
      statusCode: 200,
      message: `Interview ${updatedInterview.status}`,
      data: updatedInterview,
      res,
    });
  },
);

export const resumeInterview = asyncHandler(
  async (req: TypedRequest<unknown, InterviewIdPayload>, res: Response) => {
    const interviewId = req.params.id;
    const updatedInterview = await interviewService.resumeInterview(interviewId);
    return sendApiResponse({
      statusCode: 200,
      message: 'Interview resumed successfully',
      data: updatedInterview,
      res,
    });
  },
);
export const retakeInterview = asyncHandler(
  async (req: TypedRequest<unknown, InterviewIdPayload>, res: Response) => {
    const interviewId = req.params.id;
    const updatedInterview = await interviewService.retakeInterview(interviewId);
    return sendApiResponse({
      statusCode: 200,
      message: 'Interview reset successfully',
      data: updatedInterview,
      res,
    });
  },
);

export const pingInterview = asyncHandler(
  async (req: TypedRequest<unknown, InterviewIdPayload>, res: Response) => {
    const interviewId = req.params.id;
    return sendApiResponse({
      statusCode: 200,
      message: 'pinged successfully',
      res,
    });
  },
);

export const deleteInterview = asyncHandler(
  async (req: TypedRequest<unknown, InterviewIdPayload>, res: Response) => {
    const interviewId = req.params.id;
    await interviewService.deleteInterview(interviewId);
    return sendApiResponse({
      statusCode: 204,
      message: 'Deleted successfully',
      res,
    });
  },
);

export const listInterviewQA = asyncHandler(
  async (req: TypedRequest<unknown, InterviewIdPayload>, res: Response) => {
    const interviewId = req.params.id;
    const rawQA = await interviewRepository.getInterviewQA(interviewId);
    const questionAnswers = flattenQAPayload(rawQA);
    return sendApiResponse({
      statusCode: 200,
      message: 'Questions answers fetched successfully',
      data: questionAnswers,
      res,
    });
  },
);

export const explainInterviewQuestion = asyncHandler(
  async (req: TypedRequest<ExplainInterviewQuestionPayload>, res: Response) => {
    const { questionText, answerText, role, difficultyLevel } = req.body;

    const explanation = await interviewService.explainInterviewQuestion({
      questionText,
      answerText,
      role,
      difficultyLevel,
    });
    return sendApiResponse({
      statusCode: 200,
      message: 'Question explained successfully',
      data: explanation,
      res,
    });
  },
);
