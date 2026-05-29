import type { UseAudioOptions } from '@/hooks/useInterviewSocket';
import { useCallback, useRef } from 'react';

export const useAudioPlayer = ({ setError, setStatus }: UseAudioOptions) => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      audioContextRef.current = new AudioContext();
    }
    return audioContextRef.current;
  }, []);

  const play = useCallback(
    async (arrayBuffer: ArrayBuffer, onEnd?: () => void, onError?: () => void) => {
      try {
        const audioContext = getAudioContext();

        if (sourceRef.current) {
          sourceRef.current.onended = null;
          sourceRef.current.stop();
          sourceRef.current = null;
        }

        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        sourceRef.current = source;

        source.onended = () => {
          sourceRef.current = null;
          setStatus('idle');
          onEnd?.();
        };

        source.start();
        setStatus('speaking');
      } catch {
        setError('Failed to play audio. Please try again.');
        setStatus('idle');
        onError?.();
      }
    },
    [getAudioContext, setError, setStatus],
  );

  const playUrl = useCallback(
    async (audioUrl: string, onEnd?: () => void, onError?: () => void) => {
      try {
        if (!audioUrl) {
          onEnd?.();
          return;
        }
        const audio = new Audio(audioUrl);
        audio.onended = () => onEnd?.();
        audio.onerror = () => {
          console.error('Error playing url');
          onError?.();
        };
        await audio.play();
      } catch {
        console.error('Error playing url');
        onError?.();
      }
    },
    [],
  );

  const stop = useCallback(() => {
    if (sourceRef.current) {
      sourceRef.current.onended = null;
      sourceRef.current.stop();
      sourceRef.current = null;
    }
    setStatus('idle');
  }, [setStatus]);

  const cleanup = useCallback(() => {
    if (sourceRef.current) {
      sourceRef.current.onended = null;
      sourceRef.current.stop();
      sourceRef.current = null;
    }
    audioContextRef.current?.close();
    audioContextRef.current = null;
  }, []);

  return { play, stop, cleanup, playUrl };
};
