import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Keyboard, Send, Settings2, History, Bookmark, Copy, Check, X, Radio, Sparkles, AlertCircle, PhoneOff } from 'lucide-react';
import { UserProfile } from '../types';
import { callGeminiApi } from '../lib/geminiApiHandler';
import { useGamification } from '../context/GamificationContext';
import { SmartFeatureGuide } from './SmartFeatureGuide';
import { showToast } from '../lib/emailUtils';
import { FlowOrb, LivePhase } from './live/FlowOrb';

export interface LiveVoiceMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface InfinityLiveViewProps {
  user: UserProfile;
  selectedGrade: string;
  selectedSubject: string;
  onSaveNote: (title: string, content: string, subject: string, grade: string) => void;
  onOpenClassHub?: () => void;
}

export type PersonaType = 'mentor' | 'quick_doubt' | 'quiz_coach' | 'friend';

const PERSONAS: Record<PersonaType, { name: string; icon: string; desc: string }> = {
  mentor: { name: 'Mentor', icon: '👨‍🏫', desc: 'Patient, step by step' },
  quick_doubt: { name: 'Quick doubt', icon: '⚡', desc: 'Short, direct answers' },
  quiz_coach: { name: 'Quiz coach', icon: '🎯', desc: 'Asks you questions' },
  friend: { name: 'Study buddy', icon: '🤝', desc: 'Friendly, memory tricks' },
};

/** Speech recognition / synthesis language codes + the name sent to the AI. */
const LANGUAGES: { id: string; label: string; code: string; name: string }[] = [
  { id: 'en', label: 'English', code: 'en-IN', name: 'English' },
  { id: 'hi', label: 'हिन्दी Hindi', code: 'hi-IN', name: 'Hindi' },
  { id: 'ml', label: 'മലയാളം Malayalam', code: 'ml-IN', name: 'Malayalam' },
  { id: 'ta', label: 'தமிழ் Tamil', code: 'ta-IN', name: 'Tamil' },
  { id: 'te', label: 'తెలుగు Telugu', code: 'te-IN', name: 'Telugu' },
  { id: 'kn', label: 'ಕನ್ನಡ Kannada', code: 'kn-IN', name: 'Kannada' },
  { id: 'bn', label: 'বাংলা Bengali', code: 'bn-IN', name: 'Bengali' },
  { id: 'mr', label: 'मराठी Marathi', code: 'mr-IN', name: 'Marathi' },
  { id: 'gu', label: 'ગુજરાતી Gujarati', code: 'gu-IN', name: 'Gujarati' },
];

const SUBJECTS = ['General', 'Science', 'Mathematics', 'Social Science', 'English', 'Computer Science', 'Physics', 'Chemistry', 'Biology'];
const GRADES = Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`);

const STARTERS = [
  "Explain Newton's three laws with cricket examples",
  'How does photosynthesis work?',
  'Quiz me on fractions',
  'Help me remember the periodic table',
];

const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const InfinityLiveView: React.FC<InfinityLiveViewProps> = ({ selectedGrade: initialGrade, selectedSubject: initialSubject, onSaveNote }) => {
  const { addXp } = useGamification();

  const [grade, setGrade] = useState(initialGrade || 'Class 10');
  const [subject, setSubject] = useState(initialSubject || 'Science');
  const [persona, setPersona] = useState<PersonaType>('mentor');
  const [langId, setLangId] = useState('en');
  const [rate, setRate] = useState(1);

  const [phase, setPhase] = useState<LivePhase>('idle');
  const [conversation, setConversation] = useState(false);
  const [muted, setMuted] = useState(false);
  const [level, setLevel] = useState(0);
  const [interim, setInterim] = useState('');
  const [aiText, setAiText] = useState('');
  const [history, setHistory] = useState<LiveVoiceMessage[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [sttSupported, setSttSupported] = useState(true);
  const [xpGiven, setXpGiven] = useState(false);

  // refs so long-lived callbacks always see the latest values
  const phaseRef = useRef<LivePhase>('idle');
  const conversationRef = useRef(false);
  const mutedRef = useRef(false);
  const rateRef = useRef(1);
  const langRef = useRef(LANGUAGES[0]);
  const historyRef = useRef<LiveVoiceMessage[]>([]);
  const recogRef = useRef<any>(null);
  const abortRef = useRef<AbortController | null>(null);
  const levelRef = useRef(0);
  const pendingSpeech = useRef(0);
  const streamDone = useRef(true);
  const noSpeechCount = useRef(0);
  const turnId = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);

  const lang = LANGUAGES.find((l) => l.id === langId) || LANGUAGES[0];
  useEffect(() => { langRef.current = lang; }, [lang]);
  useEffect(() => { mutedRef.current = muted; }, [muted]);
  useEffect(() => { rateRef.current = rate; }, [rate]);
  useEffect(() => { historyRef.current = history; }, [history]);
  const setPhaseBoth = (p: LivePhase) => { phaseRef.current = p; setPhase(p); };
  const setConv = (v: boolean) => { conversationRef.current = v; setConversation(v); };

  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) setSttSupported(false);
    window.speechSynthesis?.getVoices();
    return () => {
      try { window.speechSynthesis?.cancel(); } catch {}
      try { recogRef.current?.abort(); } catch {}
      abortRef.current?.abort();
    };
  }, []);

  // gentle level decay for the orb while listening
  useEffect(() => {
    if (phase !== 'listening') { setLevel(0); return; }
    const id = setInterval(() => {
      levelRef.current *= 0.82;
      setLevel(levelRef.current);
    }, 70);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => { if (showHistory) endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [history, showHistory]);

  /* ───────── speaking ───────── */
  const pickVoice = (code: string) => {
    const voices = window.speechSynthesis?.getVoices() || [];
    const prefix = code.split('-')[0];
    return (
      voices.find((v) => v.lang === code && /google|natural|neural|online/i.test(v.name)) ||
      voices.find((v) => v.lang === code) ||
      voices.find((v) => v.lang.startsWith(prefix) && /google|natural|neural|online/i.test(v.name)) ||
      voices.find((v) => v.lang.startsWith(prefix)) ||
      null
    );
  };

  const stopTalking = () => {
    try { window.speechSynthesis?.cancel(); } catch {}
    pendingSpeech.current = 0;
  };

  // Ask the browser for the microphone once, so we can tell "blocked" from "not found" from "fine".
  const micOk = useRef(false);
  const ensureMic = async (): Promise<boolean> => {
    if (micOk.current) return true;
    const md = navigator.mediaDevices;
    if (!md?.getUserMedia) { micOk.current = true; return true; } // let SpeechRecognition try on its own
    try {
      const stream = await md.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      micOk.current = true;
      return true;
    } catch (err: any) {
      const n = err?.name || '';
      if (n === 'NotAllowedError' || n === 'SecurityError') setError('The browser has not given Infinity access to your microphone. Click the lock icon in the address bar, set Microphone to Allow, then tap the orb again.');
      else if (n === 'NotFoundError' || n === 'OverconstrainedError') setError('No microphone was found. Plug one in (or check your system sound settings), then tap the orb again.');
      else if (n === 'NotReadableError' || n === 'AbortError') setError('Your microphone is being used by another app. Close it and tap the orb again.');
      else setError('Could not start the microphone. You can type your question instead.');
      return false;
    }
  };

  const startListening = useCallback(async () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setSttSupported(false); setConv(false); setPhaseBoth('idle'); return; }
    if (!(await ensureMic())) { setConv(false); setPhaseBoth('idle'); return; }
    if (phaseRef.current === 'thinking' || phaseRef.current === 'speaking') { if (!conversationRef.current) return; }
    try { recogRef.current?.abort(); } catch {}
    const rec = new SR();
    rec.lang = langRef.current.code;
    rec.continuous = false;
    rec.interimResults = true;
    let gotResult = false;
    rec.onstart = () => { setError(null); setInterim(''); setPhaseBoth('listening'); };
    rec.onspeechstart = () => { levelRef.current = 0.8; };
    rec.onresult = (e: any) => {
      let text = '';
      for (let i = e.resultIndex; i < e.results.length; i++) text += e.results[i][0].transcript;
      gotResult = true;
      levelRef.current = Math.min(1, 0.5 + Math.random() * 0.5);
      setInterim(text);
      if (e.results[e.results.length - 1].isFinal && text.trim()) {
        noSpeechCount.current = 0;
        processQuery(text.trim());
      }
    };
    rec.onerror = (e: any) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        micOk.current = false;
        setError('Speech recognition was blocked by the browser. Allow the microphone for this site (lock icon in the address bar) and tap the orb again, or type your question.');
        setConv(false);
        setPhaseBoth('idle');
      } else if (e.error === 'audio-capture') {
        micOk.current = false;
        setError('No microphone was found. Check that it is plugged in and selected in your system sound settings.');
        setConv(false);
        setPhaseBoth('idle');
      } else if (e.error === 'network') {
        setError('Voice recognition needs the internet (Chrome sends audio to Google). Check your connection and try again.');
        setConv(false);
        setPhaseBoth('idle');
      } else if (e.error === 'language-not-supported') {
        setError(`Your browser can't listen in ${langRef.current.name}. Try Chrome, or pick English.`);
        setConv(false);
        setPhaseBoth('idle');
      }
    };
    rec.onend = () => {
      if (phaseRef.current !== 'listening') return; // a question was sent, or we stopped on purpose
      if (!gotResult && conversationRef.current) {
        noSpeechCount.current += 1;
        if (noSpeechCount.current >= 3) {
          setConv(false);
          setPhaseBoth('idle');
          setInterim('');
          showToast('Paused: tap the orb when you want to talk again.', 'info');
          return;
        }
        setTimeout(() => conversationRef.current && phaseRef.current === 'listening' && startListening(), 250);
        return;
      }
      if (!gotResult) setPhaseBoth('idle');
    };
    recogRef.current = rec;
    try { rec.start(); } catch { setPhaseBoth('idle'); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const afterTurn = useCallback(() => {
    if (conversationRef.current) {
      noSpeechCount.current = 0;
      startListening();
    } else {
      setPhaseBoth('idle');
    }
  }, [startListening]);

  const speakSentence = (raw: string, myTurn: number) => {
    const text = raw
      .replace(/[*_#`~[\]]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .trim();
    if (!text || mutedRef.current || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = langRef.current.code;
    u.rate = rateRef.current;
    const v = pickVoice(langRef.current.code);
    if (v) u.voice = v;
    pendingSpeech.current += 1;
    u.onstart = () => { if (turnId.current === myTurn) setPhaseBoth('speaking'); };
    const done = () => {
      if (turnId.current !== myTurn) return;
      pendingSpeech.current = Math.max(0, pendingSpeech.current - 1);
      if (pendingSpeech.current === 0 && streamDone.current) afterTurn();
    };
    u.onend = done;
    u.onerror = done;
    window.speechSynthesis.speak(u);
  };

  /* ───────── asking ───────── */
  const processQuery = useCallback(async (q: string) => {
    const text = q.trim();
    if (!text) return;
    try { recogRef.current?.abort(); } catch {}
    stopTalking();
    abortRef.current?.abort();
    const ctl = new AbortController();
    abortRef.current = ctl;
    const myTurn = ++turnId.current;

    setError(null);
    setInterim(text);
    setAiText('');
    setPhaseBoth('thinking');
    streamDone.current = false;
    const userMsg: LiveVoiceMessage = { id: `u-${Date.now()}`, sender: 'user', text, timestamp: now() };
    const prior = historyRef.current.slice(-8).map((h) => ({ sender: h.sender, text: h.text }));
    setHistory((p) => [...p, userMsg]);

    let full = '';
    let buffer = '';
    const flushSentences = (final: boolean) => {
      const re = /^([\s\S]*?[.!?।]+["')\]]?)(\s+|$)/;
      let m = buffer.match(re);
      while (m && (final || m[2].length > 0)) {
        speakSentence(m[1], myTurn);
        buffer = buffer.slice(m[0].length);
        m = buffer.match(re);
      }
      if (final && buffer.trim()) {
        speakSentence(buffer, myTurn);
        buffer = '';
      }
    };
    const onText = (t: string) => {
      if (turnId.current !== myTurn) return;
      full += t;
      buffer += t;
      setAiText(full);
      flushSentences(false);
    };

    try {
      let streamed = false;
      try {
        const res = await fetch('/api/live-voice/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, history: prior, grade, subject, persona, language: langRef.current.name }),
          signal: ctl.signal,
        });
        if (res.ok && res.body) {
          const reader = res.body.getReader();
          const dec = new TextDecoder();
          let acc = '';
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            acc += dec.decode(value, { stream: true });
            const parts = acc.split('\n\n');
            acc = parts.pop() || '';
            for (const part of parts) {
              const line = part.trim();
              if (!line.startsWith('data:')) continue;
              try {
                const j = JSON.parse(line.slice(5).trim());
                if (j.t) { streamed = true; onText(j.t); }
              } catch {}
            }
          }
        }
      } catch (e: any) {
        if (e?.name === 'AbortError') return;
      }
      if (!streamed) {
        const r: any = await callGeminiApi('/api/live-voice/converse', {
          message: text, history: prior.map((h) => ({ role: h.sender === 'user' ? 'user' : 'model', text: h.text })), grade, subject, persona,
        });
        onText(r?.reply || "I'm here! What would you like to learn?");
      }
      if (turnId.current !== myTurn) return;
      flushSentences(true);
      streamDone.current = true;
      setHistory((p) => [...p, { id: `a-${Date.now()}`, sender: 'ai', text: full, timestamp: now() }]);

      const turns = historyRef.current.filter((h) => h.sender === 'user').length + 1;
      if (turns >= 5 && !xpGiven) {
        setXpGiven(true);
        addXp(10, 'live_voice_session:🎙️ Continuous Voice AI Study Dialogue (+10 XP)');
      }
      // nothing queued (muted, or voice unavailable): move on immediately
      if (pendingSpeech.current === 0) afterTurn();
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      setError("I couldn't reach the tutor. Check your internet and try again.");
      streamDone.current = true;
      setConv(false);
      setPhaseBoth('idle');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grade, subject, persona, xpGiven, afterTurn]);

  /* ───────── controls ───────── */
  const interrupt = () => {
    turnId.current++;
    abortRef.current?.abort();
    stopTalking();
    streamDone.current = true;
  };

  const onOrbTap = () => {
    if (phase === 'speaking' || phase === 'thinking') {
      interrupt();
      if (conversationRef.current) startListening(); else setPhaseBoth('idle');
      return;
    }
    if (phase === 'listening') {
      try { recogRef.current?.abort(); } catch {}
      setConv(false);
      setPhaseBoth('idle');
      setInterim('');
      return;
    }
    noSpeechCount.current = 0;
    setConv(true);
    startListening();
  };

  const endConversation = () => {
    interrupt();
    try { recogRef.current?.abort(); } catch {}
    setConv(false);
    setPhaseBoth('idle');
    setInterim('');
    setAiText('');
  };

  const submitTyped = (e: React.FormEvent) => {
    e.preventDefault();
    const v = typed.trim();
    if (!v) return;
    setTyped('');
    interrupt();
    processQuery(v);
  };

  const saveSession = () => {
    if (!history.length) return;
    const body = history.map((h) => `**${h.sender === 'user' ? 'Me' : 'Infinity Live'}:** ${h.text}`).join('\n\n');
    onSaveNote(`🎙️ Voice session: ${subject} (${grade})`, body, subject, grade);
    showToast('Saved to your notes', 'success');
  };

  const status =
    phase === 'listening' ? 'Listening…' : phase === 'thinking' ? 'Thinking…' : phase === 'speaking' ? 'Speaking' : conversation ? 'Ready' : 'Tap the orb to start talking';

  const caption =
    phase === 'listening' || (phase === 'thinking' && !aiText)
      ? interim
      : aiText.split(/(?<=[.!?।])\s+/).slice(-2).join(' ');

  const lastSaved = history.length > 0;

  return (
    <div className="max-w-5xl mx-auto w-full animate-in fade-in duration-300">
      <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#060813] min-h-[640px] flex flex-col">
        {/* ambient background that follows the state */}
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${phase === 'idle' ? 'opacity-40' : 'opacity-100'}`}
          style={{ background: 'radial-gradient(60% 50% at 50% 42%, rgba(91,140,255,0.22), transparent 70%), radial-gradient(40% 35% at 80% 80%, rgba(155,123,255,0.16), transparent 70%), radial-gradient(40% 35% at 15% 85%, rgba(45,212,191,0.10), transparent 70%)' }}
        />

        {/* top bar */}
        <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#5b8cff] to-[#9b7bff] flex items-center justify-center shadow-lg shadow-[#5b8cff]/30"><Radio size={18} className="text-white" /></span>
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight text-white leading-tight">Infinity Live</h2>
              <p className="text-[11.5px] text-slate-400 leading-tight">{PERSONAS[persona].icon} {PERSONAS[persona].name} · {grade} · {lang.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <SmartFeatureGuide
              title="How Infinity Live works"
              description="Talk to your tutor like a phone call. It listens, answers out loud, then listens again by itself."
              steps={[
                { stepNumber: 1, title: 'Tap the orb', text: 'The orb glows and starts listening. Just speak your doubt.' },
                { stepNumber: 2, title: 'Hear the answer', text: 'The tutor starts speaking while it is still thinking, so there is almost no waiting.' },
                { stepNumber: 3, title: 'Keep talking', text: 'It listens again after each answer. Tap the orb any time to interrupt, or press the red button to end.' },
              ]}
              proTips={['Pick Hindi, Malayalam, Tamil and more in Settings.', 'Chrome gives the best voice recognition.', 'You earn +10 XP after 5 questions in one session.']}
              xpDetails="+10 XP per 5-question session"
              icon={Sparkles}
              buttonLabel="Guide"
            />
            <button onClick={() => { setShowHistory((s) => !s); setShowSettings(false); }} className={`w-9 h-9 rounded-full flex items-center justify-center border transition cursor-pointer ${showHistory ? 'bg-white text-[#05060b] border-white' : 'bg-white/[0.06] border-white/10 text-slate-300 hover:text-white hover:bg-white/10'}`} aria-label="Conversation history" title="History"><History size={16} /></button>
            <button onClick={() => { setShowSettings((s) => !s); setShowHistory(false); }} className={`w-9 h-9 rounded-full flex items-center justify-center border transition cursor-pointer ${showSettings ? 'bg-white text-[#05060b] border-white' : 'bg-white/[0.06] border-white/10 text-slate-300 hover:text-white hover:bg-white/10'}`} aria-label="Settings" title="Settings"><Settings2 size={16} /></button>
          </div>
        </div>

        {/* stage */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 text-center">
          <button
            onClick={onOrbTap}
            className="relative w-[260px] h-[260px] sm:w-[340px] sm:h-[340px] rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8fb0ff]/70 transition-transform active:scale-[0.97]"
            aria-label={phase === 'idle' ? 'Start talking' : 'Interrupt or stop'}
          >
            <FlowOrb phase={phase} level={level} />
          </button>

          <p className="mt-1 text-[13px] font-medium tracking-wide text-slate-400 transition-all" aria-live="polite">{status}</p>

          <div className="mt-5 min-h-[88px] max-w-2xl w-full">
            {caption ? (
              <p key={caption.slice(0, 24)} className="text-xl sm:text-[1.7rem] leading-snug font-medium tracking-tight text-white/95 animate-in fade-in duration-500">
                {caption}
              </p>
            ) : phase === 'idle' && !history.length ? (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {STARTERS.map((s) => (
                  <button key={s} onClick={() => { setConv(true); processQuery(s); }} className="text-[12.5px] px-3.5 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-300 hover:text-white transition cursor-pointer">
                    {s}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {error && (
            <div className="mt-3 inline-flex items-start gap-2 text-left text-[12.5px] text-amber-200 bg-amber-500/10 border border-amber-400/25 rounded-2xl px-3.5 py-2.5 max-w-md">
              <AlertCircle size={15} className="mt-0.5 shrink-0" /> {error}
            </div>
          )}
          {!sttSupported && !error && (
            <p className="mt-3 text-[12px] text-slate-500 max-w-md">This browser can't listen to your voice. You can still type below, and the tutor will answer out loud. Chrome or Edge work best for voice.</p>
          )}
        </div>

        {/* dock */}
        <div className="relative z-10 px-4 sm:px-6 pb-6 pt-2">
          {showTyping && (
            <form onSubmit={submitTyped} className="max-w-xl mx-auto mb-4 flex items-center gap-2 p-1.5 pl-4 rounded-full bg-white/[0.07] border border-white/15 focus-within:border-[#8fb0ff]/60 transition">
              <input autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Type your question…" className="flex-1 min-w-0 bg-transparent outline-none text-sm text-white placeholder-slate-500 py-2" aria-label="Type your question" />
              <button type="submit" disabled={!typed.trim()} className="w-10 h-10 rounded-full bg-[#5b8cff] disabled:bg-white/10 disabled:text-slate-500 text-white flex items-center justify-center cursor-pointer disabled:cursor-not-allowed" aria-label="Send"><Send size={16} /></button>
            </form>
          )}
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <DockButton label={muted ? 'Unmute voice' : 'Mute voice'} active={muted} onClick={() => { if (!muted) stopTalking(); setMuted(!muted); }}>{muted ? <VolumeX size={19} /> : <Volume2 size={19} />}</DockButton>
            <DockButton label="Type instead" active={showTyping} onClick={() => setShowTyping((s) => !s)}><Keyboard size={19} /></DockButton>

            <button
              onClick={onOrbTap}
              className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-xl transition active:scale-95 cursor-pointer ${phase === 'listening' ? 'bg-[#5b8cff] shadow-[#5b8cff]/50' : 'bg-white/[0.12] hover:bg-white/[0.18] border border-white/20'}`}
              aria-label={phase === 'listening' ? 'Stop listening' : 'Start talking'}
            >
              {phase === 'listening' ? <MicOff size={24} /> : <Mic size={24} />}
            </button>

            <DockButton label="Save to notes" disabled={!lastSaved} onClick={saveSession}><Bookmark size={19} /></DockButton>
            <DockButton label="End conversation" danger disabled={!conversation && phase === 'idle'} onClick={endConversation}><PhoneOff size={19} /></DockButton>
          </div>
        </div>

        {/* settings drawer */}
        {showSettings && (
          <aside className="absolute z-20 right-3 top-[68px] w-[min(92vw,340px)] rounded-3xl bg-[#0d1120]/95 backdrop-blur-xl border border-white/12 p-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-4"><h3 className="text-sm font-semibold text-white">Settings</h3><button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-white cursor-pointer" aria-label="Close settings"><X size={16} /></button></div>
            <div className="space-y-4 text-[12.5px]">
              <Field label="Language">
                <select value={langId} onChange={(e) => setLangId(e.target.value)} className="live-select">{LANGUAGES.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}</select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Class"><select value={grade} onChange={(e) => setGrade(e.target.value)} className="live-select">{GRADES.map((g) => <option key={g}>{g}</option>)}</select></Field>
                <Field label="Subject"><select value={subject} onChange={(e) => setSubject(e.target.value)} className="live-select">{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select></Field>
              </div>
              <Field label="Style">
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(PERSONAS) as PersonaType[]).map((k) => (
                    <button key={k} onClick={() => setPersona(k)} className={`text-left rounded-xl px-3 py-2 border transition cursor-pointer ${persona === k ? 'bg-[#5b8cff]/20 border-[#5b8cff]/60 text-white' : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08]'}`}>
                      <span className="block font-medium">{PERSONAS[k].icon} {PERSONAS[k].name}</span>
                      <span className="block text-[11px] text-slate-500">{PERSONAS[k].desc}</span>
                    </button>
                  ))}
                </div>
              </Field>
              <Field label={`Speaking speed: ${rate.toFixed(1)}x`}>
                <input type="range" min={0.8} max={1.4} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-[#5b8cff]" />
              </Field>
            </div>
          </aside>
        )}

        {/* history drawer */}
        {showHistory && (
          <aside className="absolute z-20 right-3 top-[68px] bottom-3 w-[min(92vw,380px)] rounded-3xl bg-[#0d1120]/95 backdrop-blur-xl border border-white/12 flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between p-5 pb-3"><h3 className="text-sm font-semibold text-white">Conversation</h3><button onClick={() => setShowHistory(false)} className="text-slate-400 hover:text-white cursor-pointer" aria-label="Close history"><X size={16} /></button></div>
            <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-3">
              {history.length === 0 && <p className="text-[13px] text-slate-500">Your conversation will appear here.</p>}
              {history.map((m) => (
                <div key={m.id} className={`group rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${m.sender === 'user' ? 'bg-[#5b8cff]/20 text-white ml-6' : 'bg-white/[0.06] text-slate-200 mr-6'}`}>
                  {m.text}
                  <div className="flex items-center justify-between mt-1 text-[10.5px] text-slate-500">
                    <span>{m.timestamp}</span>
                    <button onClick={() => { navigator.clipboard?.writeText(m.text); setCopied(m.id); setTimeout(() => setCopied(null), 1500); }} className="opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer" aria-label="Copy">{copied === m.id ? <Check size={12} /> : <Copy size={12} />}</button>
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

const DockButton: React.FC<{ label: string; onClick: () => void; children: React.ReactNode; active?: boolean; danger?: boolean; disabled?: boolean }> = ({ label, onClick, children, active, danger, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    title={label}
    aria-label={label}
    className={`w-12 h-12 rounded-full flex items-center justify-center border transition active:scale-95 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
      danger ? 'bg-rose-500/15 border-rose-400/30 text-rose-300 hover:bg-rose-500/25' : active ? 'bg-white text-[#05060b] border-white' : 'bg-white/[0.06] border-white/10 text-slate-300 hover:text-white hover:bg-white/[0.12]'
    }`}
  >
    {children}
  </button>
);

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block">
    <span className="block mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</span>
    {children}
  </label>
);

export default InfinityLiveView;
