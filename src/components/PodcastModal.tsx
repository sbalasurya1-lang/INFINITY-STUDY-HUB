import React, { useState, useEffect, useRef, useMemo } from 'react';
import { friendlyError } from '../lib/friendlyError';
import { X, Play, Pause, SkipBack, SkipForward, Sparkles, Download, Bookmark, Paperclip, FileText, Loader2, Headphones, ListMusic } from 'lucide-react';
import { useScrollLock } from '../hooks/useScrollLock';
import { showToast } from '../lib/emailUtils';

interface Episode { speaker: string; dialogue: string; perspective: string }
interface PodcastData { topic: string; grade: string; subject: string; title: string; summary: string; episodes: Episode[] }
interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultGrade?: string;
  defaultSubject?: string;
  onSaveToNotes?: (title: string, content: string, subject: string, grade: string) => void;
}

const SUBJECTS = ['Science', 'Mathematics', 'Social Science', 'English', 'Physics', 'Chemistry', 'Biology', 'Computer Science'];
const GRADES = Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`);
const IDEAS = ['How do vaccines work?', 'Why do seasons change?', 'The French Revolution', 'Photosynthesis', 'Quadratic equations'];
const STAGES = ['Planning the episode', 'Writing the script', 'Checking the facts', 'Warming up the hosts'];

const Bars: React.FC<{ on: boolean; color: string }> = ({ on, color }) => (
  <span className="flex items-end gap-[3px] h-5" aria-hidden="true">
    {[0, 1, 2, 3, 4].map((k) => (
      <span key={k} className="w-[3px] rounded-full" style={{ background: color, height: on ? undefined : 4, animation: on ? `podbar ${0.7 + k * 0.13}s ease-in-out ${k * 0.07}s infinite alternate` : undefined, minHeight: 4 }} />
    ))}
  </span>
);

export const PodcastModal: React.FC<Props> = ({ isOpen, onClose, defaultGrade = 'Class 10', defaultSubject = 'Science', onSaveToNotes }) => {
  const [grade, setGrade] = useState(defaultGrade);
  const [subject, setSubject] = useState(SUBJECTS.includes(defaultSubject) ? defaultSubject : 'Science');
  const [topic, setTopic] = useState('');
  const [length, setLength] = useState<'short' | 'medium' | 'long'>('medium');
  const [file, setFile] = useState<{ name: string; mimeType: string; data: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState('');
  const [pod, setPod] = useState<PodcastData | null>(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [showList, setShowList] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const voicesRef = useRef<{ alex?: SpeechSynthesisVoice; maya?: SpeechSynthesisVoice }>({});
  useScrollLock(isOpen);

  const stop = () => { try { window.speechSynthesis?.cancel(); } catch {} };

  useEffect(() => { if (!isOpen) { stop(); setPlaying(false); } }, [isOpen]);
  useEffect(() => () => stop(), []);

  useEffect(() => {
    if (!busy) return;
    setStage(0);
    const id = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 7000);
    return () => clearInterval(id);
  }, [busy]);

  // choose two different English voices (best effort)
  const pickVoices = () => {
    const vs = (window.speechSynthesis?.getVoices() || []).filter((v) => v.lang.toLowerCase().startsWith('en'));
    const pref = (re: RegExp) => vs.find((v) => re.test(v.name));
    voicesRef.current = {
      alex: pref(/(male|david|daniel|google uk english male|ravi|alex|guy)/i) || vs[0],
      maya: pref(/(female|zira|samantha|google uk english female|google us english|heera|aria|jenny)/i) || vs[1] || vs[0],
    };
    if (voicesRef.current.alex && voicesRef.current.alex === voicesRef.current.maya && vs.length > 1) voicesRef.current.maya = vs.find((v) => v !== voicesRef.current.alex);
  };

  // the player: speak the current line, then move on
  useEffect(() => {
    if (!playing || !pod || !('speechSynthesis' in window)) return;
    const ep = pod.episodes[idx];
    if (!ep) { setPlaying(false); return; }
    pickVoices();
    stop();
    const u = new SpeechSynthesisUtterance(ep.dialogue);
    const isMaya = /maya/i.test(ep.speaker);
    const v = isMaya ? voicesRef.current.maya : voicesRef.current.alex;
    if (v) u.voice = v;
    u.lang = v?.lang || 'en-IN';
    u.rate = rate;
    u.pitch = isMaya ? 1.1 : 0.9;
    let cancelled = false;
    u.onend = () => { if (cancelled) return; if (idx + 1 < pod.episodes.length) setIdx(idx + 1); else { setPlaying(false); } };
    u.onerror = (e: any) => { if (cancelled || e?.error === 'canceled' || e?.error === 'interrupted') return; setPlaying(false); };
    window.speechSynthesis.speak(u);
    return () => { cancelled = true; stop(); };
  }, [playing, idx, pod, rate]);

  useEffect(() => { listRef.current?.querySelector(`[data-i="${idx}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [idx, showList]);

  const make = async () => {
    if (!topic.trim() && !file) return;
    stop(); setPlaying(false); setBusy(true); setError('');
    try {
      const res = await fetch('/api/podcast', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic, grade, subject, length, attachment: file }) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.error || 'Could not make the episode.');
      setPod(d); setIdx(0); setFile(null);
    } catch (e: any) { setError(friendlyError(e)); }
    finally { setBusy(false); }
  };

  const pickFile = (f?: File | null) => {
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) { showToast('Please choose a file under 8MB.', 'error'); return; }
    const r = new FileReader();
    r.onload = () => setFile({ name: f.name, mimeType: f.type || 'application/pdf', data: String(r.result).split(',')[1] });
    r.readAsDataURL(f);
  };

  const jump = (n: number) => { if (!pod) return; stop(); setIdx(Math.max(0, Math.min(pod.episodes.length - 1, n))); };
  const cur = pod?.episodes[idx];
  const pct = pod ? Math.round(((idx + (playing ? 0.5 : 0)) / pod.episodes.length) * 100) : 0;
  const mins = useMemo(() => pod ? Math.max(1, Math.round(pod.episodes.reduce((n, e) => n + e.dialogue.split(/\s+/).length, 0) / 150)) : 0, [pod]);

  const saveNote = () => {
    if (!pod || !onSaveToNotes) return;
    onSaveToNotes(pod.title, `${pod.summary}\n\n` + pod.episodes.map((e) => `**${e.speaker}:** ${e.dialogue}`).join('\n\n'), pod.subject, pod.grade);
    showToast('Saved to your notes', 'success');
  };
  const transcriptPdf = async () => {
    if (!pod) return;
    const { downloadPdf } = await import('../lib/pdfKit');
    await downloadPdf({
      title: pod.title, subtitle: pod.summary, kicker: 'Podcast Transcript', meta: [`${pod.grade} · ${pod.subject}`, `About ${mins} min listen`],
      blocks: pod.episodes.map((e) => ({ t: 'callout' as const, kind: /maya/i.test(e.speaker) ? 'tip' as const : 'note' as const, title: `${e.speaker}${e.perspective ? ' · ' + e.perspective : ''}`, text: e.dialogue })),
    }, `${pod.title} Transcript`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#03040a]/80 backdrop-blur-xl" onClick={onClose} role="dialog" aria-modal="true" aria-label="AI Podcast">
      <style>{`@keyframes podbar{from{height:4px}to{height:20px}}`}</style>
      <div className="relative w-full max-w-3xl max-h-[94vh] overflow-y-auto rounded-[2rem] border border-white/10 bg-[#080b17] text-white shadow-[0_40px_120px_-20px_rgba(155,123,255,.35)]" onClick={(e) => e.stopPropagation()}>
        <div className="pointer-events-none absolute inset-0 rounded-[2rem]" style={{ background: 'radial-gradient(60% 40% at 80% 0%, rgba(155,123,255,.2), transparent 70%), radial-gradient(50% 40% at 0% 100%, rgba(45,212,191,.1), transparent 70%)' }} />
        <div className="relative flex items-center justify-between px-5 sm:px-7 pt-5">
          <div className="flex items-center gap-3"><span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#9b7bff] to-[#5b8cff] flex items-center justify-center"><Headphones size={19} /></span><div><h2 className="font-semibold tracking-tight leading-tight">AI Podcast</h2><p className="text-[12px] text-slate-500">Two hosts explain it like a conversation</p></div></div>
          <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center cursor-pointer"><X size={17} /></button>
        </div>

        {busy ? (
          <div className="relative p-10 sm:p-14 text-center">
            <div className="flex justify-center gap-5"><Bars on color="#5b8cff" /><Bars on color="#9b7bff" /></div>
            <p className="mt-6 text-lg font-semibold">{STAGES[stage]}…</p>
            <p className="mt-1 text-sm text-slate-500">Writing a real script takes up to a minute.</p>
          </div>
        ) : !pod ? (
          <div className="relative p-5 sm:p-7 space-y-5">
            <div className="text-center pt-2"><h3 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em]">Learn by listening</h3><p className="mt-1.5 text-slate-400 text-sm">Pick a topic. Alex and Dr. Maya will talk you through it, with examples and a quick quiz at the end.</p></div>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && make()} placeholder="What do you want to understand?" aria-label="Topic" className="studio-input !py-3.5 !text-base !rounded-2xl" />
            <div className="flex flex-wrap gap-1.5 justify-center">{IDEAS.map((q) => <button key={q} onClick={() => setTopic(q)} className="text-[12px] px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.11] border border-white/10 text-slate-300 cursor-pointer transition">{q}</button>)}</div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="studio-label" htmlFor="pd-g">Class</label><select id="pd-g" value={grade} onChange={(e) => setGrade(e.target.value)} className="studio-input">{GRADES.map((g) => <option key={g}>{g}</option>)}</select></div>
              <div><label className="studio-label" htmlFor="pd-s">Subject</label><select id="pd-s" value={subject} onChange={(e) => setSubject(e.target.value)} className="studio-input">{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="studio-label" htmlFor="pd-l">Length</label><select id="pd-l" value={length} onChange={(e) => setLength(e.target.value as any)} className="studio-input"><option value="short">About 3 min</option><option value="medium">About 6 min</option><option value="long">About 10 min</option></select></div>
            </div>
            <input ref={fileRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ''; }} />
            {file ? <div className="flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2 text-[13px]"><FileText size={15} className="text-[#8fb0ff]" /><span className="truncate flex-1">{file.name}</span><button onClick={() => setFile(null)} aria-label="Remove file" className="text-slate-400 hover:text-white cursor-pointer"><X size={15} /></button></div>
              : <button onClick={() => fileRef.current?.click()} className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 hover:border-[#9b7bff]/60 py-3 text-[13px] text-slate-400 hover:text-white cursor-pointer transition"><Paperclip size={15} /> Base it on my notes (photo or PDF)</button>}
            <button onClick={make} disabled={!topic.trim() && !file} className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#9b7bff] to-[#5b8cff] font-semibold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 cursor-pointer transition"><Sparkles size={18} /> Create my episode</button>
            {error && <p role="alert" className="text-[13px] text-amber-200 bg-amber-500/10 border border-amber-400/25 rounded-xl px-3 py-2">{error}</p>}
          </div>
        ) : (
          <div className="relative p-5 sm:p-7">
            <div className="text-center">
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#b9a6ff]">{pod.grade} · {pod.subject} · about {mins} min</p>
              <h3 className="mt-1 text-xl sm:text-2xl font-semibold tracking-tight">{pod.title}</h3>
              {pod.summary && <p className="mt-1 text-sm text-slate-400 max-w-xl mx-auto">{pod.summary}</p>}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {[['Alex', 'The curious one', '#5b8cff'], ['Dr. Maya', 'The expert', '#9b7bff']].map(([n, r, c]) => {
                const on = playing && cur && (/maya/i.test(cur.speaker) ? n === 'Dr. Maya' : n === 'Alex');
                return (
                  <div key={n} className="rounded-2xl p-4 border transition" style={{ borderColor: on ? c : 'rgba(255,255,255,.1)', background: on ? `${c}1f` : 'rgba(255,255,255,.03)' }}>
                    <div className="flex items-center justify-between"><span className="w-11 h-11 rounded-full flex items-center justify-center font-semibold text-lg" style={{ background: `${c}33`, color: c }}>{n[0] === 'D' ? 'M' : 'A'}</span><Bars on={!!on} color={c} /></div>
                    <p className="mt-2 font-semibold text-[15px]">{n}</p><p className="text-[12px] text-slate-500">{r}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 min-h-[120px] rounded-2xl bg-white/[0.04] border border-white/10 p-5">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-slate-500">{cur?.speaker}{cur?.perspective ? ` · ${cur.perspective}` : ''}</p>
              <p key={idx} className="mt-2 text-[17px] sm:text-lg leading-relaxed text-white/95 animate-in fade-in duration-300">{cur?.dialogue}</p>
            </div>

            <div className="mt-4 h-1.5 rounded-full bg-white/[0.07] overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-[#5b8cff] to-[#9b7bff] transition-all duration-500" style={{ width: `${pct}%` }} /></div>
            <div className="mt-1.5 flex justify-between text-[11.5px] text-slate-600 tabular-nums"><span>Part {idx + 1} of {pod.episodes.length}</span><span>{pct}%</span></div>

            <div className="mt-3 flex items-center justify-center gap-3">
              <button onClick={() => jump(idx - 1)} aria-label="Previous" className="w-11 h-11 rounded-full bg-white/[0.07] hover:bg-white/[0.13] flex items-center justify-center cursor-pointer"><SkipBack size={18} /></button>
              <button onClick={() => { if (!playing && idx >= pod.episodes.length - 1 && !cur) setIdx(0); setPlaying((p) => !p); }} aria-label={playing ? 'Pause' : 'Play'} className="w-16 h-16 rounded-full bg-white text-[#05060b] flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition shadow-xl">{playing ? <Pause size={26} /> : <Play size={26} className="ml-0.5" />}</button>
              <button onClick={() => jump(idx + 1)} aria-label="Next" className="w-11 h-11 rounded-full bg-white/[0.07] hover:bg-white/[0.13] flex items-center justify-center cursor-pointer"><SkipForward size={18} /></button>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[13px]">
              <label className="tool-pill !px-3">Speed
                <select value={rate} onChange={(e) => setRate(Number(e.target.value))} className="bg-transparent outline-none cursor-pointer" aria-label="Speed">{[0.8, 1, 1.15, 1.3, 1.5].map((r) => <option key={r} value={r} className="bg-[#0d1120]">{r}x</option>)}</select>
              </label>
              <button onClick={() => setShowList((v) => !v)} className={`tool-pill ${showList ? '!bg-white !text-[#05060b]' : ''}`}><ListMusic size={14} /> Transcript</button>
              {onSaveToNotes && <button onClick={saveNote} className="tool-pill"><Bookmark size={14} /> Save</button>}
              <button onClick={transcriptPdf} className="tool-pill"><Download size={14} /> PDF</button>
              <button onClick={() => { stop(); setPlaying(false); setPod(null); }} className="tool-pill"><Sparkles size={14} /> New episode</button>
            </div>

            {showList && (
              <div ref={listRef} className="mt-4 max-h-64 overflow-y-auto rounded-2xl border border-white/10 divide-y divide-white/[0.06]">
                {pod.episodes.map((e, k) => (
                  <button key={k} data-i={k} onClick={() => { jump(k); setPlaying(true); }} className={`w-full text-left px-4 py-3 cursor-pointer transition ${k === idx ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'}`}>
                    <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: /maya/i.test(e.speaker) ? '#b9a6ff' : '#8fb0ff' }}>{e.speaker}</span>
                    <span className="block text-[13.5px] text-slate-300 leading-snug">{e.dialogue}</span>
                  </button>
                ))}
              </div>
            )}
            {!('speechSynthesis' in window) && <p className="mt-3 text-center text-xs text-amber-200">This browser cannot read aloud. You can still read the transcript.</p>}
          </div>
        )}
      </div>
    </div>
  );
};
