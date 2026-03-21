import type { Interview } from '@/api/interview';
import { apiClient } from '@/services/apiClient';
import {
  mapApiResponse,
  mapPaginatedResponse,
  type ApiResponse,
  type RawPaginatedResponse,
  type PaginatedResponse,
} from '@/types/apiMapper';

export interface Summary {
  total: number;
  completed: number;
  abandoned: number;
  averageScore: number;
}

export interface Dashboard {
  stats: Summary;
  recentInterviews: Interview[];
}

export const fetchInterviewDashboard = async (): Promise<Dashboard> => {
  const { data } = await apiClient.get<ApiResponse<Dashboard>>(`/interview/dashboard`);
  return mapApiResponse(data);
};

export interface InterviewFilters {
  search?: string;
  status?: string;
  difficultyLevel?: string;
  page?: number;
}

export const listInterviews = async ({
  search,
  status,
  difficultyLevel,
  page,
}: InterviewFilters): Promise<PaginatedResponse<Interview>> => {
  const params = {
    ...(search && { search }),
    ...(status && { status }),
    ...(difficultyLevel && { difficultyLevel }),
    ...(page && { page }),
  };
  const { data } = await apiClient.get<RawPaginatedResponse<Interview>>(`/interview`, {
    params,
  });

  return mapPaginatedResponse(data);
};
