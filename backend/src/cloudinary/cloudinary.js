import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config/config.js';

cloudinary.config({
  cloud_name: config.cloudinaryCloudName,
  api_key: config.cloudinaryApiKey,
  api_secret: config.cloudinaryApiSecret,
});

export const uploadToCloudinary = async (filepath,folder="prepmate") => {
  try {
    const result = await cloudinary.uploader.upload(filepath, {  
      resource_type: 'auto',
      folder,
    });

    return {
      publicId: result.public_id,
      url: result.secure_url,
      resourceType: result.resource_type,
    };
  } catch (err) {
    throw new Error(`Cloudinary upload failed: ${err.message}`);
  }
};

//pass resource type as raw for pdfs
export const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  return await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};
