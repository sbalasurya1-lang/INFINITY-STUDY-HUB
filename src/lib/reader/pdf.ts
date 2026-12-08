import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

/**
 * The reader uses its OWN PDF.js worker (bundled with the app, so the version always matches).
 * It does not touch the global worker setting that other Hub tools may use.
 */
let sharedWorker: pdfjsLib.PDFWorker | null = null;
function getWorker(): pdfjsLib.PDFWorker | undefined {
  if (typeof Worker === 'undefined') return undefined;
  if (!sharedWorker) {
    try {
      sharedWorker = new pdfjsLib.PDFWorker({ port: new Worker(workerUrl, { type: 'module' }) });
    } catch {
      sharedWorker = null;
    }
  }
  return sharedWorker ?? undefined;
}

export const MAX_READER_FILE_MB = 50;

export interface ParsedFile {
  id: string;
  title: string;
  fileName: string;
  pageTexts: string[];
}

interface RawLine {
  text: string;
  y: number;
  h: number;
}

function hashId(name: string, size: number, modified: number): string {
  const s = `${name}|${size}|${modified}`;
  let h = 5381;
  for (let i = 0; i < s.length; i += 1) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `doc-${(h >>> 0).toString(36)}-${size.toString(36)}`;
}

function titleFromName(name: string): string {
  return name.replace(/\.(pdf|txt|md)$/i, '').replace(/[_-]+/g, ' ').replace(/\s{2,}/g, ' ').trim() || 'My document';
}

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const s = [...nums].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

/** Turn the pieces of text PDF.js gives us into lines. */
function toLines(items: any[]): RawLine[] {
  const lines: RawLine[] = [];
  let cur: RawLine | null = null;
  let prevEnd = 0;
  const flush = () => {
    if (cur && cur.text.trim()) lines.push({ ...cur, text: cur.text.replace(/\s+/g, ' ').trim() });
    cur = null;
  };
  for (const it of items) {
    if (!it || typeof it.str !== 'string') continue;
    const tr: number[] = Array.isArray(it.transform) ? it.transform : [];
    const x = tr[4] ?? 0;
    const y = tr[5] ?? 0;
    const h = Math.abs(tr[3] ?? 0) || Number(it.height) || 10;
    if (!cur || Math.abs(y - cur.y) > Math.max(2, h * 0.45)) {
      flush();
      cur = { text: '', y, h };
      prevEnd = x;
    }
    const gap = x - prevEnd;
    const needsSpace = cur.text.length > 0 && gap > h * 0.18 && !cur.text.endsWith(' ') && !it.str.startsWith(' ');
    cur.text += (needsSpace ? ' ' : '') + it.str;
    prevEnd = x + (Number(it.width) || 0);
    if (it.hasEOL) flush();
  }
  flush();
  return lines;
}

const normKey = (t: string) => t.replace(/\d+/g, '#').replace(/\s+/g, ' ').trim().toLowerCase();
const isPageNumber = (t: string) => /^\s*(page\s*)?\d{1,4}(\s*(of|\/)\s*\d{1,4})?\s*$/i.test(t);

/** Remove page numbers and headers or footers that repeat on most pages. */
function stripRepeating(pages: RawLine[][]): RawLine[][] {
  const counts = new Map<string, number>();
  if (pages.length >= 4) {
    for (const lines of pages) {
      const edge = new Set<string>([...lines.slice(0, 2), ...lines.slice(-2)].map((l) => normKey(l.text)).filter((k) => k.length > 2));
      edge.forEach((k) => counts.set(k, (counts.get(k) ?? 0) + 1));
    }
  }
  const limit = Math.max(3, Math.ceil(pages.length * 0.5));
  return pages.map((lines) =>
    lines.filter((l, i) => {
      if (isPageNumber(l.text)) return false;
      const isEdge = i < 2 || i >= lines.length - 2;
      return !(isEdge && (counts.get(normKey(l.text)) ?? 0) >= limit);
    })
  );
}

/** Join lines into paragraphs using the space between lines and where lines end. */
function toParagraphText(lines: RawLine[]): string {
  if (lines.length === 0) return '';
  const gaps: number[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const g = lines[i - 1].y - lines[i].y;
    if (g > 0) gaps.push(g);
  }
  const typical = median(gaps) || 12;
  const lengths = lines.map((l) => l.text.length).sort((a, b) => a - b);
  const longest = lengths[Math.floor(lengths.length * 0.9)] || 60;

  let out = lines[0].text;
  for (let i = 1; i < lines.length; i += 1) {
    const prev = lines[i - 1];
    const gap = prev.y - lines[i].y;
    const endsSentence = /[.!?:।]["”’')]*$/.test(prev.text);
    const shortLine = prev.text.length < longest * 0.62;
    const looksLikeHeading = !endsSentence && prev.text.length < longest * 0.5 && prev.text.length <= 70 && /^[A-Z0-9]/.test(lines[i].text);
    const newParagraph = gap > typical * 1.55 || (endsSentence && shortLine) || looksLikeHeading;
    out += newParagraph ? '\n\n' + lines[i].text : '\n' + lines[i].text;
  }
  return out;
}

function parseTextFile(raw: string): string[] {
  const text = raw
    .replace(/\r\n?/g, '\n')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/(\*\*|__|`)/g, '');
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const pages: string[] = [];
  let cur = '';
  for (const p of paragraphs) {
    if (cur && cur.length + p.length > 3000) {
      pages.push(cur);
      cur = '';
    }
    cur += (cur ? '\n\n' : '') + p;
  }
  if (cur) pages.push(cur);
  return pages;
}

export async function parseReaderFile(file: File, onProgress?: (done: number, total: number) => void): Promise<ParsedFile> {
  const name = file.name || 'document';
  const lower = name.toLowerCase();
  const isPdf = lower.endsWith('.pdf') || file.type === 'application/pdf';
  const isText = lower.endsWith('.txt') || lower.endsWith('.md') || file.type.startsWith('text/');
  if (!isPdf && !isText) throw new Error('Please choose a PDF (.pdf) or a text file (.txt).');
  if (file.size > MAX_READER_FILE_MB * 1024 * 1024) throw new Error(`That file is larger than ${MAX_READER_FILE_MB} MB. Please choose a smaller one.`);
  if (file.size === 0) throw new Error('That file is empty.');

  const id = hashId(name, file.size, file.lastModified || 0);
  const title = titleFromName(name);

  if (isText && !isPdf) {
    const pageTexts = parseTextFile(await file.text());
    if (pageTexts.length === 0) throw new Error('That text file has no readable text.');
    return { id, title, fileName: name, pageTexts };
  }

  const data = new Uint8Array(await file.arrayBuffer());
  let pdf: pdfjsLib.PDFDocumentProxy;
  try {
    pdf = await pdfjsLib.getDocument({ data, worker: getWorker(), useSystemFonts: true, isEvalSupported: false }).promise;
  } catch (e: any) {
    if (e?.name === 'PasswordException') throw new Error('This PDF is locked with a password. Please remove the password and try again.');
    throw new Error('This PDF could not be opened. It may be damaged. Please try another copy.');
  }

  const pageLines: RawLine[][] = [];
  const total = pdf.numPages;
  try {
    for (let n = 1; n <= total; n += 1) {
      const page = await pdf.getPage(n);
      const content = await page.getTextContent();
      pageLines.push(toLines(content.items as any[]));
      page.cleanup();
      onProgress?.(n, total);
      if (n % 3 === 0) await tick();
    }
  } finally {
    try {
      await pdf.destroy();
    } catch {
      /* nothing to clean up */
    }
  }

  const cleaned = stripRepeating(pageLines);
  const pageTexts = cleaned.map(toParagraphText);
  if (!pageTexts.some((t) => t.replace(/\s/g, '').length > 20)) {
    throw new Error('No readable text was found. This PDF looks like scanned pictures of pages, so there is no text to read aloud yet.');
  }
  return { id, title, fileName: name, pageTexts };
}
