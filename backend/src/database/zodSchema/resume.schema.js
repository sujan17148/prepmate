import * as z from 'zod';

export const analyseResumeSkillGapSchema = z.object({
  resumeId: z.string().optional(),
  jobDescription: z
    .string('Job description is required')
    .trim()
    .min(1, 'Job description is required')
    .max(5000, 'Job description is too long'),
});
