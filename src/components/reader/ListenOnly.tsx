import React, { useEffect, useRef } from 'react';
import { Loader2, Pause, Play, SkipBack, SkipForward, Wand2, X } from 'lucide-react';
import type { PlayerState } from '../../lib/reader/speech';

interface Props {
  text: string;
  state: PlayerState;
  page: number;
  pageCount: number;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onHard: () => void;
  onClose: () => void;
}

/** A near-black screen with one large sentence and big buttons, so the eyes can rest while the voice reads. */
export const ListenOnly: React.FC<Props> = ({ text, state, page, pageCount, onToggle, onPrev, onNext, onHard, onClose }) => {
  const closeRef = useRef<HTMLButtonElement>(null);
  const busy = state === 'loading';
  const playing = state === 'playing' || busy;

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const big = 'grid place-items-center rounded-full text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#8da2ff]';

  return (
    <div role="dialog" aria-modal="true" aria-label="Listen-only mode" className="fixed inset-0 z-[70] flex flex-col bg-black text-[#7f89b0]">
      <div className="flex items-center justify-between px-5 py-4">
        <p className="text-sm">Page {page} of {pageCount}</p>
        <button ref={closeRef} type="button" onClick={onClose} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-[#c5cdf0] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff]">
          <X className="h-4 w-4" /> Close
        </button>
      </div>

      <div className="flex-1 grid place-items-center px-6 sm:px-14 overflow-y-auto" aria-live="off">
        <p className="max-w-[28ch] sm:max-w-[34ch] text-center text-2xl sm:text-4xl leading-[1.5] font-semibold text-[#aeb9e8]">{text}</p>
      </div>

      <div className="flex items-center justify-center gap-6 sm:gap-10 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4">
        <button type="button" onClick={onPrev} aria-label="Previous sentence" className={`${big} h-16 w-16 bg-white/10 hover:bg-white/20`}><SkipBack className="h-7 w-7" /></button>
        <button type="button" onClick={onToggle} aria-label={playing ? 'Pause' : 'Play'} className={`${big} h-24 w-24 bg-[#3a4fc4] hover:bg-[#4a64e8]`}>
          {busy ? <Loader2 className="h-10 w-10 animate-spin" /> : playing ? <Pause className="h-10 w-10" /> : <Play className="h-10 w-10 ml-1" />}
        </button>
        <button type="button" onClick={onNext} aria-label="Next sentence" className={`${big} h-16 w-16 bg-white/10 hover:bg-white/20`}><SkipForward className="h-7 w-7" /></button>
      </div>
      <div className="pb-6 text-center">
        <button type="button" onClick={onHard} className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-5 py-2.5 text-sm font-bold text-amber-200 hover:bg-amber-400/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">
          <Wand2 className="h-4 w-4" /> That was too hard
        </button>
      </div>
    </div>
  );
};
