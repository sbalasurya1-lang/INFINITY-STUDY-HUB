import React, { useRef, useState, useEffect } from 'react';
import { friendlyError } from '../lib/friendlyError';
import { FileText, Upload, Sparkles, Download, X, Loader2, ListChecks, HelpCircle, ClipboardList, BookOpenCheck, Wand2, Layers, RefreshCw, Bookmark } from 'lucide-react';
import { UserProfile } from '../types';
import { PdfBlock, PdfSpec } from '../lib/pdfKit';
import { StudyDocKind, requestStudyDoc, buildPdf } from '../lib/studyPdf';
import { processUploadedFile } from '../lib/fileParser';
import { showToast } from '../lib/emailUtils';
import { SmartFeatureGuide } from './SmartFeatureGuide';

export interface PdfStudioViewProps {
  user: UserProfile;
  selectedGrade: string;
  selectedSubject: string;
  onSaveNote?: (title: string, content: string, subject: string, grade: string) => void;
}

const KINDS: { id: StudyDocKind; title: string; text: string; icon: React.ReactNode; tone: string }[] = [
  { id: 'notes', title: 'Study notes', text: 'Clear notes with examples and a recap', icon: <BookOpenCheck size={18} />, tone: '#5b8cff' },
  { id: 'important', title: 'Important questions', text: 'Board-style questions with full answers', icon: <ListChecks size={18} />, tone: '#9b7bff' },
  { id: 'revision', title: 'Revision sheet', text: 'Formulas, tables and memory tricks', icon: <Layers size={18} />, tone: '#2dd4bf' },
  { id: 'practice', title: 'Practice paper', text: '20 questions with an answer key', icon: <ClipboardList size={18} />, tone: '#f0b04a' },
  { id: 'chapter_pack', title: 'Full chapter pack', text: 'Everything for one chapter', icon: <FileText size={18} />, tone: '#f472b6' },
  { id: 'custom', title: 'My own request', text: 'Tell the AI exactly what you want', icon: <Wand2 size={18} />, tone: '#fb923c' },
];

const SUBJECTS = ['Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology', 'Social Science', 'History', 'Geography', 'Civics', 'Economics', 'English', 'Hindi', 'Computer Science', 'General'];
const GRADES = Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`);
const EXAMPLES = ['Photosynthesis', 'Quadratic equations', 'Nationalism in India', 'Acids, bases and salts', 'Light: reflection and refraction'];
const STEPS = ['Reading your request', 'Writing the content', 'Checking facts and formulas', 'Laying out the pages'];

interface Recent { id: string; title: string; kind: string; when: string }

const Preview: React.FC<{ spec: PdfSpec }> = ({ spec }) => (
  <div className="space-y-4 text-[13.5px] leading-relaxed text-slate-700">
    {spec.blocks.map((b: PdfBlock, i) => {
      switch (b.t) {
        case 'h1': return <h3 key={i} className="pt-3 text-lg font-semibold text-slate-900 border-l-4 border-[#5b8cff] pl-3">{b.text}</h3>;
        case 'h2': return <h4 key={i} className="font-semibold text-[#3456d6]">{b.text}</h4>;
        case 'h3': return <h5 key={i} className="font-semibold text-[#6848d2]">{b.text}</h5>;
        case 'p': return <p key={i}>{b.text}</p>;
        case 'bullets': return b.numbered
          ? <ol key={i} className="list-decimal pl-5 space-y-1">{b.items.map((t, k) => <li key={k}>{t}</li>)}</ol>
          : <ul key={i} className="list-disc pl-5 space-y-1 marker:text-[#5b8cff]">{b.items.map((t, k) => <li key={k}>{t}</li>)}</ul>;
        case 'callout': return <div key={i} className="rounded-xl bg-[#eef3ff] border-l-4 border-[#5b8cff] px-4 py-3 text-slate-800"><b className="block text-[10.5px] tracking-wider uppercase text-[#3456d6] mb-0.5">{b.title || b.kind}</b>{b.text}</div>;
        case 'formula': return <div key={i} className="rounded-xl bg-[#f6f8ff] border border-[#d8e0fa] px-4 py-3 text-center"><span className="block text-[10.5px] tracking-wider uppercase text-[#6848d2]">{b.label}</span><b className="text-base text-slate-900">{b.text}</b>{b.note && <span className="block text-xs italic text-slate-500">{b.note}</span>}</div>;
        case 'table': return (
          <div key={i} className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-[12.5px]"><thead><tr className="bg-[#3456d6] text-white">{b.head.map((h, k) => <th key={k} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
              <tbody>{b.rows.map((r, k) => <tr key={k} className={k % 2 ? '' : 'bg-[#f6f8ff]'}>{r.map((c, j) => <td key={j} className={`px-3 py-2 align-top ${j === 0 ? 'font-semibold text-slate-900' : ''}`}>{c}</td>)}</tr>)}</tbody></table>
          </div>);
        case 'qa': return <div key={i}><p className="font-semibold text-slate-900"><span className="inline-block mr-2 px-1.5 rounded bg-[#9b7bff] text-white text-xs">Q</span>{b.q}{b.marks ? <span className="ml-2 text-xs text-slate-400">[{b.marks}]</span> : null}</p><p className="mt-1 pl-7"><b className="text-[10.5px] tracking-wider uppercase text-emerald-600 mr-1">Answer</b>{b.a}</p></div>;
        case 'mcq': return <div key={i}><p className="font-semibold text-slate-900">{b.q}</p><ul className="mt-1 pl-4 space-y-0.5">{b.options.map((o, k) => <li key={k} className={b.answerIndex === k ? 'text-emerald-700 font-semibold' : ''}>{String.fromCharCode(65 + k)}. {o}</li>)}</ul>{b.explanation && <p className="mt-1 pl-4 text-xs italic text-slate-500">{b.explanation}</p>}</div>;
        case 'cards': return <div key={i} className={`grid gap-3 ${b.cols === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>{b.items.map((c, k) => <div key={k} className="rounded-xl border border-[#d8e0fa] bg-[#f6f8ff] p-3"><b className="text-slate-900">{c.title}</b><p className="text-[12.5px] mt-0.5">{c.text}</p></div>)}</div>;
        case 'chips': return <div key={i} className="flex flex-wrap gap-1.5">{b.items.map((c, k) => <span key={k} className="px-2.5 py-1 rounded-full bg-[#ecf2ff] text-[#3456d6] text-xs font-semibold">{c}</span>)}</div>;
        default: return null;
      }
    })}
  </div>
);

export const PdfStudioView: React.FC<PdfStudioViewProps> = ({ selectedGrade, selectedSubject, onSaveNote }) => {
  const [topic, setTopic] = useState('');
  const [grade, setGrade] = useState(selectedGrade || 'Class 10');
  const [subject, setSubject] = useState(SUBJECTS.includes(selectedSubject) ? selectedSubject : 'Science');
  const [kind, setKind] = useState<StudyDocKind>('notes');
  const [instructions, setInstructions] = useState('');
  const [pasted, setPasted] = useState('');
  const [depth, setDepth] = useState<'brief' | 'standard' | 'deep'>('standard');
  const [docLanguage, setDocLanguage] = useState('English');
  const [file, setFile] = useState<{ name: string; mimeType: string; data: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!busy) { setElapsed(0); return; }
    const t0 = Date.now();
    const id = window.setInterval(() => setElapsed((Date.now() - t0) / 1000), 500);
    return () => window.clearInterval(id);
  }, [busy]);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [spec, setSpec] = useState<PdfSpec | null>(null);
  const [pages, setPages] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [recent, setRecent] = useState<Recent[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try { setRecent(JSON.parse(localStorage.getItem('infinity_pdf_studio_recent') || '[]')); } catch {}
  }, []);

  useEffect(() => {
    if (!busy) return;
    setStep(0);
    const id = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 9000);
    return () => clearInterval(id);
  }, [busy]);

  const pickFile = async (f?: File | null) => {
    if (!f) return;
    try {
      const parsed = await processUploadedFile(f);
      setFile({ name: parsed.name, mimeType: parsed.mimeType, data: parsed.base64Data });
      if (parsed.extractedText && !parsed.isPdf && !pasted) setPasted(parsed.extractedText.slice(0, 24000));
    } catch (e: any) {
      showToast(e?.message || 'That file could not be read.', 'error');
    }
  };

  const canGo = !busy && (topic.trim() || pasted.trim() || file) && (kind !== 'custom' || instructions.trim());

  const generate = async () => {
    setError(''); setSpec(null); setBusy(true);
    try {
      const out = await requestStudyDoc({ topic: topic.trim(), grade, subject, kind, instructions: instructions.trim(), sourceText: pasted.trim(), attachment: file, depth, language: docLanguage });
      const built = await buildPdf(out, out.title, false);
      setPages(built.pages);
      setSpec(out);
      const item: Recent = { id: String(Date.now()), title: out.title, kind: KINDS.find((k) => k.id === kind)?.title || '', when: new Date().toLocaleDateString('en-IN') };
      const next = [item, ...recent].slice(0, 6);
      setRecent(next);
      try { localStorage.setItem('infinity_pdf_studio_recent', JSON.stringify(next)); } catch {}
    } catch (e: any) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const download = async () => {
    if (!spec) return;
    setDownloading(true);
    try { await buildPdf(spec, spec.title, true); showToast('PDF downloaded', 'success'); }
    catch { showToast('Could not create the PDF. Please try again.', 'error'); }
    finally { setDownloading(false); }
  };

  const saveToNotes = () => {
    if (!spec || !onSaveNote) return;
    const text = spec.blocks.map((b: any) => b.text || b.q || (b.items ? b.items.map((x: any) => (typeof x === 'string' ? '• ' + x : x.title)).join('\n') : '')).filter(Boolean).join('\n\n');
    onSaveNote(spec.title, text, subject, grade);
    showToast('Saved to your notes', 'success');
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-1 sm:px-0 animate-in fade-in duration-300">
      {/* hero */}
      <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#070a16] p-6 sm:p-9">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 80% at 10% 0%, rgba(91,140,255,.28), transparent 60%), radial-gradient(50% 70% at 95% 100%, rgba(155,123,255,.22), transparent 60%)' }} />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-widest uppercase text-[#8fb0ff] bg-[#5b8cff]/10 border border-[#5b8cff]/25 rounded-full px-3 py-1"><Sparkles size={12} /> PDF Studio</span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-white">Turn any topic into a finished PDF</h1>
            <p className="mt-2 text-slate-400 text-[15px]">Type a topic or upload your own notes. Choose what you need: notes, important questions, a revision sheet or a practice paper. Get a clean, printable PDF.</p>
          </div>
          <SmartFeatureGuide
            title="How PDF Studio works"
            description="Describe what you want and the AI writes a complete, well laid out PDF."
            steps={[
              { stepNumber: 1, title: 'Pick the type', text: 'Notes, important questions, revision sheet, practice paper, full chapter or your own request.' },
              { stepNumber: 2, title: 'Add your topic or material', text: 'Type a topic, paste text, or upload a photo or PDF of your textbook page.' },
              { stepNumber: 3, title: 'Generate and download', text: 'Preview it on screen, then download the PDF or save it to your notes.' },
            ]}
            proTips={['Upload your own page and the PDF will follow it closely.', 'Use "My own request" for things like "10 important dates with explanations".', 'Always compare with your NCERT book.']}
            icon={Sparkles}
            buttonLabel="Guide"
          />
        </div>
      </div>

      <div className="mt-6 grid lg:grid-cols-[420px_1fr] gap-6 items-start">
        {/* controls */}
        <div className="rounded-3xl bg-[#0b0e18] border border-white/10 p-5 space-y-5">
          <div>
            <label className="studio-label">What do you need?</label>
            <div className="grid grid-cols-2 gap-2">
              {KINDS.map((k) => (
                <button key={k.id} onClick={() => setKind(k.id)} className={`text-left rounded-2xl p-3 border transition cursor-pointer ${kind === k.id ? 'border-white/40 bg-white/[0.08]' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'}`}>
                  <span className="w-8 h-8 rounded-lg flex items-center justify-center mb-2" style={{ background: `${k.tone}22`, color: k.tone }}>{k.icon}</span>
                  <span className="block text-[13.5px] font-semibold text-white leading-tight">{k.title}</span>
                  <span className="block text-[11.5px] text-slate-500 leading-snug mt-0.5">{k.text}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="studio-label" htmlFor="studio-topic">Topic or chapter</label>
            <input id="studio-topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Quadratic equations" className="studio-input" />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {EXAMPLES.map((e) => <button key={e} onClick={() => setTopic(e)} className="text-[11.5px] px-2.5 py-1 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-400 hover:text-white cursor-pointer transition">{e}</button>)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div><label className="studio-label" htmlFor="studio-grade">Class</label><select id="studio-grade" value={grade} onChange={(e) => setGrade(e.target.value)} className="studio-input">{GRADES.map((g) => <option key={g}>{g}</option>)}</select></div>
            <div><label className="studio-label" htmlFor="studio-subject">Subject</label><select id="studio-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="studio-input">{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select></div>
          </div>

          <div>
            <label className="studio-label">Your own material <span className="normal-case tracking-normal text-slate-600">(optional)</span></label>
            <input ref={fileRef} type="file" accept=".pdf,.txt,.md,image/*" className="hidden" onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ''; }} />
            {file ? (
              <div className="flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2 text-[13px] text-slate-200"><FileText size={15} className="text-[#8fb0ff] shrink-0" /><span className="truncate flex-1">{file.name}</span><button onClick={() => setFile(null)} aria-label="Remove file" className="text-slate-400 hover:text-white cursor-pointer"><X size={15} /></button></div>
            ) : (
              <button onClick={() => fileRef.current?.click()} className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 hover:border-[#5b8cff]/60 hover:bg-white/[0.03] py-3 text-[13px] text-slate-400 hover:text-white transition cursor-pointer"><Upload size={15} /> Upload a PDF, photo or text file</button>
            )}
            <textarea value={pasted} onChange={(e) => setPasted(e.target.value)} rows={3} placeholder="…or paste your notes here" className="studio-input mt-2 resize-y" />
          </div>

          <div>
            <label className="studio-label" htmlFor="studio-inst">{kind === 'custom' ? 'What should the PDF contain?' : 'Anything special?'} {kind !== 'custom' && <span className="normal-case tracking-normal text-slate-600">(optional)</span>}</label>
            <textarea id="studio-inst" value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={2} placeholder={kind === 'custom' ? 'e.g. 15 important dates of the freedom struggle with one line each' : 'e.g. focus on numericals, or keep it simple'} className="studio-input resize-y" />
          </div>

          <div>
            <label className="studio-label">Length</label>
            <div className="grid grid-cols-3 gap-2">
              {([['brief', 'Short', '3-4 pages'], ['standard', 'Standard', '6-8 pages'], ['deep', 'Detailed', '10+ pages']] as const).map(([id, t, s]) => (
                <button key={id} onClick={() => setDepth(id)} className={`rounded-xl px-2 py-2 border text-center cursor-pointer transition ${depth === id ? 'border-[#5b8cff] bg-[#5b8cff]/15 text-white' : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.06]'}`}><span className="block text-[13px] font-semibold">{t}</span><span className="block text-[10.5px] opacity-70">{s}</span></button>
              ))}
            </div>
          </div>

          <div>
            <label className="studio-label" htmlFor="studio-lang">Language of the PDF</label>
            <select id="studio-lang" value={docLanguage} onChange={(e) => setDocLanguage(e.target.value)} className="studio-input">
              {['English', 'Hindi', 'Malayalam', 'Tamil', 'Telugu', 'Kannada', 'Marathi', 'Bengali', 'Gujarati'].map((l) => <option key={l} value={l} style={{ color: '#000' }}>{l}</option>)}
            </select>
          </div>

          <button onClick={generate} disabled={!canGo} className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#5b8cff] to-[#9b7bff] text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 active:scale-[0.99] transition cursor-pointer">
            {busy ? <><Loader2 size={18} className="animate-spin" /> {elapsed < 8 ? 'Reading your topic…' : elapsed < 30 ? 'Writing the notes…' : elapsed < 60 ? 'Checking the answers…' : 'Almost there, long PDFs take a minute…'}</> : <><Sparkles size={18} /> Create my PDF</>}
          </button>
          {busy && <div className="h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Creating the PDF"><div className="h-full rounded-full bg-gradient-to-r from-[#5b8cff] to-[#9b7bff] transition-all duration-500" style={{ width: `${Math.min(95, 6 + elapsed * 1.4)}%` }} /></div>}
          {error && <p role="alert" className="text-[13px] text-amber-200 bg-amber-500/10 border border-amber-400/25 rounded-xl px-3 py-2">{error}</p>}
        </div>

        {/* preview */}
        <div className="min-w-0">
          {busy && (
            <div className="rounded-3xl bg-[#0b0e18] border border-white/10 p-8 text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-[#5b8cff] to-[#9b7bff] animate-pulse" />
              <p className="mt-5 text-white font-semibold">{STEPS[step]}…</p>
              <ul className="mt-4 space-y-1.5 text-[13px] text-slate-500 inline-block text-left">{STEPS.map((s, i) => <li key={s} className={i <= step ? 'text-slate-200' : ''}>{i < step ? '✓' : i === step ? '•' : '○'} {s}</li>)}</ul>
              <p className="mt-4 text-xs text-slate-600">A full PDF takes up to a minute. Please keep this page open.</p>
            </div>
          )}
          {!busy && spec && (
            <div className="rounded-3xl bg-[#0b0e18] border border-white/10 overflow-hidden">
              <div className="flex flex-wrap items-center gap-3 justify-between p-4 border-b border-white/10 bg-[#0e1220]">
                <div className="min-w-0"><p className="text-white font-semibold truncate">{spec.title}</p><p className="text-xs text-slate-500">{pages} page{pages === 1 ? '' : 's'} · ready to download</p></div>
                <div className="flex items-center gap-2">
                  <button onClick={generate} className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-slate-300 hover:text-white text-[13px] flex items-center gap-1.5 cursor-pointer" title="Make a new version"><RefreshCw size={14} /> Redo</button>
                  {onSaveNote && <button onClick={saveToNotes} className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-slate-300 hover:text-white text-[13px] flex items-center gap-1.5 cursor-pointer"><Bookmark size={14} /> Save</button>}
                  <button onClick={download} disabled={downloading} className="h-10 px-4 rounded-xl bg-[#5b8cff] hover:bg-[#6f9bff] text-white font-semibold text-[13px] flex items-center gap-1.5 cursor-pointer disabled:opacity-60">{downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} Download PDF</button>
                </div>
              </div>
              <div className="p-3 sm:p-5 max-h-[78vh] overflow-y-auto bg-[#1a1f33]">
                <div className="mx-auto max-w-[760px] bg-white rounded-xl shadow-2xl p-6 sm:p-9">
                  <p className="text-[10.5px] tracking-[0.18em] uppercase font-semibold text-[#5b8cff]">{spec.kicker}</p>
                  <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">{spec.title}</h2>
                  {spec.subtitle && <p className="mt-1 text-slate-500">{spec.subtitle}</p>}
                  <div className="mt-6"><Preview spec={spec} /></div>
                </div>
              </div>
            </div>
          )}
          {!busy && !spec && (
            <div className="rounded-3xl border border-dashed border-white/15 p-8 sm:p-12 text-center">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-white/[0.05] flex items-center justify-center text-[#8fb0ff]"><HelpCircle size={24} /></div>
              <p className="mt-4 text-white font-semibold">Your PDF will appear here</p>
              <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">Choose a type on the left, add a topic, and press "Create my PDF". You can read it on screen before you download.</p>
              {recent.length > 0 && (
                <div className="mt-6 text-left max-w-sm mx-auto">
                  <p className="text-[11px] uppercase tracking-widest text-slate-600 mb-2">Made recently</p>
                  <ul className="space-y-1.5">{recent.map((r) => <li key={r.id} className="flex items-center gap-2 text-[13px] text-slate-400"><FileText size={13} className="text-slate-600" /><span className="truncate flex-1">{r.title}</span><span className="text-slate-600 text-xs shrink-0">{r.kind}</span></li>)}</ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PdfStudioView;
