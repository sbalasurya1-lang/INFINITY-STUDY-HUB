import { PdfSpec, PdfBlock, createPdf, safeFileName } from './pdfKit';

export type StudyDocKind = 'notes' | 'important' | 'revision' | 'practice' | 'chapter_pack' | 'custom';

export interface StudyDocRequest {
  topic?: string;
  grade: string;
  subject: string;
  kind: StudyDocKind;
  instructions?: string;
  sourceText?: string;
  attachment?: { name: string; mimeType: string; data: string } | null;
  depth?: 'brief' | 'standard' | 'deep';
  language?: string;
}

/** ask the server (Gemini) for a complete, structured document */
export async function requestStudyDoc(req: StudyDocRequest, signal?: AbortSignal): Promise<PdfSpec> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 150_000);
  signal?.addEventListener('abort', () => ctl.abort());
  try {
    const res = await fetch('/api/pdf-studio/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
      signal: ctl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error || 'Could not create the document. Please try again.');
    return {
      title: data.title || req.topic || 'Study Document',
      subtitle: data.subtitle,
      kicker: data.kicker,
      meta: data.meta,
      running: data.title,
      blocks: data.blocks as PdfBlock[],
      closing: data.closing,
    };
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new Error('That took too long. Try a shorter topic or the "brief" length.');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/** build the PDF from a spec and (optionally) download it */
export async function buildPdf(spec: PdfSpec, fileName: string, download = true): Promise<{ blob: Blob; pages: number }> {
  const b = (await createPdf(JSON.stringify(spec.blocks).slice(0, 200000) + spec.title)).build(spec);
  if (download) b.save(safeFileName(fileName));
  return { blob: b.blob(), pages: Math.max(1, b.doc.getNumberOfPages() - 1) };
}

export async function generateStudyPdf(req: StudyDocRequest, fileName?: string) {
  const spec = await requestStudyDoc(req);
  return { spec, ...(await buildPdf(spec, fileName || `${spec.title}`)) };
}
