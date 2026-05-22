import express from 'express';
import { verifyJwt } from '../middlewares/auth.middlewares.js';
import * as questionController from '../controllers/question.controllers.js';
import { validate } from '../middlewares/validator.middlewares.js';
import { interviewIdSchema } from '../zodSchema/interview.schema.js';
const router = express.Router();

router.get(
  '/:id',
  verifyJwt,
  validate({ schema: interviewIdSchema, source: 'params' }),
  questionController.getQuestions,
);

export default router;
