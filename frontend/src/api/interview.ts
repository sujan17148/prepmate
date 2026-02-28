import { apiClient } from '@/services/apiClient';
import { mapApiResponse, type ApiResponse } from '@/types/apiMapper';

export type QuestionStatus = 'ready' | 'generating' | 'pending' | 'failed';
export type InterviewStatus = 'scheduled' | 'in_progress' | 'abandoned' | 'completed';
export type InterviewDifficultyLevel = 'easy' | 'medium' | 'hard';

export interface RawQuestion {
  id: string;
  interview_id: string;
  question_text: string;
  question_order: number;
}

export interface Question {
  id: string;
  interviewId: string;
  questionText: string;
  questionOrder: number;
}

export interface RawInterview {
  id: string;
  user_id: string;
  role: string;
  difficulty_level: InterviewDifficultyLevel;
  status: InterviewStatus;
  question_status: QuestionStatus;
  answer_count: number;
  questions_count: number;
  started_at: string | null;
  finished_at: string | null;
  overall_score: number | null;
}

export interface Interview {
  id: string;
  userId: string;
  role: string;
  difficultyLevel: InterviewDifficultyLevel;
  status: InterviewStatus;
  questionStatus: QuestionStatus;
  answerCount: number;
  questionsCount: number;
  startedAt: string | null;
  finishedAt: string | null;
  overallScore: number | null;
}

export const mapInterview = (raw: RawInterview): Interview => ({
  id: raw.id,
  userId: raw.user_id,
  role: raw.role,
  difficultyLevel: raw.difficulty_level,
  status: raw.status,
  questionStatus: raw.question_status,
  answerCount: raw.answer_count,
  questionsCount: raw.questions_count,
  startedAt: raw.started_at,
  finishedAt: raw.finished_at,
  overallScore: raw.overall_score,
});

export interface RawInterviewQuestionResponse {
  interview: RawInterview;
  questions: RawQuestion[];
}

export interface InterviewQuestionResponse {
  interview: Interview;
  questions: Question[];
}

export const mapInterviewQuestion = (
  raw: RawInterviewQuestionResponse,
): InterviewQuestionResponse => ({
  interview: mapInterview(raw.interview),
  questions: raw.questions.map((q: RawQuestion) => ({
    id: q.id,
    interviewId: q.interview_id,
    questionText: q.question_text,
    questionOrder: q.question_order,
  })),
});

export const getInterviewQuestions = async (
  interviewId: string,
): Promise<InterviewQuestionResponse> => {
  const { data } = await apiClient.get<ApiResponse<RawInterviewQuestionResponse>>(
    `/questions/${interviewId}`,
  );
  const apiResult = mapApiResponse(data);
  return mapInterviewQuestion(apiResult);
};

export interface UserAnswer {
  interviewId: string;
  questionId: string;
  questionOrder: number;
  answer: string;
}

export const saveAnswer = async (userAnswer: UserAnswer) => {
  await apiClient.post(`/answers/save`, userAnswer);
};

export const endInterview = async (interviewId: string) => {
  await apiClient.patch(`/interview/${interviewId}/end`);
};

export const startInterview = async (interviewId: string) => {
  await apiClient.patch(`/interview/${interviewId}/start`);
};

export const resumeInterview = async (interviewId: string) => {
  await apiClient.patch(`/interview/${interviewId}/resume`);
};

export const retakeInterview = async (interviewId: string) => {
  await apiClient.patch(`/interview/${interviewId}/retake`);
};
