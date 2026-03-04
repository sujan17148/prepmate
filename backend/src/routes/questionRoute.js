import express from 'express';
import { verifyJwt } from '../middlewares/authMiddlewares.js';
import * as questionController from '../controllers/questionControllers.js';
const router = express.Router();

router.get('/:id', verifyJwt, questionController.getQuestions);

export default router;
