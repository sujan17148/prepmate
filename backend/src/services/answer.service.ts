import * as interviewRespository from '../repository/interview.repository.js';
import * as answerRespsitory from '../repository/answer.repository.js';
import { ApiError, BadRequestError, ForbiddenError, NotFoundError } from '../utility/apiError.js';
import type { SaveAnswerPayload } from '../zodSchema/answer.schema.js';

export const saveAnswer = async (
  userId: string,
  { interviewId, questionId, answerText }: SaveAnswerPayload,
) => {
  const interview = await interviewRespository.getInterviewById(interviewId);
  if (!interview) {
    throw new NotFoundError('Interview does not exist');
  }
  if (interview.userId !== userId) {
    throw new ForbiddenError('You are not allowed to answer this interview');
  }

  if (interview.status !== 'in_progress') {
    throw new BadRequestError('Interview is not in progress');
  }

  const savedAnswer = await answerRespsitory.saveAnswer({
    interviewId,
    questionId,
    answerText,
  });

  if (!savedAnswer) {
    throw new ApiError('Failed to save answer', 500);
  }
  return await interviewRespository.incrementAnswerCount(interviewId);
};
