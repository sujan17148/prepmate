import type { UseAudioOptions } from '@/hooks/useInterviewSocket';
import { useCallback, useRef } from 'react';

const SILENCE_THRESHOLD = 45;
const SILENCE_DURATION = 3000;
const MIN_SPEECH_SIZE = 100000;
const VAD_INTERVAL = 100;

const getRMS = (analyser: AnalyserNode): number => {
  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(data);
  return Math.sqrt(data.reduce((sum, v) => sum + v * v, 0) / data.length);
};

export const useAudioRecorder = ({ setError, setStatus }: UseAudioOptions) => {
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const vadIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const silenceStartRef = useRef<number | null>(null);

  const isStoppingRef = useRef(false);

  // ── stream ───────────────────────────────────────────────────────

  const initStream = useCallback(async (): Promise<boolean> => {
    if (streamRef.current) return true;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      return true;
    } catch {
      setError('Microphone access denied. Please allow microphone access and refresh.');
      setStatus('idle');
      return false;
    }
  }, [setError, setStatus]);

  // ── VAD ──────────────────────────────────────────────────────────

  const stopVAD = useCallback(() => {
    if (vadIntervalRef.current) {
      clearInterval(vadIntervalRef.current);
      vadIntervalRef.current = null;
    }
    silenceStartRef.current = null;
  }, []);

  const startVAD = useCallback(
    (onSilence: () => void) => {
      const analyser = analyserRef.current;
      if (!analyser) return;

      silenceStartRef.current = null;

      vadIntervalRef.current = setInterval(() => {
        const rms = getRMS(analyser);
        console.log('rms', rms);

        if (rms < SILENCE_THRESHOLD) {
          if (!silenceStartRef.current) {
            silenceStartRef.current = Date.now();
          } else if (Date.now() - silenceStartRef.current >= SILENCE_DURATION) {
            stopVAD();
            onSilence();
          }
        } else {
          silenceStartRef.current = null;
        }
      }, VAD_INTERVAL);
    },
    [stopVAD],
  );

  // ── record ────────────────────────────────────────────────────────

  const startRecording = useCallback(
    async (onReady: (blob: Blob) => void, onBelowThreshold?: () => void) => {
      const ready = await initStream();
      if (!ready) return;

      chunksRef.current = [];
      isStoppingRef.current = false;

      const recorder = new MediaRecorder(streamRef.current!);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        if (isStoppingRef.current) return;
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (blob.size < MIN_SPEECH_SIZE) {
          setError('We could not detect your answer. Please try again.');
          setStatus('idle');
          onBelowThreshold?.(); // signal to useInterviewSocket to leave
          return;
        }
        setStatus('processing');
        onReady(blob);
      };

      recorder.start();
      setStatus('listening');

      startVAD(() => {
        recorder.stop();
      });
    },
    [initStream, startVAD, setStatus, setError],
  );

  const stopRecording = useCallback(() => {
    isStoppingRef.current = true;
    stopVAD();
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    audioContextRef.current?.close();
    audioContextRef.current = null;
    analyserRef.current = null;
    setStatus('idle');
  }, [stopVAD, setStatus]);

  const cleanup = useCallback(() => {
    stopVAD();
    mediaRecorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioContextRef.current?.close();
  }, [stopVAD]);

  return {
    startRecording,
    stopRecording,
    cleanup,
  };
};
