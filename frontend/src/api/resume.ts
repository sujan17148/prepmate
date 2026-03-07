import { apiClient } from '@/services/apiClient';
import { mapApiResponse, type ApiResponse } from '@/types/apiMapper';

export interface ResumeSkillGapAnalysisPayload {
  resumeId?: string;
  resume?: File;
  jobDescription: string;
}

type Strength = 'strong' | 'partial' | 'weak';
type Priority = 'required' | 'preferred';

export interface RawMatchingKeyword {
  keyword: string;
  strength: Strength;
}

export interface RawMissingKeyword {
  keyword: string;
  priority: Priority;
}

// export interface RawEnhancement {
//   original: string;
//   replacement: string;
// }

export interface RawResumeAnalysis {
  overall_match: number;
  matching_keywords: RawMatchingKeyword[];
  missing_keywords: RawMissingKeyword[];
  feedback: string[];
  next_steps: string[];
}

export interface Scores {
  atsScore: number;
  shortlistProbablity: number;
  competitiveScore: number;
}

export interface MatchingKeyword {
  keyword: string;
  strength: Strength;
}

export interface MissingKeyword {
  keyword: string;
  priority: Priority;
}

// export interface Enhancement {
//   original: string;
//   replacement: string;
// }

export interface ResumeAnalysis {
  overallMatch: number;
  matchingKeywords: MatchingKeyword[];
  missingKeywords: MissingKeyword[];
  feedback: string[];
  nextSteps: string[];
}

export const mapResumeAnalysis = (raw: RawResumeAnalysis): ResumeAnalysis => ({
  overallMatch: raw.overall_match,

  matchingKeywords: raw.matching_keywords.map((k) => ({
    keyword: k.keyword,
    strength: k.strength,
  })),

  missingKeywords: raw.missing_keywords.map((k) => ({
    keyword: k.keyword,
    priority: k.priority,
  })),
  
  feedback: raw.feedback,
  nextSteps: raw.next_steps,
});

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
  const { data } = await apiClient.post<ApiResponse<RawResumeAnalysis>>(
    `resume/analysis`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );

  return mapResumeAnalysis(mapApiResponse(data));
};
