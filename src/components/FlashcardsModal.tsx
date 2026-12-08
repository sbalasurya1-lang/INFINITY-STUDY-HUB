import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { friendlyError } from '../lib/friendlyError';
import { X, Layers, ChevronLeft, ChevronRight, Sparkles, Volume2, Paperclip, FileText, Download, Shuffle, RotateCcw, Loader2, Check, Repeat2 } from 'lucide-react';
import { useScrollLock } from '../hooks/useScrollLock';
import { showToast } from '../lib/emailUtils';
import { formatTextbookMath } from '../lib/textbookMathFormatter';

interface Flashcard { id: string; subject: string; topic: string; question: string; answer: string; tip?: string }
interface Props { isOpen: boolean; onClose: () => void; selectedGrade: string }

const SUBJECTS = ['Mathematics', 'Science', 'Social Science', 'English', 'Physics', 'Chemistry', 'Biology', 'Computer Science'];
const QUICK: Record<string, string[]> = {
  Mathematics: ['Quadratic equations', 'Triangles', 'Linear equations', 'Fractions'],
  Science: ['Photosynthesis', 'Electric circuits', 'Acids, bases and salts', 'Force and motion'],
  'Social Science': ['Nationalism in India', 'Resources and development', 'Democracy', 'The French Revolution'],
  English: ['Parts of speech', 'Tenses', 'Letter writing'],
  Physics: ["Newton's laws", 'Light and reflection'], Chemistry: ['Periodic table', 'Chemical reactions'], Biology: ['Life processes', 'Heredity'], 'Computer Science': ['Python basics', 'Networks'],
};
const KEY = 'infinity_flashcards_deck_v2';

export const FlashcardsModal: React.FC<Props> = ({ isOpen, onClose, selectedGrade }) => {
  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState('Science');
  const [count, setCount] = useState(10);
  const [deckTitle, setDeckTitle] = useState('');
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [order, setOrder] = useState<number[]>([]);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [file, setFile] = useState<{ name: string; mimeType: string; data: string } | null>(null);
  const [onlyMissed, setOnlyMissed] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useScrollLock(isOpen);

  // restore the last deck
  useEffect(() => {
    if (!isOpen) return;
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d?.cards?.length && cards.length === 0) { setCards(d.cards); setDeckTitle(d.title || ''); setOrder(d.cards.map((_: any, k: number) => k)); }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const visible = useMemo(() => order.map((k) => cards[k]).filter((c) => c && (!onlyMissed || !known.has(c.id))), [order, cards, onlyMissed, known]);
  const card = visible[Math.min(i, Math.max(0, visible.length - 1))];

  const go = useCallback((d: number) => {
    if (!visible.length) return;
    setFlipped(false);
    setI((p) => (p + d + visible.length) % visible.length);
  }, [visible.length]);

  const mark = useCallback((ok: boolean) => {
    if (!card) return;
    setKnown((p) => { const n = new Set(p); if (ok) n.add(card.id); else n.delete(card.id); return n; });
    if (!onlyMissed || !ok) go(1); else setFlipped(false);
  }, [card, go, onlyMissed]);

  useEffect(() => {
    if (!isOpen || !cards.length) return;
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped((f) => !f); }
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [isOpen, cards.length, go, onClose]);

  if (!isOpen) return null;

  const pickFile = (f?: File | null) => {
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) { showToast('Please choose a file under 8MB.', 'error'); return; }
    const r = new FileReader();
    r.onload = () => setFile({ name: f.name, mimeType: f.type || 'application/pdf', data: String(r.result).split(',')[1] });
    r.readAsDataURL(f);
  };

  const make = async () => {
    if (!topic.trim() && !file) return;
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/flashcards/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic, grade: selectedGrade, subject, count, attachment: file }) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d?.error || 'Could not make the deck.');
      const list: Flashcard[] = d.cards.map((c: any, k: number) => ({ id: `c${Date.now()}_${k}`, subject, topic: c.topic, question: c.question, answer: c.answer, tip: c.tip }));
      setCards(list); setOrder(list.map((_, k) => k)); setDeckTitle(d.title); setI(0); setFlipped(false); setKnown(new Set()); setOnlyMissed(false); setFile(null);
      try { localStorage.setItem(KEY, JSON.stringify({ title: d.title, cards: list })); } catch {}
    } catch (e: any) { setError(friendlyError(e)); }
    finally { setBusy(false); }
  };

  const shuffle = () => {
    setOrder((o) => { const a = [...o]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; });
    setI(0); setFlipped(false);
  };
  const speak = (t: string) => { try { window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(t)); } catch {} };
  const pdf = async () => {
    const { generateFlashcardsPdf } = await import('../lib/pdfUtils');
    generateFlashcardsPdf(cards.map((c) => ({ ...c })), selectedGrade, subject);
  };
  const newDeck = () => { setCards([]); setOrder([]); setKnown(new Set()); setI(0); setFlipped(false); try { localStorage.removeItem(KEY); } catch {} };

  const pct = cards.length ? Math.round((known.size / cards.length) * 100) : 0;
  const done = cards.length > 0 && known.size === cards.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#03040a]/80 backdrop-blur-xl" onClick={onClose} role="dialog" aria-modal="true" aria-label="Flashcards">
      <div className="relative w-full max-w-3xl max-h-[94vh] overflow-y-auto rounded-[2rem] border border-white/10 bg-[#080b17] text-white shadow-[0_40px_120px_-20px_rgba(91,140,255,.35)]" onClick={(e) => e.stopPropagation()}>
        <div className="pointer-events-none absolute inset-0 rounded-[2rem]" style={{ background: 'radial-gradient(55% 40% at 50% 0%, rgba(91,140,255,.18), transparent 70%)' }} />
        <div className="relative flex items-center justify-between px-5 sm:px-7 pt-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#5b8cff] to-[#9b7bff] flex items-center justify-center"><Layers size={19} /></span>
            <div><h2 className="font-semibold tracking-tight leading-tight">{deckTitle || 'Flashcards'}</h2><p className="text-[12px] text-slate-500">{cards.length ? `${known.size} of ${cards.length} learned` : `${selectedGrade} · active recall`}</p></div>
          </div>
          <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center cursor-pointer"><X size={17} /></button>
        </div>

        {!cards.length ? (
          <div className="relative p-5 sm:p-7 space-y-5">
            <div className="text-center pt-2">
              <h3 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em]">What do you want to remember?</h3>
              <p className="mt-1.5 text-slate-400 text-sm">Type a topic or upload your notes. You get a deck of cards you can flip and test yourself with.</p>
            </div>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && make()} placeholder="e.g. Photosynthesis" aria-label="Topic" className="studio-input !py-3.5 !text-base !rounded-2xl" />
            <div className="flex flex-wrap gap-1.5 justify-center">
              {(QUICK[subject] || []).map((q) => <button key={q} onClick={() => setTopic(q)} className="text-[12px] px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.11] border border-white/10 text-slate-300 cursor-pointer transition">{q}</button>)}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="studio-label" htmlFor="fc-sub">Subject</label><select id="fc-sub" value={subject} onChange={(e) => setSubject(e.target.value)} className="studio-input">{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="studio-label" htmlFor="fc-n">Cards</label><select id="fc-n" value={count} onChange={(e) => setCount(Number(e.target.value))} className="studio-input">{[6, 10, 15, 20, 30].map((n) => <option key={n} value={n}>{n} cards</option>)}</select></div>
            </div>
            <input ref={fileRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ''; }} />
            {file ? (
              <div className="flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2 text-[13px]"><FileText size={15} className="text-[#8fb0ff]" /><span className="truncate flex-1">{file.name}</span><button onClick={() => setFile(null)} aria-label="Remove file" className="text-slate-400 hover:text-white cursor-pointer"><X size={15} /></button></div>
            ) : (
              <button onClick={() => fileRef.current?.click()} className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 hover:border-[#5b8cff]/60 py-3 text-[13px] text-slate-400 hover:text-white cursor-pointer transition"><Paperclip size={15} /> Use my own notes (photo or PDF)</button>
            )}
            <button onClick={make} disabled={busy || (!topic.trim() && !file)} className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#5b8cff] to-[#9b7bff] font-semibold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 cursor-pointer transition">
              {busy ? <><Loader2 size={18} className="animate-spin" /> Making your deck…</> : <><Sparkles size={18} /> Make my deck</>}
            </button>
            {error && <p role="alert" className="text-[13px] text-amber-200 bg-amber-500/10 border border-amber-400/25 rounded-xl px-3 py-2">{error}</p>}
          </div>
        ) : (
          <div className="relative p-5 sm:p-7">
            <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden" aria-label={`${pct}% learned`}><div className="h-full rounded-full bg-gradient-to-r from-[#5b8cff] to-[#2dd4bf] transition-all duration-500" style={{ width: `${pct}%` }} /></div>

            {done ? (
              <div className="py-14 text-center">
                <div className="text-5xl">🎉</div>
                <h3 className="mt-3 text-2xl font-semibold">You know all {cards.length} cards</h3>
                <p className="text-slate-400 text-sm mt-1">Come back tomorrow and try again. That is how memory sticks.</p>
                <div className="mt-6 flex justify-center gap-2"><button onClick={() => { setKnown(new Set()); setI(0); setFlipped(false); }} className="h-11 px-5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] cursor-pointer inline-flex items-center gap-2 text-sm"><RotateCcw size={15} /> Study again</button><button onClick={newDeck} className="h-11 px-5 rounded-xl bg-[#5b8cff] hover:bg-[#6f9bff] cursor-pointer text-sm font-semibold">New deck</button></div>
              </div>
            ) : card ? (
              <>
                <div className="mt-6 [perspective:1400px]">
                  <button onClick={() => setFlipped((f) => !f)} className="relative block w-full h-[320px] sm:h-[360px] cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8fb0ff]/60 rounded-[1.75rem]" aria-label="Flip card" style={{ transformStyle: 'preserve-3d', transition: 'transform .7s cubic-bezier(.2,.8,.2,1)', transform: flipped ? 'rotateY(180deg)' : 'none' }}>
                    <div className="absolute inset-0 rounded-[1.75rem] p-7 sm:p-9 flex flex-col border border-white/12 bg-gradient-to-br from-[#16204a] to-[#0d1226] shadow-2xl" style={{ backfaceVisibility: 'hidden' }}>
                      <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8fb0ff]">{card.topic}</span>
                      <p className="flex-1 flex items-center text-xl sm:text-[1.65rem] leading-snug font-medium tracking-tight">{formatTextbookMath(card.question)}</p>
                      <span className="text-[12px] text-slate-500">Tap or press Space to flip</span>
                    </div>
                    <div className="absolute inset-0 rounded-[1.75rem] p-7 sm:p-9 flex flex-col border border-[#2dd4bf]/30 bg-gradient-to-br from-[#0c2f33] to-[#0a1418] shadow-2xl overflow-y-auto" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                      <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#2dd4bf]">Answer</span>
                      <p className="flex-1 flex items-center whitespace-pre-line text-lg sm:text-xl leading-relaxed">{formatTextbookMath(card.answer)}</p>
                      {card.tip && <p className="mt-3 text-[13px] text-amber-200/90 bg-amber-400/10 border border-amber-300/20 rounded-xl px-3 py-2"><b>Tip:</b> {card.tip}</p>}
                    </div>
                  </button>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2">
                  <button onClick={() => go(-1)} aria-label="Previous card" className="w-11 h-11 rounded-full bg-white/[0.07] hover:bg-white/[0.13] flex items-center justify-center cursor-pointer"><ChevronLeft size={20} /></button>
                  <div className="flex items-center gap-2">
                    <button onClick={() => mark(false)} className="h-11 px-4 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-200 hover:bg-rose-500/25 cursor-pointer inline-flex items-center gap-1.5 text-sm font-medium"><Repeat2 size={15} /> Again</button>
                    <span className="text-[13px] text-slate-500 tabular-nums">{Math.min(i, visible.length - 1) + 1} / {visible.length}</span>
                    <button onClick={() => mark(true)} className="h-11 px-4 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 hover:bg-emerald-500/25 cursor-pointer inline-flex items-center gap-1.5 text-sm font-medium"><Check size={15} /> Got it</button>
                  </div>
                  <button onClick={() => go(1)} aria-label="Next card" className="w-11 h-11 rounded-full bg-white/[0.07] hover:bg-white/[0.13] flex items-center justify-center cursor-pointer"><ChevronRight size={20} /></button>
                </div>
              </>
            ) : (
              <p className="py-12 text-center text-slate-400">Nothing left to review here.</p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[13px]">
              <button onClick={() => card && speak(flipped ? card.answer : card.question)} className="tool-pill"><Volume2 size={14} /> Listen</button>
              <button onClick={shuffle} className="tool-pill"><Shuffle size={14} /> Shuffle</button>
              <button onClick={() => { setOnlyMissed((v) => !v); setI(0); setFlipped(false); }} className={`tool-pill ${onlyMissed ? '!bg-white !text-[#05060b]' : ''}`}><Repeat2 size={14} /> Only missed</button>
              <button onClick={pdf} className="tool-pill"><Download size={14} /> PDF</button>
              <button onClick={newDeck} className="tool-pill"><Sparkles size={14} /> New deck</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
