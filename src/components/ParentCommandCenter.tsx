import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getParentSession, setParentSession, parentFetch } from '../lib/parentSession';

type Rep = any;
interface Student {
  studentId: string; studentName: string; grade: string; online: boolean;
  lock: { isLocked?: boolean; endsAt?: number | null };
  reports: { hasData: boolean; lastSyncedAt: number | null; daily: Rep; weekly: Rep };
}

const card = 'bg-[#0a1128]/90 border border-purple-800/40 rounded-2xl p-4';
const btn = 'px-3 py-2 rounded-xl text-sm font-semibold transition disabled:opacity-50';

/* ------------------------------ live camera (parent side) ------------------------------ */
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, ...(import.meta as any).env?.VITE_TURN_URL ? [{ urls: (import.meta as any).env.VITE_TURN_URL, username: (import.meta as any).env.VITE_TURN_USER, credential: (import.meta as any).env.VITE_TURN_PASS }] : []] };

const ParentLiveCamera: React.FC<{ studentId: string; name: string; onClose: () => void }> = ({ studentId, name, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState('Asking ' + name + ' for permission…');
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => {
    let alive = true; let pc: RTCPeerConnection | null = null; let timer: any; let requestId = ''; let iceFrom = 0; let gotOffer = false;
    const stop = async () => {
      alive = false; clearInterval(timer); pc?.close();
      try { await parentFetch('/api/camera/stop', { method: 'POST', body: JSON.stringify({ studentId }) }); } catch {}
    };
    stopRef.current = stop;
    (async () => {
      const r = await parentFetch('/api/camera/request', { method: 'POST', body: JSON.stringify({ studentId }) });
      const d = await r.json(); if (!d.success) { setStatus('Could not start request.'); return; }
      requestId = d.requestId;
      const started = Date.now();
      timer = setInterval(async () => {
        if (!alive) return;
        if (Date.now() - started > 90_000 && !gotOffer) { setStatus('No response from the student.'); stop(); return; }
        const p = await (await parentFetch(`/api/camera/parent-poll?studentId=${studentId}&requestId=${requestId}&iceFrom=${iceFrom}`)).json();
        if (p.status === 'denied') { setStatus(name + ' declined the request.'); stop(); return; }
        if (p.status === 'ended') { setStatus('Camera session ended.'); clearInterval(timer); return; }
        if (p.offer && !gotOffer) {
          gotOffer = true; setStatus('Connecting…');
          pc = new RTCPeerConnection(ICE);
          pc.ontrack = (e) => { if (videoRef.current) { videoRef.current.srcObject = e.streams[0]; setStatus('Live'); } };
          pc.onicecandidate = (e) => { if (e.candidate) parentFetch('/api/camera/parent-ice', { method: 'POST', body: JSON.stringify({ studentId, requestId, candidate: e.candidate }) }); };
          await pc.setRemoteDescription({ type: 'offer', sdp: p.offer });
          const ans = await pc.createAnswer(); await pc.setLocalDescription(ans);
          await parentFetch('/api/camera/answer', { method: 'POST', body: JSON.stringify({ studentId, requestId, sdp: ans.sdp }) });
        }
        if (pc && p.studentIce?.length) { for (const c of p.studentIce) { try { await pc.addIceCandidate(c); } catch {} } iceFrom = p.iceTotal; }
      }, 1500);
    })();
    return () => { stopRef.current(); };
  }, [studentId, name]);

  return (
    <div className="fixed inset-0 z-[300] bg-black/80 flex items-center justify-center p-4">
      <div className={card + ' w-full max-w-2xl'}>
        <div className="flex justify-between items-center mb-2"><b>📹 {name} – {status}</b>
          <button className={btn + ' bg-red-600'} onClick={() => { stopRef.current(); onClose(); }}>Stop & close</button></div>
        <video ref={videoRef} autoPlay playsInline muted className="w-full rounded-xl bg-black aspect-video" />
        <p className="text-xs text-purple-300/70 mt-2">Live and private. {name} approved this and can stop it any time. Nothing is recorded.</p>
      </div>
    </div>
  );
};

/* ------------------------------ main ------------------------------ */
export const ParentCommandCenter: React.FC = () => {
  const [session, setSession] = useState(getParentSession());
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [cam, setCam] = useState<Student | null>(null);
  const [pair, setPair] = useState<{ code: string } | null>(null);

  // login form
  const [email, setEmail] = useState(''); const [pin, setPin] = useState(''); const [otp, setOtp] = useState('');
  const [needOtp, setNeedOtp] = useState(false); const [proof, setProof] = useState(''); const [busy, setBusy] = useState(false);
  const [phone, setPhone] = useState('');

  const load = useCallback(async () => {
    if (!getParentSession()) return;
    const r = await parentFetch('/api/parent/overview'); if (!r.ok) return;
    const d = await r.json(); setData(d); setPhone((p) => p || d.parentPhone || '');
  }, []);

  useEffect(() => {
    const h = () => setSession(getParentSession());
    window.addEventListener('infinity:parent-session-changed', h);
    return () => window.removeEventListener('infinity:parent-session-changed', h);
  }, []);
  useEffect(() => { if (session) { load(); const t = setInterval(load, 15000); return () => clearInterval(t); } }, [session, load]);

  const login = async (withProof?: string) => {
    setBusy(true); setErr('');
    const r = await fetch('/api/parent/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ parentEmail: email, pin, proof: withProof || proof }) });
    const d = await r.json().catch(() => ({})); setBusy(false);
    if (d.success) { setParentSession({ parentToken: d.parentToken, familyId: d.familyId, parentEmail: d.parentEmail }); setSession(getParentSession()); setNeedOtp(false); return; }
    if (d.code === 'VERIFY_EMAIL') {
      const o = await fetch('/api/auth/send-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, role: 'parent' }) });
      const od = await o.json().catch(() => ({}));
      if (od.success) { setNeedOtp(true); setMsg(od.devMode ? `Demo mode code: ${od.otp}` : `New account: we emailed a code to ${email}.`); } else setErr(od.error || 'Could not send code.');
      return;
    }
    setErr(d.error || 'Login failed.');
  };
  const verify = async () => {
    setBusy(true);
    const r = await fetch('/api/auth/verify-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, otp }) });
    const d = await r.json().catch(() => ({})); setBusy(false);
    if (d.success) { setProof(d.proof); login(d.proof); } else setErr(d.error || 'Wrong code.');
  };

  const post = async (url: string, body: any, ok?: string) => {
    setErr(''); const r = await parentFetch(url, { method: 'POST', body: JSON.stringify(body) }); const d = await r.json().catch(() => ({}));
    if (!d.success) setErr(d.error || 'Something went wrong.'); else if (ok) setMsg(ok);
    load(); return d;
  };

  if (!session) {
    return (
      <div className={card + ' max-w-md mx-auto space-y-3'}>
        <h2 className="text-xl font-bold text-white">👨‍👩‍👧 Parent login</h2>
        <p className="text-xs text-purple-300/80">First time? Enter your email and choose a PIN (4+ digits). We email a code to confirm it is you.</p>
        <input className="w-full p-2 rounded-lg bg-black/40 border border-purple-700" placeholder="Parent email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full p-2 rounded-lg bg-black/40 border border-purple-700" placeholder="Parent PIN" type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} />
        {needOtp && <input className="w-full p-2 rounded-lg bg-black/40 border border-purple-700" placeholder="6-digit email code" value={otp} onChange={(e) => setOtp(e.target.value)} />}
        {err && <p className="text-red-400 text-sm">{err}</p>}{msg && <p className="text-emerald-300 text-sm">{msg}</p>}
        <button disabled={busy} className={btn + ' w-full bg-purple-600 text-white'} onClick={needOtp ? verify : () => login()}>{needOtp ? 'Verify & continue' : 'Log in / Create account'}</button>
      </div>
    );
  }

  const students: Student[] = data?.students || [];
  const mm = (n: number) => `${n} min`;

  return (
    <div className="space-y-4">
      {cam && <ParentLiveCamera studentId={cam.studentId} name={cam.studentName} onClose={() => setCam(null)} />}
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="text-xl font-bold text-white">Parent Command Center <span className="text-xs text-purple-300">({session.parentEmail})</span></h2>
        <div className="flex gap-2">
          <button className={btn + ' bg-purple-600'} onClick={async () => { const d = await post('/api/parent/pair/start', { studentName: 'My child', grade: 'Class 10' }); if (d.success) setPair({ code: d.code }); }}>+ Link a child's device</button>
          <button className={btn + ' bg-white/10'} onClick={() => { setParentSession(null); setSession(null); setData(null); }}>Log out</button>
        </div>
      </div>
      {pair && <div className={card}>Enter this code on your child's device (Parent Connect → "Link to parent"): <b className="text-3xl tracking-widest text-white ml-2">{pair.code}</b> <span className="text-xs">(valid a few minutes)</span></div>}
      {err && <p className="text-red-400 text-sm">{err}</p>}{msg && <p className="text-emerald-300 text-sm">{msg}</p>}

      {students.length === 0 && <div className={card}>No child linked yet. Tap "Link a child's device" and enter the code on their device.</div>}

      {students.map((s) => {
        const w = s.reports.weekly, d = s.reports.daily;
        return (
          <div key={s.studentId} className={card + ' space-y-3'}>
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div><b className="text-white text-lg">{s.studentName}</b> <span className="text-xs text-purple-300">{s.grade}</span>
                <span className={'ml-2 text-xs ' + (s.online ? 'text-emerald-400' : 'text-gray-400')}>● {s.online ? 'online now' : 'offline'}</span></div>
              <div className="flex flex-wrap gap-2">
                {s.lock?.isLocked
                  ? <button className={btn + ' bg-emerald-600'} onClick={() => post('/api/parent/unlock', { studentId: s.studentId }, 'Unlocked.')}>🔓 Unlock</button>
                  : [30, 60, 120].map((m) => <button key={m} className={btn + ' bg-red-600/80'} onClick={() => post('/api/parent/lock', { studentId: s.studentId, durationMinutes: m, reason: 'Study focus time' }, `Locked for ${m} min.`)}>🔒 {m}m</button>)}
                <button disabled={!s.online} className={btn + ' bg-cyan-600'} title={s.online ? '' : 'Child must be online'} onClick={() => setCam(s)}>📹 Live camera</button>
                <button className={btn + ' bg-white/10'} onClick={() => post('/api/parent/report/send-now', { studentId: s.studentId }, 'Report emailed to you.')}>✉️ Email me report</button>
              </div>
            </div>
            {!s.reports.hasData ? <p className="text-sm text-purple-300">No study data yet. It appears once your child uses the app on the linked device.</p> : (
              <>
                <p className="text-white font-semibold">{w.headline}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  {[['Today', mm(d.totalMinutes)], ['This week', mm(w.totalMinutes)], ['Quiz accuracy', w.avgScore === null ? '–' : w.avgScore + '%'], ['vs last week', w.scoreChange === null ? '–' : (w.scoreChange > 0 ? '▲ +' : w.scoreChange < 0 ? '▼ ' : '') + w.scoreChange]].map(([k, v]) => (
                    <div key={k} className="bg-black/30 rounded-xl p-2"><div className="text-lg font-bold text-white">{v}</div><div className="text-[11px] text-purple-300">{k}</div></div>))}
                </div>
                {w.subjects.length > 0 && <table className="w-full text-sm"><tbody>{w.subjects.map((x: any) => (
                  <tr key={x.subject} className="border-t border-purple-800/30"><td className="py-1">{x.subject}</td><td className="text-right">{mm(x.minutes)}</td><td className="text-right">{x.avgScore === null ? '–' : x.avgScore + '%'}</td><td className="text-right">{x.change === null ? '' : (x.change >= 0 ? '▲' : '▼') + Math.abs(x.change)}</td></tr>))}</tbody></table>}
                {w.improved.length > 0 && <p className="text-sm text-emerald-300">📈 Improved: {w.improved.map((t: any) => `${t.topic} ${t.firstScore}→${t.latestScore}%`).join(', ')}</p>}
                {w.weakTopics.length > 0 && <p className="text-sm text-amber-300">⚠️ Needs work: {w.weakTopics.map((t: any) => `${t.topic} ${t.score}%`).join(', ')}</p>}
                <ul className="text-sm list-disc pl-5 text-purple-200">{w.recommendations.map((r: string) => <li key={r}>{r}</li>)}</ul>
              </>
            )}
          </div>
        );
      })}

      <div className={card + ' space-y-2'}>
        <b className="text-white">Notifications</b>
        <div className="flex flex-wrap gap-2 items-center">
          <input className="p-2 rounded-lg bg-black/40 border border-purple-700 text-sm" placeholder="WhatsApp no. with country code e.g. 919876543210" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ minWidth: 260 }} />
          <button className={btn + ' bg-purple-600'} onClick={() => post('/api/parent/settings', { parentPhone: phone }, 'WhatsApp number saved.')}>Save</button>
          <label className="text-sm flex gap-2 items-center"><input type="checkbox" checked={data?.weeklyReportEnabled !== false} onChange={(e) => post('/api/parent/settings', { weeklyReportEnabled: e.target.checked }, 'Saved.')} /> Email weekly report (Sunday 6 pm)</label>
        </div>
        {data && !data.mail && <p className="text-xs text-amber-300">Server email is not configured yet – reports cannot be emailed until the site owner sets RESEND_API_KEY.</p>}
        {data && !data.whatsapp && <p className="text-xs text-amber-300">WhatsApp bot is not configured on the server; the in-app chat button still answers questions.</p>}
      </div>
    </div>
  );
};
export default ParentCommandCenter;
