import { BadRequestError, NotFoundError } from '../utility/apiError.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import * as resumeService from '../services/resume.service.js';
import * as resumeRepository from '../repository/resume.repository.js';
import * as userRepository from '../repository/user.repository.js';
import type { Request, Response } from 'express';
import { sendApiResponse } from '../utility/apiResponse.js';
import type { TypedRequest } from '../types/express.js';
import type { AnalyseResumeSkillGapPayload } from '../zodSchema/resume.schema.js';

export const saveResume = asyncHandler(async (req: Request, res: Response) => {
  const file = req.file;
  const userId = req.user!.id;
  if (!file) throw new BadRequestError('No file uploaded');

  const extension = file.originalname.split('.').pop();
  const uploadedResume = await resumeService.uploadResume(userId, {
    filePath: file.path,
    originalName: file.originalname,
    size: file.size ?? 0,
    fileType: extension!,
  });

  return sendApiResponse({
    statusCode: 201,
    message: 'Resume uploaded successfully',
    data: uploadedResume,
    res,
  });
});

export const listResumes = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const resumes = await resumeRepository.listResumes(userId);

  return sendApiResponse({
    statusCode: 200,
    message: 'Resumes fetched successfully',
    data: resumes,
    res,
  });
});

export const analyseResumeSkillGap = asyncHandler(
  async (req: TypedRequest<AnalyseResumeSkillGapPayload>, res: Response) => {
    const resume = req.file!;
    const { jobDescription, resumeId } = req.body;
    const userId = req.user!.id;
    if (!resume && !resumeId)
      throw new BadRequestError('Resume required (upload or select existing)');

    const analysisResult = await resumeService.analyseResumeSkillGap(userId, {
      jobDescription: jobDescription.trim(),
      ...(resumeId && { resumeId }),
      ...(resume && { resume }),
    });

    return sendApiResponse({
      statusCode: 200,
      message: 'Skill gap analysis completed successfully',
      data: analysisResult,
      res,
    });
  },
);

export const getLastAnalysis = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const lastAnalysis = await userRepository.fetchLastAnalysis(userId);
  if (!lastAnalysis?.lastAnalysis) throw new NotFoundError('No analysis found');

  return sendApiResponse({
    statusCode: 200,
    message: 'Last analysis fetched successfully',
    data: lastAnalysis.lastAnalysis,
    res,
  });
});
