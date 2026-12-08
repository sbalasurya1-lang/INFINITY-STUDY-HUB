/**
 * Indian-language text for jsPDF.
 *
 * jsPDF cannot join the letters of Hindi, Malayalam, Tamil and the other Indian scripts (no text shaping). The browser
 * can. So every line that contains one of these scripts is drawn by the browser onto a canvas and placed in the PDF as
 * a sharp picture. Lines in English stay real, selectable PDF text.
 */

export const INDIC_RE = /[ऀ-෿]/;
export const hasIndic = (s: string) => INDIC_RE.test(s);

const FAMILIES = ['Noto Sans Devanagari', 'Noto Sans Malayalam', 'Noto Sans Tamil', 'Noto Sans Telugu', 'Noto Sans Kannada', 'Noto Sans Bengali', 'Noto Sans Gujarati'];
const STACK = `${FAMILIES.map((f) => `"${f}"`).join(', ')}, "Nirmala UI", "Mangal", "Kartika", "Latha", "Gautami", "Tunga", "Vrinda", "Shruti", "Arial Unicode MS", "DejaVu Sans", sans-serif`;
const FONTS_CSS = `https://fonts.googleapis.com/css2?${FAMILIES.map((f) => `family=${f.replace(/ /g, '+')}:wght@400;700`).join('&')}&display=swap`;

const SCALE = 8; // canvas pixels per PDF point (sharp when printed)
const MM_PER_PT = 0.3528;

let cssAdded = false;
function addFontCss() {
  if (cssAdded || typeof document === 'undefined') return;
  cssAdded = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = FONTS_CSS;
  document.head.appendChild(link);
}

/** Make sure the browser has the Indian-language fonts before any line is measured or drawn. */
export async function prepareIndicFonts(sample: string): Promise<void> {
  if (typeof document === 'undefined' || !hasIndic(sample)) return;
  addFontCss();
  const fonts = (document as any).fonts as FontFaceSet | undefined;
  if (!fonts) return;
  const bits = sample.match(/[ऀ-෿]+/g)?.slice(0, 40).join(' ') || 'अ';
  const wait = Promise.all(
    FAMILIES.flatMap((f) => [fonts.load(`400 16px "${f}"`, bits).catch(() => []), fonts.load(`700 16px "${f}"`, bits).catch(() => [])])
  );
  await Promise.race([wait, new Promise((r) => setTimeout(r, 6000))]);
}

export type IndicStyle = { size: number; bold: boolean; italic: boolean; color: string };

const measureCtx = (() => {
  let c: CanvasRenderingContext2D | null = null;
  return () => {
    if (!c && typeof document !== 'undefined') c = document.createElement('canvas').getContext('2d');
    return c;
  };
})();

const fontString = (st: IndicStyle) => `${st.italic ? 'italic ' : ''}${st.bold ? '700' : '400'} ${st.size * SCALE}px ${STACK}`;

/** width of a string in millimetres */
export function measureMm(text: string, st: IndicStyle): number {
  const c = measureCtx();
  if (!c) return text.length * st.size * MM_PER_PT * 0.5;
  c.font = fontString(st);
  return (c.measureText(text).width / SCALE) * MM_PER_PT;
}

/** word wrap for text that has Indian-language letters (words are separated by spaces) */
export function wrapIndic(text: string, widthMm: number, st: IndicStyle): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (cur && measureMm(t, st) > widthMm) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

export interface LinePicture {
  dataUrl: string;
  wMm: number;
  hMm: number;
  /** distance from the top of the picture to the text baseline, in mm */
  baselineMm: number;
}

/** Draw one line with the browser's text shaping and return it as a picture. */
export function lineToPicture(text: string, st: IndicStyle): LinePicture | null {
  if (typeof document === 'undefined') return null;
  const wMm = measureMm(text, st) + 0.6;
  const em = st.size * MM_PER_PT;
  const hMm = em * 1.9;
  const baselineMm = em * 1.3;
  const pxPerMm = SCALE / MM_PER_PT;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(2, Math.ceil(wMm * pxPerMm));
  canvas.height = Math.max(2, Math.ceil(hMm * pxPerMm));
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.font = fontString(st);
  ctx.fillStyle = st.color;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, 0.3 * pxPerMm, baselineMm * pxPerMm);
  return { dataUrl: canvas.toDataURL('image/png'), wMm, hMm, baselineMm };
}
