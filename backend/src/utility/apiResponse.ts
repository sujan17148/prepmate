import type { Response } from 'express';

export interface ApiResponseType<T> {
  message: string;
  data?: T;
}

export interface ApiResponsePayload<T> {
  res: Response;
  statusCode: number;
  message: string;
  data?: T;
}

export interface PaginatedApiResponsePayload<T> {
  res: Response;
  statusCode: number;
  message: string;
  count: number;
  hasNext: boolean;
  hasPrevious: boolean;
  results: T[] | null;
}

export interface PaginatedApiResponseType<T> {
  message: string;
  data: {
    hasNext: boolean;
    hasPrevious: boolean;
    count: number;
    results: T[] | null;
  };
}

export const sendApiResponse = <T>({
  res,
  statusCode,
  message,
  data,
}: ApiResponsePayload<T>): void => {
  res.status(statusCode).json({
    message,
    ...(data && { data }),
  } satisfies ApiResponseType<T>);
};

export const sendPaginatedApiResponse = <T>({
  res,
  statusCode,
  message,
  count,
  hasNext,
  hasPrevious,
  results,
}: PaginatedApiResponsePayload<T>): void => {
  res.status(statusCode).json({
    message,
    data: {
      count,
      hasNext,
      hasPrevious,
      results,
    },
  } satisfies PaginatedApiResponseType<T>);
};
