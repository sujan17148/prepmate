import express from 'express';
import { verifyJwt } from '../middlewares/auth.middlewares.js';
import * as answerController from '../controllers/answer.controllers.js';

const router = express.Router();

router.post('/save', verifyJwt, answerController.saveAnswer);

export default router;
