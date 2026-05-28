import { Socket } from 'socket.io';
import {
  emitSocketError,
  emitSocketResponse,
  INTERVIEW_EVENTS,
  type CompleteInterviewPayload,
  type ReplyPayload,
  type ReplyResponse,
} from './types.js';
import { getBuffer, getText } from '../utility/groqVoice.js';
import { saveAnswer } from '../repository/answer.repository.js';
import {
  endInterview,
  resumeInterview,
  retakeInterview,
  startInterview,
} from '../services/interview.service.js';
import { listInterviewQuestions } from '../services/question.service.js';
import {
  abandonInterview,
  checkInterviewAccess,
  incrementAnswerCount,
} from '../repository/interview.repository.js';

const MIN_BLOB_SIZE = 100000; // bytes — anything under 100kb is basically silence

const verifyAccess = async (socket: Socket, interviewId: string): Promise<boolean> => {
  const userId = socket.data.user.id;
  const isAllowed = await checkInterviewAccess(interviewId, userId);

  if (!isAllowed) {
    emitSocketError(socket, INTERVIEW_EVENTS.ERROR, 'Not allowed to join interview');
    return false;
  }

  return true;
};

const safeEmitError = async (socket: Socket, interviewId: string, message: string) => {
  try {
    if (interviewId) await abandonInterview(interviewId);
  } catch (err) {
    console.error('Failed to abandon interview:', err);
  }
  emitSocketError(socket, INTERVIEW_EVENTS.ERROR, message);
};

const startInterviewSession = async (socket: Socket, interviewId: string) => {
  try {
    const questions = await listInterviewQuestions(interviewId);
    if (!questions.length) throw new Error('No questions found for this interview');

    await socket.join(interviewId);

    socket.data.questions = questions;
    socket.data.answerCount = socket.data.interview.answerCount ?? 0;
    socket.data.currentQuestionIndex = socket.data.answerCount;

    const nextQuestion = questions[socket.data.currentQuestionIndex];
    if (!nextQuestion) throw new Error('No question found at current index');

    const audioBuffer = await getBuffer(nextQuestion.questionText);

    emitSocketResponse<ReplyPayload>(socket, INTERVIEW_EVENTS.SPEAK, {
      interviewId,
      questionId: nextQuestion.id,
      questionOrder: socket.data.currentQuestionIndex + 1,
      answerCount: socket.data.answerCount,
      blob: audioBuffer,
    });
  } catch {
    safeEmitError(socket, interviewId, 'An unexpected error occured ');
  }
};

const handleJoinInterview = (socket: Socket) => {
  return async (interviewId: string) => {
    console.log('handle start running ');
    try {
      if (!(await verifyAccess(socket, interviewId))) return;
      socket.data.interview = await startInterview(interviewId);
      await startInterviewSession(socket, interviewId);
    } catch (err) {
      if (err instanceof Error) {
        const message = err.message ?? 'Failed to start interview';
        safeEmitError(socket, INTERVIEW_EVENTS.ERROR, message);
      }
    }
  };
};

const handleResumeInterview = (socket: Socket) => {
  return async (interviewId: string) => {
    console.log('handle resume running ');
    try {
      if (!(await verifyAccess(socket, interviewId))) return;
      socket.data.interview = await resumeInterview(interviewId);
      await startInterviewSession(socket, interviewId);
    } catch (err) {
      if (err instanceof Error) {
        const message = err.message ?? 'Failed to resume interview';
        safeEmitError(socket, INTERVIEW_EVENTS.ERROR, message);
      }
    }
  };
};

const handleRetakeInterview = (socket: Socket) => {
  return async (interviewId: string) => {
    console.log('handle retake running ');
    try {
      if (!(await verifyAccess(socket, interviewId))) return;
      socket.data.interview = await retakeInterview(interviewId);
      await startInterviewSession(socket, interviewId);
    } catch (err) {
      if (err instanceof Error) {
        const message = err.message ?? 'Failed to restart interview';
        safeEmitError(socket, INTERVIEW_EVENTS.ERROR, message);
      }
    }
  };
};

const handleCompleteInterview = async (socket: Socket, interviewId: string) => {
  console.log('complete interveiw running');
  try {
    await endInterview(interviewId);

    const audioBuffer = await getBuffer(
      'Thank you for completing the interview. We will review your responses and get back to you shortly.',
    );

    emitSocketResponse<CompleteInterviewPayload>(socket, INTERVIEW_EVENTS.COMPLETE, {
      interviewId,
      blob: audioBuffer,
    });
  } catch (err) {
    console.error('Complete interview error:', err);
  }
};

const handleReply = (socket: Socket) => {
  return async ({ interviewId, questionId, blob }: ReplyResponse) => {
    console.log('reply interveiw running');
    if (socket.data.isProcessing) return;
    socket.data.isProcessing = true;

    try {
      if (!socket.data.questions || !socket.data.interview) {
        await safeEmitError(
          socket,
          interviewId,
          'Interview session not initialized. Please rejoin.',
        );
        return;
      }

      console.log('blob size:', blob.length);

      if (blob.length < MIN_BLOB_SIZE) {
        await safeEmitError(
          socket,
          interviewId,
          'We could not detect your answer. Please try again.',
        );
        return;
      }

      const arrayBuffer = blob.buffer.slice(
        blob.byteOffset,
        blob.byteOffset + blob.byteLength,
      ) as ArrayBuffer;
      const file = new File([arrayBuffer], 'audio.webm', { type: 'audio/webm' });

      const answerText = await getText(file);
      if (!answerText?.trim()) {
        await safeEmitError(
          socket,
          interviewId,
          'We could not detect your answer. Please try again.',
        );
        return;
      }

      await Promise.all([
        incrementAnswerCount(interviewId),
        saveAnswer({ interviewId, questionId, answerText }),
      ]);

      socket.data.currentQuestionIndex += 1;
      socket.data.answerCount += 1;

      const { answerCount, questionCount } = socket.data.interview;

      if (answerCount === questionCount) {
        await handleCompleteInterview(socket, interviewId);
        return;
      }

      const nextQuestion = socket.data.questions[socket.data.currentQuestionIndex];
      if (!nextQuestion) {
        await handleCompleteInterview(socket, interviewId);
        return;
      }

      const audioBuffer = await getBuffer(nextQuestion.questionText);

      if (!audioBuffer) {
        await safeEmitError(socket, interviewId, 'An unexpected error occured');
        return;
      }

      emitSocketResponse<ReplyPayload>(socket, INTERVIEW_EVENTS.SPEAK, {
        interviewId,
        questionId: nextQuestion.id,
        questionOrder: socket.data.currentQuestionIndex + 1,
        answerCount: socket.data.answerCount,
        blob: audioBuffer,
      });
    } catch (err) {
      console.error('Reply error:', err);
      await safeEmitError(socket, interviewId, 'Something went wrong. Please try again.');
    } finally {
      socket.data.isProcessing = false;
    }
  };
};

const handleLeaveInterview = (socket: Socket) => {
  return async (interviewId: string) => {
    console.log('Leave interveiw running');
    try {
      await abandonInterview(interviewId);
    } catch (err) {
      console.error('Leave error:', err);
    } finally {
      await socket.leave(interviewId);
    }
  };
};

const handleDisconnect = (socket: Socket) => {
  return async () => {
    console.log('Socket Disconnected');
    const interview = socket.data.interview;
    if (!interview) return;
    try {
      await abandonInterview(interview.id);
    } catch (err) {
      console.error('Disconnect error:', err);
    }
  };
};

export const registerInterviewSocket = (socket: Socket) => {
  socket.on(INTERVIEW_EVENTS.JOIN, handleJoinInterview(socket));
  socket.on(INTERVIEW_EVENTS.RESUME, handleResumeInterview(socket));
  socket.on(INTERVIEW_EVENTS.RETAKE, handleRetakeInterview(socket));
  socket.on(INTERVIEW_EVENTS.REPLY, handleReply(socket));
  socket.on(INTERVIEW_EVENTS.LEAVE, handleLeaveInterview(socket));
  socket.on('disconnect', handleDisconnect(socket));
};
