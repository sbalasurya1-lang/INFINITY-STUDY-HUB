import React from 'react';
import { Headphones, Loader2, Pause, Play, Settings2, SkipBack, SkipForward, Sparkles, Wand2 } from 'lucide-react';
import type { PlayerState } from '../../lib/reader/speech';
import { RATE_CHOICES } from './theme';

interface Props {
  state: PlayerState;
  rate: number;
  current: number;
  total: number;
  page: number;
  pageCount: number;
  minutesLeft: number;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRate: (r: number) => void;
  onHard: () => void;
  onStudy: () => void;
  onSettings: () => void;
  onListenOnly: () => void;
}

const btn = 'grid place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff] transition-colors';

export const PlayerBar: React.FC<Props> = ({ state, rate, current, total, page, pageCount, minutesLeft, onToggle, onPrev, onNext, onRate, onHard, onStudy, onSettings, onListenOnly }) => {
  const busy = state === 'loading';
  const playing = state === 'playing' || busy;
  const pct = total > 1 ? Math.round((current / (total - 1)) * 100) : 0;

  return (
    <div className="sticky bottom-[84px] md:bottom-4 z-30 mx-auto max-w-3xl">
      <div className="rounded-3xl border border-white/15 bg-[#0d1226]/95 backdrop-blur-xl shadow-[0_18px_50px_rgba(0,0,0,.55)] px-3 sm:px-5 py-3">
        <div className="h-1 rounded-full bg-white/10 overflow-hidden mb-3" role="progressbar" aria-label="Progress through the document" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-[#8da2ff] transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button type="button" onClick={onPrev} aria-label="Previous sentence" className={`${btn} h-10 w-10 text-[#c5cdf0] hover:bg-white/10`}>
            <SkipBack className="h-5 w-5" />
          </button>
          <button type="button" onClick={onToggle} aria-label={playing ? 'Pause' : 'Play'} className={`${btn} h-14 w-14 bg-[#5a74f0] hover:bg-[#6e86ff] text-white shadow-[0_0_28px_rgba(90,116,240,.6)]`}>
            {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : playing ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
          </button>
          <button type="button" onClick={onNext} aria-label="Next sentence" className={`${btn} h-10 w-10 text-[#c5cdf0] hover:bg-white/10`}>
            <SkipForward className="h-5 w-5" />
          </button>

          <div className="ml-1 hidden sm:block min-w-0 text-xs text-[#8c93ad] leading-tight">
            <p className="font-semibold text-[#c5cdf0]">Page {page} of {pageCount}</p>
            <p>{minutesLeft > 0 ? `about ${minutesLeft} min left` : 'almost done'}</p>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <label className="sr-only" htmlFor="reader-speed">Reading speed</label>
            <select
              id="reader-speed"
              value={rate}
              onChange={(e) => onRate(Number(e.target.value))}
              className="h-10 rounded-full border border-white/15 bg-white/5 px-2 sm:px-3 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff]"
            >
              {RATE_CHOICES.map((r) => (
                <option key={r} value={r} className="text-black">
                  {r === 1 ? 'Normal' : `${r}x`}
                </option>
              ))}
            </select>
            <button type="button" onClick={onHard} title="This sentence is hard (T)" className="h-10 inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 text-sm font-bold text-amber-200 hover:bg-amber-400/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">
              <Wand2 className="h-4 w-4" />
              <span className="hidden sm:inline">Too hard</span>
            </button>
            <button type="button" onClick={onStudy} aria-label="Study tools" title="Summary, quiz, flashcards and questions" className={`${btn} h-10 w-10 text-[#c5cdf0] hover:bg-white/10`}>
              <Sparkles className="h-5 w-5" />
            </button>
            <button type="button" onClick={onListenOnly} aria-label="Listen-only mode" title="Listen with your eyes closed" className={`${btn} h-10 w-10 text-[#c5cdf0] hover:bg-white/10`}>
              <Headphones className="h-5 w-5" />
            </button>
            <button type="button" onClick={onSettings} aria-label="Comfort settings" className={`${btn} h-10 w-10 text-[#c5cdf0] hover:bg-white/10`}>
              <Settings2 className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
