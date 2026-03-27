import jwt from 'jsonwebtoken';
import { ForbiddenError, UnauthorizedError } from '../utility/apiError.js';
import { getUserById } from '../repository/user.repository.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import { config } from '../config/config.js';

export const verifyJwt = asyncHandler(async (req, res, next) => {
  try {
    const token = req.cookies?.accessToken || req.header('Authorization')?.split(' ')[1];
    if (!token) throw new UnauthorizedError('Unauthorized requeest');

    const decodedToken = jwt.verify(token, config.accessTokenSecretKey);
    const user = await getUserById(decodedToken?.id);
    if (!user) throw new UnauthorizedError('Invalid or expired access token');
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') throw new UnauthorizedError('Access token expired');
    else throw new UnauthorizedError('Invalid access token');
  }
});

export const authorization =
  (authorizedRoles = []) =>
  (req, res, next) => {
    const userRole = req?.user && req.user?.role;
    if (!authorizedRoles.includes(userRole))
      return next(
        new ForbiddenError(`Access forbidden. Required roles: ${authorizedRoles.join(', ')}`),
      );
    next();
  };
