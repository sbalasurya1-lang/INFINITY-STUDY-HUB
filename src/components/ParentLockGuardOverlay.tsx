import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert,
  Lock,
  Unlock,
  Clock,
  AlertTriangle,
  KeyRound,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Info,
  ExternalLink,
  X,
  Maximize2,
  Minimize2,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { showToast } from '../lib/emailUtils';

interface ParentLockGuardOverlayProps {
  studentName?: string;
  studentGrade?: string;
  activeTab?: string;
}

export const ParentLockGuardOverlay: React.FC<ParentLockGuardOverlayProps> = ({
  studentName = 'Student',
  studentGrade = 'Class 10',
  activeTab = ''
}) => {
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [lockUntil, setLockUntil] = useState<number | null>(null);
  const [lockReason, setLockReason] = useState<string>('Parent Study Focus Mode');
  const [timeLeftSec, setTimeLeftSec] = useState<number>(0);
  const [showPinModal, setShowPinModal] = useState<boolean>(false);
  const [pinAttempt, setPinAttempt] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [isVerifyingPin, setIsVerifyingPin] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [externalLinkWarning, setExternalLinkWarning] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [activePinCode, setActivePinCode] = useState<string>('');
  const sseRef = useRef<EventSource | null>(null);

  const getDeviceToken = () => {
    try { return localStorage.getItem('infinity_device_token') || ''; } catch { return ''; }
  };

  // The SERVER is the only source of truth for the lock. Nothing in localStorage can lock or unlock the student.
  const fetchLockStateFromServer = async () => {
    const deviceToken = getDeviceToken();
    if (!deviceToken) {
      applyLockData({ isLocked: false });
      return;
    }
    try {
      const res = await fetch(`/api/device/state?token=${encodeURIComponent(deviceToken)}`);
      const data = await res.json();
      if (data.success) applyLockData(data.lock || { isLocked: false });
    } catch {
      // offline: keep the last known state rather than silently unlocking
    }
  };

  const applyLockData = (lock: any) => {
    if (lock.isLocked) {
      setIsLocked(true);
      setLockReason(lock.reason || 'Parent Study Focus Mode');
      if (lock.endsAt && lock.endsAt > Date.now()) {
        setLockUntil(lock.endsAt);
        setTimeLeftSec(Math.max(0, Math.floor((lock.endsAt - Date.now()) / 1000)));
        try {
          localStorage.setItem('infinity_parent_lock_until', lock.endsAt.toString());
          localStorage.setItem('infinity_parent_lock_active', 'true');
        } catch {}
      } else {
        setLockUntil(null);
        setTimeLeftSec(0);
        try {
          localStorage.setItem('infinity_parent_lock_active', 'true');
        } catch {}
      }
    } else {
      if (isLocked) {
        // Was previously locked, celebrate release
        setIsCompleted(true);
        setIsLocked(false);
        setShowPinModal(false);
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.2 },
            colors: ['#6784e5', '#06b6d4', '#10b981', '#f59e0b']
          });
        } catch {}
        showToast('🎉 Parent Study Lock released! You can now freely exit or browse.', 'success');
        setTimeout(() => {
          setIsCompleted(false);
        }, 4000);
      } else {
        setIsLocked(false);
      }
      try {
        localStorage.setItem('infinity_parent_lock_active', 'false');
        localStorage.removeItem('infinity_parent_lock_until');
      } catch {}
    }
  };

  // 1. Initialize SSE, Polling, Storage, and BroadcastChannel listeners
  useEffect(() => {
    fetchLockStateFromServer();

    // A. SSE real-time push listener
    const deviceToken = getDeviceToken();
    const streamUrl = `/api/device/stream?token=${encodeURIComponent(deviceToken)}`;

    if (deviceToken && typeof EventSource !== 'undefined') {
      try {
        const sse = new EventSource(streamUrl);
        sseRef.current = sse;

        sse.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'init' || data.type === 'lock_change') {
              applyLockData(data.lock);
            }
          } catch {}
        };

        sse.onerror = () => {
          // SSE lost; polling fallback will handle it
        };
      } catch {}
    }

    // B. Fast polling fallback
    const pollInterval = setInterval(fetchLockStateFromServer, 5000);

    // C. Storage events (cross-tab sync)
    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === 'infinity_remote_screen_lock' ||
        e.key === 'infinity_parent_lock_active' ||
        e.key === 'infinity_parent_lock_until'
      ) {
        fetchLockStateFromServer();
      }
    };
    window.addEventListener('storage', handleStorage);

    // D. Custom lock events from within app
    const handleCustomLockEvent = (e: any) => {
      if (e.detail) {
        applyLockData(e.detail);
      } else {
        fetchLockStateFromServer();
      }
    };
    window.addEventListener('infinity:remote-screen-lock', handleCustomLockEvent);
    window.addEventListener('infinity:parent_lock_changed', fetchLockStateFromServer);

    // E. BroadcastChannel
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('infinity_device_sync');
      bc.onmessage = (event) => {
        if (event.data?.type === 'REMOTE_LOCK_UPDATE' && event.data.payload) {
          applyLockData(event.data.payload);
        }
      };
    } catch {}

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchLockStateFromServer();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('online', fetchLockStateFromServer);

    return () => {
      if (sseRef.current) sseRef.current.close();
      clearInterval(pollInterval);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('infinity:remote-screen-lock', handleCustomLockEvent);
      window.removeEventListener('infinity:parent_lock_changed', fetchLockStateFromServer);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('online', fetchLockStateFromServer);
      bc?.close();
    };
  }, []);

  // 2. Countdown timer when a duration is set
  useEffect(() => {
    if (!isLocked || !lockUntil) return;

    const timer = setInterval(() => {
      const now = Date.now();
      if (lockUntil > now) {
        setTimeLeftSec(Math.max(0, Math.floor((lockUntil - now) / 1000)));
      } else {
        // Timer expired on schedule
        setIsLocked(false);
        setIsCompleted(true);
        try {
          localStorage.setItem('infinity_parent_lock_active', 'false');
          localStorage.removeItem('infinity_parent_lock_until');
        } catch {}
        showToast('🎉 Study Lock duration completed! Great job focusing.', 'success');
        setTimeout(() => setIsCompleted(false), 3000);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isLocked, lockUntil]);

  // 3. KIOSK LOCK POSITIONING & EXIT PREVENTION
  // IMPORTANT: The student is NOT blocked from studying! All tabs, notes, labs, and tools work 100%.
  // BUT the window is locked into Infinity Study Hub so they cannot slip out to external distractions.
  useEffect(() => {
    if (isLocked) {
      document.body.classList.add('parent-kiosk-locked');
    } else {
      document.body.classList.remove('parent-kiosk-locked');
    }
    return () => {
      document.body.classList.remove('parent-kiosk-locked');
    };
  }, [isLocked]);

  useEffect(() => {
    if (!isLocked) return;

    // A. Intercept browser window/tab closing or navigating away
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'Parent Study Lock is active: Your device is locked to Infinity Study Hub. Please enter Parent PIN to exit.';
      return e.returnValue;
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    // B. History trap: prevent navigating back outside the website
    window.history.pushState(null, '', window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, '', window.location.href);
      setShowPinModal(true);
      showToast('🔒 Study Lock Active: Enter Parent PIN to exit the study app.', 'info');
    };
    window.addEventListener('popstate', handlePopState);

    // C. Intercept external link clicks to keep student inside the study hub
    const handleDocumentClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest('a');
      if (target && target.href) {
        try {
          const targetUrl = new URL(target.href);
          const currentOrigin = window.location.origin;

          // If link points to an external domain (e.g. newspaper, social media, outside site)
          if (targetUrl.origin !== currentOrigin && !target.href.startsWith('javascript:')) {
            e.preventDefault();
            e.stopPropagation();
            setExternalLinkWarning(target.href);
          }
        } catch {}
      }
    };
    document.addEventListener('click', handleDocumentClick, true);

    // D. Window Blur / Tab change reminder
    const handleWindowBlur = () => {
      // If student clicks outside the study window, remind them on return
    };
    const handleWindowFocus = () => {
      showToast('🔔 Parent Study Lock Active: Stay focused in Infinity Study Hub.', 'info');
    };
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    // E. Track fullscreen state
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleDocumentClick, true);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isLocked]);

  // Request browser fullscreen when student interacts
  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {}
  };

  // Verify Parent PIN and release lock - checked ONLY by the server against the parent's real PIN.
  const handleUnlockWithPin = async (e: React.FormEvent) => {
    e.preventDefault();
    const entered = pinAttempt.trim();
    if (!entered) return;

    setIsVerifyingPin(true);
    setPinError('');

    try {
      const res = await fetch('/api/parent/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: entered, deviceToken: getDeviceToken() }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setIsLocked(false);
        setShowPinModal(false);
        setPinAttempt('');
        setPinError('');
        setIsCompleted(true);
        if (document.fullscreenElement) {
          try { await document.exitFullscreen(); } catch {}
        }
        try {
          confetti({ particleCount: 100, spread: 80, origin: { y: 0.2 }, colors: ['#6784e5', '#ec4899', '#10b981', '#38bdf8'] });
        } catch {}
        showToast('🎉 Correct Parent PIN! Study Lock released.', 'success');
        setTimeout(() => setIsCompleted(false), 3500);
      } else {
        setPinError(data.error || 'Incorrect Parent PIN. Ask your parent to enter it.');
      }
    } catch {
      setPinError('Could not reach the server to verify the PIN. Check your connection.');
    } finally {
      setIsVerifyingPin(false);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // If not locked and not just completed, render nothing
  if (!isLocked && !isCompleted) return null;

  return (
    <>
      {/* 1. PERSISTENT TOP KIOSK STUDY LOCK BAR
          Pinned at top of window. Non-blocking: student can do 100% of study tasks in Infinity Study Hub.
          Exiting the study app or slipping out to external sites is locked in position. */}
      {isLocked && (
        <header
          id="parent-study-kiosk-bar"
          className="fixed top-0 left-0 right-0 z-[99999] w-full bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-950 border-b-2 border-purple-500/80 shadow-[0_4px_25px_rgba(103, 132, 229,0.35)] px-3 sm:px-6 py-2.5 flex items-center justify-between text-white backdrop-blur-2xl animate-in slide-in-from-top-2 duration-300"
        >
          {/* Left: Lock Status & Anti-distraction badge */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/25 border border-purple-400/60 text-purple-200 text-xs font-black tracking-wide uppercase shadow-sm">
              <Lock size={13} className="text-pink-400 animate-pulse" />
              <span>Parent Study Lock Active</span>
            </div>

            <div className="hidden lg:flex items-center gap-1.5 text-xs text-purple-200/90">
              <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
              <span>
                <strong>Anti-Distraction Kiosk:</strong> All study tools & tabs are 100% active. Exiting is locked until PIN is entered.
              </span>
            </div>
          </div>

          {/* Center / Directive info for tablets */}
          <div className="hidden md:flex lg:hidden items-center text-xs text-purple-300 font-medium truncate max-w-xs">
            <span className="truncate">Directive: {lockReason}</span>
          </div>

          {/* Right: Remaining time + Fullscreen toggle + Unlock PIN Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            {lockUntil && timeLeftSec > 0 ? (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 border border-purple-600/50 text-xs font-mono font-bold text-cyan-300 shadow-inner">
                <Clock size={12} className="text-cyan-400 animate-spin" />
                <span>{formatTime(timeLeftSec)}</span>
              </div>
            ) : (
              <span className="hidden sm:inline-block text-[11px] font-semibold text-purple-200 bg-purple-900/60 px-2.5 py-1 rounded-lg border border-purple-700/50">
                Supervised Focus Block
              </span>
            )}

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="p-1.5 rounded-lg bg-purple-900/60 hover:bg-purple-800 text-purple-200 hover:text-white border border-purple-700/60 text-xs transition cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Kiosk Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>

            <button
              type="button"
              onClick={() => {
                setPinError('');
                setPinAttempt('');
                setShowPinModal(true);
              }}
              className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-black text-xs shadow-md shadow-pink-500/30 transition active:scale-95 cursor-pointer"
            >
              <KeyRound size={13} />
              <span>Unlock / Exit (Enter PIN)</span>
            </button>
          </div>
        </header>
      )}

      {/* 2. COMPLETION CELEBRATION TOAST BANNER */}
      {isCompleted && (
        <div className="fixed top-4 right-4 z-[999999] bg-gradient-to-r from-emerald-950 to-slate-900 border-2 border-emerald-500 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/40">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <h4 className="font-bold text-sm text-white">Study Session Complete! 🎉</h4>
            <p className="text-xs text-emerald-200">
              Welcome back, {studentName}! Device lock released.
            </p>
          </div>
        </div>
      )}

      {/* 3. EXTERNAL LINK RESTRICTION MODAL
          Shown only when student clicks a link to an external site (outside study hub) */}
      {externalLinkWarning && (
        <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="max-w-md w-full bg-slate-900 border-2 border-amber-500/70 rounded-3xl p-6 sm:p-7 space-y-4 text-center shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <ShieldAlert size={28} />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">External Websites Locked</h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Parent Study Lock is active to keep you focused on your schoolwork without outside distractions.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] text-slate-300 text-left space-y-1.5">
              <strong className="text-purple-300 block">✓ You can study freely here:</strong>
              <p className="text-slate-400">
                All features inside Infinity Study Hub are 100% active (AI Tutor Chat, Virtual Chemistry Lab, Python CT Compiler, Notes, Academic Vault, Mind Maps, Quizzes).
              </p>
              <div className="pt-1 text-[10px] text-slate-500 truncate">
                Blocked external URL: <span className="text-slate-400">{externalLinkWarning}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setExternalLinkWarning(null)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs transition cursor-pointer shadow-md"
              >
                Back to My Studies
              </button>
              <button
                type="button"
                onClick={() => {
                  setExternalLinkWarning(null);
                  setShowPinModal(true);
                }}
                className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-300 border border-slate-700 font-bold text-xs transition cursor-pointer"
              >
                Enter Parent PIN
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. PIN UNLOCK MODAL (Enter PIN given by parent to exit study kiosk) */}
      {showPinModal && (
        <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="max-w-sm w-full bg-slate-900 border-2 border-purple-500/70 rounded-3xl p-6 sm:p-7 space-y-5 text-center shadow-2xl relative">
            <button
              type="button"
              onClick={() => {
                setShowPinModal(false);
                setPinError('');
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-600 p-0.5 shadow-lg shadow-purple-600/30">
              <div className="w-full h-full bg-slate-950 rounded-2xl flex items-center justify-center text-pink-400">
                <KeyRound size={26} />
              </div>
            </div>

            <div>
              <h3 className="text-lg font-black text-white">Enter Parent PIN</h3>
              <p className="text-xs text-purple-200 mt-1">
                Enter the 4-digit PIN given by your parent to unlock and exit.
              </p>
            </div>

            <form onSubmit={handleUnlockWithPin} className="space-y-4">
              <div>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinAttempt}
                  onChange={(e) => setPinAttempt(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••"
                  className="w-full bg-black/70 border-2 border-purple-500/60 focus:border-cyan-400 rounded-2xl px-4 py-3 text-center font-mono text-2xl tracking-[0.5em] text-white focus:outline-none shadow-inner"
                  autoFocus
                />
              </div>

              {pinError && (
                <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/50 text-xs text-rose-200 flex items-center justify-center gap-1.5 animate-in fade-in">
                  <AlertTriangle size={13} className="text-rose-400 shrink-0" />
                  <span>{pinError}</span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPinModal(false);
                    setPinError('');
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs border border-slate-700 transition cursor-pointer"
                >
                  Cancel & Study
                </button>
                <button
                  type="submit"
                  disabled={!pinAttempt.trim() || isVerifyingPin}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition disabled:opacity-50 cursor-pointer"
                >
                  {isVerifyingPin ? 'Verifying...' : 'Unlock & Exit'}
                </button>
              </div>
            </form>

            <div className="p-2.5 bg-slate-950/70 rounded-xl border border-slate-800 text-[11px] text-slate-400">
              💡 <em>Parents can also unlock this device remotely anytime from the Parent Portal.</em>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
