import React, { useState, useMemo, useRef } from 'react';
import {
  X,
  Printer,
  Download,
  Calendar,
  Clock,
  Flame,
  Award,
  Trophy,
  BookOpen,
  TrendingUp,
  BarChart3,
  CheckCircle2,
  Share2,
  Sparkles,
  ChevronRight,
  FileText,
  PieChart,
  Mail
} from 'lucide-react';
import { PomodoroLogEntry, UserProfile } from '../../types';
import { sendMailto, getSavedParentEmails } from '../../lib/emailUtils';
import { useGamification } from '../../context/GamificationContext';
import { useScrollLock } from '../../hooks/useScrollLock';

interface StudyReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: PomodoroLogEntry[];
  user: UserProfile;
  selectedGrade?: string;
  initialType?: 'daily' | 'weekly' | 'monthly';
}

export const StudyReportModal: React.FC<StudyReportModalProps> = ({
  isOpen,
  onClose,
  logs,
  user,
  selectedGrade = 'Class 8',
  initialType = 'monthly',
}) => {
  const { xp, level, levelTitle, streak } = useGamification();
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly'>(initialType);
  const [copied, setCopied] = useState<boolean>(false);
  const reportRef = useRef<HTMLDivElement>(null);

  // Synchronize initialType when opening
  React.useEffect(() => {
    setReportType(initialType);
  }, [initialType]);

  // Calculations for chosen report range
  const reportData = useMemo(() => {
    const now = new Date();
    const studentName = user.name || 'Infinity Study Scholar';
    const grade = user.grade || selectedGrade;

    let startDate: Date;
    let endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    let title = '';
    let subtitle = '';

    if (reportType === 'daily') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      title = `Daily Study Report • ${now.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}`;
      subtitle = 'Detailed single-day focus metrics, intervals, and subject distribution';
    } else if (reportType === 'weekly') {
      // Past 7 days
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
      title = `Weekly Study Report (${startDate.toLocaleDateString([], { month: 'short', day: 'numeric' })} – ${now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })})`;
      subtitle = '7-Day comprehensive performance, momentum curve, and habit analytics';
    } else {
      // Current Calendar Month
      startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      const monthName = now.toLocaleDateString([], { month: 'long', year: 'numeric' });
      title = `Monthly Academic Focus Report • ${monthName}`;
      subtitle = 'End-of-month holistic scholarship analysis, subject mastery, and productivity breakdown';
    }

    const startTs = startDate.getTime();
    const endTs = endDate.getTime();

    // Filter logs within window
    const windowLogs = logs.filter((l) => l.timestamp >= startTs && l.timestamp <= endTs);
    const focusLogs = windowLogs.filter((l) => l.mode === 'focus');
    const breakLogs = windowLogs.filter((l) => l.mode !== 'focus');

    const totalFocusMinutes = focusLogs.reduce((acc, l) => acc + l.durationMinutes, 0);
    const totalFocusHours = totalFocusMinutes / 60;
    const totalBreakMinutes = breakLogs.reduce((acc, l) => acc + l.durationMinutes, 0);
    const totalSessions = focusLogs.length;

    // Subject breakdown
    const subjectMap = new Map<string, number>();
    focusLogs.forEach((l) => {
      const subj = l.subject?.trim() || 'General Study';
      subjectMap.set(subj, (subjectMap.get(subj) || 0) + l.durationMinutes);
    });

    const subjectBreakdown = Array.from(subjectMap.entries())
      .map(([subject, minutes]) => ({
        subject,
        minutes,
        hours: Number((minutes / 60).toFixed(1)),
        percent: totalFocusMinutes > 0 ? Math.round((minutes / totalFocusMinutes) * 100) : 0,
      }))
      .sort((a, b) => b.minutes - a.minutes);

    // Days active in this window
    const dayMap = new Map<string, number>();
    focusLogs.forEach((l) => {
      const dStr = new Date(l.timestamp).toISOString().split('T')[0];
      dayMap.set(dStr, (dayMap.get(dStr) || 0) + l.durationMinutes);
    });

    // Calculate streak across all logs
    const allDayMap = new Map<string, number>();
    logs.forEach((l) => {
      if (l.mode === 'focus') {
        const dStr = new Date(l.timestamp).toISOString().split('T')[0];
        allDayMap.set(dStr, (allDayMap.get(dStr) || 0) + l.durationMinutes);
      }
    });

    let currentStreak = 0;
    let checkDate = new Date();
    const todayCheckStr = checkDate.toISOString().split('T')[0];
    if (allDayMap.has(todayCheckStr) && (allDayMap.get(todayCheckStr) || 0) > 0) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const cStr = checkDate.toISOString().split('T')[0];
      if (allDayMap.has(cStr) && (allDayMap.get(cStr) || 0) > 0) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    // Determine Streak Rank Title
    let streakTitle = 'Streak Apprentice';
    let streakBadge = '📜';
    if (currentStreak >= 30) {
      streakTitle = 'Streak Grandmaster';
      streakBadge = '💎';
    } else if (currentStreak >= 20) {
      streakTitle = 'Streak Champion';
      streakBadge = '👑';
    } else if (currentStreak >= 10) {
      streakTitle = 'Streak Master';
      streakBadge = '🌟';
    } else if (currentStreak >= 5) {
      streakTitle = 'Streak Scholar';
      streakBadge = '⚡';
    } else if (currentStreak >= 2) {
      streakTitle = 'Streak Knight';
      streakBadge = '🔥';
    }

    // Determine Academic Tier based on total focus hours
    const allFocusMinutes = logs
      .filter((l) => l.mode === 'focus')
      .reduce((sum, l) => sum + l.durationMinutes, 0);
    const allFocusHours = allFocusMinutes / 60;

    let academicTier = 'Apprentice';
    let academicBadge = '📜';
    if (allFocusHours >= 100) {
      academicTier = 'Head Librarian';
      academicBadge = '👑';
    } else if (allFocusHours >= 60) {
      academicTier = 'High Archivist';
      academicBadge = '🔮';
    } else if (allFocusHours >= 30) {
      academicTier = 'Senior Fellow';
      academicBadge = '🎖️';
    } else if (allFocusHours >= 15) {
      academicTier = 'Fellow';
      academicBadge = '🏛️';
    } else if (allFocusHours >= 5) {
      academicTier = 'Scholar';
      academicBadge = '🎓';
    } else if (allFocusHours >= 2) {
      academicTier = 'Page';
      academicBadge = '📖';
    }

    // Daily distribution bars for weekly / monthly
    const numDays = reportType === 'daily' ? 1 : reportType === 'weekly' ? 7 : Math.min(31, now.getDate());
    const timelineData: { dateStr: string; label: string; minutes: number }[] = [];

    if (reportType === 'daily') {
      // Hourly intervals
      for (let h = 6; h <= 23; h += 2) {
        const hLabel = `${h > 12 ? h - 12 : h}${h >= 12 ? 'pm' : 'am'}`;
        const countMins = focusLogs
          .filter((l) => {
            const lH = new Date(l.timestamp).getHours();
            return lH >= h && lH < h + 2;
          })
          .reduce((sum, l) => sum + l.durationMinutes, 0);
        timelineData.push({ dateStr: String(h), label: hLabel, minutes: countMins });
      }
    } else {
      for (let i = numDays - 1; i >= 0; i--) {
        const d = new Date(endDate);
        d.setDate(endDate.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const label = d.toLocaleDateString([], {
          month: reportType === 'monthly' ? 'numeric' : 'short',
          day: 'numeric',
        });
        const mins = dayMap.get(dateStr) || 0;
        timelineData.push({ dateStr, label, minutes: mins });
      }
    }

    const maxTimelineMin = Math.max(...timelineData.map((d) => d.minutes), 30);

    // Productivity Score (0 - 100)
    let targetHours = reportType === 'daily' ? 2 : reportType === 'weekly' ? 14 : 45;
    let score = Math.min(100, Math.round((totalFocusHours / targetHours) * 100));
    if (totalFocusHours > 0 && score < 25) score = Math.max(25, score);

    return {
      studentName,
      grade,
      title,
      subtitle,
      totalFocusMinutes,
      totalFocusHours,
      totalBreakMinutes,
      totalSessions,
      activeDays: dayMap.size,
      subjectBreakdown,
      currentStreak,
      streakTitle,
      streakBadge,
      academicTier,
      academicBadge,
      timelineData,
      maxTimelineMin,
      score,
      targetHours,
      focusLogs,
    };
  }, [logs, user, selectedGrade, reportType]);

  useScrollLock(isOpen);

  if (!isOpen) return null;

  // Print Report
  const handlePrint = () => {
    window.print();
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Session ID', 'Date', 'Time', 'Mode', 'Subject', 'Duration (Mins)'];
    const rows = reportData.focusLogs.map((l) => [
      l.id,
      new Date(l.timestamp).toLocaleDateString(),
      new Date(l.timestamp).toLocaleTimeString(),
      l.mode,
      `"${(l.subject || 'General Study').replace(/"/g, '""')}"`,
      l.durationMinutes,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Infinity_Study_${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Send Progress Report to Parents via mailto
  const handleEmailToParents = () => {
    const parentEmails = getSavedParentEmails();
    const motherEmail = user.motherEmail || parentEmails.motherEmail || '';
    const fatherEmail = user.fatherEmail || parentEmails.fatherEmail || '';

    const subject = `Infinity Study Progress Report: ${reportData.studentName} (${reportData.grade}) - ${reportData.title}`;
    let body = `🎓 INFINITY STUDY . HUB ♾️ - OFFICIAL ACADEMIC PROGRESS REPORT\n`;
    body += `==========================================================\n`;
    body += `STUDENT: ${reportData.studentName}\n`;
    body += `CLASS / GRADE: ${reportData.grade}\n`;
    body += `CURRENT LEVEL: Level ${level} (${levelTitle})\n`;
    body += `TOTAL XP EARNED: ${xp} XP ⚡\n`;
    body += `DAILY STUDY STREAK: ${reportData.currentStreak} Days (${reportData.streakBadge} ${reportData.streakTitle}) 🔥\n`;
    body += `ACADEMIC TIER: ${reportData.academicBadge} ${reportData.academicTier}\n`;
    body += `TOTAL FOCUS TIME: ${reportData.totalFocusHours.toFixed(1)} Hours (${reportData.totalFocusMinutes} mins)\n`;
    body += `STUDY SESSIONS COMPLETED: ${reportData.totalSessions} Sessions\n`;
    body += `REPORT PERIOD: ${reportData.title}\n`;
    body += `DATE GENERATED: ${new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}\n`;
    body += `==========================================================\n\n`;

    body += `📚 SUBJECT MASTERY & STUDY DISTRIBUTION:\n`;
    reportData.subjectBreakdown.forEach((s) => {
      body += `• ${s.subject}: ${s.hours} Hours (${s.minutes} mins) - ${s.percent}% of total focus\n`;
    });

    body += `\n==========================================================\n`;
    body += `🎯 100% Free AI Academic Suite • Infinity study . hub ♾️\n`;

    sendMailto({
      recipientEmail: motherEmail || user.email || '',
      ccEmail: fatherEmail,
      subject,
      bodyContent: body,
      customSuccessToast: '📧 Opening email client to send progress report to parents!',
    });
  };

  // Copy Summary text
  const handleCopySummary = () => {
    const text = `📊 Infinity study . hub ♾️ ${reportData.title}
👤 Student: ${reportData.studentName} (${reportData.grade})
⏱️ Total Focus: ${reportData.totalFocusHours.toFixed(1)} Hours (${reportData.totalFocusMinutes} mins)
🔥 Active Streak: ${reportData.currentStreak} Days (${reportData.streakBadge} ${reportData.streakTitle})
🎓 Academic Tier: ${reportData.academicBadge} ${reportData.academicTier}
🎯 Sessions Completed: ${reportData.totalSessions}
📚 Top Subjects: ${reportData.subjectBreakdown.map((s) => `${s.subject} (${s.hours}h)`).slice(0, 3).join(', ')}

Generated automatically on Infinity study . hub ♾️ The Table.`;

    try {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-purple-800/60 rounded-2xl flex flex-col shadow-2xl custom-scrollbar text-white">
        {/* Modal Header Bar */}
        <div className="p-4 sm:p-5 border-b border-purple-800/50 bg-[#101833] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-600/20 border border-purple-500/40 text-purple-300 flex items-center justify-center text-xl shrink-0 shadow-inner">
              📊
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
                  Study Performance Analytics & Report Center
                </h2>
                <span className="bg-purple-500/20 text-purple-300 text-[10px] font-black px-2 py-0.5 rounded-full border border-purple-400/30 uppercase">
                  Official
                </span>
              </div>
              <p className="text-xs text-purple-300/80">
                Verified focus records for <strong className="text-white">{reportData.studentName}</strong> ({reportData.grade})
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-purple-900/30 hover:bg-purple-800/50 text-purple-300 hover:text-white transition cursor-pointer"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Report Range Switcher & Action Toolbar */}
        <div className="px-4 sm:px-6 py-3 bg-[#0e152c] border-b border-purple-900/50 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          {/* Period selector */}
          <div className="p-1 bg-[#090f21] border border-purple-800/50 rounded-2xl flex items-center space-x-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setReportType('daily')}
              className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-xl text-xs font-black transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                reportType === 'daily'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
              }`}
            >
              <Clock size={13} />
              <span>Daily Report</span>
            </button>
            <button
              type="button"
              onClick={() => setReportType('weekly')}
              className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-xl text-xs font-black transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                reportType === 'weekly'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
              }`}
            >
              <Calendar size={13} />
              <span>Weekly Report</span>
            </button>
            <button
              type="button"
              onClick={() => setReportType('monthly')}
              className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-xl text-xs font-black transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                reportType === 'monthly'
                  ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-700 text-white shadow-md ring-1 ring-purple-400/50'
                  : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
              }`}
            >
              <Trophy size={13} />
              <span>Monthly Report 🏆</span>
            </button>
          </div>

          {/* Action Export Buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleEmailToParents}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black transition flex items-center space-x-1.5 shadow-md shadow-emerald-900/40 cursor-pointer"
              title="Send Full Progress Report to Mother & Father"
            >
              <Mail size={13} />
              <span>Email Parents 👨‍👩‍👧</span>
            </button>

            <button
              type="button"
              onClick={handleCopySummary}
              className="px-3 py-1.5 rounded-xl bg-purple-950/60 hover:bg-purple-900 border border-purple-700/50 text-xs font-bold text-purple-200 transition flex items-center space-x-1.5 cursor-pointer"
              title="Copy Summary Text"
            >
              <Share2 size={13} />
              <span>{copied ? 'Copied!' : 'Share'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-xl bg-purple-950/60 hover:bg-purple-900 border border-purple-700/50 text-xs font-bold text-purple-200 transition flex items-center space-x-1.5 cursor-pointer"
              title="Export CSV data"
            >
              <Download size={13} />
              <span>CSV Data</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black transition flex items-center space-x-1.5 shadow-md shadow-purple-900/50 cursor-pointer"
              title="Print or Save as PDF"
            >
              <Printer size={13} />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

        {/* Scrollable Printable Report Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 print:p-0 print:bg-white print:text-black">
          <div
            ref={reportRef}
            className="bg-[#0f172f] border border-purple-800/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl relative overflow-hidden"
          >
            {/* Top Report Header / Watermark */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-purple-800/40 pb-5">
              <div className="space-y-1">
                <div className="inline-flex items-center space-x-2 px-3 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-black uppercase tracking-wider border border-purple-500/30">
                  <span>🏛️ Infinity study . hub Official Academic Audit ♾️</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {reportData.title}
                </h1>
                <p className="text-xs text-purple-300/80">{reportData.subtitle}</p>
              </div>

              <div className="text-left sm:text-right bg-purple-900/30 border border-purple-700/30 p-3 rounded-2xl shrink-0">
                <div className="text-[10px] font-bold uppercase text-purple-300/70">Candidate</div>
                <div className="text-sm font-black text-white">{reportData.studentName}</div>
                <div className="text-xs font-bold text-amber-400">{reportData.grade} Scholar</div>
              </div>
            </div>

            {/* Core Metrics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {/* Total Focus */}
              <div className="p-4 rounded-2xl bg-[#161f3f] border border-purple-700/40 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-purple-300 tracking-wider">Total Focus</span>
                  <Clock size={15} className="text-purple-400" />
                </div>
                <div className="text-2xl font-black text-white tracking-tight">
                  {reportData.totalFocusHours.toFixed(1)} <span className="text-xs text-purple-300 font-bold">hrs</span>
                </div>
                <div className="text-[11px] text-purple-300/80 font-semibold">
                  {reportData.totalFocusMinutes} total minutes
                </div>
              </div>

              {/* Sessions Completed */}
              <div className="p-4 rounded-2xl bg-[#161f3f] border border-purple-700/40 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-purple-300 tracking-wider">Completed</span>
                  <CheckCircle2 size={15} className="text-emerald-400" />
                </div>
                <div className="text-2xl font-black text-white tracking-tight">
                  {reportData.totalSessions} <span className="text-xs text-purple-300 font-bold">Sessions</span>
                </div>
                <div className="text-[11px] text-emerald-300 font-semibold">
                  {reportData.totalBreakMinutes}m mindful rest
                </div>
              </div>

              {/* Active Streak & Streak Rank */}
              <div className="p-4 rounded-2xl bg-[#161f3f] border border-purple-700/40 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-purple-300 tracking-wider">Active Streak</span>
                  <Flame size={15} className="text-orange-400 animate-pulse fill-orange-400" />
                </div>
                <div className="text-2xl font-black text-white tracking-tight flex items-baseline space-x-1">
                  <span>{reportData.currentStreak}</span>
                  <span className="text-xs text-orange-400 font-bold">Days</span>
                </div>
                <div className="text-[11px] text-orange-300 font-semibold flex items-center space-x-1 truncate">
                  <span>{reportData.streakBadge}</span>
                  <span className="truncate">{reportData.streakTitle}</span>
                </div>
              </div>

              {/* Academic Rank Tier */}
              <div className="p-4 rounded-2xl bg-[#161f3f] border border-purple-700/40 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-purple-300 tracking-wider">Academic Rank</span>
                  <Trophy size={15} className="text-amber-400" />
                </div>
                <div className="text-2xl font-black text-amber-300 tracking-tight flex items-baseline space-x-1 truncate">
                  <span>{reportData.academicBadge}</span>
                  <span className="text-lg truncate">{reportData.academicTier}</span>
                </div>
                <div className="text-[11px] text-purple-300/80 font-semibold">
                  Verified Level Badge
                </div>
              </div>
            </div>

            {/* Visual Timeline Focus Chart */}
            <div className="p-5 rounded-2xl bg-[#141d3b] border border-purple-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <BarChart3 size={16} className="text-purple-400" />
                  <h3 className="text-xs font-black uppercase text-purple-200 tracking-wider">
                    {reportType === 'daily'
                      ? 'Hourly Focus Rhythm'
                      : reportType === 'weekly'
                      ? '7-Day Focus Distribution'
                      : 'Monthly Daily Progress Curve'}
                  </h3>
                </div>
                <span className="text-[10px] text-purple-300/70 font-semibold">
                  Values in Focus Minutes
                </span>
              </div>

              {/* Bars Chart */}
              <div className="h-32 flex items-end justify-between gap-1.5 pt-4 pb-1 border-b border-purple-800/40">
                {reportData.timelineData.map((pt, idx) => {
                  const barHeight = Math.max(6, Math.round((pt.minutes / reportData.maxTimelineMin) * 100));
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
                      {/* Tooltip */}
                      <div className="absolute -top-7 hidden group-hover:block z-10 px-2 py-0.5 bg-purple-950 border border-purple-600 rounded-md text-[10px] font-bold text-white whitespace-nowrap shadow-lg">
                        {pt.label}: {pt.minutes} mins
                      </div>
                      <div className="w-full bg-purple-900/30 rounded-t-lg h-24 flex items-end justify-center overflow-hidden">
                        <div
                          className="w-full bg-gradient-to-t from-purple-600 to-indigo-400 rounded-t-lg transition-all duration-500 group-hover:from-purple-500 group-hover:to-pink-400"
                          style={{ height: `${barHeight}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-bold text-purple-300/80 truncate max-w-full">
                        {pt.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Subject Breakdown & Mastery Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Subject Distribution List (7 cols) */}
              <div className="md:col-span-7 p-5 rounded-2xl bg-[#141d3b] border border-purple-800/40 space-y-3">
                <div className="flex items-center space-x-2">
                  <BookOpen size={16} className="text-purple-400" />
                  <h3 className="text-xs font-black uppercase text-purple-200 tracking-wider">
                    Subject Allocation Matrix
                  </h3>
                </div>

                {reportData.subjectBreakdown.length === 0 ? (
                  <div className="py-6 text-center text-xs text-purple-300/70">
                    No subject sessions logged in this timeframe yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {reportData.subjectBreakdown.map((subj, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-white flex items-center space-x-1.5">
                            <span className="w-2 h-2 rounded-full bg-purple-400" />
                            <span>{subj.subject}</span>
                          </span>
                          <span className="text-purple-300">
                            {subj.hours} hrs ({subj.percent}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-purple-950 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 rounded-full"
                            style={{ width: `${subj.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* AI Productivity Evaluation & End of Month Insights (5 cols) */}
              <div className="md:col-span-5 p-5 rounded-2xl bg-gradient-to-br from-[#182244] to-[#101833] border border-purple-700/40 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center space-x-1.5 text-amber-300 text-xs font-black uppercase tracking-wider">
                    <Sparkles size={14} />
                    <span>AI Academic Assessment</span>
                  </div>
                  <h4 className="text-sm font-black text-white">
                    {reportData.totalFocusHours >= 10
                      ? 'Exceptional Scholastic Dedication'
                      : reportData.totalFocusHours >= 3
                      ? 'Consistent Daily Progress'
                      : 'Developing Focus Habit'}
                  </h4>
                  <p className="text-xs text-purple-200/90 leading-relaxed">
                    {reportData.totalFocusMinutes > 0
                      ? `Student maintained an active ${reportData.currentStreak}-day streak with ${reportData.totalSessions} completed Pomodoro sessions. Focus consistency across ${reportData.subjectBreakdown.length || 1} subject(s) shows strong intellectual endurance.`
                      : 'Complete your first Pomodoro session on The Table to generate your verified study metrics and unlock higher academic ranks.'}
                  </p>
                </div>

                <div className="p-3 bg-purple-950/70 rounded-xl border border-purple-800/40 text-[11px] text-purple-200 flex items-center justify-between">
                  <span className="font-bold">Focus Habit Score:</span>
                  <span className="font-black text-amber-400 text-sm">{reportData.score}/100</span>
                </div>
              </div>
            </div>

            {/* Report Footer / Signature */}
            <div className="pt-4 border-t border-purple-800/40 flex flex-col sm:flex-row items-center justify-between text-[10px] text-purple-400/80 gap-2">
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-white">Infinity study . hub ♾️ The Table</span>
                <span>•</span>
                <span>Verified AI Learning Platform for Classes 1-12</span>
              </div>
              <div>Generated on {new Date().toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
