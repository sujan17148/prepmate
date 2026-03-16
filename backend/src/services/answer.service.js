import * as interviewModel from '../models/interviewModels.js';
import * as answerModel from '../models/answerModels.js';
import { ApiError, BadRequestError, ForbiddenError, NotFoundError } from '../utility/apiError.js';

export const saveAnswer = async ({ interviewId, questionId, answer, userId }) => {
  const interview = await interviewModel.getInterview(interviewId);

  if (!interview) {
    throw new NotFoundError('Interview does not exist');
  }
  if (interview.user_id !== userId) {
    throw new ForbiddenError('You are not allowed to answer this interview');
  }

  if (interview.status !== 'in_progress') {
    throw new BadRequestError('Interview is not in progress');
  }

  const savedAnswer = await answerModel.saveAnswer({
    interviewId,
    questionId,
    answer,
  });

  if (!savedAnswer) {
    throw new ApiError('Failed to save answer');
  }

  const updatedInterview = await interviewModel.incrementAnswerCount(interviewId);

  return { updatedInterview, savedAnswer };
};
