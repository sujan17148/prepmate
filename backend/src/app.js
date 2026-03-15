import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/authRoute.js';
import resumeRoutes from './routes/resumeRoute.js';
import interviewRoutes from './routes/interviewRoute.js';
import questionRoutes from './routes/questionRoute.js';
import answerRoutes from './routes/answerRoute.js';
import { errorHandler } from './utility/errorHandler.js';
import { config } from './config/config.js';
import { verifyJwt } from './middlewares/authMiddlewares.js';
import { startAbandonStaleInterviewsJob } from './services/interviewCronService.js';

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (Postman, curl, server-to-server)
      if (!origin) {
        return callback(null, true);
      }
      if (config.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
app.use(morgan('dev'));
app.use(cookieParser());

app.get('/health', (_, res) => {
  res.json({ status: 'ok' });
});

startAbandonStaleInterviewsJob();

//apis
app.use('/api/auth', authRoutes);
app.use('/api/resume', verifyJwt, resumeRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/answers', answerRoutes);

//global error handler
app.use(errorHandler);

export default app;
