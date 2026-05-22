import * as z from 'zod';

export const analyseResumeSkillGapSchema = z.object({
  resumeId: z.string().optional(),
  jobDescription: z
    .string('Job description is required')
    .trim()
    .min(100, 'Job description is too short')
    .max(5000, 'Job description is too long'),
});

const ExperienceSchema = z.object({
  company: z.string(),
  role: z.string(),
  duration: z.string(),
  tech: z.array(z.string()),
});

const ProjectsSchema = z.object({
  name: z.string(),
  tech: z.array(z.string()),
  outcome: z.string(),
});

const ResumeSummarySchema = z.object({
  totalYearsOfExperience: z.number(),
  primaryRole: z.string(),
  skills: z.array(z.string()),
  experience: z.array(ExperienceSchema),
  projects: z.array(ProjectsSchema),
  achievements: z.array(z.string()),
});

export type AnalyseResumeSkillGapPayload = z.infer<typeof analyseResumeSkillGapSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Projects = z.infer<typeof ProjectsSchema>;
export type ResumeSummary = z.infer<typeof ResumeSummarySchema>;

export const parseResumeSummary = (json: unknown): ResumeSummary => {
  return ResumeSummarySchema.parse(json);
};
