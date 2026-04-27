import * as z from 'zod';

export const ALLOWED_STATUSES = ['scheduled', 'in_progress', 'completed', 'abandoned'];
export const ALLOWED_DIFFICULTY = ['easy', 'medium', 'hard'];

export const listInterviewSchema = z.object({
  status: z.enum(ALLOWED_STATUSES, 'Invalid interview status type').optional().nullable(),

  difficultyLevel: z
    .enum(ALLOWED_DIFFICULTY, 'Invalid difficulty level type')
    .optional()
    .nullable(),

  search: z.string().trim().max(100, 'Search term too long').optional().nullable(),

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
  question: z.string('Question is required').trim().min(1, 'Question cannot be empty'),
  answer: z.string('Answer is required').trim().min(1, 'Answer cannot be empty'),
  role: z.string('Role is required').trim().min(1, 'Role cannot be empty'),
  difficultyLevel: z.enum(ALLOWED_DIFFICULTY, 'Invalid difficulty level'),
});
