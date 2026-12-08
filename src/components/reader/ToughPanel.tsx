import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Languages, Loader2, Undo2, Volume2, X } from 'lucide-react';
import { readerApi } from '../../lib/reader/api';
import { EXPLAIN_LANGUAGES } from '../../lib/reader/types';
import type { ExplainResult, SentenceItem, SimplifyResult } from '../../lib/reader/types';

interface Props {
  sentence: SentenceItem;
  before: string;
  after: string;
  title: string;
  language: string;
  usingSimpler: boolean;
  onLanguage: (code: string) => void;
  onPreview: (text: string, done: () => void) => void;
  onStopPreview: () => void;
  onChoose: (text: string) => void;
  onUseOriginal: () => void;
  onClose: () => void;
}

export const ToughPanel: React.FC<Props> = ({ sentence, before, after, title, language, usingSimpler, onLanguage, onPreview, onStopPreview, onChoose, onUseOriginal, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [result, setResult] = useState<SimplifyResult | null>(null);
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [explain, setExplain] = useState<ExplainResult | null>(null);
  const [explainBusy, setExplainBusy] = useState(false);
  const [explainError, setExplainError] = useState('');
  const token = useRef(0);

  const load = useCallback(() => {
    const t = ++token.current;
    setLoading(true);
    setError('');
    setResult(null);
    setExplain(null);
    readerApi
      .simplify({ sentence: sentence.text, before, after, title })
      .then((r) => token.current === t && setResult(r))
      .catch((e) => token.current === t && setError(e?.message || 'Could not simplify this sentence.'))
      .finally(() => token.current === t && setLoading(false));
  }, [sentence.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    load();
    return () => {
      token.current += 1;
      onStopPreview();
    };
  }, [load]); // eslint-disable-line react-hooks/exhaustive-deps

  const listen = (text: string, i: number) => {
    if (speaking === i) {
      onStopPreview();
      setSpeaking(null);
      return;
    }
    setSpeaking(i);
    onPreview(text, () => setSpeaking((cur) => (cur === i ? null : cur)));
  };

  const runExplain = () => {
    const lang = EXPLAIN_LANGUAGES.find((l) => l.code === language) ?? EXPLAIN_LANGUAGES[0];
    setExplainBusy(true);
    setExplainError('');
    readerApi
      .explain({ text: sentence.text, language: lang.code, languageName: lang.name })
      .then(setExplain)
      .catch((e) => setExplainError(e?.message || 'Could not explain this sentence.'))
      .finally(() => setExplainBusy(false));
  };

  return (
    <aside role="dialog" aria-label="Make this sentence easier" className="fixed inset-x-0 bottom-0 md:inset-auto md:right-6 md:bottom-6 md:w-[420px] z-40 max-h-[82vh] overflow-y-auto rounded-t-3xl md:rounded-3xl border border-white/15 bg-[#0d1226] text-white shadow-[0_24px_70px_rgba(0,0,0,.65)]">
      <header className="sticky top-0 flex items-start gap-3 bg-[#0d1226] px-5 pt-5 pb-3 border-b border-white/10">
        <div className="min-w-0 flex-1">
          <h2 className="font-extrabold text-lg leading-tight">Let's make it easier</h2>
          <p className="mt-1 text-sm text-amber-200/90">{sentence.reason ? `${sentence.reason}.` : 'Choose the version that makes sense to you.'}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff]">
          <X className="h-5 w-5" />
        </button>
      </header>

      <div className="px-5 py-4 space-y-4">
        <blockquote className="rounded-xl border-l-4 border-amber-300/70 bg-white/5 px-4 py-3 text-[15px] leading-relaxed text-[#cfd6f5]">{sentence.text}</blockquote>

        {loading && (
          <p className="flex items-center gap-2 text-sm text-[#9aa3c7]" role="status">
            <Loader2 className="h-4 w-4 animate-spin" /> Writing simpler versions
          </p>
        )}

        {error && (
          <div role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-200">
            {error}
            <button type="button" onClick={load} className="ml-2 font-bold underline">Try again</button>
          </div>
        )}

        {result && (
          <>
            <ul className="space-y-3">
              {result.options.map((o, i) => (
                <li key={i} className="rounded-2xl border border-white/12 bg-white/[0.05] p-4">
                  <p className="text-sm font-bold text-[#9db0ff]">{o.label}</p>
                  <p className="mt-1.5 text-[16px] leading-relaxed">{o.text}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => listen(o.text, i)} className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-sm font-semibold hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff]">
                      <Volume2 className="h-4 w-4" /> {speaking === i ? 'Stop' : 'Listen'}
                    </button>
                    <button type="button" onClick={() => onChoose(o.text)} className="inline-flex items-center gap-1.5 rounded-full bg-[#5a74f0] px-3.5 py-1.5 text-sm font-bold hover:bg-[#6e86ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                      <Check className="h-4 w-4" /> Read this one
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {result.keyWords.length > 0 && (
              <div>
                <p className="text-sm font-bold text-[#c5cdf0] mb-2">Hard words</p>
                <dl className="space-y-1.5 text-sm">
                  {result.keyWords.map((k) => (
                    <div key={k.word} className="flex gap-2">
                      <dt className="font-bold text-amber-200 shrink-0">{k.word}</dt>
                      <dd className="text-[#aab3d6]">{k.meaning}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </>
        )}

        <div className="rounded-2xl border border-white/12 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-[#c5cdf0]">
            <Languages className="h-4 w-4" /> Explain in my language
          </p>
          <div className="mt-2 flex gap-2">
            <label className="sr-only" htmlFor="reader-explain-lang">Language</label>
            <select id="reader-explain-lang" value={language} onChange={(e) => { onLanguage(e.target.value); setExplain(null); }} className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff]">
              {EXPLAIN_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="text-black">{l.name} ({l.native})</option>
              ))}
            </select>
            <button type="button" onClick={runExplain} disabled={explainBusy} className="rounded-xl bg-white/10 px-4 text-sm font-bold hover:bg-white/15 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff]">
              {explainBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Explain'}
            </button>
          </div>
          {explainError && <p role="alert" className="mt-2 text-sm text-red-200">{explainError}</p>}
          {explain && (
            <div className="mt-3 space-y-2">
              <p lang={language} className="text-[16px] leading-relaxed">{explain.explanation}</p>
              <button type="button" onClick={() => listen(explain.explanation, 99)} className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-sm font-semibold hover:bg-white/10">
                <Volume2 className="h-4 w-4" /> {speaking === 99 ? 'Stop' : 'Listen'}
              </button>
              {explain.terms.length > 0 && (
                <dl className="text-sm space-y-1">
                  {explain.terms.map((t) => (
                    <div key={t.word} className="flex gap-2"><dt className="font-bold text-amber-200">{t.word}</dt><dd lang={language} className="text-[#aab3d6]">{t.meaning}</dd></div>
                  ))}
                </dl>
              )}
              <p className="text-xs text-[#7f88aa]">Listening needs a {EXPLAIN_LANGUAGES.find((l) => l.code === language)?.name} voice on your device. If you hear nothing, read it on screen.</p>
            </div>
          )}
        </div>

        {usingSimpler && (
          <button type="button" onClick={onUseOriginal} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9db0ff] hover:text-white">
            <Undo2 className="h-4 w-4" /> Go back to the original sentence
          </button>
        )}
      </div>
    </aside>
  );
};
