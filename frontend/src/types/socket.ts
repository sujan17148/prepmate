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

export interface SocketInitPayload {
  action: InterviewAction;
  interviewId: string;
}

export interface SocketErrorResponse {
  status: boolean;
  message: string;
}

export interface ReceiveAudioResponse {
  interviewId: string;
  questionId: string;
  answerCount: number;
  questionOrder: number;
  blob: ArrayBuffer;
}

export interface CompleteInterviewResponse {
  interviewId: string;
  blob: ArrayBuffer;
}

export interface ReplyPayload {
  interviewId: string;
  questionId: string;
  blob: Blob;
}
