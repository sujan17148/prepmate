import { asyncHandler } from '../utility/asyncHandler.js';
import * as answerService from '../services/answer.service.js';
import type { Request, Response } from 'express';
import { sendApiResponse } from '../utility/apiResponse.js';
import type { TypedRequest } from '../types/express.js';
import type { SaveAnswerPayload } from '../zodSchema/answer.schema.js';

export const saveAnswer = asyncHandler(
  async (req: TypedRequest<SaveAnswerPayload>, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const { interviewId, questionId, answerText } = req.body;

    const updatedInterview = await answerService.saveAnswer(userId, {
      interviewId,
      questionId,
      answerText,
    });
    return sendApiResponse({
      statusCode: 201,
      message: 'Answer saved successfully',
      data: updatedInterview,
      res,
    });
  },
);
