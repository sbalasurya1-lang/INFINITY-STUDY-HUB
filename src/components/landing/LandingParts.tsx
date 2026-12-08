import React, { useEffect, useRef, useState } from 'react';

/** Fade/slide children in the first time they scroll into view. */
export const Reveal: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({ children, delay = 0, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'} ${className}`}
    >
      {children}
    </div>
  );
};

/** Cycles through example prompts with a typewriter effect. */
export function useTypedPrompts(prompts: string[], active = true): string {
  const [text, setText] = useState('');
  useEffect(() => {
    if (!active) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setText(prompts[0] || '');
      return;
    }
    let i = 0;
    let c = 0;
    let dir: 1 | -1 = 1;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const cur = prompts[i];
      c += dir;
      setText(cur.slice(0, c));
      let wait = dir === 1 ? 38 : 16;
      if (dir === 1 && c >= cur.length) {
        dir = -1;
        wait = 1600;
      } else if (dir === -1 && c <= 0) {
        dir = 1;
        i = (i + 1) % prompts.length;
        wait = 350;
      }
      timer = setTimeout(tick, wait);
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [prompts, active]);
  return text;
}

/* ---------- small product mock-ups used in the feature section ---------- */

export const MockTutor: React.FC = () => (
  <div className="space-y-2.5 text-[13px] leading-snug">
    <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-[#5b8cff]/90 text-white px-3.5 py-2.5">
      Why does a ball thrown up slow down?
    </div>
    <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-white/[0.07] border border-white/10 text-slate-200 px-3.5 py-2.5">
      Gravity pulls it down at <b className="text-white">9.8 m/s²</b>, so its upward speed drops by 9.8 every second until it
      reaches the top. <span className="text-[#8fb0ff]">Want to see it in the lab?</span>
    </div>
    <div className="flex gap-1.5 pt-0.5">
      {['Explain simpler', 'Quiz me', 'NCERT page'].map((c) => (
        <span key={c} className="text-[11px] px-2.5 py-1 rounded-full border border-white/10 text-slate-400">
          {c}
        </span>
      ))}
    </div>
  </div>
);

export const MockLab: React.FC = () => (
  <div className="relative h-[168px] rounded-xl bg-[#070a14] border border-white/10 overflow-hidden">
    <svg viewBox="0 0 300 168" className="w-full h-full" role="img" aria-label="Animated pendulum simulation">
      <defs>
        <radialGradient id="bobg" cx="35%" cy="30%">
          <stop offset="0" stopColor="#bcd0ff" />
          <stop offset="1" stopColor="#4a64e8" />
        </radialGradient>
      </defs>
      <line x1="90" y1="22" x2="210" y2="22" stroke="#334" strokeWidth="3" strokeLinecap="round" />
      <g className="ih-swing" style={{ transformOrigin: '150px 22px' }}>
        <line x1="150" y1="22" x2="150" y2="116" stroke="#9fb2e8" strokeWidth="1.6" />
        <circle cx="150" cy="128" r="14" fill="url(#bobg)" />
      </g>
      <path d="M 70 150 Q 150 168 230 150" stroke="#2a3358" strokeWidth="1" fill="none" strokeDasharray="3 4" />
      <text x="12" y="150" fontSize="10" fill="#7482b3" fontFamily="ui-monospace,monospace">T = 2π√(L/g)</text>
    </svg>
    <div className="absolute right-2.5 top-2.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-400/15 text-emerald-300 border border-emerald-400/25">
      live
    </div>
  </div>
);

export const MockParent: React.FC = () => {
  const bars = [38, 62, 48, 80, 66, 92, 74];
  return (
    <div className="rounded-xl bg-[#070a14] border border-white/10 p-3.5">
      <div className="flex items-end justify-between h-[88px] gap-2">
        {bars.map((b, i) => (
          <div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-[#4a64e8] to-[#8fb0ff] ih-grow" style={{ height: `${b}%`, animationDelay: `${i * 90}ms` }} />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-slate-500 mt-1.5 px-0.5">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-[12px]">
        <span className="text-slate-400">Quiz accuracy</span>
        <span className="text-emerald-300 font-semibold">▲ 12% this week</span>
      </div>
    </div>
  );
};
