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
  abort: () => void;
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
  const [initialVoiceError, setInitialVoiceError] = useState<string | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isListeningRef = useRef(false);
  const isIntentionalStopRef = useRef(false); //check if user intentionally stopped interview
  const isLockedRef = useRef(false); // locked while processing, prevents double saves
  const onTranscriptReadyRef = useRef(onTranscriptReady);

  useEffect(() => {
    onTranscriptReadyRef.current = onTranscriptReady;
  }, [onTranscriptReady]);

  useEffect(() => {
    const initSpeech = async () => {
      if (!window.isSecureContext) {
        setInitialVoiceError(
          'This page requires a secure connection (HTTPS) to use voice features.',
        );
        return;
      }

      if (!('speechSynthesis' in window)) {
        setInitialVoiceError('Your browser does not support voice features.');
        return;
      }
      synthRef.current = window.speechSynthesis;
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) {
        window.speechSynthesis.onvoiceschanged = () => {
          if (window.speechSynthesis.getVoices().length === 0) {
            setInitialVoiceError(
              'No voices found on your device. Please check your system audio settings.',
            );
          }
        };
      }
      const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Recognition) {
        setInitialVoiceError('Your browser does not support speech recognition.');
        return;
      }

      try {
        const recognition = new Recognition();
        recognition.continuous = true;
        recognition.lang = 'en-US';
        recognition.interimResults = true;

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
          switch (event.error) {
            case 'not-allowed':
            case 'service-not-allowed':
              setInitialVoiceError(
                'Microphone access was denied. Please allow microphone access in your browser settings and refresh the page.',
              );
              break;
            case 'network':
              setVoiceStatus('error'); //network error
              break;
            default:
              break;
          }
        };

        if (navigator.permissions?.query) {
          try {
            const result = await navigator.permissions.query({
              name: 'microphone' as PermissionName,
            });
            if (result.state === 'denied') {
              setInitialVoiceError(
                'Microphone access was denied. Please allow microphone access in your browser settings and refresh the page.',
              );
              return;
            }
            result.onchange = () => {
              if (result.state === 'denied')
                setInitialVoiceError(
                  'Microphone access was denied. Please allow microphone access in your browser settings and refresh the page.',
                );
            };
          } catch {
            console.warn('Permission query not supported');
          }
        }

        recognitionRef.current = recognition;
      } catch {
        setInitialVoiceError('Your browser does not support voice features.');
      }
    };
    initSpeech();
    return () => {
      recognitionRef.current?.abort();
      synthRef.current?.cancel();
    };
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
    if (isListeningRef.current) return;
    isIntentionalStopRef.current = false;

    recognition.onstart = () => {
      isListeningRef.current = true;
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
        isListeningRef.current = false;
        recognition.stop();
        setVoiceStatus('processing');
        onTranscriptReadyRef.current(fullTranscript); // fire once with final answer
      }, SILENCE_TIMER);
    };

    recognition.onend = () => {
      isListeningRef.current = false;
      clearSilenceTimer();
      setVoiceStatus((prev) => {
        if (prev === 'processing' || prev === 'error') return prev;
        return 'idle';
      });
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      clearSilenceTimer();
      if (isIntentionalStopRef.current) {
        isIntentionalStopRef.current = false;
        return;
      }
      setVoiceStatus('error');
      console.error('Speech recognition error:', event.error);
    };

    recognition.start();
  }, [clearSilenceTimer]);

  const speak = useCallback(
    (text: string) => {
      if (!synthRef.current) return;
      synthRef.current.cancel();
      isLockedRef.current = false; // unlock for next question
      clearSilenceTimer();
      const recognition = recognitionRef.current;
      if (recognition) {
        isIntentionalStopRef.current = true;
        isListeningRef.current = false;
        recognition.stop();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      let fired = false;

      utterance.onend = () => {
        if (fired) return;
        fired = true;
        setVoiceStatus((prev) => {
          if (prev === 'processing' || prev === 'error') return prev;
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
    if (!synthRef.current) return;
    synthRef.current.cancel();
    isLockedRef.current = false;
    const recognition = recognitionRef.current;
    if (recognition) {
      isIntentionalStopRef.current = true;
      isListeningRef.current = false;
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
    isListeningRef.current = false;
    recognitionRef.current?.stop();
    setVoiceStatus((prev) => (prev === 'error' ? prev : 'idle'));
  }, [clearSilenceTimer]);

  const stopSpeaking = useCallback(() => {
    isIntentionalStopRef.current = true;
    synthRef?.current?.cancel();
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
    initialVoiceError,
  };
};
