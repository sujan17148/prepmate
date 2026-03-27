import { pingInterview } from '@/api/interview';
import type { VoiceStatus } from '@/hooks/useVoice';
import { useEffect, useRef } from 'react';

export const useInterviewGuard = ({
  interviewId,
  isActive,
  voiceStatus,
  onAbandon,
}: {
  interviewId: string;
  isActive: boolean;
  voiceStatus: VoiceStatus;
  onAbandon: () => void;
}) => {
  const failureCountRef = useRef(0);
  const onAbandonRef = useRef(onAbandon);

  useEffect(() => {
    onAbandonRef.current = onAbandon;
  });

  useEffect(() => {
    if (!isActive || !interviewId) return;

    const ping = async () => {
      try {
        await pingInterview(interviewId);
        failureCountRef.current = 0;
      } catch {
        failureCountRef.current += 1;
        if (failureCountRef.current >= 2) {
          onAbandonRef.current();
        }
      }
    };

    ping();
    const interval = setInterval(ping, 25 * 1000);
    return () => clearInterval(interval);
  }, [isActive, interviewId]);

  useEffect(() => {
    if (!isActive) return;
    const handler = () => onAbandonRef.current();
    window.addEventListener('offline', handler);
    return () => window.removeEventListener('offline', handler);
  }, [isActive]);

  useEffect(() => {
    if (voiceStatus !== 'error' || !isActive) return;
    onAbandonRef.current();
  }, [voiceStatus, isActive]);

  useEffect(() => {
    if (isActive) failureCountRef.current = 0;
  }, [isActive]);
};
