import { asyncHandler } from '../utility/asyncHandler.js';
import { BadRequestError } from '../utility/apiError.js';
import * as authService from '../services/authService.js';

export const registerUser = asyncHandler(async (req, res) => {
  const { fname, lname, email, password } = req.body;

  if (!fname  || !lname || !email || !password) throw new BadRequestError('All fields are required');

  if (password.length < 6) throw new BadRequestError('Password must be at least 6 characters long');

  const newUser = await authService.registerUser({
    email,
    fname,
    lname,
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

export const rotateToken = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) throw new UnauthorizedError('Unauthorized request');
  const accessToken = await authService.rotateToken(refreshToken);
  return res.status(200).json({
    message: 'New Token generated successfully',
    accessToken,
  });
});
