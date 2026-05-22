import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import {
  createUser,
  getUserByEmail,
  getUserById,
  updateUser,
} from '../repository/user.repository.js';
import {
  generateAccessToken,
  generateRefreshToken,
  type TokenPayload,
} from '../utility/generateTokens.js';
import {
  ApiError,
  BadRequestError,
  NotFoundError,
  UnauthorizedError,
} from '../utility/apiError.js';
import { config } from '../config/config.js';
import { deleteFromCloudinary, uploadToCloudinary } from '../cloudinary/cloudinary.js';
import { cleanupLocalFile } from '../utility/fileCleanup.js';
import type {
  CreateUserPayload,
  LoginUserPayload,
  UpdatePasswordPayload,
  UpdateProfilePayload,
  UpdateUserAvatarPayload,
} from '../types/user.js';

const SALTROUNDS = 10;

export const registerUser = async ({ firstName, lastName, email, password }: CreateUserPayload) => {
  const existingUser = await getUserByEmail(email);
  if (existingUser) throw new BadRequestError('Email already exists');
  const passwordHash = await bcrypt.hash(password, SALTROUNDS);
  return await createUser({ firstName, lastName, email, password: passwordHash });
};

export const login = async ({ email, password }: LoginUserPayload) => {
  const user = await getUserByEmail(email);
  if (!user) throw new NotFoundError('User does not exists');
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new UnauthorizedError('Invalid email or password');
  const { id, role } = user;
  const accessToken = generateAccessToken({ id, role });
  const refreshToken = generateRefreshToken({ id, role });
  return { accessToken, refreshToken };
};

export const rotateToken = async (token: string) => {
  const decodedToken = jwt.verify(token, config.refreshTokenSecretKey) as TokenPayload;
  const user = await getUserById(decodedToken?.id);
  if (!user) throw new UnauthorizedError('Invalid or expired refresh token');
  return generateAccessToken({
    id: user.id,
    role: user.role,
  });
};

export const updateProfile = async (
  userId: string,
  { firstName, lastName }: UpdateProfilePayload,
) => {
  return await updateUser(userId, { firstName, lastName });
};

export const updatePassword = async (
  userId: string,
  { email, oldPassword, newPassword }: UpdatePasswordPayload,
) => {
  const user = await getUserByEmail(email);
  if (!user) throw new NotFoundError('User does not exists');
  const isMatch = await bcrypt.compare(oldPassword, user.password);
  if (!isMatch) throw new UnauthorizedError('Invalid old password');
  const passwordHash = await bcrypt.hash(newPassword, SALTROUNDS);
  return await updateUser(userId, { password: passwordHash });
};

export const updateAvatar = async (
  userId: string,
  { filePath, oldAvatarPublicId }: UpdateUserAvatarPayload,
) => {
  let updatedUser;
  try {
    const uploaded = await uploadToCloudinary({ filePath, folder: 'prepmate/profile' });
    if (!uploaded) throw new ApiError('Avatar upload failed');
    updatedUser = await updateUser(userId, {
      avatarUrl: uploaded.url,
      avatarPublicId: uploaded.publicId,
    });
    if (oldAvatarPublicId) {
      await deleteFromCloudinary(oldAvatarPublicId);
    }
  } finally {
    await cleanupLocalFile(filePath);
  }

  return updatedUser;
};
