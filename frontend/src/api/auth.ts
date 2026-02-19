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

export interface RawAuthUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
  avatar_public_id: string | null;
  role: UserRole;
}

export const mapUser = (raw: RawAuthUser): AuthUser => ({
  id: raw.id,
  email: raw.email,
  firstName: raw.first_name,
  lastName: raw.last_name,
  avatarUrl: raw.avatar_url,
  avatarPublicId: raw.avatar_public_id,
  role: raw.role,
});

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
  const { data } = await apiClient.post<ApiResponse<RawAuthUser>>(`/auth/register`, payload);
  return mapUser(mapApiResponse(data));
};

export const login = async (payload: LoginCredentials): Promise<AuthToken> => {
  const { data } = await apiClient.post<AuthToken>(`/auth/login`, payload);
  return data;
};

export const fetchCurrentUser = async (): Promise<AuthUser> => {
  const { data } = await apiClient.get<ApiResponse<RawAuthUser>>(`/auth/me`);
  return mapUser(mapApiResponse(data));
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
  console.log(oldProfilePublicId);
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
