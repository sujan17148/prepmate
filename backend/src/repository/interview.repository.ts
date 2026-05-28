import { InterviewStatus, Prisma, QuestionStatus } from '../generated/prisma/client.js';
import { prismaClient } from '../lib/prisma.js';
import type {
  CreateInterviewPayload,
  InterviewParams,
  InterviewSummary,
  UpdateInterviewPayload,
} from '../types/interview.js';

export const scheduleInterview = async (data: CreateInterviewPayload) => {
  return prismaClient.interview.create({ data });
};

export const getInterviewById = async (interviewId: string) => {
  return prismaClient.interview.findUnique({ where: { id: interviewId } });
};

export const deleteInterview = async (interviewId: string) => {
  return prismaClient.interview.delete({ where: { id: interviewId } });
};

export const checkInterviewAccess = async (
  interviewId: string,
  userId: string,
): Promise<boolean> => {
  const interview = await prismaClient.interview.findFirst({
    where: { id: interviewId, userId },
  });

  if (!interview) return false;
  return true;
};

export const getInterviewCount = async (userId: string, params: InterviewParams) => {
  const { status, difficultyLevel, search } = params;

  return prismaClient.interview.count({
    where: {
      userId,
      ...(status && { status }),
      ...(difficultyLevel && { difficultyLevel }),
      ...(search && {
        role: { contains: search, mode: 'insensitive' },
      }),
    },
  });
};

export const listInterviews = async (userId: string, params: InterviewParams) => {
  const { status, difficultyLevel, search, page = 1, limit = 10 } = params;
  return prismaClient.interview.findMany({
    where: {
      userId,
      ...(status && { status }),
      ...(difficultyLevel && { difficultyLevel }),
      ...(search && {
        role: { contains: search, mode: 'insensitive' },
      }),
    },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
  });
};

export const getInterviewSummary = async (userId: string) => {
  return prismaClient.$queryRaw<InterviewSummary[]>(
    Prisma.sql`
      SELECT 
        i.status,
        COUNT(i.id) AS count,
        ROUND(
          AVG(
            CASE 
              WHEN i.status = 'completed' 
              THEN s."overallScore"
            END
          )::numeric,
          2
        ) AS "averageScore"
      FROM "Interview" i
      LEFT JOIN "InterviewScore" s ON s."interviewId" = i.id
      WHERE i."userId" = ${userId}
      GROUP BY i.status
    `,
  );
};

export const updateInterview = async (interviewId: string, data: UpdateInterviewPayload) => {
  return prismaClient.interview.update({
    where: { id: interviewId },
    data,
  });
};

export const incrementAnswerCount = async (interviewId: string) => {
  return prismaClient.interview.update({
    where: { id: interviewId },
    data: { answerCount: { increment: 1 } },
  });
};

export const retakeInterview = async (interviewId: string) => {
  return prismaClient.$transaction([
    prismaClient.answer.deleteMany({ where: { interviewId } }),
    prismaClient.interviewScore.deleteMany({ where: { interviewId } }),
    prismaClient.interview.update({
      where: { id: interviewId },
      data: {
        status: InterviewStatus.in_progress,
        startedAt: new Date(),
        finishedAt: null,
        questionStatus: QuestionStatus.ready,
        answerCount: 0,
      },
    }),
  ]);
};

export const getInterviewQA = async (interviewId: string) => {
  return prismaClient.question.findMany({
    where: { interviewId },
    select: {
      questionText: true,
      answer: {
        select: {
          answerText: true,
        },
      },
    },
  });
};

export const abandonInterview = async (interviewId: string) => {
  return prismaClient.interview.updateMany({
    where: {
      id: interviewId,
      status: InterviewStatus.in_progress,
    },
    data: {
      status: InterviewStatus.abandoned,
      finishedAt: new Date(),
    },
  });
};
