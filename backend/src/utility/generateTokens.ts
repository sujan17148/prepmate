import jwt, { type SignOptions } from 'jsonwebtoken';
import { config } from '../config/config.js';
import type { Role } from '../generated/prisma/enums.js';

export interface TokenPayload {
  id: string;
  role: Role;
}

const accessOptions: SignOptions = {
  expiresIn: config.accessTokenExpiry as string & SignOptions['expiresIn'],
};

const refreshOptions: SignOptions = {
  expiresIn: config.refreshTokenExpiry as string & SignOptions['expiresIn'],
};

export const generateAccessToken = ({ id, role }: TokenPayload): string => {
  return jwt.sign({ id, role }, config.accessTokenSecretKey, accessOptions);
};

export const generateRefreshToken = ({ id, role }: TokenPayload): string => {
  return jwt.sign({ id, role }, config.refreshTokenSecretKey, refreshOptions);
};
