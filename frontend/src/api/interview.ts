import { apiClient } from '@/services/apiClient';
import { mapApiResponse, type ApiResponse } from '@/types/apiMapper';

type QuestionStatus = 'ready' | 'generating' | 'pending' | 'failed';
type InterviewStatus = 'scheduled' | 'in_progress' | 'abandoned' | 'completed';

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
  summary_snapshot: string;
  role: string;
  difficulty_level: string;
  status: InterviewStatus;
  question_status: QuestionStatus;
  answer_count: number;
  questions_count: number;
  finished_at: string;
}

export interface Interview {
  id: string;
  userId: string;
  summarySnapshot: string;
  role: string;
  difficultyLevel: string;
  status: InterviewStatus;
  questionStatus: QuestionStatus;
  answerCount: number;
  questionsCount: number;
  finishedAt: string;
}

export const mapInterview = (raw: RawInterview): Interview => ({
  id: raw.id,
  userId: raw.user_id,
  summarySnapshot: raw.summary_snapshot,
  role: raw.role,
  difficultyLevel: raw.difficulty_level,
  status: raw.status,
  questionStatus: raw.question_status,
  questionsCount: raw.questions_count,
  answerCount: raw.answer_count,
  finishedAt: raw.finished_at,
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
