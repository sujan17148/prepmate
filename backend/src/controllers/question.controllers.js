import { asyncHandler } from '../utility/asyncHandler.js';
import * as questionService from '../services/question.service.js';

export const getQuestions = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  const results = await questionService.getQuestions(interviewId);
  const statusCode = results.data.interview.questionStatus === 'ready' ? 200 : 202;
  return res.status(statusCode).json({
    message: results.message,
    data: results.data,
  });
});
