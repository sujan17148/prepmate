import { apiClient } from '@/services/apiClient';
import { mapApiResponse, type ApiResponse } from '@/types/apiMapper';

export type ScoreStatus = 'pending' | 'processing' | 'generated' | 'failed';

export interface RawInterview {
  role: string;
  difficulty_level: string;
  status: string;
  finished_at: string;
  score_status: ScoreStatus;
}

export interface RawScores {
  id: string;
  interview_id: string;
  relevance_score: number;
  clarity_score: number;
  completeness_score: number;
  overall_score: number;
  suggestions: string[];
  feedback: string[];
  created_at: string;
  updated_at: string;
}

export interface RawInterviewScore {
  interview: RawInterview;
  scores: RawScores;
}

export interface Interview {
  role: string;
  difficultyLevel: string;
  status: string;
  finishedAt: string;
  scoreStatus: ScoreStatus;
}

export interface Scores {
  id: string;
  interviewId: string;
  relevanceScore: number;
  clarityScore: number;
  completenessScore: number;
  overallScore: number;
  suggestions: string[];
  feedback: string[];
  createdAt: string;
  updatedAt: string;
}

export interface InterviewScore {
  interview: Interview;
  scores: Scores;
}

export interface QuestionAnswer {
  question: string;
  answer: string;
}

export const mapInterview = (raw: RawInterview): Interview => ({
  role: raw.role,
  difficultyLevel: raw.difficulty_level,
  status: raw.status,
  finishedAt: raw.finished_at,
  scoreStatus: raw.score_status,
});

export const mapScores = (raw: RawScores): Scores => ({
  id: raw.id,
  interviewId: raw.interview_id,
  relevanceScore: raw.relevance_score,
  clarityScore: raw.clarity_score,
  completenessScore: raw.completeness_score,
  overallScore: raw.overall_score,
  suggestions: raw.suggestions,
  feedback: raw.feedback,
  createdAt: raw.created_at,
  updatedAt: raw.updated_at,
});
export const mapInterviewScore = (raw: RawInterviewScore): InterviewScore => ({
  interview: mapInterview(raw.interview),
  scores: mapScores(raw.scores),
});

export const getInterviewFeedback = async (id: string): Promise<InterviewScore> => {
  const { data } = await apiClient.get<ApiResponse<RawInterviewScore>>(`/interview/${id}/feedback`);
  return mapInterviewScore(mapApiResponse(data));
};

export const getFeedbackQA = async (id: string): Promise<QuestionAnswer[]> => {
  const { data } = await apiClient.get<ApiResponse<QuestionAnswer[]>>(`/interview/${id}/qa`);
  return mapApiResponse(data);
};
