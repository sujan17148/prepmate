import type { Prisma, User } from '../generated/prisma/client.js';
import { prismaClient } from '../lib/prisma.js';
import type { CreateUserPayload, UpdateUserPayload } from '../types/user.js';

export type LoginUserPayload = Pick<User, 'email' | 'password'>;
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

export const createUser = async (data: CreateUserPayload) => {
  return prismaClient.user.create({
    data,
    omit: { password: true, lastAnalysis: true },
  });
};

export const getUserById = async (id: string) => {
  return prismaClient.user.findUnique({
    where: { id },
    omit: { password: true, lastAnalysis: true },
  });
};

export const getUserByEmail = async (email: string) => {
  return prismaClient.user.findUnique({ where: { email } });
};

export const updateUser = async (userId: string, data: UpdateUserPayload) => {
  return prismaClient.user.update({
    where: { id: userId },
    omit: { password: true, lastAnalysis: true },
    data,
  });
};

export const fetchLastAnalysis = async (userId: string) => {
  return prismaClient.user.findUnique({ where: { id: userId }, select: { lastAnalysis: true } });
};

export const updateLastAnalysis = async (userId: string, lastAnalysis: Prisma.InputJsonValue) => {
  return prismaClient.user.update({
    where: { id: userId },
    data: { lastAnalysis },
    select: { lastAnalysis: true },
  });
};
