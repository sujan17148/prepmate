import path from 'path';
import fs from 'fs';

export const MAX_FILE_SIZE = 5 * 1024 * 1024; //5mb
export const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export const UPLOAD_FIELDS = Object.freeze({
  PROFILE: 'profile',
  RESUME: 'resume',
});

export const MIME_TYPES = Object.freeze({
  IMAGE: /^image\/.*/,
  PDF: 'application/pdf',
});
