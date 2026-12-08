import { loadVoices, pickBestVoice, speechSupported } from '../reader/speech';
import { requestVoiceClip } from './api';
import { drawFrame, VIDEO_H, VIDEO_W } from './render';
import { buildTimeline, estimateSceneSeconds, frameAt } from './types';
import type { Story, Timeline } from './types';

const splitSentences = (t: string) => t.split(/(?<=[.!?।])\s+/).map((s) => s.trim()).filter(Boolean);

export interface LiveOptions {
  rate: number;
  langTag: string;
  muted: boolean;
}

export type LiveState = 'idle' | 'playing' | 'paused' | 'ended';

/** Plays the story on a canvas, narrated by the device voice. Starts instantly, no waiting for AI audio. */
export class LivePlayer {
  private tl: Timeline;
  private time = 0;
  private last = 0;
  private raf = 0;
  private state: LiveState = 'idle';
  private voice: SpeechSynthesisVoice | null = null;
  private scene = -2; // scene whose narration has been started
  private speaking = false;
  private token = 0;
  private opts: LiveOptions;

  constructor(
    private canvas: HTMLCanvasElement,
    private story: Story,
    opts: LiveOptions,
    private onChange: (s: LiveState, time: number, total: number, scene: number) => void
  ) {
    this.opts = opts;
    this.tl = this.makeTimeline();
    canvas.width = VIDEO_W;
    canvas.height = VIDEO_H;
    this.paint();
    void loadVoices().then((v) => { this.voice = pickBestVoice(v, opts.langTag); });
  }

  private makeTimeline(): Timeline {
    return buildTimeline(this.story, this.story.scenes.map((s) => estimateSceneSeconds(s.narration, this.opts.rate)));
  }

  get total() { return this.tl.total; }
  get status() { return this.state; }

  setOptions(o: Partial<LiveOptions>) {
    this.opts = { ...this.opts, ...o };
    if (o.muted && speechSupported()) window.speechSynthesis.cancel();
    if (o.muted !== undefined || o.rate !== undefined) {
      // timings follow the speed, so rebuild and restart the current scene's voice
      const keep = this.time;
      this.tl = this.makeTimeline();
      this.time = Math.min(keep, this.tl.total - 0.01);
      this.scene = -2;
      this.speaking = false;
    }
  }

  private ctx() { return this.canvas.getContext('2d'); }

  private paint() {
    const ctx = this.ctx();
    if (!ctx) return;
    drawFrame(ctx, VIDEO_W, VIDEO_H, this.story, frameAt(this.tl, this.time), this.time);
  }

  private emit() {
    this.onChange(this.state, this.time, this.tl.total, frameAt(this.tl, this.time).scene);
  }

  private speak(sceneIdx: number) {
    this.token += 1;
    const my = this.token;
    this.scene = sceneIdx;
    this.speaking = false;
    if (this.opts.muted || !speechSupported()) return;
    const parts = splitSentences(this.story.scenes[sceneIdx].narration);
    if (parts.length === 0) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    this.speaking = true;
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = this.opts.langTag;
      u.rate = this.opts.rate;
      if (this.voice) u.voice = this.voice;
      const finish = () => {
        if (my !== this.token) return;
        if (i === parts.length - 1) this.speaking = false;
      };
      u.onend = finish;
      u.onerror = finish;
      synth.speak(u);
    });
    if (this.state === 'paused') synth.pause();
  }

  private tick = (now: number) => {
    if (this.state !== 'playing') return;
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    const f = frameAt(this.tl, this.time);
    if (f.kind === 'scene' && f.scene !== this.scene) this.speak(f.scene);
    if (f.kind !== 'scene' && this.scene !== -2 && f.kind === 'outro') {
      if (this.scene !== -3) { this.token += 1; if (speechSupported()) window.speechSynthesis.cancel(); this.scene = -3; }
    }
    const seg = this.tl.segments.find((s) => s.kind === f.kind && s.scene === f.scene)!;
    const segEnd = seg.start + seg.dur;
    let next = this.time + dt;
    if (f.kind === 'scene') {
      if (this.speaking && next >= segEnd - 0.02) next = segEnd - 0.02; // wait for the voice to finish
      else if (!this.speaking && !this.opts.muted && speechSupported() && next < segEnd - 0.4 && f.p > 0.35) next = segEnd; // voice ended early, move on
    }
    this.time = next;
    if (this.time >= this.tl.total - 0.02) {
      this.time = this.tl.total - 0.02;
      this.state = 'ended';
      this.paint();
      this.emit();
      return;
    }
    this.paint();
    this.emit();
    this.raf = requestAnimationFrame(this.tick);
  };

  play() {
    if (this.state === 'ended') { this.time = 0; this.scene = -2; }
    if (this.state === 'paused' && speechSupported()) window.speechSynthesis.resume();
    this.state = 'playing';
    this.last = performance.now();
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.tick);
    this.emit();
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    cancelAnimationFrame(this.raf);
    if (speechSupported()) window.speechSynthesis.pause();
    this.emit();
  }

  /** Jump to the start of a scene (-1 means the intro). */
  seekScene(i: number) {
    const seg = this.tl.segments.find((s) => (i < 0 ? s.kind === 'intro' : s.kind === 'scene' && s.scene === i));
    if (!seg) return;
    this.time = seg.start;
    this.scene = -2;
    this.speaking = false;
    this.token += 1;
    if (speechSupported()) window.speechSynthesis.cancel();
    this.paint();
    this.emit();
  }

  restart() {
    this.seekScene(-1);
    this.state = 'paused';
    this.play();
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.token += 1;
    if (speechSupported()) window.speechSynthesis.cancel();
    this.state = 'idle';
  }

  destroy() {
    this.stop();
  }
}

/* ───────────────────────── natural AI voice ───────────────────────── */

export interface Narration {
  clips: Array<AudioBuffer | null>;
  voiced: number;
  seconds: number[];
}

function makeAudioContext(): AudioContext {
  const AC: typeof AudioContext = (window as any).AudioContext || (window as any).webkitAudioContext;
  return new AC();
}

/** Fetches the natural AI voice for every scene (3 at a time) and measures how long each one is. */
export async function loadNarration(story: Story, voice: string, onProgress: (frac: number) => void, signal?: AbortSignal): Promise<Narration> {
  const audio = makeAudioContext();
  const clips: Array<AudioBuffer | null> = story.scenes.map(() => null);
  let done = 0;
  const queue = story.scenes.map((sc, i) => async () => {
    for (let attempt = 0; attempt < 2 && !clips[i] && !signal?.aborted; attempt += 1) {
      try {
        const bytes = await requestVoiceClip(sc.narration, voice, signal);
        clips[i] = await audio.decodeAudioData(bytes.slice(0));
      } catch { /* retry once, then give up on this scene */ }
    }
    done += 1;
    onProgress(done / story.scenes.length);
  });
  await Promise.all(Array.from({ length: 3 }, async () => { for (let j = queue.shift(); j; j = queue.shift()) await j(); }));
  void audio.close();
  if (signal?.aborted) throw new Error('Cancelled');
  const seconds = story.scenes.map((sc, i) => (clips[i] ? clips[i]!.duration + 0.7 : estimateSceneSeconds(sc.narration, 1)));
  return { clips, voiced: clips.filter(Boolean).length, seconds };
}

/** Plays the story with the natural AI voice. The audio clock drives the picture, so voice and visuals always match. */
export class AiPlayer {
  private audio: AudioContext;
  private tl: Timeline;
  private sources: AudioBufferSourceNode[] = [];
  private startAt = 0; // audio time at which video time 0 happened
  private raf = 0;
  private state: LiveState = 'idle';
  private gain: GainNode;

  constructor(
    private canvas: HTMLCanvasElement,
    private story: Story,
    private nar: Narration,
    muted: boolean,
    private onChange: (s: LiveState, time: number, total: number, scene: number) => void
  ) {
    this.audio = makeAudioContext();
    this.gain = this.audio.createGain();
    this.gain.gain.value = muted ? 0 : 1;
    this.gain.connect(this.audio.destination);
    this.tl = buildTimeline(story, nar.seconds);
    canvas.width = VIDEO_W;
    canvas.height = VIDEO_H;
    this.paint(0);
  }

  get total() { return this.tl.total; }
  private now() { return Math.max(0, Math.min(this.tl.total - 0.02, this.audio.currentTime - this.startAt)); }

  private paint(t: number) {
    const ctx = this.canvas.getContext('2d');
    if (ctx) drawFrame(ctx, VIDEO_W, VIDEO_H, this.story, frameAt(this.tl, t), t);
  }

  private schedule(from: number) {
    this.sources.forEach((s) => { try { s.stop(); } catch { /* not started */ } });
    this.sources = [];
    const base = this.audio.currentTime;
    this.startAt = base - from;
    this.tl.segments.forEach((seg) => {
      const clip = seg.kind === 'scene' ? this.nar.clips[seg.scene] : null;
      if (!clip) return;
      const begin = seg.start + 0.25; // video time when this clip starts
      const end = begin + clip.duration;
      if (end <= from) return;
      const src = this.audio.createBufferSource();
      src.buffer = clip;
      src.connect(this.gain);
      if (begin >= from) src.start(base + (begin - from));
      else src.start(base, from - begin);
      this.sources.push(src);
    });
  }

  private loop = () => {
    if (this.state !== 'playing') return;
    const t = this.now();
    this.paint(t);
    this.onChange(this.state, t, this.tl.total, frameAt(this.tl, t).scene);
    if (t >= this.tl.total - 0.03) {
      this.state = 'ended';
      this.onChange('ended', t, this.tl.total, -1);
      return;
    }
    this.raf = requestAnimationFrame(this.loop);
  };

  async play() {
    await this.audio.resume().catch(() => undefined);
    if (this.state === 'ended' || this.state === 'idle') this.schedule(0);
    this.state = 'playing';
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.loop);
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    cancelAnimationFrame(this.raf);
    void this.audio.suspend();
    this.onChange('paused', this.now(), this.tl.total, frameAt(this.tl, this.now()).scene);
  }

  seekScene(i: number) {
    const seg = this.tl.segments.find((s) => (i < 0 ? s.kind === 'intro' : s.kind === 'scene' && s.scene === i));
    if (!seg) return;
    this.schedule(seg.start);
    this.paint(seg.start);
  }

  setMuted(m: boolean) { this.gain.gain.value = m ? 0 : 1; }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.sources.forEach((s) => { try { s.stop(); } catch { /* not started */ } });
    this.state = 'idle';
    void this.audio.close();
  }
}

/* ───────────────────────── download ───────────────────────── */

export interface RecordOptions {
  voice: string;
  onProgress: (label: string, fraction: number) => void;
  signal?: AbortSignal;
  /** voice already fetched for playback, so nothing is downloaded twice */
  narration?: Narration;
}

export interface RecordResult {
  blob: Blob;
  ext: 'mp4' | 'webm';
  withVoice: boolean;
  seconds: number;
}

function pickRecorderType(): { mime: string; ext: 'mp4' | 'webm' } | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const list: Array<[string, 'mp4' | 'webm']> = [
    ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'mp4'],
    ['video/mp4;codecs=avc1.42001E,mp4a.40.2', 'mp4'],
    ['video/webm;codecs=vp9,opus', 'webm'],
    ['video/webm;codecs=vp8,opus', 'webm'],
    ['video/webm', 'webm'],
  ];
  for (const [mime, ext] of list) if (MediaRecorder.isTypeSupported(mime)) return { mime, ext };
  return null;
}

export function canRecordVideo(): boolean {
  return pickRecorderType() !== null && typeof HTMLCanvasElement !== 'undefined' && 'captureStream' in HTMLCanvasElement.prototype;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Makes the downloadable video. The story plays once on the canvas while the browser records it,
 * so it takes as long as the video itself. The AI voice is used so the narration is in the file.
 */
export async function recordStory(canvas: HTMLCanvasElement, story: Story, o: RecordOptions): Promise<RecordResult> {
  const type = pickRecorderType();
  if (!type) throw new Error("This browser can't save videos. Please use Chrome, Edge or Safari 16 or newer.");
  const AC: typeof AudioContext = (window as any).AudioContext || (window as any).webkitAudioContext;
  const audio = new AC();
  await audio.resume().catch(() => undefined);

  // 1. narration clips (reuse the ones already loaded for playback when there are any)
  let nar = o.narration;
  if (!nar || nar.voiced === 0) nar = await loadNarration(story, o.voice, (f) => o.onProgress('Preparing the narration', f * 0.35), o.signal);
  const clips = nar.clips;
  const withVoice = nar.voiced === story.scenes.length;

  // 2. timeline that follows the real audio length
  const tl = buildTimeline(story, nar.seconds);

  // 3. record
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('The video screen is not ready. Please try again.');
  canvas.width = VIDEO_W;
  canvas.height = VIDEO_H;
  const dest = audio.createMediaStreamDestination();
  const stream: MediaStream = (canvas as any).captureStream(30);
  dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
  const rec = new MediaRecorder(stream, { mimeType: type.mime, videoBitsPerSecond: 4_000_000, audioBitsPerSecond: 128_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
  const stopped = new Promise<void>((resolve) => { rec.onstop = () => resolve(); });

  const lead = 0.25;
  const startAt = audio.currentTime + lead;
  tl.segments.forEach((seg) => {
    if (seg.kind !== 'scene') return;
    const clip = clips[seg.scene];
    if (!clip) return;
    const src = audio.createBufferSource();
    src.buffer = clip;
    src.connect(dest);
    src.start(startAt + seg.start + 0.25);
  });
  // a silent oscillator keeps the audio track alive in the gaps
  const keep = audio.createGain();
  keep.gain.value = 0;
  const osc = audio.createOscillator();
  osc.connect(keep).connect(dest);
  osc.start();

  rec.start(500);
  let cancelled = false;
  const onAbort = () => { cancelled = true; };
  o.signal?.addEventListener('abort', onAbort, { once: true });

  await new Promise<void>((resolve) => {
    const loop = () => {
      if (cancelled) return resolve();
      const t = Math.max(0, audio.currentTime - startAt);
      drawFrame(ctx, VIDEO_W, VIDEO_H, story, frameAt(tl, t), t);
      o.onProgress('Recording the video. Keep this tab open', 0.35 + Math.min(1, t / tl.total) * 0.65);
      if (t >= tl.total + 0.3) return resolve();
      window.setTimeout(loop, 1000 / 30);
    };
    loop();
  });

  await sleep(150);
  try { osc.stop(); } catch { /* already stopped */ }
  if (rec.state !== 'inactive') rec.stop();
  await stopped;
  stream.getTracks().forEach((t) => t.stop());
  void audio.close();
  if (cancelled) throw new Error('Cancelled');
  const blob = new Blob(chunks, { type: type.mime.split(';')[0] });
  if (blob.size < 1000) throw new Error('The video came out empty. Please try again.');
  return { blob, ext: type.ext, withVoice, seconds: tl.total };
}
