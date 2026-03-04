import express from 'express';
import { verifyJwt } from '../middlewares/authMiddlewares.js';
import * as answerController from '../controllers/answerController.js';

const router = express.Router();

router.post('/save', verifyJwt,answerController.saveAnswer);

export default router;
