import { useCallback, useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  lang: string;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}
export type VoiceStatus = 'idle' | 'speaking' | 'listening' | 'processing' | 'error';
const SILENCE_TIMER = 2.5 * 1000;

export const useVoice = (onTranscriptReady: (transcript: string) => void) => {
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isIntentionalStopRef = useRef(false); //check if user intentionally stopped interview
  const isLockedRef = useRef(false); // locked while processing, prevents double saves
  const onTranscriptReadyRef = useRef(onTranscriptReady);

  useEffect(() => {
    onTranscriptReadyRef.current = onTranscriptReady;
  }, [onTranscriptReady]);

  useEffect(() => {
    const SpeechRecognitionConstructor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionConstructor) {
      console.error('Speech recognition not supported');
      return;
    }
    recognitionRef.current = new SpeechRecognitionConstructor();
    recognitionRef.current.continuous = true;
    recognitionRef.current.lang = 'en-US';
    recognitionRef.current.interimResults = false;
  }, []);

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const startListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      console.error('Speech recognition not supported');
      return;
    }

    if (isLockedRef.current) return; // stop user speaking if processing
    isIntentionalStopRef.current = false;

    recognition.onstart = () => {
      setVoiceStatus('listening');
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      if (isLockedRef.current) return; // ignore results while processing

      const fullTranscript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(' ');

      // reset silence timer on every new result
      clearSilenceTimer();
      silenceTimerRef.current = setTimeout(() => {
        if (isLockedRef.current) return;
        isLockedRef.current = true; // lock before firing
        isIntentionalStopRef.current = true;
        recognition.stop();
        setVoiceStatus('processing');
        onTranscriptReadyRef.current(fullTranscript); // fire once with final answer
      }, SILENCE_TIMER);
    };

    recognition.onend = () => {
      clearSilenceTimer();
      setVoiceStatus((prev) => {
        if (prev === 'processing' || prev === 'error') return prev;
        return 'idle';
      });
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === 'no-speech') return;
      if (isIntentionalStopRef.current) {
        isIntentionalStopRef.current = false;
        return;
      }
      clearSilenceTimer();
      setVoiceStatus('error');
      console.error('Speech recognition error:', event.error);
    };

    recognition.start();
  }, [clearSilenceTimer]);

  const speak = useCallback(
    (text: string) => {
      synthRef.current.cancel();
      isLockedRef.current = false; // unlock for next question
      clearSilenceTimer();
      const recognition = recognitionRef.current;
      if (recognition) {
        isIntentionalStopRef.current = true;
        recognition.stop();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;

      utterance.onend = () => {
        setVoiceStatus((prev) => {
          if (prev === 'processing' || prev === 'error') return prev; // dont touch
          return 'idle';
        });
        setTimeout(() => startListening(), 300);
      };

      //using isIntentionalstopref to see if user is intentionally closing or not
      //if user is closing close without error
      utterance.onerror = (event) => {
        if (isIntentionalStopRef.current) {
          isIntentionalStopRef.current = false;
          return;
        }
        setVoiceStatus('error');
        console.error('Speech synthesis error:', event);
      };

      synthRef.current.speak(utterance);
      setVoiceStatus('speaking');
    },
    [startListening, clearSilenceTimer],
  );

  const speakOnly = useCallback((text: string, onEnd?: () => void) => {
    synthRef.current.cancel();
    isLockedRef.current = false;
    const recognition = recognitionRef.current;
    if (recognition) {
      isIntentionalStopRef.current = true;
      recognition.stop();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.onend = () => {
      setVoiceStatus('idle');
      onEnd?.(); // fire callback when done speaking
    };
    utterance.onerror = (event) => console.error('Speech synthesis error:', event);
    synthRef.current.speak(utterance);
    setVoiceStatus('speaking');
  }, []);

  const stopListening = useCallback(() => {
    clearSilenceTimer();
    isIntentionalStopRef.current = true;
    isLockedRef.current = false;
    recognitionRef.current?.stop();
    setVoiceStatus((prev) => (prev === 'error' ? prev : 'idle'));
  }, [clearSilenceTimer]);

  const stopSpeaking = useCallback(() => {
    isIntentionalStopRef.current = true;
    synthRef.current.cancel();
    setVoiceStatus((prev) => (prev === 'error' ? prev : 'idle'));
  }, []);

  return {
    speak,
    speakOnly,
    stopSpeaking,
    startListening,
    stopListening,
    voiceStatus,
    setVoiceStatus,
  };
};
