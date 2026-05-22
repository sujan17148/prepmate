import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config/config.js';

export interface UploadResponse {
  publicId: string;
  url: string;
  resourceType: string;
}

export interface UploadPayload {
  filePath: string;
  folder?: string;
}

cloudinary.config({
  cloud_name: config.cloudinaryCloudName,
  api_key: config.cloudinaryApiKey,
  api_secret: config.cloudinaryApiSecret,
});

export const uploadToCloudinary = async ({
  filePath,
  folder = 'prepmate',
}: UploadPayload): Promise<UploadResponse | null> => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: 'auto',
      folder,
    });

    return {
      publicId: result.public_id,
      url: result.secure_url,
      resourceType: result.resource_type,
    };
  } catch (err) {
    if (err instanceof Error) throw new Error(`Cloudinary upload failed: ${err.message}`);
  }
  return null;
};

//pass resource type as raw for pdfs
export const deleteFromCloudinary = async (publicId: string) => {
  return await cloudinary.uploader.destroy(publicId);
};
