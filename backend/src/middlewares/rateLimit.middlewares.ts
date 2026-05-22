import type { Request } from 'express';
import { config } from '../config/config.js';
import rateLimit from 'express-rate-limit';

export const interviewLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 1,

  skip: (req: Request) => {
    return config.demoAccounts.includes(req.user!.id);
  },

  message: {
    status: 'error',
    message:
      'Daily interview scheduling limit reached. You can still resume or retake your previous interviews.',
  },
});

export const remsumeLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 1,

  skip: (req: Request) => {
    return config.demoAccounts.includes(req.user!.id);
  },

  message: {
    status: 'error',
    message:
      'Daily skill gap analysis limit reached. You can still view your previous analysis reports.',
  },
});
