import React, { useEffect, useRef, useState } from 'react';
import { getDeviceToken } from '../lib/parentSession';

/** "Link to parent" box - shown inside the student's Parent Connect modal. */
export const DeviceLinkSection: React.FC = () => {
  const [code, setCode] = useState(''); const [msg, setMsg] = useState(''); const [linked, setLinked] = useState(!!getDeviceToken());
  const link = async () => {
    const r = await fetch('/api/parent/pair/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
    const d = await r.json().catch(() => ({}));
    if (d.success) { localStorage.setItem('infinity_device_token', d.deviceToken); localStorage.setItem('infinity_student_id', d.studentId); setLinked(true); setMsg('Linked! Your parent can now see your progress. Reloading…'); setTimeout(() => location.reload(), 1200); }
    else setMsg(d.error || 'Could not link.');
  };
  return (
    <div className="mt-4 p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
      <b>🔗 Link to parent</b>
      {linked ? <p className="text-sm text-emerald-300">This device is linked to your parent. <button className="underline ml-2" onClick={() => { localStorage.removeItem('infinity_device_token'); setLinked(false); }}>Unlink</button></p> : (
        <div className="flex gap-2"><input className="p-2 rounded-lg bg-black/40 border border-purple-700 text-sm" placeholder="6-digit code from parent" value={code} onChange={(e) => setCode(e.target.value)} />
          <button className="px-3 py-2 rounded-lg bg-purple-600 text-sm font-semibold" onClick={link}>Link</button></div>)}
      {msg && <p className="text-xs text-purple-200">{msg}</p>}
    </div>
  );
};

const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

/** Student side of the live camera: consent prompt + permanent "parent is watching" banner. */
export const StudentCameraConsent: React.FC = () => {
  const [req, setReq] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const st = useRef<{ pc?: RTCPeerConnection; stream?: MediaStream; id?: string; iceFrom: number; busy: boolean }>({ iceFrom: 0, busy: false });
  const token = getDeviceToken();
  const q = `token=${encodeURIComponent(token)}`;
  const post = (u: string, b: any) => fetch(u + '?' + q, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...b, deviceToken: token }) });

  const end = async (notify = true) => {
    const s = st.current; s.pc?.close(); s.stream?.getTracks().forEach((t) => t.stop()); s.pc = undefined; s.stream = undefined; s.busy = false; s.iceFrom = 0;
    setLive(false); setReq(null); if (notify) post('/api/camera/student-stop', {});
  };

  useEffect(() => {
    if (!token) return;
    const t = setInterval(async () => {
      try {
        const r = await (await fetch(`/api/camera/student-poll?${q}&iceFrom=${st.current.iceFrom}`)).json();
        const s = st.current;
        if (r.pending && !s.busy) { s.id = r.requestId; setReq(r.requestId); }
        if (s.pc && r.answer && !s.pc.remoteDescription) await s.pc.setRemoteDescription({ type: 'answer', sdp: r.answer });
        if (s.pc && r.parentIce?.length) { for (const c of r.parentIce) { try { await s.pc.addIceCandidate(c); } catch {} } s.iceFrom = r.iceTotal; }
        if (r.status === 'ended' && s.busy) end(false);
      } catch {}
    }, 2500);
    return () => clearInterval(t);
  }, [token]);

  const respond = async (allow: boolean) => {
    const s = st.current; const id = s.id!; setReq(null);
    await post('/api/camera/respond', { requestId: id, allow });
    if (!allow) return;
    try {
      s.busy = true;
      s.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false });
      const pc = new RTCPeerConnection(ICE); s.pc = pc;
      s.stream.getTracks().forEach((tr) => pc.addTrack(tr, s.stream!));
      pc.onicecandidate = (e) => { if (e.candidate) post('/api/camera/student-ice', { requestId: id, candidate: e.candidate }); };
      pc.onconnectionstatechange = () => { if (['failed', 'closed', 'disconnected'].includes(pc.connectionState)) end(); };
      const offer = await pc.createOffer(); await pc.setLocalDescription(offer);
      await post('/api/camera/offer', { requestId: id, sdp: offer.sdp });
      setLive(true);
    } catch { end(); alert('Camera could not start. Please allow camera permission in your browser.'); }
  };

  if (!token) return null;
  return (
    <>
      {req && (
        <div className="fixed inset-0 z-[400] bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#0a1128] border border-purple-700 rounded-2xl p-5 max-w-sm text-center space-y-3 text-white">
            <div className="text-4xl">📹</div><b>Your parent wants to see your camera while you study.</b>
            <p className="text-sm text-purple-200">You choose. It is live only (not recorded), and you can stop any time.</p>
            <div className="flex gap-2 justify-center"><button className="px-4 py-2 rounded-xl bg-emerald-600 font-semibold" onClick={() => respond(true)}>Allow</button>
              <button className="px-4 py-2 rounded-xl bg-white/10" onClick={() => respond(false)}>Not now</button></div>
          </div></div>)}
      {live && <div className="fixed top-0 inset-x-0 z-[401] bg-red-600 text-white text-sm text-center py-1.5 flex justify-center gap-3 items-center">🔴 Your parent is watching your camera <button className="underline font-bold" onClick={() => end()}>Stop</button></div>}
    </>
  );
};
