import React, { Suspense, lazy, useRef, useState } from 'react';
import { BookOpen, FileText, Headphones, Loader2, Sparkles, Trash2, Upload } from 'lucide-react';
import type { RecentDoc } from '../../lib/reader/types';
import { MAX_READER_FILE_MB } from '../../lib/reader/pdf';

// The Hub's own 3D infinity ring, reused so the reader looks like part of the same app.
const Hero3D = lazy(() => import('../landing/Hero3D'));

interface Props {
  busy: boolean;
  progress: { done: number; total: number } | null;
  error: string;
  recent: RecentDoc[];
  onFile: (file: File) => void;
  onSample: () => void;
  onOpenRecent: (id: string) => void;
  onForget: (id: string) => void;
}

const timeAgo = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
};

export const UploadScreen: React.FC<Props> = ({ busy, progress, error, recent, onFile, onSample, onOpenRecent, onForget }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  const pick = (files: FileList | null) => {
    const f = files?.[0];
    if (f) onFile(f);
  };

  return (
    <div className="px-4 sm:px-6 pt-2 pb-10">
      <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0a0d1c]">
        {/* the Hub's 3D ring sits behind the content */}
        <div className="absolute inset-y-0 right-0 w-full md:w-3/5 opacity-70 md:opacity-100 pointer-events-none" aria-hidden="true">
          <Suspense fallback={null}>
            <Hero3D className="w-full h-full" />
          </Suspense>
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0d1c] via-[#0a0d1c]/85 to-transparent pointer-events-none" aria-hidden="true" />

        <div className="relative grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-8 p-6 sm:p-10 md:p-12 min-h-[430px]">
          <div className="flex flex-col justify-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-[1.1] max-w-[16ch]">Listen to your PDF. Rest your eyes.</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#aab3d6] max-w-[46ch]">
              Upload any PDF and it starts reading aloud at once, at a natural pace. One sentence stays lit so you never lose your place. If a sentence is too hard, tap it for simpler versions.
            </p>

            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                pick(e.dataTransfer.files);
              }}
              className={`mt-7 w-full max-w-md text-left rounded-2xl border-2 border-dashed px-5 py-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff] ${
                drag ? 'border-[#8da2ff] bg-[#5a74f0]/20' : 'border-white/20 bg-white/[0.04] hover:border-[#8da2ff]/70 hover:bg-white/[0.07]'
              } ${busy ? 'opacity-70 cursor-wait' : ''}`}
            >
              <span className="flex items-center gap-4">
                <span className="grid place-items-center h-12 w-12 rounded-xl bg-[#5a74f0] text-white shrink-0">
                  {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <Upload className="h-6 w-6" />}
                </span>
                <span className="min-w-0">
                  <span className="block font-bold text-white">
                    {busy ? (progress ? `Reading page ${progress.done} of ${progress.total}` : 'Opening your file') : 'Choose a PDF or drop it here'}
                  </span>
                  <span className="block text-sm text-[#8c93ad]">PDF or text file, up to {MAX_READER_FILE_MB} MB. It stays on your device.</span>
                </span>
              </span>
              {busy && progress && (
                <span className="mt-4 block h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <span className="block h-full bg-[#8da2ff] transition-all" style={{ width: `${Math.round((progress.done / Math.max(1, progress.total)) * 100)}%` }} />
                </span>
              )}
            </button>
            <input ref={inputRef} type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" className="hidden" onChange={(e) => { pick(e.target.files); e.target.value = ''; }} />

            {error && (
              <p role="alert" className="mt-3 max-w-md rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </p>
            )}

            <button type="button" onClick={onSample} disabled={busy} className="mt-4 self-start inline-flex items-center gap-2 text-sm font-semibold text-[#9db0ff] hover:text-white focus-visible:outline-none focus-visible:underline">
              <Sparkles className="h-4 w-4" /> Try it with a short sample
            </button>
          </div>

          {/* a live picture of the idea: one lit sentence among dim ones */}
          <div className="hidden md:flex items-center justify-end">
            <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0b0e18]/80 backdrop-blur p-6 space-y-3 text-[17px] leading-[1.8]" aria-hidden="true">
              <p className="text-[#4d5575]">Plants make their own food using sunlight.</p>
              <p className="rounded-lg bg-[#5b8cff]/20 px-2 -mx-2 text-white">
                This process is called <span className="rounded bg-[#5b8cff]/70 px-1">photosynthesis</span>.
              </p>
              <p className="text-[#4d5575]">It happens inside the green parts of the leaf.</p>
            </div>
          </div>
        </div>
      </section>

      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { icon: Headphones, title: 'Starts instantly', text: 'Uses your device voice, so there is no waiting between sentences.' },
          { icon: BookOpen, title: 'Made for tired eyes', text: 'Low-glare colours, large text and an easy-reading font.' },
          { icon: FileText, title: 'Picks up where you left', text: 'Reopen a file and it continues from the last sentence.' },
        ].map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <Icon className="h-5 w-5 text-[#8da2ff] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white text-sm">{title}</p>
              <p className="text-sm text-[#8c93ad] leading-relaxed">{text}</p>
            </div>
          </li>
        ))}
      </ul>

      {recent.length > 0 && (
        <section className="mt-8" aria-labelledby="reader-recent">
          <h3 id="reader-recent" className="text-lg font-bold text-white mb-3">Continue reading</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {recent.map((d) => (
              <li key={d.id} className="group flex items-stretch rounded-2xl border border-white/10 bg-white/[0.04] hover:border-[#8da2ff]/60 transition-colors">
                <button type="button" onClick={() => onOpenRecent(d.id)} disabled={busy} className="flex-1 min-w-0 text-left p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8da2ff] rounded-2xl">
                  <span className="block font-semibold text-white truncate">{d.title}</span>
                  <span className="block text-xs text-[#8c93ad] mt-1">
                    {d.pageCount} {d.pageCount === 1 ? 'page' : 'pages'} · opened {timeAgo(d.openedAt)}
                  </span>
                </button>
                <button type="button" onClick={() => onForget(d.id)} aria-label={`Remove ${d.title} from this list`} className="px-4 text-[#8c93ad] hover:text-red-300 focus-visible:outline-none focus-visible:text-red-300">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
