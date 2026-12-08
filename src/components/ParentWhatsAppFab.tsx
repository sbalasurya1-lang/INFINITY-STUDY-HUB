import React, { useEffect, useState } from 'react';
import { getParentSession, parentFetch } from '../lib/parentSession';

const QUICK = ['How did my child study today?', 'Give me the weekly summary', 'Which topics are weak?', 'Is my child improving?'];

/** Bottom-left floating button: parents ask about their child (in-app answer + continue on WhatsApp). */
export const ParentWhatsAppFab: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [wa, setWa] = useState('');
  const [q, setQ] = useState('');
  const [log, setLog] = useState<{ from: 'me' | 'bot'; text: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [students, setStudents] = useState<any[]>([]);
  const [sid, setSid] = useState('');
  const sess = getParentSession();

  useEffect(() => { fetch('/api/public-config').then((r) => r.json()).then((d) => setWa(d.whatsappNumber || '')).catch(() => {}); }, []);
  useEffect(() => {
    if (!open || !getParentSession()) return;
    parentFetch('/api/parent/overview').then((r) => r.json()).then((d) => { setStudents(d.students || []); setSid((p) => p || d.students?.[0]?.studentId || ''); }).catch(() => {});
  }, [open]);

  const ask = async (text: string) => {
    if (!text.trim()) return;
    setLog((l) => [...l, { from: 'me', text }]); setQ(''); setBusy(true);
    try {
      const r = await parentFetch('/api/parent/ask', { method: 'POST', body: JSON.stringify({ studentId: sid, question: text }) });
      const d = await r.json();
      setLog((l) => [...l, { from: 'bot', text: d.answer || d.error || 'No answer.' }]);
    } catch { setLog((l) => [...l, { from: 'bot', text: 'Network error. Please try again.' }]); }
    setBusy(false);
  };

  return (
    <div className="fixed left-3 bottom-20 md:bottom-5 z-[90]">
      {open && (
        <div className="mb-2 w-[min(92vw,340px)] bg-[#0f1a14] border border-emerald-700/60 rounded-2xl shadow-2xl overflow-hidden text-white">
          <div className="bg-emerald-700 px-3 py-2 flex justify-between items-center"><b>👨‍👩‍👧 Ask about your child</b><button onClick={() => setOpen(false)}>✕</button></div>
          {!sess ? (
            <div className="p-3 text-sm space-y-2"><p>Log in as a parent to get answers from your child's real study data.</p>
              <button className="w-full py-2 rounded-xl bg-emerald-600 font-semibold" onClick={() => { setOpen(false); window.dispatchEvent(new Event('infinity:open-parent-portal')); }}>Open Parent Portal</button></div>
          ) : (
            <div className="p-3 space-y-2">
              {students.length > 1 && <select className="w-full p-1 bg-black/40 rounded" value={sid} onChange={(e) => setSid(e.target.value)}>{students.map((s) => <option key={s.studentId} value={s.studentId}>{s.studentName}</option>)}</select>}
              {students.length === 0 && <p className="text-xs text-amber-300">No child linked yet - link a device in the Parent Portal.</p>}
              <div className="max-h-52 overflow-y-auto space-y-1.5 text-sm">
                {log.map((m, i) => <div key={i} className={m.from === 'me' ? 'text-right' : ''}><span className={'inline-block px-2 py-1 rounded-xl whitespace-pre-wrap ' + (m.from === 'me' ? 'bg-emerald-700' : 'bg-white/10')}>{m.text}</span></div>)}
                {busy && <div className="text-xs text-emerald-300">Checking…</div>}
              </div>
              <div className="flex flex-wrap gap-1">{QUICK.map((x) => <button key={x} disabled={busy || !sid} className="text-[11px] px-2 py-1 rounded-full bg-white/10 hover:bg-white/20" onClick={() => ask(x)}>{x}</button>)}</div>
              <div className="flex gap-1"><input className="flex-1 p-2 rounded-lg bg-black/40 text-sm" placeholder="Type your question…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask(q)} />
                <button disabled={busy || !sid} className="px-3 rounded-lg bg-emerald-600" onClick={() => ask(q)}>Send</button></div>
              {wa && <a className="block text-center text-sm py-2 rounded-xl bg-[#25D366] text-black font-semibold" target="_blank" rel="noreferrer" href={`https://wa.me/${wa}?text=${encodeURIComponent(q || 'Hi, how is my child doing?')}`}>Continue on WhatsApp</a>}
            </div>
          )}
        </div>
      )}
      <button aria-label="Parent questions" onClick={() => setOpen((o) => !o)} className="w-14 h-14 rounded-full bg-[#25D366] text-black text-2xl shadow-lg hover:scale-105 transition">💬</button>
    </div>
  );
};
export default ParentWhatsAppFab;
