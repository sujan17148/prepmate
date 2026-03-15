import { pingInterview } from '@/api/interview';
import type { VoiceStatus } from '@/hooks/useVoice';
import { useEffect } from 'react';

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
  useEffect(() => {
    if (!isActive || !interviewId) return;
    const interval = setInterval(() => {
      pingInterview(interviewId).catch(onAbandon);
    }, 30000);
    return () => clearInterval(interval);
  }, [isActive, interviewId, onAbandon]);

  useEffect(() => {
    if (!isActive) return;
    window.addEventListener('offline', onAbandon);
    return () => window.removeEventListener('offline', onAbandon);
  }, [isActive, onAbandon]);

  useEffect(() => {
    if (voiceStatus !== 'error' || !isActive) return;
    onAbandon();
  }, [voiceStatus, isActive, onAbandon]);
};
