import { friendlyError } from '../friendlyError';
import type { Story } from './types';

export const STORY_LANGUAGES = ['English', 'Hindi', 'Malayalam', 'Tamil', 'Telugu', 'Kannada', 'Marathi', 'Bengali', 'Gujarati'] as const;
export type StoryLanguage = (typeof STORY_LANGUAGES)[number];
export type StoryLength = 'short' | 'standard' | 'detailed';

export const LANG_TAG: Record<string, string> = {
  English: 'en-IN', Hindi: 'hi-IN', Malayalam: 'ml-IN', Tamil: 'ta-IN', Telugu: 'te-IN', Kannada: 'kn-IN', Marathi: 'mr-IN', Bengali: 'bn-IN', Gujarati: 'gu-IN',
};

export async function requestStory(p: { topic: string; grade: string; language: string; length: StoryLength; source?: string }, signal?: AbortSignal): Promise<Story> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 110_000);
  signal?.addEventListener('abort', () => ctl.abort(), { once: true });
  try {
    const res = await fetch('/api/story-video', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p),
      signal: ctl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error || 'The story could not be made right now. Please try again.');
    if (!data?.scenes?.length) throw new Error('The story came back empty. Please try again.');
    return data as Story;
  } catch (e) {
    throw new Error(friendlyError(e));
  } finally {
    clearTimeout(timer);
  }
}

/** One AI voice clip, returned as raw audio bytes. */
export async function requestVoiceClip(text: string, voice: string, signal?: AbortSignal): Promise<ArrayBuffer> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 40_000);
  signal?.addEventListener('abort', () => ctl.abort(), { once: true });
  try {
    const res = await fetch('/api/reader/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice }),
      signal: ctl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.audioBase64) throw new Error(data?.error || 'The AI voice is not available right now.');
    const bin = atob(data.audioBase64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  } finally {
    clearTimeout(timer);
  }
}
