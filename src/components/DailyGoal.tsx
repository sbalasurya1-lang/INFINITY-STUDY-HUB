import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Plus, Trash2, Check, Flame, Sparkles, Trophy, CalendarDays, Eraser } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Goal, UserProfile } from '../types';
import { getDailyGoals, saveDailyGoals } from '../lib/databaseSync';
import { useGamification } from '../context/GamificationContext';

interface DailyGoalProps {
  user: UserProfile;
  onUpdateUser?: (updated: Partial<UserProfile>) => void;
  selectedGrade?: string;
  selectedSubject?: string;
  onSelectSubject?: (subj: string) => void;
}

type G = Goal & { tag?: string };

const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const PRESETS = ['Solve 5 practice questions', 'Revise yesterday’s notes', 'Read one NCERT chapter', 'Take a 5-question quiz', 'Make 10 flashcards', 'Practise one hard topic'];
const TAGS = ['Maths', 'Science', 'Social', 'English', 'Other'];
const TAG_COLOR: Record<string, string> = { Maths: '#5b8cff', Science: '#2dd4bf', Social: '#f0b04a', English: '#f472b6', Other: '#9b7bff' };

const Ring: React.FC<{ pct: number }> = ({ pct }) => {
  const r = 46, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 110 110" className="w-28 h-28 -rotate-90" role="img" aria-label={`${pct}% of today's goals done`}>
      <defs><linearGradient id="gring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5b8cff" /><stop offset="1" stopColor="#2dd4bf" /></linearGradient></defs>
      <circle cx="55" cy="55" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="9" />
      <circle cx="55" cy="55" r={r} fill="none" stroke="url(#gring)" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} style={{ transition: 'stroke-dashoffset .7s cubic-bezier(.2,.8,.2,1)' }} />
    </svg>
  );
};

export const DailyGoal: React.FC<DailyGoalProps> = ({ user, onUpdateUser, selectedSubject }) => {
  const { addGoalXp, addDailyGoalsBonusXp, streak } = useGamification();
  const [goals, setGoals] = useState<G[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [tag, setTag] = useState('Other');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [toast, setToast] = useState('');
  const bonusGiven = useRef(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const loaded: any[] = (await getDailyGoals(user.email)) || [];
        const today = startOfToday();
        // a new day: finished goals from earlier days are tidied away, unfinished ones carry over
        const list: G[] = loaded
          .map((g) => ({ ...g, title: g.text || g.title || '', text: g.text || g.title || '' }))
          .filter((g) => g.title && !(g.completed && (g.completedAt || g.createdAt || 0) < today));
        if (alive) setGoals(list);
      } catch { if (alive) setGoals([]); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, [user.email]);

  useEffect(() => { if (!loading) saveDailyGoals(goals, user.email); }, [goals, user.email, loading]);

  const done = goals.filter((g) => g.completed).length;
  const total = goals.length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const today = startOfToday();

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(''), 2600); };

  const add = (e?: React.FormEvent, preset?: string) => {
    e?.preventDefault();
    const t = (preset ?? text).trim();
    if (!t) return;
    if (goals.some((g) => !g.completed && g.title.toLowerCase() === t.toLowerCase())) { flash('That goal is already on your list.'); return; }
    bonusGiven.current = false;
    setGoals((p) => [{ id: 'goal-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), title: t, text: t, completed: false, createdAt: Date.now(), tag: preset ? 'Other' : tag }, ...p]);
    if (!preset) setText('');
  };

  const toggle = (g: G) => {
    const next = !g.completed;
    setGoals((p) => p.map((x) => (x.id === g.id ? { ...x, completed: next, completedAt: next ? Date.now() : undefined } : x)));
    if (!next) { bonusGiven.current = false; return; }
    // rewards happen once, outside the state update
    const awarded = addGoalXp(g.id, g.title);
    if (awarded && onUpdateUser) onUpdateUser({ xp: (user.xp || 0) + 5 });
    try { window.dispatchEvent(new CustomEvent('infinity:daily-goal-completed', { detail: { goalId: g.id, title: g.title, awarded, timestamp: Date.now() } })); } catch {}
    const allDone = goals.every((x) => x.id === g.id || x.completed);
    try { confetti({ particleCount: allDone ? 140 : 36, spread: allDone ? 90 : 55, origin: { y: 0.75 }, colors: ['#5b8cff', '#9b7bff', '#2dd4bf', '#f0b04a'] }); } catch {}
    if (allDone && goals.length > 0 && !bonusGiven.current) {
      bonusGiven.current = true;
      const bonus = addDailyGoalsBonusXp();
      flash(bonus ? 'All goals done! Bonus XP earned 🎉' : 'All goals done. Great work! 🎉');
    } else flash(awarded ? 'Goal done! +5 XP' : 'Goal done!');
  };

  const remove = (id: string) => setGoals((p) => p.filter((g) => g.id !== id));
  const clearDone = () => setGoals((p) => p.filter((g) => !g.completed));

  const shown = useMemo(() => goals.filter((g) => (filter === 'active' ? !g.completed : filter === 'completed' ? g.completed : true)), [goals, filter]);
  const dateLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  if (loading) return <div className="h-64 rounded-3xl bg-white/[0.04] animate-pulse" />;

  return (
    <div id="daily-study-goals-container" className="space-y-5">
      {/* summary */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6 flex items-center gap-5" style={{ background: 'radial-gradient(90% 120% at 0% 0%, rgba(91,140,255,.22), transparent 60%), #0b0e18' }}>
        <div className="relative shrink-0">
          <Ring pct={pct} />
          <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-2xl font-semibold tabular-nums">{pct}%</span><span className="text-[10px] uppercase tracking-widest text-slate-500">done</span></div>
        </div>
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[12px] text-slate-400"><CalendarDays size={13} /> {dateLabel}</p>
          <h3 className="mt-1 text-xl sm:text-2xl font-semibold tracking-tight">{total === 0 ? 'Plan your day' : done === total ? 'Everything done today' : `${total - done} goal${total - done === 1 ? '' : 's'} to go`}</h3>
          <div className="mt-3 flex flex-wrap gap-2 text-[12.5px]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10"><Flame size={13} className="text-orange-400" /> {streak} day streak</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10"><Trophy size={13} className="text-amber-300" /> +5 XP per goal</span>
          </div>
        </div>
      </div>

      {/* add */}
      <form onSubmit={add} className="rounded-3xl bg-[#0b0e18] border border-white/10 p-4 space-y-3">
        <div className="flex items-center gap-2 p-1.5 pl-4 rounded-2xl bg-white/[0.05] border border-white/12 focus-within:border-[#5b8cff]/70 transition">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={120} placeholder={`What will you finish today${selectedSubject && selectedSubject !== 'General' ? ` in ${selectedSubject}` : ''}?`} aria-label="New goal" className="flex-1 min-w-0 bg-transparent outline-none text-[15px] text-white placeholder-slate-500 py-2" />
          <button type="submit" disabled={!text.trim()} aria-label="Add goal" className="h-10 px-4 rounded-xl bg-[#5b8cff] hover:bg-[#6f9bff] disabled:bg-white/10 disabled:text-slate-500 text-white font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition"><Plus size={16} /> Add</button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] uppercase tracking-widest text-slate-600 mr-1">Subject</span>
          {TAGS.map((t) => <button key={t} type="button" onClick={() => setTag(t)} className={`text-[12px] px-3 py-1 rounded-full border cursor-pointer transition ${tag === t ? 'text-white border-transparent' : 'border-white/10 text-slate-400 hover:text-white'}`} style={tag === t ? { background: TAG_COLOR[t] } : undefined}>{t}</button>)}
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {PRESETS.map((p) => <button key={p} type="button" onClick={() => add(undefined, p)} className="text-[12px] px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-slate-400 hover:text-white cursor-pointer transition inline-flex items-center gap-1"><Sparkles size={11} /> {p}</button>)}
        </div>
      </form>

      {/* list */}
      <div className="rounded-3xl bg-[#0b0e18] border border-white/10 overflow-hidden">
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <div className="flex gap-1 p-1 rounded-full bg-white/[0.05]">
            {(['all', 'active', 'completed'] as const).map((f) => <button key={f} onClick={() => setFilter(f)} className={`px-3.5 py-1.5 rounded-full text-[12.5px] capitalize cursor-pointer transition ${filter === f ? 'bg-white text-[#05060b] font-semibold' : 'text-slate-400 hover:text-white'}`}>{f}</button>)}
          </div>
          {done > 0 && <button onClick={clearDone} className="text-[12.5px] text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"><Eraser size={13} /> Clear done</button>}
        </div>
        {shown.length === 0 ? (
          <div className="px-6 py-12 text-center text-slate-500 text-sm">{total === 0 ? 'No goals yet. Add one above or tap a suggestion.' : filter === 'completed' ? 'Nothing finished yet.' : 'All caught up!'}</div>
        ) : (
          <ul className="px-2 pb-2">
            {shown.map((g) => (
              <li key={g.id} className="group flex items-center gap-3 px-2 py-2.5 rounded-2xl hover:bg-white/[0.04] transition">
                <button onClick={() => toggle(g)} aria-label={g.completed ? 'Mark as not done' : 'Mark as done'} aria-pressed={g.completed} className={`w-7 h-7 shrink-0 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${g.completed ? 'bg-emerald-500 border-emerald-500 scale-100' : 'border-white/25 hover:border-[#5b8cff]'}`}>
                  {g.completed && <Check size={15} className="text-white" strokeWidth={3} />}
                </button>
                <span className={`flex-1 min-w-0 text-[15px] leading-snug transition ${g.completed ? 'line-through text-slate-600' : 'text-slate-100'}`}>
                  {g.title}
                  {!g.completed && (g.createdAt || 0) < today && <span className="ml-2 text-[10.5px] px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 align-middle">from earlier</span>}
                </span>
                {g.tag && <span className="hidden sm:inline text-[11px] px-2.5 py-0.5 rounded-full" style={{ background: `${TAG_COLOR[g.tag] || '#9b7bff'}22`, color: TAG_COLOR[g.tag] || '#9b7bff' }}>{g.tag}</span>}
                <button onClick={() => remove(g.id)} aria-label="Delete goal" className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 hover:text-rose-300 hover:bg-rose-500/10 sm:opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer transition"><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {toast && <div role="status" className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[70] px-5 py-2.5 rounded-full bg-emerald-500 text-white text-sm font-semibold shadow-2xl animate-in fade-in slide-in-from-bottom-2">{toast}</div>}
    </div>
  );
};
