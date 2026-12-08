import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Users,
  Radio,
  Sparkles,
  ChevronDown,
  Globe,
  Flame,
  Shield,
  ArrowLeft,
  Volume2,
  VolumeX,
  Clock,
  LayoutGrid,
  Video,
} from 'lucide-react';
import { StudyGrid } from './StudyGrid';
import { HardwareControls } from './HardwareControls';
import { FocusPanel } from './FocusPanel';
import { PeerStudent, StudyRoomCategory, RoomOption } from './types';
import { UserProfile } from '../../types';

interface GlobalFocusRoomProps {
  user: UserProfile;
  onLeaveRoom: () => void;
  selectedGrade?: string;
}

const ROOM_OPTIONS: RoomOption[] = [
  {
    id: 'cbse_boards',
    name: 'Class 10 & 12 Board Prep (CBSE/NCERT)',
    description: 'Deep focus for Board Exam revision, NCERT derivations & sample papers.',
    icon: '📚',
    badge: 'BOARD EXAMS',
    activeCount: 1,
  },
  {
    id: 'jee_neet',
    name: 'Competitive Exam Sprint (JEE / NEET)',
    description: 'High-intensity problem solving and formula drills with peers.',
    icon: '⚡',
    badge: 'JEE / NEET',
    activeCount: 1,
  },
  {
    id: 'univ_science',
    name: 'University Science & Engineering',
    description: 'Advanced mathematics, algorithms, lab reports & literature review.',
    icon: '🔬',
    badge: 'STEM',
    activeCount: 1,
  },
  {
    id: 'quiet_reading',
    name: 'Quiet Reading & Literature Sanctuary',
    description: 'Calm, peaceful reading and writing atmosphere with gentle ambiance.',
    icon: '📖',
    badge: 'READING',
    activeCount: 1,
  },
  {
    id: 'late_night',
    name: 'Late Night Deep Focus (Alpha Waves)',
    description: 'Midnight study blocks with soft lighting and 10Hz binaural clarity.',
    icon: '🌙',
    badge: 'NIGHT OWL',
    activeCount: 1,
  },
  {
    id: 'solo_sanctum',
    name: 'Solo Focus Sanctuary (Private / 0 peers)',
    description: 'A completely quiet, private sanctum for solo deep work with 0 other students.',
    icon: '🧘',
    badge: 'SOLO / PRIVATE',
    activeCount: 1,
  },
];

export const GlobalFocusRoom: React.FC<GlobalFocusRoomProps> = ({
  user,
  onLeaveRoom,
  selectedGrade,
}) => {
  // ROOM STATE
  const [selectedRoomCategory, setSelectedRoomCategory] =
    useState<StudyRoomCategory>('cbse_boards');
  const [isRoomDropdownOpen, setIsRoomDropdownOpen] = useState<boolean>(false);
  const [layoutMode, setLayoutMode] = useState<'grid' | 'spotlight'>('grid');
  const [isFocusPanelOpen, setIsFocusPanelOpen] = useState<boolean>(true);
  const [peerPresenceMode, setPeerPresenceMode] = useState<'live' | 'solo'>('live');
  const [activityToast, setActivityToast] = useState<string | null>(null);

  // REAL CONNECTED PEERS (DYNAMIC PRESENCE)
  // When no real students are in the room, this array is strictly empty ([])
  const [realConnectedPeers, setRealConnectedPeers] = useState<PeerStudent[]>([]);
  const peersMapRef = useRef<Map<string, { peer: PeerStudent; lastSeen: number }>>(new Map());

  // Unique session ID for local client presence broadcast
  const clientSessionIdRef = useRef<string>(
    `peer_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
  );

  const currentRoomInfo =
    ROOM_OPTIONS.find((r) => r.id === selectedRoomCategory) || ROOM_OPTIONS[0];

  // WEBRTC WEBCAM STATE
  const [isCameraOn, setIsCameraOn] = useState<boolean>(true);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // FULLSCREEN STATE
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // LO-FI AUDIO STATE
  const [isLoFiPlaying, setIsLoFiPlaying] = useState<boolean>(false);
  const [loFiVolume, setLoFiVolume] = useState<number>(0.6);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // BROADCAST CHANNEL REAL PEER SYNCHRONIZATION
  useEffect(() => {
    peersMapRef.current.clear();
    setRealConnectedPeers([]);

    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;
    if (selectedRoomCategory === 'solo_sanctum' || peerPresenceMode === 'solo') return;

    const channelName = `infinity_global_focus_room_${selectedRoomCategory}`;
    const channel = new BroadcastChannel(channelName);

    const studentName = user.name || user.studentEmail?.split('@')[0] || 'You';
    const avatarUrl =
      user.picture ||
      (user.email ? `https://unavatar.io/${encodeURIComponent(user.email.trim())}` : '');

    // 1. Announce own presence
    const sendHeartbeat = () => {
      channel.postMessage({
        type: 'PEER_HEARTBEAT',
        peer: {
          id: clientSessionIdRef.current,
          name: studentName,
          avatar: avatarUrl,
          studyGoal: `${selectedGrade || 'Class 10'} Active Revision`,
          subject: 'General Science',
          country: 'India',
          flag: '🇮🇳',
          streak: user.streak || 7,
          focusMinutes: Math.floor((user.totalFocusSeconds || 1800) / 60),
          status: 'Deep Focus',
          cameraActive: isCameraOn,
          colorTheme: 'from-purple-900/60 via-indigo-900/40 to-slate-950',
        },
      });
    };

    // Send initial heartbeat and setup interval
    sendHeartbeat();
    const heartbeatTimer = setInterval(sendHeartbeat, 3000);

    // 2. Listen for other real peers
    channel.onmessage = (event) => {
      const data = event.data;
      if (data?.type === 'PEER_HEARTBEAT' && data.peer && data.peer.id !== clientSessionIdRef.current) {
        const p = data.peer as PeerStudent;
        const isNew = !peersMapRef.current.has(p.id);
        peersMapRef.current.set(p.id, { peer: p, lastSeen: Date.now() });

        const updatedPeers = Array.from(peersMapRef.current.values()).map((v) => v.peer);
        setRealConnectedPeers(updatedPeers);

        if (isNew) {
          setActivityToast(`👋 ${p.name} joined the focus room from ${p.country}`);
          setTimeout(() => setActivityToast(null), 4000);
        }
      }
    };

    // 3. Stale peer cleaner (removes peers if no heartbeat received in 8 seconds)
    const cleanupInterval = setInterval(() => {
      const now = Date.now();
      let changed = false;
      for (const [id, val] of peersMapRef.current.entries()) {
        if (now - val.lastSeen > 8000) {
          peersMapRef.current.delete(id);
          changed = true;
        }
      }
      if (changed) {
        setRealConnectedPeers(Array.from(peersMapRef.current.values()).map((v) => v.peer));
      }
    }, 4000);

    return () => {
      clearInterval(heartbeatTimer);
      clearInterval(cleanupInterval);
      channel.close();
    };
  }, [selectedRoomCategory, peerPresenceMode, user, selectedGrade, isCameraOn]);

  // Request Webcam Stream on Mount
  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Camera API is not supported in this browser.');
        setIsCameraOn(false);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false, // AUDIO STRICTLY FALSE AS PER SILENT ROOM POLICY
      });

      setLocalStream(stream);
      setIsCameraOn(true);
    } catch (err: any) {
      console.warn('Webcam permission denied or unavailable:', err);
      setCameraError('Webcam access was denied or is not connected. Avatar mode active.');
      setIsCameraOn(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (localStream) {
      localStream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {}
      });
      setLocalStream(null);
    }
    setIsCameraOn(false);
  }, [localStream]);

  // Initial camera startup
  useEffect(() => {
    startCamera();

    // CLEANUP ON UNMOUNT (MANDATORY TO PREVENT CAMERA LIGHT STAYING ON)
    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => {
          try {
            track.stop();
          } catch {}
        });
      }
    };
  }, []);

  // Handle Camera Toggle
  const handleToggleCamera = () => {
    if (isCameraOn) {
      stopCamera();
    } else {
      startCamera();
    }
  };

  // Handle Fullscreen
  const handleToggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
        setIsFullscreen(true);
      } else {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    } catch {}
  };

  // Handle Lo-Fi Audio
  const handleToggleLoFi = () => {
    if (!audioRef.current) return;
    if (isLoFiPlaying) {
      audioRef.current.pause();
      setIsLoFiPlaying(false);
    } else {
      audioRef.current.volume = loFiVolume;
      audioRef.current
        .play()
        .then(() => setIsLoFiPlaying(true))
        .catch(() => setIsLoFiPlaying(false));
    }
  };

  const handleChangeLoFiVolume = (val: number) => {
    setLoFiVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
  };

  // Safe Leave Room
  const handleLeave = () => {
    stopCamera();
    if (audioRef.current) {
      try {
        audioRef.current.pause();
      } catch {}
    }
    onLeaveRoom();
  };

  // Strictly real peers only (empty if no one else is present)
  const currentPeers =
    selectedRoomCategory === 'solo_sanctum' || peerPresenceMode === 'solo'
      ? []
      : realConnectedPeers;

  // Live count is 1 (You) + connected peers
  const liveCount = 1 + currentPeers.length;

  return (
    <div
      id="global-focus-room-root"
      className="relative w-full min-h-screen bg-[#040712] text-white flex flex-col font-sans select-none overflow-hidden"
    >
      {/* BACKGROUND PARTICLES / AMBIENT GLOW */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(71, 104, 214,0.18),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(145, 167, 239,0.12),transparent_45%)] pointer-events-none" />

      {/* ========================================================================= */}
      {/* 1. TOP HEADER & ROOM SELECTOR BAR */}
      {/* ========================================================================= */}
      <header className="relative z-30 w-full bg-[#0b1227]/95 backdrop-blur-2xl border-b border-purple-800/40 px-3 sm:px-6 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2 shadow-lg">
        {/* Left: Back Button & Room Selector Dropdown */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <button
            type="button"
            onClick={handleLeave}
            className="flex items-center space-x-1.5 p-2 sm:px-3 sm:py-1.5 rounded-2xl bg-purple-950/70 hover:bg-purple-900 border border-purple-700/50 text-purple-200 hover:text-white transition cursor-pointer active:scale-95 text-xs font-bold shrink-0"
            title="Return to Study Workspace"
          >
            <ArrowLeft size={15} />
            <span className="hidden sm:inline">Back</span>
          </button>

          {/* Room Filter Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsRoomDropdownOpen((prev) => !prev)}
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-950/90 via-[#101a3c]/90 to-purple-950/90 hover:from-purple-900 hover:to-[#172554] border border-purple-500/50 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl text-xs font-black text-purple-100 shadow-md transition cursor-pointer active:scale-95"
              title="Click to Switch Virtual Study Room"
            >
              <span className="text-sm">{currentRoomInfo.icon}</span>
              <div className="flex flex-col text-left">
                <span className="text-[9px] uppercase tracking-wider text-purple-400 font-bold hidden sm:inline">
                  Active Focus Sanctum
                </span>
                <span className="text-xs font-black text-white truncate max-w-[140px] sm:max-w-[200px]">
                  {currentRoomInfo.name}
                </span>
              </div>
              <ChevronDown
                size={14}
                className={`text-purple-400 transition-transform ${
                  isRoomDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Room Dropdown Menu */}
            {isRoomDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 w-72 sm:w-84 bg-[#0d1633]/95 backdrop-blur-2xl border border-purple-500/60 rounded-3xl p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1">
                <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-purple-400 border-b border-purple-800/40">
                  Switch Virtual Study Room
                </div>
                {ROOM_OPTIONS.map((room) => (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => {
                      setSelectedRoomCategory(room.id);
                      if (room.id === 'solo_sanctum') {
                        setPeerPresenceMode('solo');
                      } else {
                        setPeerPresenceMode('live');
                      }
                      setIsRoomDropdownOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-2xl transition flex items-center space-x-3 cursor-pointer ${
                      selectedRoomCategory === room.id
                        ? 'bg-purple-600/40 border border-purple-400/50 text-white'
                        : 'hover:bg-purple-950/60 text-purple-200'
                    }`}
                  >
                    <span className="text-xl p-1.5 rounded-xl bg-purple-950/80 border border-purple-800/60">
                      {room.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-white truncate">
                          {room.name}
                        </span>
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-purple-900 text-purple-300">
                          {room.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-purple-300/80 line-clamp-1 mt-0.5">
                        {room.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Live Presence Status Badge */}
        <div className="flex items-center bg-[#070d1f] p-1 rounded-2xl border border-purple-800/60 shadow-inner">
          <div className="px-3 py-1.5 rounded-xl text-xs font-black flex items-center space-x-1.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md">
            <Users size={13} />
            <span>
              {currentPeers.length > 0
                ? `${liveCount} Real Students Active`
                : 'Solo Study Focus (0 Other Students)'}
            </span>
          </div>
        </div>

        {/* Right: Glowing Live Participant Count & Goals Toggle */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* Glowing Live Participant Badge */}
          <div
            className="flex items-center space-x-2 bg-gradient-to-r from-purple-950/90 via-[#0a122b]/90 to-purple-950/90 border border-purple-500/50 px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-bold text-purple-200 shadow-[0_0_15px_rgba(103, 132, 229,0.3)] select-none shrink-0"
            title="Real students active in this room right now"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-xs font-black text-white">{liveCount}</span>
            <span className="text-[11px] text-purple-300 hidden lg:inline">Active Now</span>
          </div>

          {/* Focus & Goals Sidebar Toggle Button */}
          <button
            type="button"
            onClick={() => setIsFocusPanelOpen((prev) => !prev)}
            className={`p-2 sm:px-3 sm:py-1.5 rounded-2xl border text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer active:scale-95 shrink-0 ${
              isFocusPanelOpen
                ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white border-purple-400/50 shadow-md shadow-purple-950/50'
                : 'bg-purple-950/70 hover:bg-purple-900 text-purple-200 border-purple-700/50'
            }`}
            title="Toggle Focus Timer & Goals Sidebar"
          >
            <Clock size={14} className="text-purple-300" />
            <span className="hidden sm:inline">Goals & Timer</span>
          </button>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. MAIN VIRTUAL STUDY STAGE (GRID + DOCK) */}
      {/* ========================================================================= */}
      <div className="relative flex-1 flex overflow-hidden">
        
        {/* Study Video Grid Area */}
        <main
          className={`flex-1 overflow-y-auto pb-24 transition-all duration-300 ${
            isFocusPanelOpen ? 'lg:mr-84 md:mr-80' : ''
          }`}
        >
          <StudyGrid
            user={user}
            isCameraOn={isCameraOn}
            localStream={localStream}
            cameraError={cameraError}
            peers={currentPeers}
            layoutMode={layoutMode}
            selectedCategoryName={currentRoomInfo.name}
            onJoinActiveRoom={() => {
              setSelectedRoomCategory('cbse_boards');
              setPeerPresenceMode('live');
            }}
          />
        </main>

        {/* Real-time Presence Toast */}
        {activityToast && (
          <div className="absolute bottom-24 left-6 z-40 bg-[#0d1633]/95 backdrop-blur-xl border border-purple-500/50 px-4 py-2.5 rounded-2xl text-xs font-semibold text-purple-100 shadow-2xl shadow-purple-950 flex items-center space-x-2 animate-in slide-in-from-bottom-3 duration-200">
            <Radio size={14} className="text-purple-400 animate-pulse shrink-0" />
            <span>{activityToast}</span>
          </div>
        )}

        {/* Focus & Daily Goals Side Panel */}
        <FocusPanel
          isOpen={isFocusPanelOpen}
          onToggleOpen={() => setIsFocusPanelOpen((prev) => !prev)}
          selectedSubject="General Studies"
        />
      </div>

      {/* ========================================================================= */}
      {/* 3. HARDWARE & SILENT ACCOUNTABILITY CONTROLS DOCK */}
      {/* ========================================================================= */}
      <HardwareControls
        isCameraOn={isCameraOn}
        onToggleCamera={handleToggleCamera}
        onLeaveRoom={handleLeave}
        isLoFiPlaying={isLoFiPlaying}
        onToggleLoFi={handleToggleLoFi}
        loFiVolume={loFiVolume}
        onChangeLoFiVolume={handleChangeLoFiVolume}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        layoutMode={layoutMode}
        onToggleLayout={() =>
          setLayoutMode((prev) => (prev === 'grid' ? 'spotlight' : 'grid'))
        }
        cameraError={cameraError}
      />

      {/* Hidden Lo-Fi Audio Player */}
      <audio
        ref={audioRef}
        src="https://stream.zeno.fm/f3wvbbqmdg8uv"
        preload="none"
        crossOrigin="anonymous"
        onPlay={() => setIsLoFiPlaying(true)}
        onPause={() => setIsLoFiPlaying(false)}
        onError={() => setIsLoFiPlaying(false)}
      />
    </div>
  );
};
