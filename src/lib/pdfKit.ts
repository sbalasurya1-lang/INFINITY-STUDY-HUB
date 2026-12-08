/**
 * pdfKit: one clean, flowing PDF engine for the whole site.
 *
 * Why it exists: the old generators placed every line at a hard-coded y position with the built-in Helvetica font,
 * which cannot print symbols such as ² √ → ≤ π. That produced garbled text and overlapping blocks. This kit
 *  1. embeds a Unicode font (DejaVu Sans, served from /fonts) so maths and science symbols print correctly,
 *  2. MEASURES every block before drawing it and moves to a new page when it does not fit (nothing overlaps),
 *  3. uses one theme (the website's blue/violet) for every PDF.
 */
import jsPDF from 'jspdf';
import { hasIndic, lineToPicture, prepareIndicFonts, wrapIndic } from './indicText';
import type { IndicStyle } from './indicText';

export type RGB = [number, number, number];

export const THEME = {
  ink: [24, 28, 48] as RGB,
  body: [52, 58, 82] as RGB,
  muted: [118, 126, 154] as RGB,
  line: [226, 230, 244] as RGB,
  paper: [255, 255, 255] as RGB,
  tint: [246, 248, 255] as RGB,
  night: [8, 10, 22] as RGB,
  night2: [20, 26, 60] as RGB,
  blue: [91, 140, 255] as RGB,
  blueDeep: [52, 86, 214] as RGB,
  violet: [155, 123, 255] as RGB,
  violetDeep: [104, 72, 210] as RGB,
  teal: [20, 160, 148] as RGB,
  amber: [214, 140, 24] as RGB,
  rose: [214, 62, 128] as RGB,
  green: [24, 150, 90] as RGB,
};

const KIND: Record<string, { bar: RGB; bg: RGB; label: string }> = {
  tip: { bar: THEME.blue, bg: [238, 244, 255], label: 'TIP' },
  note: { bar: THEME.violet, bg: [244, 240, 255], label: 'NOTE' },
  fact: { bar: THEME.amber, bg: [255, 247, 232], label: 'DID YOU KNOW?' },
  warn: { bar: THEME.rose, bg: [255, 238, 246], label: 'WATCH OUT' },
  exam: { bar: THEME.teal, bg: [232, 249, 247], label: 'EXAM TIP' },
  answer: { bar: THEME.green, bg: [232, 247, 239], label: 'ANSWER' },
};

/* ───────────── text safety ───────────── */

/** Remove markdown/LaTeX noise and anything the embedded font cannot print (emoji, other scripts). */
export function pdfSafe(input: unknown, unicode = true): string {
  if (input === undefined || input === null) return '';
  let t = String(input);
  t = t.replace(/```[a-zA-Z]*\n?([\s\S]*?)```/g, '$1').replace(/`([^`]+)`/g, '$1');
  t = t.replace(/<\/?[a-zA-Z][^>]*>/g, '');
  t = t.replace(/^#{1,6}\s+/gm, '');
  t = t.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*\n]+)\*/g, '$1').replace(/__([^_]+)__/g, '$1').replace(/~~([^~]+)~~/g, '$1');
  t = t.replace(/\\\[([\s\S]*?)\\\]/g, '$1').replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\$\$([\s\S]*?)\$\$/g, '$1').replace(/\$([^$\n]+)\$/g, '$1');
  for (let i = 0; i < 3; i++) t = t.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');
  t = t
    .replace(/\\sqrt\[([^\]]+)\]\{([^{}]+)\}/g, '$1√($2)')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\times/g, ' × ').replace(/\\div/g, ' ÷ ').replace(/\\pm/g, ' ± ').replace(/\\cdot/g, ' · ')
    .replace(/\\leq?\b/g, ' ≤ ').replace(/\\geq?\b/g, ' ≥ ').replace(/\\neq?\b/g, ' ≠ ').replace(/\\approx/g, ' ≈ ')
    .replace(/\\infty/g, '∞').replace(/\\(?:long)?rightarrow|\\to\b/g, ' → ').replace(/\\leftarrow/g, ' ← ')
    .replace(/\\(?:degree|circ)/g, '°').replace(/\\pi\b/g, 'π').replace(/\\theta/g, 'θ').replace(/\\alpha/g, 'α').replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ').replace(/\\lambda/g, 'λ').replace(/\\mu/g, 'μ').replace(/\\omega/g, 'ω').replace(/\\Delta/g, 'Δ').replace(/\\sigma/g, 'σ')
    .replace(/\\(?:text|mathbf|mathit|mathrm)\{([^{}]*)\}/g, '$1').replace(/\\left|\\right/g, '').replace(/\\[,;! ]/g, ' ');
  const sup: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', n: 'ⁿ', '+': '⁺', '-': '⁻' };
  t = t.replace(/\^\{?([0-9n+-]{1,3})\}?/g, (_m, g: string) => g.split('').map((c) => sup[c] || c).join(''));
  const sub: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  // chemical formulas: H2O, CO2, H2SO4, Ca(OH)2 ... only when a capitalised element precedes the digit
  t = t.replace(/\b((?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*){2,})\b/g, (m) =>
    /\d/.test(m) ? m.replace(/([A-Za-z)])(\d+)/g, (_x, a: string, d: string) => a + d.split('').map((c) => sub[c]).join('')) : m
  );
  t = t.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-').replace(/…/g, '...').replace(/^[-*+]\s+/gm, '• ');
  // strip emoji / symbols and scripts the font does not have
  const indic = hasIndic(t);
  // Indian-language letters are kept (they are drawn by the browser, see indicText.ts); the zero-width joiners they need are kept too
  t = t.replace(indic ? /[\u{1F000}-\u{1FFFF}\u{FE0F}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{0E00}-\u{0EFF}\u{3000}-\u{9FFF}]/gu : /[\u{1F000}-\u{1FFFF}\u{FE0F}\u{200D}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{0900}-\u{0DFF}\u{0E00}-\u{0EFF}\u{3000}-\u{9FFF}]/gu, '');
  if (!unicode) {
    t = t.replace(/[^\x09\x0A\x20-\x7E -ÿ]/g, (c) => ({ '²': '^2', '³': '^3', '√': 'sqrt', '→': '->', '←': '<-', '≤': '<=', '≥': '>=', '≠': '!=', '≈': '~', '×': 'x', '°': ' deg', 'π': 'pi', '•': '-' } as Record<string, string>)[c] || '');
  }
  return t.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

/* ───────────── fonts ───────────── */

type FontPack = { r: string; b: string; i: string };
let fontPromise: Promise<FontPack | null> | null = null;

function toB64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let s = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) s += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(s);
}

function loadFonts(): Promise<FontPack | null> {
  if (!fontPromise) {
    fontPromise = (async () => {
      try {
        const base = (typeof document !== 'undefined' && document.baseURI) || '/';
        const get = async (f: string) => {
          const res = await fetch(new URL(`fonts/${f}`, base).toString());
          if (!res.ok) throw new Error(f);
          return toB64(await res.arrayBuffer());
        };
        const [r, b, i] = await Promise.all([get('DejaVuSans.ttf'), get('DejaVuSans-Bold.ttf'), get('DejaVuSans-Oblique.ttf')]);
        return { r, b, i };
      } catch {
        fontPromise = null; // allow a retry next time
        return null;
      }
    })();
  }
  return fontPromise;
}

/* ───────────── block model ───────────── */

export type PdfBlock =
  | { t: 'h1'; text: string; pageBreak?: boolean }
  | { t: 'h2'; text: string }
  | { t: 'h3'; text: string }
  | { t: 'p'; text: string }
  | { t: 'bullets'; items: string[]; numbered?: boolean }
  | { t: 'callout'; kind: keyof typeof KIND; title?: string; text: string }
  | { t: 'table'; head: string[]; rows: string[][]; widths?: number[] }
  | { t: 'qa'; q: string; a: string; marks?: string | number }
  | { t: 'mcq'; q: string; options: string[]; answerIndex?: number; explanation?: string }
  | { t: 'formula'; text: string; label?: string; note?: string }
  | { t: 'cards'; items: { title: string; text: string; tag?: string }[]; cols?: 2 | 3 }
  | { t: 'chips'; items: string[] }
  | { t: 'image'; dataUrl: string; caption?: string; maxH?: number }
  | { t: 'spacer'; h?: number }
  | { t: 'pagebreak' };

export interface PdfSpec {
  title: string;
  subtitle?: string;
  kicker?: string;
  meta?: string[];
  /** short running title shown in page headers */
  running?: string;
  blocks: PdfBlock[];
  /** extra line printed on the last page */
  closing?: string;
}

/* ───────────── builder ───────────── */

const W = 210;
const H = 297;
const MX = 16;
const CW = W - MX * 2;
const TOP = 26;
const BOTTOM = 277;
const PT = 0.3528;

export class PdfBuilder {
  doc: jsPDF;
  y = TOP;
  unicode: boolean;
  running = '';
  private hasCover = false;
  private sectionNo = 0;

  constructor(doc: jsPDF, unicode: boolean) {
    this.doc = doc;
    this.unicode = unicode;
  }

  /* low-level */
  private fam() { return this.unicode ? 'DejaVu' : 'helvetica'; }
  setFont(style: 'normal' | 'bold' | 'italic', size: number, color: RGB = THEME.body) {
    const st = !this.unicode && style === 'italic' ? 'italic' : style;
    this.doc.setFont(this.fam(), st);
    this.doc.setFontSize(size);
    this.doc.setTextColor(...color);
  }
  /** line height (mm) for a font size (pt) */
  lh(size: number, k = 1.5) { return size * PT * k; }
  /** wrap text to a width; the font is set first because jsPDF measures with the CURRENT font */
  wrap(text: string, width: number, size?: number, style: 'normal' | 'bold' | 'italic' = 'normal'): string[] {
    if (size) this.setFont(style, size);
    const s = pdfSafe(text, this.unicode);
    if (!s) return [];
    return s.split('\n').flatMap((para) => (para.trim() ? (this.doc.splitTextToSize(para, width) as string[]) : ['']));
  }
  private fill(c: RGB) { this.doc.setFillColor(...c); }
  private stroke(c: RGB, w = 0.3) { this.doc.setDrawColor(...c); this.doc.setLineWidth(w); }
  private gradientBand(x: number, y: number, w: number, h: number, a: RGB, b: RGB, steps = 48) {
    const sw = w / steps;
    for (let i = 0; i < steps; i++) {
      const k = i / (steps - 1);
      this.fill([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k].map(Math.round) as RGB);
      this.doc.rect(x + i * sw, y, sw + 0.4, h, 'F');
    }
  }

  newPage() {
    this.doc.addPage();
    this.y = TOP;
  }
  ensure(h: number) {
    if (this.y + h > BOTTOM) this.newPage();
  }
  space(h: number) { this.y += h; }

  /* cover */
  cover(spec: PdfSpec) {
    const d = this.doc;
    this.hasCover = true;
    this.running = spec.running || spec.title;
    this.fill(THEME.night);
    d.rect(0, 0, W, H, 'F');
    // soft colour fields (stacked translucent-looking discs built from solid fills)
    const disc = (cx: number, cy: number, r: number, c: RGB, steps = 14) => {
      for (let i = steps; i >= 1; i--) {
        const k = i / steps;
        const mix = (v: number, bg: number) => Math.round(bg + (v - bg) * (1 - k) * 0.55);
        this.fill([mix(c[0], THEME.night[0]), mix(c[1], THEME.night[1]), mix(c[2], THEME.night[2])]);
        d.circle(cx, cy, r * k, 'F');
      }
    };
    disc(40, 40, 95, THEME.blue);
    disc(190, 110, 80, THEME.violet);
    disc(60, 260, 70, THEME.teal);
    this.gradientBand(0, 0, W, 2.2, THEME.blue, THEME.violet);

    // brand
    this.fill(THEME.blue);
    d.roundedRect(MX, 20, 11, 11, 3, 3, 'F');
    this.setFont('bold', 13, [255, 255, 255]);
    d.text('∞', MX + 5.5, 27.7, { align: 'center' });
    this.setFont('bold', 11, [255, 255, 255]);
    d.text('Infinity Study Hub', MX + 15, 27);

    if (spec.kicker) {
      this.fill([255, 255, 255]);
      this.setFont('bold', 8, THEME.blue);
      const kw = d.getTextWidth(pdfSafe(spec.kicker, this.unicode).toUpperCase()) + 9;
      d.roundedRect(MX, 92, kw, 7.5, 3.75, 3.75, 'F');
      d.text(pdfSafe(spec.kicker, this.unicode).toUpperCase(), MX + 4.5, 97.1);
    }
    this.setFont('bold', 30, [255, 255, 255]);
    const tl = this.wrap(spec.title, CW - 6, 30, 'bold');
    let y = 114;
    for (const l of tl.slice(0, 4)) { d.text(l, MX, y); y += 13; }
    if (spec.subtitle) {
      this.setFont('normal', 12.5, [196, 208, 255]);
      for (const l of this.wrap(spec.subtitle, CW - 10, 12.5).slice(0, 4)) { d.text(l, MX, y + 2); y += 7; }
    }
    this.gradientBand(MX, y + 8, 38, 1.4, THEME.blue, THEME.violet);
    if (spec.meta?.length) {
      this.setFont('normal', 9.5, [176, 188, 226]);
      let my = y + 20;
      for (const m of spec.meta.slice(0, 6)) { d.text(pdfSafe(m, this.unicode), MX, my); my += 6; }
    }
    this.setFont('normal', 8.5, [140, 152, 196]);
    d.text('Free for every student  ·  CBSE Class 1-12  ·  Made with Infinity Study Hub', MX, H - 16);
    this.newPage();
  }

  /* headings */
  h1(text: string, pageBreak = false) {
    this.sectionNo += 1;
    if (pageBreak && this.y > TOP + 4) this.newPage();
    this.ensure(26);
    const d = this.doc;
    this.gradientBand(MX, this.y, 3, 10.5, THEME.blue, THEME.violet, 6);
    this.setFont('bold', 16, THEME.ink);
    const lines = this.wrap(text, CW - 10, 16, 'bold');
    let ty = this.y + 7.6;
    for (const l of lines) { d.text(l, MX + 7, ty); ty += this.lh(16, 1.25); }
    this.y = Math.max(this.y + 12, ty - 2);
    this.stroke(THEME.line, 0.4);
    d.line(MX, this.y, W - MX, this.y);
    this.y += 5;
  }
  h2(text: string) {
    const lines = this.wrap(text, CW, 12, 'bold');
    this.ensure(lines.length * this.lh(12, 1.3) + 32);
    this.y += 2.5;
    for (const l of lines) { this.setFont('bold', 12, THEME.blueDeep); this.doc.text(l, MX, this.y + 3.6); this.y += this.lh(12, 1.3); }
    this.y += 2;
  }
  h3(text: string) {
    const lines = this.wrap(text, CW, 10.5, 'bold');
    this.ensure(lines.length * this.lh(10.5, 1.3) + 26);
    for (const l of lines) { this.setFont('bold', 10.5, THEME.violetDeep); this.doc.text(l, MX, this.y + 3.4); this.y += this.lh(10.5, 1.3); }
    this.y += 1.5;
  }

  /** a paragraph that is allowed to continue onto the next page, line by line */
  p(text: string, o: { x?: number; width?: number; size?: number; color?: RGB; style?: 'normal' | 'bold' | 'italic'; after?: number } = {}) {
    const size = o.size ?? 10;
    const x = o.x ?? MX;
    const width = o.width ?? CW;
    const lines = this.wrap(text, width, size, o.style || 'normal');
    const lh = this.lh(size, 1.55);
    for (const l of lines) {
      this.ensure(lh);
      this.setFont(o.style || 'normal', size, o.color || THEME.body);
      this.doc.text(l, x, this.y + size * PT * 0.95);
      this.y += lh;
    }
    this.y += o.after ?? 2.2;
  }

  bullets(items: string[], numbered = false) {
    const size = 10;
    const lh = this.lh(size, 1.55);
    const indent = numbered ? 9 : 6;
    items.forEach((it, idx) => {
      const lines = this.wrap(it, CW - indent - 2, size);
      if (!lines.length) return;
      this.ensure(Math.min(lines.length, 3) * lh);
      for (let i = 0; i < lines.length; i++) {
        this.ensure(lh);
        if (i === 0) {
          if (numbered) {
            this.setFont('bold', 9, THEME.blueDeep);
            this.doc.text(`${idx + 1}.`, MX + 1, this.y + size * PT * 0.95);
          } else {
            this.fill(THEME.blue);
            this.doc.circle(MX + 2, this.y + lh * 0.46, 0.85, 'F');
          }
        }
        this.setFont('normal', size, THEME.body);
        this.doc.text(lines[i], MX + indent, this.y + size * PT * 0.95);
        this.y += lh;
      }
      this.y += 0.9;
    });
    this.y += 1.5;
  }

  callout(kind: keyof typeof KIND, text: string, title?: string) {
    const k = KIND[kind] || KIND.note;
    const size = 9.6;
    const lh = this.lh(size, 1.55);
    const lines = this.wrap(text, CW - 12, size);
    const head = title || k.label;
    const hh = 6.5;
    const bodyMax = Math.floor((BOTTOM - TOP - hh - 8) / lh);
    const shown = lines.slice(0, bodyMax);
    const h = hh + shown.length * lh + 5;
    this.ensure(h + 2);
    const d = this.doc;
    this.fill(k.bg);
    d.roundedRect(MX, this.y, CW, h, 2.2, 2.2, 'F');
    this.fill(k.bar);
    d.roundedRect(MX, this.y, 2.4, h, 1.2, 1.2, 'F');
    this.setFont('bold', 7.8, k.bar);
    d.text(pdfSafe(head, this.unicode).toUpperCase(), MX + 7, this.y + 5.4);
    this.setFont('normal', size, THEME.ink);
    let ty = this.y + hh + 2.4;
    for (const l of shown) { d.text(l, MX + 7, ty + 1.2); ty += lh; }
    this.y += h + 3.5;
  }

  formula(text: string, label?: string, note?: string) {
    const size = 12;
    const lines = this.wrap(text, CW - 16, size, 'bold');
    const lh = this.lh(size, 1.45);
    const noteLines = note ? this.wrap(note, CW - 16, 8.6, 'italic') : [];
    const h = (label ? 6 : 2) + lines.length * lh + (noteLines.length ? noteLines.length * this.lh(8.6, 1.5) + 2 : 0) + 5;
    this.ensure(h + 2);
    const d = this.doc;
    this.fill(THEME.tint);
    this.stroke([210, 220, 250], 0.4);
    d.roundedRect(MX, this.y, CW, h, 2.2, 2.2, 'FD');
    let ty = this.y + 3;
    if (label) {
      this.setFont('bold', 7.8, THEME.violetDeep);
      d.text(pdfSafe(label, this.unicode).toUpperCase(), MX + 6, ty + 2.6);
      ty += 5.5;
    }
    this.setFont('bold', size, THEME.ink);
    for (const l of lines) { d.text(l, W / 2, ty + size * PT, { align: 'center' }); ty += lh; }
    if (noteLines.length) {
      this.setFont('italic', 8.6, THEME.muted);
      for (const l of noteLines) { d.text(l, W / 2, ty + 3, { align: 'center' }); ty += this.lh(8.6, 1.5); }
    }
    this.y += h + 3;
  }

  chips(items: string[]) {
    const d = this.doc;
    this.setFont('bold', 8.5, THEME.blueDeep);
    let x = MX;
    let rowH = 7.4;
    this.ensure(rowH + 2);
    for (const raw of items) {
      const t = pdfSafe(raw, this.unicode);
      if (!t) continue;
      const w = d.getTextWidth(t) + 8;
      if (x + w > W - MX) { x = MX; this.y += rowH + 2; this.ensure(rowH + 2); }
      this.fill([236, 242, 255]);
      d.roundedRect(x, this.y, w, rowH, 3.7, 3.7, 'F');
      this.setFont('bold', 8.5, THEME.blueDeep);
      d.text(t, x + 4, this.y + 4.9);
      x += w + 2.5;
    }
    this.y += rowH + 4;
  }

  table(head: string[], rows: string[][], widths?: number[]) {
    const d = this.doc;
    const n = head.length;
    const ratios = widths && widths.length === n ? widths : head.map(() => 1);
    const total = ratios.reduce((a, b) => a + b, 0);
    const cw = ratios.map((r) => (CW * r) / total);
    const size = 9;
    const lh = this.lh(size, 1.45);
    const pad = 2.4;

    const drawHead = () => {
      const hl = head.map((h, i) => this.wrap(h, cw[i] - pad * 2, 8.6, 'bold'));
      const hh = Math.max(...hl.map((l) => l.length)) * this.lh(8.6, 1.4) + pad * 2 - 0.6;
      this.ensure(hh + lh * 2 + pad * 2);
      this.fill(THEME.blueDeep);
      d.roundedRect(MX, this.y, CW, hh, 1.6, 1.6, 'F');
      let x = MX;
      head.forEach((_h, i) => {
        this.setFont('bold', 8.6, [255, 255, 255]);
        hl[i].forEach((l, li) => d.text(l, x + pad, this.y + pad + 2.6 + li * this.lh(8.6, 1.4)));
        x += cw[i];
      });
      this.y += hh;
    };
    drawHead();
    rows.forEach((r, ri) => {
      const cells = head.map((_h, i) => this.wrap(r[i] ?? '', cw[i] - pad * 2, size, i === 0 ? 'bold' : 'normal'));
      const maxLines = Math.max(1, ...cells.map((c) => c.length));
      const rh = maxLines * lh + pad * 2;
      if (this.y + rh > BOTTOM) { this.newPage(); drawHead(); }
      if (ri % 2 === 0) { this.fill(THEME.tint); d.rect(MX, this.y, CW, rh, 'F'); }
      this.stroke(THEME.line, 0.25);
      d.line(MX, this.y + rh, W - MX, this.y + rh);
      let x = MX;
      cells.forEach((c, i) => {
        this.setFont(i === 0 ? 'bold' : 'normal', size, i === 0 ? THEME.ink : THEME.body);
        c.forEach((l, li) => d.text(l, x + pad, this.y + pad + size * PT * 0.95 + li * lh));
        x += cw[i];
      });
      this.y += rh;
    });
    this.y += 4;
  }

  qa(q: string, a: string, marks?: string | number, no?: number) {
    const qs = 10;
    const as = 9.6;
    const qLines = this.wrap(q, CW - 16, qs, 'bold');
    const aLines = this.wrap(a, CW - 10, as);
    const qh = qLines.length * this.lh(qs, 1.5);
    const ah = aLines.length * this.lh(as, 1.55);
    const total = qh + ah + 11;
    const d = this.doc;
    // keep the question together with the start of its answer
    this.ensure(Math.min(total, qh + this.lh(as, 1.55) * 3 + 11));
    const startY = this.y;
    this.fill(THEME.violet);
    d.roundedRect(MX, this.y + 0.4, 7, 5.6, 1.4, 1.4, 'F');
    this.setFont('bold', 8, [255, 255, 255]);
    d.text(no ? `Q${no}` : 'Q', MX + 3.5, this.y + 4.3, { align: 'center' });
    this.setFont('bold', qs, THEME.ink);
    let ty = this.y;
    qLines.forEach((l) => { d.text(l, MX + 10, ty + qs * PT * 0.95 + 0.6); ty += this.lh(qs, 1.5); });
    if (marks !== undefined && marks !== '') {
      this.setFont('bold', 7.6, THEME.muted);
      d.text(`[${marks}]`, W - MX, startY + 4.3, { align: 'right' });
    }
    this.y = ty + 1;
    this.setFont('bold', 7.8, THEME.green);
    this.ensure(5);
    d.text('ANSWER', MX + 10, this.y + 3);
    this.y += 4.2;
    for (const l of aLines) {
      this.ensure(this.lh(as, 1.55));
      this.setFont('normal', as, THEME.body);
      d.text(l, MX + 10, this.y + as * PT * 0.95);
      this.y += this.lh(as, 1.55);
    }
    this.y += 3.5;
  }

  mcq(q: string, options: string[], answerIndex?: number, explanation?: string, no?: number) {
    const qs = 10;
    const os = 9.4;
    const qLines = this.wrap(`${no ? no + '. ' : ''}${q}`, CW, qs, 'bold');
    const oLines = options.map((o) => this.wrap(o, CW - 14, os));
    const exLines = explanation ? this.wrap(explanation, CW - 8, 8.8, 'italic') : [];
    const h = qLines.length * this.lh(qs, 1.5) + oLines.reduce((s, l) => s + l.length * this.lh(os, 1.5) + 1, 0) + (exLines.length ? exLines.length * this.lh(8.8, 1.5) + 3 : 0) + 3;
    this.ensure(Math.min(h, 70));
    const d = this.doc;
    qLines.forEach((l) => { this.ensure(this.lh(qs, 1.5)); this.setFont('bold', qs, THEME.ink); d.text(l, MX, this.y + qs * PT * 0.95); this.y += this.lh(qs, 1.5); });
    this.y += 0.8;
    options.forEach((_o, i) => {
      const lines = oLines[i];
      this.ensure(lines.length * this.lh(os, 1.5) + 1);
      const correct = answerIndex === i;
      if (correct) { this.fill([226, 246, 236]); d.roundedRect(MX + 3, this.y - 0.4, CW - 3, lines.length * this.lh(os, 1.5) + 0.8, 1.2, 1.2, 'F'); }
      this.setFont('bold', os, correct ? THEME.green : THEME.blueDeep);
      d.text(`${String.fromCharCode(65 + i)}.`, MX + 5, this.y + os * PT * 0.95);
      this.setFont(correct ? 'bold' : 'normal', os, correct ? THEME.green : THEME.body);
      lines.forEach((l, li) => d.text(l, MX + 12, this.y + os * PT * 0.95 + li * this.lh(os, 1.5)));
      this.y += lines.length * this.lh(os, 1.5) + 1;
    });
    if (exLines.length) {
      this.y += 0.8;
      for (const l of exLines) { this.ensure(this.lh(8.8, 1.5)); this.setFont('italic', 8.8, THEME.muted); d.text(l, MX + 4, this.y + 3); this.y += this.lh(8.8, 1.5); }
    }
    this.y += 4;
  }

  cards(items: { title: string; text: string; tag?: string }[], cols: 2 | 3 = 2) {
    const gap = 4;
    const cw = (CW - gap * (cols - 1)) / cols;
    const size = cols === 3 ? 8.8 : 9.2;
    const d = this.doc;
    for (let i = 0; i < items.length; i += cols) {
      const row = items.slice(i, i + cols);
      const prepared = row.map((c) => ({
        c,
        t: this.wrap(c.title, cw - 8, 10, 'bold'),
        b: this.wrap(c.text, cw - 8, size),
      }));
      const hs = prepared.map((p) => 5 + p.t.length * this.lh(10, 1.35) + 1.5 + p.b.length * this.lh(size, 1.5) + 4 + (p.c.tag ? 4 : 0));
      const rh = Math.min(Math.max(...hs), BOTTOM - TOP - 4);
      this.ensure(rh + 1);
      prepared.forEach((p, ci) => {
        const x = MX + ci * (cw + gap);
        this.fill(THEME.tint);
        this.stroke([214, 222, 250], 0.35);
        d.roundedRect(x, this.y, cw, rh, 2.4, 2.4, 'FD');
        this.gradientBand(x + 4, this.y + 3.2, 9, 0.9, THEME.blue, THEME.violet, 8);
        let ty = this.y + 5.5;
        if (p.c.tag) { this.setFont('bold', 7, THEME.violetDeep); d.text(pdfSafe(p.c.tag, this.unicode).toUpperCase(), x + 4, ty + 1.2); ty += 4; }
        this.setFont('bold', 10, THEME.ink);
        p.t.forEach((l) => { d.text(l, x + 4, ty + 3); ty += this.lh(10, 1.35); });
        ty += 1.2;
        this.setFont('normal', size, THEME.body);
        const maxLines = Math.floor((this.y + rh - ty - 2) / this.lh(size, 1.5));
        p.b.slice(0, Math.max(1, maxLines)).forEach((l) => { d.text(l, x + 4, ty + 3); ty += this.lh(size, 1.5); });
      });
      this.y += rh + gap;
    }
    this.y += 1;
  }

  /** embed a base64 image (png/jpeg/webp data URL); silently skipped if it cannot be read */
  image(dataUrl: string, caption?: string, maxH = 95) {
    try {
      if (!/^data:image\/(png|jpe?g|webp)/i.test(dataUrl)) return;
      const fmt = /png/i.test(dataUrl) ? 'PNG' : /webp/i.test(dataUrl) ? 'WEBP' : 'JPEG';
      const props = this.doc.getImageProperties(dataUrl);
      let w = CW;
      let h = (props.height / props.width) * w;
      if (h > maxH) { h = maxH; w = (props.width / props.height) * h; }
      this.ensure(h + (caption ? 8 : 3));
      this.doc.addImage(dataUrl, fmt, MX + (CW - w) / 2, this.y, w, h, undefined, 'FAST');
      this.y += h + 2;
      if (caption) { this.setFont('italic', 8.4, THEME.muted); this.doc.text(pdfSafe(caption, this.unicode), W / 2, this.y + 3, { align: 'center' }); this.y += 6; }
      this.y += 2;
    } catch { /* ignore broken image */ }
  }

  render(b: PdfBlock, qaNo: { n: number; m: number }) {
    switch (b.t) {
      case 'h1': return this.h1(b.text, b.pageBreak);
      case 'h2': return this.h2(b.text);
      case 'h3': return this.h3(b.text);
      case 'p': return this.p(b.text);
      case 'bullets': return this.bullets(b.items, b.numbered);
      case 'callout': return this.callout(b.kind, b.text, b.title);
      case 'table': return this.table(b.head, b.rows, b.widths);
      case 'qa': return this.qa(b.q, b.a, b.marks, ++qaNo.n);
      case 'mcq': return this.mcq(b.q, b.options, b.answerIndex, b.explanation, ++qaNo.m);
      case 'formula': return this.formula(b.text, b.label, b.note);
      case 'cards': return this.cards(b.items, b.cols);
      case 'chips': return this.chips(b.items);
      case 'image': return this.image(b.dataUrl, b.caption, b.maxH);
      case 'spacer': return this.space(b.h ?? 4);
      case 'pagebreak': return this.newPage();
    }
  }

  /** header + footer on every page (the cover keeps its own artwork) */
  decorate(closing?: string) {
    const d = this.doc;
    const total = d.getNumberOfPages();
    for (let p = 1; p <= total; p++) {
      if (this.hasCover && p === 1) continue;
      d.setPage(p);
      this.gradientBand(0, 0, W, 1.6, THEME.blue, THEME.violet);
      this.setFont('bold', 8.2, THEME.blueDeep);
      d.text('∞  Infinity Study Hub', MX, 11);
      this.setFont('normal', 8, THEME.muted);
      d.text(pdfSafe(this.running, this.unicode).slice(0, 62), W - MX, 11, { align: 'right' });
      this.stroke(THEME.line, 0.35);
      d.line(MX, 15, W - MX, 15);
      d.line(MX, 285, W - MX, 285);
      this.setFont('normal', 7.8, THEME.muted);
      d.text(p === total && closing ? pdfSafe(closing, this.unicode) : 'Free for every student  ·  Check facts with your NCERT textbook', MX, 290.5);
      d.text(`Page ${p - (this.hasCover ? 1 : 0)} of ${total - (this.hasCover ? 1 : 0)}`, W - MX, 290.5, { align: 'right' });
    }
  }

  build(spec: PdfSpec) {
    this.running = spec.running || spec.title;
    this.cover(spec);
    const no = { n: 0, m: 0 };
    for (const b of spec.blocks) this.render(b, no);
    this.decorate(spec.closing);
    return this;
  }

  blob(): Blob { return this.doc.output('blob'); }
  save(filename: string) { this.doc.save(filename); }
}


/** Lines with Indian-language letters are drawn by the browser (correct letter joining) and placed as pictures. */
function installIndic(doc: any) {
  let color = '#343a52';
  const toCss = (a: any[]): string => {
    if (typeof a[0] === 'string') return a[0];
    if (a.length >= 3) return `rgb(${a[0]},${a[1]},${a[2]})`;
    const g = Math.round(Number(a[0]) || 0);
    return `rgb(${g},${g},${g})`;
  };
  const origColor = doc.setTextColor.bind(doc);
  doc.setTextColor = (...a: any[]) => { try { color = toCss(a); } catch { /* keep the old colour */ } return origColor(...a); };
  const style = (): IndicStyle => {
    const fs = String(doc.getFont?.().fontStyle || 'normal');
    return { size: doc.getFontSize(), bold: /bold/.test(fs), italic: /italic|oblique/.test(fs), color };
  };
  const origText = doc.text.bind(doc);
  doc.text = (text: any, x: number, y: number, opts?: any, ...rest: any[]) => {
    const lines: string[] = (Array.isArray(text) ? text : [text]).map((t: any) => String(t ?? ''));
    if (!lines.some(hasIndic)) return origText(text, x, y, opts, ...rest);
    const st = style();
    const step = st.size * 0.3528 * (doc.getLineHeightFactor?.() || 1.15);
    lines.forEach((ln, i) => {
      if (!ln.trim()) return;
      const pic = lineToPicture(ln, st);
      if (!pic) { origText(ln.replace(/[^\x20-\x7E]/g, ''), x, y + i * step, opts); return; }
      let px = x;
      if (opts?.align === 'center') px = x - pic.wMm / 2;
      else if (opts?.align === 'right') px = x - pic.wMm;
      doc.addImage(pic.dataUrl, 'PNG', px, y + i * step - pic.baselineMm, pic.wMm, pic.hMm, undefined, 'FAST');
    });
    return doc;
  };
  const origSplit = doc.splitTextToSize.bind(doc);
  doc.splitTextToSize = (text: any, width: number, o?: any) => (typeof text === 'string' && hasIndic(text) ? wrapIndic(text, width, style()) : origSplit(text, width, o));
}

/** create a builder with fonts loaded (falls back to Helvetica with ASCII-safe text if the font cannot be fetched) */
export async function createPdf(sampleText = ''): Promise<PdfBuilder> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  installIndic(doc);
  await prepareIndicFonts(sampleText);
  const fonts = await loadFonts();
  let unicode = false;
  if (fonts) {
    try {
      doc.addFileToVFS('DejaVuSans.ttf', fonts.r);
      doc.addFileToVFS('DejaVuSans-Bold.ttf', fonts.b);
      doc.addFileToVFS('DejaVuSans-Oblique.ttf', fonts.i);
      doc.addFont('DejaVuSans.ttf', 'DejaVu', 'normal');
      doc.addFont('DejaVuSans-Bold.ttf', 'DejaVu', 'bold');
      doc.addFont('DejaVuSans-Oblique.ttf', 'DejaVu', 'italic');
      unicode = true;
    } catch { unicode = false; }
  }
  return new PdfBuilder(doc, unicode);
}

export function safeFileName(s: string, ext = 'pdf'): string {
  const base = pdfSafe(s, false).replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, '_').slice(0, 60) || 'Infinity_Study_Hub';
  return `${base}.${ext}`;
}

/** one call: build + download */
export async function downloadPdf(spec: PdfSpec, fileName: string): Promise<Blob> {
  const b = (await createPdf(JSON.stringify(spec))).build(spec);
  b.save(safeFileName(fileName));
  return b.blob();
}

/** Convert AI markdown into PDF blocks (headings, lists, tables, quotes, paragraphs). */
export function markdownToBlocks(md: string): PdfBlock[] {
  const out: PdfBlock[] = [];
  const lines = String(md || '').replace(/\r/g, '').split('\n');
  let para: string[] = [];
  let list: { items: string[]; numbered: boolean } | null = null;
  const flushPara = () => { if (para.length) { out.push({ t: 'p', text: para.join(' ') }); para = []; } };
  const flushList = () => { if (list && list.items.length) out.push({ t: 'bullets', items: list.items, numbered: list.numbered }); list = null; };
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    if (!line) { flushPara(); flushList(); continue; }
    if (/^```/.test(line)) continue;
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) { flushPara(); flushList(); continue; }
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) { flushPara(); flushList(); const lvl = h[1].length; out.push({ t: lvl <= 2 ? 'h1' : lvl === 3 ? 'h2' : 'h3', text: h[2].replace(/[*_]/g, '') } as PdfBlock); continue; }
    if (/^\|.*\|$/.test(line) && i + 1 < lines.length && /^\|?[\s:|-]+\|?$/.test(lines[i + 1].trim())) {
      flushPara(); flushList();
      const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(line);
      i += 1;
      const rows: string[][] = [];
      while (i + 1 < lines.length && /^\|.*\|$/.test(lines[i + 1].trim())) { i += 1; const r = cells(lines[i]); rows.push(head.map((_h, k) => r[k] ?? '')); }
      out.push({ t: 'table', head, rows });
      continue;
    }
    const q = line.match(/^>\s?(.*)$/);
    if (q) { flushPara(); flushList(); out.push({ t: 'callout', kind: 'note', text: q[1] }); continue; }
    const b = line.match(/^[-*•]\s+(.*)$/);
    const n = line.match(/^\d+[.)]\s+(.*)$/);
    if (b || n) {
      flushPara();
      const numbered = !!n;
      if (list && list.numbered !== numbered) flushList();
      if (!list) list = { items: [], numbered };
      list.items.push((b ? b[1] : n![1]));
      continue;
    }
    if (list && /^\s{2,}/.test(raw)) { list.items[list.items.length - 1] += ' ' + line; continue; }
    flushList();
    para.push(line);
  }
  flushPara(); flushList();
  return out;
}

/** one call for "AI text -> good-looking PDF" */
export async function markdownPdf(opts: { title: string; subtitle?: string; kicker?: string; meta?: string[]; markdown: string; fileName: string }) {
  const blocks = markdownToBlocks(opts.markdown);
  if (!blocks.length) throw new Error('Nothing to put in the PDF yet.');
  return downloadPdf({ title: opts.title, subtitle: opts.subtitle, kicker: opts.kicker || 'Study Document', meta: opts.meta, blocks }, opts.fileName);
}
