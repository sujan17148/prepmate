import type { NextFunction, Request, Response } from 'express';
import { abandonStaleInterviewsForUser } from '../repository/interview.repository.js';
import { asyncHandler } from '../utility/asyncHandler.js';

export const syncInterviewStatus = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id;
    await abandonStaleInterviewsForUser(userId);
    next();
  },
);
