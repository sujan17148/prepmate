import { mapInterview, type Interview, type RawInterview } from '@/api/interview';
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
export interface RawDashboard {
  stats: Summary;
  recentInterviews: RawInterview[];
}

export const fetchInterviewDashboard = async (): Promise<Dashboard> => {
  const { data } = await apiClient.get<ApiResponse<RawDashboard>>(`/interview/dashboard`);
  const apiResults = mapApiResponse(data);
  const recentInterviews = apiResults.recentInterviews.map(mapInterview);
  return { stats: apiResults.stats, recentInterviews };
};

export interface InterviewFilters {
  search?: string;
  status?: string;
  difficultyLevel?: string;
  page?: number;
}

export const listInterviews = async (
  filters: InterviewFilters,
): Promise<PaginatedResponse<Interview>> => {
  const { data } = await apiClient.get<RawPaginatedResponse<RawInterview>>(`/interview`, {
    params: filters,
  });

  const normalized = mapPaginatedResponse(data);
  const results = normalized.results.map(mapInterview);

  return {
    ...normalized,
    results,
  };
};
