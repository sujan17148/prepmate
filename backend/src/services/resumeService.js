import { uploadToCloudinary } from '../cloudinary/cloudinary.js';
import * as resumeModel from '../models/resumeModels.js';
import { cleanupLocalFile } from '../utility/fileCleanup.js';
import { BadRequestError, NotFoundError } from '../utility/apiError.js';

import { parseResume } from './resumeParseService.js';

export const getResumes = async (userId) => {
  return await resumeModel.getResumes(userId);
};

export const getResumeSummary = async (resumeId) => {
  const resume = await resumeModel.getResumeSummary(resumeId);
  if (!resume) throw new NotFoundError(`Resume with id ${resumeId} not found`);
  if (!resume.summary) throw new BadRequestError('Resume summary not available yet');
  return resume.summary;
};

export const uploadResume = async ({ userId, filePath, originalName, fileSize, fileType }) => {
  try {
    const uploadPromise = uploadToCloudinary(filePath, 'prepmate/resume');
    const resumeSummaryPromise = parseResume(filePath);
    const [cloudinaryResult, summary] = await Promise.all([uploadPromise, resumeSummaryPromise]);
    const resumeRecord = await resumeModel.saveResume({
      userId,
      fileUrl: cloudinaryResult.url,
      publicId: cloudinaryResult.publicId,
      originalName,
      fileSize,
      fileType,
      summary,
    });
    return resumeRecord;
  } finally {
    await cleanupLocalFile(filePath);
  }
};
