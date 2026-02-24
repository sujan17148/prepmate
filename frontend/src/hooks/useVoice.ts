import { useDebounce } from '@/hooks/useDebounce';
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

export const useVoice = () => {
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const [rawTranscript, setRawTranscript] = useState<string | null>(null);
  const [debouncedTranscript] = useDebounce(rawTranscript);

  //for checking if user is ending interview or error by browser
  const isIntentionalStopRef = useRef(false);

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

  const startListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      console.error('Speech recognition not supported');
      return;
    }

    setRawTranscript(null);
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const fullTranscript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(' ');
      setRawTranscript(fullTranscript);
    };
    recognition.onstart = () => {
      setVoiceStatus('listening');
    };

    recognition.onend = () => {
      setVoiceStatus((prev) => {
        if (prev === 'processing' || prev === 'error') return prev;
        return 'idle';
      });
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (isIntentionalStopRef.current) {
        isIntentionalStopRef.current = false;
        return;
      }
      setVoiceStatus('error');
      console.error('Speech recognition error:', event.error);
    };

    recognition.start();
  }, []);

  const speak = useCallback(
    (text: string) => {
      synthRef.current.cancel();
      const recognition = recognitionRef.current;
      if (recognition) recognition.stop();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;

      utterance.onend = () => {
        setVoiceStatus((prev) => {
          if (prev === 'processing' || prev === 'error') return prev;
          return 'idle';
        });
        startListening();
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
    [startListening],
  );

  const speakOnly = useCallback((text: string) => {
    synthRef.current.cancel();
    const recognition = recognitionRef.current;
    if (recognition) recognition.stop();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;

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
  }, []);

  const stopListening = useCallback(() => {
    isIntentionalStopRef.current = true;
    recognitionRef.current?.stop();
    setVoiceStatus((prev) => (prev === 'error' ? prev : 'idle'));
  }, []);

  const stopSpeaking = useCallback(() => {
    isIntentionalStopRef.current = true;
    synthRef.current.cancel();
    setVoiceStatus((prev) => {
      if (prev === 'error') return prev;
      return 'idle';
    });
  }, []);


  return {
    speak,
    speakOnly,
    stopSpeaking,
    startListening,
    stopListening,
    voiceStatus,
    setVoiceStatus,
    rawTranscript,
    debouncedTranscript,
  };
};
