import type { ReaderFont, ReaderSettings, ReaderTheme } from '../../lib/reader/types';

export interface ReaderPalette {
  bg: string;
  text: string;
  dim: string; // faded text for sentences that are not being read
  muted: string;
  line: string;
  active: string; // background behind the sentence being read
  word: string; // background behind the word being spoken
  wordText: string;
  accent: string;
  chip: string;
  tough: string;
}

export const PALETTES: Record<ReaderTheme, ReaderPalette> = {
  night: { bg: '#0b0e18', text: '#e8ecfa', dim: '#6a7292', muted: '#8c93ad', line: 'rgba(255,255,255,.09)', active: 'rgba(91,140,255,.17)', word: 'rgba(91,140,255,.62)', wordText: '#ffffff', accent: '#5b8cff', chip: 'rgba(255,255,255,.07)', tough: '#f0b04a' },
  paper: { bg: '#f7f5ee', text: '#1c2133', dim: '#9aa0b5', muted: '#5d6580', line: 'rgba(20,30,70,.12)', active: 'rgba(70,100,230,.13)', word: 'rgba(70,100,230,.34)', wordText: '#10152b', accent: '#3a55d6', chip: 'rgba(20,30,70,.07)', tough: '#b36b00' },
  sepia: { bg: '#f0e3c6', text: '#3a2e1c', dim: '#a8956f', muted: '#6e5c3d', line: 'rgba(80,55,20,.18)', active: 'rgba(160,110,40,.18)', word: 'rgba(160,110,40,.4)', wordText: '#2a2010', accent: '#9a5b0c', chip: 'rgba(80,55,20,.09)', tough: '#9a5b0c' },
  contrast: { bg: '#000000', text: '#ffffff', dim: '#8a8a8a', muted: '#cfcfcf', line: 'rgba(255,255,255,.35)', active: 'rgba(255,230,0,.18)', word: '#ffe600', wordText: '#000000', accent: '#ffe600', chip: 'rgba(255,255,255,.14)', tough: '#ffb000' },
};

export const THEME_LABELS: Record<ReaderTheme, { name: string; hint: string }> = {
  night: { name: 'Night', hint: 'Dark navy, gentle on the eyes' },
  paper: { name: 'Paper', hint: 'Soft off-white' },
  sepia: { name: 'Sepia', hint: 'Warm, like old paper' },
  contrast: { name: 'High contrast', hint: 'Black and white, extra clear' },
};

export const FONT_STACKS: Record<ReaderFont, string> = {
  manrope: "'Manrope', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  lexend: "'Lexend', 'Manrope', system-ui, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
};

export const FONT_LABELS: Record<ReaderFont, { name: string; hint: string }> = {
  manrope: { name: 'Standard', hint: 'The Infinity Study Hub font' },
  lexend: { name: 'Easy reading', hint: 'Wider spacing, helps many dyslexic readers' },
  serif: { name: 'Book', hint: 'Classic serif' },
};

export function textStyle(s: ReaderSettings): React.CSSProperties {
  const p = PALETTES[s.theme];
  const easy = s.font === 'lexend';
  return {
    fontFamily: FONT_STACKS[s.font],
    fontSize: `${s.fontSize}px`,
    lineHeight: s.lineHeight,
    color: p.text,
    letterSpacing: easy ? '0.025em' : undefined,
    wordSpacing: easy ? '0.12em' : undefined,
  };
}

/** Warm tint that removes some blue light. 0 = off. */
export function warmthFilter(warmth: number): string | undefined {
  if (warmth <= 0) return undefined;
  return `sepia(${(warmth / 100) * 0.55}) saturate(${1 - (warmth / 100) * 0.1})`;
}

export const RATE_CHOICES = [0.8, 0.9, 1, 1.1, 1.25, 1.5];
