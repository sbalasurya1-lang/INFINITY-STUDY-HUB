import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Film, Loader2, Pause, Play, RotateCcw, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { showToast } from '../lib/emailUtils';
import { LANG_TAG, requestStory, STORY_LANGUAGES } from '../lib/story/api';
import type { StoryLength } from '../lib/story/api';
import { AiPlayer, canRecordVideo, LivePlayer, loadNarration, recordStory } from '../lib/story/player';
import type { Narration } from '../lib/story/player';
import type { LiveState } from '../lib/story/player';
import type { Story } from '../lib/story/types';

const GRADES = ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'College'];
const LENGTHS: Array<{ id: StoryLength; label: string; hint: string }> = [
  { id: 'short', label: 'Short', hint: 'about 1 minute' },
  { id: 'standard', label: 'Standard', hint: 'about 2 minutes' },
  { id: 'detailed', label: 'Detailed', hint: 'about 3 minutes' },
];
const IDEAS = ['Barrier methods of contraception', 'Photosynthesis', 'Why is the sky blue?', 'How a bill becomes a law', 'Newton’s third law', 'The water cycle'];

const LS_KEY = 'ish_story_prefs';
const readPrefs = () => {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; }
};
const savePrefs = (p: Record<string, unknown>) => {
  try { localStorage.setItem(LS_KEY, JSON.stringify(p)); } catch { /* storage unavailable */ }
};

const field: React.CSSProperties = {
  background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.12)', color: '#e8ecfa', borderRadius: 12, padding: '10px 12px', fontSize: 14, outline: 'none', width: '100%',
};

export const StoryVideoView: React.FC = () => {
  const prefs = useMemo(readPrefs, []);
  const [topic, setTopic] = useState('');
  const [source, setSource] = useState('');
  const [grade, setGrade] = useState<string>(prefs.grade || 'Class 10');
  const [language, setLanguage] = useState<string>(prefs.language || 'English');
  const [length, setLength] = useState<StoryLength>(prefs.length || 'standard');
  const [muted, setMuted] = useState(false);
  const [aiVoice, setAiVoice] = useState<boolean>(prefs.aiVoice !== false);
  const [voiceNote, setVoiceNote] = useState('');
  const [prep, setPrep] = useState<number | null>(null);
  const narRef = useRef<{ story: Story; nar: Narration } | null>(null);
  const [playKey, setPlayKey] = useState(0);
  const [story, setStory] = useState<Story | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [live, setLive] = useState<{ state: LiveState; time: number; total: number; scene: number }>({ state: 'idle', time: 0, total: 0, scene: -1 });
  const [rec, setRec] = useState<{ label: string; frac: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<{ play: () => unknown; pause: () => void; seekScene: (i: number) => void; destroy: () => void; setOptions?: (o: { muted: boolean }) => void; setMuted?: (m: boolean) => void } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const recAbort = useRef<AbortController | null>(null);
  const downloadable = useMemo(canRecordVideo, []);

  useEffect(() => () => { abortRef.current?.abort(); recAbort.current?.abort(); playerRef.current?.destroy(); }, []);

  // build a player whenever a new story arrives (natural AI voice first, device voice as the fallback)
  useEffect(() => {
    playerRef.current?.destroy();
    playerRef.current = null;
    if (narRef.current && narRef.current.story !== story) narRef.current = null;
    setVoiceNote('');
    if (!story || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctl = new AbortController();
    let dead = false;
    const onChange = (state: LiveState, time: number, total: number, scene: number) => setLive({ state, time, total, scene });
    const startDevice = () => {
      const p = new LivePlayer(canvas, story, { rate: 1, langTag: LANG_TAG[story.language] || 'en-IN', muted }, onChange);
      playerRef.current = p;
      p.play();
    };
    (async () => {
      if (!aiVoice) { startDevice(); return; }
      setPrep(0);
      try {
        const nar = narRef.current?.nar ?? await loadNarration(story, 'Kore', (f) => !dead && setPrep(f), ctl.signal);
        if (dead) return;
        setPrep(null);
        if (nar.voiced === 0) {
          setVoiceNote('The natural AI voice is not available right now, so this is playing with your device voice.');
          startDevice();
          return;
        }
        if (nar.voiced < story.scenes.length) setVoiceNote('The AI voice was busy for a few parts, so those parts have no narration.');
        narRef.current = { story, nar };
        const p = new AiPlayer(canvas, story, nar, muted, onChange);
        playerRef.current = p;
        void p.play();
      } catch {
        if (!dead) { setPrep(null); startDevice(); }
      }
    })();
    return () => { dead = true; ctl.abort(); setPrep(null); playerRef.current?.destroy(); playerRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story, aiVoice, playKey]);

  useEffect(() => { playerRef.current?.setOptions?.({ muted }); playerRef.current?.setMuted?.(muted); }, [muted]);

  // opened from the PDF Reader with a page of text to explain
  const seededRef = useRef(false);
  useEffect(() => {
    if (seededRef.current) return;
    seededRef.current = true;
    try {
      const raw = sessionStorage.getItem('ish_story_seed');
      if (!raw) return;
      sessionStorage.removeItem('ish_story_seed');
      const seed = JSON.parse(raw) as { topic?: string; source?: string };
      if (seed.topic && seed.source) {
        setTopic(seed.topic);
        setSource(seed.source);
        setTimeout(() => document.getElementById('story-make')?.click(), 50);
      }
    } catch { /* ignore a broken seed */ }
  }, []);

  const make = useCallback(async (text?: string) => {
    const t = (text ?? topic).trim();
    if (t.length < 2) { setError('Type a word, a topic or a sentence first.'); return; }
    abortRef.current?.abort();
    const ctl = new AbortController();
    abortRef.current = ctl;
    setBusy(true);
    setError('');
    savePrefs({ grade, language, length, aiVoice });
    try {
      const s = await requestStory({ topic: t, grade, language, length, source: text === undefined ? source : '' }, ctl.signal);
      if (ctl.signal.aborted) return;
      setStory(s);
    } catch (e: any) {
      if (!ctl.signal.aborted) setError(e?.message || 'The story could not be made. Please try again.');
    } finally {
      if (abortRef.current === ctl) setBusy(false);
    }
  }, [topic, grade, language, length, source, aiVoice]);

  const download = useCallback(async () => {
    if (!story || !canvasRef.current) return;
    playerRef.current?.destroy();
    playerRef.current = null;
    const ctl = new AbortController();
    recAbort.current = ctl;
    setRec({ label: 'Preparing the narration', frac: 0 });
    try {
      const r = await recordStory(canvasRef.current, story, { voice: 'Kore', narration: narRef.current?.nar, signal: ctl.signal, onProgress: (label, frac) => setRec({ label, frac }) });
      const url = URL.createObjectURL(r.blob);
      const a = document.createElement('a');
      const safe = story.title.replace(/[^\p{L}\p{N} ._-]+/gu, '').trim().slice(0, 60) || 'Story';
      a.href = url;
      a.download = `${safe} - Infinity Study Hub.${r.ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      showToast(r.withVoice ? 'Your video is saved.' : 'Saved, but the AI voice was busy so some parts have no narration.', r.withVoice ? 'success' : 'info');
    } catch (e: any) {
      if (e?.message !== 'Cancelled') showToast(e?.message || 'The video could not be saved. Please try again.', 'error');
    } finally {
      setRec(null);
      recAbort.current = null;
      // go back to a normal preview
      setPlayKey((k) => k + 1);
    }
  }, [story]);

  const pct = live.total > 0 ? Math.min(100, (live.time / live.total) * 100) : 0;
  const playing = live.state === 'playing';

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6 sm:px-6" style={{ color: '#e8ecfa' }}>
      <header className="mb-6 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl" style={{ background: 'linear-gradient(135deg,#2f5bff,#6f8bff)' }}><Film size={22} color="#fff" /></div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Story Video</h1>
          <p className="text-sm" style={{ color: '#8c93ad' }}>Type any word or sentence. Get a narrated, animated explainer you can download.</p>
        </div>
      </header>

      <section className="rounded-3xl p-4 sm:p-5" style={{ background: 'rgba(14,20,40,.75)', border: '1px solid rgba(120,150,255,.18)' }}>
        <form onSubmit={(e) => { e.preventDefault(); void make(); }} className="grid gap-3">
          <label className="grid gap-1.5 text-sm font-semibold" htmlFor="story-topic">
            What should the video explain?
            {source && <span className="text-xs font-medium" style={{ color: '#6ee7b7' }}>Using the text from your PDF page.</span>}
            <textarea id="story-topic" rows={2} maxLength={400} value={topic} onChange={(e) => { setTopic(e.target.value); setSource(''); }} placeholder="For example: barrier methods of contraception" style={{ ...field, resize: 'vertical', fontWeight: 500 }} />
          </label>
          <div className="flex flex-wrap gap-2">
            {IDEAS.map((i) => (
              <button key={i} type="button" onClick={() => { setTopic(i); void make(i); }} className="rounded-full px-3 py-1.5 text-xs font-semibold" style={{ background: 'rgba(91,140,255,.14)', color: '#a9bcff', border: '1px solid rgba(91,140,255,.3)' }}>{i}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-xs font-semibold" style={{ color: '#8c93ad' }}>Class
              <select value={grade} onChange={(e) => setGrade(e.target.value)} style={field}>{GRADES.map((g) => <option key={g} style={{ color: '#000' }}>{g}</option>)}</select>
            </label>
            <label className="grid gap-1 text-xs font-semibold" style={{ color: '#8c93ad' }}>Language
              <select value={language} onChange={(e) => setLanguage(e.target.value)} style={field}>{STORY_LANGUAGES.map((g) => <option key={g} style={{ color: '#000' }}>{g}</option>)}</select>
            </label>
            <label className="col-span-2 grid gap-1 text-xs font-semibold sm:col-span-1" style={{ color: '#8c93ad' }}>Length
              <select value={length} onChange={(e) => setLength(e.target.value as StoryLength)} style={field}>{LENGTHS.map((l) => <option key={l.id} value={l.id} style={{ color: '#000' }}>{l.label} ({l.hint})</option>)}</select>
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm" style={{ color: '#c9d4ff' }}>
            <input type="checkbox" checked={aiVoice} onChange={(e) => setAiVoice(e.target.checked)} />
            Natural AI voice (a little wait before it starts, same voice in the download)
          </label>
          <button id="story-make" type="submit" disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold disabled:opacity-60" style={{ background: 'linear-gradient(135deg,#2f5bff,#5b8cff)', color: '#fff' }}>
            {busy ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
            {busy ? 'Writing your story. This takes about 20 seconds' : 'Make my video'}
          </button>
          {error && <p role="alert" className="rounded-xl px-3 py-2 text-sm" style={{ background: 'rgba(248,113,113,.12)', color: '#fca5a5' }}>{error}</p>}
        </form>
      </section>

      <section className="mt-6" style={{ display: story ? 'block' : 'none' }} aria-live="polite">
        <div className="relative overflow-hidden rounded-3xl" style={{ border: '1px solid rgba(120,150,255,.22)', background: '#070a14', aspectRatio: '16 / 9' }}>
          <canvas ref={canvasRef} width={1280} height={720} className="h-full w-full" aria-label={story ? `Animated explainer: ${story.title}` : 'Animated explainer'} />
          {prep !== null && (
            <div className="absolute inset-0 grid place-items-center" style={{ background: 'rgba(5,8,18,.8)' }}>
              <div className="text-center"><Loader2 size={28} className="mx-auto mb-2 animate-spin" color="#8da2ff" /><p className="text-sm font-semibold">Recording the narration… {Math.round(prep * 100)}%</p></div>
            </div>
          )}
          {rec && (
            <div className="absolute inset-x-0 bottom-0 p-3" style={{ background: 'linear-gradient(transparent,rgba(5,8,18,.9))' }}>
              <p className="mb-1 text-xs font-semibold" style={{ color: '#c9d4ff' }}>{rec.label}</p>
              <div className="h-1.5 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,.15)' }}><div className="h-full rounded-full" style={{ width: `${Math.round(rec.frac * 100)}%`, background: '#5b8cff' }} /></div>
            </div>
          )}
        </div>

        {voiceNote && <p className="mt-2 text-xs" style={{ color: '#fbbf24' }}>{voiceNote}</p>}
        {story && !rec && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button onClick={() => (playing ? playerRef.current?.pause() : playerRef.current?.play())} className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold" style={{ background: '#5b8cff', color: '#fff' }}>
              {playing ? <Pause size={16} /> : live.state === 'ended' ? <RotateCcw size={16} /> : <Play size={16} />}
              {playing ? 'Pause' : live.state === 'ended' ? 'Watch again' : 'Play'}
            </button>
            <button onClick={() => setMuted((m) => !m)} aria-pressed={muted} className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold" style={{ background: 'rgba(255,255,255,.07)' }}>
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />} {muted ? 'Voice off' : 'Voice on'}
            </button>
            {downloadable ? (
              <button onClick={() => void download()} className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold" style={{ background: 'rgba(52,211,153,.16)', color: '#6ee7b7', border: '1px solid rgba(52,211,153,.4)' }}>
                <Download size={16} /> Download video
              </button>
            ) : (
              <span className="text-xs" style={{ color: '#8c93ad' }}>Downloading needs Chrome, Edge or Safari 16+.</span>
            )}
            {rec === null && <span className="ml-auto text-xs tabular-nums" style={{ color: '#8c93ad' }}>{Math.floor(live.time / 60)}:{String(Math.floor(live.time % 60)).padStart(2, '0')} / {Math.floor(live.total / 60)}:{String(Math.floor(live.total % 60)).padStart(2, '0')}</span>}
          </div>
        )}
        {rec && (
          <div className="mt-3 flex items-center gap-3">
            <p className="text-sm" style={{ color: '#c9d4ff' }}>Saving the video takes about as long as the video itself. Keep this tab open and in front.</p>
            <button onClick={() => recAbort.current?.abort()} className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: 'rgba(255,255,255,.08)' }}><X size={14} /> Cancel</button>
          </div>
        )}
        {story && !rec && (
          <div className="mt-3 h-1.5 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,.1)' }} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#2f5bff,#8da2ff)' }} />
          </div>
        )}
        {story && !rec && (
          <ol className="mt-4 grid gap-2 sm:grid-cols-2">
            {story.scenes.map((s, i) => (
              <li key={i}>
                <button onClick={() => { playerRef.current?.seekScene(i); playerRef.current?.play(); }} className="w-full rounded-2xl p-3 text-left text-sm" style={{ background: live.scene === i ? 'rgba(91,140,255,.18)' : 'rgba(255,255,255,.04)', border: `1px solid ${live.scene === i ? 'rgba(91,140,255,.5)' : 'rgba(255,255,255,.08)'}` }}>
                  <span className="font-bold">{s.heading}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
};
