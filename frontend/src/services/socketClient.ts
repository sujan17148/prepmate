import { getCurrentAccessToken } from '@/api/auth';
import { config } from '@/lib/config';
import {
  INTERVIEW_EVENTS,
  type CompleteInterviewResponse,
  type ReceiveAudioResponse,
  type ReplyPayload,
  type SocketErrorResponse,
  type SocketInitPayload,
} from '@/types/socket';
import { io } from 'socket.io-client';

export const socket = io(config.baseUrl, {
  autoConnect: false,
  withCredentials: true,
});

export const insertTokenIntoSocket = () => {
  const token = getCurrentAccessToken();
  if (!token) return;
  socket.auth = { token };
};

export const initSocket = async (payload: SocketInitPayload) => {
  insertTokenIntoSocket();

  if (!socket.connected) {
    const connectPromise = new Promise<void>((resolve, reject) => {
      socket.once('connect', resolve);
      socket.once('connect_error', reject);
    });

    socket.connect();
    await connectPromise;
  }

  socket.emit(payload.action, payload.interviewId);
};

export const sendAudioMessage = (payload: ReplyPayload) => {
  socket.emit(INTERVIEW_EVENTS.REPLY, payload);
};

export const onReceiveAudio = (callback: (data: ReceiveAudioResponse) => void) => {
  socket.on(INTERVIEW_EVENTS.SPEAK, callback);
};

export const offReceiveAudio = () => {
  socket.off(INTERVIEW_EVENTS.SPEAK);
};

export const onInterviewError = (callback: (data: SocketErrorResponse) => void) => {
  socket.on(INTERVIEW_EVENTS.ERROR, callback);
};

export const offInterviewError = () => {
  socket.off(INTERVIEW_EVENTS.ERROR);
};

export const onInterviewComplete = (callback: (data: CompleteInterviewResponse) => void) => {
  socket.on(INTERVIEW_EVENTS.COMPLETE, callback);
};

export const offInterviewComplete = () => {
  socket.off(INTERVIEW_EVENTS.COMPLETE);
};

export const endInterviewSocket = (interviewId: string) => {
  socket.emit(INTERVIEW_EVENTS.LEAVE, interviewId);
  socket.disconnect();
};
