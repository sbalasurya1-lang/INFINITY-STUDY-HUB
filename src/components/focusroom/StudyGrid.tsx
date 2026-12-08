import React, { useRef, useEffect } from 'react';
import {
  Video,
  VideoOff,
  MicOff,
  Sparkles,
  Flame,
  Clock,
  BookOpen,
  MapPin,
  CheckCircle,
  User,
  ShieldCheck,
} from 'lucide-react';
import { PeerStudent } from './types';
import { UserProfile } from '../../types';

interface StudyGridProps {
  user: UserProfile;
  isCameraOn: boolean;
  localStream: MediaStream | null;
  cameraError: string | null;
  peers: PeerStudent[];
  layoutMode: 'grid' | 'spotlight';
  selectedCategoryName: string;
  onJoinActiveRoom?: () => void;
}

export const StudyGrid: React.FC<StudyGridProps> = ({
  user,
  isCameraOn,
  localStream,
  cameraError,
  peers,
  layoutMode,
  selectedCategoryName,
  onJoinActiveRoom,
}) => {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);

  // Bind local stream to video element
  useEffect(() => {
    if (localVideoRef.current && localStream && isCameraOn) {
      localVideoRef.current.srcObject = localStream;
      localVideoRef.current.play().catch(() => {});
    } else if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
  }, [localStream, isCameraOn]);

  const studentName = user.name || user.studentEmail?.split('@')[0] || 'You (Scholar)';
  const avatarUrl =
    user.picture ||
    (user.email ? `https://unavatar.io/${encodeURIComponent(user.email.trim())}` : '');

  const hasPeers = peers && peers.length > 0;

  return (
    <div className="w-full h-full flex flex-col justify-start">
      {/* Dynamic Grid Layout */}
      <div
        id="study-grid-container"
        className={`w-full p-2 sm:p-4 transition-all duration-300 ${
          !hasPeers
            ? 'flex flex-col items-center justify-center max-w-4xl mx-auto'
            : layoutMode === 'spotlight'
            ? 'flex flex-col lg:flex-row gap-3 sm:gap-4'
            : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 auto-rows-fr'
        }`}
      >
        {/* ========================================================================= */}
        {/* 1. LOCAL USER VIDEO CARD (ALWAYS SHOWN) */}
        {/* ========================================================================= */}
        <div
          className={`relative bg-[#0f162e]/90 backdrop-blur-xl rounded-2xl sm:rounded-3xl border-2 overflow-hidden shadow-2xl transition-all duration-300 flex flex-col group ${
            !hasPeers
              ? 'w-full min-h-[320px] sm:min-h-[420px] max-w-2xl border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.2)]'
              : layoutMode === 'spotlight'
              ? 'lg:flex-[2] min-h-[320px] sm:min-h-[420px]'
              : 'min-h-[200px] sm:min-h-[220px]'
          } ${
            isCameraOn
              ? 'border-cyan-400/60 shadow-[0_0_25px_rgba(34,211,238,0.25)]'
              : 'border-purple-500/30'
          }`}
        >
          {/* Ambient Top Glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Video feed or Camera Off Placeholder */}
          <div className="relative flex-1 w-full bg-slate-950 flex items-center justify-center overflow-hidden">
            {isCameraOn && localStream ? (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover -scale-x-100" // Mirror local webcam
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center space-y-3 select-none">
                <div className="relative">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={studentName}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-cyan-400 shadow-lg"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(studentName)}`;
                      }}
                    />
                  ) : (
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center text-white text-3xl font-black shadow-lg">
                      {studentName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="absolute -bottom-1 -right-1 p-2 rounded-full bg-rose-600 text-white border-2 border-[#0f162e] shadow">
                    <VideoOff size={13} />
                  </div>
                </div>

                <div>
                  <p className="text-sm sm:text-base font-black text-white">{studentName}</p>
                  <p className="text-xs text-purple-300/80 font-medium mt-0.5">
                    {cameraError ? cameraError : 'Camera is muted. You are in silent body-doubling mode.'}
                  </p>
                </div>
              </div>
            )}

            {/* Top Overlays */}
            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
              {/* Host / You Badge */}
              <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-cyan-400/50 text-[10px] font-black text-cyan-300 shadow">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>You ({user.grade || 'Scholar'})</span>
              </div>

              {/* Hardware Status Pills */}
              <div className="flex items-center space-x-1">
                <div
                  className={`p-1.5 rounded-full backdrop-blur-md text-[10px] shadow ${
                    isCameraOn
                      ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/50'
                      : 'bg-rose-950/80 text-rose-300 border border-rose-500/50'
                  }`}
                  title={isCameraOn ? 'Camera Active' : 'Camera Off'}
                >
                  {isCameraOn ? <Video size={12} /> : <VideoOff size={12} />}
                </div>
                <div
                  className="p-1.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-500/50 backdrop-blur-md shadow"
                  title="Microphone Strictly Muted (Silent Study Policy)"
                >
                  <MicOff size={12} />
                </div>
              </div>
            </div>

            {/* Bottom Card Bar */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#070d1f]/95 via-[#070d1f]/80 to-transparent p-3 sm:p-4 flex items-center justify-between text-white pointer-events-none">
              <div className="flex items-center space-x-2">
                <span className="text-xs sm:text-sm font-black truncate max-w-[140px] sm:max-w-[200px]">
                  {studentName}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-purple-900/60 border border-purple-700/40 text-purple-200 font-semibold">
                  {selectedCategoryName}
                </span>
              </div>

              <div className="flex items-center space-x-1 text-amber-300 text-[10px] sm:text-xs font-black">
                <Flame size={13} className="fill-amber-400 text-amber-400 animate-pulse" />
                <span>{user.streak || 1}d streak</span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. IF NO STUDENTS ARE IN THE ROOM: SHOW SOLO FLOW STATUS (NO FAKE PEERS) */}
        {/* ========================================================================= */}
        {!hasPeers && (
          <div className="w-full max-w-2xl mt-4 p-4 rounded-2xl bg-[#0d1633]/80 border border-purple-800/60 backdrop-blur-xl text-center flex flex-col items-center space-y-2.5 shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center space-x-2 text-cyan-300 text-xs font-black uppercase tracking-wider">
              <User size={14} className="text-cyan-400" />
              <span>Solo Focus Sanctuary Active</span>
            </div>
            <p className="text-xs text-purple-200/90 leading-relaxed max-w-lg">
              There are no other students currently in this room. You have the entire sanctum to yourself for distraction-free deep study!
            </p>
            {onJoinActiveRoom && (
              <button
                type="button"
                onClick={onJoinActiveRoom}
                className="mt-1 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white text-xs font-black shadow-lg shadow-purple-900/40 hover:scale-105 active:scale-95 transition cursor-pointer flex items-center space-x-2"
              >
                <Sparkles size={14} />
                <span>Join a Room With Live Students</span>
              </button>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. IF STUDENTS ARE THERE: DEFINITELY SHOW ALL OF THEM (LIKE STUDYSTREAM) */}
        {/* ========================================================================= */}
        {hasPeers &&
          peers.map((peer) => (
            <div
              key={peer.id}
              className={`relative bg-[#0f162e]/90 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-purple-500/30 hover:border-purple-400/70 overflow-hidden shadow-xl transition-all duration-300 flex flex-col group min-h-[200px] sm:min-h-[220px] ${
                layoutMode === 'spotlight' ? 'lg:flex-1' : ''
              }`}
            >
              {/* Peer Simulated Video / Canvas Loop Area */}
              <div className="relative flex-1 w-full bg-slate-950 flex items-center justify-center overflow-hidden">
                
                {/* Animated Study Ambiance Visualizer */}
                <div className={`absolute inset-0 bg-gradient-to-br ${peer.colorTheme} opacity-40 group-hover:opacity-60 transition-opacity`} />
                
                {/* Subtle floating particle shimmer */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(69, 100, 201,0.2),rgba(0,0,0,0.8))]" />

                {/* Peer Avatar & Live Status Animation */}
                <div className="relative z-10 flex flex-col items-center justify-center p-4 text-center space-y-2">
                  <div className="relative">
                    <img
                      src={peer.avatar}
                      alt={peer.name}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-purple-400/80 shadow-md group-hover:scale-105 transition-transform"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(peer.name)}`;
                      }}
                    />

                    {/* Status Dot */}
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#0f162e] shadow" />
                  </div>

                  <div>
                    <p className="text-xs sm:text-sm font-black text-white flex items-center justify-center space-x-1">
                      <span>{peer.name}</span>
                      <span className="text-xs" title={peer.country}>{peer.flag}</span>
                    </p>
                    <p className="text-[10px] text-purple-200/90 font-semibold bg-purple-950/70 border border-purple-800/50 px-2 py-0.5 rounded-full mt-1 inline-block">
                      📖 {peer.studyGoal}
                    </p>
                  </div>
                </div>

                {/* Top Badges */}
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none z-20">
                  {/* Study Mode Pill */}
                  <div className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-purple-500/40 text-[9px] font-bold text-purple-200 shadow">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{peer.status}</span>
                  </div>

                  {/* Hardware Status (Webcam Active, Mic Silent) */}
                  <div className="flex items-center space-x-1">
                    <div
                      className="p-1.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 backdrop-blur-md shadow"
                      title="Peer Webcam Streaming"
                    >
                      <Video size={11} />
                    </div>
                    <div
                      className="p-1.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-500/40 backdrop-blur-md shadow"
                      title="Mic Silent"
                    >
                      <MicOff size={11} />
                    </div>
                  </div>
                </div>

                {/* Bottom Card Bar */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#070d1f]/95 via-[#070d1f]/80 to-transparent p-2.5 sm:p-3 flex items-center justify-between text-white pointer-events-none z-20">
                  <div className="flex items-center space-x-1.5 text-[10px] text-purple-300 font-medium">
                    <Clock size={11} className="text-cyan-400" />
                    <span>{peer.focusMinutes}m focused</span>
                  </div>

                  <div className="flex items-center space-x-1 text-amber-300 text-[10px] font-black">
                    <Flame size={11} className="fill-amber-400 text-amber-400" />
                    <span>{peer.streak}d streak</span>
                  </div>
                </div>

                {/* HOVER OVERLAY (Detailed Body-Doubling Information) */}
                <div className="absolute inset-0 bg-[#091027]/95 backdrop-blur-md p-4 flex flex-col justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-30 pointer-events-none">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between border-b border-purple-800/50 pb-2">
                      <span className="text-xs font-black text-white flex items-center space-x-1">
                        <span>{peer.name}</span>
                        <span>{peer.flag}</span>
                      </span>
                      <span className="text-[10px] text-purple-300 font-semibold">{peer.country}</span>
                    </div>

                    <div className="space-y-1 text-[11px] text-purple-200">
                      <div className="flex items-center space-x-1.5">
                        <BookOpen size={12} className="text-pink-400" />
                        <span className="font-semibold text-white">Subject:</span>
                        <span>{peer.subject}</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <Sparkles size={12} className="text-amber-400" />
                        <span className="font-semibold text-white">Focus Target:</span>
                        <span className="text-cyan-300 font-medium">{peer.studyGoal}</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <Clock size={12} className="text-emerald-400" />
                        <span className="font-semibold text-white">Current Session:</span>
                        <span>{peer.focusMinutes} mins silent study</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-purple-800/50 flex items-center justify-between text-[10px]">
                    <div className="flex items-center space-x-1 text-emerald-400 font-bold">
                      <ShieldCheck size={12} />
                      <span>Silent Accountability</span>
                    </div>
                    <span className="text-amber-300 font-bold">🔥 {peer.streak} Day Streak</span>
                  </div>
                </div>

              </div>
            </div>
          ))}
      </div>
    </div>
  );
};
