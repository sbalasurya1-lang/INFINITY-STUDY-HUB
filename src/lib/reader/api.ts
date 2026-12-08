import { friendlyError } from '../friendlyError';
import type { AiVoiceName, ExplainResult, FlashCard, FunFact, KeyWord, PageSummary, QuizQuestion, SimplifyResult } from './types';

async function post<T>(url: string, body: unknown, timeoutMs = 45_000): Promise<T> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error || 'The AI could not answer right now. Please try again.');
    return data as T;
  } catch (e) {
    throw new Error(friendlyError(e));
  } finally {
    clearTimeout(timer);
  }
}

const ai = <T>(mode: string, payload: Record<string, unknown>, timeoutMs?: number) =>
  post<{ data: T }>('/api/reader/ai', { mode, ...payload }, timeoutMs).then((r) => r.data);

export const readerApi = {
  /** A tough sentence becomes three easier versions plus word meanings. */
  simplify: (p: { sentence: string; before?: string; after?: string; title?: string }) => ai<SimplifyResult>('simplify', p),

  /** Easier versions of several hard sentences at once (used quietly while reading). */
  simplifyBatch: async (items: Array<{ id: string; text: string }>): Promise<Record<string, string>> => {
    const data = await ai<{ items: Array<{ id: string; simple: string }> }>('simplify_batch', { items }, 40_000);
    const out: Record<string, string> = {};
    for (const it of data.items ?? []) if (it?.id && it?.simple) out[it.id] = it.simple;
    return out;
  },

  explain: (p: { text: string; language: string; languageName: string }) => ai<ExplainResult>('explain', p),
  summary: (text: string, page: number) => ai<PageSummary>('summary', { text, page }),
  terms: (text: string) => ai<{ terms: KeyWord[] }>('terms', { text }).then((d) => d.terms ?? []),
  quiz: (text: string, count = 5) => ai<{ questions: QuizQuestion[] }>('quiz', { text, count }, 60_000).then((d) => d.questions ?? []),
  cards: (text: string, count = 8) => ai<{ cards: FlashCard[] }>('cards', { text, count }, 60_000).then((d) => d.cards ?? []),
  ask: (context: string, question: string) => ai<{ answer: string; quote?: string; page?: number }>('ask', { context, question }),
  funFact: (text: string) => ai<FunFact>('funfact', { text }, 30_000),

  /** AI voice: returns a short-lived audio URL for a few sentences. */
  tts: async (text: string, voice: AiVoiceName): Promise<string> => {
    const r = await post<{ audioBase64: string; mimeType?: string }>('/api/reader/tts', { text, voice }, 40_000);
    const bin = atob(r.audioBase64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: r.mimeType || 'audio/wav' }));
  },
};
