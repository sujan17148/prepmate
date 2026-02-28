import {
  mapInterview,
  type Interview,
  type InterviewDifficultyLevel,
  type InterviewStatus,
  type RawInterview,
} from '@/api/interview';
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

export const fetchInterviewSummary = async (): Promise<Summary> => {
  const { data } = await apiClient.get<ApiResponse<Summary>>(`/interview/summary`);
  return mapApiResponse(data);
};

export interface InterviewFilters {
  search?: string;
  status?: InterviewStatus;
  difficultyLevel?: InterviewDifficultyLevel;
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
