import { getChapterKnowledge } from '../data/vaultChapterDetails';
import { PdfBlock, PdfSpec } from './pdfKit';
import { buildPdf, requestStudyDoc } from './studyPdf';
import { showToast } from './emailUtils';

export interface ChapterVaultPdfConfig {
  chapterTitle: string;
  grade: string;
  subject: string;
}

/** offline fallback built from the bundled chapter notes (used only if the AI service is unreachable) */
function fallbackSpec({ chapterTitle, grade, subject }: ChapterVaultPdfConfig): PdfSpec {
  const info = getChapterKnowledge(chapterTitle, subject, grade);
  const blocks: PdfBlock[] = [];
  blocks.push({ t: 'h1', text: 'Overview' }, { t: 'p', text: info.overview });
  if (info.keyConcepts?.length) blocks.push({ t: 'h1', text: 'Key concepts' }, { t: 'cards', cols: 2, items: info.keyConcepts.map((k) => ({ title: k.title, text: k.desc })) });
  if (info.mechanisms?.length) blocks.push({ t: 'h1', text: 'Step by step method' }, { t: 'bullets', items: info.mechanisms });
  if (info.formulas?.length) { blocks.push({ t: 'h1', text: 'Formulas and rules' }); info.formulas.forEach((f) => blocks.push({ t: 'formula', text: f })); }
  if (info.applications?.length) blocks.push({ t: 'h1', text: 'Real-life uses' }, { t: 'bullets', items: info.applications });
  const ex = [info.exemplar1, info.exemplar2].filter((e) => e?.q);
  if (ex.length) {
    blocks.push({ t: 'h1', text: 'Solved examples' });
    ex.forEach((e) => blocks.push({ t: 'qa', q: e.q, a: [e.s1, e.s2, e.s3, e.conc].filter(Boolean).join('\n') }));
  }
  const hots = [info.hots1, info.hots2].filter((h) => h?.q);
  if (hots.length) { blocks.push({ t: 'h1', text: 'Think harder (HOTS)' }); hots.forEach((h) => blocks.push({ t: 'qa', q: h.q, a: h.sol })); }
  if (info.traps?.length) { blocks.push({ t: 'h1', text: 'Common mistakes' }); info.traps.forEach((t) => blocks.push({ t: 'callout', kind: 'warn', text: t })); }
  if (info.flashRows?.length) blocks.push({ t: 'h1', text: 'Quick recall' }, { t: 'table', head: ['Concept', 'Example', 'Trick'], rows: info.flashRows.map((r) => [r.c, r.e, r.t]), widths: [1.4, 2, 1.6] });
  if (info.testQuestions?.length) { blocks.push({ t: 'h1', text: 'Self test' }); info.testQuestions.forEach((q) => blocks.push({ t: 'qa', q: q.q, a: q.ans, marks: q.type })); }
  if (info.didYouKnows?.length) info.didYouKnows.slice(0, 2).forEach((d) => blocks.push({ t: 'callout', kind: 'fact', text: d }));
  return { title: chapterTitle, subtitle: `${subject} · ${grade} chapter compendium`, kicker: 'Chapter Compendium', meta: [`${grade} · ${subject}`, 'NCERT aligned'], blocks };
}

/** complete chapter compendium: written by the AI for the exact chapter, with an offline fallback */
export async function generateChapter10PageMasterPdf(cfg: ChapterVaultPdfConfig): Promise<boolean> {
  const name = `${cfg.chapterTitle} ${cfg.grade}`;
  try {
    const spec = await requestStudyDoc({ topic: cfg.chapterTitle, grade: cfg.grade, subject: cfg.subject, kind: 'chapter_pack', depth: 'deep' });
    await buildPdf(spec, name);
    return true;
  } catch (err) {
    console.warn('AI chapter pack failed, using bundled notes', err);
    try {
      await buildPdf(fallbackSpec(cfg), name);
      showToast('Downloaded the offline version of this chapter.', 'info');
      return true;
    } catch (e2) {
      console.error(e2);
      showToast('Could not create the PDF. Please try again.', 'error');
      return false;
    }
  }
}
