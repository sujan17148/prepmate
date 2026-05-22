import type { Prisma } from '../generated/prisma/client.js';
import type { MatchingKeyword, MissingKeyword } from '../utility/skills.js';
export type CreateResumePayload = Omit<
  Prisma.ResumeUncheckedCreateInput,
  'id' | 'uploadedAt' | 'updatedAt'
>;

export interface UploadResumePayload {
  filePath: string;
  originalName: string;
  size: number;
  fileType: string;
}

export interface AnalysisEnrichmentPayload {
  jobDescription: string;
  matchingKeywords: string[];
  missingKeywords: string[];
  totalYearsOfExperience: number;
  preferredRole: string;
}

export interface AnalysisEnrichmentResponse {
  matchingKeywords: MatchingKeyword[];
  missingKeywords: MissingKeyword[];
  feedback: string[];
  nextSteps: string[];
}

export interface AnalyseResumePayload {
  jobDescription: string;
  resumeId?: string;
  resume?: Express.Multer.File;
}

export interface Experience {
  company: string;
  role: string;
  duration: string;
  tech: string[];
}

export interface Projects {
  name: string;
  tech: string[];
  outcome: string;
}

export interface ResumeSummary {
  totalYearsOfExperience: number;
  primaryRole: string;
  skills: string[];
  experience: Experience[];
  projects: Projects[];
  achievements: string[];
}
