import { prismaClient } from '../lib/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';

export type InterviewScorePayload = Omit<
  Prisma.InterviewScoreUncheckedCreateInput,
  'id' | 'createdAt' | 'updatedAt'
>;

export const buildQaPayload = async (interviewId: string) => {
  return prismaClient.question.findMany({
    where: { interviewId },
    orderBy: { questionOrder: 'asc' },
    select: {
      questionText: true,
      answer: {
        select: { answerText: true },
      },
    },
  });
};

export const insertInterviewScore = async (data: InterviewScorePayload) => {
  return prismaClient.interviewScore.create({ data });
};

export const getInterviewScore = async (interviewId: string) => {
  return prismaClient.interviewScore.findUnique({ where: { interviewId } });
};
