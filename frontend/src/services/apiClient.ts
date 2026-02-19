import { config } from '@/lib/config';
import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { jwtDecode } from 'jwt-decode';
import { queryClient } from './queryClient';
import { getCurrentAccessToken } from '@api/auth';

export const apiClient = axios.create({
  baseURL: config.apiUrl,
  withCredentials: true,
});

type Decoded = { exp?: number };
const getNowSeconds = () => Math.floor(Date.now() / 1000);

const isTokenExpired = (token: string | null): boolean => {
  if (!token) return true;

  try {
    const decoded = jwtDecode<Decoded>(token);
    if (!decoded.exp) return false;
    return decoded.exp <= getNowSeconds();
  } catch {
    return true;
  }
};

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getCurrentAccessToken();
    // Only add token if it exists and is not expired
    if (token && !isTokenExpired(token)) {
      const headers = AxiosHeaders.from(config.headers ?? {});
      headers.set('Authorization', `Bearer ${token}`);
      config.headers = headers;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      queryClient.removeQueries({ queryKey: ['auth'] });
    }

    return Promise.reject(error);
  },
);
