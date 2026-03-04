import { uploadToCloudinary } from '../cloudinary/cloudinary.js';
import * as resumeModel from '../models/resumeModels.js';
import { cleanupLocalFile } from '../utility/fileCleanup.js';
import { BadRequestError, NotFoundError } from '../utility/apiError.js';

import { parseResume, summarizeResume } from './resumeParseService.js';

export const getResumes = async (userId) => {
  return await resumeModel.getResumes(userId);
};

export const getResumeById = async (resumeId) => {
  const resume = await resumeModel.getResumeById(resumeId);
  if (!resume) throw new NotFoundError('Resume does not exist');
  return resume;
};


export const uploadResume = async ({ userId, filePath, originalName, fileSize, fileType }) => {
  try {
    const cleanedText = await parseResume(filePath);
    const uploadPromise = uploadToCloudinary(filePath, 'prepmate/resume');
    const resumeSummaryPromise = summarizeResume(cleanedText);
    const [cloudinaryResult, summary] = await Promise.all([uploadPromise, resumeSummaryPromise]);
    const resumeRecord = await resumeModel.saveResume({
      userId,
      fileUrl: cloudinaryResult.url,
      publicId: cloudinaryResult.publicId,
      originalName,
      fileSize,
      fileType,
      cleanedText,
      summary,
    });
    return resumeRecord;
  } finally {
    await cleanupLocalFile(filePath);
  }
};
