import express from 'express';
import { verifyJwt } from '../middlewares/auth.middlewares.js';
import * as questionController from '../controllers/question.controllers.js';
const router = express.Router();

router.get('/:id', verifyJwt, questionController.getQuestions);

export default router;
