import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudioPlayer } from './useAudioPlayer';
import { useAudioRecorder } from './useAudioRecorder';
import {
  endInterviewSocket,
  initSocket,
  offInterviewComplete,
  offInterviewError,
  offReceiveAudio,
  onInterviewComplete,
  onInterviewError,
  onReceiveAudio,
  sendAudioMessage,
} from '@/services/socketClient';
import {
  INTERVIEW_EVENTS,
  type CompleteInterviewResponse,
  type InterviewAction,
  type ReceiveAudioResponse,
} from '@/types/socket';
import { useNavigate } from 'react-router-dom';
import { queryClient } from '@/services/queryClient';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import type { Interview } from '@/api/interview';

export interface UseAudioOptions {
  setStatus: React.Dispatch<React.SetStateAction<InterviewVoiceStatus>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
}

export type InterviewVoiceStatus =
  | 'idle'
  | 'connecting'
  | 'speaking'
  | 'listening'
  | 'processing'
  | 'ending';

interface UseInterviewSocketOptions {
  interviewId: string;
}

export const useInterviewSocket = ({ interviewId }: UseInterviewSocketOptions) => {
  const navigate = useNavigate();
  const isEndedRef = useRef(false);
  const [status, setStatus] = useState<InterviewVoiceStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const updateInterviewCache = useCallback(
    (data: Partial<Interview>) => {
      queryClient.setQueryData(
        APP_QUERY_KEYS.interview.interviewDetails({ interviewId }),
        (old: Interview | undefined) => (old ? { ...old, ...data } : old),
      );
    },
    [interviewId],
  );

  const {
    play,
    stop: stopPlayer,
    cleanup: cleanupPlayer,
  } = useAudioPlayer({ setError, setStatus });
  const {
    startRecording,
    stopRecording,
    cleanup: cleanupRecorder,
  } = useAudioRecorder({ setError, setStatus });

  const interviewIdRef = useRef(interviewId);
  useEffect(() => {
    interviewIdRef.current = interviewId;
  }, [interviewId]);

  // ── end ────────────────────────────────────────────────────────────

  const end = useCallback(() => {
    isEndedRef.current = true;
    stopPlayer();
    stopRecording();
    offReceiveAudio();
    setStatus('ending');
    endInterviewSocket(interviewIdRef.current);
    updateInterviewCache({ status: 'abandoned' });
  }, [stopPlayer, stopRecording, updateInterviewCache]);

  // ── handlers ──────────────────────────────────────────────────────

  const handleAudioReceived = useCallback(
    ({ blob, questionId, answerCount }: ReceiveAudioResponse) => {
      updateInterviewCache({ answerCount });
      setStatus('speaking');
      play(
        blob,
        () => {
          if (isEndedRef.current) return;
          setStatus('listening');
          startRecording(
            (recordedBlob) => {
              setStatus('processing');
              sendAudioMessage({
                interviewId: interviewIdRef.current,
                questionId,
                blob: recordedBlob,
              });
            },
            () => end(),
          );
        },
        () => end(), // play error → end
      );
    },
    [play, startRecording, end, updateInterviewCache],
  );

  // on complete event received
  const handleInterviewComplete = useCallback(
    ({ blob }: CompleteInterviewResponse) => {
      updateInterviewCache({ status: 'completed' });
      setStatus('speaking');
      play(
        blob,
        () => {
          navigate(`/interview/${interviewIdRef.current}/feedback`);
        },
        () => navigate(`/interview/${interviewIdRef.current}/feedback`), // play error → still navigate, interview is already completed
      );
    },
    [play, navigate, updateInterviewCache],
  );

  const handleError = useCallback(
    ({ message }: { message: string }) => {
      setError(message ?? 'Something went wrong');
      setStatus('idle');
      stopRecording();
      stopPlayer();
      updateInterviewCache({ status: 'abandoned' });
    },
    [stopRecording, stopPlayer, updateInterviewCache],
  );

  // ── socket listeners ───────────────────────────────────────────────

  useEffect(() => {
    onInterviewComplete(handleInterviewComplete);
    onInterviewError(handleError);

    return () => {
      offInterviewComplete();
      offInterviewError();
    };
  }, [handleInterviewComplete, handleError]);

  // ── connect ────────────────────────────────────────────────────────

  const connect = useCallback(
    async (action: InterviewAction) => {
      isEndedRef.current = false;
      try {
        setStatus('connecting');
        await initSocket({ action, interviewId: interviewIdRef.current });
        onReceiveAudio(handleAudioReceived);
        onInterviewComplete(handleInterviewComplete);
        onInterviewError(handleError);

        if (action === INTERVIEW_EVENTS.JOIN || action === INTERVIEW_EVENTS.RESUME) {
          updateInterviewCache({ status: 'in_progress' });
        } else if (action === INTERVIEW_EVENTS.RETAKE) {
          updateInterviewCache({ status: 'in_progress', answerCount: 0 });
        }
      } catch {
        setError('Failed to connect. Please try again.');
        setStatus('idle');
      }
    },
    [handleAudioReceived, handleInterviewComplete, handleError, updateInterviewCache],
  );

  const start = useCallback(() => connect(INTERVIEW_EVENTS.JOIN), [connect]);
  const resume = useCallback(() => connect(INTERVIEW_EVENTS.RESUME), [connect]);
  const retake = useCallback(() => connect(INTERVIEW_EVENTS.RETAKE), [connect]);

  // ── cleanup on unmount ─────────────────────────────────────────────

  useEffect(() => {
    return () => {
      offReceiveAudio();
      offInterviewComplete();
      offInterviewError();
      cleanupPlayer();
      cleanupRecorder();
    };
  }, [cleanupPlayer, cleanupRecorder]);

  return { start, resume, retake, end, status, error, setError };
};
