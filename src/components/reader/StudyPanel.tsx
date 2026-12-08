import React, { useEffect, useRef, useState } from 'react';
import { BookMarked, Check, Layers, ListChecks, Loader2, MessageCircleQuestion, NotebookPen, RotateCcw, Trash2, X } from 'lucide-react';
import { readerApi } from '../../lib/reader/api';
import type { AskAnswer, FlashCard, KeyWord, PageSummary, QuizQuestion, ReaderNote } from '../../lib/reader/types';

type Tab = 'summary' | 'quiz' | 'cards' | 'ask' | 'notes';

interface Props {
  page: number;
  pageText: string;
  askContext: (question: string) => string;
  notes: ReaderNote[];
  canAddNote: boolean;
  onAddNote: () => void;
  onDeleteNote: (id: string) => void;
  onJumpToNote: (n: ReaderNote) => void;
  onQuizDone: (total: number, correct: number) => number;
  startTab?: Tab;
  onClose: () => void;
}

const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff]';
const pill = `rounded-full px-4 py-2 text-sm font-bold ${focus}`;

function useAsync<T>() {
  const [data, setData] = useState<T | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const id = useRef(0);
  const run = (fn: () => Promise<T>) => {
    const t = ++id.current;
    setBusy(true);
    setError('');
    fn()
      .then((d) => id.current === t && setData(d))
      .catch((e) => id.current === t && setError(e?.message || 'Something went wrong. Please try again.'))
      .finally(() => id.current === t && setBusy(false));
  };
  const reset = () => {
    id.current += 1;
    setData(null);
    setBusy(false);
    setError('');
  };
  return { data, busy, error, run, reset };
}

const Status: React.FC<{ busy: boolean; error: string; label: string; retry?: () => void }> = ({ busy, error, label, retry }) => (
  <>
    {busy && (
      <p className="flex items-center gap-2 text-sm text-[#9aa3c7]" role="status">
        <Loader2 className="h-4 w-4 animate-spin" /> {label}
      </p>
    )}
    {error && (
      <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-200">
        {error} {retry && <button type="button" onClick={retry} className="ml-1 font-bold underline">Try again</button>}
      </p>
    )}
  </>
);

export const StudyPanel: React.FC<Props> = ({ page, pageText, askContext, notes, canAddNote, onAddNote, onDeleteNote, onJumpToNote, onQuizDone, startTab = 'summary', onClose }) => {
  const [tab, setTab] = useState<Tab>(startTab);
  const enough = pageText.replace(/\s/g, '').length > 120;

  const summary = useAsync<{ s: PageSummary; terms: KeyWord[] }>();
  const quiz = useAsync<QuizQuestion[]>();
  const cards = useAsync<FlashCard[]>();
  const ask = useAsync<AskAnswer>();

  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [xp, setXp] = useState<number | null>(null);
  const [ci, setCi] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [question, setQuestion] = useState('');

  // a new page means new study material
  useEffect(() => {
    summary.reset();
    quiz.reset();
    cards.reset();
    setQi(0);
    setPicked(null);
    setScore(0);
    setXp(null);
    setCi(0);
    setFlipped(false);
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadSummary = () =>
    summary.run(async () => {
      const [s, terms] = await Promise.all([readerApi.summary(pageText, page), readerApi.terms(pageText).catch(() => [] as KeyWord[])]);
      return { s, terms };
    });
  const loadQuiz = () => {
    setQi(0);
    setPicked(null);
    setScore(0);
    setXp(null);
    quiz.run(() => readerApi.quiz(pageText, 5));
  };
  const loadCards = () => {
    setCi(0);
    setFlipped(false);
    cards.run(() => readerApi.cards(pageText, 8));
  };

  const questions = quiz.data ?? [];
  const q = questions[qi];
  const quizFinished = questions.length > 0 && qi >= questions.length;

  const answer = (i: number) => {
    if (picked !== null || !q) return;
    setPicked(i);
    if (i === q.answerIndex) setScore((s) => s + 1);
  };
  const nextQ = () => {
    const last = qi + 1 >= questions.length;
    if (last) setXp(onQuizDone(questions.length, score));
    setQi((n) => n + 1);
    setPicked(null);
  };

  const tabs: Array<{ id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'summary', label: 'Summary', icon: BookMarked },
    { id: 'quiz', label: 'Quiz', icon: ListChecks },
    { id: 'cards', label: 'Cards', icon: Layers },
    { id: 'ask', label: 'Ask', icon: MessageCircleQuestion },
    { id: 'notes', label: 'Notes', icon: NotebookPen },
  ];

  return (
    <aside role="dialog" aria-label="Study tools" className="fixed inset-x-0 bottom-0 md:inset-auto md:right-6 md:bottom-6 md:w-[440px] z-40 max-h-[86vh] overflow-y-auto rounded-t-3xl md:rounded-3xl border border-white/15 bg-[#0d1226] text-white shadow-[0_24px_70px_rgba(0,0,0,.65)]">
      <header className="sticky top-0 z-10 bg-[#0d1226] px-5 pt-4 pb-3 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-lg">Study page {page}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className={`grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 ${focus}`}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <div role="tablist" className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`${pill} inline-flex shrink-0 items-center gap-1.5 ${tab === id ? 'bg-[#5a74f0] text-white' : 'bg-white/8 text-[#c5cdf0] hover:bg-white/15'}`}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
      </header>

      <div className="px-5 py-4 space-y-4">
        {tab !== 'ask' && tab !== 'notes' && !enough && <p className="text-sm text-[#aab3d6]">This page has very little text. Move to a page with more words to use this tool.</p>}

        {tab === 'summary' && enough && (
          <>
            {!summary.data && !summary.busy && (
              <button type="button" onClick={loadSummary} className={`${pill} bg-[#5a74f0] text-white hover:bg-[#6e86ff]`}>Summarise this page</button>
            )}
            <Status busy={summary.busy} error={summary.error} label="Reading the page" retry={loadSummary} />
            {summary.data && (
              <div className="space-y-4">
                <p className="text-[16px] leading-relaxed">{summary.data.s.overview}</p>
                <ul className="space-y-2 list-disc pl-5 text-[15px] leading-relaxed marker:text-[#8da2ff]">
                  {summary.data.s.takeaways.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
                {summary.data.terms.length > 0 && (
                  <div>
                    <p className="text-sm font-bold text-[#c5cdf0] mb-2">Words to know</p>
                    <dl className="space-y-1.5 text-sm">
                      {summary.data.terms.map((k) => (
                        <div key={k.word} className="flex gap-2"><dt className="font-bold text-amber-200 shrink-0">{k.word}</dt><dd className="text-[#aab3d6]">{k.meaning}</dd></div>
                      ))}
                    </dl>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {tab === 'quiz' && enough && (
          <>
            {!quiz.data && !quiz.busy && <button type="button" onClick={loadQuiz} className={`${pill} bg-[#5a74f0] text-white hover:bg-[#6e86ff]`}>Quiz me on this page</button>}
            <Status busy={quiz.busy} error={quiz.error} label="Writing your questions" retry={loadQuiz} />
            {q && (
              <div>
                <p className="text-xs font-semibold text-[#8c93ad]">Question {qi + 1} of {questions.length}</p>
                <p className="mt-1 text-[17px] font-bold leading-snug">{q.q}</p>
                <ul className="mt-3 space-y-2">
                  {q.options.map((o, i) => {
                    const right = picked !== null && i === q.answerIndex;
                    const wrong = picked === i && i !== q.answerIndex;
                    return (
                      <li key={i}>
                        <button type="button" onClick={() => answer(i)} disabled={picked !== null} className={`w-full rounded-xl border-2 px-4 py-3 text-left text-[15px] leading-snug ${focus} ${right ? 'border-emerald-400 bg-emerald-400/15' : wrong ? 'border-red-400 bg-red-400/15' : 'border-white/12 hover:border-[#8da2ff]/70 bg-white/[0.04]'}`}>
                          {o} {right && <Check className="inline h-4 w-4 text-emerald-300 ml-1" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {picked !== null && (
                  <div className="mt-3 space-y-3">
                    <p className="text-sm text-[#cfd6f5]"><span className="font-bold">{picked === q.answerIndex ? 'Correct. ' : 'Not quite. '}</span>{q.explanation}</p>
                    <button type="button" onClick={nextQ} className={`${pill} bg-[#5a74f0] text-white hover:bg-[#6e86ff]`}>{qi + 1 >= questions.length ? 'See my score' : 'Next question'}</button>
                  </div>
                )}
              </div>
            )}
            {quizFinished && (
              <div className="text-center py-4">
                <p className="text-4xl font-extrabold">{score}/{questions.length}</p>
                <p className="mt-1 text-[#aab3d6]">{score === questions.length ? 'Perfect. You understood this page.' : score >= questions.length / 2 ? 'Good work. Read the tricky parts once more.' : 'Listen to this page again, then try once more.'}</p>
                {xp !== null && xp > 0 && <p className="mt-2 text-sm font-bold text-amber-200">+{xp} XP added to your Hub score</p>}
                <button type="button" onClick={loadQuiz} className={`${pill} mt-4 inline-flex items-center gap-2 bg-white/10 hover:bg-white/15`}><RotateCcw className="h-4 w-4" /> New questions</button>
              </div>
            )}
          </>
        )}

        {tab === 'cards' && enough && (
          <>
            {!cards.data && !cards.busy && <button type="button" onClick={loadCards} className={`${pill} bg-[#5a74f0] text-white hover:bg-[#6e86ff]`}>Make flashcards</button>}
            <Status busy={cards.busy} error={cards.error} label="Making your cards" retry={loadCards} />
            {cards.data && cards.data[ci] && (
              <div>
                <p className="text-xs font-semibold text-[#8c93ad]">Card {ci + 1} of {cards.data.length}</p>
                <button type="button" onClick={() => setFlipped((f) => !f)} aria-label={flipped ? 'Show the question' : 'Show the answer'} className={`mt-2 w-full min-h-[190px] rounded-2xl border-2 p-6 text-left ${focus} ${flipped ? 'border-[#8da2ff] bg-[#5a74f0]/20' : 'border-white/15 bg-white/[0.05]'}`}>
                  <span className="block text-xs font-bold text-[#9db0ff]">{flipped ? 'Answer' : 'Question'}</span>
                  <span className="mt-2 block text-[18px] font-semibold leading-snug">{flipped ? cards.data[ci].back : cards.data[ci].front}</span>
                  <span className="mt-4 block text-xs text-[#8c93ad]">Tap to {flipped ? 'see the question' : 'see the answer'}</span>
                </button>
                <div className="mt-3 flex gap-2">
                  <button type="button" disabled={ci === 0} onClick={() => { setCi(ci - 1); setFlipped(false); }} className={`${pill} bg-white/10 hover:bg-white/15 disabled:opacity-40`}>Previous</button>
                  <button type="button" disabled={ci + 1 >= cards.data.length} onClick={() => { setCi(ci + 1); setFlipped(false); }} className={`${pill} bg-[#5a74f0] text-white hover:bg-[#6e86ff] disabled:opacity-40`}>Next</button>
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'ask' && (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const text = question.trim();
                if (text && !ask.busy) ask.run(() => readerApi.ask(askContext(text), text).then((r) => ({ question: text, ...r })));
              }}
              className="flex gap-2"
            >
              <label htmlFor="reader-ask" className="sr-only">Ask a question about this document</label>
              <input id="reader-ask" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={300} placeholder="Ask about this document" className={`min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-[15px] placeholder:text-[#6f7899] ${focus}`} />
              <button type="submit" disabled={ask.busy || !question.trim()} className={`${pill} bg-[#5a74f0] text-white hover:bg-[#6e86ff] disabled:opacity-50`}>Ask</button>
            </form>
            <Status busy={ask.busy} error={ask.error} label="Looking through the document" />
            {ask.data && (
              <div className="space-y-2 rounded-2xl border border-white/12 bg-white/[0.05] p-4">
                <p className="text-[16px] leading-relaxed">{ask.data.answer}</p>
                {ask.data.quote && <blockquote className="border-l-4 border-[#8da2ff]/60 pl-3 text-sm italic text-[#aab3d6]">"{ask.data.quote}"{ask.data.page ? ` (page ${ask.data.page})` : ''}</blockquote>}
              </div>
            )}
          </>
        )}

        {tab === 'notes' && (
          <>
            <button type="button" disabled={!canAddNote} onClick={onAddNote} className={`${pill} bg-[#5a74f0] text-white hover:bg-[#6e86ff] disabled:opacity-50`}>Save the current sentence</button>
            {notes.length === 0 ? (
              <p className="text-sm text-[#aab3d6]">Nothing saved yet. Save a sentence you want to revise later, and it shows up here.</p>
            ) : (
              <ul className="space-y-2">
                {notes.map((n) => (
                  <li key={n.id} className="flex gap-2 rounded-xl border border-white/12 bg-white/[0.05] p-3">
                    <button type="button" onClick={() => onJumpToNote(n)} className={`min-w-0 flex-1 text-left ${focus} rounded-lg`}>
                      <span className="block text-xs font-semibold text-[#9db0ff]">Page {n.page}</span>
                      <span className="block text-[15px] leading-snug">{n.quote}</span>
                    </button>
                    <button type="button" onClick={() => onDeleteNote(n.id)} aria-label="Delete this note" className={`px-2 text-[#8c93ad] hover:text-red-300 ${focus}`}><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </aside>
  );
};
