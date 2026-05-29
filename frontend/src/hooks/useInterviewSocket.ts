import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudioPlayer } from './useAudioPlayer';
import { useAudioRecorder } from './useAudioRecorder';
import {
  endInterviewSocket,
  initSocket,
  offAllInterviewListeners,
  onInterviewComplete,
  onInterviewError,
  onReceiveAudio,
  sendAudioMessage,
  socket,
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
    playUrl,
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


  const end = useCallback(() => {
    isEndedRef.current = true;
    stopPlayer();
    stopRecording();
    offAllInterviewListeners();
    setStatus('ending');
    endInterviewSocket(interviewIdRef.current);
    updateInterviewCache({ status: 'abandoned' });
  }, [stopPlayer, stopRecording, updateInterviewCache]);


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
        () => end(),
      );
    },
    [play, startRecording, end, updateInterviewCache],
  );

  const handleInterviewComplete = useCallback(
    ({ audioUrl }: CompleteInterviewResponse) => {
      stopPlayer();
      stopRecording();
      offAllInterviewListeners();
      updateInterviewCache({ status: 'completed' });
      setStatus('speaking');
      playUrl(
        audioUrl,
        () => navigate(`/interview/${interviewIdRef.current}/feedback`),
        () => navigate(`/interview/${interviewIdRef.current}/feedback`),
      );
    },
    [playUrl, stopPlayer, stopRecording, navigate, updateInterviewCache],
  );

  const handleError = useCallback(
    ({ message }: { message: string }) => {
      setError(message ?? 'Something went wrong');
      isEndedRef.current = true;
      stopPlayer();
      stopRecording();
      offAllInterviewListeners();
      setStatus('idle');
      updateInterviewCache({ status: 'abandoned' });
      socket.disconnect();
    },
    [stopPlayer, stopRecording, updateInterviewCache],
  );

  const registerListeners = useCallback(() => {
    onReceiveAudio(handleAudioReceived);
    onInterviewComplete(handleInterviewComplete);
    onInterviewError(handleError);
  }, [handleAudioReceived, handleInterviewComplete, handleError]);

  const connect = useCallback(
    async (action: InterviewAction) => {
      isEndedRef.current = false;
      try {
        setStatus('connecting');
        await initSocket({ action, interviewId: interviewIdRef.current });
        registerListeners();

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
    [registerListeners, updateInterviewCache],
  );

  const start = useCallback(() => connect(INTERVIEW_EVENTS.JOIN), [connect]);
  const resume = useCallback(() => connect(INTERVIEW_EVENTS.RESUME), [connect]);
  const retake = useCallback(() => connect(INTERVIEW_EVENTS.RETAKE), [connect]);


   useEffect(() => {
     return () => {
       offAllInterviewListeners();
       cleanupPlayer();
       cleanupRecorder();
       socket.disconnect();
     };
   }, [cleanupPlayer, cleanupRecorder]);

  return { start, resume, retake, end, status, error, setError };
};
