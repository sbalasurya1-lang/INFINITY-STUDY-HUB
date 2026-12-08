import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Eye, Film, Flame, Lightbulb, X } from 'lucide-react';
import { showToast } from '../lib/emailUtils';
import { useGamification } from '../context/GamificationContext';
import { parseReaderFile } from '../lib/reader/pdf';
import { buildDoc, detectLang, estimateMinutes, pickRelevantPages } from '../lib/reader/text';
import { ReaderPlayer, speechSupported } from '../lib/reader/speech';
import type { PlayerState } from '../lib/reader/speech';
import { SAMPLE_DOC } from '../lib/reader/sample';
import { readerApi } from '../lib/reader/api';
import {
  addReadingSeconds, computeStreak, forgetRecent, getChosen, getNotes, getProgress, getRecent, getSettings, getStats,
  loadStoredDoc, saveChosen, saveNotes, saveProgress, saveSettings, saveStoredDoc, STREAK_MINUTES, touchRecent,
} from '../lib/reader/store';
import type { StoredDoc } from '../lib/reader/store';
import type { FunFact, ReaderDoc, ReaderNote, ReaderSettings, RecentDoc, SentenceItem } from '../lib/reader/types';
import { UploadScreen } from './reader/UploadScreen';
import { ReadingStage } from './reader/ReadingStage';
import { PlayerBar } from './reader/PlayerBar';
import { ToughPanel } from './reader/ToughPanel';
import { SettingsPanel } from './reader/SettingsPanel';
import { StudyPanel } from './reader/StudyPanel';
import { ListenOnly } from './reader/ListenOnly';

type Panel = null | 'tough' | 'study' | 'settings';

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const BREAK_AFTER_SECONDS = 20 * 60;

const optsFrom = (s: ReaderSettings) => ({ mode: s.voiceMode, rate: s.rate, voiceURI: s.voiceURI, aiVoice: s.aiVoice });

export const PdfReaderView: React.FC<{ onExplainAsVideo?: () => void }> = ({ onExplainAsVideo }) => {
  const { addXP, addQuizCompletionXp } = useGamification();

  /* ───────── state ───────── */
  const [settings, setSettings] = useState<ReaderSettings>(getSettings);
  const [doc, setDoc] = useState<ReaderDoc | null>(null);
  const [current, setCurrent] = useState(0);
  const [playState, setPlayState] = useState<PlayerState>('idle');
  const [word, setWord] = useState<{ flat: number; start: number; end: number } | null>(null);
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [auto, setAuto] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<ReaderNote[]>([]);
  const [recent, setRecent] = useState<RecentDoc[]>(getRecent);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState('');
  const [panel, setPanel] = useState<Panel>(null);
  const [studyTab, setStudyTab] = useState<'summary' | 'quiz'>('summary');
  const [listenOnly, setListenOnly] = useState(false);
  const [finished, setFinished] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [fact, setFact] = useState<FunFact | null>(null);
  const [breakDue, setBreakDue] = useState(false);
  const [breakLeft, setBreakLeft] = useState(20);
  const [stats, setStats] = useState(() => computeStreak(getStats()));

  /* ───────── refs the player reads (so callbacks never go stale) ───────── */
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const docRef = useRef(doc);
  docRef.current = doc;
  const currentRef = useRef(current);
  currentRef.current = current;
  const display = useMemo(() => ({ ...(settings.autoSimplify ? auto : {}), ...chosen }), [settings.autoSimplify, auto, chosen]);
  const displayRef = useRef(display);
  displayRef.current = display;
  const playStateRef = useRef(playState);
  playStateRef.current = playState;
  const playerRef = useRef<ReaderPlayer | null>(null);
  const wasPlayingRef = useRef(false);
  const requestedRef = useRef(new Set<string>());
  const factPagesRef = useRef(new Set<number>());
  const prevPageRef = useRef(0);
  const lastActiveRef = useRef(Date.now());
  const pendingSecRef = useRef(0);
  const breakSecRef = useRef(0);
  const xpDayRef = useRef('');

  const total = doc?.flat.length ?? 0;
  const sentence: SentenceItem | undefined = doc?.flat[current];
  const page = sentence?.page ?? 1;
  const pageObj = doc?.pages[page - 1];

  /* ───────── settings ───────── */
  const changeSettings = useCallback((patch: Partial<ReaderSettings>) => {
    const next = { ...settingsRef.current, ...patch };
    settingsRef.current = next;
    setSettings(next);
    saveSettings(next);
  }, []);

  useEffect(() => {
    playerRef.current?.setOptions(optsFrom(settings));
  }, [settings.voiceMode, settings.rate, settings.voiceURI, settings.aiVoice]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ───────── the player ───────── */
  useEffect(() => {
    const player = new ReaderPlayer(
      {
        getItem: (flat) => {
          const s = docRef.current?.flat[flat];
          return s ? { text: displayRef.current[s.id] ?? s.text, heading: s.heading } : null;
        },
        onSentence: (flat) => {
          setCurrent(flat);
          setWord(null);
        },
        onWord: (flat, start, end) => setWord({ flat, start, end }),
        onState: (s) => setPlayState(s),
        onEnd: () => {
          setFinished(true);
          setWord(null);
        },
        onError: (message, useSystemVoice) => {
          showToast(message, 'error');
          if (useSystemVoice && speechSupported()) {
            changeSettings({ voiceMode: 'system' });
            const next = settingsRef.current;
            player.setOptions(optsFrom(next));
            player.play(currentRef.current);
          }
        },
      },
      optsFrom(settingsRef.current)
    );
    playerRef.current = player;
    if (!speechSupported() && settingsRef.current.voiceMode === 'system') changeSettings({ voiceMode: 'ai' });
    void player.refreshVoices().then(setVoices);
    return () => {
      player.destroy();
      playerRef.current = null;
    };
  }, [changeSettings]);

  /* ───────── opening a file ───────── */
  const openStored = useCallback((stored: StoredDoc) => {
    const built = buildDoc({ id: stored.id, title: stored.title, fileName: stored.fileName, createdAt: stored.createdAt }, stored.pageTexts);
    if (built.flat.length === 0) {
      setError('No readable sentences were found in this file.');
      return;
    }
    playerRef.current?.stop();
    const saved = getProgress(built.id);
    const start = clamp(saved?.flat ?? 0, 0, built.flat.length - 1);
    requestedRef.current = new Set();
    factPagesRef.current = new Set();
    prevPageRef.current = built.flat[start].page;
    setDoc(built);
    setCurrent(start);
    setWord(null);
    setChosen(getChosen(built.id));
    setAuto({});
    setNotes(getNotes(built.id));
    setFinished(false);
    setPanel(null);
    setFact(null);
    setError('');
    setRecent(
      touchRecent({ id: built.id, title: built.title, fileName: built.fileName, pageCount: built.pageCount, words: built.totalWords, createdAt: built.createdAt, openedAt: Date.now() })
    );
    if (saved && start > 0) showToast(`Continuing from page ${built.flat[start].page}.`, 'info');
  }, []);

  const handleFile = useCallback(
    async (file: File) => {
      setBusy(true);
      setError('');
      setProgress(null);
      try {
        const parsed = await parseReaderFile(file, (done, totalPages) => setProgress({ done, total: totalPages }));
        const stored: StoredDoc = { id: parsed.id, title: parsed.title, fileName: parsed.fileName, createdAt: Date.now(), pageTexts: parsed.pageTexts };
        await saveStoredDoc(stored);
        openStored(stored);
      } catch (e: any) {
        setError(e?.message || 'This file could not be opened.');
      } finally {
        setBusy(false);
        setProgress(null);
      }
    },
    [openStored]
  );

  const handleSample = useCallback(async () => {
    const stored: StoredDoc = { ...SAMPLE_DOC, createdAt: Date.now() };
    await saveStoredDoc(stored);
    openStored(stored);
  }, [openStored]);

  const handleOpenRecent = useCallback(
    async (id: string) => {
      setBusy(true);
      setError('');
      const stored = await loadStoredDoc(id);
      setBusy(false);
      if (!stored) {
        setError('That file is no longer saved on this device. Please upload it again.');
        setRecent(await forgetRecent(id));
        return;
      }
      openStored(stored);
    },
    [openStored]
  );

  const closeDoc = useCallback(() => {
    playerRef.current?.stop();
    setDoc(null);
    setPanel(null);
    setListenOnly(false);
    setRecent(getRecent());
  }, []);

  /* ───────── playback controls ───────── */
  const toggle = useCallback(() => {
    const p = playerRef.current;
    if (!p || !docRef.current) return;
    const st = playStateRef.current;
    if (st === 'playing' || st === 'loading') p.pause();
    else if (st === 'paused') p.resume();
    else {
      setFinished(false);
      const at = currentRef.current >= docRef.current.flat.length - 1 && finished ? 0 : currentRef.current;
      p.play(at);
    }
  }, [finished]);

  const goTo = useCallback((flat: number) => {
    const d = docRef.current;
    if (!d) return;
    const target = clamp(flat, 0, d.flat.length - 1);
    setCurrent(target);
    setWord(null);
    setFinished(false);
    const st = playStateRef.current;
    if (st === 'playing' || st === 'loading') playerRef.current?.play(target);
    else if (st === 'paused') playerRef.current?.stop();
  }, []);

  const prev = useCallback(() => goTo(currentRef.current - 1), [goTo]);
  const next = useCallback(() => goTo(currentRef.current + 1), [goTo]);

  const goToPage = useCallback(
    (n: number) => {
      const d = docRef.current;
      if (!d) return;
      const p = clamp(n, 1, d.pageCount);
      let at = -1;
      for (let i = p - 1; i < d.pages.length; i += 1) {
        if (d.pages[i].sentences.length > 0) {
          at = d.pages[i].sentences[0].flat;
          break;
        }
      }
      if (at >= 0) goTo(at);
    },
    [goTo]
  );

  const setRate = useCallback((rate: number) => changeSettings({ rate }), [changeSettings]);

  /* ───────── tough sentences ───────── */
  const openHard = useCallback(() => {
    const st = playStateRef.current;
    wasPlayingRef.current = st === 'playing' || st === 'loading';
    if (wasPlayingRef.current) playerRef.current?.pause();
    setListenOnly(false);
    setPanel('tough');
  }, []);

  const closeTough = useCallback(() => {
    playerRef.current?.stopPreview();
    setPanel(null);
    if (wasPlayingRef.current) {
      wasPlayingRef.current = false;
      playerRef.current?.play(currentRef.current);
    }
  }, []);

  const chooseSimpler = useCallback(
    (text: string) => {
      const d = docRef.current;
      const s = d?.flat[currentRef.current];
      if (!d || !s) return;
      playerRef.current?.stopPreview();
      const nextChosen = { ...chosen, [s.id]: text };
      setChosen(nextChosen);
      saveChosen(d.id, nextChosen);
      displayRef.current = { ...displayRef.current, [s.id]: text };
      setPanel(null);
      showToast('Got it. This sentence will be read in the simpler words.', 'success');
      if (wasPlayingRef.current) {
        wasPlayingRef.current = false;
        playerRef.current?.play(s.flat);
      }
    },
    [chosen]
  );

  const useOriginal = useCallback(() => {
    const d = docRef.current;
    const s = d?.flat[currentRef.current];
    if (!d || !s) return;
    const nextChosen = { ...chosen };
    delete nextChosen[s.id];
    setChosen(nextChosen);
    saveChosen(d.id, nextChosen);
    setAuto((a) => {
      const copy = { ...a };
      delete copy[s.id];
      return copy;
    });
    setPanel(null);
  }, [chosen]);

  /* ───────── notes ───────── */
  const addNote = useCallback(() => {
    const d = docRef.current;
    const s = d?.flat[currentRef.current];
    if (!d || !s) return;
    const note: ReaderNote = { id: `${Date.now()}`, flat: s.flat, page: s.page, text: '', quote: s.text.slice(0, 240), createdAt: Date.now() };
    const nextNotes = [note, ...getNotes(d.id)];
    saveNotes(d.id, nextNotes);
    setNotes(nextNotes);
    showToast('Saved to your notes.', 'success');
  }, []);

  const deleteNote = useCallback((id: string) => {
    const d = docRef.current;
    if (!d) return;
    const nextNotes = getNotes(d.id).filter((n) => n.id !== id);
    saveNotes(d.id, nextNotes);
    setNotes(nextNotes);
  }, []);

  /* ───────── background work while reading ───────── */

  // remember the place in the document
  useEffect(() => {
    if (!doc || !sentence) return;
    const t = window.setTimeout(() => saveProgress(doc.id, { flat: current, page: sentence.page, updatedAt: Date.now() }), 700);
    return () => window.clearTimeout(t);
  }, [doc, current, sentence]);

  // quietly prepare simpler versions of hard sentences coming up, so the voice never waits for them
  useEffect(() => {
    if (!doc || !settings.autoSimplify) return;
    const upcoming: Array<{ id: string; text: string }> = [];
    for (let i = current; i < Math.min(doc.flat.length, current + 16) && upcoming.length < 6; i += 1) {
      const s = doc.flat[i];
      if (s.tough && !s.heading && !requestedRef.current.has(s.id) && !chosen[s.id]) upcoming.push({ id: s.id, text: s.text });
    }
    if (upcoming.length === 0) return;
    upcoming.forEach((u) => requestedRef.current.add(u.id));
    readerApi
      .simplifyBatch(upcoming)
      .then((res) => setAuto((a) => ({ ...a, ...res })))
      .catch(() => upcoming.forEach((u) => requestedRef.current.delete(u.id)));
  }, [doc, current, settings.autoSimplify, chosen]);

  // a fun fact after a page has been read
  useEffect(() => {
    const d = docRef.current;
    if (!d || !sentence) return;
    const before = prevPageRef.current;
    prevPageRef.current = sentence.page;
    if (!settings.funFacts || playState !== 'playing' || before === 0 || sentence.page !== before + 1) return;
    if (factPagesRef.current.has(before)) return;
    const text = d.pages[before - 1]?.text ?? '';
    if (text.replace(/\s/g, '').length < 300) return;
    factPagesRef.current.add(before);
    readerApi
      .funFact(text.slice(0, 5000))
      .then((f) => f.fact && setFact(f))
      .catch(() => undefined);
  }, [sentence?.page]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!fact) return;
    const t = window.setTimeout(() => setFact(null), 16000);
    return () => window.clearTimeout(t);
  }, [fact]);

  // reading time, daily streak, and the eye-rest reminder
  useEffect(() => {
    const mark = () => {
      lastActiveRef.current = Date.now();
    };
    window.addEventListener('pointerdown', mark);
    window.addEventListener('keydown', mark);
    window.addEventListener('scroll', mark, { passive: true });
    const flush = () => {
      if (pendingSecRef.current > 0) {
        addReadingSeconds(pendingSecRef.current);
        pendingSecRef.current = 0;
        const s = computeStreak(getStats());
        setStats(s);
        if (s.today >= STREAK_MINUTES && xpDayRef.current !== todayKey()) {
          xpDayRef.current = todayKey();
          addXP(10, `reader_${todayKey()}:📖 Read for ${STREAK_MINUTES} minutes (+10 XP)`);
        }
      }
    };
    const id = window.setInterval(() => {
      if (document.hidden || !docRef.current) return;
      const listening = playStateRef.current === 'playing';
      if (!listening && Date.now() - lastActiveRef.current > 60_000) return;
      pendingSecRef.current += 1;
      breakSecRef.current += 1;
      if (pendingSecRef.current >= 15) flush();
      if (breakSecRef.current >= BREAK_AFTER_SECONDS && settingsRef.current.breakReminder) {
        breakSecRef.current = 0;
        setBreakLeft(20);
        setBreakDue(true);
      }
    }, 1000);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('pointerdown', mark);
      window.removeEventListener('keydown', mark);
      window.removeEventListener('scroll', mark);
      flush();
    };
  }, [addXP]);

  useEffect(() => {
    if (!breakDue || breakLeft <= 0) return;
    const t = window.setTimeout(() => setBreakLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [breakDue, breakLeft]);

  // keep the phone screen awake while listening
  useEffect(() => {
    if (playState !== 'playing') return;
    let lock: { release: () => Promise<void> } | null = null;
    let cancelled = false;
    (navigator as any).wakeLock?.request?.('screen').then((l: any) => {
      if (cancelled) void l.release();
      else lock = l;
    }).catch(() => undefined);
    return () => {
      cancelled = true;
      void lock?.release().catch(() => undefined);
    };
  }, [playState]);

  // keyboard shortcuts
  useEffect(() => {
    if (!doc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      const typing = !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
      if (typing) return;
      const onButton = !!el && (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button' || el.getAttribute('role') === 'tab');
      if (e.key === ' ' && !onButton) {
        e.preventDefault();
        toggle();
      } else if (e.key === 'ArrowRight' && !panel) {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft' && !panel) {
        e.preventDefault();
        prev();
      } else if ((e.key === 't' || e.key === 'T') && !panel) {
        openHard();
      } else if (e.key === 'Escape' && panel && panel !== 'tough') {
        setPanel(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doc, panel, toggle, next, prev, openHard]);

  const openSettings = useCallback(() => {
    setPanel('settings');
    void playerRef.current?.refreshVoices().then(setVoices);
  }, []);

  /* ───────── screens ───────── */
  if (!doc || !sentence || !pageObj) {
    return (
      <UploadScreen busy={busy} progress={progress} error={error} recent={recent} onFile={handleFile} onSample={handleSample} onOpenRecent={handleOpenRecent} onForget={async (id) => setRecent(await forgetRecent(id))} />
    );
  }

  const wordsLeft = doc.flat.slice(current).reduce((n, s) => n + s.words, 0);
  const minutesLeft = estimateMinutes(wordsLeft, settings.rate);
  const spokenText = display[sentence.id] ?? sentence.text;
  const isPlaying = playState === 'playing' || playState === 'loading';
  const before = doc.flat[current - 1]?.text ?? '';
  const after = doc.flat[current + 1]?.text ?? '';

  return (
    <div className="px-3 sm:px-6 pt-2 pb-6">
      <header className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={closeDoc} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-2 text-sm font-semibold text-[#c5cdf0] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff]">
          <ArrowLeft className="h-4 w-4" /> My files
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-extrabold text-white">{doc.title}</h2>
          <p className="text-xs text-[#8c93ad]">{doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'}, about {estimateMinutes(doc.totalWords, settings.rate)} min to listen</p>
        </div>

        <div className="flex items-center gap-2 text-sm text-[#c5cdf0]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1.5" title={`Reading ${STREAK_MINUTES} minutes a day keeps the streak`}>
            <Flame className="h-4 w-4 text-amber-300" /> {stats.streak} {stats.streak === 1 ? 'day' : 'days'}
          </span>
          <span className="hidden sm:inline rounded-full bg-white/[0.06] px-3 py-1.5">{stats.today} min today</span>
          {onExplainAsVideo && (
            <button
              type="button"
              onClick={() => {
                const text = (pageObj?.text || '').replace(/\s+/g, ' ').trim();
                if (text.length < 40) { showToast('This page has too little text to explain as a video.', 'info'); return; }
                try { sessionStorage.setItem('ish_story_seed', JSON.stringify({ topic: `${doc.title}, page ${page}`, source: text.slice(0, 3500) })); } catch { /* storage unavailable */ }
                playerRef.current?.stop();
                onExplainAsVideo();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#5a74f0]/25 px-3.5 py-1.5 font-bold text-[#c9d4ff] hover:bg-[#5a74f0]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff]"
              title="Turn this page into a narrated animated video"
            >
              <Film className="h-4 w-4" /> Explain this page as a video
            </button>
          )}
          <div className="inline-flex items-center rounded-full bg-white/[0.06]">
            <button type="button" onClick={() => goToPage(page - 1)} disabled={page <= 1} aria-label="Previous page" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff]"><ChevronLeft className="h-4 w-4" /></button>
            <label className="sr-only" htmlFor="reader-page">Go to page</label>
            <input id="reader-page" type="number" min={1} max={doc.pageCount} value={page} onChange={(e) => e.target.value && goToPage(Number(e.target.value))} className="w-12 bg-transparent text-center font-bold text-white [appearance:textfield] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff] rounded" />
            <button type="button" onClick={() => goToPage(page + 1)} disabled={page >= doc.pageCount} aria-label="Next page" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff]"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </header>

      {breakDue && (
        <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-300/40 bg-emerald-400/10 px-4 py-3 text-emerald-100">
          <Eye className="h-5 w-5 shrink-0" />
          <p className="min-w-0 flex-1 text-sm leading-relaxed">
            <span className="font-bold">Rest your eyes.</span> Look at something far away for {breakLeft > 0 ? `${breakLeft} more seconds` : 'a moment. Done.'} You can keep listening.
          </p>
          <button type="button" onClick={() => setListenOnly(true)} className="rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-bold hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Listen with eyes closed</button>
          <button type="button" onClick={() => setBreakDue(false)} className="rounded-full bg-emerald-400/25 px-3.5 py-1.5 text-sm font-bold hover:bg-emerald-400/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">{breakLeft > 0 ? 'Skip' : 'Back to reading'}</button>
        </div>
      )}

      {fact && (
        <aside className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-300/35 bg-amber-300/10 px-4 py-3 text-amber-50">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <p className="min-w-0 flex-1 text-sm leading-relaxed"><span className="font-bold">Did you know?</span> {fact.fact}</p>
          <button type="button" onClick={() => setFact(null)} aria-label="Dismiss" className="grid h-7 w-7 place-items-center rounded-full hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><X className="h-4 w-4" /></button>
        </aside>
      )}

      <ReadingStage page={pageObj} settings={settings} current={current} playing={isPlaying} word={word} display={display} onSelect={(s) => goTo(s.flat)} />

      {finished && (
        <div className="mt-4 rounded-2xl border border-white/12 bg-white/[0.05] p-5 text-center">
          <p className="text-lg font-extrabold text-white">You reached the end.</p>
          <p className="mt-1 text-sm text-[#aab3d6]">Test what stayed with you.</p>
          <div className="mt-3 flex justify-center gap-2">
            <button type="button" onClick={() => { setStudyTab('quiz'); setPanel('study'); }} className="rounded-full bg-[#5a74f0] px-5 py-2 text-sm font-bold text-white hover:bg-[#6e86ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Quiz me on this page</button>
            <button type="button" onClick={() => goTo(0)} className="rounded-full bg-white/10 px-5 py-2 text-sm font-bold text-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Start again</button>
          </div>
        </div>
      )}

      <p className="mt-3 text-center text-xs" style={{ color: '#7f88aa' }}>
        Tap any sentence to start from there. Sentences with a dotted line may be hard. Press T when one is too hard.
      </p>

      <div className="h-6" />
      <PlayerBar
        state={playState}
        rate={settings.rate}
        current={current}
        total={total}
        page={page}
        pageCount={doc.pageCount}
        minutesLeft={minutesLeft}
        onToggle={toggle}
        onPrev={prev}
        onNext={next}
        onRate={setRate}
        onHard={openHard}
        onStudy={() => { setStudyTab('summary'); setPanel(panel === 'study' ? null : 'study'); }}
        onSettings={() => (panel === 'settings' ? setPanel(null) : openSettings())}
        onListenOnly={() => setListenOnly(true)}
      />

      {panel === 'tough' && (
        <ToughPanel
          key={sentence.id}
          sentence={sentence}
          before={before}
          after={after}
          title={doc.title}
          language={settings.language}
          usingSimpler={display[sentence.id] !== undefined}
          onLanguage={(code) => changeSettings({ language: code })}
          onPreview={(text, done) => playerRef.current?.preview(text, detectLang(text), done)}
          onStopPreview={() => playerRef.current?.stopPreview()}
          onChoose={chooseSimpler}
          onUseOriginal={useOriginal}
          onClose={closeTough}
        />
      )}
      {panel === 'settings' && <SettingsPanel settings={settings} voices={voices} onChange={changeSettings} onClose={() => setPanel(null)} />}
      {panel === 'study' && (
        <StudyPanel
          key={studyTab}
          page={page}
          pageText={pageObj.text.slice(0, 14000)}
          askContext={(q) => pickRelevantPages(doc, q, page).text}
          notes={notes}
          canAddNote
          onAddNote={addNote}
          onDeleteNote={deleteNote}
          onJumpToNote={(n) => { setPanel(null); goTo(n.flat); }}
          onQuizDone={(totalQ, correct) => addQuizCompletionXp(totalQ, correct, doc.title)}
          startTab={studyTab}
          onClose={() => setPanel(null)}
        />
      )}

      {listenOnly && (
        <ListenOnly text={spokenText} state={playState} page={page} pageCount={doc.pageCount} onToggle={toggle} onPrev={prev} onNext={next} onHard={openHard} onClose={() => setListenOnly(false)} />
      )}

      <span className="sr-only" aria-live="polite">{isPlaying ? `Reading page ${page}` : 'Paused'}</span>
    </div>
  );
};

export default PdfReaderView;
