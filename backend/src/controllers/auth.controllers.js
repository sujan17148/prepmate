import { asyncHandler } from '../utility/asyncHandler.js';
import { BadRequestError, UnauthorizedError } from '../utility/apiError.js';
import * as authService from '../services/auth.service.js';

export const registerUser = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password } = req.body;
  if (!firstName || !lastName || !email || !password)
    throw new BadRequestError('All fields are required');

  if (password.length < 6) throw new BadRequestError('Password must be at least 6 characters long');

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
  if (!email || !password) throw new BadRequestError('All fields are required');

  const { accessToken, refreshToken } = await authService.login({
    email,
    password,
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // HTTPS only false in production
    sameSite: 'strict', // CSRF protection
    maxAge: 30 * 60 * 60 * 1000,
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
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
  return res.status(200).json({
    message: 'Logged out successfully',
  });
});

export const deleteUser = asyncHandler(async (req, res) => {});

export const uploadProfilePicture = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const oldAvatarPublicId = req.body.oldAvatarPublicId;
  const file = req.file;
  if (!userId) throw new UnauthorizedError('Unauthorized request');
  if (!file) throw new BadRequestError('No file uploaded');
  const uploaded = await authService.updateAvatar({
    userId,
    filePath: file.path,
    oldAvatarPublicId,
  });
  res.status(200).json({ message: 'Profile uploaded', data: uploaded });
});
