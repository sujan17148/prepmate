import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/authRoute.js';
import { errorHandler } from './utility/errorHandler.js';

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
app.use(morgan('dev'));
app.use(cookieParser());


app.get('/health', (_, res) => {
  res.json({ status: 'ok' });
});

//apis
app.use('/api/auth', authRoutes);

//global error handler
app.use(errorHandler);

export default app;
