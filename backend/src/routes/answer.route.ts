import express from 'express';
import { verifyJwt } from '../middlewares/auth.middlewares.js';
import * as answerController from '../controllers/answer.controllers.js';
import { validate } from '../middlewares/validator.middlewares.js';
import { saveAnswerSchema } from '../zodSchema/answer.schema.js';

const router = express.Router();

router.post(
  '/save',
  verifyJwt,
  validate({ schema: saveAnswerSchema }),
  answerController.saveAnswer,
);

export default router;
