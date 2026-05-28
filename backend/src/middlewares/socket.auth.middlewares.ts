import type { ExtendedError, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';
import type { TokenPayload } from '../types/user.js';

export const verifySocketAuthentication = (
  socket: Socket,
  next: (err?: ExtendedError | undefined) => void,
) => {
  const token = socket.handshake.auth?.token;

  if (!token) return next(new Error('Unauthorized'));

  try {
    const decodedToken = jwt.verify(token, config.accessTokenSecretKey) as TokenPayload;

    socket.data.user = decodedToken;

    next();
  } catch (err) {
    next(new Error('Unauthorized'));
  }
};
