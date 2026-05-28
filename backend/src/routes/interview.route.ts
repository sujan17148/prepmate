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
} from '../zodSchema/interview.schema.js';
import { validate } from '../middlewares/validator.middlewares.js';
import { interviewLimiter } from '../middlewares/rateLimit.middlewares.js';
const router = express.Router();

router.get(
  '/',
  verifyJwt,
  validate({ schema: listInterviewSchema, source: 'query' }),
  interviewControllers.listInterviews,
);
router.get('/dashboard', verifyJwt, interviewControllers.getInterviewDashboard);

router.get(
  '/:id',
  verifyJwt,
  validate({ schema: interviewIdSchema, source: 'params' }),
  interviewControllers.getInterviewDetails,
);

router.get(
  '/:id/feedback',
  verifyJwt,
  validate({ schema: interviewIdSchema, source: 'params' }),
  interviewScoreControllers.getInterviewScore,
);

router.get(
  '/:id/qa',
  verifyJwt,
  validate({ schema: interviewIdSchema, source: 'params' }),
  interviewControllers.listInterviewQA,
);

router.post(
  '/explain',
  verifyJwt,
  validate({ schema: explainInterviewQuestionSchema }),
  interviewControllers.explainInterviewQuestion,
);

router.post(
  '/schedule',
  verifyJwt,
  interviewLimiter,
  upload.single(UPLOAD_FIELDS.RESUME),
  validate({ schema: scheduleInterviewSchema, source: 'body' }),
  interviewControllers.scheduleInterview,
);

router.delete(
  '/:id',
  verifyJwt,
  validate({ schema: interviewIdSchema, source: 'params' }),
  interviewControllers.deleteInterview,
);

export default router;
