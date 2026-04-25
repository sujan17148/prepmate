import { asyncHandler } from '../utility/asyncHandler.js';
import { BadRequestError, UnauthorizedError } from '../utility/apiError.js';
import * as authService from '../services/auth.service.js';
import { config } from '../config/config.js';

const REFRESH_COOKIE_MS = 30 * 24 * 60 * 60 * 1000;

export const registerUser = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password } = req.body;
  const newUser = await authService.registerUser({
    email,
    firstName,
    lastName,
    password,
  });
  return res.status(201).json({ message: 'user created successfully', data: newUser });
});

export const login = asyncHandler(async (req, res) => {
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

  res.status(200).json({
    message: 'Login successful',
    accessToken,
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json({
    message: 'Current user fetched successfully',
    data: req.user,
  });
});

export const rotateToken = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) throw new UnauthorizedError('Unauthorized request');
  const accessToken = await authService.rotateToken(refreshToken);
  return res.status(200).json({
    message: 'New Token generated successfully',
    accessToken,
  });
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) throw new UnauthorizedError('Unauthorized request');
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: config.isProduction, //HTTPS only in production
    sameSite: config.isProduction ? 'none' : 'strict', //CSRF protection
  });
  return res.status(200).json({
    message: 'Logged out successfully',
  });
});

export const updatePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword, email } = req.body;
  const updatedUser = await authService.updatePassword({
    email,
    oldPassword,
    newPassword,
  });
  return res.status(200).json({
    message: 'Password updated successfully',
    data: updatedUser,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { firstName, lastName } = req.body;
  const updatedUser = await authService.updateProfile({
    userId,
    firstName,
    lastName,
  });
  return res.status(200).json({
    message: 'Profile updated successfully',
    data: updatedUser,
  });
});

export const deleteUser = asyncHandler(async (req, res) => {});

export const uploadProfilePicture = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const oldAvatarPublicId = req.body.oldAvatarPublicId;
  const file = req.file;
  if (!file) throw new BadRequestError('No file uploaded');
  const uploaded = await authService.updateAvatar({
    userId,
    filePath: file.path,
    oldAvatarPublicId,
  });
  res.status(200).json({ message: 'Profile uploaded', data: uploaded });
});
