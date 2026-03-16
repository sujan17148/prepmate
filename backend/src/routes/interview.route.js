import express from 'express';
import { verifyJwt } from '../middlewares/auth.middlewares.js';
import { upload } from '../multer/multerUpload.js';
import { UPLOAD_FIELDS } from '../multer/constant.js';
import * as interviewControllers from '../controllers/interview.controllers.js';
import * as interviewScoreControllers from '../controllers/interviewScore.controllers.js';
const router = express.Router();

router.get('/', verifyJwt, interviewControllers.listInterviews);
router.get('/dashboard', verifyJwt, interviewControllers.getInterviewDashboard);
router.get('/:id/feedback', verifyJwt, interviewScoreControllers.getInterviewScore);
router.get('/:id/qa', verifyJwt, interviewControllers.listInterviewQA);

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

router.patch('/:id/start', verifyJwt, interviewControllers.startInterview);
router.patch('/:id/end', verifyJwt, interviewControllers.endInterview);
router.patch('/:id/resume', verifyJwt, interviewControllers.resumeInterview);
router.patch('/:id/retake', verifyJwt, interviewControllers.retakeInterview);
router.post('/:id/ping', verifyJwt, interviewControllers.pingInterview);

router.delete('/:id', verifyJwt, interviewControllers.deleteInterview);

export default router;
