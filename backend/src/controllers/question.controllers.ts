import { asyncHandler } from '../utility/asyncHandler.js';
import * as questionService from '../services/question.service.js';
import type { Request, Response } from 'express';
import { sendApiResponse } from '../utility/apiResponse.js';
import type { TypedRequest } from '../types/express.js';
import type { InterviewIdPayload } from '../zodSchema/interview.schema.js';

export const getQuestions = asyncHandler(
  async (req: TypedRequest<unknown, InterviewIdPayload>, res: Response) => {
    const interviewId = req.params.id;
    const results = await questionService.getQuestions(interviewId);
    const statusCode = results.data.interview.questionStatus === 'ready' ? 200 : 202;
    return sendApiResponse({
      statusCode,
      message: results.message,
      data: results.data,
      res,
    });
  },
);
