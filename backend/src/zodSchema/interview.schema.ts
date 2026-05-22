import * as z from 'zod';
import { DifficultyLevel, InterviewStatus } from '../generated/prisma/enums.js';

// export const ALLOWED_STATUSES = Object.values(InterviewStatus) as [
//   InterviewStatus,
//   ...InterviewStatus[],
// ];
// export const ALLOWED_DIFFICULTY = Object.values(DifficultyLevel) as [
//   DifficultyLevel,
//   ...DifficultyLevel[],
// ];

export const ALLOWED_STATUSES = [
  'abandoned',
  'completed',
  'in_progress',
  'scheduled',
] as InterviewStatus[];
export const ALLOWED_DIFFICULTY = ['easy', 'medium', 'hard'] as DifficultyLevel[];

export const listInterviewSchema = z.object({
  status: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.enum(ALLOWED_STATUSES, 'Invalid interview status type').optional(),
  ),

  difficultyLevel: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.enum(ALLOWED_DIFFICULTY, 'Invalid difficulty level type').optional(),
  ),

  search: z.string().trim().max(100, 'Search term too long').optional(),

  page: z
    .string()
    .optional()
    .transform((val) => Math.max(Number(val) || 1, 1)),
});

export const scheduleInterviewSchema = z.object({
  role: z
    .string('Role is required')
    .trim()
    .min(1, 'Role cannot be empty')
    .max(100, 'Role is too long'),
  difficultyLevel: z.enum(ALLOWED_DIFFICULTY, 'Invalid difficulty level'),
  questionCount: z.coerce
    .number('Question count is required')
    .min(7, 'Minimum 7 questions required')
    .max(15, 'Maximum 15 questions allowed'),
  resumeId: z.string().uuid('Invalid resume id ').optional(),
  jobDescription: z.string().trim().max(1000, 'Job description is too long').optional(),
});

export const interviewIdSchema = z.object({
  id: z
    .string('Interview ID is required')
    .trim()
    .min(1, 'Interview ID is required')
    .uuid('Invalid interview ID'),
});

export const explainInterviewQuestionSchema = z.object({
  questionText: z.string('Question is required').trim().min(1, 'Question cannot be empty'),
  answerText: z.string('Answer is required').trim().min(1, 'Answer cannot be empty'),
  role: z.string('Role is required').trim().min(1, 'Role cannot be empty'),
  difficultyLevel: z.enum(ALLOWED_DIFFICULTY, 'Invalid difficulty level'),
});

export type InterviewParams = z.infer<typeof listInterviewSchema>;

export type ScheduleInterviewPayload = z.infer<typeof scheduleInterviewSchema> & {
  resumeFile?: Express.Multer.File;
  userId: string;
};

export type InterviewIdPayload = z.infer<typeof interviewIdSchema>;

export type ExplainInterviewQuestionPayload = z.infer<typeof explainInterviewQuestionSchema>;
