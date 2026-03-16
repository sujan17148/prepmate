import { BadRequestError } from '../utility/apiError.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import * as interviewScoreService from '../services/interviewScore.service.js';

export const getInterviewScore = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  if (!interviewId) throw new BadRequestError('Interview id is required');

  const results = await interviewScoreService.getInterviewScore(interviewId);
  const statusCode = results.data.interview.question_status === 'ready' ? 200 : 202;
  return res.status(statusCode).json({
    message: results.message,
    data: results.data,
  });
});
