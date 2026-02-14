export const MAX_FILE_SIZE = 5 * 1024 * 1024; //5mb
export const UPLOAD_DIR = './uploads';

export const UPLOAD_FIELDS = Object.freeze({
  PROFILE: 'profile',
  RESUME: 'resume',
});

export const MIME_TYPES = Object.freeze({
  IMAGE: /^image\/.*/,
  PDF: 'application/pdf',
});
