import { asyncHandler } from '../utility/asyncHandler.js';
import * as interviewScoreService from '../services/interviewScore.service.js';

export const getInterviewScore = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  const results = await interviewScoreService.getInterviewScore(interviewId);
  const statusCode = results.data.interview.questionStatus === 'ready' ? 200 : 202;
  return res.status(statusCode).json({
    message: results.message,
    data: results.data,
  });
});
