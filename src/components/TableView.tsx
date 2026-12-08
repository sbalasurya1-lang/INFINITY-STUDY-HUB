import React, { useState } from 'react';
import {
  Clock,
  Trophy,
  Users,
  Flame,
  Award,
  Sparkles,
  Video,
  Radio,
} from 'lucide-react';
import { UserProfile, PomodoroSettings, PomodoroLogEntry } from '../types';
import { PomodoroTimer } from './table/PomodoroTimer';
import { ProgressDashboard } from './table/ProgressDashboard';
import { SharedRoom } from './table/SharedRoom';
import { InteractiveTableStudio } from './table/InteractiveTableStudio';
import { GlobalFocusRoom } from './GlobalFocusRoom';
import { useClass } from '../context/ClassContext';
import { safeGet, safeSet, safeRemove } from '../lib/safeStorage';
import { showToast } from '../lib/emailUtils';

interface TableViewProps {
  user: UserProfile;
  selectedGrade?: string;
  onOpenAuth?: () => void;
  onUpdateUser?: (updated: Partial<UserProfile>) => void;
  onSaveNote?: (title: string, content: string, subject: string, grade: string) => void;
}

const STORAGE_KEY_SETTINGS = 'infinity_table_pomodoro_settings';
const STORAGE_KEY_LOGS = 'infinity_table_pomodoro_logs';

const DEFAULT_SETTINGS: PomodoroSettings = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  cyclesBeforeLongBreak: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  tickingSound: false,
  soundVolume: 0.5,
  soundEnabled: true,
};

export const TableView: React.FC<TableViewProps> = ({
  user,
  selectedGrade: propGrade,
  onUpdateUser,
  onSaveNote,
}) => {
  const { selectedClass: globalGrade } = useClass();
  const selectedGrade = propGrade || globalGrade || 'Class 10';
  const [activeSubTab, setActiveSubTab] = useState<'timer' | 'dashboard' | 'room' | 'focus_room' | 'studio'>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('room') === 'global' || params.has('focus_room') || params.get('sub') === 'focus_room') return 'focus_room';
      if (params.has('room')) return 'room';
      if (params.has('studio') || params.has('table')) return 'studio';
      if (params.has('dashboard') || params.has('rank')) return 'dashboard';
    } catch (e) {}
    return 'timer';
  });
  const [activeSubject, setActiveSubject] = useState<string>('Mathematics');

  // Stored Settings
  const [settings, setSettings] = useState<PomodoroSettings>(() => {
    return safeGet<PomodoroSettings>(STORAGE_KEY_SETTINGS, DEFAULT_SETTINGS);
  });

  // Stored Logs
  const [logs, setLogs] = useState<PomodoroLogEntry[]>(() => {
    return safeGet<PomodoroLogEntry[]>(STORAGE_KEY_LOGS, []);
  });

  // Persist Settings
  const handleUpdateSettings = (newSettings: PomodoroSettings) => {
    setSettings(newSettings);
    safeSet(STORAGE_KEY_SETTINGS, newSettings);
  };

  // Persist New Session Log & Sync with User Profile in Real-Time
  const handleSessionComplete = (newLog: PomodoroLogEntry) => {
    const updated = [newLog, ...logs];
    setLogs(updated);
    safeSet(STORAGE_KEY_LOGS, updated);

    const addedXp = newLog.mode === 'focus' ? newLog.durationMinutes * 10 : 10;
    const addedSeconds = newLog.mode === 'focus' ? newLog.durationMinutes * 60 : 0;
    if (onUpdateUser) {
      onUpdateUser({
        xp: (user.xp || 0) + addedXp,
        totalFocusSeconds: (user.totalFocusSeconds || 0) + addedSeconds,
        completedSessions: (user.completedSessions || 0) + 1,
        streak: Math.max(1, user.streak || 1),
        lastActiveDate: new Date().toISOString().split('T')[0]
      });
    }
  };

  // Clear Logs
  const handleClearLogs = () => {
    setLogs([]);
    safeRemove(STORAGE_KEY_LOGS);
    showToast('Study session logs cleared.', 'info');
  };

  // Total Focus Minutes
  const totalFocusMinutes = logs
    .filter((l) => l.mode === 'focus')
    .reduce((sum, l) => sum + l.durationMinutes, 0);

  return (
    <div className="w-full min-h-screen bg-[#090e1f] text-white transition-colors pb-16 font-sans">
      {/* ===================================================================== */}
      {/* Violet Hero Banner & Sub-Nav Header */}
      {/* ===================================================================== */}
      <div className="w-full bg-gradient-to-b from-[#101937] via-[#0c132b] to-[#090e1f] border-b border-purple-900/50 px-4 sm:px-6 lg:px-8 pt-8 pb-6 shadow-md">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Main Title & Violet Atmosphere */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-black uppercase tracking-wider shadow-xs">
                <span>🪑 The Table Experience</span>
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                <span>Deep Work & Study Hall</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                The Table
              </h1>
              <p className="text-xs sm:text-sm text-purple-200/80 font-medium max-w-xl">
                A serene study sanctum featuring precision Pomodoro intervals, comprehensive progress gamification, live reports, and real-time collaborative table presence.
              </p>
            </div>

            {/* Quick Metrics Capsule */}
            <div className="flex items-center space-x-3 bg-[#111b38]/80 backdrop-blur-md p-3.5 rounded-2xl border border-purple-800/40 shadow-sm self-start md:self-auto">
              <div className="flex items-center space-x-2 pr-3 border-r border-purple-800/40">
                <div className="w-9 h-9 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold">
                  <Flame size={18} className="fill-orange-400 text-orange-400 animate-pulse" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider font-extrabold text-purple-300">
                    Total Time
                  </div>
                  <div className="text-sm font-black text-white">
                    {(totalFocusMinutes / 60).toFixed(1)} hrs
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 pl-1">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold">
                  <Award size={18} />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider font-extrabold text-purple-300">
                    Sessions
                  </div>
                  <div className="text-sm font-black text-white">
                    {logs.filter((l) => l.mode === 'focus').length} done
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex items-center p-1.5 bg-[#0d1531] border border-purple-800/50 rounded-2xl max-w-4xl w-full shadow-inner gap-1 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveSubTab('timer')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black transition flex items-center justify-center space-x-1.5 shrink-0 cursor-pointer ${
                activeSubTab === 'timer'
                  ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-700 text-white shadow-md ring-1 ring-purple-400/40'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <Clock size={15} />
              <span>Pomodoro Timer</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('dashboard')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black transition flex items-center justify-center space-x-1.5 shrink-0 cursor-pointer ${
                activeSubTab === 'dashboard'
                  ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-700 text-white shadow-md ring-1 ring-purple-400/40'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <Trophy size={15} />
              <span>Dashboard & Rank</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('room')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black transition flex items-center justify-center space-x-1.5 shrink-0 cursor-pointer ${
                activeSubTab === 'room'
                  ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-700 text-white shadow-md ring-1 ring-purple-400/40'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <Users size={15} />
              <span>Shared Room</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('focus_room')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black transition flex items-center justify-center space-x-1.5 shrink-0 cursor-pointer ${
                activeSubTab === 'focus_room'
                  ? 'bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 text-white shadow-md ring-1 ring-cyan-400/50'
                  : 'text-cyan-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <Video size={15} className="text-cyan-300" />
              <span>Global Focus Room</span>
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse ml-0.5" />
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('studio')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black transition flex items-center justify-center space-x-1.5 shrink-0 cursor-pointer ${
                activeSubTab === 'studio'
                  ? 'bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 text-white shadow-md ring-1 ring-pink-400/40'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
              }`}
            >
              <Sparkles size={15} className="text-amber-300" />
              <span>Study Table & Cards</span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* Main Content Area */}
      {/* ===================================================================== */}
      <main className={`${activeSubTab === 'focus_room' ? 'w-full px-0 pt-0' : 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8'}`}>
        {activeSubTab === 'timer' && (
          <div className="animate-in fade-in duration-200">
            <PomodoroTimer
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onSessionComplete={handleSessionComplete}
              activeSubject={activeSubject}
              onChangeSubject={setActiveSubject}
            />
          </div>
        )}

        {activeSubTab === 'dashboard' && (
          <div className="animate-in fade-in duration-200">
            <ProgressDashboard
              logs={logs}
              user={user}
              selectedGrade={selectedGrade}
              onClearLogs={handleClearLogs}
              onAddManualSession={handleSessionComplete}
            />
          </div>
        )}

        {activeSubTab === 'room' && (
          <div className="animate-in fade-in duration-200">
            <SharedRoom
              user={user}
              selectedGrade={selectedGrade}
              totalFocusMinutes={totalFocusMinutes}
            />
          </div>
        )}

        {activeSubTab === 'focus_room' && (
          <div className="animate-in fade-in duration-200 w-full">
            <GlobalFocusRoom
              user={user}
              onLeaveRoom={() => setActiveSubTab('timer')}
              selectedGrade={selectedGrade}
            />
          </div>
        )}

        {activeSubTab === 'studio' && (
          <div className="animate-in fade-in duration-200">
            <InteractiveTableStudio
              user={user}
              selectedGrade={selectedGrade}
              onSaveNote={onSaveNote}
            />
          </div>
        )}
      </main>
    </div>
  );
};
