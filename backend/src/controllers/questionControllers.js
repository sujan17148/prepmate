import { BadRequestError } from '../utility/apiError.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import * as questionService from '../services/questionService.js';

export const getQuestions = asyncHandler(async (req, res) => {
  const interviewId = req.params.id;
  console.log(interviewId);
  if (!interviewId) throw new BadRequestError('Interview id is required');

  const results = await questionService.getQuestions(interviewId);
  const statusCode = results.data.interview.question_status === 'ready' ? 200 : 202;
  return res.status(statusCode).json({
    message: results.message,
    data: results.data,
  });
});
