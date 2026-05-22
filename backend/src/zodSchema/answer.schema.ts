import * as z from 'zod';

export const saveAnswerSchema = z.object({
  interviewId: z
    .string('Interview ID is required')
    .trim()
    .min(1, 'Interview ID is required')
    .uuid('Interview ID must be a valid UUID'),

  questionId: z
    .string('Question ID is required')
    .trim()
    .min(1, 'Question ID is required')
    .uuid('Question ID must be a valid UUID'),

  answerText: z
    .string('Answer is required')
    .trim()
    .min(1, 'Answer cannot be empty')
    .max(5000, 'Answer is too long'),
});

export type SaveAnswerPayload = z.infer<typeof saveAnswerSchema>;
