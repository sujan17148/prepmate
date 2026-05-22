import type { Prisma, Role, User } from '../generated/prisma/client.js';

export type UserWithoutPassword = Omit<User, 'password'>;
export type CreateUserPayload = Pick<User, 'firstName' | 'lastName' | 'email' | 'password'>;

export type UpdateUserPayload = Partial<
  Omit<Prisma.UserUncheckedUpdateInput, 'id' | 'createdAt' | 'updatedAt'>
>;

export type LoginUserPayload = Pick<User, 'email' | 'password'>;
export type UpdateProfilePayload = Pick<User, 'firstName' | 'lastName'>;
export interface UpdateUserAvatarPayload {
  filePath: string;
  oldAvatarPublicId?: string;
}

export interface UpdatePasswordPayload {
  email: string;
  oldPassword: string;
  newPassword: string;
}

export interface TokenPayload {
  id: string;
  role: Role;
}

export interface LoginRespose {
  accessToken: string;
}
