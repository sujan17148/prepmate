import { uploadToCloudinary } from '../cloudinary/cloudinary.js';
import * as resumeModel from '../models/resumeModels.js';
import { cleanupLocalFile } from '../utility/fileCleanup.js';
export const uploadResume = async ({ userId, filePath, originalName, fileSize, fileType }) => {
  let uploaded;
  try {
    uploaded = await uploadToCloudinary(filePath, 'prepmate/resume');
    const resumeRecord = await resumeModel.saveResume({
      userId,
      fileUrl: uploaded.url,
      publicId: uploaded.publicId,
      originalName,
      fileSize,
      fileType,
    });
    return resumeRecord;
  } finally {
    await cleanupLocalFile(filePath);
  }
};
