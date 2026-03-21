import { mapApiResponse, type ApiResponse } from '@/types/apiMapper';
import { apiClient } from '../services/apiClient';

export interface AuthToken {
  accessToken: string;
}

type UserRole = 'USER' | 'ADMIN';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  avatarPublicId: string | null;
  role: UserRole;
}

export interface RegisterUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export const registerNewUser = async (payload: RegisterUserPayload): Promise<AuthUser> => {
  const { data } = await apiClient.post<ApiResponse<AuthUser>>(`/auth/register`, payload);
  return mapApiResponse(data);
};

export const login = async (payload: LoginCredentials): Promise<AuthToken> => {
  const { data } = await apiClient.post<AuthToken>(`/auth/login`, payload);
  return data;
};

export const fetchCurrentUser = async (): Promise<AuthUser> => {
  const { data } = await apiClient.get<ApiResponse<AuthUser>>(`/auth/me`);
  return mapApiResponse(data);
};
export const refreshAccessToken = async (): Promise<AuthToken> => {
  const { data } = await apiClient.post<AuthToken>(`/auth/token/refresh`);
  return data;
};
export const logoutUser = async () => {
  await apiClient.post(`/auth/logout`);
  setCurrentAccessToken(null);
};

export const uploadProfile = async (profile: File, oldProfilePublicId: string) => {
  const formdata = new FormData();
  formdata.append('profile', profile);
  formdata.append('oldAvatarPublicId', oldProfilePublicId);
  const { data } = await apiClient.put(`/auth/profile`, formdata);
  return data.data;
};

let currentAccessToken: string | null;
export const getCurrentAccessToken = () => {
  return currentAccessToken;
};
export const setCurrentAccessToken = (token: string | null) => {
  currentAccessToken = token;
};
