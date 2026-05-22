import { prismaClient } from '../lib/prisma.js';
import type { CreateResumePayload } from '../types/resume.js';

export const listResumes = async (userId: string) => {
  return prismaClient.resume.findMany({
    where: { userId },
    select: { id: true, userId: true, originalName: true, size: true, summary: true },
  });
};

export const getResumeById = async (resumeId: string) => {
  return prismaClient.resume.findUnique({ where: { id: resumeId } });
};

export const saveResume = async (data: CreateResumePayload) => {
  return prismaClient.resume.create({
    data,
  });
};

export const getResumeSummary = async (resumeId: string) => {
  return prismaClient.resume.findUnique({ where: { id: resumeId }, select: { summary: true } });
};
