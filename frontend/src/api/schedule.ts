import { apiClient } from '@/services/apiClient';
import { type ApiResponse, mapApiResponse } from '@/types/apiMapper';

  export interface ScheduleInterviewPayload {
    role: string;
    difficulty: string;
    resumeId?: string;
    resume?: File;
    jobDescription?: string;
  }

export interface ResumeData {
  id: string;
  userId: string;
  originalName: string;
  size: number;
  summary: string;
}

export interface RawResumeData {
  id: string;
  user_id: string;
  original_name: string;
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

export interface RawInterviewSchedule {
  id: string;
  user_id: string;
  summary_snapshot: string;
  role: string;
  difficulty_level: string;
}

export const mapResumeData = (raw: RawResumeData): ResumeData => ({
  id: raw.id,
  userId: raw.user_id,
  originalName: raw.original_name,
  size: raw.size,
  summary: raw.summary,
});

export const mapInterviewSchedule = (raw: RawInterviewSchedule): InterviewSchedule => ({
  id: raw.id,
  userId: raw.user_id,
  summarySnapshot: raw.summary_snapshot,
  role: raw.role,
  difficultyLevel: raw.difficulty_level,
});

export const fetchUserResumes = async (): Promise<ResumeData[]> => {
  const { data } = await apiClient.get<ApiResponse<RawResumeData[]>>(`/resume`);
  const apiData = mapApiResponse(data);
  return apiData.map(mapResumeData);
};

export const scheduleInterview = async (
  payload: ScheduleInterviewPayload,
): Promise<InterviewSchedule> => {
  const formData = new FormData();
  formData.append('role', payload.role);
  formData.append('difficultyLevel', payload.difficulty);
  if (payload.resumeId) {
    formData.append('resumeId', payload.resumeId);
  }

  if (payload.resume) {
    formData.append('resume', payload.resume);
  }
  if (payload.jobDescription) {
    formData.append('jobDescription', payload.jobDescription);
  }
  const { data } = await apiClient.post<ApiResponse<RawInterviewSchedule>>(
    `interview/schedule`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );
  return mapInterviewSchedule(mapApiResponse(data));
};
