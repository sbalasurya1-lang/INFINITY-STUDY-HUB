import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Flame,
  Coffee,
  BedDouble,
  Sliders,
  Volume2,
  VolumeX,
  Sparkles,
  Tag,
  CheckCircle2,
  Zap,
  Plus
} from 'lucide-react';
import { PomodoroMode, PomodoroSettings, PomodoroLogEntry, DailyTask } from '../../types';
import { playCelebrationSound } from '../../utils/confettiAndSound';
import { ConfettiEffect } from './ConfettiEffect';

interface PomodoroTimerProps {
  settings: PomodoroSettings;
  onUpdateSettings: (newSettings: PomodoroSettings) => void;
  onSessionComplete: (log: PomodoroLogEntry) => void;
  activeSubject: string;
  onChangeSubject: (subject: string) => void;
}

export const PomodoroTimer: React.FC<PomodoroTimerProps> = ({
  settings,
  onUpdateSettings,
  onSessionComplete,
  activeSubject,
  onChangeSubject,
}) => {
  const [mode, setMode] = useState<PomodoroMode>('focus');
  const [timeLeft, setTimeLeft] = useState<number>(settings.focusDuration * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedInCycle, setCompletedInCycle] = useState<number>(0);
  const [currentCycle, setCurrentCycle] = useState<number>(1);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [draftSettings, setDraftSettings] = useState<PomodoroSettings>(settings);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);

  // Daily Tasks & Goal Ledger State
  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>(() => {
    try {
      const raw = localStorage.getItem('infinity_table_daily_tasks') || localStorage.getItem('carmelites_table_daily_tasks');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [
      { id: 't-1', title: 'Complete NCERT Exercise 3.2 Problem 1-8', subject: 'Mathematics', completed: false, createdAt: Date.now() - 3600000 },
      { id: 't-2', title: 'Revise Chemical Reactions & Balancing Equations', subject: 'Science', completed: false, createdAt: Date.now() - 1800000 }
    ];
  });
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Persist Daily Tasks to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('infinity_table_daily_tasks', JSON.stringify(dailyTasks));
    } catch (e) {}
  }, [dailyTasks]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask: DailyTask = {
      id: 'task-' + Date.now(),
      title: newTaskTitle.trim(),
      completed: false,
      createdAt: Date.now()
    };
    setDailyTasks(prev => [newTask, ...prev]);
    setNewTaskTitle('');
  };

  const handleToggleTask = (id: string) => {
    setDailyTasks(prev =>
      prev.map(t => {
        if (t.id === id) {
          const nextState = !t.completed;
          if (nextState) {
            playCelebrationSound();
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 3000);
          }
          return {
            ...t,
            completed: nextState,
            completedAt: nextState ? Date.now() : undefined
          };
        }
        return t;
      })
    );
  };

  const handleDeleteTask = (id: string) => {
    setDailyTasks(prev => prev.filter(t => t.id !== id));
  };

  const timerRef = useRef<number | null>(null);
  const audioTickRef = useRef<AudioContext | null>(null);

  // Helper to get total duration for current mode
  const getTotalDuration = (targetMode: PomodoroMode): number => {
    switch (targetMode) {
      case 'focus':
        return settings.focusDuration * 60;
      case 'short_break':
        return settings.shortBreakDuration * 60;
      case 'long_break':
        return settings.longBreakDuration * 60;
    }
  };

  // Sync timeLeft when duration setting changes while timer is paused
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft(getTotalDuration(mode));
    }
  }, [settings.focusDuration, settings.shortBreakDuration, settings.longBreakDuration, mode]);

  // Audio Context for mechanical clock ticking sound
  const playTickSound = () => {
    if (!settings.tickingSound) return;
    try {
      if (!audioTickRef.current) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) audioTickRef.current = new AudioCtx();
      }
      const ctx = audioTickRef.current;
      if (ctx && ctx.state === 'running') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.03);

        gain.gain.setValueAtTime(0.04 * (settings.soundVolume || 0.5), ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.04);
      }
    } catch (e) {}
  };

  // Main Timer Interval Loop
  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSessionFinished();
            return 0;
          }
          if (settings.tickingSound && prev % 2 === 0) {
            playTickSound();
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning, mode, completedInCycle, settings, activeSubject]);

  // Trigger when countdown hits zero or user triggers finish
  const handleSessionFinished = (customMinutes?: number) => {
    setIsRunning(false);

    // Play celebration audio and show confetti
    if (settings.soundEnabled) {
      playCelebrationSound();
    }
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 5000);

    const sessionDuration = customMinutes !== undefined ? customMinutes : Math.round(getTotalDuration(mode) / 60);

    // Create session log entry
    const logEntry: PomodoroLogEntry = {
      id: 'pomodoro-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      timestamp: Date.now(),
      mode,
      durationMinutes: Math.max(1, sessionDuration),
      subject: activeSubject.trim() || (mode === 'focus' ? 'General Study' : 'Rest Break'),
      completed: true,
    };

    onSessionComplete(logEntry);

    // State machine transitions for Pomodoro cycle
    if (mode === 'focus') {
      const nextCompleted = completedInCycle + 1;
      setCompletedInCycle(nextCompleted);

      if (nextCompleted >= settings.cyclesBeforeLongBreak) {
        setMode('long_break');
        setTimeLeft(settings.longBreakDuration * 60);
        setCompletedInCycle(0);
        setCurrentCycle((c) => c + 1);
        if (settings.autoStartBreaks) setIsRunning(true);
      } else {
        setMode('short_break');
        setTimeLeft(settings.shortBreakDuration * 60);
        if (settings.autoStartBreaks) setIsRunning(true);
      }
    } else {
      setMode('focus');
      setTimeLeft(settings.focusDuration * 60);
      if (settings.autoStartFocus) setIsRunning(true);
    }
  };

  // Switch mode manually
  const handleSwitchMode = (newMode: PomodoroMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(getTotalDuration(newMode));
  };

  // Reset current timer
  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(getTotalDuration(mode));
  };

  // Skip to next session
  const handleSkip = () => {
    setIsRunning(false);
    if (mode === 'focus') {
      const nextCompleted = completedInCycle + 1;
      setCompletedInCycle(nextCompleted);
      if (nextCompleted >= settings.cyclesBeforeLongBreak) {
        setMode('long_break');
        setTimeLeft(settings.longBreakDuration * 60);
        setCompletedInCycle(0);
      } else {
        setMode('short_break');
        setTimeLeft(settings.shortBreakDuration * 60);
      }
    } else {
      setMode('focus');
      setTimeLeft(settings.focusDuration * 60);
    }
  };

  // Instant Test Session (useful for verifying instant updates)
  const handleInstantComplete = () => {
    handleSessionFinished(settings.focusDuration);
  };

  // Format time MM:SS
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // SVG Progress Ring calculations
  const totalDuration = getTotalDuration(mode);
  const progressRatio = totalDuration > 0 ? (totalDuration - timeLeft) / totalDuration : 0;
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progressRatio * circumference;

  // Theme color accents based on mode (Violet & Indigo Palette)
  const getModeStyles = () => {
    switch (mode) {
      case 'focus':
        return {
          strokeColor: '#6784e5', // Vivid Purple
          glowColor: 'rgba(103, 132, 229, 0.35)',
          badgeBg: 'bg-purple-500/20 text-purple-200 border-purple-400/40',
          activeTabBg: 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-700 text-white shadow-purple-900/50',
          cardBg: 'bg-[#101833]',
          icon: <Flame size={16} className="text-orange-400 animate-pulse fill-orange-400" />,
          title: 'Deep Focus Session',
        };
      case 'short_break':
        return {
          strokeColor: '#10b981', // Emerald Teal
          glowColor: 'rgba(16, 185, 129, 0.3)',
          badgeBg: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
          activeTabBg: 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-teal-900/50',
          cardBg: 'bg-[#0e152a]',
          icon: <Coffee size={16} className="text-emerald-400" />,
          title: 'Quick Rest & Hydrate',
        };
      case 'long_break':
        return {
          strokeColor: '#6366f1', // Indigo
          glowColor: 'rgba(99, 102, 241, 0.3)',
          badgeBg: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40',
          activeTabBg: 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-indigo-900/50',
          cardBg: 'bg-[#0e152d]',
          icon: <BedDouble size={16} className="text-indigo-400" />,
          title: 'Extended Rejuvenation',
        };
    }
  };

  const modeStyle = getModeStyles();

  // Save updated settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(draftSettings);
    setIsSettingsOpen(false);
  };

  // Direct duration change handlers
  const handleAdjustDuration = (targetMode: PomodoroMode, deltaMinutes: number) => {
    let newSettings = { ...settings };
    if (targetMode === 'focus') {
      const next = Math.max(1, Math.min(180, settings.focusDuration + deltaMinutes));
      newSettings.focusDuration = next;
      if (mode === 'focus' && !isRunning) {
        setTimeLeft(next * 60);
      }
    } else if (targetMode === 'short_break') {
      const next = Math.max(1, Math.min(60, settings.shortBreakDuration + deltaMinutes));
      newSettings.shortBreakDuration = next;
      if (mode === 'short_break' && !isRunning) {
        setTimeLeft(next * 60);
      }
    } else if (targetMode === 'long_break') {
      const next = Math.max(1, Math.min(120, settings.longBreakDuration + deltaMinutes));
      newSettings.longBreakDuration = next;
      if (mode === 'long_break' && !isRunning) {
        setTimeLeft(next * 60);
      }
    }
    onUpdateSettings(newSettings);
  };

  const handleSetExactDuration = (targetMode: PomodoroMode, minutes: number) => {
    const validMinutes = Math.max(1, minutes);
    let newSettings = { ...settings };
    if (targetMode === 'focus') {
      newSettings.focusDuration = validMinutes;
      if (mode === 'focus' && !isRunning) {
        setTimeLeft(validMinutes * 60);
      }
    } else if (targetMode === 'short_break') {
      newSettings.shortBreakDuration = validMinutes;
      if (mode === 'short_break' && !isRunning) {
        setTimeLeft(validMinutes * 60);
      }
    } else if (targetMode === 'long_break') {
      newSettings.longBreakDuration = validMinutes;
      if (mode === 'long_break' && !isRunning) {
        setTimeLeft(validMinutes * 60);
      }
    }
    onUpdateSettings(newSettings);
  };

  return (
    <div className="w-full flex flex-col items-center relative">
      {/* Top Mode Selector Tabs (Violet Theme) */}
      <div className="p-1.5 bg-[#0e152c] border border-purple-800/50 rounded-full shadow-inner flex items-center space-x-1.5 mb-5 max-w-md w-full justify-between">
        <button
          type="button"
          onClick={() => handleSwitchMode('focus')}
          className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
            mode === 'focus'
              ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-700 text-white shadow-md ring-1 ring-purple-400/50'
              : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
          }`}
        >
          <Flame size={14} className={mode === 'focus' ? 'text-orange-400 fill-orange-400' : 'text-purple-400'} />
          <span>Focus ({settings.focusDuration}m)</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchMode('short_break')}
          className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
            mode === 'short_break'
              ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md'
              : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
          }`}
        >
          <Coffee size={14} className={mode === 'short_break' ? 'text-white' : 'text-teal-400'} />
          <span>Short ({settings.shortBreakDuration}m)</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchMode('long_break')}
          className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
            mode === 'long_break'
              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
              : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
          }`}
        >
          <BedDouble size={14} className={mode === 'long_break' ? 'text-white' : 'text-indigo-400'} />
          <span>Long ({settings.longBreakDuration}m)</span>
        </button>
      </div>

      {/* Direct Duration Adjuster Bar */}
      <div className="w-full max-w-md bg-[#101833] border border-purple-800/40 rounded-2xl p-3 mb-6 shadow-md flex flex-col space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-purple-200 flex items-center space-x-1.5">
            <span>⏱️ Adjust Time:</span>
            <span className="text-amber-400 capitalize font-black">
              {mode === 'focus' ? 'Focus Time' : mode === 'short_break' ? 'Short Break' : 'Long Break'}
            </span>
          </span>
          <div className="flex items-center space-x-1.5 bg-[#0a1023] border border-purple-700/50 rounded-xl px-2 py-0.5 shadow-inner">
            <button
              type="button"
              onClick={() => handleAdjustDuration(mode, mode === 'short_break' ? -1 : -5)}
              className="w-5 h-5 rounded-lg bg-purple-900/50 hover:bg-purple-800 text-purple-200 font-black text-xs flex items-center justify-center transition active:scale-95 cursor-pointer"
              title="Decrease Time"
            >
              -
            </button>
            <span className="font-mono font-black text-xs text-white px-1 min-w-[36px] text-center">
              {mode === 'focus'
                ? settings.focusDuration
                : mode === 'short_break'
                ? settings.shortBreakDuration
                : settings.longBreakDuration}{' '}
              m
            </span>
            <button
              type="button"
              onClick={() => handleAdjustDuration(mode, mode === 'short_break' ? 1 : 5)}
              className="w-5 h-5 rounded-lg bg-purple-900/50 hover:bg-purple-800 text-purple-200 font-black text-xs flex items-center justify-center transition active:scale-95 cursor-pointer"
              title="Increase Time"
            >
              +
            </button>
          </div>
        </div>

        {/* Quick presets for active mode */}
        <div className="flex items-center space-x-1.5 overflow-x-auto py-0.5 text-[11px] no-scrollbar">
          <span className="text-[10px] uppercase font-bold text-purple-400 shrink-0">Presets:</span>
          {mode === 'focus' &&
            [15, 20, 25, 30, 45, 50, 60].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleSetExactDuration('focus', preset)}
                className={`px-2 py-0.5 rounded-lg font-bold transition shrink-0 cursor-pointer ${
                  settings.focusDuration === preset
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-[#0a122a] hover:bg-purple-900/40 text-purple-300 border border-purple-800/50'
                }`}
              >
                {preset}m
              </button>
            ))}

          {mode === 'short_break' &&
            [3, 5, 8, 10, 15].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleSetExactDuration('short_break', preset)}
                className={`px-2 py-0.5 rounded-lg font-bold transition shrink-0 cursor-pointer ${
                  settings.shortBreakDuration === preset
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-[#0a122a] hover:bg-teal-900/40 text-teal-300 border border-teal-800/50'
                }`}
              >
                {preset}m
              </button>
            ))}

          {mode === 'long_break' &&
            [10, 15, 20, 25, 30, 45].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleSetExactDuration('long_break', preset)}
                className={`px-2 py-0.5 rounded-lg font-bold transition shrink-0 cursor-pointer ${
                  settings.longBreakDuration === preset
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-[#0a122a] hover:bg-indigo-900/40 text-indigo-300 border border-indigo-800/50'
                }`}
              >
                {preset}m
              </button>
            ))}
        </div>
      </div>

      {/* Main Circular SVG Timer Card */}
      <div className={`relative w-full max-w-md p-8 rounded-[36px] border border-purple-800/40 shadow-2xl ${modeStyle.cardBg} flex flex-col items-center justify-center text-center transition-all duration-300`}>
        {/* Subtle Status Pill */}
        <div className={`inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-6 border ${modeStyle.badgeBg}`}>
          {modeStyle.icon}
          <span>{modeStyle.title}</span>
        </div>

        {/* SVG Progress Ring */}
        <div className="relative w-72 h-72 flex items-center justify-center my-2">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 280 280">
            {/* Background Track */}
            <circle
              cx="140"
              cy="140"
              r={radius}
              stroke="#192448"
              strokeWidth="12"
              fill="transparent"
            />
            {/* Animated Active Progress Track */}
            <circle
              cx="140"
              cy="140"
              r={radius}
              stroke={modeStyle.strokeColor}
              strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              style={{
                transition: 'stroke-dashoffset 0.8s ease, stroke 0.3s ease',
                filter: `drop-shadow(0 0 10px ${modeStyle.glowColor})`,
              }}
            />
          </svg>

          {/* Time & State overlay in the center */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white pointer-events-none select-none">
            <span className="text-6xl font-black tracking-tight font-mono text-white drop-shadow-md">
              {formatTime(timeLeft)}
            </span>
            <span className="text-xs font-bold text-purple-300 mt-2 flex items-center space-x-1">
              <span>{isRunning ? '⏳ Focus In Progress...' : '⏸️ Session Paused'}</span>
            </span>
          </div>
        </div>

        {/* Cycle Tracking "Pips" */}
        <div className="mt-4 mb-6 flex flex-col items-center space-y-2">
          <div className="text-[11px] font-bold text-purple-300/80 uppercase tracking-wider flex items-center space-x-1">
            <span>Cycle {currentCycle} Progress</span>
            <span>•</span>
            <span>{completedInCycle} of {settings.cyclesBeforeLongBreak} Focus Sessions</span>
          </div>

          <div className="flex items-center space-x-2.5">
            {Array.from({ length: settings.cyclesBeforeLongBreak }).map((_, index) => {
              const isCompleted = index < completedInCycle;
              const isCurrent = index === completedInCycle && mode === 'focus';

              return (
                <div
                  key={index}
                  className={`w-3.5 h-3.5 rounded-full transition-all duration-300 ${
                    isCompleted
                      ? 'bg-purple-500 ring-2 ring-purple-400/50 shadow-sm shadow-purple-500/50'
                      : isCurrent
                      ? 'bg-purple-300 ring-2 ring-purple-500 animate-pulse'
                      : 'bg-[#192448] border border-purple-800/60'
                  }`}
                  title={`Focus Session ${index + 1}`}
                />
              );
            })}
          </div>
        </div>

        {/* Primary Controls */}
        <div className="flex items-center space-x-3 w-full justify-center">
          <button
            type="button"
            onClick={handleReset}
            className="p-3.5 rounded-2xl bg-purple-950/60 hover:bg-purple-900 text-purple-200 border border-purple-700/50 transition active:scale-95 shadow-sm cursor-pointer"
            title="Reset Session"
          >
            <RotateCcw size={18} />
          </button>

          <button
            type="button"
            onClick={() => setIsRunning(!isRunning)}
            className={`px-8 py-4 rounded-2xl font-black text-base transition flex items-center justify-center space-x-2.5 shadow-xl active:scale-95 cursor-pointer ${
              isRunning
                ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/50 ring-2 ring-red-400/50'
                : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-700 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-900/50 ring-1 ring-purple-400/50'
            }`}
          >
            {isRunning ? (
              <>
                <Pause size={20} className="fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play size={20} className="fill-current ml-0.5" />
                <span>Start Focus</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="p-3.5 rounded-2xl bg-purple-950/60 hover:bg-purple-900 text-purple-200 border border-purple-700/50 transition active:scale-95 shadow-sm cursor-pointer"
            title="Skip to Next"
          >
            <SkipForward size={18} />
          </button>
        </div>

        {/* Complete Session Shortcut for Quick Testing */}
        <div className="mt-3 flex items-center justify-center">
          <button
            type="button"
            onClick={handleInstantComplete}
            className="text-[11px] text-purple-400 hover:text-amber-300 font-bold transition flex items-center space-x-1 px-2.5 py-1 rounded-lg hover:bg-purple-900/40 cursor-pointer"
            title="Finish & Log this session immediately into Dashboard & Rank"
          >
            <Zap size={12} className="text-amber-400" />
            <span>Finish & Record Now (+{settings.focusDuration}m)</span>
          </button>
        </div>

        {/* Subject / Task Label input */}
        <div className="mt-4 w-full pt-4 border-t border-purple-800/40 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-1.5 text-xs text-purple-300 font-bold shrink-0">
            <Tag size={13} className="text-purple-400" />
            <span>Subject:</span>
          </div>
          <input
            type="text"
            value={activeSubject}
            onChange={(e) => onChangeSubject(e.target.value)}
            placeholder="e.g. Mathematics, Science, Literature..."
            className="flex-1 px-3 py-1.5 bg-[#0a122a] border border-purple-700/50 focus:border-purple-400 rounded-xl text-xs font-semibold text-white placeholder-purple-400/60 outline-none transition"
            maxLength={40}
          />
          <button
            type="button"
            onClick={() => {
              setDraftSettings(settings);
              setIsSettingsOpen(true);
            }}
            className="p-2 rounded-xl bg-purple-950/60 hover:bg-purple-900 text-purple-200 border border-purple-700/50 transition cursor-pointer"
            title="Timer Settings"
          >
            <Sliders size={14} />
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SESSION GOAL TRACKER & DAILY COMPLETED TASKS LEDGER */}
      {/* ===================================================================== */}
      <div className="w-full max-w-md p-6 rounded-[32px] bg-[#101833] border border-purple-800/40 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-purple-800/40 pb-3">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold border border-purple-500/30">
              <CheckCircle2 size={15} className="text-purple-300" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Daily Focus Goals</h3>
              <p className="text-[10px] text-purple-300/80">
                {dailyTasks.filter(t => t.completed).length} of {dailyTasks.length} objectives accomplished
              </p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase tracking-wider border border-emerald-500/30">
            +30 XP Each
          </span>
        </div>

        {/* Add New Goal Input Form */}
        <form onSubmit={handleAddTask} className="flex items-center gap-2">
          <input
            type="text"
            value={newTaskTitle}
            onChange={e => setNewTaskTitle(e.target.value)}
            placeholder="e.g. NCERT Math Ex 3.2, Bio Diagram..."
            className="flex-1 px-3.5 py-2 bg-[#0a122a] border border-purple-700/50 focus:border-purple-400 rounded-xl text-xs font-semibold text-white placeholder-purple-400/50 outline-none transition"
          />
          <button
            type="submit"
            disabled={!newTaskTitle.trim()}
            className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-black transition flex items-center space-x-1 shrink-0 cursor-pointer shadow-md"
          >
            <Plus size={14} />
            <span>Add Goal</span>
          </button>
        </form>

        {/* Task List */}
        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {dailyTasks.length === 0 ? (
            <div className="py-4 text-center text-xs text-purple-300/60 font-medium">
              No tasks added yet. Enter a study objective above!
            </div>
          ) : (
            dailyTasks.map(task => (
              <div
                key={task.id}
                className={`p-3 rounded-2xl border transition flex items-center justify-between gap-3 ${
                  task.completed
                    ? 'bg-purple-950/30 border-purple-800/30 opacity-75'
                    : 'bg-[#162041] border-purple-700/40 hover:border-purple-500/50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggleTask(task.id)}
                  className="flex items-center space-x-2.5 text-left flex-1 cursor-pointer group"
                >
                  <div
                    className={`w-5 h-5 rounded-lg flex items-center justify-center border transition ${
                      task.completed
                        ? 'bg-emerald-600 border-emerald-400 text-white'
                        : 'border-purple-600 group-hover:border-purple-400 bg-purple-950/60'
                    }`}
                  >
                    {task.completed && <CheckCircle2 size={12} />}
                  </div>
                  <div className="flex-1">
                    <span
                      className={`text-xs font-bold leading-tight block ${
                        task.completed
                          ? 'line-through text-purple-300/60'
                          : 'text-white'
                      }`}
                    >
                      {task.title}
                    </span>
                    {task.completedAt && (
                      <span className="text-[10px] text-purple-400 font-semibold block mt-0.5">
                        Done at {new Date(task.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteTask(task.id)}
                  className="text-purple-400/60 hover:text-red-400 p-1 text-xs transition cursor-pointer"
                  title="Remove Task"
                >
                  ✕
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Confetti Animation Portal */}
      {showConfetti && <ConfettiEffect />}

      {/* Settings Modal (Violet Theme) */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#0f172f] border border-purple-700/50 rounded-3xl p-6 max-w-md w-full shadow-2xl text-white space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-purple-800/50 pb-3">
              <div className="flex items-center space-x-2 text-white font-black text-base">
                <Sliders size={18} className="text-purple-400" />
                <span>Timer Customization</span>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="text-purple-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs font-bold text-purple-200">
              {/* Duration controls */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="focus-dur">Focus Duration (mins)</label>
                  <input
                    id="focus-dur"
                    type="number"
                    min={1}
                    max={120}
                    value={draftSettings.focusDuration}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        focusDuration: Math.max(1, parseInt(e.target.value) || 25),
                      })
                    }
                    className="w-20 px-2.5 py-1.5 bg-[#0a1023] border border-purple-700/50 rounded-xl text-center font-bold text-white outline-none focus:border-purple-400"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label htmlFor="short-dur">Short Break (mins)</label>
                  <input
                    id="short-dur"
                    type="number"
                    min={1}
                    max={60}
                    value={draftSettings.shortBreakDuration}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        shortBreakDuration: Math.max(1, parseInt(e.target.value) || 5),
                      })
                    }
                    className="w-20 px-2.5 py-1.5 bg-[#0a1023] border border-purple-700/50 rounded-xl text-center font-bold text-white outline-none focus:border-purple-400"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label htmlFor="long-dur">Long Break (mins)</label>
                  <input
                    id="long-dur"
                    type="number"
                    min={1}
                    max={90}
                    value={draftSettings.longBreakDuration}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        longBreakDuration: Math.max(1, parseInt(e.target.value) || 15),
                      })
                    }
                    className="w-20 px-2.5 py-1.5 bg-[#0a1023] border border-purple-700/50 rounded-xl text-center font-bold text-white outline-none focus:border-purple-400"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label htmlFor="cycles-count">Cycles before Long Break</label>
                  <input
                    id="cycles-count"
                    type="number"
                    min={1}
                    max={12}
                    value={draftSettings.cyclesBeforeLongBreak}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        cyclesBeforeLongBreak: Math.max(1, parseInt(e.target.value) || 4),
                      })
                    }
                    className="w-20 px-2.5 py-1.5 bg-[#0a1023] border border-purple-700/50 rounded-xl text-center font-bold text-white outline-none focus:border-purple-400"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="pt-3 border-t border-purple-800/50 space-y-2.5">
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Auto-start Breaks</span>
                  <input
                    type="checkbox"
                    checked={draftSettings.autoStartBreaks}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, autoStartBreaks: e.target.checked })
                    }
                    className="w-4 h-4 accent-purple-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span>Auto-start Focus Sessions</span>
                  <input
                    type="checkbox"
                    checked={draftSettings.autoStartFocus}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, autoStartFocus: e.target.checked })
                    }
                    className="w-4 h-4 accent-purple-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span>Ticking Clock Sound</span>
                  <input
                    type="checkbox"
                    checked={draftSettings.tickingSound}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, tickingSound: e.target.checked })
                    }
                    className="w-4 h-4 accent-purple-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span>Sound Chimes Enabled</span>
                  <input
                    type="checkbox"
                    checked={draftSettings.soundEnabled}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, soundEnabled: e.target.checked })
                    }
                    className="w-4 h-4 accent-purple-600 rounded"
                  />
                </label>
              </div>

              <div className="pt-4 flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  className="flex-1 py-2.5 bg-purple-950 hover:bg-purple-900 text-purple-300 font-bold rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-md transition cursor-pointer"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
