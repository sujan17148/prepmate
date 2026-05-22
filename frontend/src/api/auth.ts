import { mapApiResponse, type ApiResponse } from '@/types/apiMapper';
import { apiClient } from '../services/apiClient';
import { publicApiClient } from '@/services/publicApiClient';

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
  createdAt: string;
  updatedAt: string;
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

export interface ChangePasswordPayload {
  email: string;
  oldPassword: string;
  newPassword: string;
}

export interface ChangeProfilePayload {
  firstName: string;
  lastName: string;
}

let currentAccessToken: string | null = null;
export const getCurrentAccessToken = () => {
  return currentAccessToken;
};
export const setCurrentAccessToken = (token: string | null) => {
  currentAccessToken = token;
};

export const registerNewUser = async (payload: RegisterUserPayload): Promise<AuthUser> => {
  const { data } = await publicApiClient.post<ApiResponse<AuthUser>>(`/auth/register`, payload);
  return mapApiResponse(data);
};

export const login = async (payload: LoginCredentials): Promise<AuthToken | null> => {
  const { data } = await publicApiClient.post<ApiResponse<AuthToken>>(`/auth/login`, payload);
  const authToken: AuthToken = mapApiResponse(data);
  setCurrentAccessToken(authToken.accessToken);
  return authToken;
};

export const fetchCurrentUser = async (): Promise<AuthUser> => {
  const { data } = await apiClient.get<ApiResponse<AuthUser>>(`/auth/me`);
  return mapApiResponse(data);
};

export const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const { data } = await publicApiClient.post<ApiResponse<AuthToken>>(`/auth/token/refresh`);
    const newToken = mapApiResponse(data).accessToken;
    setCurrentAccessToken(newToken);
    return newToken;
  } catch {
    setCurrentAccessToken(null);
    return null;
  }
};
export const logoutUser = async () => {
  await apiClient.post(`/auth/logout`);
  setCurrentAccessToken(null);
};

export const uploadProfile = async (
  profile: File,
  oldProfilePublicId: string,
): Promise<AuthUser> => {
  const formdata = new FormData();
  formdata.append('profile', profile);
  formdata.append('oldAvatarPublicId', oldProfilePublicId);
  const { data } = await apiClient.put(`/auth/profile`, formdata);
  return mapApiResponse(data);
};

export const changePassword = async (payload: ChangePasswordPayload): Promise<AuthUser> => {
  const { data } = await apiClient.patch(`/auth/change-password`, payload);
  return mapApiResponse(data);
};

export const changeProfile = async (payload: ChangeProfilePayload): Promise<AuthUser> => {
  const { data } = await apiClient.patch(`/auth/change-profile`, payload);
  return mapApiResponse(data);
};
