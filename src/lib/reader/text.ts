import type { ReaderDoc, ReaderPage, SentenceItem } from './types';

const PH = ''; // stands in for a "." that must not end a sentence
const BREAK = ''; // marks a real sentence boundary

/* ───────────────────────── cleaning and splitting ───────────────────────── */

/** Tidy one chunk of text so it reads (and sounds) smoothly. */
export function cleanText(raw: string): string {
  return raw
    .replace(/[​-‍﻿]/g, '')
    .replace(/\[\d+(?:\s*[,–-]\s*\d+)*\]/g, '') // citation marks like [12] or [3, 4]
    .replace(/^[\s•▪●◦■□►▶‣⁃]+/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function joinLines(paragraph: string): string {
  let out = '';
  for (const rawLine of paragraph.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    if (!out) out = line;
    else if (/[A-Za-z]-$/.test(out) && /^[a-z]/.test(line)) out = out.slice(0, -1) + line; // re-join words split by a hyphen
    else out += ' ' + line;
  }
  return out;
}

/** Paragraphs are separated by a blank line. Lines inside one paragraph are joined. */
export function splitParagraphs(raw: string): string[] {
  return raw
    .replace(/\r\n?/g, '\n')
    .split(/\n{2,}/)
    .map((p) => cleanText(joinLines(p)))
    .filter((p) => p.length > 0);
}

/** Split one paragraph into sentences without breaking at "Dr.", "3.14", "U.S." or "Fig. 2". */
export function splitIntoSentences(paragraph: string): string[] {
  let t = paragraph;
  t = t.replace(/(\d)\.(\d)/g, `$1${PH}$2`);
  t = t.replace(/\b(?:[A-Za-z]\.){2,}/g, (m) => m.replace(/\./g, PH));
  t = t.replace(/\b(dr|mr|mrs|ms|prof|sr|jr|fig|eq|vol|pp|vs|approx|cf|viz)\./gi, (m) => m.slice(0, -1) + PH);
  t = t.replace(/\bno\.(?=\s*\d)/gi, (m) => m.slice(0, -1) + PH);
  // a boundary = end punctuation, then space, then anything except a lowercase English letter (also works for Hindi, Malayalam and other scripts)
  t = t.replace(/([.!?।॥]+["”’')\]]*)\s+(?![a-z])/g, `$1${BREAK}`);
  return t
    .split(BREAK)
    .map((s) => s.split(PH).join('.').trim())
    .filter((s) => s.length > 0);
}

export function looksLikeHeading(paragraph: string): boolean {
  const words = paragraph.split(/\s+/).length;
  return paragraph.length <= 90 && words <= 12 && !/[.!?:;,"”)।]$/.test(paragraph);
}

/* ───────────────────────── how hard is a sentence ───────────────────────── */

export function countSyllables(rawWord: string): number {
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, '');
  if (!word) return 0;
  if (word.length <= 3) return 1;
  const trimmed = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

export interface Readability {
  words: number;
  grade: number;
  tough: boolean;
  reason: string;
}

export function analyzeSentence(sentence: string): Readability {
  const words = sentence.match(/[A-Za-z0-9'’-]+/g) ?? [];
  const count = sentence.split(/\s+/).filter(Boolean).length;
  if (words.length === 0) return { words: count, grade: 0, tough: false, reason: '' };

  let syllables = 0;
  let longWords = 0;
  for (const w of words) {
    const s = countSyllables(w);
    syllables += s;
    if (s >= 3) longWords += 1;
  }
  const avgSyllables = syllables / words.length;
  const longRatio = longWords / words.length;
  const clauses = (sentence.match(/[,;:()—–]/g) ?? []).length + 1;
  const grade = Math.max(1, Math.round((0.39 * words.length + 11.8 * avgSyllables - 15.59) * 10) / 10);

  const reasons: string[] = [];
  if (words.length >= 26) reasons.push('very long');
  if (longRatio >= 0.26 && words.length >= 10) reasons.push('heavy words');
  if (clauses >= 5) reasons.push('many parts');
  if (grade >= 13 && reasons.length === 0) reasons.push('advanced wording');

  const tough = reasons.length > 0;
  return {
    words: count,
    grade,
    tough,
    reason: tough ? reasons[0].charAt(0).toUpperCase() + reasons.join(' and ').slice(1) : '',
  };
}

/* ───────────────────────── building a document ───────────────────────── */

export function buildPage(pageNumber: number, rawText: string, startFlat: number): ReaderPage {
  const paragraphs = splitParagraphs(rawText);
  const sentences: SentenceItem[] = [];
  let index = 0;
  paragraphs.forEach((paragraph, para) => {
    const heading = looksLikeHeading(paragraph);
    const parts = heading ? [paragraph] : splitIntoSentences(paragraph);
    for (const text of parts) {
      const r = heading ? { words: text.split(/\s+/).length, grade: 0, tough: false, reason: '' } : analyzeSentence(text);
      sentences.push({
        id: `p${pageNumber}-s${index}`,
        flat: startFlat + sentences.length,
        page: pageNumber,
        index,
        para,
        text,
        words: r.words,
        grade: r.grade,
        tough: r.tough,
        reason: r.reason,
        heading,
      });
      index += 1;
    }
  });
  return { page: pageNumber, text: rawText, sentences };
}

export function buildDoc(meta: { id: string; title: string; fileName: string; createdAt: number }, pageTexts: string[]): ReaderDoc {
  const pages: ReaderPage[] = [];
  const flat: SentenceItem[] = [];
  let totalWords = 0;
  pageTexts.forEach((raw, i) => {
    const page = buildPage(i + 1, raw, flat.length);
    pages.push(page);
    for (const s of page.sentences) {
      flat.push(s);
      totalWords += s.words;
    }
  });
  return { ...meta, pageCount: pages.length, pages, flat, totalWords };
}

/* ───────────────────────── helpers for speaking ───────────────────────── */

export function wordSpans(text: string): Array<{ start: number; end: number }> {
  const spans: Array<{ start: number; end: number }> = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) spans.push({ start: m.index, end: m.index + m[0].length });
  return spans;
}

/** Long sentences are spoken in pieces. Browsers can stop in the middle of very long utterances. */
export function chunkForSpeech(text: string, max = 200): Array<{ text: string; offset: number }> {
  if (text.length <= max) return [{ text, offset: 0 }];
  const out: Array<{ text: string; offset: number }> = [];
  let start = 0;
  while (start < text.length) {
    if (text.length - start <= max) {
      out.push({ text: text.slice(start), offset: start });
      break;
    }
    const window = text.slice(start, start + max);
    let cut = Math.max(window.lastIndexOf('; '), window.lastIndexOf(': '), window.lastIndexOf(', '), window.lastIndexOf(' — '));
    if (cut < max * 0.4) cut = window.lastIndexOf(' ');
    if (cut <= 0) cut = max - 1;
    const end = start + cut + 1;
    out.push({ text: text.slice(start, end), offset: start });
    start = end;
  }
  return out;
}

/** Pick a speech language from the letters in the text. */
export function detectLang(text: string): string {
  if (/[ഀ-ൿ]/.test(text)) return 'ml-IN';
  if (/[ऀ-ॿ]/.test(text)) return 'hi-IN';
  if (/[஀-௿]/.test(text)) return 'ta-IN';
  if (/[ఀ-౿]/.test(text)) return 'te-IN';
  if (/[ಀ-೿]/.test(text)) return 'kn-IN';
  if (/[ঀ-৿]/.test(text)) return 'bn-IN';
  if (/[઀-૿]/.test(text)) return 'gu-IN';
  if (/[਀-੿]/.test(text)) return 'pa-IN';
  if (/[؀-ۿ]/.test(text)) return 'ur-IN';
  return 'en-IN';
}

export function estimateMinutes(words: number, rate: number): number {
  if (words <= 0 || rate <= 0) return 0;
  return Math.max(1, Math.round(words / (165 * rate)));
}

/** A short topic name for notes and quizzes. */
export function topicFromText(text: string): string {
  const first = splitParagraphs(text)[0] ?? '';
  return first.split(/\s+/).slice(0, 8).join(' ');
}

/** Choose the pages that best match a question, so answers use the whole document, not just the first part. */
export function pickRelevantPages(doc: ReaderDoc, question: string, currentPage: number, maxChars = 14000): { text: string; pages: number[] } {
  const stop = new Set(['the', 'a', 'an', 'is', 'are', 'was', 'were', 'of', 'to', 'in', 'on', 'and', 'or', 'what', 'why', 'how', 'who', 'when', 'where', 'does', 'do', 'did', 'this', 'that', 'it', 'for', 'with', 'about', 'explain', 'tell', 'me']);
  const terms = (question.toLowerCase().match(/[a-z0-9ऀ-ൿ]{3,}/g) ?? []).filter((w) => !stop.has(w));
  const scored = doc.pages.map((p) => {
    const lower = p.text.toLowerCase();
    let score = p.page === currentPage ? 2 : 0;
    for (const t of terms) {
      let from = 0;
      let hits = 0;
      while (hits < 8) {
        const at = lower.indexOf(t, from);
        if (at === -1) break;
        hits += 1;
        from = at + t.length;
      }
      score += hits;
    }
    return { page: p.page, text: p.text, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const chosen: Array<{ page: number; text: string }> = [];
  let used = 0;
  for (const s of scored) {
    if (s.score <= 0 && chosen.length > 0) break;
    const chunk = s.text.slice(0, Math.max(1500, Math.floor(maxChars / 4)));
    if (used + chunk.length > maxChars) break;
    chosen.push({ page: s.page, text: chunk });
    used += chunk.length;
    if (chosen.length >= 6) break;
  }
  chosen.sort((a, b) => a.page - b.page);
  return { text: chosen.map((c) => `[Page ${c.page}]\n${c.text}`).join('\n\n'), pages: chosen.map((c) => c.page) };
}
