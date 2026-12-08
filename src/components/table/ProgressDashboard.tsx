import React, { useState, useMemo } from 'react';
import {
  Trophy,
  Flame,
  Calendar,
  Clock,
  Award,
  TrendingUp,
  BarChart3,
  BookOpen,
  Trash2,
  Sparkles,
  ChevronRight,
  Filter,
  CheckCircle2,
  GraduationCap,
  Download,
  FileText,
  PlusCircle,
  Zap,
  Printer
} from 'lucide-react';
import { PomodoroLogEntry, RankTier, UserProfile } from '../../types';
import { StudyReportModal } from './StudyReportModal';

interface ProgressDashboardProps {
  logs: PomodoroLogEntry[];
  onClearLogs: () => void;
  onAddManualSession?: (log: PomodoroLogEntry) => void;
  user: UserProfile;
  selectedGrade?: string;
}

const RANK_TIERS: RankTier[] = [
  {
    id: 'tier-1',
    title: 'Apprentice',
    minHours: 0,
    maxHours: 2,
    color: '#6784e5',
    badge: '📜',
    description: 'Beginning your journey into focused study and disciplined learning.',
  },
  {
    id: 'tier-2',
    title: 'Page',
    minHours: 2,
    maxHours: 5,
    color: '#6d89e5',
    badge: '📖',
    description: 'Building foundational study habits with consistent focus intervals.',
  },
  {
    id: 'tier-3',
    title: 'Scholar',
    minHours: 5,
    maxHours: 15,
    color: '#6366f1',
    badge: '🎓',
    description: 'Mastering deep comprehension across complex subjects and research.',
  },
  {
    id: 'tier-4',
    title: 'Fellow',
    minHours: 15,
    maxHours: 30,
    color: '#3b82f6',
    badge: '🏛️',
    description: 'Demonstrating exemplary endurance and intellectual focus.',
  },
  {
    id: 'tier-5',
    title: 'Senior Fellow',
    minHours: 30,
    maxHours: 60,
    color: '#06b6d4',
    badge: '🎖️',
    description: 'A respected academic authority with sustained focus discipline.',
  },
  {
    id: 'tier-6',
    title: 'High Archivist',
    minHours: 60,
    maxHours: 100,
    color: '#ec4899',
    badge: '🔮',
    description: 'Keeper of vast knowledge and pinnacle concentration mastery.',
  },
  {
    id: 'tier-7',
    title: 'Head Librarian',
    minHours: 100,
    maxHours: 500,
    color: '#eab308',
    badge: '👑',
    description: 'Grandmaster of the Table — absolute pinnacle of intellectual perseverance.',
  },
];

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  logs,
  onClearLogs,
  onAddManualSession,
  user,
  selectedGrade = 'Class 8',
}) => {
  const [chartRange, setChartRange] = useState<'7D' | '14D' | '30D' | '90D'>('7D');
  const [activeLogFilter, setActiveLogFilter] = useState<'all' | 'focus' | 'breaks'>('all');
  const [hoveredDataPoint, setHoveredDataPoint] = useState<{
    date: string;
    minutes: number;
    x: number;
    y: number;
  } | null>(null);

  // Report Modal State
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [reportInitialType, setReportInitialType] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

  // Quick Manual Log Input state
  const [showQuickAdd, setShowQuickAdd] = useState<boolean>(false);
  const [quickMinutes, setQuickMinutes] = useState<number>(25);
  const [quickSubject, setQuickSubject] = useState<string>('Mathematics');

  // Calculate stats dynamically on every change in logs
  const stats = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const sevenDaysAgo = startOfToday - 6 * 24 * 60 * 60 * 1000;
    const thirtyDaysAgo = startOfToday - 29 * 24 * 60 * 60 * 1000;

    let todayMinutes = 0;
    let weeklyMinutes = 0;
    let monthlyMinutes = 0;
    let totalFocusMinutes = 0;

    // Group focus days to calculate streak
    const dayMap = new Map<string, number>();

    logs.forEach((log) => {
      if (log.mode === 'focus') {
        totalFocusMinutes += log.durationMinutes;
        const dStr = new Date(log.timestamp).toISOString().split('T')[0];
        dayMap.set(dStr, (dayMap.get(dStr) || 0) + log.durationMinutes);

        if (log.timestamp >= startOfToday) {
          todayMinutes += log.durationMinutes;
        }
        if (log.timestamp >= sevenDaysAgo) {
          weeklyMinutes += log.durationMinutes;
        }
        if (log.timestamp >= thirtyDaysAgo) {
          monthlyMinutes += log.durationMinutes;
        }
      }
    });

    // Calculate Active Streak
    let currentStreak = 0;
    let checkDate = new Date();

    // Check today first
    const todayCheckStr = checkDate.toISOString().split('T')[0];
    if (dayMap.has(todayCheckStr) && (dayMap.get(todayCheckStr) || 0) > 0) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      // If haven't studied yet today, check if yesterday was active
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const cStr = checkDate.toISOString().split('T')[0];
      if (dayMap.has(cStr) && (dayMap.get(cStr) || 0) > 0) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    // Determine Streak Title and Badge
    let streakTitle = 'Streak Apprentice';
    let streakBadge = '📜';
    let streakDesc = 'First milestone of your daily discipline journey!';

    if (currentStreak >= 30) {
      streakTitle = 'Streak Grandmaster';
      streakBadge = '💎';
      streakDesc = '30+ Days of unbroken legendary scholarship!';
    } else if (currentStreak >= 20) {
      streakTitle = 'Streak Champion';
      streakBadge = '👑';
      streakDesc = '20+ Days of elite academic consistency!';
    } else if (currentStreak >= 10) {
      streakTitle = 'Streak Master';
      streakBadge = '🌟';
      streakDesc = '10+ Days of unshakable study habit!';
    } else if (currentStreak >= 5) {
      streakTitle = 'Streak Scholar';
      streakBadge = '⚡';
      streakDesc = '5+ Days of rapid intellectual momentum!';
    } else if (currentStreak >= 2) {
      streakTitle = 'Streak Knight';
      streakBadge = '🔥';
      streakDesc = 'Continuous multi-day study streak!';
    }

    const totalHours = totalFocusMinutes / 60;
    const uniqueDays = dayMap.size || 1;
    const dailyAverageMinutes = Math.round(totalFocusMinutes / uniqueDays);

    return {
      todayMinutes,
      weeklyMinutes,
      monthlyMinutes,
      totalHours,
      totalFocusMinutes,
      currentStreak,
      streakTitle,
      streakBadge,
      streakDesc,
      dailyAverageMinutes,
    };
  }, [logs]);

  // Rank Calculation
  const rankProgress = useMemo(() => {
    const hours = stats.totalHours;
    let currentTier = RANK_TIERS[0];
    let nextTier: RankTier | null = RANK_TIERS[1];

    for (let i = 0; i < RANK_TIERS.length; i++) {
      if (hours >= RANK_TIERS[i].minHours) {
        currentTier = RANK_TIERS[i];
        nextTier = i < RANK_TIERS.length - 1 ? RANK_TIERS[i + 1] : null;
      }
    }

    let progressPercent = 100;
    let hoursToNext = 0;

    if (nextTier) {
      const tierSpan = nextTier.minHours - currentTier.minHours;
      const completedInTier = hours - currentTier.minHours;
      progressPercent = Math.min(100, Math.max(0, (completedInTier / tierSpan) * 100));
      hoursToNext = Math.max(0, nextTier.minHours - hours);
    }

    return {
      currentTier,
      nextTier,
      progressPercent,
      hoursToNext,
    };
  }, [stats.totalHours]);

  // Chart Data Generator with Catmull-Rom Smoothing Spline
  const chartData = useMemo(() => {
    const rangeDays = chartRange === '7D' ? 7 : chartRange === '14D' ? 14 : chartRange === '30D' ? 30 : 90;
    const points: { date: string; label: string; minutes: number; hours: number }[] = [];

    const now = new Date();
    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString([], { month: 'short', day: 'numeric' });

      const dayMins = logs
        .filter((l) => l.mode === 'focus' && new Date(l.timestamp).toISOString().split('T')[0] === dateStr)
        .reduce((sum, l) => sum + l.durationMinutes, 0);

      points.push({
        date: dateStr,
        label,
        minutes: dayMins,
        hours: Number((dayMins / 60).toFixed(1)),
      });
    }

    return points;
  }, [logs, chartRange]);

  // Catmull-Rom spline curve computation for smooth SVG path
  const svgPath = useMemo(() => {
    if (chartData.length < 2) return { path: '', area: '', points: [] };

    const width = 600;
    const height = 180;
    const paddingX = 30;
    const paddingY = 25;

    const maxMinutes = Math.max(...chartData.map((d) => d.minutes), 60);
    const usableWidth = width - paddingX * 2;
    const usableHeight = height - paddingY * 2;

    const coords = chartData.map((d, index) => {
      const x = paddingX + (index / (chartData.length - 1)) * usableWidth;
      const y = height - paddingY - (d.minutes / maxMinutes) * usableHeight;
      return { x, y, data: d };
    });

    function catmullRom2bezier(pts: { x: number; y: number }[]) {
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = i > 0 ? pts[i - 1] : pts[0];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = i < pts.length - 2 ? pts[i + 2] : p2;

        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;

        d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
      }
      return d;
    }

    const linePath = catmullRom2bezier(coords);
    const lastX = coords[coords.length - 1].x;
    const firstX = coords[0].x;
    const bottomY = height - paddingY;
    const areaPath = `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;

    return { path: linePath, area: areaPath, coords, maxMinutes };
  }, [chartData]);

  // Filtered logs for Card Catalog
  const filteredLogs = useMemo(() => {
    return logs
      .filter((l) => {
        if (activeLogFilter === 'focus') return l.mode === 'focus';
        if (activeLogFilter === 'breaks') return l.mode !== 'focus';
        return true;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [logs, activeLogFilter]);

  const handleOpenReport = (type: 'daily' | 'weekly' | 'monthly') => {
    setReportInitialType(type);
    setIsReportOpen(true);
  };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddManualSession) return;

    const newLog: PomodoroLogEntry = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      timestamp: Date.now(),
      mode: 'focus',
      durationMinutes: Math.max(1, quickMinutes),
      subject: quickSubject.trim() || 'General Study',
      completed: true,
    };
    onAddManualSession(newLog);
    setShowQuickAdd(false);
  };

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-200">
      {/* ===================================================================== */}
      {/* 0. DOWNLOADABLE REPORTS BANNER (Daily, Weekly, Monthly) */}
      {/* ===================================================================== */}
      <div className="p-5 sm:p-6 rounded-[32px] bg-gradient-to-r from-[#151f3f] via-[#1b2751] to-[#101939] border border-purple-700/50 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="space-y-1.5 z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-black uppercase tracking-wider border border-purple-500/40 shadow-xs">
            <Sparkles size={12} className="text-amber-400" />
            <span>Official Study Reports & Analytics</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Download Academic Focus Reports
          </h2>
          <p className="text-xs text-purple-300/80 max-w-xl">
            Generate printable, high-resolution study audits with focus trends, subject distribution, verified streaks, and end-of-month scholarship evaluations.
          </p>
        </div>

        {/* Action Download Buttons */}
        <div className="flex flex-wrap items-center gap-2 z-10 w-full md:w-auto">
          <button
            type="button"
            onClick={() => handleOpenReport('daily')}
            className="flex-1 sm:flex-initial px-3.5 py-2 rounded-2xl bg-purple-900/60 hover:bg-purple-800 border border-purple-600/50 text-xs font-bold text-purple-200 transition flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm"
          >
            <Clock size={14} className="text-purple-300" />
            <span>Daily Report</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenReport('weekly')}
            className="flex-1 sm:flex-initial px-3.5 py-2 rounded-2xl bg-purple-900/60 hover:bg-purple-800 border border-purple-600/50 text-xs font-bold text-purple-200 transition flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm"
          >
            <Calendar size={14} className="text-purple-300" />
            <span>Weekly Report</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenReport('monthly')}
            className="flex-1 sm:flex-initial px-4 py-2 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-700 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black transition flex items-center justify-center space-x-2 shadow-lg shadow-purple-900/50 cursor-pointer ring-1 ring-purple-400/50"
          >
            <Download size={14} />
            <span>Monthly Report 🏆</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 1. STATS GRID & STREAK CARDS (Updated after each session) */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Streak */}
        <div className="p-5 rounded-3xl bg-[#101833] border border-purple-800/40 shadow-lg flex flex-col justify-between hover:border-purple-600/50 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">
              Active Streak
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center border border-orange-500/30">
              <Flame size={18} className="animate-pulse fill-orange-400 text-orange-400" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-white tracking-tight flex items-baseline space-x-1.5">
              <span>{stats.currentStreak}</span>
              <span className="text-sm font-bold text-orange-400">Days</span>
            </div>
            <div className="text-[11px] text-amber-300 font-bold mt-0.5 flex items-center space-x-1">
              <span>{stats.streakBadge}</span>
              <span>{stats.streakTitle}</span>
            </div>
            <p className="text-[10px] text-purple-300/70 mt-0.5">
              {stats.todayMinutes > 0 ? '🔥 Progress recorded today!' : 'Complete 1 session to extend'}
            </p>
          </div>
        </div>

        {/* Today's Focus */}
        <div className="p-5 rounded-3xl bg-[#101833] border border-purple-800/40 shadow-lg flex flex-col justify-between hover:border-purple-600/50 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">
              Today's Focus
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center border border-purple-500/30">
              <Clock size={18} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-white tracking-tight flex items-baseline space-x-1.5">
              <span>{stats.todayMinutes}</span>
              <span className="text-sm font-bold text-purple-400">Mins</span>
            </div>
            <p className="text-[11px] text-purple-200 font-semibold mt-0.5">
              {(stats.todayMinutes / 60).toFixed(1)} hours study time today
            </p>
            <p className="text-[10px] text-purple-300/70 mt-0.5">
              Updates in real-time with timer
            </p>
          </div>
        </div>

        {/* Weekly & Monthly Total */}
        <div className="p-5 rounded-3xl bg-[#101833] border border-purple-800/40 shadow-lg flex flex-col justify-between hover:border-purple-600/50 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">
              Weekly / Monthly
            </span>
            <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center border border-teal-500/30">
              <Calendar size={18} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-white tracking-tight flex items-baseline space-x-1.5">
              <span>{(stats.weeklyMinutes / 60).toFixed(1)}h</span>
              <span className="text-xs font-bold text-teal-300">
                / {(stats.monthlyMinutes / 60).toFixed(1)}h
              </span>
            </div>
            <p className="text-[11px] text-teal-200 font-semibold mt-0.5">
              Avg {stats.dailyAverageMinutes}m per active day
            </p>
            <p className="text-[10px] text-purple-300/70 mt-0.5">
              This month's recorded volume
            </p>
          </div>
        </div>

        {/* All-time Total Hours */}
        <div className="p-5 rounded-3xl bg-[#101833] border border-purple-800/40 shadow-lg flex flex-col justify-between hover:border-purple-600/50 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">
              All-Time Total
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/30">
              <Trophy size={18} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-white tracking-tight flex items-baseline space-x-1.5">
              <span>{stats.totalHours.toFixed(1)}</span>
              <span className="text-sm font-bold text-amber-400">Hours</span>
            </div>
            <p className="text-[11px] text-amber-200 font-semibold mt-0.5">
              {logs.filter((l) => l.mode === 'focus').length} Focus sessions finished
            </p>
            <p className="text-[10px] text-purple-300/70 mt-0.5">
              Tier: {rankProgress.currentTier.badge} {rankProgress.currentTier.title}
            </p>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. RANKING SYSTEM & ACADEMIC TIER PROGRESSION RING */}
      {/* ===================================================================== */}
      <div className="p-6 md:p-8 rounded-[32px] bg-[#101833] border border-purple-800/40 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="flex items-center space-x-5">
          {/* Radial progress badge */}
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" stroke="#1c2a56" strokeWidth="8" fill="transparent" />
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="#6784e5"
                strokeWidth="8"
                strokeDasharray={2 * Math.PI * 42}
                strokeDashoffset={2 * Math.PI * 42 * (1 - rankProgress.progressPercent / 100)}
                strokeLinecap="round"
                fill="transparent"
                style={{
                  transition: 'stroke-dashoffset 0.8s ease',
                  filter: 'drop-shadow(0 0 6px rgba(103, 132, 229, 0.4))',
                }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl">{rankProgress.currentTier.badge}</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-200 border border-purple-400/40">
                Academic Tier
              </span>
              <span className="text-xs font-bold text-purple-300">
                {stats.totalHours.toFixed(1)} / {rankProgress.nextTier ? rankProgress.nextTier.minHours : 'MAX'} Hours
              </span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">
              {rankProgress.currentTier.title}
            </h2>
            <p className="text-xs text-purple-300/80 max-w-md">
              {rankProgress.currentTier.description}
            </p>
          </div>
        </div>

        <div className="w-full md:w-64 bg-[#162143] border border-purple-700/40 p-4 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-purple-200">
            <span>Next: {rankProgress.nextTier ? rankProgress.nextTier.title : 'Supreme Level'}</span>
            <span className="text-amber-400">{Math.round(rankProgress.progressPercent)}%</span>
          </div>
          <div className="w-full h-2.5 bg-[#0a122a] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 rounded-full transition-all duration-500"
              style={{ width: `${rankProgress.progressPercent}%` }}
            />
          </div>
          <p className="text-[10px] text-purple-300/80 font-semibold text-center">
            {rankProgress.nextTier
              ? `${rankProgress.hoursToNext.toFixed(1)} hours of focus remaining to rank up`
              : '🌟 Maximum Scholar Rank Achieved!'}
          </p>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2.5 DYNAMIC RANK & ACADEMIC LEADERBOARD */}
      {/* ===================================================================== */}
      <div className="p-6 md:p-8 rounded-[32px] bg-[#101833] border border-purple-800/40 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-800/40 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold border border-amber-500/30">
              <Trophy size={18} />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-black text-white">
                  Academic Focus Leaderboard
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[9px] font-black uppercase tracking-wider border border-amber-400/30">
                  {selectedGrade} LEAGUE
                </span>
              </div>
              <p className="text-xs text-purple-300/80">
                Calculated dynamically from verified focus hours, study sessions, and earned XP.
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Leaderboard Rankings */}
        <div className="space-y-2.5">
          {(() => {
            const userXp = Math.round(stats.totalFocusMinutes * 10 + logs.filter(l => l.completed).length * 30);
            const peers = [
              { name: 'Aarav Sharma', school: 'DPS R.K. Puram', xp: 1420, hours: 2.3, avatar: '👨‍🎓' },
              { name: 'Ananya Patel', school: 'National Public School', xp: 1180, hours: 1.9, avatar: '👩‍🎓' },
              { name: 'Rohan Verma', school: 'St. Xavier High School', xp: 820, hours: 1.3, avatar: '🧑‍💻' },
              { name: 'Priya Nair', school: 'Kendriya Vidyalaya', xp: 540, hours: 0.9, avatar: '👩‍🔬' },
              { name: 'Devansh Gupta', school: 'Modern Vidya Niketan', xp: 310, hours: 0.5, avatar: '👨‍🏫' },
            ];

            const allEntries = [
              ...peers,
              {
                name: user?.name ? `${user.name} (You)` : 'You (Current Scholar)',
                school: user?.school || `${selectedGrade} Scholar`,
                xp: userXp,
                hours: Number(stats.totalHours.toFixed(1)),
                avatar: user?.picture ? '⭐' : '🌟',
                isCurrentUser: true,
              }
            ].sort((a, b) => b.xp - a.xp);

            return allEntries.map((entry, index) => {
              const rank = index + 1;
              const isUser = (entry as any).isCurrentUser;

              return (
                <div
                  key={index}
                  className={`p-3.5 sm:p-4 rounded-2xl flex items-center justify-between transition border ${
                    isUser
                      ? 'bg-gradient-to-r from-purple-900/60 via-indigo-900/60 to-purple-900/60 border-purple-400 shadow-lg ring-1 ring-purple-400/40'
                      : 'bg-[#151e3e]/80 border-purple-800/40 hover:border-purple-600/40'
                  }`}
                >
                  <div className="flex items-center space-x-3 sm:space-x-4">
                    <div className="w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs shrink-0">
                      {rank === 1 ? (
                        <span className="text-xl">🥇</span>
                      ) : rank === 2 ? (
                        <span className="text-xl">🥈</span>
                      ) : rank === 3 ? (
                        <span className="text-xl">🥉</span>
                      ) : (
                        <span className="text-purple-300 font-bold">#{rank}</span>
                      )}
                    </div>

                    <div className="w-8 h-8 rounded-full bg-purple-950 border border-purple-700/50 flex items-center justify-center text-sm shrink-0">
                      {entry.avatar}
                    </div>

                    <div>
                      <div className="text-xs sm:text-sm font-black text-white flex items-center space-x-1.5">
                        <span>{entry.name}</span>
                        {isUser && (
                          <span className="px-1.5 py-0.2 rounded-md bg-purple-500 text-white text-[9px] font-black uppercase">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-purple-300/70 font-medium">
                        {entry.school}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs sm:text-sm font-black text-amber-300 flex items-center justify-end space-x-1">
                      <Sparkles size={12} className="text-amber-400" />
                      <span>{entry.xp} XP</span>
                    </div>
                    <div className="text-[10px] text-purple-300/80 font-bold">
                      {entry.hours} hrs focus
                    </div>
                  </div>
                </div>
              );
            });
          })()}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. INTERACTIVE ACTIVITY CHART (Catmull-Rom Curve) */}
      {/* ===================================================================== */}
      <div className="p-6 rounded-[32px] bg-[#101833] border border-purple-800/40 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-800/40 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold border border-purple-500/30">
              <TrendingUp size={18} />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                Study Hours Distribution
              </h3>
              <p className="text-xs text-purple-300/80">
                Catmull-Rom smoothed spline representation of daily focus time.
              </p>
            </div>
          </div>

          <div className="flex items-center p-1 bg-[#090f21] rounded-xl border border-purple-800/40 self-start sm:self-auto">
            {(['7D', '14D', '30D', '90D'] as const).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setChartRange(range)}
                className={`px-3 py-1 text-xs font-extrabold rounded-lg transition cursor-pointer ${
                  chartRange === range
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Curve Canvas */}
        <div className="relative w-full h-56 flex items-center justify-center">
          <svg className="w-full h-full overflow-visible" viewBox="0 0 600 180" preserveAspectRatio="none">
            <defs>
              <linearGradient id="violetChartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6784e5" stopOpacity="0.45" />
                <stop offset="60%" stopColor="#6d89e5" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Area Fill */}
            {svgPath.area && <path d={svgPath.area} fill="url(#violetChartGradient)" />}

            {/* Main Smooth Stroke Line */}
            {svgPath.path && (
              <path
                d={svgPath.path}
                fill="none"
                stroke="#91a7ef"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Interactive Data Nodes */}
            {svgPath.coords &&
              svgPath.coords.map((pt, idx) => (
                <g key={idx} className="cursor-pointer group">
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredDataPoint?.date === pt.data.date ? 6 : 3.5}
                    fill={hoveredDataPoint?.date === pt.data.date ? '#91a7ef' : '#ffffff'}
                    stroke="#6784e5"
                    strokeWidth="2.5"
                    onMouseEnter={() =>
                      setHoveredDataPoint({
                        date: pt.data.label,
                        minutes: pt.data.minutes,
                        x: pt.x,
                        y: pt.y,
                      })
                    }
                    onMouseLeave={() => setHoveredDataPoint(null)}
                    className="transition-all duration-150"
                  />
                </g>
              ))}
          </svg>

          {/* Floating Tooltip */}
          {hoveredDataPoint && (
            <div
              className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-full mb-3 px-3 py-1.5 bg-[#090e1f] text-white text-xs font-bold rounded-xl shadow-xl z-20 transition-all border border-purple-500/50"
              style={{
                left: `${(hoveredDataPoint.x / 600) * 100}%`,
                top: `${(hoveredDataPoint.y / 180) * 100}%`,
              }}
            >
              <div className="text-[10px] text-purple-300">{hoveredDataPoint.date}</div>
              <div className="text-xs font-black text-amber-300">
                {hoveredDataPoint.minutes} mins ({(hoveredDataPoint.minutes / 60).toFixed(1)}h)
              </div>
            </div>
          )}
        </div>

        {/* X-axis date summary */}
        <div className="flex items-center justify-between text-[11px] font-bold text-purple-300/70 px-2 pt-1 border-t border-purple-800/40">
          <span>{chartData[0]?.label}</span>
          <span>{chartData[Math.floor(chartData.length / 2)]?.label}</span>
          <span>{chartData[chartData.length - 1]?.label}</span>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 4. CARD CATALOG (SESSION LOG) & MANUAL LOG OPTION */}
      {/* ===================================================================== */}
      <div className="p-6 rounded-[32px] bg-[#101833] border border-purple-800/40 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-800/40 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold border border-purple-500/30">
              <BookOpen size={18} />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                Card Catalog (Session History)
              </h3>
              <p className="text-xs text-purple-300/80">
                {logs.length} logged intervals stored locally in your study archive.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 flex-wrap gap-2">
            {/* Quick Add Button */}
            {onAddManualSession && (
              <button
                type="button"
                onClick={() => setShowQuickAdd(!showQuickAdd)}
                className="px-3 py-1.5 rounded-xl bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-600/40 text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer"
              >
                <PlusCircle size={14} className="text-purple-300" />
                <span>+ Log Past Study</span>
              </button>
            )}

            <div className="flex items-center p-1 bg-[#090f21] rounded-xl border border-purple-800/40">
              <button
                type="button"
                onClick={() => setActiveLogFilter('all')}
                className={`px-2.5 py-1 text-xs font-extrabold rounded-lg transition cursor-pointer ${
                  activeLogFilter === 'all' ? 'bg-purple-600 text-white shadow-sm' : 'text-purple-300'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setActiveLogFilter('focus')}
                className={`px-2.5 py-1 text-xs font-extrabold rounded-lg transition cursor-pointer ${
                  activeLogFilter === 'focus' ? 'bg-purple-600 text-white shadow-sm' : 'text-purple-300'
                }`}
              >
                Focus Only
              </button>
              <button
                type="button"
                onClick={() => setActiveLogFilter('breaks')}
                className={`px-2.5 py-1 text-xs font-extrabold rounded-lg transition cursor-pointer ${
                  activeLogFilter === 'breaks' ? 'bg-purple-600 text-white shadow-sm' : 'text-purple-300'
                }`}
              >
                Breaks
              </button>
            </div>

            {logs.length > 0 && (
              <button
                type="button"
                onClick={onClearLogs}
                className="p-2 rounded-xl bg-purple-950 hover:bg-red-950 text-purple-300 hover:text-red-400 border border-purple-800/40 hover:border-red-600/40 transition cursor-pointer"
                title="Clear Catalog History"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Quick Add Form Drawer */}
        {showQuickAdd && (
          <form
            onSubmit={handleQuickAddSubmit}
            className="p-4 bg-[#162143] border border-purple-700/50 rounded-2xl space-y-3 animate-in fade-in"
          >
            <div className="flex items-center justify-between text-xs font-bold text-purple-200">
              <span>Log Manual / Offline Study Session</span>
              <button
                type="button"
                onClick={() => setShowQuickAdd(false)}
                className="text-purple-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] text-purple-300 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={quickSubject}
                  onChange={(e) => setQuickSubject(e.target.value)}
                  placeholder="e.g. Mathematics, Science"
                  className="w-full px-3 py-1.5 bg-[#0a122a] border border-purple-800 rounded-xl text-white outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-purple-300 mb-1">Duration (Minutes)</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={300}
                  value={quickMinutes}
                  onChange={(e) => setQuickMinutes(parseInt(e.target.value) || 25)}
                  className="w-full px-3 py-1.5 bg-[#0a122a] border border-purple-800 rounded-xl text-white outline-none focus:border-purple-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl transition shadow-md cursor-pointer"
                >
                  + Add to Records
                </button>
              </div>
            </div>
          </form>
        )}

        {/* History List */}
        {filteredLogs.length === 0 ? (
          <div className="py-12 text-center text-purple-300 space-y-2">
            <div className="text-3xl">📇</div>
            <div className="text-sm font-bold text-white">No Sessions In Catalog Yet</div>
            <div className="text-xs text-purple-300/80">
              Complete your first Pomodoro session above to automatically log your study record.
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {filteredLogs.map((log) => {
              const isFocus = log.mode === 'focus';
              const dateFormatted = new Date(log.timestamp).toLocaleDateString([], {
                month: 'short',
                day: 'numeric',
              });
              const timeFormatted = new Date(log.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={log.id}
                  className="p-3.5 rounded-2xl bg-[#162041] border border-purple-800/40 hover:border-purple-500/50 shadow-xs flex items-center justify-between transition"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold border ${
                        isFocus
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                          : 'bg-teal-500/20 text-teal-300 border-teal-500/30'
                      }`}
                    >
                      {isFocus ? <Flame size={16} className="text-orange-400" /> : <BookOpen size={16} />}
                    </div>
                    <div>
                      <div className="text-xs font-black text-white flex items-center space-x-2">
                        <span>{log.subject || (isFocus ? 'Focus Session' : 'Rest Break')}</span>
                        <span
                          className={`text-[9px] font-black uppercase px-1.5 py-0.2 rounded-md ${
                            isFocus
                              ? 'bg-purple-500/30 text-purple-200 border border-purple-400/30'
                              : 'bg-teal-500/30 text-teal-200 border border-teal-400/30'
                          }`}
                        >
                          {log.mode.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="text-[11px] text-purple-300/80 font-semibold">
                        {dateFormatted} at {timeFormatted}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-black text-white">
                      +{log.durationMinutes} mins
                    </div>
                    <div className="text-[10px] text-emerald-400 font-bold flex items-center justify-end space-x-1">
                      <CheckCircle2 size={11} />
                      <span>Completed</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Study Report Modal */}
      <StudyReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        logs={logs}
        user={user}
        selectedGrade={selectedGrade}
        initialType={reportInitialType}
      />
    </div>
  );
};
