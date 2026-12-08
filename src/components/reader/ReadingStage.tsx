import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { PALETTES, textStyle, warmthFilter } from './theme';
import { wordSpans } from '../../lib/reader/text';
import type { ReaderPage, ReaderSettings, SentenceItem } from '../../lib/reader/types';

interface Props {
  page: ReaderPage;
  settings: ReaderSettings;
  current: number;
  playing: boolean;
  word: { flat: number; start: number; end: number } | null;
  display: Record<string, string>; // simpler text in use, by sentence id
  onSelect: (s: SentenceItem) => void;
}

interface SentenceViewProps {
  s: SentenceItem;
  text: string;
  simplified: boolean;
  active: boolean;
  dimmed: boolean;
  word: { start: number; end: number } | null;
  settings: ReaderSettings;
  onSelect: (s: SentenceItem) => void;
  register: (flat: number, el: HTMLSpanElement | null) => void;
}

const SentenceView = React.memo(function SentenceView({ s, text, simplified, active, dimmed, word, settings, onSelect, register }: SentenceViewProps) {
  const p = PALETTES[settings.theme];
  const spans = useMemo(() => (active && settings.wordHighlight ? wordSpans(text) : []), [active, settings.wordHighlight, text]);

  let body: React.ReactNode = text;
  if (active && word && spans.length > 0) {
    const w = spans.find((x) => word.start >= x.start && word.start < x.end) ?? null;
    if (w) {
      body = (
        <>
          {text.slice(0, w.start)}
          <mark className="rounded px-[0.12em] -mx-[0.12em]" style={{ background: p.word, color: p.wordText }}>
            {text.slice(w.start, w.end)}
          </mark>
          {text.slice(w.end)}
        </>
      );
    }
  }

  return (
    <span
      ref={(el) => register(s.flat, el)}
      role="button"
      tabIndex={0}
      aria-current={active ? 'true' : undefined}
      onClick={() => onSelect(s)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onSelect(s);
        }
      }}
      className="rounded-md cursor-pointer outline-none focus-visible:ring-2 transition-colors duration-200 [box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
      style={{
        background: active ? p.active : undefined,
        color: dimmed && !active ? p.dim : undefined,
        boxShadow: `0 0 0 ${active ? 4 : 0}px ${active ? p.active : 'transparent'}`,
        textDecorationLine: s.tough && !active && !simplified ? 'underline' : undefined,
        textDecorationStyle: 'dotted',
        textDecorationColor: p.tough,
        textDecorationThickness: '2px',
        textUnderlineOffset: '0.28em',
        '--tw-ring-color': p.accent,
      } as React.CSSProperties}
    >
      {body}
      {simplified && (
        <span className="ml-1.5 align-middle text-[0.55em] font-bold rounded-full px-2 py-0.5" style={{ background: p.chip, color: p.accent }}>
          simpler
        </span>
      )}{' '}
    </span>
  );
});

export const ReadingStage: React.FC<Props> = ({ page, settings, current, playing, word, display, onSelect }) => {
  const p = PALETTES[settings.theme];
  const refs = useRef(new Map<number, HTMLSpanElement>());
  const filter = warmthFilter(settings.warmth);
  const register = useCallback((flat: number, el: HTMLSpanElement | null) => {
    if (el) refs.current.set(flat, el);
    else refs.current.delete(flat);
  }, []);

  // keep the sentence being read in the middle of the screen
  useEffect(() => {
    if (!settings.autoScroll) return;
    const el = refs.current.get(current);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }, [current, settings.autoScroll, page.page]);

  const paragraphs = useMemo(() => {
    const out: SentenceItem[][] = [];
    for (const s of page.sentences) {
      const last = out[out.length - 1];
      if (last && last[0].para === s.para) last.push(s);
      else out.push([s]);
    }
    return out;
  }, [page]);

  const dimOthers = settings.focusLine && playing;

  return (
    <article
      aria-label={`Page ${page.page}`}
      className="rounded-[24px] border px-5 sm:px-10 py-8 sm:py-12 min-h-[60vh]"
      style={{ background: p.bg, borderColor: p.line, filter }}
    >
      <div className="mx-auto max-w-[68ch]" style={textStyle(settings)}>
        {paragraphs.map((group, i) => {
          const heading = group[0].heading;
          return heading ? (
            <h3 key={i} className="font-extrabold mt-[1.2em] first:mt-0 mb-[0.5em] leading-[1.3]" style={{ fontSize: '1.2em' }}>
              {group.map((s) => (
                <SentenceView key={s.id} s={s} text={display[s.id] ?? s.text} simplified={false} active={s.flat === current} dimmed={dimOthers} word={s.flat === word?.flat ? word : null} settings={settings} onSelect={onSelect} register={register} />
              ))}
            </h3>
          ) : (
            <p key={i} className="mb-[1em]">
              {group.map((s) => (
                <SentenceView key={s.id} s={s} text={display[s.id] ?? s.text} simplified={display[s.id] !== undefined} active={s.flat === current} dimmed={dimOthers} word={s.flat === word?.flat ? word : null} settings={settings} onSelect={onSelect} register={register} />
              ))}
            </p>
          );
        })}
        {page.sentences.length === 0 && <p style={{ color: p.muted }}>This page has no text. It may be a picture.</p>}
      </div>
    </article>
  );
};
