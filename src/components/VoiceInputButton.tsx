import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, AlertCircle } from 'lucide-react';

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  className?: string;
  title?: string;
  placeholderPrefix?: string;
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
  onTranscript,
  className = '',
  title = 'Voice search / recording input',
}) => {
  const [isListening, setIsListening] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const onTranscriptRef = useRef(onTranscript);
  const streamRef = useRef<MediaStream | null>(null);
  const isListeningRef = useRef(false);

  // Keep callback ref updated without resetting listener
  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const stopListening = useCallback(() => {
    isListeningRef.current = false;
    setIsListening(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startListening = async () => {
    setHasError(false);
    setErrorMessage(null);

    // 1. Explicitly request / verify microphone permission in user click gesture
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
      }
    } catch (err: any) {
      console.warn('Microphone permission request:', err);
      setHasError(true);
      setErrorMessage('Microphone access blocked. Please allow microphone permissions in your browser bar.');
      return;
    }

    // 2. Initialize SpeechRecognition API
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition ||
      (window as any).mozSpeechRecognition ||
      (window as any).msSpeechRecognition;

    if (!SpeechRecognition) {
      setHasError(true);
      setErrorMessage('Speech Recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }

      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      // Try Indian English or US English
      try {
        rec.lang = navigator.language || 'en-US';
      } catch (e) {
        rec.lang = 'en-US';
      }

      rec.onstart = () => {
        isListeningRef.current = true;
        setIsListening(true);
        setHasError(false);
        setErrorMessage(null);
      };

      rec.onresult = (event: any) => {
        let fullTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          fullTranscript += event.results[i][0].transcript;
        }

        if (fullTranscript && onTranscriptRef.current) {
          onTranscriptRef.current(fullTranscript);
        }
      };

      rec.onerror = (event: any) => {
        console.warn('Speech recognition status:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setHasError(true);
          setErrorMessage('Microphone blocked. Please grant microphone access in browser settings.');
          stopListening();
        } else if (event.error === 'no-speech') {
          // Handled gracefully without hard error
        } else {
          // Other transient errors
        }
      };

      rec.onend = () => {
        // If still flagged as listening, gracefully restart unless stopped
        if (isListeningRef.current) {
          try {
            rec.start();
          } catch (e) {
            setIsListening(false);
            isListeningRef.current = false;
          }
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = rec;
      rec.start();
      isListeningRef.current = true;
      setIsListening(true);
    } catch (err: any) {
      console.warn('Failed to start speech recognition:', err);
      setHasError(true);
      setErrorMessage('Could not activate voice input. Please try again.');
      stopListening();
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={toggleListening}
        className={`w-8 h-8 rounded-full transition-all flex items-center justify-center shrink-0 cursor-pointer shadow-sm ${
          isListening
            ? 'bg-red-600 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.9)] ring-2 ring-red-400 scale-105'
            : hasError
            ? 'bg-amber-600/30 text-amber-300 hover:bg-amber-600/50'
            : 'bg-purple-900/60 hover:bg-purple-800 text-purple-200 hover:text-white border border-purple-700/40'
        } ${className}`}
        title={
          isListening
            ? 'Listening... Click to finish speaking'
            : errorMessage || title
        }
        aria-label="Voice Input"
      >
        {isListening ? (
          <span className="flex space-x-0.5 items-center justify-center">
            <span className="w-1 h-2.5 bg-white rounded-full animate-bounce [animation-delay:-0.3s]" />
            <span className="w-1 h-3.5 bg-white rounded-full animate-bounce [animation-delay:-0.15s]" />
            <span className="w-1 h-2 bg-white rounded-full animate-bounce" />
          </span>
        ) : hasError ? (
          <AlertCircle size={14} className="text-amber-400" />
        ) : (
          <Mic size={14} />
        )}
      </button>

      {/* Floating Error Tooltip if blocked */}
      {errorMessage && (
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50 w-64 p-2 bg-slate-900 text-amber-200 text-[11px] rounded-xl border border-amber-500/40 shadow-2xl backdrop-blur-md animate-in fade-in">
          <div className="flex items-start space-x-1.5">
            <AlertCircle size={14} className="text-amber-400 shrink-0 mt-0.5" />
            <span className="flex-1">{errorMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
};
