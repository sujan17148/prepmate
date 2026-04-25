import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import {
  createUser,
  getUserByEmail,
  getUserById,
  updateUserAvatar,
  updateUserPassword,
  updateUserProfile,
} from '../repository/user.repository.js';
import { generateAccessToken, generateRefreshToken } from '../utility/generateTokens.js';
import { BadRequestError, NotFoundError, UnauthorizedError } from '../utility/apiError.js';
import { config } from '../config/config.js';
import { deleteFromCloudinary, uploadToCloudinary } from '../cloudinary/cloudinary.js';
import { cleanupLocalFile } from '../utility/fileCleanup.js';

const SALTROUNDS = 10;

export const registerUser = async ({ firstName, lastName, email, password }) => {
  const existingUser = await getUserByEmail(email);
  if (existingUser) throw new BadRequestError('Email already exists');
  const passwordHash = await bcrypt.hash(password, SALTROUNDS);
  return await createUser({ firstName, lastName, email, password: passwordHash });
};

export const login = async ({ email, password }) => {
  const user = await getUserByEmail(email);
  if (!user) throw new NotFoundError('User does not exists');
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new UnauthorizedError('Invalid email or password');
  const { id, role } = user;
  const accessToken = generateAccessToken({ id, role });
  const refreshToken = generateRefreshToken({ id, role });
  return { accessToken, refreshToken };
};

export const rotateToken = async (token) => {
  const decodedToken = jwt.verify(token, config.refreshTokenSecretKey);
  const user = await getUserById(decodedToken?.id);
  if (!user) throw new UnauthorizedError('Invalid or expired refresh token');
  const accessToken = generateAccessToken({
    id: user.id,
    role: user.role,
  });
  return accessToken;
};

export const updateProfile = async ({ userId, firstName, lastName }) => {
  const updatedUser = await updateUserProfile({
    userId,
    firstName,
    lastName,
  });
  return updatedUser;
};

export const updatePassword = async ({ email, oldPassword, newPassword }) => {
  const user = await getUserByEmail(email);
  const isMatch = await bcrypt.compare(oldPassword, user.password);
  if (!isMatch) throw new UnauthorizedError('Invalid old password');
  const passwordHash = await bcrypt.hash(newPassword, SALTROUNDS);
  const updatedUser = await updateUserPassword(email, passwordHash);
  return updatedUser;
};

export const updateAvatar = async ({ userId, filePath, oldAvatarPublicId }) => {
  let updatedUser;
  try {
    const uploaded = await uploadToCloudinary(filePath, 'prepmate/profile');
    updatedUser = await updateUserAvatar({
      userId,
      avatarUrl: uploaded.url,
      publicId: uploaded.publicId,
    });
    if (oldAvatarPublicId) {
      await deleteFromCloudinary(oldAvatarPublicId);
    }
  } finally {
    await cleanupLocalFile(filePath);
  }

  return updatedUser;
};
