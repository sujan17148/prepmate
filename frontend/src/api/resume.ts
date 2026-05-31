import { apiClient } from '@/services/apiClient';
import { mapApiResponse, type ApiResponse } from '@/types/apiMapper';

export interface ResumeSkillGapAnalysisPayload {
  resumeId?: string;
  resume?: File;
  jobDescription: string;
}

type Strength = 'strong' | 'partial' | 'weak';
type Priority = 'required' | 'preferred';

export interface MatchingKeyword {
  keyword: string;
  strength: Strength;
}

export interface MissingKeyword {
  keyword: string;
  priority: Priority;
}

export interface ResumeAnalysis {
  primaryRole: string;
  totalExperienceYears: number;
  overallMatch: number;
  matchingKeywords: MatchingKeyword[];
  missingKeywords: MissingKeyword[];
  feedback: string[];
  nextSteps: string[];
  coverageScore: number;
  jaccardScore: number;
}

export const analyseResumeSkillGap = async (
  payload: ResumeSkillGapAnalysisPayload,
): Promise<ResumeAnalysis> => {
  const formData = new FormData();
  formData.append('jobDescription', payload.jobDescription);
  if (payload.resumeId) {
    formData.append('resumeId', payload.resumeId);
  }
  if (payload.resume) {
    formData.append('resume', payload.resume);
  }
  const { data } = await apiClient.post<ApiResponse<ResumeAnalysis>>(`resume/analysis`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return mapApiResponse(data);
};

export const getLastResumeAnalysis = async (): Promise<ResumeAnalysis> => {
  const { data } = await apiClient.get<ApiResponse<ResumeAnalysis>>(`resume/last-analysis`);
  return mapApiResponse(data);
};
