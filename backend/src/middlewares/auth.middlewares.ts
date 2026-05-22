import jwt from 'jsonwebtoken';
import { ForbiddenError, UnauthorizedError } from '../utility/apiError.js';
import { getUserById } from '../repository/user.repository.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import { config } from '../config/config.js';
import type { NextFunction, Request, Response } from 'express';
import type { TokenPayload } from '../utility/generateTokens.js';
import type { Role } from '../generated/prisma/enums.js';

export const verifyJwt = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies?.accessToken || req.header('Authorization')?.split(' ')[1];
    if (!token) throw new UnauthorizedError('Unauthorized requeest');

    const decodedToken = jwt.verify(token, config.accessTokenSecretKey) as TokenPayload;
    const user = await getUserById(decodedToken.id);
    if (!user) throw new UnauthorizedError('Invalid or expired access token');
    req.user = user;
    next();
  } catch (err) {
    if (err instanceof Error && err.name === 'TokenExpiredError') {
      throw new UnauthorizedError('Access token expired');
    }
    throw new UnauthorizedError('Invalid access token');
  }
});

export const authorization =
  (authorizedRoles: Role[] = []) =>
  (req: Request, res: Response, next: NextFunction) => {
    const userRole = req?.user && req.user?.role;
    if (!userRole) return next(new ForbiddenError('Access forbidden'));
    if (!authorizedRoles.includes(userRole))
      return next(
        new ForbiddenError(`Access forbidden. Required roles: ${authorizedRoles.join(', ')}`),
      );
    next();
  };
