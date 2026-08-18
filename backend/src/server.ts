import dotenv from 'dotenv';
dotenv.config({ path: '.env' });

import http from 'http';
import { Server, Socket } from 'socket.io';

import app from './app.js';
import { registerInterviewSocket } from './sockets/interview.socket.js';
import { verifySocketAuthentication } from './middlewares/socket.auth.middlewares.js';

const PORT = Number(process.env.PORT) || 5000;

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  maxHttpBufferSize: 10 * 1024 * 1024,
  cors: {
    origin: true,
    credentials: true,
  },
});

io.use((socket, next) => verifySocketAuthentication(socket, next));

io.on('connection', (socket: Socket) => {
  console.log('connected:', socket.id);
  registerInterviewSocket(socket);
});

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
