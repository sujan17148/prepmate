import type { Request, Response, NextFunction } from 'express';
import { asyncHandler } from '../utility/asyncHandler.js';
import { BadRequestError, UnauthorizedError } from '../utility/apiError.js';
import { config } from '../config/config.js';
import { sendApiResponse } from '../utility/apiResponse.js';
import * as authService from '../services/auth.service.js';
import * as authRepository from '../repository/user.repository.js';
import type { TypedRequest } from '../types/express.js';
import type {
  CreateUserPayload,
  UpdatePasswordPayload,
  UpdateProfilePayload,
} from '../types/user.js';
import type { UploadUserProfilePayload, UserLoginPayload } from '../zodSchema/user.schema.js';

const REFRESH_COOKIE_MS = 30 * 24 * 60 * 60 * 1000;

export const registerUser = asyncHandler(
  async (req: TypedRequest<CreateUserPayload>, res: Response): Promise<void> => {
    const { firstName, lastName, email, password } = req.body;
    const newUser = await authService.registerUser({
      email,
      firstName,
      lastName,
      password,
    });
    return sendApiResponse({
      res,
      statusCode: 201,
      message: 'User created successfully',
      data: newUser,
    });
  },
);

export const login = asyncHandler(
  async (req: TypedRequest<UserLoginPayload>, res: Response): Promise<void> => {
    const { email, password } = req.body;
    const { accessToken, refreshToken } = await authService.login({
      email,
      password,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: config.isProduction, // HTTPS only false in production
      sameSite: config.isProduction ? 'lax' : 'strict', // CSRF protection
      maxAge: REFRESH_COOKIE_MS,
    });

    return sendApiResponse({
      res,
      statusCode: 200,
      message: 'Login successful',
      data: { accessToken },
    });
  },
);

export const getCurrentUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.id;
  const user = await authRepository.getUserById(userId);
  return sendApiResponse({
    res,
    data: user,
    statusCode: 200,
    message: 'Current user fetched successfully',
  });
});

export const rotateToken = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) throw new UnauthorizedError('Unauthorized request');
  const accessToken: string = await authService.rotateToken(refreshToken);
  return sendApiResponse({
    res,
    statusCode: 200,
    message: 'New Token generated successfully',
    data: { accessToken },
  });
});

export const logout = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) throw new UnauthorizedError('Unauthorized request');
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: config.isProduction, //HTTPS only in production
    sameSite: config.isProduction ? 'none' : 'strict', //CSRF protection
  });
  return sendApiResponse({
    res,
    statusCode: 200,
    message: 'Logged out successfully',
    data: null,
  });
});

export const updatePassword = asyncHandler(
  async (req: TypedRequest<UpdatePasswordPayload>, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const { oldPassword, newPassword, email } = req.body;
    const updatedUser = await authService.updatePassword(userId, {
      email,
      oldPassword,
      newPassword,
    });
    return sendApiResponse({
      res,
      statusCode: 200,
      message: 'Password updated successfully',
      data: updatedUser,
    });
  },
);

export const updateProfile = asyncHandler(
  async (req: TypedRequest<UpdateProfilePayload>, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const { firstName, lastName } = req.body;
    const updatedUser = await authService.updateProfile(userId, {
      firstName,
      lastName,
    });
    return sendApiResponse({
      res,
      statusCode: 200,
      message: 'Profile updated successfully',
      data: updatedUser,
    });
  },
);

export const deleteUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {});

export const uploadProfilePicture = asyncHandler(
  async (req: TypedRequest<UploadUserProfilePayload>, res: Response): Promise<void> => {
    const userId = req.user!.id;
    const oldAvatarPublicId = req.body.oldAvatarPublicId;
    const file = req!.file;
    if (!file) throw new BadRequestError('No file uploaded');

    const payload = { filePath: file.path, ...(oldAvatarPublicId && { oldAvatarPublicId }) };

    const uploaded = await authService.updateAvatar(userId, payload);
    return sendApiResponse({
      res,
      statusCode: 200,
      message: 'Profile uploaded',
      data: uploaded,
    });
  },
);
