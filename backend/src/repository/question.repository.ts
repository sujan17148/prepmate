import { prismaClient } from '../lib/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';
export type CreateInterviewQuestionPayload = Omit<
  Prisma.QuestionUncheckedCreateInput,
  'id' | 'createdAt' | 'answer'
>;

export const intertManyQuestions = async (questions: CreateInterviewQuestionPayload[]) => {
  return prismaClient.question.createMany({ data: questions });
};

export const listInterviewQuestions = async (interviewId: string) => {
  return prismaClient.question.findMany({
    where: { interviewId },
    orderBy: { questionOrder: 'asc' },
  });
};
