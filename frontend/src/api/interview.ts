import { apiClient } from '@/services/apiClient';
import { mapApiResponse, type ApiResponse } from '@/types/apiMapper';

export type QuestionStatus = 'ready' | 'generating' | 'pending' | 'failed';
export type InterviewStatus = 'scheduled' | 'in_progress' | 'abandoned' | 'completed';
export type InterviewDifficultyLevel = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string;
  interviewId: string;
  questionText: string;
  questionOrder: number;
}

export interface Interview {
  id: string;
  userId: string;
  role: string;
  difficultyLevel: InterviewDifficultyLevel;
  status: InterviewStatus;
  questionStatus: QuestionStatus;
  answerCount: number;
  questionCount: number;
  startedAt: string | null;
  finishedAt: string | null;
  overallScore: number | null;
}

export interface InterviewQuestionResponse {
  interview: Interview;
  questions: Question[];
}

export const getInterviewQuestions = async (
  interviewId: string,
): Promise<InterviewQuestionResponse> => {
  const { data } = await apiClient.get<ApiResponse<InterviewQuestionResponse>>(
    `/questions/${interviewId}`,
  );
  return mapApiResponse(data);
};

export const getInterviewDetails = async (interviewId: string): Promise<Interview> => {
  const { data } = await apiClient.get<ApiResponse<Interview>>(`/interview/${interviewId}`);
  return mapApiResponse(data);
};

export const deleteInterview = async (interviewId: string) => {
  await apiClient.delete(`/interview/${interviewId}`);
};

