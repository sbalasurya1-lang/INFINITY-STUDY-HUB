/**
 * Every downloadable PDF in the site is built here on top of pdfKit (clean flowing layout, Unicode font, one theme).
 * All generators are async; callers can ignore the returned promise.
 */
import { MATH_FORMULAS_BY_CLASS, HISTORY_TIMELINE_DATA } from '../data/formulasAndTimelinesData';
import { ChatMessage } from '../types';
import { PdfBlock, PdfSpec, createPdf, safeFileName, pdfSafe } from './pdfKit';
import { showToast } from './emailUtils';
export { generateChapter10PageMasterPdf } from './chapter10PagePdfGenerator';

async function emit(spec: PdfSpec, fileName: string) {
  try {
    const b = (await createPdf(JSON.stringify(spec))).build(spec);
    b.save(safeFileName(fileName));
    return b.blob();
  } catch (err) {
    console.error('PDF error:', err);
    showToast('Could not create the PDF. Please try again.', 'error');
    return null;
  }
}

const today = () => new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

/* ───────── 1. Maths formula sheet ───────── */
export const generateMathFormulaPdf = async (selectedGrade: string = 'Class 10', chapterName?: string) => {
  const all = MATH_FORMULAS_BY_CLASS[selectedGrade] || MATH_FORMULAS_BY_CLASS['Class 10'] || [];
  const chapters = chapterName ? all.filter((c) => c.chapterName.toLowerCase().includes(chapterName.toLowerCase())) : all;
  const use = chapters.length ? chapters : all;
  const blocks: PdfBlock[] = [];
  use.forEach((ch, i) => {
    blocks.push({ t: 'h1', text: `${i + 1}. ${ch.chapterName}`, pageBreak: false });
    if (ch.textbookFormulas?.length) {
      blocks.push({
        t: 'table',
        head: ['Formula', 'Equation', 'Notes'],
        rows: ch.textbookFormulas.map((f) => [f.title, f.equation, [f.variablesNote, f.mnemonic ? `Memory: ${f.mnemonic}` : ''].filter(Boolean).join('  ')]),
        widths: [1.3, 1.7, 2],
      });
    }
    if (ch.bonusShortcuts?.length) {
      blocks.push({ t: 'h3', text: 'Exam shortcuts' });
      blocks.push({ t: 'bullets', items: ch.bonusShortcuts.map((f) => `${f.title}: ${f.equation}${f.variablesNote ? ` (${f.variablesNote})` : ''}`) });
    }
  });
  return emit(
    { title: `${selectedGrade} Maths Formula Sheet`, subtitle: 'Every formula from the NCERT textbook with shortcuts and memory tricks', kicker: 'Formula Sheet', meta: [selectedGrade + ' · Mathematics', `Made on ${today()}`], blocks, closing: 'Practise each formula on 3 problems and it is yours for life.' },
    `Maths_Formulas_${selectedGrade}`
  );
};

/* ───────── 2. Social science timeline ───────── */
export const generateSocialScienceYearsPdf = async (selectedGrade: string = 'Class 10', chapterName?: string) => {
  const eras = chapterName ? HISTORY_TIMELINE_DATA.filter((e) => e.eraTitle.toLowerCase().includes(chapterName.toLowerCase())) : HISTORY_TIMELINE_DATA;
  const use = eras.length ? eras : HISTORY_TIMELINE_DATA;
  const blocks: PdfBlock[] = [];
  use.forEach((era, i) => {
    blocks.push({ t: 'h1', text: `${i + 1}. ${era.eraTitle}` });
    blocks.push({
      t: 'table',
      head: ['Year', 'What happened', 'Memory trick'],
      rows: era.events.map((e) => [e.year, `${e.eventTitle}${e.details ? ` - ${e.details}` : ''}`, e.mnemonic || '']),
      widths: [0.8, 3.2, 1.8],
    });
  });
  return emit(
    { title: 'Social Science Important Years and Dates', subtitle: 'A chronological timeline with explanations and memory tricks', kicker: 'Timeline', meta: [selectedGrade + ' · Social Science', `Made on ${today()}`], blocks },
    `Social_Science_Years_${selectedGrade}`
  );
};

/* ───────── 3. Previous-year style question bank (written by the AI, so it is real content) ───────── */
export const generateCbsePyqPdf = async (selectedGrade: string = 'Class 10', subject: string = 'Science') => {
  try {
    const { generateStudyPdf } = await import('./studyPdf');
    showToast('Writing your question bank. This takes about a minute…', 'info');
    await generateStudyPdf(
      { topic: `CBSE board-style question bank for ${subject}`, grade: selectedGrade, subject, kind: 'important', depth: 'standard', instructions: 'Cover the most frequently asked board exam question types and topics. Do not claim a question is from a specific year unless you are certain.' },
      `${selectedGrade} ${subject} Question Bank`
    );
    showToast('Question bank downloaded', 'success');
  } catch (e: any) {
    showToast(e?.message || 'Could not create the question bank.', 'error');
  }
};

/* ───────── 4. Chat notes ───────── */
export const generateChatPdf = async (messages: ChatMessage[], userEmail?: string, selectedGrade: string = 'Class 10') => {
  const blocks: PdfBlock[] = [];
  let n = 0;
  for (const m of messages) {
    const text = pdfSafe(m.text || '');
    if (!text) continue;
    if (m.sender === 'user') {
      n += 1;
      blocks.push({ t: 'h2', text: `Question ${n}` });
      blocks.push({ t: 'callout', kind: 'note', title: 'You asked', text });
    } else {
      // split long AI answers into paragraphs so they paginate cleanly
      text.split(/\n{2,}/).forEach((para) => {
        const lines = para.split('\n').map((l) => l.trim()).filter(Boolean);
        if (lines.length > 1 && lines.every((l) => /^(•|\d+[.)])\s/.test(l))) blocks.push({ t: 'bullets', items: lines.map((l) => l.replace(/^(•|\d+[.)])\s*/, '')), numbered: /^\d/.test(lines[0]) });
        else blocks.push({ t: 'p', text: para });
      });
    }
  }
  if (!blocks.length) return null;
  return emit(
    { title: 'My Study Notes', subtitle: 'Questions and answers from your AI Tutor session', kicker: 'Study Notes', meta: [selectedGrade, userEmail ? `For ${userEmail}` : 'Infinity Study Hub scholar', `Made on ${today()}`], blocks },
    `Study_Notes_${selectedGrade}`
  );
};
export const generateIllustratedChatPdf = generateChatPdf;

/* ───────── 5. Infographic ───────── */
export interface InfographicPdfData {
  mainTitle: string;
  tagline: string;
  mascotQuote: string;
  subject: string;
  grade: string;
  panels: Array<{ stepNumber: number; title: string; cartoonMascot: string; description: string; keyPoints: string[]; colorTheme: string; imageUrl?: string }>;
  goldenTakeaways: string[];
  summary: string;
  mainImageUrl?: string;
}

export const generateInfographicPdf = async (data: InfographicPdfData) => {
  if (!data) return null;
  const blocks: PdfBlock[] = [];
  if (data.mainImageUrl) blocks.push({ t: 'image', dataUrl: data.mainImageUrl, maxH: 110 });
  if (data.summary) blocks.push({ t: 'callout', kind: 'note', title: 'The big picture', text: data.summary });
  if (data.mascotQuote) blocks.push({ t: 'callout', kind: 'fact', title: 'Remember this', text: data.mascotQuote });
  (data.panels || []).forEach((p) => {
    blocks.push({ t: 'h1', text: `Step ${p.stepNumber}: ${p.title}` });
    if (p.imageUrl) blocks.push({ t: 'image', dataUrl: p.imageUrl, maxH: 80 });
    if (p.description) blocks.push({ t: 'p', text: p.description });
    if (p.keyPoints?.length) blocks.push({ t: 'bullets', items: p.keyPoints });
  });
  if (data.goldenTakeaways?.length) {
    blocks.push({ t: 'h1', text: 'Golden takeaways' });
    blocks.push({ t: 'bullets', items: data.goldenTakeaways, numbered: true });
  }
  return emit(
    { title: data.mainTitle || 'Study Infographic', subtitle: data.tagline, kicker: 'Visual Guide', meta: [`${data.grade || 'CBSE'} · ${data.subject || 'Academic'}`, `Made on ${today()}`], blocks },
    `Infographic_${data.mainTitle || 'Guide'}`
  );
};

/* ───────── 6. Flashcards ───────── */
export interface FlashcardPdfItem { id: string; subject: string; topic: string; question: string; answer: string; tip?: string }

export const generateFlashcardsPdf = async (flashcards: FlashcardPdfItem[], selectedGrade: string = 'Class 10', subjectFilter: string = 'All') => {
  if (!flashcards?.length) return null;
  const byTopic = new Map<string, FlashcardPdfItem[]>();
  flashcards.forEach((c) => { const k = c.topic || c.subject || 'General'; byTopic.set(k, [...(byTopic.get(k) || []), c]); });
  const blocks: PdfBlock[] = [
    { t: 'callout', kind: 'tip', title: 'How to use these', text: 'Cover the answer column with your hand, say the answer out loud, then check. Cards you miss go back in the pile. Five minutes a day beats one hour before the exam.' },
  ];
  byTopic.forEach((cards, topic) => {
    blocks.push({ t: 'h1', text: topic });
    blocks.push({
      t: 'table',
      head: ['#', 'Question', 'Answer'],
      rows: cards.map((c, i) => [String(i + 1), c.question, `${c.answer}${c.tip ? `\nTip: ${c.tip}` : ''}`]),
      widths: [0.35, 2.6, 3],
    });
  });
  return emit(
    { title: 'Revision Flashcards', subtitle: `${flashcards.length} cards for quick active recall`, kicker: 'Flashcards', meta: [`${selectedGrade} · ${subjectFilter === 'All' ? 'All subjects' : subjectFilter}`, `Made on ${today()}`], blocks },
    `Flashcards_${selectedGrade}_${subjectFilter}`
  );
};

/* ───────── 7. Quiz + answer key ───────── */
export interface QuizPdfQuestionItem { id: number | string; typeBadge?: string; question: string; options: string[]; correctIndex: number; explanation: string; ncertRef?: string }
export interface QuizPdfData { title?: string; topic: string; subject?: string; grade?: string; score?: number; questions: QuizPdfQuestionItem[] }

export const generateQuizPdf = async (quiz: QuizPdfData) => {
  const qs = quiz.questions || [];
  if (!qs.length) return null;
  const blocks: PdfBlock[] = [];
  if (typeof quiz.score === 'number') blocks.push({ t: 'callout', kind: 'exam', title: 'Your score', text: `${quiz.score} out of ${qs.length}. Read the explanations below for every question, especially the ones you missed.` });
  blocks.push({ t: 'h1', text: 'Questions with answers' });
  qs.forEach((q) => {
    blocks.push({ t: 'mcq', q: q.question, options: q.options, answerIndex: q.correctIndex, explanation: `${q.explanation}${q.ncertRef ? `  [${q.ncertRef}]` : ''}` });
  });
  blocks.push({ t: 'h1', text: 'Quick answer key' });
  blocks.push({ t: 'chips', items: qs.map((q, i) => `${i + 1}. ${String.fromCharCode(65 + (q.correctIndex || 0))}`) });
  return emit(
    { title: quiz.title || `Quiz: ${quiz.topic}`, subtitle: quiz.topic, kicker: 'Quiz & Answer Key', meta: [`${quiz.grade || 'CBSE'} · ${quiz.subject || 'General'}`, `${qs.length} questions`, `Made on ${today()}`], blocks },
    `Quiz_${quiz.topic}`
  );
};

/* ───────── 8. Chapter summary ───────── */
export interface ChapterSummaryPdfData {
  chapterTitle: string; grade: string; subject: string; overview: string; didYouKnow?: string[];
  keyDefinitions?: { term: string; definition: string }[]; coreConcepts: string[]; formulas?: string[]; examTips?: string[];
  commonMistakes?: { mistake: string; correction: string }[]; solvedQuestions?: { question: string; solution: string }[];
}

export const generateChapterSummaryPdf = async (s: ChapterSummaryPdfData) => {
  const blocks: PdfBlock[] = [];
  blocks.push({ t: 'h1', text: 'Overview' }, { t: 'p', text: s.overview });
  if (s.didYouKnow?.length) s.didYouKnow.slice(0, 2).forEach((t) => blocks.push({ t: 'callout', kind: 'fact', text: t }));
  if (s.keyDefinitions?.length) blocks.push({ t: 'h1', text: 'Key definitions' }, { t: 'table', head: ['Term', 'Meaning'], rows: s.keyDefinitions.map((d) => [d.term, d.definition]), widths: [1, 3] });
  if (s.coreConcepts?.length) blocks.push({ t: 'h1', text: 'Core concepts' }, { t: 'bullets', items: s.coreConcepts, numbered: true });
  if (s.formulas?.length) { blocks.push({ t: 'h1', text: 'Formulas and rules' }); s.formulas.forEach((f) => blocks.push({ t: 'formula', text: f })); }
  if (s.solvedQuestions?.length) { blocks.push({ t: 'h1', text: 'Solved questions' }); s.solvedQuestions.forEach((q) => blocks.push({ t: 'qa', q: q.question, a: q.solution })); }
  if (s.commonMistakes?.length) { blocks.push({ t: 'h1', text: 'Common mistakes' }); s.commonMistakes.forEach((m) => blocks.push({ t: 'callout', kind: 'warn', title: m.mistake, text: `Correct approach: ${m.correction}` })); }
  if (s.examTips?.length) blocks.push({ t: 'h1', text: 'Exam tips' }, { t: 'bullets', items: s.examTips });
  return emit(
    { title: s.chapterTitle, subtitle: 'Chapter summary and revision notes', kicker: 'Chapter Summary', meta: [`${s.grade} · ${s.subject}`, `Made on ${today()}`], blocks },
    `Summary_${s.chapterTitle}`
  );
};
