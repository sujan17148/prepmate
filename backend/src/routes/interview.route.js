import express from 'express';
import { verifyJwt } from '../middlewares/auth.middlewares.js';
import { upload } from '../multer/multerUpload.js';
import { UPLOAD_FIELDS } from '../multer/constant.js';
import * as interviewControllers from '../controllers/interview.controllers.js';
import * as interviewScoreControllers from '../controllers/interviewScore.controllers.js';
import {
  explainInterviewQuestionSchema,
  interviewIdSchema,
  listInterviewSchema,
  scheduleInterviewSchema,
} from '../database/zodSchema/interview.schema.js';
import { validate } from '../middlewares/validator.middlewares.js';
import { interviewLimiter } from '../middlewares/rateLimit.middlewares.js';
const router = express.Router();

router.get(
  '/',
  verifyJwt,
  validate(listInterviewSchema, 'query'),
  interviewControllers.listInterviews,
);
router.get('/dashboard', verifyJwt, interviewControllers.getInterviewDashboard);
router.get(
  '/:id/feedback',
  verifyJwt,
  validate(interviewIdSchema, 'params'),
  interviewScoreControllers.getInterviewScore,
);
router.get(
  '/:id/qa',
  verifyJwt,
  validate(interviewIdSchema, 'params'),
  interviewControllers.listInterviewQA,
);

router.post(
  '/schedule',
  verifyJwt,
  interviewLimiter,
  upload.single(UPLOAD_FIELDS.RESUME),
  validate(scheduleInterviewSchema),
  interviewControllers.scheduleInterview,
);

router.patch(
  '/:id/start',
  verifyJwt,
  validate(interviewIdSchema, 'params'),
  interviewControllers.startInterview,
);
router.patch(
  '/:id/end',
  verifyJwt,
  validate(interviewIdSchema, 'params'),
  interviewControllers.endInterview,
);
router.patch(
  '/:id/resume',
  verifyJwt,
  validate(interviewIdSchema, 'params'),
  interviewControllers.resumeInterview,
);
router.patch(
  '/:id/retake',
  verifyJwt,
  validate(interviewIdSchema, 'params'),
  interviewControllers.retakeInterview,
);
router.post(
  '/:id/ping',
  verifyJwt,
  validate(interviewIdSchema, 'params'),
  interviewControllers.pingInterview,
);

router.delete(
  '/:id',
  verifyJwt,
  validate(interviewIdSchema, 'params'),
  interviewControllers.deleteInterview,
);

router.post(
  '/explain',
  verifyJwt,
  validate(explainInterviewQuestionSchema),
  interviewControllers.explainInterviewQuestion,
);

export default router;
