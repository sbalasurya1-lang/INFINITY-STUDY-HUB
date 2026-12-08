import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUp, Flame, Sparkles, ChevronRight } from 'lucide-react';
import { GROUPS, TOOLS, ToolDef, GroupId, visibleTools } from '../data/toolCatalog';
import { useGamification } from '../context/GamificationContext';
import { UserProfile } from '../types';
import { MockTutor, MockLab } from './landing/LandingParts';

export interface HomeDashboardProps {
  user: UserProfile;
  selectedGrade: string;
  notesCount: number;
  ctEligible: boolean;
  onRunTool: (t: ToolDef) => void;
  onAsk: (text: string) => void;
  onOpenLauncher: (group?: GroupId | 'all') => void;
  onOpenClassHub?: () => void;
}

const SUGGESTIONS = [
  'Explain this chapter in simple words',
  'Quiz me on what I studied today',
  'Help me plan revision for next week',
  'Why does the Moon have phases?',
];

const find = (id: string) => TOOLS.find((t) => t.id === id)!;

const BentoCard: React.FC<{ tool: ToolDef; onRun: (t: ToolDef) => void; title: string; text: string; from: string; className?: string; tall?: boolean; children?: React.ReactNode }> = ({ tool, onRun, title, text, from, className = '', children }) => (
  <button
    onClick={() => onRun(tool)}
    className={`group relative overflow-hidden text-left rounded-3xl p-5 sm:p-6 border border-white/10 hover:border-white/30 transition cursor-pointer active:scale-[0.995] flex flex-col ${className}`}
    style={{ background: `radial-gradient(120% 90% at 0% 0%, ${from}66 0%, transparent 60%), #0b0e18` }}
  >
    <span className="flex items-center gap-3">
      <span className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/12 text-white shrink-0">{tool.icon}</span>
      <span className="text-lg font-semibold tracking-tight text-white">{title}</span>
      <ArrowRight size={17} className="ml-auto text-white/40 group-hover:text-white group-hover:translate-x-0.5 transition" />
    </span>
    <span className="block mt-2 mb-4 text-[13px] leading-snug text-slate-300/85 max-w-md">{text}</span>
    <span className="mt-auto block pointer-events-none">{children}</span>
  </button>
);

export const HomeDashboard: React.FC<HomeDashboardProps> = ({ user, selectedGrade, notesCount, ctEligible, onRunTool, onAsk, onOpenLauncher, onOpenClassHub }) => {
  const { xp, level, rankTitle, streak } = useGamification();
  const [prompt, setPrompt] = useState('');

  const first = (user.name || '').trim().split(/\s+/)[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 5 ? 'Still up' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const all = useMemo(() => visibleTools(ctEligible), [ctEligible]);
  const exploreGroups = GROUPS.filter((g) => g.id !== 'about');

  const submit = (text: string) => {
    const v = text.trim();
    if (!v) return;
    onAsk(v);
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-8 pb-10 max-w-6xl mx-auto w-full">
      {/* 1 ─ greeting + stats */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div>
          <p className="text-sm text-slate-400">{greeting}</p>
          <h1 className="mt-1 text-3xl sm:text-[2.6rem] font-semibold tracking-[-0.03em] leading-tight text-white">
            What are we learning today, {first}?
          </h1>
        </div>
        <div className="flex items-center gap-2 text-[13px] shrink-0">
          <button onClick={onOpenClassHub} className="px-3.5 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-slate-200 transition cursor-pointer" title="Change class">
            {selectedGrade}
          </button>
          <span className="px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/10 text-slate-200 inline-flex items-center gap-1.5">
            <Flame size={14} className="text-orange-400" /> {streak} day{streak === 1 ? '' : 's'}
          </span>
          <span className="px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/10 text-slate-200" title={rankTitle}>
            Lvl {level} · {xp} XP
          </span>
        </div>
      </div>

      {/* 2 ─ one big prompt */}
      <form onSubmit={(e) => { e.preventDefault(); submit(prompt); }} className="mt-7">
        <div className="flex items-center gap-2 p-2 pl-5 rounded-2xl sm:rounded-full bg-[#0d1120] border border-white/12 focus-within:border-[#5b8cff]/70 focus-within:shadow-[0_0_0_4px_rgba(91,140,255,0.12)] transition">
          <Sparkles size={18} className="text-[#8fb0ff] shrink-0" />
          <input
            id="home-ask-input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`Ask anything about ${selectedGrade}…`}
            className="flex-1 min-w-0 bg-transparent outline-none text-[15px] sm:text-base text-white placeholder-slate-500 py-2.5"
            aria-label="Ask the AI tutor"
          />
          <button type="submit" disabled={!prompt.trim()} className="h-11 w-11 sm:w-auto sm:px-5 rounded-full bg-[#5b8cff] disabled:bg-white/10 disabled:text-slate-500 text-white font-semibold text-sm flex items-center justify-center gap-1.5 hover:bg-[#6f9bff] active:scale-95 transition cursor-pointer disabled:cursor-not-allowed" aria-label="Ask">
            <span className="hidden sm:inline">Ask</span>
            <ArrowUp size={17} className="sm:hidden" />
            <ArrowRight size={16} className="hidden sm:inline" />
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" onClick={() => submit(s)} className="text-[12.5px] px-3.5 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-slate-400 hover:text-white transition cursor-pointer">
              {s}
            </button>
          ))}
        </div>
      </form>

      {/* 3 ─ bento: the main tools, shown rather than listed */}
      <section className="mt-12" aria-labelledby="start-h">
        <h2 id="start-h" className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Start here</h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-6 gap-3.5 auto-rows-auto">
          <BentoCard tool={find('chat')} onRun={onRunTool} title="AI Tutor" text="Ask any doubt and get a clear, step-by-step answer, in your language." from="#2a4bd6" className="md:col-span-4 md:row-span-2" tall>
            <MockTutor />
          </BentoCard>
          <BentoCard tool={find('live')} onRun={onRunTool} title="Infinity Live" text="Talk out loud. It listens and answers like a phone call." from="#c0388f" className="md:col-span-2">
            <div className="flex items-center justify-center h-[84px]"><span className="home-orb" /></div>
          </BentoCard>
          <BentoCard tool={find('homework')} onRun={onRunTool} title="Homework Helper" text="Hints first. You find the answer yourself." from="#5a3fd0" className="md:col-span-2">
            <div className="flex gap-1.5 flex-wrap">{['Hint 1', 'Hint 2', 'Check my answer'].map((c) => <span key={c} className="text-[11px] px-2.5 py-1 rounded-full border border-white/15 text-slate-300">{c}</span>)}</div>
          </BentoCard>
          <BentoCard tool={find('simulator')} onRun={onRunTool} title="Science Labs" text="Launch rockets and build circuits. Change the numbers." from="#0e7c74" className="md:col-span-3">
            <MockLab />
          </BentoCard>
          <BentoCard tool={find('youtube')} onRun={onRunTool} title="YouTube Analyzer" text="Paste any video, even in Malayalam or Hindi. Get English notes and a quiz." from="#b3332f" className="md:col-span-3">
            <div className="flex items-center gap-2 text-[12px] text-slate-300">
              {['മലയാളം', 'हिन्दी', 'தமிழ்', 'తెలుగు'].map((l) => <span key={l} className="px-2.5 py-1 rounded-full bg-white/10">{l}</span>)}
              <ArrowRight size={14} className="text-white/60" /> <span className="px-2.5 py-1 rounded-full bg-emerald-400/20 text-emerald-200">English</span>
            </div>
          </BentoCard>
        </div>
      </section>

      {/* 4 ─ today */}
      <section className="mt-12" aria-labelledby="today-h">
        <h2 id="today-h" className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Today</h2>
        <div className="mt-4 grid sm:grid-cols-3 gap-3.5">
          {[
            { t: find('goals'), big: 'Daily goals', small: 'Set today’s targets and earn XP' },
            { t: find('notes'), big: `${notesCount} saved note${notesCount === 1 ? '' : 's'}`, small: 'Open your study library' },
            { t: find('progress'), big: 'My progress', small: 'Level, streak and badges' },
          ].map(({ t, big, small }) => (
            <button key={t.id} onClick={() => onRunTool(t)} className="flex items-center gap-4 text-left rounded-2xl p-4 bg-[#0b0e18] border border-white/[0.08] hover:border-white/20 hover:bg-[#0e1220] transition cursor-pointer">
              <span className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${t.accent}1f`, color: t.accent }}>{t.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-white">{big}</span>
                <span className="block text-[12.5px] text-slate-500 truncate">{small}</span>
              </span>
              <ChevronRight size={16} className="text-slate-600 shrink-0" />
            </button>
          ))}
        </div>
      </section>

      {/* 5 ─ everything else, by purpose */}
      <section className="mt-12" aria-labelledby="explore-h">
        <div className="flex items-end justify-between">
          <h2 id="explore-h" className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Explore by what you need</h2>
          <button onClick={() => onOpenLauncher('all')} className="text-[13px] text-[#8fb0ff] hover:text-white transition cursor-pointer inline-flex items-center gap-1">
            All {all.length} tools <ArrowRight size={13} />
          </button>
        </div>
        <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {exploreGroups.map((g) => {
            const items = all.filter((t) => t.group === g.id);
            return (
              <div key={g.id} className="rounded-3xl p-5 bg-[#0b0e18] border border-white/[0.08]">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-[15px] font-semibold text-white">{g.title}</h3>
                  <span className="text-[11px] text-slate-600">{items.length}</span>
                </div>
                <p className="text-[12.5px] text-slate-500 mt-0.5">{g.tagline}</p>
                <ul className="mt-3 -mx-2">
                  {items.slice(0, 4).map((t) => (
                    <li key={t.id}>
                      <button onClick={() => onRunTool(t)} className="w-full flex items-center gap-3 px-2 py-2 rounded-xl text-left hover:bg-white/[0.06] transition cursor-pointer">
                        <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 [&_svg]:w-4 [&_svg]:h-4" style={{ background: `${t.accent}1f`, color: t.accent }}>{t.icon}</span>
                        <span className="text-[13.5px] text-slate-200 truncate">{t.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {items.length > 4 && (
                  <button onClick={() => onOpenLauncher(g.id)} className="mt-1 text-[12.5px] text-slate-500 hover:text-white transition cursor-pointer">
                    +{items.length - 4} more
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default HomeDashboard;
