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

export const mapAverageScore = (score: number): string => {
  if (score >= 9) return 'A+';
  if (score >= 8) return 'A';
  if (score >= 7) return 'B+';
  if (score >= 6) return 'B';
  if (score >= 5) return 'C+';
  if (score >= 4) return 'C';
  if (score >= 3) return 'D+';
  if (score >= 2) return 'D';
  if (score >= 1) return 'E+';
  return 'N/A';
};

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
  console.log(data);

  return mapPaginatedResponse(data);
};
