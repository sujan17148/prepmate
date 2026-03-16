import { BadRequestError } from '../utility/apiError.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import * as answerService from '../services/answer.service.js';

export const saveAnswer = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { interviewId, questionId, answer } = req.body;
  if (!interviewId || !questionId || !answer) {
    throw new BadRequestError('interviewId, questionId and answer are required');
  }

  const { savedAnswer, updatedInterview } = await answerService.saveAnswer({
    interviewId,
    questionId,
    answer,
    userId,
  });
  return res.status(201).json({
    message: 'Answer saved successfully',
    // data: { savedAnswer, updatedInterview },
    data: updatedInterview,
  });
});
