import { apiClient } from '@/services/apiClient';
import { mapApiResponse, type ApiResponse } from '@/types/apiMapper';

export type ScoreStatus = 'pending' | 'processing' | 'generated' | 'failed';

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
  questionText: string;
  answerText: string;
}

export interface ExplainQuestionPayload {
  questionText: string;
  answerText: string;
  role: string;
  difficultyLevel: string;
}

export interface ExplainQuestionResponse {
  explanation: string;
}

export const getInterviewFeedback = async (id: string): Promise<InterviewScore> => {
  const { data } = await apiClient.get<ApiResponse<InterviewScore>>(`/interview/${id}/feedback`);
  return mapApiResponse(data);
};

export const getFeedbackQA = async (id: string): Promise<QuestionAnswer[]> => {
  const { data } = await apiClient.get<ApiResponse<QuestionAnswer[]>>(`/interview/${id}/qa`);
  return mapApiResponse(data);
};

export const explainQuestion = async (
  payload: ExplainQuestionPayload,
): Promise<ExplainQuestionResponse> => {
  const { data } = await apiClient.post(`/interview/explain`, payload);
  return mapApiResponse(data);
};
