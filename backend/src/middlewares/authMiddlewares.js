import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../utility/apiError.js';
import { getUserById } from '../models/usersModel.js';
import { asyncHandler } from '../utility/asyncHandler.js';
export const verifyJwt = asyncHandler(async (req, res, next) => {
  try {
    const token = req.cookies?.accessToken || req.header('Authorization')?.split(' ')[1];
    if (!token) throw new UnauthorizedError('Unauthorized requeest');

    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET_KEY);
    const user = await getUserById(decodedToken?.user_id);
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
    if (!authorizedRoles.includes(userRole)) {
      return res.status(403).json({
        message: `Access forbidden. Required roles: ${authorizedRoles.join(', ')}`,
      });
    }
    next();
  };
