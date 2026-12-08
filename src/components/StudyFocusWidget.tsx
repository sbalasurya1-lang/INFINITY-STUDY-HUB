import React, { useState, useEffect, useRef } from 'react';
import {
  Clock,
  Music,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Coffee,
  Brain,
  Headphones,
  Maximize2,
  Minimize2,
  Move,
  X,
} from 'lucide-react';
import { useGamification } from '../context/GamificationContext';

export interface StudyFocusWidgetProps {
  onOpenDashboard?: () => void;
}

type TimerMode = 'focus' | 'short_break' | 'long_break';

interface LoFiTrack {
  id: string;
  title: string;
  vibe: string;
  streamUrl: string;
}

const LOFI_TRACKS: LoFiTrack[] = [
  {
    id: '1',
    title: '24/7 Lo-Fi Study Beats',
    vibe: 'Warm Rhodes, Chillhop & Soft Pulse',
    streamUrl: 'https://stream.zeno.fm/f3wvbbqmdg8uv',
  },
  {
    id: '2',
    title: 'Monsoon Study Rain',
    vibe: 'Deep Calming Rain & Lo-Fi Beats',
    streamUrl: 'https://stream.zeno.fm/0r0xa792kwzuv',
  },
  {
    id: '3',
    title: 'Cosmic Deep Space Focus',
    vibe: 'Ethereal Ambient Float & Alpha Waves',
    streamUrl: 'https://stream.zeno.fm/75h28q4ub38uv',
  },
  {
    id: '4',
    title: 'Cozy Library & Cafe Ambient',
    vibe: 'Warm Acoustic & Gentle Background Hum',
    streamUrl: 'https://stream.zeno.fm/4wf7k8m1238uv',
  },
  {
    id: '5',
    title: 'Midnight Scholar Chill',
    vibe: 'Late Night Chill & Mental Clarity',
    streamUrl: 'https://stream.zeno.fm/f3wvbbqmdg8uv',
  },
];

export const StudyFocusWidget: React.FC<StudyFocusWidgetProps> = () => {
  const { addXp, playCelebrationSound } = useGamification();

  // Widget state: 'closed' (pill) | 'compact' (mini bar) | 'full' (expanded card)
  const [viewMode, setViewMode] = useState<'closed' | 'compact' | 'full'>('closed');
  const [activeTab, setActiveTab] = useState<'timer' | 'lofi'>('timer');

  // Dragging state
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 20, y: 80 }); // relative to bottom-right
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragRef = useRef<{ startX: number; startY: number; initialX: number; initialY: number }>({
    startX: 0,
    startY: 0,
    initialX: 20,
    initialY: 80,
  });

  // Pomodoro state
  const [timerMode, setTimerMode] = useState<TimerMode>('focus');
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedSessions, setCompletedSessions] = useState<number>(0);

  // HTML5 Audio element state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingMusic, setIsPlayingMusic] = useState<boolean>(false);
  const [selectedTrackIndex, setSelectedTrackIndex] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.7);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const timerIntervalRef = useRef<any>(null);

  const timerPresets = {
    focus: 25 * 60,
    short_break: 5 * 60,
    long_break: 15 * 60,
  };

  // Switch timer mode
  const handleSelectMode = (mode: TimerMode) => {
    setTimerMode(mode);
    setTimeLeft(timerPresets[mode]);
    setIsRunning(false);
  };

  // Timer Tick Effect
  useEffect(() => {
    if (isRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            setIsRunning(false);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isRunning, timerMode]);

  // Handle completion
  const handleTimerComplete = () => {
    try {
      playCelebrationSound();
    } catch {}

    if (timerMode === 'focus') {
      const newCount = completedSessions + 1;
      setCompletedSessions(newCount);
      addXp(30, `focus_pomodoro_${Date.now()}_${newCount}:Completed 25-Min Pomodoro Focus Block (#${newCount})`);
      setTimerMode('short_break');
      setTimeLeft(timerPresets.short_break);
    } else {
      setTimerMode('focus');
      setTimeLeft(timerPresets.focus);
    }
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setTimeLeft(timerPresets[timerMode]);
  };

  const handleStartTimer = () => {
    setIsRunning(true);
    // Automatically shrink to convenient mini bar when timer starts
    setTimeout(() => {
      setViewMode('compact');
    }, 400);
  };

  const handlePauseTimer = () => {
    setIsRunning(false);
  };

  // HTML5 Audio stream controls
  const handleToggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlayingMusic) {
      audioRef.current.pause();
      setIsPlayingMusic(false);
    } else {
      const currentTrack = LOFI_TRACKS[selectedTrackIndex];
      if (!audioRef.current.src || !audioRef.current.src.includes(currentTrack.streamUrl)) {
        audioRef.current.src = currentTrack.streamUrl;
      }
      audioRef.current.volume = isMuted ? 0 : volume;
      audioRef.current
        .play()
        .then(() => {
          setIsPlayingMusic(true);
          // Automatically shrink to convenient mini bar when music starts
          setTimeout(() => {
            setViewMode('compact');
          }, 500);
        })
        .catch((err) => {
          console.warn('Playback error or browser autoplay policy notice:', err);
          setIsPlayingMusic(false);
        });
    }
  };

  const handleSelectTrack = (index: number) => {
    setSelectedTrackIndex(index);
    if (!audioRef.current) return;
    const track = LOFI_TRACKS[index];
    audioRef.current.src = track.streamUrl;
    audioRef.current.volume = isMuted ? 0 : volume;
    if (isPlayingMusic) {
      audioRef.current
        .play()
        .then(() => {
          setIsPlayingMusic(true);
        })
        .catch((err) => {
          console.warn('Playback error:', err);
          setIsPlayingMusic(false);
        });
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : newVol;
    }
  };

  const handleToggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    if (audioRef.current) {
      audioRef.current.volume = nextMute ? 0 : volume;
    }
  };

  // Dragging handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = dragRef.current.startX - e.clientX;
      const deltaY = dragRef.current.startY - e.clientY;
      setPosition({
        x: Math.max(10, Math.min(window.innerWidth - 320, dragRef.current.initialX + deltaX)),
        y: Math.max(10, Math.min(window.innerHeight - 400, dragRef.current.initialY + deltaY)),
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        try {
          audioRef.current.pause();
        } catch {}
      }
    };
  }, []);

  // Format MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Circular SVG progress for Pomodoro
  const totalPresetSeconds = timerPresets[timerMode];
  const progressRatio = timeLeft / totalPresetSeconds;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  return (
    <div
      id="study-focus-widget-trigger"
      className="fixed z-40 select-none transition-all duration-200"
      style={{ right: `${position.x}px`, bottom: `${position.y}px` }}
    >
      {/* 1. COLLAPSED FLOATING PILL BUTTON */}
      {viewMode === 'closed' && (
        <button
          onClick={() => setViewMode('compact')}
          className="flex items-center space-x-2.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-purple-900/90 via-[#0f1837]/95 to-indigo-900/90 hover:from-purple-800 hover:to-indigo-800 border border-purple-500/60 shadow-2xl backdrop-blur-xl text-white transition-all transform hover:scale-105 active:scale-95 group cursor-pointer"
          title="Open Study Focus Widget (Pomodoro & Lo-Fi Study Beats)"
        >
          <div className="relative flex items-center justify-center">
            <Clock size={16} className={`text-pink-400 ${isRunning ? 'animate-spin-slow' : ''}`} />
            {isRunning && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-pink-400 animate-ping" />
            )}
          </div>
          <span className="text-xs font-black tracking-wider text-purple-100">
            {formatTime(timeLeft)}
          </span>
          <div className="w-px h-4 bg-purple-700/60" />
          <div className="flex items-center space-x-1 text-cyan-300 text-xs font-bold">
            <Headphones size={14} className={isPlayingMusic ? 'text-cyan-400 animate-bounce' : ''} />
            <span className="text-[10px] hidden sm:inline">
              {isPlayingMusic ? 'Playing' : 'Lo-Fi'}
            </span>
          </div>
        </button>
      )}

      {/* 2. COMPACT FLOATING MINI BAR (Convenient, non-intrusive player bar) */}
      {viewMode === 'compact' && (
        <div className="flex items-center bg-[#0a1127]/95 backdrop-blur-2xl border border-purple-500/60 rounded-full py-1.5 px-3 shadow-[0_8px_32px_rgba(0,0,0,0.7)] text-white gap-2.5 animate-in zoom-in-95 duration-150">
          {/* Drag grip */}
          <div
            onMouseDown={handleMouseDown}
            className="cursor-move p-1 text-purple-400 hover:text-white"
            title="Drag Mini Bar"
          >
            <Move size={12} />
          </div>

          {/* Pomodoro Timer Mini Controls */}
          <div className="flex items-center space-x-1.5 pl-0.5 pr-2 border-r border-purple-800/80">
            <button
              onClick={isRunning ? handlePauseTimer : handleStartTimer}
              className={`p-1.5 rounded-full transition cursor-pointer text-white ${
                isRunning
                  ? 'bg-amber-600 hover:bg-amber-500 shadow-sm shadow-amber-900/50'
                  : 'bg-pink-600 hover:bg-pink-500 shadow-sm shadow-pink-900/50'
              }`}
              title={isRunning ? 'Pause Timer' : 'Start Focus Timer'}
            >
              {isRunning ? <Pause size={11} /> : <Play size={11} className="ml-0.5" />}
            </button>
            <div className="flex flex-col">
              <span className="text-xs font-black tracking-wider text-pink-200">
                {formatTime(timeLeft)}
              </span>
              <span className="text-[8px] text-purple-400 font-bold uppercase -mt-0.5">
                {timerMode === 'focus' ? 'Focus' : 'Break'}
              </span>
            </div>
            <button
              onClick={handleResetTimer}
              className="p-1 text-purple-400 hover:text-white transition cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw size={11} />
            </button>
          </div>

          {/* Lo-Fi Beats Mini Controls */}
          <div className="flex items-center space-x-1.5 pr-1.5">
            <button
              onClick={handleToggleMusic}
              className={`p-1.5 rounded-full transition cursor-pointer text-white ${
                isPlayingMusic
                  ? 'bg-cyan-600 hover:bg-cyan-500 shadow-sm shadow-cyan-900/50 animate-pulse'
                  : 'bg-indigo-700 hover:bg-indigo-600'
              }`}
              title={isPlayingMusic ? 'Pause Lo-Fi Music' : 'Play Lo-Fi Music'}
            >
              {isPlayingMusic ? <Pause size={11} /> : <Headphones size={11} />}
            </button>
            <div className="flex flex-col max-w-[90px] sm:max-w-[120px] overflow-hidden">
              <span className="text-[11px] font-bold text-cyan-200 truncate">
                {LOFI_TRACKS[selectedTrackIndex].title.split(' ')[0]} Beats
              </span>
              <span className="text-[8px] text-purple-400 truncate -mt-0.5">
                {isPlayingMusic ? 'Playing' : 'Paused'}
              </span>
            </div>
          </div>

          {/* Quick Expand & Minimize Actions */}
          <div className="flex items-center space-x-1 border-l border-purple-800/80 pl-1.5">
            <button
              onClick={() => setViewMode('full')}
              className="p-1.5 rounded-lg bg-purple-900/60 hover:bg-purple-800 text-purple-200 hover:text-white transition cursor-pointer"
              title="Expand to Full Controls"
            >
              <Maximize2 size={12} />
            </button>
            <button
              onClick={() => setViewMode('closed')}
              className="p-1.5 rounded-lg hover:bg-purple-950 text-purple-400 hover:text-white transition cursor-pointer"
              title="Minimize to Pill"
            >
              <X size={12} />
            </button>
          </div>
        </div>
      )}

      {/* 3. EXPANDED DRAGGABLE GLASSMORPHIC WIDGET */}
      {viewMode === 'full' && (
        <div className="w-80 bg-[#0a1127]/95 backdrop-blur-2xl border border-purple-500/50 rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] overflow-hidden text-white animate-in zoom-in-95 duration-150">
          {/* Draggable Title Header */}
          <div
            onMouseDown={handleMouseDown}
            className="flex items-center justify-between px-4 py-3 bg-[#101937]/90 border-b border-purple-800/60 cursor-move"
          >
            <div className="flex items-center space-x-2">
              <Move size={14} className="text-purple-400" />
              <span className="text-xs font-black bg-gradient-to-r from-pink-300 to-cyan-300 bg-clip-text text-transparent">
                Study Focus & Beats 🎧
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setViewMode('compact')}
                className="px-2 py-0.5 rounded-lg bg-purple-900/70 hover:bg-purple-800 text-purple-300 hover:text-white text-[10px] font-bold transition cursor-pointer flex items-center gap-1"
                title="Shrink to convenient mini bar"
              >
                <Minimize2 size={11} />
                <span>Mini Bar</span>
              </button>
              <button
                onClick={() => setViewMode('closed')}
                className="p-1 rounded-lg text-purple-300 hover:text-white hover:bg-purple-800/50 transition cursor-pointer"
                title="Close"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Tab Selector */}
          <div className="grid grid-cols-2 p-1.5 bg-[#0c132b] border-b border-purple-900/50 text-xs font-bold">
            <button
              onClick={() => setActiveTab('timer')}
              className={`py-1.5 rounded-xl transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                activeTab === 'timer'
                  ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-md'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <Clock size={13} />
              <span>Pomodoro ({completedSessions})</span>
            </button>
            <button
              onClick={() => setActiveTab('lofi')}
              className={`py-1.5 rounded-xl transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                activeTab === 'lofi'
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <Headphones size={13} />
              <span>Lo-Fi Player</span>
            </button>
          </div>

          {/* TAB 1: POMODORO TIMER */}
          {activeTab === 'timer' && (
            <div className="p-5 flex flex-col items-center space-y-4">
              {/* Presets */}
              <div className="flex items-center gap-1.5 bg-purple-950/70 p-1 rounded-xl border border-purple-800/40 text-[11px] font-bold">
                <button
                  onClick={() => handleSelectMode('focus')}
                  className={`px-3 py-1 rounded-lg transition ${
                    timerMode === 'focus' ? 'bg-pink-600 text-white shadow-sm' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  25m Focus
                </button>
                <button
                  onClick={() => handleSelectMode('short_break')}
                  className={`px-3 py-1 rounded-lg transition ${
                    timerMode === 'short_break' ? 'bg-cyan-600 text-white shadow-sm' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  5m Break
                </button>
                <button
                  onClick={() => handleSelectMode('long_break')}
                  className={`px-3 py-1 rounded-lg transition ${
                    timerMode === 'long_break' ? 'bg-amber-600 text-white shadow-sm' : 'text-purple-300 hover:text-white'
                  }`}
                >
                  15m Rest
                </button>
              </div>

              {/* Circular SVG Countdown Ring */}
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
                  {/* Background Ring */}
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    stroke="rgba(255, 255, 255, 0.08)"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  {/* Progress Ring */}
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    stroke={
                      timerMode === 'focus'
                        ? '#ec4899'
                        : timerMode === 'short_break'
                        ? '#06b6d4'
                        : '#f59e0b'
                    }
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-500 ease-out"
                  />
                </svg>

                {/* Inner Time Display */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-black tracking-wider text-white">
                    {formatTime(timeLeft)}
                  </span>
                  <span className="text-[10px] font-bold text-purple-300 uppercase tracking-widest mt-0.5">
                    {timerMode === 'focus'
                      ? 'Deep Focus'
                      : timerMode === 'short_break'
                      ? 'Short Break'
                      : 'Rest Interval'}
                  </span>
                </div>
              </div>

              {/* Play / Pause / Reset Controls */}
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleResetTimer}
                  className="p-2.5 rounded-full bg-purple-950/80 hover:bg-purple-900 text-purple-300 hover:text-white border border-purple-800 transition active:scale-95 cursor-pointer"
                  title="Reset Timer"
                >
                  <RotateCcw size={16} />
                </button>

                <button
                  onClick={isRunning ? handlePauseTimer : handleStartTimer}
                  className={`px-6 py-2.5 rounded-full font-black text-xs text-white flex items-center space-x-2 shadow-lg transition transform active:scale-95 cursor-pointer ${
                    isRunning
                      ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-900/50'
                      : 'bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:brightness-110 shadow-purple-900/50'
                  }`}
                >
                  {isRunning ? (
                    <>
                      <Pause size={15} />
                      <span>Pause Session</span>
                    </>
                  ) : (
                    <>
                      <Play size={15} />
                      <span>Start Focus</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-[10px] font-bold text-purple-400 flex items-center gap-1">
                <Sparkles size={12} className="text-amber-400" />
                <span>Earn +30 XP for each completed 25-min interval!</span>
              </div>
            </div>
          )}

          {/* TAB 2: LO-FI PLAYER */}
          {activeTab === 'lofi' && (
            <div className="p-4 space-y-3.5">
              {/* Active Track Banner */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-indigo-950/90 to-purple-950/90 border border-purple-700/50 flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    <h4 className="text-xs font-black text-white truncate">
                      {LOFI_TRACKS[selectedTrackIndex].title}
                    </h4>
                  </div>
                  <p className="text-[10px] text-purple-300 truncate mt-0.5">
                    {LOFI_TRACKS[selectedTrackIndex].vibe}
                  </p>
                </div>

                <button
                  onClick={handleToggleMusic}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-white transition active:scale-95 cursor-pointer shrink-0 ml-2 ${
                    isPlayingMusic
                      ? 'bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-900/50'
                      : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-900/50'
                  }`}
                >
                  {isPlayingMusic ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
                </button>
              </div>

              {/* Volume Slider */}
              <div className="flex items-center space-x-2 bg-purple-950/60 p-2 rounded-xl border border-purple-800/40">
                <button
                  onClick={handleToggleMute}
                  className="text-purple-300 hover:text-white transition"
                >
                  {isMuted || volume === 0 ? <VolumeX size={14} /> : <Volume2 size={14} />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 rounded-lg bg-purple-900"
                />
                <span className="text-[10px] font-bold text-purple-300 w-7 text-right">
                  {isMuted ? '0%' : `${Math.round(volume * 100)}%`}
                </span>
              </div>

              {/* Track Playlist */}
              <div className="space-y-1.5 max-h-36 overflow-y-auto no-scrollbar">
                {LOFI_TRACKS.map((t, idx) => (
                  <button
                    key={t.id}
                    onClick={() => handleSelectTrack(idx)}
                    className={`w-full p-2 rounded-xl text-left text-xs transition flex items-center justify-between cursor-pointer ${
                      selectedTrackIndex === idx
                        ? 'bg-purple-800/70 border border-cyan-400/60 text-white font-bold'
                        : 'bg-purple-950/40 hover:bg-purple-900/40 text-purple-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2 truncate">
                      <Music size={12} className={selectedTrackIndex === idx ? 'text-cyan-400' : ''} />
                      <span className="truncate">{t.title}</span>
                    </div>
                    <span className="text-[9px] text-purple-400 uppercase shrink-0">
                      {selectedTrackIndex === idx && isPlayingMusic ? 'Playing' : 'Select'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hidden Persistent Audio Tag for 24/7 Lo-Fi Streams */}
      <audio
        ref={audioRef}
        src={LOFI_TRACKS[selectedTrackIndex].streamUrl}
        preload="metadata"
        crossOrigin="anonymous"
        onPlay={() => setIsPlayingMusic(true)}
        onPause={() => setIsPlayingMusic(false)}
        onError={() => setIsPlayingMusic(false)}
      />
    </div>
  );
};
