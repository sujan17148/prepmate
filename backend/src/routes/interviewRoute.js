import express from 'express';
import { verifyJwt } from '../middlewares/authMiddlewares.js';
import { upload } from '../multer/multerUpload.js';
import { UPLOAD_FIELDS } from '../multer/constant.js';
import * as interviewControllers from '../controllers/interviewControllers.js';
const router = express.Router();

router.post(
  '/schedule',
  verifyJwt,
  upload.fields([
    {
      name: UPLOAD_FIELDS.RESUME,
      maxCount: 1,
    },
  ]),
  interviewControllers.scheduleInterview,
);

router.post('/:id/start', verifyJwt, interviewControllers.startInterview);

export default router;
