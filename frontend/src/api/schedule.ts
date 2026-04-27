import { apiClient } from '@/services/apiClient';
import { type ApiResponse, mapApiResponse } from '@/types/apiMapper';

export interface ScheduleInterviewPayload {
  role: string;
  difficulty: string;
  resumeId?: string;
  resume?: File;
  jobDescription?: string;
  questionCount: number;
}

export interface ResumeData {
  id: string;
  userId: string;
  originalName: string;
  size: number;
  summary: string;
}

export interface InterviewSchedule {
  id: string;
  userId: string;
  summarySnapshot: string;
  role: string;
  difficultyLevel: string;
}

export const fetchUserResumes = async (): Promise<ResumeData[]> => {
  const { data } = await apiClient.get<ApiResponse<ResumeData[]>>(`/resume`);
  return mapApiResponse(data);
};

export const scheduleInterview = async (
  payload: ScheduleInterviewPayload,
): Promise<InterviewSchedule> => {
  const formData = new FormData();
  formData.append('role', payload.role);
  formData.append('difficultyLevel', payload.difficulty);
  formData.append('questionCount', payload.questionCount.toString());
  if (payload.resumeId) {
    formData.append('resumeId', payload.resumeId);
  }

  if (payload.resume) {
    formData.append('resume', payload.resume);
  }
  if (payload.jobDescription) {
    formData.append('jobDescription', payload.jobDescription);
  }
  const { data } = await apiClient.post<ApiResponse<InterviewSchedule>>(
    `interview/schedule`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );
  return mapApiResponse(data);
};
