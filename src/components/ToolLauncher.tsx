import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { GROUPS, GroupId, ToolDef, visibleTools } from '../data/toolCatalog';
import { TabType } from '../types';
import { useScrollLock } from '../hooks/useScrollLock';

export interface ToolLauncherProps {
  isOpen: boolean;
  onClose: () => void;
  onRunTool: (tool: ToolDef) => void;
  activeTab?: TabType;
  ctEligible: boolean;
  initialGroup?: GroupId | 'all';
}

/** Search + grouped list of every tool. Replaces the old 20-pill tab bar and "All Tools (18)" modal. */
export const ToolLauncher: React.FC<ToolLauncherProps> = ({ isOpen, onClose, onRunTool, activeTab, ctEligible, initialGroup = 'all' }) => {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<GroupId | 'all'>(initialGroup);
  const inputRef = useRef<HTMLInputElement>(null);
  useScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      setQ('');
      setGroup(initialGroup);
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [isOpen, initialGroup]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const tools = useMemo(() => visibleTools(ctEligible), [ctEligible]);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return tools.filter((t) => {
      if (group !== 'all' && t.group !== group && !s) return false;
      if (!s) return true;
      return `${t.title} ${t.blurb} ${t.keywords || ''}`.toLowerCase().includes(s);
    });
  }, [tools, q, group]);

  if (!isOpen) return null;

  const run = (t: ToolDef) => {
    onClose();
    onRunTool(t);
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-start sm:items-center justify-center sm:p-6" role="dialog" aria-modal="true" aria-label="All tools">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full sm:max-w-4xl h-full sm:h-auto sm:max-h-[84vh] flex flex-col bg-[#0b0e18] sm:rounded-3xl border border-white/10 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] animate-in zoom-in-95 fade-in duration-200">
        <div className="flex items-center gap-3 px-4 sm:px-6 py-4 border-b border-white/[0.08] shrink-0">
          <Search size={18} className="text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) run(results[0]); }}
            placeholder="Search tools: “pendulum”, “homework”, “parent report”…"
            className="flex-1 bg-transparent outline-none text-[15px] text-white placeholder-slate-500"
            aria-label="Search tools"
          />
          <button onClick={onClose} className="p-2 -mr-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-1.5 px-4 sm:px-6 py-3 overflow-x-auto no-scrollbar border-b border-white/[0.06] shrink-0">
          {[{ id: 'all', title: 'All' }, ...GROUPS].map((g) => (
            <button
              key={g.id}
              onClick={() => setGroup(g.id as GroupId | 'all')}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition cursor-pointer ${group === g.id && !q ? 'bg-white text-[#05060b]' : 'text-slate-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.09]'}`}
            >
              {g.title}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar px-3 sm:px-5 py-4">
          {results.length === 0 ? (
            <p className="text-center text-slate-500 py-16 text-sm">Nothing matches “{q}”. Try “quiz”, “lab” or “notes”.</p>
          ) : group === 'all' && !q ? (
            GROUPS.map((g) => {
              const items = results.filter((t) => t.group === g.id);
              if (!items.length) return null;
              return (
                <section key={g.id} className="mb-6 last:mb-0">
                  <h3 className="px-2 mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">{g.title}</h3>
                  <div className="grid sm:grid-cols-2 gap-1.5">{items.map((t) => <Row key={t.id} t={t} active={t.tab === activeTab} onRun={run} />)}</div>
                </section>
              );
            })
          ) : (
            <div className="grid sm:grid-cols-2 gap-1.5">{results.map((t) => <Row key={t.id} t={t} active={t.tab === activeTab} onRun={run} />)}</div>
          )}
        </div>
      </div>
    </div>
  );
};

const Row: React.FC<{ t: ToolDef; active: boolean; onRun: (t: ToolDef) => void }> = ({ t, active, onRun }) => (
  <button
    onClick={() => onRun(t)}
    className={`group flex items-center gap-3.5 text-left rounded-2xl px-3 py-3 transition cursor-pointer ${active ? 'bg-white/[0.09]' : 'hover:bg-white/[0.06]'}`}
  >
    <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${t.accent}1f`, color: t.accent }}>{t.icon}</span>
    <span className="min-w-0 flex-1">
      <span className="block text-[14.5px] font-semibold text-slate-100 leading-tight">{t.title}</span>
      <span className="block text-[12.5px] text-slate-500 mt-0.5 truncate">{t.blurb}</span>
    </span>
    <ArrowUpRight size={15} className="text-slate-600 group-hover:text-slate-300 shrink-0 transition" />
  </button>
);

export default ToolLauncher;
