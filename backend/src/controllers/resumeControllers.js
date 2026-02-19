import { BadRequestError, UnauthorizedError } from '../utility/apiError.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import * as resumeService from '../services/resumeService.js';
import * as resumeModels from '../models/resumeModels.js';

export const saveResume = asyncHandler(async (req, res) => {
  const file = req.file;
  const userId = req.user.id;
  if (!userId) throw new UnauthorizedError('Unauthorized request');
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
  if (!userId) throw new UnauthorizedError('Unauthorized request');
  const resumes = await resumeModels.listResumes(userId);
  return res.status(200).json({ message: 'Resumes fetched successfully', data: resumes });
});
