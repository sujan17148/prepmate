import { BadRequestError, UnauthorizedError } from '../utility/apiError.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import * as resumeService from '../services/resume.service.js';
import * as resumeRepository from '../repository/resume.repository.js';
import * as userRepository from '../repository/user.repository.js';

export const saveResume = asyncHandler(async (req, res) => {
  const file = req.file;
  const userId = req.user.id;
  if (!file) throw new BadRequestError('No file uploaded');

  const extension = file.originalname.split('.').pop();
  const uploadedResume = await resumeService.uploadResume({
    filePath: file.path,
    originalName: file.originalname,
    userId,
    fileSize: file.size ?? 0,
    fileType: extension,
  });
  res.status(201).json({
    message: 'Resume uploaded successfully',
    data: uploadedResume,
  });
});

export const listResumes = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const resumes = await resumeRepository.listResumes(userId);
  return res.status(200).json({ message: 'Resumes fetched successfully', data: resumes });
});

export const analyseResumeSkillGap = asyncHandler(async (req, res) => {
  const resume = req?.file;
  const { jobDescription, resumeId } = req.body;
  const userId = req.user.id;
  if (!resume && !resumeId)
    throw new BadRequestError('Resume required (upload or select existing)');

  const analysisResult = await resumeService.analyseResumeSkillGap({
    userId,
    jobDescription: jobDescription.trim(),
    resumeId,
    resume,
  });

  return res.status(200).json({
    message: 'Skill gap analysis completed successfully',
    data: analysisResult,
  });
});

export const getLastAnalysis = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const lastAnalysis = await userRepository.fetchLastAnalysis(userId);
  return res
    .status(200)
    .json({ message: 'Last analysis fetched successfully', data: lastAnalysis });
});
