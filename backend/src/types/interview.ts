import type { DifficultyLevel, InterviewStatus, Prisma } from '../generated/prisma/client.js';

export type CreateInterviewPayload = Pick<
  Prisma.InterviewUncheckedCreateInput,
  'userId' | 'role' | 'difficultyLevel' | 'questionCount' | "contextSummary"
>;

export type UpdateInterviewPayload = Partial<
  Pick<
    Prisma.InterviewUpdateInput,
    | 'status'
    | 'questionStatus'
    | 'scoreStatus'
    | 'lastPingAt'
    | 'startedAt'
    | 'finishedAt'
    | 'answerCount'
    | 'questionCount'
  >
>;

export type PingInterviewPayload = Pick<UpdateInterviewPayload, 'lastPingAt'>;
export type UpdateInterviewStatusPayload = Pick<
  UpdateInterviewPayload,
  'status' | 'startedAt' | 'finishedAt'
>;
export type UpdateQuestionStatusPayload = Pick<UpdateInterviewPayload, 'questionStatus'>;
export type UpdateScoreStatusPayload = Pick<UpdateInterviewPayload, 'scoreStatus'>;
export type ResetInterviewPayload = Pick<
  UpdateInterviewPayload,
  'status' | 'questionStatus' | 'answerCount' | 'startedAt' | 'finishedAt'
>;


export interface ScheduleInterviewPayload{
  role:string;
  difficultyLevel:DifficultyLevel;
  questionCount:number;
  userId:string;
  resumeFile?:Express.Multer.File;
  resumeId?:string;
  jobDescription?:string;
}


export interface InterviewParams {
  status?: InterviewStatus;
  difficultyLevel?: DifficultyLevel;
  search?: string;
  page?: number;
  limit?: number;
}

export interface InterviewSummary {
  status: string;
  count: bigint;
  averageScore: number | null;
}
