import type { Socket } from 'socket.io';

export const INTERVIEW_EVENTS = {
  // client → server
  JOIN: 'interview:join',
  RESUME: 'interview:resume',
  RETAKE: 'interview:retake',
  LEAVE: 'interview:leave',
  REPLY: 'interview:reply',

  // server → client
  SPEAK: 'interview:speak',
  ERROR: 'interview:error',
  COMPLETE: 'interview:complete',
} as const;

export type InterviewAction =
  | typeof INTERVIEW_EVENTS.JOIN
  | typeof INTERVIEW_EVENTS.RESUME
  | typeof INTERVIEW_EVENTS.RETAKE;

export interface ReplyResponse {
  interviewId: string;
  questionId: string;
  blob: Buffer;
}

export interface ReplyPayload {
  interviewId: string;
  questionId: string;
  questionOrder: number;
  answerCount: number;
  blob: Buffer;
}

export interface CompleteInterviewPayload {
  interviewId: string;
  audioUrl: string;
}

export const emitSocketError = (socket: Socket, event: string, message: string) => {
  socket.emit(event, { success: false, message });
};

export const emitSocketResponse = <T>(socket: Socket, event: string, data: T) => {
  socket.emit(event, data);
};
