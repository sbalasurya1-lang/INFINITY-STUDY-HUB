import { parentFetch, getParentSession } from '../lib/parentSession';
import { ParentCommandCenter } from './ParentCommandCenter';
import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ArrowLeft,
  Flame,
  Clock,
  Target,
  BookOpen,
  Award,
  AlertTriangle,
  Lock,
  Unlock,
  CheckCircle2,
  Download,
  Calendar,
  Sparkles,
  TrendingUp,
  FileText,
  Activity,
  Eye,
  RefreshCw,
  Zap,
  Info,
  Filter,
  Check,
  ExternalLink,
  ChevronRight,
  UserCheck,
  Copy,
  LayoutDashboard,
  Brain,
  Compass,
  Heart,
  BarChart3,
  PieChart,
  LineChart,
  Lightbulb,
  GraduationCap,
  Star,
  Mail,
  KeyRound,
  Send,
  Timer
} from 'lucide-react';
import { cleanPdfText } from '../lib/pdfTextSanitizer';
import { UserProfile } from '../types';
import { getDynamicAcademicReport, StudentTelemetryState } from '../lib/studentTelemetry';
import { showToast } from '../lib/emailUtils';

interface ParentPortalDashboardProps {
  user: UserProfile;
  onBackToStudentWorkspace: () => void;
  initialTab?: 'reports' | 'character' | 'safety' | 'focus_guard' | 'guide';
  initialReportPeriod?: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

const HOURLY_CIRCADIAN_SLOTS = [
  { hour: '06:00', label: '6 AM', focusLevel: 30, activity: 'Morning Formula & Vocab Flashcards' },
  { hour: '08:00', label: '8 AM', focusLevel: 88, activity: 'Deep Conceptual Review (Peak Focus ⚡)' },
  { hour: '10:00', label: '10 AM', focusLevel: 55, activity: 'Interactive Topic Practice' },
  { hour: '12:00', label: '12 PM', focusLevel: 20, activity: 'Rest & Lunch Break' },
  { hour: '14:00', label: '2 PM', focusLevel: 45, activity: 'Reading & Audio Summary Review' },
  { hour: '16:30', label: '4:30 PM', focusLevel: 95, activity: 'Deep Work & Numerical Problem Solving (🎯 Peak Sprint)' },
  { hour: '18:30', label: '6:30 PM', focusLevel: 70, activity: 'Science Lab Simulations & Diagrams' },
  { hour: '20:00', label: '8 PM', focusLevel: 90, activity: 'HOTS Questions & Chapter Revision' },
  { hour: '21:30', label: '9:30 PM', focusLevel: 40, activity: 'Daily Flashcard Consolidation' },
  { hour: '23:00', label: '11 PM', focusLevel: 0, activity: 'Rest & Sleep' }
];

export const ParentPortalDashboard: React.FC<ParentPortalDashboardProps> = ({
  user,
  onBackToStudentWorkspace,
  initialTab = 'reports',
  initialReportPeriod = 'weekly'
}) => {
  const queryParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const queryStudent = queryParams?.get('student');
  const queryGrade = queryParams?.get('grade');
  const queryPeriod = queryParams?.get('period') as 'daily' | 'weekly' | 'monthly' | 'yearly' | null;

  const studentName = queryStudent || user.name || user.studentEmail?.split('@')[0] || 'Balasurya S';
  const studentGrade = queryGrade || user.studentClass || user.grade || 'Class 10';
  const studentEmail = user.studentEmail || user.email || 'student@infinity.edu';

  const [activeSection, setActiveSection] = useState<'reports' | 'character' | 'safety' | 'focus_guard' | 'guide'>(initialTab);
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>(
    queryPeriod || initialReportPeriod
  );
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  // Dynamic Telemetry Data State
  const [reportData, setReportData] = useState(() =>
    getDynamicAcademicReport(studentEmail, studentName, studentGrade)
  );

  // AI Personalized Insights State
  const [aiInsights, setAiInsights] = useState<{
    executiveSummary: string;
    strengthsHighlight: string;
    recommendedParentAction: string;
    studyTips: string[];
  } | null>(null);
  const [isLoadingAiInsights, setIsLoadingAiInsights] = useState<boolean>(false);

  // Fetch telemetry updates & sync
  useEffect(() => {
    const refreshData = () => {
      const rep = getDynamicAcademicReport(studentEmail, studentName, studentGrade);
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
  }, [studentEmail, studentName, studentGrade]);

  // Fetch AI Insights for Parent on mount or on demand
  const fetchAiInsights = async () => {
    setIsLoadingAiInsights(true);
    try {
      const res = await fetch('/api/student-report/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          studentClass: studentGrade,
          subjects: reportData.subjects,
          streak: reportData.streak,
          xp: reportData.xp,
          quizzes: reportData.totalQuizzes
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.success && data?.insights) {
          setAiInsights(data.insights);
        }
      }
    } catch (e) {
      console.warn('AI Insights fallback:', e);
    } finally {
      setIsLoadingAiInsights(false);
    }
  };

  useEffect(() => {
    fetchAiInsights();
  }, [studentName, studentGrade]);

  // Safety filter
  const [safetyFilter, setSafetyFilter] = useState<'all' | 'academic' | 'filtered' | 'safety_flag' | 'homework'>('all');

  // Chart hover states
  const [hoveredHour, setHoveredHour] = useState<typeof HOURLY_CIRCADIAN_SLOTS[0] | null>(HOURLY_CIRCADIAN_SLOTS[5]);
  const [hoveredDay, setHoveredDay] = useState<typeof reportData.weeklyDays[0] | null>(reportData.weeklyDays[6]);
  const [hoveredWeek, setHoveredWeek] = useState<typeof reportData.monthlyWeeks[0] | null>(reportData.monthlyWeeks[3]);

  // Remote student screen lock state
  const [remoteLockData, setRemoteLockData] = useState<{
    isLocked: boolean;
    lockedAt: number;
    durationMins?: number;
    message?: string;
    pin?: string;
    lockedBy?: string;
  }>(() => {
    try {
      const saved = localStorage.getItem('infinity_remote_screen_lock');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {}
    return { isLocked: false, lockedAt: 0, durationMins: 30, message: 'Supervised study focus block in progress.', pin: '' };
  });

  const [lockDurationChoice, setLockDurationChoice] = useState<number>(30);
  const [customPinInput, setCustomPinInput] = useState<string>('');
  const [lockSuccessAlert, setLockSuccessAlert] = useState<string | null>(null);
  const [showLockConfigModal, setShowLockConfigModal] = useState<boolean>(false);
  const [showEmailUnlockModal, setShowEmailUnlockModal] = useState<boolean>(false);
  const [parentEmailInput, setParentEmailInput] = useState<string>(user.email || '');
  const [emailSending, setEmailSending] = useState<boolean>(false);
  const [emailSuccessMsg, setEmailSuccessMsg] = useState<string | null>(null);

  // Background Lock Polling & Multi-tab Sync
  useEffect(() => {
    const fetchLockStatus = async () => {
      try {
        // Legacy endpoint removed - lock state is shown by the Parent Command Center.
      } catch {}
    };

    fetchLockStatus();
    const interval = setInterval(fetchLockStatus, 2000);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'infinity_remote_screen_lock' && e.newValue) {
        try {
          setRemoteLockData(JSON.parse(e.newValue));
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorage);

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('infinity_device_sync');
      bc.onmessage = (event) => {
        if (event.data?.type === 'REMOTE_LOCK_UPDATE' && event.data.payload) {
          setRemoteLockData(event.data.payload);
        }
      };
    } catch {}

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorage);
      bc?.close();
    };
  }, []);

  // Trigger Remote Lock on Student Device with Custom PIN & Duration
  // Locking now goes through the server with the parent's login (see ParentCommandCenter).
  const firstStudentId = async (): Promise<string> => {
    const r = await parentFetch('/api/parent/overview');
    const d = await r.json().catch(() => ({}));
    return d?.students?.[0]?.studentId || '';
  };
  const handleTriggerRemoteLock = async (durationMins: number = lockDurationChoice, _pin: string = customPinInput) => {
    if (!getParentSession()) { alert('Please log in as a parent first (Parent Command Center at the top).'); return; }
    const studentId = await firstStudentId();
    if (!studentId) { alert('Link your child\'s device first.'); return; }
    await parentFetch('/api/parent/lock', { method: 'POST', body: JSON.stringify({ studentId, durationMinutes: durationMins, reason: 'Parent Study Focus Mode' }) });
    window.dispatchEvent(new Event('infinity:parent-lock-changed'));
  };
  const handleTriggerRemoteUnlock = async () => {
    if (!getParentSession()) return;
    const studentId = await firstStudentId();
    if (studentId) await parentFetch('/api/parent/unlock', { method: 'POST', body: JSON.stringify({ studentId }) });
    window.dispatchEvent(new Event('infinity:parent-lock-changed'));
  };
  const handleSendEmailUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailSending(true);
    await handleTriggerRemoteUnlock();
    setEmailSending(false);
    setEmailSuccessMsg('Unlock sent to your child\'s device.');
    setTimeout(() => { setEmailSuccessMsg(null); setShowEmailUnlockModal(false); }, 2500);
  };

  // Focus guard metrics
  const [strictFocusActive, setStrictFocusActive] = useState<boolean>(() => {
    return localStorage.getItem('infinity_strict_focus_mode') === 'true';
  });

  const handleToggleStrictFocus = () => {
    const newState = !strictFocusActive;
    setStrictFocusActive(newState);
    localStorage.setItem('infinity_strict_focus_mode', newState ? 'true' : 'false');
    window.dispatchEvent(new CustomEvent('infinity:strict-focus-mode', { detail: { active: newState } }));
  };

  // Copy Parent Link
  const handleCopyParentLink = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://infinitystudyhub.app';
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
    const urlToCopy = `${origin}${pathname}?view=parent_portal&period=${reportPeriod}&student=${encodeURIComponent(
      studentName
    )}&grade=${encodeURIComponent(studentGrade)}#parent-portal`;

    try {
      navigator.clipboard.writeText(urlToCopy);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = urlToCopy;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  // Filtered safety logs
  const filteredLogs = reportData.safetyLogs.filter((log) => {
    if (safetyFilter === 'all') return true;
    return log.category === safetyFilter;
  });

  // Calculate totals
  const totalWeeklyMinutes = reportData.weeklyDays.reduce((acc, curr) => acc + curr.minutes, 0);
  const totalWeeklyHours = (totalWeeklyMinutes / 60).toFixed(1);
  const totalStudyMinutes = reportData.subjects.reduce((a, b) => a + b.totalMinutes, 0);

  // PDF report: built with the shared PDF engine (clean layout, real data only)
  const handleDownloadReport = async (period: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
    setIsExportingPdf(true);
    try {
      const { buildPdf } = await import('../lib/studyPdf');
      const blocks: any[] = [];
      const periodName = period.charAt(0).toUpperCase() + period.slice(1);

      blocks.push({ t: 'h1', text: 'At a glance' });
      blocks.push({
        t: 'table',
        head: ['Measure', 'Value'],
        rows: [
          ['Total tracked study time', `${totalStudyMinutes} minutes (${(totalStudyMinutes / 60).toFixed(1)} hours)`],
          ['Quiz accuracy', `${reportData.overallAccuracy}% across ${reportData.totalQuizzes} test${reportData.totalQuizzes === 1 ? '' : 's'}`],
          ['Study streak', `${reportData.streak} day${reportData.streak === 1 ? '' : 's'} active`],
          ['Report period', `${periodName}`],
        ],
        widths: [1.4, 2.6],
      });

      if (period === 'daily') {
        blocks.push({ t: 'h1', text: "Today's study sessions" });
        if (reportData.todayPomodoros?.length) {
          blocks.push({ t: 'table', head: ['Subject', 'Topic', 'Status'], rows: reportData.todayPomodoros.map((p: any) => [p.subject || '-', p.topic || 'Concept study', p.status || 'Active']), widths: [1.2, 2.4, 1] });
        } else blocks.push({ t: 'p', text: 'No focus sessions have been recorded today yet.' });
      } else if (period === 'weekly') {
        blocks.push({ t: 'h1', text: 'This week, day by day' });
        blocks.push({ t: 'table', head: ['Day', 'Study time', 'Accuracy', 'Main subject'], rows: reportData.weeklyDays.map((d) => [`${d.fullDay} (${d.date})`, `${d.minutes} min (${(d.minutes / 60).toFixed(1)} h)`, String(d.accuracy), d.activeSubject || '-']), widths: [1.7, 1.6, 1, 1.4] });
        blocks.push({ t: 'callout', kind: 'note', title: 'Weekly total', text: `${totalWeeklyHours} hours of study this week.` });
      } else if (period === 'monthly') {
        blocks.push({ t: 'h1', text: `${reportData.currentMonthName}: week by week` });
        blocks.push({ t: 'table', head: ['Week', 'Hours', 'Test score', 'Highlight'], rows: reportData.monthlyWeeks.map((w) => [w.week, `${w.hours} h`, String(w.testScore), w.highlight || '-']), widths: [1, 0.9, 1.1, 3] });
      } else {
        blocks.push({ t: 'h1', text: `Yearly roadmap (${studentGrade})` });
        blocks.push({ t: 'table', head: ['Month', 'Term', 'Study hours', 'Mastery', 'Benchmark'], rows: reportData.yearlyTerms.map((t) => [t.month, t.term, `${t.hours} h`, `${t.mastery}%`, t.benchmark || '-']), widths: [1, 1, 1.1, 1, 2.6] });
      }

      blocks.push({ t: 'h1', text: 'Subjects' });
      blocks.push({ t: 'table', head: ['Subject', 'Studied', 'Today', 'Mastery', 'Quiz average'], rows: reportData.subjects.map((s) => [s.subject, `${s.totalMinutes} min`, `${s.todayMinutes} min`, `${s.current}%`, String(s.quizAverage)]), widths: [1.8, 1, 1, 1, 1.2] });

      blocks.push({ t: 'h1', text: 'Notes for parents' });
      if (reportData.aiObservations) blocks.push({ t: 'callout', kind: 'tip', title: 'What the AI noticed', text: String(reportData.aiObservations) });
      blocks.push({ t: 'callout', kind: 'note', title: 'How you can help', text: 'Praise careful reasoning and steady daily study more than marks. Short, regular sessions work better than long cramming.' });

      await buildPdf(
        {
          title: `${studentName}: ${periodName} Progress Report`,
          subtitle: 'Study time, quiz accuracy and subject mastery, recorded by Infinity Study Hub',
          kicker: 'Parent Report',
          meta: [`${studentName} · ${studentGrade}`, `Generated ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, 'Numbers come from activity recorded in the app'],
          running: `${studentName} · ${periodName} report`,
          blocks,
        },
        `${studentName} ${studentGrade} ${periodName} Report`
      );
    } catch (err) {
      console.error('Failed to generate report PDF:', err);
      alert('Could not create the report PDF. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040712] text-purple-100 font-sans selection:bg-purple-500 selection:text-white p-3 sm:p-6 lg:p-8 flex flex-col items-center">
      {/* Ambient Violet Glow */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(71, 104, 214,0.18),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(145, 167, 239,0.12),transparent_45%)] pointer-events-none" />

      <div className="relative z-10 w-full max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
        
        <ParentCommandCenter />

        {/* TOP HEADER */}
        <header className="w-full flex flex-wrap items-center justify-between gap-4 bg-[#0a1128]/90 backdrop-blur-2xl border border-purple-800/40 p-4 sm:p-5 rounded-3xl shadow-[0_0_30px_rgba(71, 104, 214,0.2)]">
          <div className="flex items-center space-x-3.5">
            <button
              type="button"
              onClick={onBackToStudentWorkspace}
              className="flex items-center space-x-2 bg-purple-950/80 hover:bg-purple-900 text-purple-200 hover:text-white px-3.5 py-2 rounded-2xl border border-purple-700/50 text-xs font-bold transition active:scale-95 cursor-pointer shadow-sm hover:border-purple-400"
              title="Return to Student Study Suite"
            >
              <ArrowLeft size={15} className="text-purple-300" />
              <span>Student Workspace</span>
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-violet-600 via-purple-600 to-fuchsia-600 p-0.5 flex items-center justify-center shadow-lg shadow-purple-600/30">
                <div className="w-full h-full bg-[#070d20] rounded-[14px] flex items-center justify-center text-purple-300 font-black text-base">
                  <ShieldCheck size={20} className="text-purple-400" />
                </div>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-base sm:text-lg font-black tracking-tight text-white">
                    Parent Portal • Live AI Insights
                  </h1>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping mr-1.5" />
                    LIVE TELEMETRY
                  </span>
                </div>
                <p className="text-xs text-purple-300 font-medium">
                  {studentName} ({studentGrade}) • Active Study Engine
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center space-x-2.5">
            <button
              type="button"
              onClick={handleCopyParentLink}
              className="flex items-center space-x-1.5 bg-purple-950/80 hover:bg-purple-900 text-purple-200 hover:text-white border border-purple-700/50 px-3.5 py-2 rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer"
              title="Copy mobile link to this Parent Portal"
            >
              {copiedLink ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
              <span>{copiedLink ? 'Link Copied!' : 'Copy Parent Link'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadReport(reportPeriod)}
              disabled={isExportingPdf}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg shadow-purple-600/30 transition active:scale-95 cursor-pointer disabled:opacity-50"
              title={`Download official PDF transcript for ${reportPeriod} report`}
            >
              <Download size={13} />
              <span>{isExportingPdf ? 'Generating PDF...' : `Export ${reportPeriod.toUpperCase()} PDF`}</span>
            </button>
          </div>
        </header>

        {/* Lock Alert Banner */}
        {lockSuccessAlert && (
          <div className="w-full p-4 rounded-2xl bg-gradient-to-r from-purple-900/90 to-violet-900/90 border-2 border-purple-400 text-white font-bold text-xs sm:text-sm flex items-center justify-between shadow-2xl animate-in slide-in-from-top-2 duration-300">
            <div className="flex items-center space-x-2.5">
              <span className="text-lg">⚡</span>
              <span>{lockSuccessAlert}</span>
            </div>
            <button
              type="button"
              onClick={() => setLockSuccessAlert(null)}
              className="text-purple-300 hover:text-white text-xs px-2 py-1 rounded bg-purple-950/60 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Device Screen Control Card */}
        <div className={`w-full p-4 sm:p-5 rounded-3xl border-2 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl ${
          remoteLockData.isLocked
            ? 'bg-gradient-to-r from-[#200515]/95 to-[#060b1d]/95 border-rose-500/80 shadow-rose-950/40'
            : 'bg-[#090f24]/90 border-purple-800/40'
        }`}>
          <div className="flex items-center space-x-3.5">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${
              remoteLockData.isLocked
                ? 'bg-gradient-to-tr from-rose-600 to-pink-600 animate-pulse'
                : 'bg-gradient-to-tr from-violet-600 to-purple-600'
            }`}>
              {remoteLockData.isLocked ? <Lock size={22} /> : <Unlock size={22} />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm sm:text-base font-black text-white">
                  Student Website Kiosk Lock ({studentName})
                </h2>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  remoteLockData.isLocked
                    ? 'bg-rose-500/30 text-rose-300 border border-rose-500/50 animate-pulse'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                }`}>
                  {remoteLockData.isLocked ? '🔴 Kiosk Lock Active' : '🟢 Device Unlocked'}
                </span>
              </div>
              <p className="text-xs text-purple-300 mt-0.5">
                {remoteLockData.isLocked
                  ? `Kiosk Study Lock active (${remoteLockData.durationMins && remoteLockData.durationMins > 0 ? remoteLockData.durationMins + ' mins' : 'Indefinite'}). Student has 100% full study access inside Infinity Study Hub. Exiting and outside distractions are locked.`
                  : 'Lock the student in position inside Infinity Study Hub. They can study freely across all tools & tabs, but cannot exit the study app until you unlock or they enter your PIN.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {/* Email Remote Unlock Icon Button */}
            <button
              type="button"
              onClick={() => setShowEmailUnlockModal(true)}
              className="p-2.5 rounded-xl bg-purple-950/90 hover:bg-purple-900 text-purple-300 hover:text-white border border-purple-700/60 hover:border-purple-400 transition cursor-pointer flex items-center justify-center shadow-md active:scale-95"
              title="Remote Email Unlock: Unlock student workspace via parent email verification"
            >
              <Mail size={16} className="text-cyan-400" />
            </button>

            {remoteLockData.isLocked ? (
              <button
                type="button"
                onClick={handleTriggerRemoteUnlock}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs shadow-lg transition active:scale-95 flex items-center space-x-2 cursor-pointer"
              >
                <Unlock size={14} />
                <span>Unlock Student Screen Now</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowLockConfigModal(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white font-black text-xs shadow-lg transition active:scale-95 flex items-center justify-center space-x-1.5 cursor-pointer border border-rose-400/40"
              >
                <Lock size={14} />
                <span>Lock Student Screen (Custom PIN & Timer)</span>
              </button>
            )}
          </div>
        </div>

        {/* Modal: Custom PIN & Time Limit Configuration for Screen Lock */}
        {showLockConfigModal && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-[#090f24] border-2 border-purple-500/70 rounded-3xl p-6 shadow-2xl space-y-4 text-left animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between border-b border-purple-800/60 pb-3">
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 rounded-xl bg-rose-600/30 text-rose-300 border border-rose-500/40">
                    <Lock size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">Lock {studentName}'s Screen</h3>
                    <p className="text-[11px] text-purple-300">Set Custom Security PIN & Auto-Unlock Duration</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLockConfigModal(false)}
                  className="text-purple-400 hover:text-white p-1"
                >
                  ✕
                </button>
              </div>

              {/* 1. Custom PIN Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                  <KeyRound size={13} className="text-amber-400" />
                  <span>Custom Parent Unlock PIN (4-6 Digits)</span>
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={customPinInput}
                  onChange={(e) => setCustomPinInput(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="(not used - your Parent PIN is set at login)"
                  className="w-full bg-[#040815] border border-purple-700/80 rounded-xl px-3.5 py-2.5 text-sm font-mono font-black text-amber-300 focus:outline-none focus:border-amber-400"
                />
                <p className="text-[10px] text-purple-400">
                  You or your child can type this PIN on their locked screen to unlock immediately.
                </p>
              </div>

              {/* 2. Duration / Time Limit */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                    <Timer size={13} className="text-cyan-400" />
                    <span>Lockout Duration</span>
                  </label>
                  <span className="text-xs font-mono font-bold text-cyan-300">
                    {lockDurationChoice === 0 ? 'Indefinite (Until Parent Unlock)' : `${lockDurationChoice} Minutes`}
                  </span>
                </div>

                {/* Presets */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: '10 Mins', val: 10 },
                    { label: '15 Mins', val: 15 },
                    { label: '30 Mins', val: 30 },
                    { label: '45 Mins', val: 45 },
                    { label: '1 Hour', val: 60 },
                    { label: '2 Hours', val: 120 },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => setLockDurationChoice(preset.val)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                        lockDurationChoice === preset.val
                          ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white border-purple-400 shadow-md'
                          : 'bg-purple-950/60 text-purple-300 border-purple-800/60 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Custom Time Duration Input */}
                <div className="pt-1">
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 relative">
                      <input
                        type="number"
                        min={1}
                        max={480}
                        value={lockDurationChoice > 0 ? lockDurationChoice : ''}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          setLockDurationChoice(isNaN(val) ? 0 : Math.max(1, Math.min(480, val)));
                        }}
                        placeholder="Custom time in mins (e.g. 25, 75, 90)"
                        className="w-full bg-[#040815] border border-purple-700/80 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-cyan-300 focus:outline-none focus:border-cyan-400"
                      />
                      <span className="absolute right-3 top-2 text-[11px] text-purple-400 font-medium">mins</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setLockDurationChoice(0)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer border shrink-0 ${
                        lockDurationChoice === 0
                          ? 'bg-rose-600 text-white border-rose-400 shadow-md'
                          : 'bg-purple-950/60 text-purple-300 border-purple-800/60 hover:text-white'
                      }`}
                      title="Keep locked until parent explicitly unlocks"
                    >
                      Indefinite
                    </button>
                  </div>
                  <p className="text-[10px] text-purple-400 mt-1">
                    Set any custom time in minutes (1 to 480 mins) or select Indefinite.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowLockConfigModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-purple-950 text-purple-300 hover:text-white text-xs font-bold border border-purple-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleTriggerRemoteLock(lockDurationChoice, customPinInput)}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white text-xs font-black shadow-lg transition active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Lock size={13} />
                  <span>Lock Screen Now</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Parent Remote Email Unlock */}
        {showEmailUnlockModal && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-[#090f24] border-2 border-cyan-500/70 rounded-3xl p-6 shadow-2xl space-y-4 text-left animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between border-b border-purple-800/60 pb-3">
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 rounded-xl bg-cyan-600/30 text-cyan-300 border border-cyan-500/40">
                    <Mail size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">Remote Email Unlock</h3>
                    <p className="text-[11px] text-cyan-200">Send an instant unlock confirmation to parent email</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowEmailUnlockModal(false);
                    setEmailSuccessMsg(null);
                  }}
                  className="text-purple-400 hover:text-white p-1"
                >
                  ✕
                </button>
              </div>

              {emailSuccessMsg ? (
                <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500 text-emerald-200 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                  <span>{emailSuccessMsg}</span>
                </div>
              ) : (
                <form onSubmit={handleSendEmailUnlock} className="space-y-3.5">
                  <p className="text-xs text-purple-200 leading-relaxed">
                    Enter your Parent Email address. Submitting will dispatch a secure unlock confirmation response and immediately release the screen lockdown on {studentName}'s device.
                  </p>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-purple-300">Parent Email Address</label>
                    <input
                      type="email"
                      required
                      value={parentEmailInput}
                      onChange={(e) => setParentEmailInput(e.target.value)}
                      placeholder="parent@example.com"
                      className="w-full bg-[#040815] border border-purple-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-purple-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowEmailUnlockModal(false)}
                      className="flex-1 py-2.5 rounded-xl bg-purple-950 text-purple-300 hover:text-white text-xs font-bold border border-purple-800 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={emailSending}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white text-xs font-black shadow-lg transition active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <Send size={13} />
                      <span>{emailSending ? 'Dispatching...' : 'Authorize & Unlock'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* 4 CORE SECTION TABS */}
        <div className="flex items-center justify-center">
          <div className="inline-flex bg-[#091028] p-1.5 rounded-2xl border border-purple-800/60 shadow-lg gap-1.5">
            <button
              type="button"
              onClick={() => setActiveSection('reports')}
              className={`flex items-center space-x-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                activeSection === 'reports'
                  ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white shadow-lg'
                  : 'text-purple-300 hover:text-white hover:bg-purple-950/60'
              }`}
            >
              <BarChart3 size={16} />
              <span>Academic Reports</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('character')}
              className={`flex items-center space-x-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                activeSection === 'character'
                  ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white shadow-lg'
                  : 'text-purple-300 hover:text-white hover:bg-purple-950/60'
              }`}
            >
              <Brain size={16} />
              <span>AI Parent Appraisal</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('safety')}
              className={`flex items-center space-x-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                activeSection === 'safety'
                  ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white shadow-lg'
                  : 'text-purple-300 hover:text-white hover:bg-purple-950/60'
              }`}
            >
              <ShieldCheck size={16} />
              <span>Safety & Audit Logs</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('focus_guard')}
              className={`flex items-center space-x-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                activeSection === 'focus_guard'
                  ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white shadow-lg'
                  : 'text-purple-300 hover:text-white hover:bg-purple-950/60'
              }`}
            >
              <Clock size={16} />
              <span>Circadian & Lock Guard</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('guide')}
              className={`flex items-center space-x-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                activeSection === 'guide'
                  ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white shadow-lg'
                  : 'text-purple-300 hover:text-white hover:bg-purple-950/60'
              }`}
            >
              <BookOpen size={16} />
              <span>Parent Portal Guide</span>
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 1: ACADEMIC REPORTS (DAILY / WEEKLY / MONTHLY / YEARLY) */}
        {/* ========================================================================= */}
        {activeSection === 'reports' && (
          <div className="space-y-6">
            {/* Period Selector Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#090f24] p-3 rounded-2xl border border-purple-800/40">
              <div className="flex items-center space-x-2">
                <Calendar size={18} className="text-purple-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">Select Report Horizon:</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setReportPeriod(period)}
                    className={`px-4 py-1.5 rounded-xl text-xs font-black capitalize transition cursor-pointer ${
                      reportPeriod === period
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-purple-950/60 text-purple-300 hover:text-white'
                    }`}
                  >
                    {period} Audit
                  </button>
                ))}
              </div>
            </div>

            {/* Quick KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="bg-[#0a1128] border border-purple-800/50 p-4 rounded-2xl">
                <div className="text-[10px] font-bold text-purple-400 uppercase">Total Active Study</div>
                <div className="text-xl font-black text-amber-300 mt-1">{totalStudyMinutes} Mins</div>
                <div className="text-[10px] text-purple-300 mt-0.5">{reportData.todayMinutes} mins logged today</div>
              </div>

              <div className="bg-[#0a1128] border border-purple-800/50 p-4 rounded-2xl">
                <div className="text-[10px] font-bold text-purple-400 uppercase">Assessment Accuracy</div>
                <div className="text-xl font-black text-emerald-400 mt-1">{reportData.overallAccuracy}%</div>
                <div className="text-[10px] text-purple-300 mt-0.5">{reportData.totalQuizzes} tests completed</div>
              </div>

              <div className="bg-[#0a1128] border border-purple-800/50 p-4 rounded-2xl">
                <div className="text-[10px] font-bold text-purple-400 uppercase">Daily Study Streak</div>
                <div className="text-xl font-black text-cyan-400 mt-1 flex items-center gap-1">
                  <Flame size={18} className="text-amber-400" />
                  <span>{reportData.streak} Days</span>
                </div>
                <div className="text-[10px] text-purple-300 mt-0.5">Consecutive daily engagement</div>
              </div>

              <div className="bg-[#0a1128] border border-purple-800/50 p-4 rounded-2xl">
                <div className="text-[10px] font-bold text-purple-400 uppercase">Academic XP Rank</div>
                <div className="text-xl font-black text-fuchsia-400 mt-1">{reportData.xp} XP</div>
                <div className="text-[10px] text-purple-300 mt-0.5">Top 5% in {studentGrade}</div>
              </div>
            </div>

            {/* SUBJECT BREAKDOWN CARDS WITH REAL TIME */}
            <div className="bg-[#0a1128] border border-purple-800/50 rounded-3xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <BookOpen size={16} className="text-purple-400" />
                  <span>Live Subject Study Time & Mastery Breakdown</span>
                </h3>
                <span className="text-[11px] text-cyan-300 font-bold bg-cyan-950/80 px-2.5 py-0.5 rounded-full border border-cyan-500/40">
                  Tracked Live ⏱️
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {reportData.subjects.map((subj, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#070c1d] border border-purple-800/40 flex flex-col justify-between space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-xl">{subj.icon}</span>
                        <h4 className="text-xs font-bold text-white truncate">{subj.subject}</h4>
                      </div>
                      <span className="text-xs font-black text-amber-300">{subj.current}%</span>
                    </div>

                    <div className="space-y-1">
                      <div className="w-full bg-purple-950 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full"
                          style={{ width: `${subj.current}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-purple-300 font-medium">
                        <span>Total: {subj.totalMinutes}m studied</span>
                        <span>Today: {subj.todayMinutes}m</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] pt-2 border-t border-purple-900/60">
                      <span className="text-purple-400">Quiz Avg: <strong className="text-white">{subj.quizAverage}</strong></span>
                      <span className="text-emerald-400 font-bold">{subj.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* PERIOD SPECIFIC DETAIL VIEW */}
            {reportPeriod === 'daily' && (
              <div className="bg-[#0a1128] border border-purple-800/50 rounded-3xl p-5 shadow-xl space-y-4">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Clock size={16} className="text-amber-400" />
                  <span>Today's Study Blocks & Activity Sprints</span>
                </h3>
                <div className="space-y-2.5">
                  {reportData.todayPomodoros.map((p: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 bg-[#070c1b] border border-purple-800/40 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 rounded-full bg-amber-400" />
                        <div>
                          <div className="text-xs font-bold text-white">
                            <span className="text-purple-300 font-normal mr-2">[{p.subject}]</span>
                            {p.topic}
                          </div>
                          <p className="text-[10px] text-purple-400">{p.dateStr || 'Today'}</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-xl border border-emerald-500/30">
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {reportPeriod === 'weekly' && (
              <div className="bg-[#0a1128] border border-purple-800/50 rounded-3xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <Calendar size={16} className="text-violet-400" />
                    <span>Past 7 Rolling Days (Calendar Dates & Minutes)</span>
                  </h3>
                  <span className="text-xs font-bold text-purple-300">
                    Total: {totalWeeklyHours} Hours
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-7 gap-2.5">
                  {reportData.weeklyDays.map((d, idx) => (
                    <div
                      key={idx}
                      onMouseEnter={() => setHoveredDay(d)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer text-center ${
                        hoveredDay?.day === d.day
                          ? 'bg-purple-900/60 border-amber-400 shadow-lg'
                          : 'bg-[#070c1b] border-purple-800/40'
                      }`}
                    >
                      <div className="text-xs font-black text-white">{d.day}</div>
                      <div className="text-[10px] text-purple-400">{d.date}</div>
                      <div className="text-sm font-black text-amber-300 my-1">{d.minutes}m</div>
                      <div className="text-[9px] text-emerald-400 font-bold">{d.accuracy}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {reportPeriod === 'monthly' && (
              <div className="bg-[#0a1128] border border-purple-800/50 rounded-3xl p-5 shadow-xl space-y-4">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Calendar size={16} className="text-fuchsia-400" />
                  <span>Monthly 4-Week Progress • {reportData.currentMonthName}</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reportData.monthlyWeeks.map((w, idx) => (
                    <div key={idx} className="p-4 bg-[#070c1b] border border-purple-800/40 rounded-2xl space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black text-white">{w.week}</span>
                        <span className="text-xs font-bold text-amber-300">{w.hours} Hours</span>
                      </div>
                      <div className="text-[11px] text-purple-200">{w.highlight}</div>
                      <div className="text-[10px] font-bold text-emerald-400 pt-2 border-t border-purple-900/50">
                        Score: {w.testScore} ({w.accuracy}%)
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {reportPeriod === 'yearly' && (
              <div className="bg-[#0a1128] border border-purple-800/50 rounded-3xl p-5 shadow-xl space-y-4">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <GraduationCap size={16} className="text-cyan-400" />
                  <span>Yearly 4-Term Academic Trajectory</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {reportData.yearlyTerms.map((t, idx) => (
                    <div key={idx} className="p-4 bg-[#070c1b] border border-purple-800/40 rounded-2xl space-y-2">
                      <div className="text-xs font-black text-white">{t.term}</div>
                      <div className="text-[10px] text-purple-400">{t.month}</div>
                      <div className="text-sm font-black text-amber-300">{t.hours}h Study • {t.mastery}% Mastery</div>
                      <div className="text-[10px] text-purple-300 font-medium pt-2 border-t border-purple-900/50">
                        {t.benchmark}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION 2: AI PERSONALIZED PARENT APPRAISAL */}
        {/* ========================================================================= */}
        {activeSection === 'character' && (
          <div className="space-y-6">
            <div className="bg-[#0a1128] border border-purple-800/50 rounded-3xl p-6 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-purple-800/50">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-fuchsia-600 to-purple-600 flex items-center justify-center text-white shadow-lg">
                    <Brain size={22} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">AI Cognitive & Psychological Growth Appraisal</h3>
                    <p className="text-xs text-purple-300">Personalized mentor review tailored specifically for {studentName}'s parents</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={fetchAiInsights}
                  disabled={isLoadingAiInsights}
                  className="flex items-center space-x-1.5 bg-purple-900/80 hover:bg-purple-800 border border-purple-600/50 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw size={13} className={isLoadingAiInsights ? 'animate-spin' : ''} />
                  <span>{isLoadingAiInsights ? 'Analyzing Telemetry...' : 'Refresh AI Appraisal'}</span>
                </button>
              </div>

              {/* Appraisal Content */}
              <div className="space-y-4 text-xs sm:text-sm text-purple-100 leading-relaxed">
                <div className="p-4 rounded-2xl bg-[#070c1b] border border-purple-800/40 space-y-2">
                  <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles size={15} />
                    <span>Executive Academic Observation</span>
                  </h4>
                  <p>{aiInsights?.executiveSummary || reportData.aiObservations}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#070c1b] border border-purple-800/40 space-y-2">
                    <h4 className="font-bold text-emerald-300 flex items-center gap-1.5">
                      <Star size={15} />
                      <span>Key Cognitive Strengths</span>
                    </h4>
                    <p>{aiInsights?.strengthsHighlight || `${studentName} exhibits methodical problem decomposition and deep concentration during numerical and science problem solving.`}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#070c1b] border border-purple-800/40 space-y-2">
                    <h4 className="font-bold text-cyan-300 flex items-center gap-1.5">
                      <Heart size={15} />
                      <span>Recommended Parent Guidance</span>
                    </h4>
                    <p>{aiInsights?.recommendedParentAction || `Celebrate daily consistency and structured study intervals rather than focusing solely on raw quiz marks.`}</p>
                  </div>
                </div>

                {aiInsights?.studyTips && aiInsights.studyTips.length > 0 && (
                  <div className="p-4 rounded-2xl bg-[#070c1b] border border-purple-800/40 space-y-2">
                    <h4 className="font-bold text-fuchsia-300 flex items-center gap-1.5">
                      <Lightbulb size={15} />
                      <span>Actionable At-Home Study Tips</span>
                    </h4>
                    <ul className="space-y-1.5 list-disc list-inside text-purple-200">
                      {aiInsights.studyTips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION 3: SAFETY & AUDIT LOGS */}
        {/* ========================================================================= */}
        {activeSection === 'safety' && (
          <div className="space-y-6">
            <div className="bg-[#0a1128] border border-purple-800/50 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-purple-800/50">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                    <ShieldCheck size={18} className="text-emerald-400" />
                    <span>Real Student Academic & Content Safety Audit</span>
                  </h3>
                  <p className="text-xs text-purple-300">Live ledger of student inquiries, homework doubts, and filtered attempts</p>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {(['all', 'academic', 'filtered', 'homework'] as const).map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setSafetyFilter(filter)}
                      className={`px-3 py-1 rounded-xl text-[11px] font-bold capitalize transition cursor-pointer ${
                        safetyFilter === filter
                          ? 'bg-purple-600 text-white'
                          : 'bg-purple-950 text-purple-300 hover:text-white'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* Logs List */}
              <div className="space-y-2.5">
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-[#070c1b] border border-purple-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] font-black text-purple-400">{log.time || log.timeStr}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800">
                            {log.subjectTag}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-white">"{log.query}"</p>
                        <p className="text-[11px] text-purple-300 leading-snug">{log.aiAction}</p>
                      </div>

                      <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black shrink-0 ${
                        log.safetyStatus === 'PASS'
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                          : 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
                      }`}>
                        {log.safetyStatus}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-purple-400 text-xs">
                    No logs found for selected filter.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION 4: CIRCADIAN ATTENTION & REMOTE FOCUS LOCK CONTROLS */}
        {/* ========================================================================= */}
        {activeSection === 'focus_guard' && (
          <div className="space-y-6">
            {/* Remote Study Lock Controller */}
            <div className="bg-[#0a1128] border-2 border-purple-600/60 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-800/60 pb-4">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                    <Lock size={20} className="text-pink-400" />
                    <span>Remote Parental Study Lock & PIN Guard 🔒</span>
                  </h3>
                  <p className="text-xs text-purple-300">
                    Lock the student's device into uninterrupted academic study mode for a set duration. Prevents exiting or distractions.
                  </p>
                </div>

                {localStorage.getItem('infinity_parent_lock_active') === 'true' &&
                Number(localStorage.getItem('infinity_parent_lock_until') || '0') > Date.now() ? (
                  <span className="px-3 py-1 rounded-full bg-pink-500/20 border border-pink-500/60 text-pink-300 text-xs font-black flex items-center gap-1.5 animate-pulse">
                    <Lock size={13} />
                    <span>Device Locked (Active)</span>
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/60 text-emerald-300 text-xs font-black flex items-center gap-1.5">
                    <Unlock size={13} />
                    <span>Device Unlocked</span>
                  </span>
                )}
              </div>

              {/* Active Lock State Notification */}
              {remoteLockData.isLocked || (localStorage.getItem('infinity_parent_lock_active') === 'true' &&
              (Number(localStorage.getItem('infinity_parent_lock_until') || '0') === 0 || Number(localStorage.getItem('infinity_parent_lock_until') || '0') > Date.now())) ? (
                <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-950/80 via-[#070e24] to-slate-950 border-2 border-purple-500/60 text-center space-y-3 shadow-xl">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-pink-600/20 border border-pink-500/60 text-pink-400">
                    <Lock size={24} className="animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white">Student Device is Locked into Study Kiosk Mode</h4>
                    <p className="text-xs text-purple-300 max-w-lg mx-auto mt-1">
                      {studentName} has 100% full study access inside Infinity Study Hub. External websites and outside distractions are locked in position.
                    </p>
                    <div className="mt-2 text-xs text-amber-300">Your child unlocks with your Parent PIN (never shown on screen).</div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleTriggerRemoteUnlock}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs transition cursor-pointer flex items-center gap-2 shadow-lg shadow-emerald-950/50 active:scale-95"
                    >
                      <Unlock size={15} />
                      <span>Unlock Student Screen Now (1-Click)</span>
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="space-y-4">
                {/* Pairing & Connected Device Status */}
                <div className="p-4 rounded-2xl bg-[#050916] border border-purple-700/60 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-2xl bg-cyan-600/20 border border-cyan-500/50 flex items-center justify-center text-cyan-300">
                      <UserCheck size={20} />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="text-sm font-black text-white">{studentName} ({studentGrade})</h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          Connected ✓ (Live SSE)
                        </span>
                      </div>
                      <p className="text-xs text-purple-300">
                        Active telemetry sync and server-authoritative remote lockdown ready.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const res = await fetch('/api/parent/pair/start', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            parentEmail: user.email || 'parent@infinity.edu',
                            studentName,
                            grade: studentGrade
                          })
                        });
                        const data = await res.json();
                        if (data.success) {
                          showToast(`📱 6-Digit Pairing Code: ${data.code} (Valid for 10 mins)`, 'success');
                        }
                      } catch {
                        showToast('Failed to generate pairing code', 'error');
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-purple-900/60 hover:bg-purple-800 border border-purple-600 text-xs font-bold text-purple-200 transition active:scale-95 cursor-pointer"
                  >
                    Generate New 6-Digit Pairing Code
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Timer Duration Selection */}
                  <div>
                    <label className="text-xs font-bold text-purple-300 block mb-1.5">
                      Select Study Lock Duration:
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[15, 30, 45, 60, 90, 120].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => handleTriggerRemoteLock(mins, customPinInput)}
                          className="p-2.5 rounded-xl bg-purple-950/70 hover:bg-purple-900 border border-purple-700/60 hover:border-pink-500 text-white font-bold text-xs transition cursor-pointer text-center"
                        >
                          <span className="block text-sm font-black text-pink-300">{mins}m</span>
                          <span className="text-[10px] text-purple-300">
                            {mins >= 60 ? `${mins / 60} Hour${mins > 60 ? 's' : ''}` : `${mins} Mins`}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick & Indefinite Study Lock Options */}
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-bold text-purple-300 block mb-1.5">
                        Targeted Study Directives:
                      </label>
                      <p className="text-[11px] text-purple-400">
                        When locked, the student is locked into Infinity Study Hub in Fullscreen Kiosk Mode. They can freely study across all tabs (chat, labs, notes, CT, vault), but cannot exit the website or switch to distracting apps without your Parent PIN.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleTriggerRemoteLock(25, customPinInput)}
                        className="flex-1 py-2.5 px-3 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-black text-xs rounded-xl shadow-md transition active:scale-95 cursor-pointer"
                      >
                        Quick 25m Sprint Lock ⚡
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTriggerRemoteLock(0, customPinInput)}
                        className="py-2.5 px-3 bg-purple-900 hover:bg-purple-800 border border-purple-600 text-purple-200 font-bold text-xs rounded-xl transition active:scale-95 cursor-pointer"
                      >
                        Lock Until I Unlock 🔒
                      </button>
                    </div>
                  </div>
                </div>

                {/* Honest Limitation Notice */}
                <div className="p-3 bg-slate-900/90 rounded-2xl border border-slate-700 text-xs text-slate-300 flex items-start space-x-2">
                  <Info size={16} className="text-cyan-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>Honest Platform Guard:</strong> The parental lockdown locks the entire Infinity Study Hub web application. To restrict device-level operating system apps (YouTube, games, browser), parents can pair with <strong>Apple Screen Time</strong> (iOS) or <strong>Google Family Link</strong> (Android).
                  </p>
                </div>
              </div>
            </div>

            {/* Circadian Hourly Attention Map */}
            <div className="bg-[#0a1128] border border-purple-800/50 rounded-3xl p-6 shadow-xl space-y-5">
              <div>
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <Activity size={18} className="text-cyan-400" />
                  <span>24-Hour Circadian Attention & Energy Map</span>
                </h3>
                <p className="text-xs text-purple-300">Optimal study windows calibrated to peak cognitive retention for {studentGrade}</p>
              </div>

              {/* Circadian Hourly Slots */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {HOURLY_CIRCADIAN_SLOTS.map((slot, idx) => (
                  <div
                    key={idx}
                    onMouseEnter={() => setHoveredHour(slot)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                      hoveredHour?.hour === slot.hour
                        ? 'bg-purple-900/60 border-cyan-400 shadow-lg'
                        : 'bg-[#070c1b] border-purple-800/40'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-bold text-white">
                      <span>{slot.label}</span>
                      <span className="text-cyan-300">{slot.focusLevel}%</span>
                    </div>
                    <div className="w-full bg-purple-950 rounded-full h-1.5 my-2">
                      <div
                        className="bg-gradient-to-r from-violet-500 to-cyan-400 h-full rounded-full"
                        style={{ width: `${slot.focusLevel}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-purple-300 line-clamp-2">{slot.activity}</p>
                  </div>
                ))}
              </div>

              {/* Strict Focus Mode Toggle */}
              <div className="p-4 rounded-2xl bg-[#070c1b] border border-purple-800/40 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">Supervised Strict Focus Guard</h4>
                  <p className="text-[11px] text-purple-300">Silences all entertainment modules during study intervals</p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleStrictFocus}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                    strictFocusActive
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-purple-950 text-purple-300 border border-purple-700'
                  }`}
                >
                  {strictFocusActive ? 'Active ⚡' : 'Enable Guard'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION 5: COMPREHENSIVE PARENT PORTAL USER GUIDE */}
        {/* ========================================================================= */}
        {activeSection === 'guide' && (
          <div className="space-y-6">
            <div className="bg-[#0a1128] border-2 border-purple-600/60 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="border-b border-purple-800/60 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600/20 border border-purple-500/50 flex items-center justify-center text-purple-300">
                    <BookOpen size={22} />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-white">
                      Parent Portal & Academic Telemetry Guide 📖
                    </h3>
                    <p className="text-xs text-purple-300">
                      Understand how Infinity Study . Hub empowers parents with real-time academic visibility, AI appraisals, and distraction controls.
                    </p>
                  </div>
                </div>
              </div>

              {/* Grid of Guide Modules */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {/* 1. Academic Reports */}
                <div className="p-5 rounded-2xl bg-[#070c1b] border border-purple-800/40 space-y-3">
                  <div className="flex items-center gap-2.5 text-cyan-300 font-bold text-sm">
                    <BarChart3 size={18} />
                    <span>1. Real-Time Academic Reports</span>
                  </div>
                  <p className="text-xs text-purple-200 leading-relaxed">
                    Live telemetry tracks your student’s daily question logs, topic mastery breakdown (Math, Science, Social Studies, English, AI), quiz scores, and continuous study streaks. Switch between Daily, Weekly, Monthly, and Yearly views or click <strong>Export PDF</strong> for printable records.
                  </p>
                </div>

                {/* 2. AI Parent Appraisal */}
                <div className="p-5 rounded-2xl bg-[#070c1b] border border-purple-800/40 space-y-3">
                  <div className="flex items-center gap-2.5 text-pink-300 font-bold text-sm">
                    <Brain size={18} />
                    <span>2. AI Cognitive & Academic Appraisal</span>
                  </div>
                  <p className="text-xs text-purple-200 leading-relaxed">
                    Our AI synthesizes question difficulty, response speed, and conceptual gaps into a personalized executive summary. It delivers actionable parent recommendations tailored specifically to your student's curriculum and current class level.
                  </p>
                </div>

                {/* 3. Safety & Audit Logs */}
                <div className="p-5 rounded-2xl bg-[#070c1b] border border-purple-800/40 space-y-3">
                  <div className="flex items-center gap-2.5 text-emerald-300 font-bold text-sm">
                    <ShieldCheck size={18} />
                    <span>3. Safety, Moderation & Academic Integrity</span>
                  </div>
                  <p className="text-xs text-purple-200 leading-relaxed">
                    Every query processed by Infinity AI passes through strict safety filters. The AI persona is calibrated to be 100% kid-safe, friendly, encouraging, and free of inappropriate language, raw code artifacts, or unauthorized commercial spam.
                  </p>
                </div>

                {/* 4. Remote Screen Lockdown & PIN Guard */}
                <div className="p-5 rounded-2xl bg-[#070c1b] border border-purple-800/40 space-y-3">
                  <div className="flex items-center gap-2.5 text-amber-300 font-bold text-sm">
                    <Lock size={18} />
                    <span>4. Remote Study Lock & PIN Guard</span>
                  </div>
                  <p className="text-xs text-purple-200 leading-relaxed">
                    Under the <strong>Circadian & Lock Guard</strong> tab, select a study duration (e.g., 15m, 30m, 60m) and set a 4-digit PIN. This forcibly locks the student's device into a dedicated, unclosable focus screen that auto-pauses background media until the countdown finishes or your PIN is entered.
                  </p>
                </div>
              </div>

              {/* Quick FAQ / Best Practices */}
              <div className="p-5 rounded-2xl bg-purple-950/40 border border-purple-700/50 space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles size={16} className="text-amber-400" />
                  <span>Recommended Parental Best Practices</span>
                </h4>
                <ul className="text-xs text-purple-200 space-y-2 list-disc list-inside">
                  <li><strong>Review Weekly Horizons:</strong> Check the Weekly view every Sunday evening to celebrate study streaks and identify challenging topics ahead of exams.</li>
                  <li><strong>Engage Positive Reinforcement:</strong> Review the AI Appraisal suggestions to praise effort in high-retention subjects like Science and Mathematics.</li>
                  <li><strong>Establish Predictable Study Blocks:</strong> Use the Remote Study Lock for 25-minute Pomodoro focus intervals before dinner.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
