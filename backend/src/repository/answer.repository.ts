import { prismaClient } from '../lib/prisma.js';
import type { SaveAnswerPayload } from '../zodSchema/answer.schema.js';

export const saveAnswer = async (data: SaveAnswerPayload) => {
  return prismaClient.answer.create({ data });
};

export const deleteAnswers = async (interviewId: string) => {
  return prismaClient.answer.deleteMany({ where: { interviewId } });
};
