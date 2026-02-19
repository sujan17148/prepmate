export interface ApiResponse<T> {
  message: string;
  data: T;
}

export interface PaginatedApiResponse<T> {
  message: string;
  count: number;
  hasNext: boolean;
  hasPrevious: boolean;
  data: T[];
}

export const mapApiResponse = <T>(response: ApiResponse<T>): T => {
  if (!response?.data) throw new Error('Invalid API response');
  return response.data;
};

export const mapPaginatedApiResponse = <T>(response: PaginatedApiResponse<T>) => {
  if (!response || typeof response !== 'object' || !Array.isArray(response.data)) {
    throw new Error('Invalid paginated API response format');
  }

  return {
    data: response.data,
    count: response.count,
    hasNext: response.hasNext,
    hasPrevious: response.hasPrevious,
    message: response.message,
  };
};
