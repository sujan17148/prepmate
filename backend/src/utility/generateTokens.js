import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';


export const generateAccessToken = (payload) => {
  const { id, role } = payload;
  return jwt.sign({ id, role }, config.accessTokenSecretKey, {
    expiresIn: config.accessTokenExpiry,
  });
};

export const generateRefreshToken = (payload) => {
  const { id, role } = payload;
  return jwt.sign({ id, role }, config.refreshTokenSecretKey, {
    expiresIn: config.refreshTokenExpiry,
  });
};
