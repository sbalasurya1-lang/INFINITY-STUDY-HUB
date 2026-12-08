import React, { useRef, useState } from 'react';

interface H { title: string; source: string; url: string; published: string; snippet: string }
interface Sum { overview: string; keyPoints: string[]; whyItMatters: string; examLink?: string; timeline?: string[]; toThink?: string }

/** Ask about ANY news topic. Headlines appear instantly; the detailed AI summary fills in right after. */
export const NewsSearchPanel: React.FC<{ grade?: string }> = ({ grade = 'Class 10' }) => {
  const [q, setQ] = useState('');
  const [heads, setHeads] = useState<H[] | null>(null);
  const [sum, setSum] = useState<Sum | null>(null);
  const [loadingH, setLoadingH] = useState(false);
  const [loadingS, setLoadingS] = useState(false);
  const [err, setErr] = useState('');
  const [sumErr, setSumErr] = useState('');
  const seq = useRef(0);

  const run = async (query = q) => {
    const text = query.trim();
    if (text.length < 2) return;
    const id = ++seq.current;
    setHeads(null); setSum(null); setErr(''); setSumErr(''); setLoadingH(true); setLoadingS(true);

    // Both requests start at once: headlines usually return in under a second.
    fetch(`/api/news-search/headlines?q=${encodeURIComponent(text)}`)
      .then((r) => r.json())
      .then((d) => { if (id !== seq.current) return; d.success ? setHeads(d.headlines) : setErr(d.error || 'Search failed.'); })
      .catch(() => id === seq.current && setErr('Network error. Please retry.'))
      .finally(() => id === seq.current && setLoadingH(false));

    fetch('/api/news-search/summary', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: text, grade }) })
      .then((r) => r.json())
      .then((d) => {
        if (id !== seq.current) return;
        if (d.success) setSum(d.summary); else setSumErr(d.error || 'Summary unavailable.');
        if (d.headlines?.length) setHeads((h) => h ?? d.headlines);
      })
      .catch(() => id === seq.current && setSumErr('Could not load the summary. Tap Retry.'))
      .finally(() => id === seq.current && setLoadingS(false));
  };

  return (
    <div className="rounded-2xl border border-blue-800/50 bg-slate-900/70 p-4 space-y-3">
      <div className="font-bold text-white">🔎 Search any news</div>
      <div className="flex gap-2">
        <input
          value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()}
          placeholder="e.g. Chandrayaan, Kerala rain holiday, NEET 2027 changes…"
          className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500" />
        <button onClick={() => run()} disabled={loadingH && loadingS} className="px-4 rounded-xl bg-blue-600 text-white font-semibold text-sm disabled:opacity-50">Search</button>
      </div>

      {err && <p className="text-sm text-red-400">{err} <button className="underline" onClick={() => run()}>Retry</button></p>}
      {loadingH && !heads && <p className="text-sm text-slate-400 animate-pulse">Finding the latest headlines…</p>}

      {(loadingS || sum || sumErr) && (
        <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3 space-y-2 text-sm text-slate-200">
          <div className="font-semibold text-blue-300">AI summary {loadingS && <span className="text-xs text-slate-400 animate-pulse ml-2">writing…</span>}</div>
          {sum && (<>
            <p>{sum.overview}</p>
            <ul className="list-disc pl-5 space-y-1">{sum.keyPoints?.map((k, i) => <li key={i}>{k}</li>)}</ul>
            {sum.timeline && sum.timeline.length > 0 && <div><b>Timeline:</b><ul className="list-disc pl-5">{sum.timeline.map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
            <p><b>Why it matters:</b> {sum.whyItMatters}</p>
            {sum.examLink && <p><b>School link:</b> {sum.examLink}</p>}
            {sum.toThink && <p className="text-amber-300">🤔 {sum.toThink}</p>}
            <p className="text-[11px] text-slate-500">Written only from the headlines below - open them to read the full story.</p>
          </>)}
          {sumErr && <p className="text-amber-300">{sumErr} <button className="underline" onClick={() => run()}>Retry</button></p>}
        </div>
      )}

      {heads && (
        heads.length === 0 ? <p className="text-sm text-slate-400">No recent news found. Try different words.</p> :
        <ul className="space-y-2">
          {heads.map((h, i) => (
            <li key={i} className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
              <a href={h.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-blue-300 hover:underline">[{i + 1}] {h.title}</a>
              <div className="text-[11px] text-slate-500 mt-0.5">{h.source}{h.published ? ' · ' + new Date(h.published).toLocaleDateString() : ''}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
export default NewsSearchPanel;
