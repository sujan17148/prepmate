import { apiClient } from '@/services/apiClient';
import { mapApiResponse, type ApiResponse } from '@/types/apiMapper';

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
