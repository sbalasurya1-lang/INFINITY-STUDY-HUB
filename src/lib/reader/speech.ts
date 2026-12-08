import { readerApi } from './api';
import { chunkForSpeech, detectLang, wordSpans } from './text';
import type { AiVoiceName, VoiceMode } from './types';

/* ───────────────────────── voices ───────────────────────── */

const NOVELTY = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph)$/i;

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!speechSupported()) return Promise.resolve([]);
  const synth = window.speechSynthesis;
  const now = synth.getVoices();
  if (now.length > 0) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(synth.getVoices());
    synth.addEventListener('voiceschanged', done, { once: true });
    window.setTimeout(done, 1500);
  });
}

function scoreVoice(v: SpeechSynthesisVoice, lang: string): number {
  if (NOVELTY.test(v.name)) return -100;
  const want = lang.toLowerCase();
  const have = (v.lang || '').toLowerCase().replace('_', '-');
  let score = 0;
  if (have === want) score += 60;
  else if (have.split('-')[0] === want.split('-')[0]) score += 35;
  else return -50;
  if (/natural|neural/i.test(v.name)) score += 45;
  if (/enhanced|premium/i.test(v.name)) score += 28;
  if (/online/i.test(v.name)) score += 22;
  if (/google/i.test(v.name)) score += 18;
  if (/ravi|heera|neerja|prabhat|veena|rishi|lekha|sangeeta|swara|madhur/i.test(v.name)) score += 6; // good Indian-English / Indian-language voices
  if (want.startsWith('en') && have === 'en-in') score += 10;
  if (v.default) score += 2;
  return score;
}

/** Pick the most natural-sounding voice the device has for a language. */
export function pickBestVoice(voices: SpeechSynthesisVoice[], lang: string, preferredURI?: string): SpeechSynthesisVoice | null {
  if (preferredURI) {
    const chosen = voices.find((v) => v.voiceURI === preferredURI);
    if (chosen && (chosen.lang || '').toLowerCase().slice(0, 2) === lang.toLowerCase().slice(0, 2)) return chosen;
  }
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;
  for (const v of voices) {
    const s = scoreVoice(v, lang);
    if (s > bestScore) {
      best = v;
      bestScore = s;
    }
  }
  return bestScore > 0 ? best : null;
}

/* ───────────────────────── the player ───────────────────────── */

export type PlayerState = 'idle' | 'loading' | 'playing' | 'paused';

export interface SpokenItem {
  text: string;
  heading: boolean;
}

export interface PlayerHooks {
  /** What to say for sentence number `flat`. Return null past the end of the document. */
  getItem(flat: number): SpokenItem | null;
  onSentence(flat: number): void;
  onWord(flat: number, start: number, end: number): void;
  onState(state: PlayerState): void;
  onEnd(): void;
  /** `useSystemVoice` means the AI voice failed and the app should carry on with the device voice. */
  onError(message: string, useSystemVoice?: boolean): void;
}

export interface PlayerOptions {
  mode: VoiceMode;
  rate: number;
  voiceURI: string;
  aiVoice: AiVoiceName;
}

interface Clip {
  items: Array<{ flat: number; len: number }>;
  text: string;
  endFlat: number;
}

const CHARS_PER_SECOND = 15; // used to guess the word being spoken when the voice sends no word events
const LOOKAHEAD = 2; // sentences kept queued so there is never a gap

/** A tiny silent sound, played on the first click so phones allow the AI voice to play later. */
function silentWavUrl(): string {
  const bytes = new Uint8Array(46);
  const view = new DataView(bytes.buffer);
  const w = (o: number, s: string) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF');
  view.setUint32(4, 38, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 8000, true);
  view.setUint32(28, 16000, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  w(36, 'data');
  view.setUint32(40, 2, true);
  return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
}

export class ReaderPlayer {
  private hooks: PlayerHooks;
  private opts: PlayerOptions;
  private voices: SpeechSynthesisVoice[] = [];
  private run = 0;
  private state: PlayerState = 'idle';
  private current = -1;
  private resumeFrom = -1;
  private previewing = false;

  // device voice
  private nextFlat = 0;
  private inflight = 0;
  private reachedEnd = false;
  private live: SpeechSynthesisUtterance[] = []; // keeps references so the browser does not drop them
  private timers: number[] = [];

  // AI voice
  private audioEl: HTMLAudioElement | null = null;
  private silentUrl = '';
  private clipCache = new Map<string, Promise<string>>();

  constructor(hooks: PlayerHooks, opts: PlayerOptions) {
    this.hooks = hooks;
    this.opts = opts;
    void loadVoices().then((v) => {
      this.voices = v;
    });
  }

  getVoices(): SpeechSynthesisVoice[] {
    return this.voices;
  }

  refreshVoices(): Promise<SpeechSynthesisVoice[]> {
    return loadVoices().then((v) => {
      this.voices = v;
      return v;
    });
  }

  getState(): PlayerState {
    return this.state;
  }

  getCurrent(): number {
    return this.current;
  }

  isActive(): boolean {
    return this.state === 'playing' || this.state === 'loading';
  }

  /** Change voice, speed or mode. If it is speaking, carry on from the same sentence with the new settings. */
  setOptions(next: PlayerOptions): void {
    const changed = next.mode !== this.opts.mode || next.rate !== this.opts.rate || next.voiceURI !== this.opts.voiceURI || next.aiVoice !== this.opts.aiVoice;
    this.opts = next;
    if (changed && this.isActive() && this.current >= 0) this.play(this.current);
  }

  private setState(s: PlayerState): void {
    if (this.state !== s) {
      this.state = s;
      this.hooks.onState(s);
    }
  }

  /** Start reading from a sentence. Call this straight from a click so phones allow sound. */
  play(from: number): void {
    const start = Math.max(0, from);
    this.stopEngines();
    this.current = start;
    this.resumeFrom = start;
    if (this.opts.mode === 'ai') {
      this.unlockAudio();
      void this.startAi(start);
    } else {
      this.startSystem(start);
    }
  }

  pause(): void {
    if (!this.isActive()) return;
    this.resumeFrom = Math.max(0, this.current);
    this.stopEngines();
    this.setState('paused');
  }

  resume(): void {
    this.play(this.resumeFrom >= 0 ? this.resumeFrom : Math.max(0, this.current));
  }

  stop(): void {
    this.stopEngines();
    this.setState('idle');
  }

  /** Say one short text right away (used to preview a simpler version). */
  preview(text: string, lang: string, onEnd: () => void): void {
    this.stopEngines();
    this.setState('idle');
    if (!speechSupported()) return onEnd();
    this.previewing = true;
    const synth = window.speechSynthesis;
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickBestVoice(this.voices, lang, this.opts.voiceURI);
    if (voice) u.voice = voice;
    u.lang = voice?.lang || lang;
    u.rate = this.opts.rate;
    u.onend = () => {
      this.previewing = false;
      onEnd();
    };
    u.onerror = () => {
      this.previewing = false;
      onEnd();
    };
    this.live = [u];
    synth.speak(u);
  }

  /** Stop only a preview of a simpler sentence. It never interrupts normal reading. */
  stopPreview(): void {
    if (!this.previewing) return;
    this.previewing = false;
    this.live = [];
    if (speechSupported()) window.speechSynthesis.cancel();
  }

  destroy(): void {
    this.stopEngines();
    this.clipCache.forEach((p) => p.then((url) => URL.revokeObjectURL(url)).catch(() => undefined));
    this.clipCache.clear();
    if (this.silentUrl) URL.revokeObjectURL(this.silentUrl);
  }

  private stopEngines(): void {
    this.previewing = false;
    this.run += 1;
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers = [];
    this.live = [];
    this.inflight = 0;
    if (speechSupported()) window.speechSynthesis.cancel();
    if (this.audioEl) {
      this.audioEl.onplaying = null;
      this.audioEl.ontimeupdate = null;
      this.audioEl.onended = null;
      this.audioEl.onerror = null;
      this.audioEl.pause();
    }
  }

  private finish(): void {
    this.setState('idle');
    this.hooks.onEnd();
  }

  /* ───────── device voice: instant, free, no waiting ───────── */

  private startSystem(from: number): void {
    if (!speechSupported()) {
      this.hooks.onError('This browser cannot read aloud. Try Chrome, Edge or Safari.');
      return;
    }
    const run = this.run;
    this.nextFlat = from;
    this.reachedEnd = false;
    this.inflight = 0;
    this.setState('loading');
    if (this.voices.length === 0) void this.refreshVoices();
    // a very short wait after cancel() keeps Chrome from dropping the first sentence
    this.timers.push(
      window.setTimeout(() => {
        if (run !== this.run) return;
        const synth = window.speechSynthesis;
        if (synth.paused) synth.resume();
        this.topUp(run);
      }, 60)
    );
  }

  private topUp(run: number): void {
    if (run !== this.run) return;
    while (this.inflight < LOOKAHEAD && !this.reachedEnd) {
      const flat = this.nextFlat;
      const item = this.hooks.getItem(flat);
      if (!item) {
        this.reachedEnd = true;
        break;
      }
      this.nextFlat += 1;
      this.inflight += 1;
      this.queueSentence(run, flat, item);
    }
    if (this.reachedEnd && this.inflight === 0) this.finish();
  }

  private queueSentence(run: number, flat: number, item: SpokenItem): void {
    const synth = window.speechSynthesis;
    const lang = detectLang(item.text);
    const voice = pickBestVoice(this.voices, lang, this.opts.voiceURI);
    const chunks = chunkForSpeech(item.text);
    const spans = wordSpans(item.text);

    chunks.forEach((chunk, ci) => {
      const isLast = ci === chunks.length - 1;
      const say = isLast && item.heading && !/[.!?:]$/.test(chunk.text) ? chunk.text + '.' : chunk.text;
      const u = new SpeechSynthesisUtterance(say);
      if (voice) u.voice = voice;
      u.lang = voice?.lang || lang;
      u.rate = this.opts.rate;
      u.pitch = 1;
      u.volume = 1;

      let sawBoundary = false;
      let startedAt = 0;
      const stopTimers = () => {
        /* timers are cleared in bulk on stop; nothing per-utterance to clear */
      };

      const reportChar = (charPos: number) => {
        if (run !== this.run) return;
        const at = chunk.offset + Math.max(0, Math.min(chunk.text.length, charPos));
        const span = spans.find((s) => at >= s.start && at < s.end) ?? spans.find((s) => s.start >= at);
        if (span) this.hooks.onWord(flat, span.start, span.end);
      };

      u.onstart = () => {
        if (run !== this.run) return;
        startedAt = performance.now();
        if (ci === 0) {
          this.current = flat;
          this.hooks.onSentence(flat);
          this.setState('playing');
        }
        // Some voices send no word events. Then follow along by estimating the word.
        this.timers.push(
          window.setTimeout(() => {
            if (run !== this.run || sawBoundary) return;
            const id = window.setInterval(() => {
              if (run !== this.run || sawBoundary) {
                window.clearInterval(id);
                return;
              }
              const seconds = (performance.now() - startedAt) / 1000;
              reportChar(Math.floor(seconds * CHARS_PER_SECOND * this.opts.rate));
            }, 90);
            this.timers.push(id);
          }, 450)
        );
      };

      u.onboundary = (e: SpeechSynthesisEvent) => {
        if (run !== this.run) return;
        if (e.name && e.name !== 'word') return;
        sawBoundary = true;
        reportChar(e.charIndex);
      };

      u.onend = () => {
        stopTimers();
        if (run !== this.run) return;
        if (isLast) {
          this.inflight = Math.max(0, this.inflight - 1);
          this.topUp(run);
        }
      };

      u.onerror = (e: SpeechSynthesisErrorEvent) => {
        if (run !== this.run) return;
        if (e.error === 'canceled' || e.error === 'interrupted') return;
        this.stopEngines();
        this.setState('idle');
        this.hooks.onError(
          e.error === 'not-allowed'
            ? 'Your browser blocked the sound. Tap Play again.'
            : 'The voice stopped. Try another voice in the settings.'
        );
      };

      this.live.push(u);
      synth.speak(u);
    });
  }

  /* ───────── AI voice: sounds more human, needs a short wait at the start ───────── */

  private unlockAudio(): void {
    if (typeof Audio === 'undefined') return;
    if (!this.audioEl) this.audioEl = new Audio();
    if (!this.silentUrl) this.silentUrl = silentWavUrl();
    try {
      this.audioEl.src = this.silentUrl;
      void this.audioEl.play().catch(() => undefined);
    } catch {
      /* the silent sound only helps phones; ignore if it fails */
    }
  }

  private buildClip(from: number): Clip | null {
    const first = this.hooks.getItem(from);
    if (!first) return null;
    const items: Clip['items'] = [{ flat: from, len: first.text.length }];
    const parts = [first.text];
    let total = first.text.length;
    let flat = from + 1;
    if (!first.heading) {
      while (items.length < 3) {
        const it = this.hooks.getItem(flat);
        if (!it || it.heading || total + it.text.length > 420) break;
        items.push({ flat, len: it.text.length });
        parts.push(it.text);
        total += it.text.length;
        flat += 1;
      }
    }
    return { items, text: parts.join(' '), endFlat: items[items.length - 1].flat };
  }

  private fetchClip(clip: Clip): Promise<string> {
    const key = `${this.opts.aiVoice}|${clip.text}`;
    const hit = this.clipCache.get(key);
    if (hit) return hit;
    const p = readerApi.tts(clip.text, this.opts.aiVoice);
    p.catch(() => this.clipCache.delete(key));
    this.clipCache.set(key, p);
    if (this.clipCache.size > 40) {
      const oldest = this.clipCache.keys().next().value;
      if (oldest !== undefined) {
        const old = this.clipCache.get(oldest);
        this.clipCache.delete(oldest);
        old?.then((u) => URL.revokeObjectURL(u)).catch(() => undefined);
      }
    }
    return p;
  }

  private async startAi(from: number): Promise<void> {
    const run = this.run;
    this.setState('loading');
    let clip = this.buildClip(from);
    let urlPromise = clip ? this.fetchClip(clip) : null;

    while (clip && urlPromise && run === this.run) {
      const nextClip = this.buildClip(clip.endFlat + 1);
      const nextPromise = nextClip ? this.fetchClip(nextClip) : null;
      const afterNext = nextClip ? this.buildClip(nextClip.endFlat + 1) : null;
      if (afterNext) this.fetchClip(afterNext).catch(() => undefined);

      let url: string;
      try {
        url = await urlPromise;
      } catch (e: any) {
        if (run !== this.run) return;
        this.stopEngines();
        this.setState('idle');
        this.hooks.onError(`${e?.message || 'The AI voice is not available.'} Switching to your device voice.`, true);
        return;
      }
      if (run !== this.run) return;

      try {
        await this.playUrl(run, clip, url);
      } catch {
        if (run !== this.run) return;
        this.stopEngines();
        this.setState('idle');
        this.hooks.onError('The AI voice could not play. Switching to your device voice.', true);
        return;
      }
      if (run !== this.run) return;
      clip = nextClip;
      urlPromise = nextPromise;
    }
    if (run === this.run) this.finish();
  }

  private playUrl(run: number, clip: Clip, url: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      if (!this.audioEl) this.audioEl = new Audio();
      const audio = this.audioEl;
      const total = clip.items.reduce((n, i) => n + i.len, 0) || 1;
      let lastFlat = -1;
      const announce = (flat: number) => {
        if (flat === lastFlat || run !== this.run) return;
        lastFlat = flat;
        this.current = flat;
        this.hooks.onSentence(flat);
      };
      audio.onplaying = () => {
        if (run !== this.run) return;
        this.setState('playing');
        announce(clip.items[0].flat);
      };
      audio.ontimeupdate = () => {
        if (run !== this.run || !audio.duration) return;
        const pos = (audio.currentTime / audio.duration) * total;
        let acc = 0;
        for (const it of clip.items) {
          acc += it.len;
          if (pos <= acc) {
            announce(it.flat);
            break;
          }
        }
      };
      audio.onended = () => resolve();
      audio.onerror = () => reject(new Error('audio'));
      audio.src = url;
      audio.playbackRate = this.opts.rate;
      (audio as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
      audio.play().catch(reject);
    });
  }
}
