import React, { useState, useEffect, useRef } from 'react';
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Award,
  Sparkles,
  Flame,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Volume2,
  Check,
} from 'lucide-react';
import { FocusTodoItem } from './types';
import { useGamification } from '../../context/GamificationContext';

interface FocusPanelProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  selectedSubject?: string;
}

const STORAGE_KEY_TODOS = 'infinity_focusroom_todos_v1';

export const FocusPanel: React.FC<FocusPanelProps> = ({
  isOpen,
  onToggleOpen,
  selectedSubject = 'Mathematics',
}) => {
  const { addXP, streak } = useGamification();

  // POMODORO TIMER STATE
  const [timerMode, setTimerMode] = useState<'focus' | 'break' | 'long_break'>('focus');
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedPomodoros, setCompletedPomodoros] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem('infinity_focusroom_completed_pomodoros') || '0', 10);
    } catch {
      return 0;
    }
  });

  const timerIntervalRef = useRef<any>(null);

  const presets = {
    focus: 25 * 60,
    break: 5 * 60,
    long_break: 15 * 60,
  };

  // Switch modes
  const handleSwitchMode = (mode: 'focus' | 'break' | 'long_break') => {
    setIsRunning(false);
    setTimerMode(mode);
    setTimeLeft(presets[mode]);
  };

  // Timer Tick
  useEffect(() => {
    if (isRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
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

  // Handle Timer Finish
  const handleTimerComplete = () => {
    setIsRunning(false);

    // Play chime sound
    try {
      const AudioContextClass =
        window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3); // A5
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
      }
    } catch {}

    if (timerMode === 'focus') {
      const nextCount = completedPomodoros + 1;
      setCompletedPomodoros(nextCount);
      try {
        localStorage.setItem('infinity_focusroom_completed_pomodoros', nextCount.toString());
      } catch {}

      // Award +10 XP for every completed Pomodoro cycle
      addXP(10, 'Completed 25m Silent Focus Pomodoro Cycle 🍅');

      // Auto-switch to break
      setTimerMode('break');
      setTimeLeft(presets.break);
    } else {
      setTimerMode('focus');
      setTimeLeft(presets.focus);
    }
  };

  const handleToggleTimer = () => {
    setIsRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setTimeLeft(presets[timerMode]);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const totalDuration = presets[timerMode];
  const progressPercent = ((totalDuration - timeLeft) / totalDuration) * 100;

  // TO-DO LIST STATE
  const [todos, setTodos] = useState<FocusTodoItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_TODOS);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [
      { id: '1', text: 'Solve 5 NCERT Chapter Exercise Questions', completed: false, createdAt: Date.now() },
      { id: '2', text: 'Review Mathematics Trigonometry Formulas', completed: true, createdAt: Date.now() - 3600000 },
      { id: '3', text: 'Silent 25-minute Deep Reading block', completed: false, createdAt: Date.now() },
    ];
  });

  const [newTodoInput, setNewTodoInput] = useState<string>('');

  // Persist todos
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TODOS, JSON.stringify(todos));
    } catch {}
  }, [todos]);

  const handleAddTodo = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTodoInput.trim()) return;

    const newItem: FocusTodoItem = {
      id: Date.now().toString(),
      text: newTodoInput.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    setTodos((prev) => [newItem, ...prev]);
    setNewTodoInput('');
  };

  const handleToggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nextCompleted = !item.completed;
          if (nextCompleted) {
            // Reward +5 XP for completing a study task
            addXP(5, 'Completed Study Task in Global Focus Room ✨');
          }
          return { ...item, completed: nextCompleted };
        }
        return item;
      })
    );
  };

  const handleDeleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <>
      {/* MOBILE EXPAND BUTTON */}
      {!isOpen && (
        <button
          type="button"
          onClick={onToggleOpen}
          className="fixed top-20 right-4 z-40 bg-[#101a3c]/90 hover:bg-purple-900 border border-purple-500/50 text-white p-3 rounded-2xl shadow-2xl flex items-center space-x-2 text-xs font-bold backdrop-blur-md cursor-pointer group"
          title="Open Focus & Goals Sidebar"
        >
          <Clock size={16} className="text-pink-400 group-hover:rotate-45 transition-transform" />
          <span className="hidden sm:inline font-mono">{formattedTime}</span>
          <ChevronLeft size={16} className="text-purple-300" />
        </button>
      )}

      {/* SIDE PANEL CONTAINER */}
      <aside
        id="focus-panel-sidebar"
        className={`fixed top-0 right-0 h-full w-full sm:w-84 md:w-96 bg-[#0b1227]/95 backdrop-blur-2xl border-l border-purple-500/30 z-50 flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.85)] text-white transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* PANEL HEADER */}
        <div className="p-4 border-b border-purple-800/50 flex items-center justify-between bg-[#0e1733]/90">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-purple-900/50">
              <Clock size={16} />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Focus & Goals</h3>
              <p className="text-[10px] text-purple-300">Body-Doubling Accountability</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleOpen}
            className="p-1.5 rounded-xl hover:bg-purple-900/60 text-purple-300 hover:text-white transition cursor-pointer"
            title="Collapse Sidebar"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar">
          
          {/* SECTION 1: POMODORO TIMER CARD */}
          <div className="bg-[#111a38]/90 border border-purple-500/30 rounded-3xl p-4 shadow-md text-center relative overflow-hidden">
            {/* Ambient subtle glow */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-40 h-24 bg-pink-500/10 rounded-full blur-2xl pointer-events-none" />

            {/* Mode Selector Tabs */}
            <div className="flex items-center justify-center p-1 bg-[#080e21] rounded-2xl border border-purple-900/60 mb-4 gap-1">
              <button
                type="button"
                onClick={() => handleSwitchMode('focus')}
                className={`flex-1 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                  timerMode === 'focus'
                    ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-sm'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                Focus (25m)
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('break')}
                className={`flex-1 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                  timerMode === 'break'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                Break (5m)
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('long_break')}
                className={`flex-1 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                  timerMode === 'long_break'
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                Long (15m)
              </button>
            </div>

            {/* Circular / Large Digital Countdown Display */}
            <div className="my-2 flex flex-col items-center justify-center">
              <div className="text-4xl sm:text-5xl font-black font-mono tracking-tight bg-gradient-to-b from-white via-purple-100 to-purple-300 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(236,72,153,0.4)]">
                {formattedTime}
              </div>
              <div className="text-[10px] uppercase tracking-widest text-purple-300 font-bold mt-1">
                {timerMode === 'focus' ? '🎯 Deep Study Block' : '☕ Rest & Hydrate'}
              </div>

              {/* Progress Line */}
              <div className="w-full bg-[#080d20] rounded-full h-1.5 mt-3 overflow-hidden border border-purple-800/40">
                <div
                  className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-400 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
                />
              </div>
            </div>

            {/* Play / Pause / Reset Controls */}
            <div className="flex items-center justify-center space-x-3 mt-4">
              <button
                type="button"
                onClick={handleToggleTimer}
                className={`px-5 py-2.5 rounded-2xl font-black text-xs transition-all shadow-md active:scale-95 flex items-center space-x-1.5 cursor-pointer ${
                  isRunning
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-900/50'
                    : 'bg-gradient-to-r from-pink-500 to-purple-600 hover:brightness-110 text-white shadow-purple-950/60'
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause size={14} className="fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play size={14} className="fill-current" />
                    <span>Start Focus</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetTimer}
                className="p-2.5 rounded-2xl bg-purple-950/70 hover:bg-purple-900 border border-purple-700/50 text-purple-300 hover:text-white transition cursor-pointer active:scale-95"
                title="Reset Timer"
              >
                <RotateCcw size={14} />
              </button>
            </div>

            {/* Pomodoro Cycles & XP Badge */}
            <div className="mt-4 pt-3 border-t border-purple-800/40 flex items-center justify-between text-[11px] text-purple-300">
              <div className="flex items-center space-x-1 font-semibold">
                <span>🍅 Sessions:</span>
                <span className="text-white font-black">{completedPomodoros}</span>
              </div>
              <div className="flex items-center space-x-1 text-amber-300 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/30">
                <Sparkles size={11} />
                <span>+10 XP / cycle</span>
              </div>
            </div>
          </div>

          {/* SECTION 2: DAILY GOALS & TO-DO LIST */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <CheckCircle2 size={15} className="text-cyan-400" />
                <h4 className="text-xs font-black text-white uppercase tracking-wider">
                  Session To-Do Goals
                </h4>
              </div>
              <span className="text-[10px] text-purple-300 font-semibold bg-purple-900/50 px-2 py-0.5 rounded-md border border-purple-700/40">
                {todos.filter((t) => t.completed).length}/{todos.length} Done
              </span>
            </div>

            {/* Add Task Form */}
            <form onSubmit={handleAddTodo} className="flex items-center gap-1.5">
              <input
                type="text"
                value={newTodoInput}
                onChange={(e) => setNewTodoInput(e.target.value)}
                placeholder="Type a study task & hit enter..."
                className="flex-1 bg-[#0e1631] border border-purple-700/50 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white placeholder-purple-400/60 focus:outline-none transition shadow-inner"
              />
              <button
                type="submit"
                disabled={!newTodoInput.trim()}
                className="p-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white transition active:scale-95 cursor-pointer shrink-0"
                title="Add Task"
              >
                <Plus size={15} />
              </button>
            </form>

            {/* Todo Items List */}
            <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar pr-1">
              {todos.length === 0 ? (
                <div className="p-4 rounded-2xl bg-purple-950/30 border border-dashed border-purple-800/40 text-center text-xs text-purple-400">
                  No tasks added yet. Add a quick goal to boost your focus!
                </div>
              ) : (
                todos.map((item) => (
                  <div
                    key={item.id}
                    className={`group flex items-start justify-between gap-2 p-2.5 rounded-2xl border transition ${
                      item.completed
                        ? 'bg-purple-950/30 border-purple-900/40 text-purple-400 line-through'
                        : 'bg-[#101937]/80 hover:bg-[#131e42] border-purple-700/40 text-purple-100'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleTodo(item.id)}
                      className="flex items-start space-x-2 text-left cursor-pointer flex-1 mt-0.5"
                    >
                      {item.completed ? (
                        <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle size={16} className="text-purple-400 group-hover:text-cyan-400 shrink-0 mt-0.5" />
                      )}
                      <span className="text-xs font-medium leading-tight select-none">
                        {item.text}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteTodo(item.id)}
                      className="opacity-0 group-hover:opacity-100 text-purple-400 hover:text-rose-400 p-1 rounded-lg transition cursor-pointer"
                      title="Delete Task"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* SECTION 3: SILENT BODY-DOUBLING CODE OF CONDUCT */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-950/60 to-purple-950/60 border border-indigo-500/30 text-[11px] space-y-1.5">
            <div className="flex items-center space-x-1.5 text-indigo-300 font-bold">
              <Award size={13} className="text-amber-400" />
              <span>Silent Room Etiquette</span>
            </div>
            <p className="text-indigo-200/80 leading-relaxed">
              Keep camera on or avatar visible. No talking, no distractions. Study silently alongside peers worldwide!
            </p>
          </div>

        </div>
      </aside>
    </>
  );
};
