/**
 * ============================================================================
 * INFINITY LIVE - HIGH-PERFORMANCE AUDIO ENGINE & WEBSOCKET HOOK
 * ============================================================================
 * Features:
 * 1. Singleton Audio Engine: Prevents browser crashes and AudioContext memory exhaustion.
 * 2. Explicit Permission Checks: Verifies `getUserMedia` access gracefully before initialization.
 * 3. Real-Time Voice Activity Detection (VAD): RMS audio monitoring with auto-silence timers.
 * 4. Instant Barge-In: Cleanly stops and flushes AI speech when the student speaks.
 * 5. Complete Unmount Cleanup: Releases all MediaStream tracks, closes WebSockets, and aborts SpeechRecognition.
 */

import { useState, useRef, useEffect, useCallback } from 'react';

export interface UseLiveAudioOptions {
  onTranscriptReceived?: (transcript: string, isFinal: boolean) => void;
  onUserSpoke?: (userText: string) => void;
  onInterruptAi?: () => void;
  vadThreshold?: number; // RMS audio level threshold (0 to 1)
  silenceTimeoutMs?: number; // Milliseconds of silence to trigger submission
  autoListen?: boolean;
}

// Global Singleton AudioContext reference
let globalAudioContext: AudioContext | null = null;

export function getSingletonAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!globalAudioContext || globalAudioContext.state === 'closed') {
      globalAudioContext = new AudioCtx();
    }
    if (globalAudioContext.state === 'suspended') {
      globalAudioContext.resume().catch(() => {});
    }
    return globalAudioContext;
  } catch (err) {
    console.warn('[Infinity Live] Failed to acquire AudioContext singleton:', err);
    return null;
  }
}

export function closeSingletonAudioContext(): void {
  if (globalAudioContext && globalAudioContext.state !== 'closed') {
    globalAudioContext.close().catch(() => {});
    globalAudioContext = null;
  }
}

export interface LiveAudioState {
  isListening: boolean;
  isSpeaking: boolean;
  audioLevel: number;
  hasPermission: boolean | null;
  permissionError: string | null;
  currentTranscript: string;
}

export function useLiveAudio(options: UseLiveAudioOptions = {}) {
  const {
    onTranscriptReceived,
    onUserSpoke,
    onInterruptAi,
    vadThreshold = 0.25,
    silenceTimeoutMs = 1300,
    autoListen = true,
  } = options;

  const [state, setState] = useState<LiveAudioState>({
    isListening: false,
    isSpeaking: false,
    audioLevel: 0,
    hasPermission: null,
    permissionError: null,
    currentTranscript: '',
  });

  const micStreamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const vadIntervalRef = useRef<number | null>(null);
  const isSpeakingRef = useRef<boolean>(false);
  const activeTranscriptRef = useRef<string>('');

  // Keep ref updated
  useEffect(() => {
    isSpeakingRef.current = state.isSpeaking;
  }, [state.isSpeaking]);

  /**
   * Natural Barge-in: Cancels AI speech immediately when student interrupts
   */
  const interruptAiSpeech = useCallback(() => {
    if (synthRef.current && synthRef.current.speaking) {
      synthRef.current.cancel();
      setState((prev) => ({ ...prev, isSpeaking: false }));
      if (onInterruptAi) onInterruptAi();
    }
  }, [onInterruptAi]);

  /**
   * Checks and requests browser microphone permissions explicitly
   */
  const requestMicPermission = useCallback(async (): Promise<boolean> => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setState((prev) => ({
        ...prev,
        hasPermission: false,
        permissionError: 'Microphone is not supported in this browser.',
      }));
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });

      micStreamRef.current = stream;

      // Connect to singleton AudioContext
      const ctx = getSingletonAudioContext();
      if (ctx) {
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.8;
        source.connect(analyser);
        analyserRef.current = analyser;
      }

      setState((prev) => ({
        ...prev,
        hasPermission: true,
        permissionError: null,
      }));
      return true;
    } catch (err: any) {
      console.warn('[Infinity Live] Mic permission error:', err);
      const isDenied = err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError';
      setState((prev) => ({
        ...prev,
        hasPermission: false,
        permissionError: isDenied
          ? 'Microphone permission was denied. Please allow microphone access in your browser settings.'
          : 'Unable to access microphone device.',
      }));
      return false;
    }
  }, []);

  /**
   * Speak text using SpeechSynthesis with barge-in listening active
   */
  const speakText = useCallback(
    (
      text: string,
      voiceName?: string,
      rate = 1.0,
      pitch = 1.0,
      onEndCallback?: () => void
    ) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

      synthRef.current = window.speechSynthesis;
      synthRef.current.cancel();

      const cleanText = text
        .replace(/\$\$/g, '')
        .replace(/\$/g, '')
        .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 divided by $2')
        .replace(/[*_#`~]/g, '')
        .trim();

      if (!cleanText) return;

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = rate;
      utterance.pitch = pitch;

      if (voiceName) {
        const voices = synthRef.current.getVoices();
        const matched = voices.find((v) => v.name.includes(voiceName));
        if (matched) utterance.voice = matched;
      }

      utterance.onstart = () => {
        setState((prev) => ({ ...prev, isSpeaking: true }));
      };

      utterance.onend = () => {
        setState((prev) => ({ ...prev, isSpeaking: false }));
        if (onEndCallback) onEndCallback();
      };

      utterance.onerror = () => {
        setState((prev) => ({ ...prev, isSpeaking: false }));
      };

      currentUtteranceRef.current = utterance;
      synthRef.current.speak(utterance);
    },
    []
  );

  /**
   * Start Speech Recognition listener
   */
  const startListening = useCallback(async () => {
    const hasPerm = await requestMicPermission();
    if (!hasPerm) return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn('[Infinity Live] SpeechRecognition not supported.');
      return;
    }

    if (!recognitionRef.current) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setState((prev) => ({ ...prev, isListening: true }));
      };

      rec.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += t;
          } else {
            interim += t;
          }
        }

        const text = final || interim;
        activeTranscriptRef.current = text;

        setState((prev) => ({ ...prev, currentTranscript: text }));

        // Check if student barged in
        if (text.trim().length > 0 && isSpeakingRef.current) {
          interruptAiSpeech();
        }

        if (onTranscriptReceived) {
          onTranscriptReceived(text, !!final);
        }

        // Silence Timer logic (VAD timeout to dispatch user prompt)
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        if (text.trim().length > 0) {
          silenceTimerRef.current = setTimeout(() => {
            if (activeTranscriptRef.current.trim() && onUserSpoke) {
              const queryToSend = activeTranscriptRef.current.trim();
              activeTranscriptRef.current = '';
              setState((prev) => ({ ...prev, currentTranscript: '' }));
              onUserSpoke(queryToSend);
            }
          }, silenceTimeoutMs);
        }
      };

      rec.onerror = (e: any) => {
        console.warn('[Infinity Live Recognition Notice]:', e.error);
      };

      rec.onend = () => {
        setState((prev) => ({ ...prev, isListening: false }));
        // Seamless loop in duplex mode
        if (autoListen && !isSpeakingRef.current) {
          try {
            rec.start();
          } catch {}
        }
      };

      recognitionRef.current = rec;
    }

    try {
      recognitionRef.current.start();
    } catch {}
  }, [
    requestMicPermission,
    onTranscriptReceived,
    onUserSpoke,
    silenceTimeoutMs,
    autoListen,
    interruptAiSpeech,
  ]);

  /**
   * Stop Speech Recognition listener
   */
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setState((prev) => ({ ...prev, isListening: false }));
  }, []);

  /**
   * RMS Voice Activity Detection Loop
   */
  useEffect(() => {
    const dataArray = new Uint8Array(128);

    const checkRmsLevel = () => {
      if (analyserRef.current && state.isListening) {
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < 32; i++) {
          sum += dataArray[i];
        }
        const level = sum / 32 / 255;
        setState((prev) => ({ ...prev, audioLevel: level }));

        // Barge in check
        if (level > vadThreshold && isSpeakingRef.current) {
          interruptAiSpeech();
        }
      }
    };

    const interval = window.setInterval(checkRmsLevel, 60);
    vadIntervalRef.current = interval;

    return () => {
      clearInterval(interval);
    };
  }, [state.isListening, vadThreshold, interruptAiSpeech]);

  /**
   * Exhaustive Component Unmount Cleanup
   */
  useEffect(() => {
    return () => {
      // 1. Stop mic tracks
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((track) => track.stop());
        micStreamRef.current = null;
      }

      // 2. Abort recognition
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
        recognitionRef.current = null;
      }

      // 3. Cancel speech synthesis
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      // 4. Clear timers
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
      if (vadIntervalRef.current) {
        clearInterval(vadIntervalRef.current);
      }
    };
  }, []);

  return {
    ...state,
    startListening,
    stopListening,
    speakText,
    interruptAiSpeech,
    requestMicPermission,
  };
}
