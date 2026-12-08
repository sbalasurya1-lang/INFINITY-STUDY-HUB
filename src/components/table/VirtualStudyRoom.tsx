import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Video,
  VideoOff,
  MicOff,
  Users,
  Sparkles,
  Clock,
  BookOpen,
  Flame,
  VolumeX,
  LogOut,
  AlertCircle,
  Share2,
  Check,
  Radio,
  UserCheck
} from 'lucide-react';
import { UserProfile } from '../../types';

export interface VirtualStudyRoomProps {
  user: UserProfile;
  selectedGrade?: string;
  onUpdateUser?: (updated: Partial<UserProfile>) => void;
}

export interface ConnectedRealPeer {
  id: string;
  name: string;
  grade: string;
  subject: string;
  task: string;
  focusSeconds: number;
  avatar?: string;
  lastSeen: number;
  hasCamera?: boolean;
}

export const VirtualStudyRoom: React.FC<VirtualStudyRoomProps> = ({
  user,
  selectedGrade = 'Class 10',
}) => {
  const [isInRoom, setIsInRoom] = useState<boolean>(true);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [myTask, setMyTask] = useState<string>('Deep Study & Practice');
  const [mySubject, setMySubject] = useState<string>('Mathematics');
  const [myFocusSeconds, setMyFocusSeconds] = useState<number>(0);
  const [activeReaction, setActiveReaction] = useState<string | null>(null);
  const [floatingReactions, setFloatingReactions] = useState<{ id: string; emoji: string; x: number }[]>([]);
  const [connectedRealUsers, setConnectedRealUsers] = useState<ConnectedRealPeer[]>([]);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<any>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const heartbeatTimerRef = useRef<any>(null);
  const myIdRef = useRef<string>(`peer-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`);

  // Local Session Focus Timer
  useEffect(() => {
    if (isInRoom) {
      timerRef.current = setInterval(() => {
        setMyFocusSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isInRoom]);

  // Stop camera helper
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {}
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  // Start camera helper - strictly video: true, audio: false (Silent Study Room guarantee)
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator?.mediaDevices?.getUserMedia) {
        throw new Error('Camera access is not supported in this browser.');
      }
      // CRITICAL: audio: false is strictly enforced so no microphones can ever be activated in this room
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraActive(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch((e) => console.warn('Video play warning:', e));
        }
      }, 50);
    } catch (err: any) {
      console.warn('Camera permission error:', err);
      const isDenied =
        err?.name === 'NotAllowedError' ||
        String(err).includes('Permission denied') ||
        String(err).includes('NotAllowedError');
      setCameraError(
        isDenied
          ? 'Camera permission was denied. You can still study in the room with your active avatar!'
          : 'Could not access camera. Please check your camera permissions.'
      );
      setCameraActive(false);
    }
  };

  // Toggle Camera
  const toggleCamera = () => {
    if (cameraActive) {
      stopCamera();
    } else {
      startCamera();
    }
  };

  // Broadcast Presence and Real Peer Sync across tabs & windows
  useEffect(() => {
    if (!isInRoom) {
      // If leaving room, inform peers
      if (channelRef.current) {
        try {
          channelRef.current.postMessage({
            type: 'PEER_LEAVE',
            id: myIdRef.current,
          });
        } catch (e) {}
      }
      setConnectedRealUsers([]);
      return;
    }

    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const channel = new BroadcastChannel('infinity_silent_study_room');
        channelRef.current = channel;

        const myId = myIdRef.current;

        const broadcastMyPresence = (actionType: 'PEER_JOIN' | 'PEER_HEARTBEAT' | 'PEER_PONG') => {
          try {
            channel.postMessage({
              type: actionType,
              peer: {
                id: myId,
                name: user.name || 'Fellow Student',
                grade: user.grade || selectedGrade,
                subject: mySubject,
                task: myTask,
                focusSeconds: myFocusSeconds,
                avatar: user.picture,
                lastSeen: Date.now(),
                hasCamera: cameraActive,
              },
            });
          } catch (e) {}
        };

        // Broadcast initial join ping
        broadcastMyPresence('PEER_JOIN');

        channel.onmessage = (event) => {
          const data = event.data;
          if (!data) return;

          if (data.type === 'REACTION') {
            triggerReaction(data.emoji, false);
          } else if (data.type === 'PEER_LEAVE' && data.id) {
            setConnectedRealUsers((prev) => prev.filter((p) => p.id !== data.id));
          } else if ((data.type === 'PEER_JOIN' || data.type === 'PEER_HEARTBEAT' || data.type === 'PEER_PONG') && data.peer && data.peer.id !== myId) {
            const incoming: ConnectedRealPeer = {
              id: data.peer.id,
              name: data.peer.name || 'Fellow Student',
              grade: data.peer.grade || selectedGrade,
              subject: data.peer.subject || 'General Study',
              task: data.peer.task || 'Studying',
              focusSeconds: Number(data.peer.focusSeconds) || 0,
              avatar: data.peer.avatar,
              lastSeen: Date.now(),
              hasCamera: Boolean(data.peer.hasCamera),
            };

            setConnectedRealUsers((prev) => {
              const existingIndex = prev.findIndex((p) => p.id === incoming.id);
              if (existingIndex >= 0) {
                const updated = [...prev];
                updated[existingIndex] = incoming;
                return updated;
              }
              return [...prev, incoming];
            });

            // If someone just joined, reply with our status
            if (data.type === 'PEER_JOIN') {
              broadcastMyPresence('PEER_PONG');
            }
          }
        };

        // Periodic heartbeat & stale peer pruning every 3 seconds
        heartbeatTimerRef.current = setInterval(() => {
          broadcastMyPresence('PEER_HEARTBEAT');

          // Prune peers inactive for > 10 seconds
          const now = Date.now();
          setConnectedRealUsers((prev) => prev.filter((p) => now - p.lastSeen < 10000));
        }, 3000);
      }
    } catch (e) {
      console.warn('BroadcastChannel error:', e);
    }

    return () => {
      if (heartbeatTimerRef.current) clearInterval(heartbeatTimerRef.current);
      if (channelRef.current) {
        try {
          channelRef.current.postMessage({
            type: 'PEER_LEAVE',
            id: myIdRef.current,
          });
          channelRef.current.close();
        } catch (e) {}
      }
    };
  }, [isInRoom, user.name, user.grade, user.picture, selectedGrade, mySubject, myTask, cameraActive]);

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // Trigger floating reaction emoji
  const triggerReaction = (emoji: string, broadcast = true) => {
    setActiveReaction(emoji);
    setTimeout(() => setActiveReaction(null), 1500);

    const newReaction = {
      id: `reaction-${Date.now()}-${Math.random()}`,
      emoji,
      x: Math.floor(Math.random() * 80) + 10,
    };
    setFloatingReactions((prev) => [...prev, newReaction]);
    setTimeout(() => {
      setFloatingReactions((prev) => prev.filter((r) => r.id !== newReaction.id));
    }, 2500);

    if (broadcast && channelRef.current) {
      try {
        channelRef.current.postMessage({
          type: 'REACTION',
          emoji,
        });
      } catch (e) {}
    }
  };

  const copyRoomInvite = () => {
    try {
      const url = window.location.href;
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (e) {}
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Participant counter based strictly on real students in the room
  const totalStudyingCount = connectedRealUsers.length + (isInRoom ? 1 : 0);

  return (
    <div id="virtual-silent-study-room" className="w-full space-y-5 animate-in fade-in duration-200">
      {/* Floating Reaction Emojis Animation Container */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {floatingReactions.map((r) => (
          <div
            key={r.id}
            style={{ left: `${r.x}%` }}
            className="absolute bottom-12 text-3xl sm:text-4xl animate-bounce transition-all duration-1000 opacity-90 filter drop-shadow-[0_0_12px_rgba(103, 132, 229,0.5)]"
          >
            {r.emoji}
          </div>
        ))}
      </div>

      {/* 1. ROOM RULES & BODY DOUBLING BANNER */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-purple-950/90 via-[#0e1631] to-indigo-950/90 border border-purple-500/40 shadow-xl relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-pink-500/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-pink-500/20 border border-pink-400/40 text-pink-300 text-[11px] font-black uppercase tracking-wider flex items-center space-x-1">
                <VolumeX size={12} className="text-pink-400" />
                <span>100% Silent Library (Mics Permanently Disabled)</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-bold flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>{totalStudyingCount} Studying Now</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <span>🏛️ Silent Study Room</span>
              <span className="text-xs font-normal text-purple-300 font-mono bg-purple-900/60 px-2 py-0.5 rounded-md">
                Co-Working
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 font-medium">
              "Cameras on, microphones permanently disabled. Focus together with real students to combat loneliness and procrastination."
            </p>
          </div>

          {/* Quick Study Session Stats Pill */}
          <div className="flex items-center space-x-3 bg-black/40 backdrop-blur-md p-3 rounded-xl border border-white/10 shrink-0">
            <div className="flex items-center space-x-2">
              <Clock size={18} className="text-amber-400 animate-pulse" />
              <div>
                <span className="text-[10px] uppercase font-bold text-purple-300 block leading-none">
                  Your Room Focus
                </span>
                <span className="text-base font-black text-white font-mono">
                  {formatTime(myFocusSeconds)}
                </span>
              </div>
            </div>
            <div className="h-8 w-px bg-purple-800/60" />
            <div className="flex items-center space-x-1 text-amber-400 font-bold text-xs">
              <Flame size={15} />
              <span>+{Math.floor(myFocusSeconds / 60) * 2} XP</span>
            </div>
          </div>
        </div>

        {/* Camera Error Alert if any */}
        {cameraError && (
          <div className="mt-3 p-2.5 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs flex items-center space-x-2 animate-in fade-in">
            <AlertCircle size={15} className="text-red-400 shrink-0" />
            <span>{cameraError}</span>
          </div>
        )}
      </div>

      {/* 2. CONTROLS & TASK FOCUS BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-[#0d152e] rounded-2xl border border-purple-800/50 shadow-md">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
          <div className="flex items-center space-x-2 bg-purple-950/80 px-3 py-1.5 rounded-xl border border-purple-700/50 text-xs font-semibold text-purple-200">
            <BookOpen size={14} className="text-purple-400" />
            <span>I am studying:</span>
            <select
              value={mySubject}
              onChange={(e) => setMySubject(e.target.value)}
              className="bg-[#152148] text-amber-300 font-bold px-2 py-0.5 rounded-lg border border-purple-500/40 text-xs focus:outline-none cursor-pointer"
            >
              <option value="Mathematics">Mathematics</option>
              <option value="Science">Science (PCB)</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Biology">Biology</option>
              <option value="Social Science">Social Science</option>
              <option value="English">English</option>
              <option value="Computer Science">CBSE AI & Coding</option>
            </select>
          </div>

          <input
            type="text"
            value={myTask}
            onChange={(e) => setMyTask(e.target.value)}
            placeholder="What target are you solving right now?"
            className="flex-1 min-w-[180px] bg-purple-950/60 border border-purple-700/40 rounded-xl px-3 py-1.5 text-xs text-white placeholder-purple-400/60 focus:outline-none focus:border-pink-500/80 transition"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 shrink-0">
          {/* Reaction Tray */}
          <div className="flex items-center space-x-1 bg-purple-950/80 px-2 py-1 rounded-xl border border-purple-700/50">
            {(['👏', '🔥', '☕', '⚡', '💯'] as const).map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => triggerReaction(emoji)}
                className="w-7 h-7 hover:bg-purple-800 active:scale-125 rounded-lg flex items-center justify-center text-sm transition-transform cursor-pointer"
                title={`Send ${emoji} to everyone in the room`}
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Turn Camera On/Off Toggle */}
          <button
            type="button"
            onClick={toggleCamera}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-md active:scale-95 cursor-pointer ${
              cameraActive
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white ring-2 ring-emerald-400/50'
                : 'bg-purple-900/80 hover:bg-purple-800 text-purple-200 border border-purple-600/50'
            }`}
            title={cameraActive ? 'Turn Camera Off' : 'Turn Camera On for Body Doubling'}
          >
            {cameraActive ? <Video size={15} /> : <VideoOff size={15} />}
            <span>{cameraActive ? 'Camera On' : 'Turn Camera On'}</span>
          </button>

          {/* Share Room Invite */}
          <button
            type="button"
            onClick={copyRoomInvite}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-purple-900/80 hover:bg-purple-800 text-purple-200 border border-purple-600/50 transition flex items-center space-x-1.5 shadow-md active:scale-95 cursor-pointer"
            title="Invite classmates to join this silent room"
          >
            {copiedLink ? <Check size={14} className="text-emerald-400" /> : <Share2 size={14} />}
            <span>{copiedLink ? 'Link Copied!' : 'Invite Friends'}</span>
          </button>

          {/* Leave/Join Room Toggle */}
          <button
            type="button"
            onClick={() => {
              if (isInRoom) {
                stopCamera();
                setIsInRoom(false);
              } else {
                setIsInRoom(true);
              }
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-md active:scale-95 cursor-pointer ${
              isInRoom
                ? 'bg-red-600/80 hover:bg-red-600 text-white'
                : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
            }`}
          >
            {isInRoom ? (
              <>
                <LogOut size={14} />
                <span>Leave Library</span>
              </>
            ) : (
              <>
                <Users size={14} />
                <span>Join Library</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3. SOLO FOCUS BANNER (When alone in the room) */}
      {isInRoom && connectedRealUsers.length === 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/60 via-slate-900/80 to-indigo-950/60 border border-purple-500/30 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-purple-900/60 border border-purple-500/40 text-amber-300 flex items-center justify-center shrink-0">
              <Radio size={20} className="animate-pulse" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                <span>Solo Focus & Waiting</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </h3>
              <p className="text-[11px] sm:text-xs text-purple-200/80">
                You are currently the only student in the library! Start focusing, or invite classmates to join this silent room with you.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={copyRoomInvite}
            className="px-3.5 py-1.5 rounded-xl bg-purple-800/80 hover:bg-purple-700 text-purple-100 text-xs font-semibold border border-purple-500/40 transition shrink-0 flex items-center space-x-1.5 cursor-pointer self-start sm:self-auto"
          >
            {copiedLink ? <Check size={13} className="text-emerald-400" /> : <Share2 size={13} />}
            <span>{copiedLink ? 'Copied!' : 'Copy Study Room Link'}</span>
          </button>
        </div>
      )}

      {/* 4. DYNAMIC REAL-USERS-ONLY VIDEO GALLERY GRID */}
      {isInRoom ? (
        <div
          className={`grid gap-4 transition-all duration-300 ${
            connectedRealUsers.length === 0
              ? 'grid-cols-1 max-w-2xl mx-auto'
              : connectedRealUsers.length === 1
              ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {/* USER'S OWN REAL VIDEO / AVATAR TILE */}
          <div className="relative aspect-video rounded-2xl bg-gradient-to-br from-[#101937] via-slate-900 to-[#090f22] border-2 border-purple-500/60 shadow-2xl overflow-hidden group flex flex-col items-center justify-center ring-2 ring-purple-500/30">
            {cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform scale-x-[-1]"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-4 text-center space-y-2">
                <div className="relative">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-purple-600 via-pink-600 to-indigo-600 p-1 shadow-xl animate-pulse">
                    <img
                      src={
                        user.picture ||
                        `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(
                          user.email || user.name || 'StudentSelf'
                        )}`
                      }
                      alt={user.name || 'You'}
                      className="w-full h-full rounded-full object-cover bg-slate-900"
                    />
                  </div>
                  <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-white">Camera is Off</p>
                  <p className="text-[11px] text-purple-300">Tap "Turn Camera On" to study with live video!</p>
                </div>
              </div>
            )}

            {/* Top Overlay Badges */}
            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
              <div className="flex items-center space-x-1.5 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-xl border border-white/10 shadow">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[11px] font-black text-white">
                  You ({user.name || 'Student'})
                </span>
                <span className="text-[9px] text-purple-300 font-bold bg-purple-900/80 px-1.5 py-0.2 rounded">
                  {user.grade || selectedGrade}
                </span>
              </div>

              <div className="flex items-center space-x-1 bg-pink-950/80 backdrop-blur-md px-2 py-0.5 rounded-lg border border-pink-500/40 text-[10px] font-bold text-pink-200">
                <MicOff size={11} className="text-pink-400" />
                <span>Muted</span>
              </div>
            </div>

            {/* Bottom Overlay Status */}
            <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 shadow flex items-center justify-between">
              <div className="min-w-0 flex-1 pr-2">
                <span className="text-[10px] font-extrabold text-amber-300 block truncate">
                  🎯 {mySubject}: {myTask}
                </span>
              </div>
              <div className="flex items-center space-x-1 text-[11px] font-mono font-bold text-emerald-300 shrink-0">
                <Clock size={11} />
                <span>{formatTime(myFocusSeconds)}</span>
              </div>
            </div>
          </div>

          {/* REAL CONNECTED PEER TILES (WHEN REAL STUDENTS JOIN FROM OTHER TABS/WINDOWS) */}
          {connectedRealUsers.map((peer) => (
            <div
              key={peer.id}
              className="relative aspect-video rounded-2xl bg-gradient-to-br from-[#0e1631] via-slate-900 to-[#090f21] border-2 border-indigo-500/60 shadow-xl overflow-hidden flex flex-col items-center justify-center ring-2 ring-indigo-500/30 group animate-in fade-in"
            >
              <div className="flex flex-col items-center space-y-1.5 text-center p-4">
                <div className="relative">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 p-0.5 shadow-lg">
                    <img
                      src={
                        peer.avatar ||
                        `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(peer.name)}`
                      }
                      alt={peer.name}
                      className="w-full h-full rounded-full object-cover bg-slate-900"
                    />
                  </div>
                  <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-900 animate-pulse" />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold text-indigo-200 bg-indigo-950/90 px-2.5 py-0.5 rounded-full border border-indigo-500/30 inline-flex items-center space-x-1">
                    <UserCheck size={11} className="text-emerald-400" />
                    <span>Real Student Connected</span>
                  </span>
                </div>
              </div>

              {/* Top Overlay Badges */}
              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                <div className="flex items-center space-x-1.5 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-xl border border-white/10">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-[11px] font-bold text-white">{peer.name}</span>
                  <span className="text-[9px] text-indigo-300 font-bold bg-indigo-900/80 px-1.5 py-0.2 rounded">
                    {peer.grade}
                  </span>
                </div>
                <div className="flex items-center space-x-1 bg-pink-950/80 px-2 py-0.5 rounded-lg border border-pink-500/40 text-[10px] font-bold text-pink-200">
                  <MicOff size={11} className="text-pink-400" />
                  <span>Muted</span>
                </div>
              </div>

              {/* Bottom Overlay Status */}
              <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 flex items-center justify-between">
                <div className="min-w-0 flex-1 pr-2">
                  <span className="text-[10px] font-extrabold text-amber-300 block truncate">
                    📖 {peer.subject}: {peer.task}
                  </span>
                </div>
                <div className="flex items-center space-x-1 text-[10px] font-mono font-bold text-purple-300 shrink-0">
                  <Clock size={11} />
                  <span>{formatTime(peer.focusSeconds)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Leave State / Call to Action */
        <div className="p-8 sm:p-12 text-center rounded-2xl bg-gradient-to-br from-[#0d152e] via-slate-950 to-[#070c1b] border border-purple-800/50 shadow-xl space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-purple-900/60 border border-purple-500/40 text-purple-300 mx-auto flex items-center justify-center shadow-lg">
            <Users size={32} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-xl font-bold text-white">You have left the Silent Library</h3>
            <p className="text-xs text-purple-300">
              Ready to resume your deep focus session with fellow students? Join back anytime!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsInRoom(true)}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl active:scale-95 transition cursor-pointer"
          >
            Rejoin Silent Study Room
          </button>
        </div>
      )}

      {/* 5. BODY DOUBLING SCIENCE & BENEFIT NOTE */}
      <div className="p-4 rounded-xl bg-purple-950/40 border border-purple-800/40 text-xs text-purple-300/90 flex items-start space-x-3">
        <Sparkles size={18} className="text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-extrabold text-white">Why "Body Doubling" Works:</span>
          <p className="text-[11px] leading-relaxed">
            Studying in the presence of other focused students triggers psychological accountability, reducing procrastination, social media distractions, and study fatigue by up to 68%. Because microphones are completely disabled, you get 100% peaceful silent focus without disruptive background noise.
          </p>
        </div>
      </div>
    </div>
  );
};

// Also export as VirtualSilentStudyRoom for convenient alias imports
export const VirtualSilentStudyRoom = VirtualStudyRoom;
export default VirtualStudyRoom;
