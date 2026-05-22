import multer from 'multer';
import { MAX_FILE_SIZE, UPLOAD_DIR, UPLOAD_FIELDS, MIME_TYPES } from './constant.js';
import type { Request } from 'express';
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix);
  },
});

const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: (error: Error | null, acceptFile?: boolean) => void,
) => {
  switch (file.fieldname) {
    case UPLOAD_FIELDS.PROFILE:
      if (!MIME_TYPES.IMAGE.test(file.mimetype)) {
        return cb(new Error('Profile must be an image'));
      }
      break;

    case UPLOAD_FIELDS.RESUME:
      if (file.mimetype !== MIME_TYPES.PDF) {
        return cb(new Error('Resume must be a PDF'));
      }
      break;

    default:
      return cb(new Error('Invalid upload field'));
  }

  cb(null, true);
};

export const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: 2 },
  fileFilter,
});
