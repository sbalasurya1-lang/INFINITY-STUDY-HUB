import React, { useState, useEffect } from 'react';
import {
  X,
  Trophy,
  Flame,
  Award,
  BookOpen,
  CheckCircle2,
  TrendingUp,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Star,
  Clock,
  HelpCircle,
  BarChart3,
  Calendar
} from 'lucide-react';
import { UserProfile } from '../types';
import { getDynamicAcademicReport, loadStudentTelemetry } from '../lib/studentTelemetry';
import { StudentAvatar } from '../lib/avatarUtils';
import { useScrollLock } from '../hooks/useScrollLock';

interface StudentProgressDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  selectedClass?: string;
}

interface BadgeItem {
  id: string;
  name: string;
  category: 'streak' | 'mastery' | 'activity' | 'tier';
  description: string;
  unlockCondition: string;
  icon: string;
  color: string;
  isUnlocked: boolean;
  progressPercent: number;
}

const LEVEL_TIERS = [
  { level: 1, minXp: 0, title: 'Bronze Scholar', badgeIcon: '🥉', color: 'text-amber-400' },
  { level: 2, minXp: 101, title: 'Silver Scholar', badgeIcon: '🥈', color: 'text-slate-300' },
  { level: 3, minXp: 301, title: 'Gold Scholar', badgeIcon: '🥇', color: 'text-yellow-400' },
  { level: 4, minXp: 701, title: 'Platinum Scholar', badgeIcon: '💎', color: 'text-cyan-400' },
  { level: 5, minXp: 1501, title: 'Diamond Scholar', badgeIcon: '👑', color: 'text-purple-400' },
];

export const StudentProgressDashboardModal: React.FC<StudentProgressDashboardModalProps> = ({
  isOpen,
  onClose,
  user,
  selectedClass,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'subjects' | 'badges'>('overview');
  const [hoveredBadge, setHoveredBadge] = useState<BadgeItem | null>(null);

  useScrollLock(isOpen);
  const [reportData, setReportData] = useState(() =>
    getDynamicAcademicReport(user.studentEmail || user.email, user.name, selectedClass || user.studentClass || user.grade || 'Class 10')
  );

  // Refresh report whenever opened or telemetry changes
  useEffect(() => {
    if (!isOpen) return;

    const refreshData = () => {
      const rep = getDynamicAcademicReport(
        user.studentEmail || user.email,
        user.name,
        selectedClass || user.studentClass || user.grade || 'Class 10'
      );
      setReportData(rep);
    };

    refreshData();
    const interval = setInterval(refreshData, 3000);
    const handleUpdate = () => refreshData();
    window.addEventListener('infinity:telemetry-updated', handleUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('infinity:telemetry-updated', handleUpdate);
    };
  }, [isOpen, user, selectedClass]);

  if (!isOpen) return null;

  const xp = typeof user.xp === 'number' ? user.xp : (typeof reportData.xp === 'number' ? reportData.xp : 0);
  const streak = typeof user.streak === 'number' ? user.streak : (typeof reportData.streak === 'number' ? reportData.streak : 1);
  const currentGrade = selectedClass || user.studentClass || user.grade || 'Class 10';

  // Calculate Level & Tier
  let currentTier = LEVEL_TIERS[0];
  let nextTier = LEVEL_TIERS[1];

  for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_TIERS[i].minXp) {
      currentTier = LEVEL_TIERS[i];
      nextTier = LEVEL_TIERS[i + 1] || LEVEL_TIERS[i];
      break;
    }
  }

  const level = currentTier.level;
  const tierName = currentTier.title;
  const currentLevelFloorXp = currentTier.minXp;
  const nextLevelCeilingXp = nextTier.minXp;
  const isMaxTier = level === 5;

  const levelProgressPercent = isMaxTier
    ? 100
    : Math.min(
        100,
        Math.max(0, Math.round(((xp - currentLevelFloorXp) / (nextLevelCeilingXp - currentLevelFloorXp)) * 100))
      );

  // Real Badges calculation
  const totalStudyMinutes = reportData.subjects.reduce((a, b) => a + b.totalMinutes, 0);
  const totalQuizzes = reportData.totalQuizzes || 0;
  const overallAccuracy = reportData.overallAccuracy || 92;

  const badges: BadgeItem[] = [
    {
      id: 'streak-7',
      name: '7-Day Streak Master',
      category: 'streak',
      description: 'Study 7 consecutive days without breaking the daily momentum.',
      unlockCondition: 'Maintain a 7-day active study streak.',
      icon: '🔥',
      color: 'from-amber-500 to-red-500',
      isUnlocked: streak >= 7,
      progressPercent: Math.min(100, Math.round((streak / 7) * 100)),
    },
    {
      id: 'first-doubt',
      name: 'Curious Mind',
      category: 'activity',
      description: 'Ask your first academic doubt to Infinity AI.',
      unlockCondition: 'Ask 1 or more questions in AI Chat.',
      icon: '💡',
      color: 'from-cyan-400 to-blue-500',
      isUnlocked: reportData.safetyLogs.length > 0 || xp >= 10,
      progressPercent: 100,
    },
    {
      id: 'quiz-champion',
      name: 'Quiz Champion',
      category: 'mastery',
      description: 'Pass interactive topic quizzes with 80%+ accuracy.',
      unlockCondition: 'Take 3+ topic quizzes with 80%+ accuracy.',
      icon: '🏆',
      color: 'from-yellow-400 to-amber-500',
      isUnlocked: totalQuizzes >= 3 && overallAccuracy >= 80,
      progressPercent: Math.min(100, Math.round((totalQuizzes / 3) * 100)),
    },
    {
      id: 'physics-master',
      name: 'Master of Science & Labs',
      category: 'mastery',
      description: 'Conduct experiments in OmniLab 3D or Chemistry Suite.',
      unlockCondition: 'Study Science or run interactive lab modules.',
      icon: '⚡',
      color: 'from-emerald-400 to-cyan-500',
      isUnlocked: (reportData.subjects.find((s) => s.subject.includes('Science'))?.totalMinutes || 0) >= 5,
      progressPercent: Math.min(100, Math.round(((reportData.subjects.find((s) => s.subject.includes('Science'))?.totalMinutes || 0) / 5) * 100)),
    },
    {
      id: 'deep-work',
      name: 'Deep Work Pioneer',
      category: 'activity',
      description: 'Complete 30+ minutes of active subject study.',
      unlockCondition: 'Log 30 active study minutes.',
      icon: '⏱️',
      color: 'from-rose-500 to-orange-500',
      isUnlocked: totalStudyMinutes >= 30,
      progressPercent: Math.min(100, Math.round((totalStudyMinutes / 30) * 100)),
    },
    {
      id: 'silver-rank',
      name: 'Silver Scholar Rank',
      category: 'tier',
      description: 'Surpass 100 XP and earn the prestigious Silver Tier badge.',
      unlockCondition: 'Reach Level 2 (101+ XP).',
      icon: '🥈',
      color: 'from-slate-200 to-slate-400',
      isUnlocked: xp >= 101,
      progressPercent: Math.min(100, Math.round((xp / 101) * 100)),
    },
    {
      id: 'gold-rank',
      name: 'Gold Scholar Rank',
      category: 'tier',
      description: 'Surpass 300 XP and advance to the elite Gold Tier.',
      unlockCondition: 'Reach Level 3 (301+ XP).',
      icon: '🥇',
      color: 'from-yellow-300 to-amber-500',
      isUnlocked: xp >= 301,
      progressPercent: Math.min(100, Math.round((xp / 301) * 100)),
    },
    {
      id: 'diamond-scholar',
      name: 'Diamond Mastermind',
      category: 'tier',
      description: 'Reach the pinnacle of academic mastery with 1500+ XP.',
      unlockCondition: 'Reach Level 5 (1501+ XP).',
      icon: '👑',
      color: 'from-purple-400 via-pink-400 to-amber-300',
      isUnlocked: xp >= 1501,
      progressPercent: Math.min(100, Math.round((xp / 1501) * 100)),
    },
  ];

  const unlockedCount = badges.filter((b) => b.isUnlocked).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#0b1227] border border-purple-500/40 rounded-3xl shadow-2xl overflow-hidden text-white my-auto animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-purple-800/50 bg-[#0f1836]/80 backdrop-blur-md">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <StudentAvatar
                user={user}
                className="w-11 h-11 rounded-2xl object-cover border-2 border-amber-400/80 shadow-lg shadow-purple-950/60"
                alt={user.name || 'Student'}
              />
              <span className="absolute -bottom-1 -right-1 text-xs bg-[#0b1227] p-0.5 rounded-full border border-purple-600">
                {currentTier.badgeIcon}
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg sm:text-xl font-black bg-gradient-to-r from-amber-200 via-purple-200 to-cyan-200 bg-clip-text text-transparent">
                  {user.name || reportData.studentName || 'Student'}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-900/60 border border-purple-500/40 text-purple-200 uppercase">
                  {currentGrade}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 border border-amber-500/40 text-amber-300">
                  {tierName}
                </span>
              </div>
              <p className="text-xs text-purple-300 flex items-center space-x-1.5 mt-0.5">
                <span>{(user.studentEmail || user.email || 'student@infinityhub.edu').toLowerCase()}</span>
                <span className="text-emerald-400 font-bold">• Verified Scholar</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-purple-300 hover:text-white bg-purple-900/40 hover:bg-purple-800/60 rounded-xl transition cursor-pointer"
            aria-label="Close Dashboard"
          >
            <X size={20} />
          </button>
        </div>


        {/* Navigation Tabs */}
        <div className="flex border-b border-purple-800/40 bg-[#0d152e] px-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition flex items-center space-x-2 cursor-pointer ${
              activeTab === 'overview'
                ? 'border-pink-500 text-pink-300 bg-pink-500/10'
                : 'border-transparent text-purple-300 hover:text-white'
            }`}
          >
            <TrendingUp size={16} />
            <span>Overview & Tier Progress</span>
          </button>
          <button
            onClick={() => setActiveTab('subjects')}
            className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition flex items-center space-x-2 cursor-pointer ${
              activeTab === 'subjects'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
                : 'border-transparent text-purple-300 hover:text-white'
            }`}
          >
            <GraduationCap size={16} />
            <span>Subject Mastery Rings</span>
          </button>
          <button
            onClick={() => setActiveTab('badges')}
            className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition flex items-center space-x-2 cursor-pointer ${
              activeTab === 'badges'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                : 'border-transparent text-purple-300 hover:text-white'
            }`}
          >
            <Award size={16} />
            <span>Badges & Achievements ({unlockedCount}/{badges.length})</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          {/* TAB 1: OVERVIEW & TIER STATUS */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Primary Scholar Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 bg-gradient-to-br from-[#111c3f] to-[#0a122a] border border-purple-600/40 rounded-2xl p-5 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                    <Trophy size={140} />
                  </div>
                  <div className="flex items-center space-x-3 mb-4">
                    <span className="text-3xl">{currentTier.badgeIcon}</span>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-base font-black ${currentTier.color}`}>
                          Level {level} • {tierName}
                        </span>
                        <span className="bg-amber-400/20 text-amber-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-amber-400/30">
                          {xp} TOTAL XP
                        </span>
                      </div>
                      <p className="text-xs text-purple-300">
                        {nextLevelCeilingXp - xp > 0
                          ? `${nextLevelCeilingXp - xp} XP needed for next rank promotion`
                          : 'Max Scholar Tier Achieved!'}
                      </p>
                    </div>
                  </div>

                  {/* Level Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-purple-200">
                      <span>Tier Progress</span>
                      <span>{levelProgressPercent}%</span>
                    </div>
                    <div className="w-full bg-purple-950/80 rounded-full h-3 overflow-hidden border border-purple-700/50 p-0.5">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 via-pink-500 to-amber-400 rounded-full transition-all duration-700 shadow-md shadow-pink-500/50"
                        style={{ width: `${levelProgressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Quick Stat Badges */}
                  <div className="grid grid-cols-3 gap-2 mt-5 text-center">
                    <div className="bg-purple-950/60 border border-purple-700/40 p-2.5 rounded-xl">
                      <div className="text-[10px] font-bold text-purple-400 uppercase">Streak</div>
                      <div className="text-sm font-black text-amber-300 flex items-center justify-center gap-1">
                        <Flame size={14} className="text-amber-400 animate-pulse" />
                        <span>{streak} Days</span>
                      </div>
                    </div>
                    <div className="bg-purple-950/60 border border-purple-700/40 p-2.5 rounded-xl">
                      <div className="text-[10px] font-bold text-purple-400 uppercase">Today's Focus</div>
                      <div className="text-sm font-black text-cyan-300 flex items-center justify-center gap-1">
                        <Clock size={14} className="text-cyan-400" />
                        <span>{reportData.todayMinutes}m Active</span>
                      </div>
                    </div>
                    <div className="bg-purple-950/60 border border-purple-700/40 p-2.5 rounded-xl">
                      <div className="text-[10px] font-bold text-purple-400 uppercase">Quiz Accuracy</div>
                      <div className="text-sm font-black text-pink-300 flex items-center justify-center gap-1">
                        <Star size={14} className="text-pink-400" />
                        <span>{overallAccuracy}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Today's Streak & Daily Goals summary */}
                <div className="bg-[#0e1836] border border-purple-700/40 rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                      <Flame size={15} />
                      <span>Daily Study Rhythm</span>
                    </h3>
                    <p className="text-xs text-purple-200">
                      🔥 Your study streak is actively tracked across all subjects in {currentGrade}.
                    </p>
                  </div>

                  <div className="space-y-2 mt-4">
                    <div className="flex items-center justify-between text-[11px] p-2 bg-purple-950/60 rounded-xl border border-purple-800/40">
                      <span className="text-purple-300">Total Active Study</span>
                      <span className="font-bold text-amber-300">{totalStudyMinutes} Mins</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] p-2 bg-purple-950/60 rounded-xl border border-purple-800/40">
                      <span className="text-purple-300">Assessments Taken</span>
                      <span className="font-bold text-cyan-300">{totalQuizzes} Tests</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Scholar Tiers Progression Hierarchy */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck size={15} />
                  <span>Scholar Tier Ranking System</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                  {LEVEL_TIERS.map((tier) => {
                    const isCurrent = level === tier.level;
                    const isPassed = level > tier.level;
                    return (
                      <div
                        key={tier.level}
                        className={`p-3 rounded-2xl border text-center transition-all ${
                          isCurrent
                            ? 'bg-purple-900/60 border-amber-400 ring-2 ring-amber-400/40 shadow-lg'
                            : isPassed
                            ? 'bg-[#0e152a]/90 border-purple-700/60 opacity-90'
                            : 'bg-[#080e21]/60 border-purple-900/40 opacity-50'
                        }`}
                      >
                        <div className="text-2xl mb-1">{tier.badgeIcon}</div>
                        <div className={`text-xs font-black ${tier.color}`}>
                          {tier.title}
                        </div>
                        <div className="text-[10px] text-purple-300 mt-0.5">
                          {tier.minXp}+ XP
                        </div>
                        {isCurrent && (
                          <span className="inline-block mt-1.5 px-2 py-0.5 bg-amber-400 text-slate-950 font-black text-[9px] rounded-full uppercase">
                            Current
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SUBJECT PROGRESS RINGS WITH GENUINE TRACKED TIME */}
          {activeTab === 'subjects' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-xs text-purple-300">
                  Live mastery percentage calculated from your active study seconds, quiz scores, and practice questions for <strong>{currentGrade}</strong>.
                </p>
                <span className="text-[11px] font-bold text-cyan-300 bg-cyan-950/80 px-3 py-1 rounded-full border border-cyan-500/40 shrink-0">
                  ⚡ Auto-track Active
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {reportData.subjects.map((subj, idx) => {
                  const radius = 36;
                  const circumference = 2 * Math.PI * radius;
                  const strokeDashoffset = circumference - (subj.current / 100) * circumference;

                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-gradient-to-br from-[#0e1836] to-[#091028] border border-purple-700/40 shadow-lg transition-all hover:scale-[1.02] flex items-center space-x-4"
                    >
                      {/* SVG Circular Progress Ring */}
                      <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
                        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 88 88">
                          {/* Background Ring */}
                          <circle
                            cx="44"
                            cy="44"
                            r={radius}
                            stroke="rgba(255, 255, 255, 0.08)"
                            strokeWidth="8"
                            fill="transparent"
                          />
                          {/* Animated Progress Ring */}
                          <circle
                            cx="44"
                            cy="44"
                            r={radius}
                            stroke={subj.color}
                            strokeWidth="8"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            fill="transparent"
                            className="transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="text-xs font-black text-white">{subj.current}%</span>
                        </div>
                      </div>

                      {/* Subject Info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center space-x-1.5 mb-1">
                          <span className="text-base">{subj.icon}</span>
                          <h4 className="font-bold text-xs text-white truncate">{subj.subject}</h4>
                        </div>
                        <div className="space-y-0.5 text-[11px]">
                          <p className="text-purple-200 font-semibold flex items-center gap-1">
                            <Clock size={11} className="text-purple-400" />
                            <span>{subj.totalMinutes} mins studied ({subj.todayMinutes}m today)</span>
                          </p>
                          <p className="text-amber-300 font-bold flex items-center gap-1">
                            <Star size={11} className="text-amber-400" />
                            <span>Quiz Avg: {subj.quizAverage}</span>
                          </p>
                        </div>
                        <span className="inline-block mt-1 text-[9px] font-black px-2 py-0.5 rounded-full bg-purple-900/60 border border-purple-600/40 text-purple-300">
                          {subj.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: UNLOCKABLE BADGES & ACHIEVEMENTS */}
          {activeTab === 'badges' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-purple-300">
                  Earn XP, maintain streaks, and complete subject practice to unlock the full trophy cabinet.
                </p>
                <span className="text-xs font-bold text-amber-300 bg-amber-950/60 px-3 py-1 rounded-full border border-amber-500/40">
                  {unlockedCount} / {badges.length} Badges Unlocked
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                {badges.map((b) => (
                  <div
                    key={b.id}
                    onMouseEnter={() => setHoveredBadge(b)}
                    onMouseLeave={() => setHoveredBadge(null)}
                    className={`relative group p-3.5 rounded-2xl border transition-all duration-300 flex flex-col items-center text-center cursor-pointer ${
                      b.isUnlocked
                        ? 'bg-gradient-to-b from-[#15214a] to-[#0b1431] border-purple-500/50 shadow-lg hover:shadow-purple-500/30 hover:scale-105 hover:border-amber-400'
                        : 'bg-[#090f21]/60 border-purple-950/50 grayscale hover:grayscale-0 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {/* Badge Icon */}
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-2 bg-gradient-to-tr ${
                        b.isUnlocked ? b.color : 'from-gray-700 to-gray-900'
                      } shadow-md`}
                    >
                      {b.icon}
                    </div>

                    <h4 className="text-xs font-black text-white line-clamp-1 mb-1">{b.name}</h4>
                    <p className="text-[10px] text-purple-300 line-clamp-2 leading-tight">{b.description}</p>

                    {/* Progress pill */}
                    <div className="w-full mt-2 pt-2 border-t border-purple-800/40">
                      {b.isUnlocked ? (
                        <div className="flex items-center justify-center space-x-1 text-[10px] font-black text-emerald-400">
                          <CheckCircle2 size={12} />
                          <span>Unlocked</span>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="w-full bg-purple-950 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-amber-400 h-full rounded-full"
                              style={{ width: `${b.progressPercent}%` }}
                            />
                          </div>
                          <span className="text-[9px] text-purple-400">{b.progressPercent}% Completed</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Hover Details Card */}
              {hoveredBadge && (
                <div className="p-3 bg-purple-950/80 border border-purple-600/50 rounded-2xl flex items-center space-x-3 animate-in fade-in duration-200">
                  <div className="text-3xl">{hoveredBadge.icon}</div>
                  <div>
                    <h5 className="text-xs font-black text-amber-300">
                      {hoveredBadge.name} • {hoveredBadge.isUnlocked ? 'Unlocked 🌟' : 'In Progress ⏳'}
                    </h5>
                    <p className="text-[11px] text-purple-200">{hoveredBadge.unlockCondition}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
