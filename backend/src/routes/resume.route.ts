import express from 'express';
import { upload } from '../multer/multerUpload.js';
import { verifyJwt } from '../middlewares/auth.middlewares.js';
import { UPLOAD_FIELDS } from '../multer/constant.js';
import * as resumeControllers from '../controllers/resume.controllers.js';
import { validate } from '../middlewares/validator.middlewares.js';
import { analyseResumeSkillGapSchema } from '../zodSchema/resume.schema.js';
import { remsumeLimiter } from '../middlewares/rateLimit.middlewares.js';
const router = express.Router();

router.get('/', verifyJwt, resumeControllers.listResumes);

router.get('/last-analysis', verifyJwt, resumeControllers.getLastAnalysis);

router.post(
  '/upload',
  verifyJwt,
  upload.single(UPLOAD_FIELDS.RESUME),
  resumeControllers.saveResume,
);

router.post(
  `/analysis`,
  verifyJwt,
  remsumeLimiter,
  upload.single(UPLOAD_FIELDS.RESUME),
  validate({ schema: analyseResumeSkillGapSchema }),
  resumeControllers.analyseResumeSkillGap,
);

export default router;
