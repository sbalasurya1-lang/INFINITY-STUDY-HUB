import React, { useState, useRef, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Circle,
  Target,
  Send,
  BookmarkPlus,
  RefreshCw,
  Sun,
  Award,
  Edit3,
  CheckSquare,
  Square,
  Layers,
  Zap,
  PartyPopper,
  Trophy,
  ArrowRight,
  ChevronRight,
  AlertTriangle,
  Save,
  RotateCcw,
  Check,
  CheckCheck,
  CalendarDays,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { UserProfile } from '../types';
import { CLASS_CHAPTERS_DATA, getDefaultChapters } from '../data/chaptersData';
import { playCelebrationSound, triggerPartyPopperConfetti } from '../utils/confettiAndSound';
import { useGamification } from '../context/GamificationContext';
import { showToast } from '../lib/emailUtils';

interface StudyPlannerViewProps {
  user: UserProfile;
  selectedGrade: string;
  onSaveNote: (title: string, content: string, subject: string, grade: string) => void;
  onOpenAuth: () => void;
}

interface PlannerChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

interface DayTaskItem {
  id: string;
  topicText: string;
  completed: boolean;
}

interface DayPlanCard {
  dayIndex: number;
  dayTitle: string;
  subjectSummary: string;
  content: string;
  tasks: DayTaskItem[];
}

export const StudyPlannerView: React.FC<StudyPlannerViewProps> = ({
  user,
  selectedGrade,
  onSaveNote,
  onOpenAuth,
}) => {
  const { addGoalXp } = useGamification();
  // Sub-Tab: 'daily' | 'exam'
  const [plannerSubTab, setPlannerSubTab] = useState<'daily' | 'exam'>('exam');

  // Canvas Ref for Party Popper Confetti Animation
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Celebration Toast Banner State
  const [celebrationToast, setCelebrationToast] = useState<string | null>(null);

  // Trigger Party Popper Confetti + Sound
  const triggerCelebration = (message: string) => {
    playCelebrationSound();
    if (canvasRef.current) {
      triggerPartyPopperConfetti(canvasRef.current);
    }
    setCelebrationToast(message);
    setTimeout(() => {
      setCelebrationToast(null);
    }, 3500);
  };

  // ==========================================
  // SUBJECT LIST DEFINITION (Independent, distinct subjects)
  // ==========================================
  const ALL_EXAM_SUBJECTS = ['Science', 'Mathematics', 'Computer Science', 'Social Science', 'English'];

  // ==========================================
  // EXAM / YEARLY STUDY PLANNER STATE
  // ==========================================
  const todayStr = new Date().toISOString().split('T')[0];
  const in14Days = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [examStartDate, setExamStartDate] = useState<string>(todayStr);
  const [examStartDateEnd, setExamStartDateEnd] = useState<string>(in14Days);
  const [examDailyHours, setExamDailyHours] = useState<string>('4 - 5 hours / day');

  // Multi-subject selected chapters object: { "Science": [...], "Mathematics": [...] }
  const [multiSubjectChapters, setMultiSubjectChapters] = useState<{ [subject: string]: string[] }>(() => {
    const initial: { [subj: string]: string[] } = {};
    ALL_EXAM_SUBJECTS.forEach((subj) => {
      initial[subj] = [];
    });
    return initial;
  });

  // Active Subject tab in Exam chapter picker setup
  const [activeSetupSubject, setActiveSetupSubject] = useState<string>('Science');

  // Dropdown open state for multi-subject selection
  const [isSubjectDropdownOpen, setIsSubjectDropdownOpen] = useState<boolean>(false);

  // Reset chapters to empty when grade changes
  const prevGradeRef = React.useRef(selectedGrade);
  useEffect(() => {
    if (prevGradeRef.current === selectedGrade) return;
    prevGradeRef.current = selectedGrade;

    const updated: { [subj: string]: string[] } = {};
    ALL_EXAM_SUBJECTS.forEach((subj) => {
      updated[subj] = [];
    });
    setMultiSubjectChapters(updated);
  }, [selectedGrade]);

  const [hasGeneratedExamPlan, setHasGeneratedExamPlan] = useState<boolean>(false);
  const [examPlanText, setExamPlanText] = useState<string>('');
  const [isGeneratingExam, setIsGeneratingExam] = useState<boolean>(false);

  // Parsed Days List (Day 1, Day 2, Day 3...)
  const [parsedDaysList, setParsedDaysList] = useState<DayPlanCard[]>([]);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(1);

  // Exit Confirmation Modal State
  const [showExitWarningModal, setShowExitWarningModal] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  // Daily Schedule state
  const [dailyDate, setDailyDate] = useState<string>(todayStr);
  const [dailyStartTime, setDailyStartTime] = useState<string>('06:00 AM');
  const [dailyEndTime, setDailyEndTime] = useState<string>('10:00 PM');
  const [dailySubject, setDailySubject] = useState<string>('Science');
  const [dailyTopics, setDailyTopics] = useState<string>('');
  const [dailyPlanText, setDailyPlanText] = useState<string>('');
  const [isGeneratingDaily, setIsGeneratingDaily] = useState<boolean>(false);
  const [dailyChatMessages, setDailyChatMessages] = useState<PlannerChatMessage[]>([]);
  const [dailyChatInput, setDailyChatInput] = useState<string>('');
  const [isSendingDailyChat, setIsSendingDailyChat] = useState<boolean>(false);

  const [copiedExam, setCopiedExam] = useState<boolean>(false);
  const [copiedDaily, setCopiedDaily] = useState<boolean>(false);

  // Calculate total days window
  const calculateDaysRemaining = () => {
    if (!examStartDate || !examStartDateEnd) return 14;
    const start = new Date(examStartDate).getTime();
    const end = new Date(examStartDateEnd).getTime();
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  // Load saved plan from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`infinity_saved_exam_plan_${selectedGrade}`) || localStorage.getItem(`carmelites_saved_exam_plan_${selectedGrade}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.parsedDaysList && parsed.parsedDaysList.length > 0) {
          setParsedDaysList(parsed.parsedDaysList);
          setExamPlanText(parsed.examPlanText || '');
          setHasGeneratedExamPlan(true);

          // Find first uncompleted day
          const firstUnfinished = parsed.parsedDaysList.find(
            (d: DayPlanCard) => d.tasks.some((t) => !t.completed)
          );
          setSelectedDayIndex(firstUnfinished ? firstUnfinished.dayIndex : 1);
        }
      }
    } catch (err) {
      console.warn('Could not load saved plan:', err);
    }
  }, [selectedGrade]);

  // Save plan to localStorage
  const savePlanToStorage = (days: DayPlanCard[], textPlan: string) => {
    try {
      localStorage.setItem(
        `infinity_saved_exam_plan_${selectedGrade}`,
        JSON.stringify({ parsedDaysList: days, examPlanText: textPlan })
      );
    } catch (err) {
      console.warn('Failed saving plan to localStorage:', err);
    }
  };

  // Parse raw markdown plan into day-by-day structured cards (Day 1, Day 2, Day 3...)
  const parseMarkdownIntoDays = (rawText: string, totalDaysCount: number): DayPlanCard[] => {
    const days: DayPlanCard[] = [];

    // Split text by "Day X" or "### Day X"
    const dayRegex = /(?:^|\n)(?:###\s*|#\s*|\*\*\s*|)(Day\s+\d+[:\s\w\d\-–—]*)/gi;
    const matches = Array.from(rawText.matchAll(dayRegex));

    if (matches.length >= 2) {
      for (let i = 0; i < matches.length; i++) {
        const match = matches[i];
        const dayTitleStr = match[1].trim();
        const startIndex = match.index! + match[0].length;
        const endIndex = i + 1 < matches.length ? matches[i + 1].index! : rawText.length;
        const dayContent = rawText.slice(startIndex, endIndex).trim();

        // Extract tasks
        const lines = dayContent.split('\n');
        const tasks: DayTaskItem[] = [];
        let tCount = 1;

        lines.forEach((line) => {
          const trimmed = line.trim();
          if (
            /^(?:[-•*]|\d+\.)\s+/i.test(trimmed) &&
            !trimmed.toLowerCase().includes('date') &&
            !trimmed.toLowerCase().includes('subject') &&
            trimmed.length > 4
          ) {
            const cleanText = trimmed.replace(/^(?:[-•*]|\d+\.)\s*/, '').trim();
            if (cleanText.length > 3) {
              tasks.push({
                id: `day-${i + 1}-task-${tCount}`,
                topicText: cleanText,
                completed: false,
              });
              tCount++;
            }
          }
        });

        if (tasks.length === 0) {
          tasks.push(
            { id: `day-${i + 1}-task-1`, topicText: 'Thorough chapter concept reading & notes', completed: false },
            { id: `day-${i + 1}-task-2`, topicText: 'Solve key numericals / textbook exercise questions', completed: false },
            { id: `day-${i + 1}-task-3`, topicText: 'Active recall & previous year questions practice', completed: false }
          );
        }

        days.push({
          dayIndex: i + 1,
          dayTitle: dayTitleStr.length > 2 ? dayTitleStr : `Day ${i + 1}`,
          subjectSummary: `Multi-Subject Target`,
          content: dayContent,
          tasks,
        });
      }
    } else {
      // Fallback: create days based on requested totalDaysCount
      const maxDays = Math.min(totalDaysCount, 21);
      const lines = rawText.split('\n').filter((l) => l.trim().length > 5);

      for (let d = 1; d <= maxDays; d++) {
        const chunkIndex = Math.floor(((d - 1) * lines.length) / maxDays);
        const chunkLines = lines.slice(chunkIndex, chunkIndex + 4);

        const tasks: DayTaskItem[] = chunkLines.map((line, idx) => ({
          id: `day-${d}-task-${idx + 1}`,
          topicText: line.replace(/^[#*•\d.-]+\s*/, '').trim().slice(0, 80),
          completed: false,
        }));

        if (tasks.length === 0) {
          tasks.push({ id: `day-${d}-task-1`, topicText: `Cover Day ${d} assigned chapters`, completed: false });
        }

        days.push({
          dayIndex: d,
          dayTitle: `Day ${d}`,
          subjectSummary: `Multi-Subject Target`,
          content: chunkLines.join('\n') || `Day ${d} comprehensive study goals.`,
          tasks,
        });
      }
    }

    return days;
  };

  // Toggle chapter selection for specific subject
  const toggleChapterForSubject = (subject: string, chapter: string) => {
    setMultiSubjectChapters((prev) => {
      const currentList = prev[subject] || [];
      const isSelected = currentList.includes(chapter);
      const updatedList = isSelected
        ? currentList.filter((c) => c !== chapter)
        : [...currentList, chapter];
      return { ...prev, [subject]: updatedList };
    });
  };

  const handleSelectAllForSubject = (subject: string) => {
    const full = getDefaultChapters(selectedGrade, subject);
    setMultiSubjectChapters((prev) => ({ ...prev, [subject]: full }));
  };

  const handleDeselectAllForSubject = (subject: string) => {
    setMultiSubjectChapters((prev) => ({ ...prev, [subject]: [] }));
  };

  // Check if current active day has partially completed tasks
  const checkCurrentDayPartialCompletion = (): boolean => {
    if (parsedDaysList.length === 0) return false;
    const currentDay = parsedDaysList.find((d) => d.dayIndex === selectedDayIndex);
    if (!currentDay || currentDay.tasks.length === 0) return false;

    const completed = currentDay.tasks.filter((t) => t.completed).length;
    return completed > 0 && completed < currentDay.tasks.length;
  };

  // Request navigation with partial exit warning check
  const requestNavigation = (action: () => void) => {
    if (checkCurrentDayPartialCompletion()) {
      setPendingAction(() => action);
      setShowExitWarningModal(true);
    } else {
      action();
    }
  };

  // Confirm Exit in modal (Saves progress & proceeds)
  const handleConfirmExitSave = () => {
    savePlanToStorage(parsedDaysList, examPlanText);
    setShowExitWarningModal(false);
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  // Cancel Exit in modal
  const handleCancelExit = () => {
    setShowExitWarningModal(false);
    setPendingAction(null);
  };

  // Toggle single task completion
  const toggleTaskCompletion = (dayIndex: number, taskId: string) => {
    setParsedDaysList((prevDays) => {
      let isNowAllCompleted = false;

      const updated = prevDays.map((day) => {
        if (day.dayIndex === dayIndex) {
          const updatedTasks = day.tasks.map((t) => {
            if (t.id === taskId) {
              const nextState = !t.completed;
              if (nextState) {
                triggerCelebration(`🎉 Task Completed: "${t.topicText.slice(0, 35)}..."`);
                addGoalXp(`plan_task_${taskId}`, t.topicText);
              }
              return { ...t, completed: nextState };
            }
            return t;
          });

          isNowAllCompleted = updatedTasks.every((t) => t.completed);
          return { ...day, tasks: updatedTasks };
        }
        return day;
      });

      if (isNowAllCompleted) {
        setTimeout(() => {
          triggerCelebration(`🏆 INCREDIBLE! You completed ALL tasks for Day ${dayIndex}! Party Popper Bonus!`);
        }, 300);
      }

      savePlanToStorage(updated, examPlanText);
      return updated;
    });
  };

  // Generate Multi-Subject Exam Plan
  const handleGenerateExamPlan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    let totalSelectedChaptersCount = 0;
    const subjectPortionsSummary: string[] = [];

    (Object.entries(multiSubjectChapters) as [string, string[]][]).forEach(([subj, chaps]) => {
      if (chaps && chaps.length > 0) {
        totalSelectedChaptersCount += chaps.length;
        subjectPortionsSummary.push(`[${subj}]: ${chaps.join(', ')}`);
      }
    });

    if (totalSelectedChaptersCount === 0) {
      showToast('Please select at least one chapter across your subjects!', 'info');
      return;
    }

    setIsGeneratingExam(true);
    const totalDaysWindow = calculateDaysRemaining();

    try {
      const res = await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'exam',
          startDate: examStartDate,
          examDate: examStartDateEnd,
          studentClass: selectedGrade,
          weakSubject: 'All Selected Core Subjects (Science, Mathematics, Social Science, English)',
          dailyHours: examDailyHours,
          portions: subjectPortionsSummary.join(' | '),
        }),
      });

      const data = await res.json();
      if (data.plan) {
        setExamPlanText(data.plan);
        const parsed = parseMarkdownIntoDays(data.plan, totalDaysWindow);
        setParsedDaysList(parsed);
        setSelectedDayIndex(1);
        setHasGeneratedExamPlan(true);

        savePlanToStorage(parsed, data.plan);
      }
    } catch (err) {
      console.error('Error generating multi-subject exam plan:', err);
    } fontally: {
      setIsGeneratingExam(false);
    }
  };

  // Daily Schedule generator handler
  const handleGenerateDailyPlan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!dailyTopics.trim()) return;

    setIsGeneratingDaily(true);
    try {
      const res = await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'daily',
          date: dailyDate,
          startTime: dailyStartTime,
          endTime: dailyEndTime,
          topics: `[Subject: ${dailySubject}] - ${dailyTopics.trim()}`,
          studentClass: selectedGrade,
        }),
      });

      const data = await res.json();
      if (data.plan) {
        setDailyPlanText(data.plan);
        setDailyChatMessages([
          {
            id: Date.now().toString(),
            sender: 'ai',
            text: data.plan,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch (err) {
      console.error('Error generating daily plan:', err);
    } finally {
      setIsGeneratingDaily(false);
    }
  };

  const activeDayCard = parsedDaysList.find((d) => d.dayIndex === selectedDayIndex) || parsedDaysList[0];

  const activeDayCompletedTasks = activeDayCard ? activeDayCard.tasks.filter((t) => t.completed).length : 0;
  const activeDayTotalTasks = activeDayCard ? activeDayCard.tasks.length : 0;
  const activeDayProgressPercent = activeDayTotalTasks > 0 ? Math.round((activeDayCompletedTasks / activeDayTotalTasks) * 100) : 0;

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-4 py-4 animate-in fade-in duration-300 relative">
      {/* Canvas Overlay for Confetti Particles */}
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-50" />

      {/* Floating Party Popper Celebration Toast */}
      {celebrationToast && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 bg-gradient-to-r from-amber-500 via-purple-600 to-emerald-500 p-0.5 rounded-2xl shadow-2xl animate-bounce">
          <div className="bg-[#0d152e] px-6 py-3 rounded-[15px] flex items-center space-x-3 text-white text-xs sm:text-sm font-bold shadow-inner">
            <PartyPopper size={22} className="text-amber-300 animate-spin" />
            <span>{celebrationToast}</span>
            <Trophy size={20} className="text-amber-400" />
          </div>
        </div>
      )}

      {/* Exit Warning Modal for Unfinished Tasks */}
      {showExitWarningModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#0d1531] border border-amber-500/50 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center space-x-3 text-amber-400">
              <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/30">
                <AlertTriangle size={28} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">Save Progress & Exit?</h3>
                <p className="text-xs text-purple-200/80">
                  You have unfinished study tasks on Day {selectedDayIndex}.
                </p>
              </div>
            </div>

            <div className="bg-[#080d20] p-3.5 rounded-xl border border-purple-600/30 text-xs text-purple-200 leading-relaxed">
              Do you want to save your partial work so you can resume right where you left off when you return tomorrow?
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={handleCancelExit}
                className="px-4 py-2 bg-purple-950 hover:bg-purple-900 border border-purple-600/40 text-purple-200 text-xs font-bold rounded-xl transition"
              >
                No, Keep Studying
              </button>
              <button
                type="button"
                onClick={handleConfirmExitSave}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white text-xs font-extrabold rounded-xl shadow-lg transition flex items-center space-x-1.5"
              >
                <Save size={14} />
                <span>Yes, Save & Exit</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#0e1735] via-[#152353] to-[#0a122b] border border-purple-500/40 rounded-2xl p-5 sm:p-6 mb-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-72 h-72 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-purple-300 text-xs font-bold uppercase tracking-wider mb-1">
              <Sparkles size={15} className="text-amber-400" />
              <span>Infinity Study AI Multi-Subject Exam Planner</span>
              <span className="bg-purple-800/90 text-purple-200 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-purple-500/40 shadow">
                {selectedGrade}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
              <span>Complete Exam Roadmap</span>
              <span className="text-amber-400 font-extrabold text-sm sm:text-lg bg-amber-400/10 px-2.5 py-0.5 rounded-lg border border-amber-400/30">
                100% Free
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/80 mt-1 max-w-2xl">
              Plan for all subject exams in sequence. Complete day-by-day tasks, auto-save progress, and trigger party popper celebrations!
            </p>
          </div>

          {/* Planner Mode Selector */}
          <div className="flex items-center p-1 bg-[#090f22] border border-purple-600/50 rounded-xl shadow-xl w-full sm:w-auto">
            <button
              onClick={() => requestNavigation(() => setPlannerSubTab('exam'))}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-lg text-xs font-extrabold transition flex items-center justify-center space-x-2 ${
                plannerSubTab === 'exam'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/60'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <Target size={15} className={plannerSubTab === 'exam' ? 'text-amber-300' : ''} />
              <span>Multi-Subject Exam Plan</span>
            </button>

            <button
              onClick={() => requestNavigation(() => setPlannerSubTab('daily'))}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-lg text-xs font-extrabold transition flex items-center justify-center space-x-2 ${
                plannerSubTab === 'daily'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/60'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <Sun size={15} className={plannerSubTab === 'daily' ? 'text-amber-300' : ''} />
              <span>Single Day Timetable</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. YEARLY & MULTI-SUBJECT EXAM STUDY PLANNER TAB */}
      {/* ========================================================= */}
      {plannerSubTab === 'exam' && (
        <div className="space-y-6">
          {!hasGeneratedExamPlan ? (
            /* Setup Form: Select All Subjects & Chapters */
            <div className="bg-[#0e1631] border border-purple-500/30 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between border-b border-purple-800/40 pb-3">
                <div className="flex items-center space-x-2 text-purple-300 text-xs font-bold uppercase tracking-wider">
                  <Target size={16} className="text-amber-400" />
                  <span>Configure Multi-Subject Exam Timetable ({selectedGrade})</span>
                </div>
                <span className="text-[11px] font-bold text-amber-300 bg-amber-400/10 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                  All Board Subjects Included
                </span>
              </div>

              <form onSubmit={handleGenerateExamPlan} className="space-y-5">
                {/* Dates, Daily Study Hours & Subject Selection Dropdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-purple-200 mb-1 flex items-center space-x-1">
                      <Calendar size={13} className="text-purple-400" />
                      <span>Start Preparation Date:</span>
                    </label>
                    <input
                      type="date"
                      value={examStartDate}
                      onChange={(e) => setExamStartDate(e.target.value)}
                      className="w-full bg-[#152045] border border-purple-500/40 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400 transition"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-purple-200 mb-1 flex items-center space-x-1">
                      <Calendar size={13} className="text-amber-400" />
                      <span>Exam Target Date:</span>
                    </label>
                    <input
                      type="date"
                      value={examStartDateEnd}
                      onChange={(e) => setExamStartDateEnd(e.target.value)}
                      className="w-full bg-[#152045] border border-purple-500/40 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400 transition"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-purple-200 mb-1 flex items-center space-x-1">
                      <Clock size={13} className="text-purple-400" />
                      <span>Daily Study Hours:</span>
                    </label>
                    <select
                      value={examDailyHours}
                      onChange={(e) => setExamDailyHours(e.target.value)}
                      className="w-full bg-[#152045] border border-purple-500/40 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400 transition cursor-pointer"
                    >
                      <option value="2 - 3 hours / day">2 - 3 hours / day</option>
                      <option value="4 - 5 hours / day">4 - 5 hours / day (Recommended)</option>
                      <option value="6 - 7 hours / day">6 - 7 hours / day (Intensive)</option>
                      <option value="8+ hours / day">8+ hours / day (Full Revision)</option>
                    </select>
                  </div>

                  {/* Multi-Select Subject Selector Dropdown with Arrow */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-purple-200 mb-1 flex items-center justify-between">
                      <span className="flex items-center space-x-1">
                        <BookOpen size={13} className="text-purple-400" />
                        <span>Select Focus Subject(s):</span>
                      </span>
                      <span className="text-[10px] text-amber-300 font-extrabold">Multi-Select</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => setIsSubjectDropdownOpen(!isSubjectDropdownOpen)}
                      className="w-full bg-[#152045] border border-purple-500/40 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400 transition flex items-center justify-between shadow-inner cursor-pointer"
                    >
                      <span className="truncate pr-1 text-left font-medium">
                        {ALL_EXAM_SUBJECTS.filter((s) => (multiSubjectChapters[s] || []).length > 0).length === ALL_EXAM_SUBJECTS.length
                          ? 'All Core Subjects Selected'
                          : ALL_EXAM_SUBJECTS.filter((s) => (multiSubjectChapters[s] || []).length > 0).length > 0
                          ? ALL_EXAM_SUBJECTS.filter((s) => (multiSubjectChapters[s] || []).length > 0).join(', ')
                          : 'Select Focus Subjects...'}
                      </span>
                      {isSubjectDropdownOpen ? (
                        <ChevronUp size={16} className="text-amber-400 shrink-0 ml-1" />
                      ) : (
                        <ChevronDown size={16} className="text-purple-300 shrink-0 ml-1" />
                      )}
                    </button>

                    {/* Interactive Dropdown Popup with Checkboxes */}
                    {isSubjectDropdownOpen && (
                      <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#0d152e] border border-purple-500/80 rounded-xl shadow-2xl p-3 z-30 space-y-2.5 animate-in fade-in zoom-in-95">
                        <div className="flex items-center justify-between border-b border-purple-800/50 pb-2">
                          <span className="text-[11px] font-bold text-purple-200">Select Board Subjects:</span>
                          <div className="flex items-center space-x-2">
                            <button
                              type="button"
                              onClick={() => {
                                ALL_EXAM_SUBJECTS.forEach((s) => handleSelectAllForSubject(s));
                              }}
                              className="text-[10px] text-amber-300 hover:underline font-bold"
                            >
                              Select All
                            </button>
                            <span className="text-purple-600">|</span>
                            <button
                              type="button"
                              onClick={() => {
                                ALL_EXAM_SUBJECTS.forEach((s) => handleDeselectAllForSubject(s));
                              }}
                              className="text-[10px] text-purple-300 hover:underline"
                            >
                              Deselect All
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar">
                          {ALL_EXAM_SUBJECTS.map((subject) => {
                            const hasSelectedChapters = (multiSubjectChapters[subject] || []).length > 0;
                            return (
                              <div
                                key={subject}
                                onClick={() => {
                                  if (hasSelectedChapters) {
                                    handleDeselectAllForSubject(subject);
                                  } else {
                                    handleSelectAllForSubject(subject);
                                  }
                                }}
                                className={`p-2 rounded-lg border text-xs font-medium cursor-pointer transition flex items-center justify-between ${
                                  hasSelectedChapters
                                    ? 'bg-purple-900/70 border-purple-400 text-white shadow'
                                    : 'bg-[#090f22] border-purple-900/60 text-purple-300 hover:border-purple-600/40'
                                }`}
                              >
                                <div className="flex items-center space-x-2">
                                  {hasSelectedChapters ? (
                                    <CheckSquare size={15} className="text-amber-400 shrink-0" />
                                  ) : (
                                    <Square size={15} className="text-purple-500 shrink-0" />
                                  )}
                                  <span>{subject}</span>
                                </div>
                                <span className="text-[10px] bg-purple-950 px-2 py-0.5 rounded text-amber-300 font-extrabold border border-purple-800/40">
                                  {(multiSubjectChapters[subject] || []).length} chaps
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        <div className="pt-1.5 border-t border-purple-800/40 flex items-center justify-between">
                          <span className="text-[10px] text-purple-300/80">Select one or multiple</span>
                          <button
                            type="button"
                            onClick={() => setIsSubjectDropdownOpen(false)}
                            className="px-3 py-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-[11px] font-bold rounded-lg transition shadow"
                          >
                            Done
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Multi-Subject Chapter Picker Container */}
                <div className="bg-[#090f22] p-4 rounded-xl border border-purple-600/40 space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-purple-800/40 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                        <Layers size={16} className="text-amber-400" />
                        <span>Select Chapters for Selected Subjects ({selectedGrade})</span>
                      </h4>
                      <p className="text-xs text-purple-300/70">
                        Customize chapter selections for your selected subjects below:
                      </p>
                    </div>

                    {/* Subject Selector Dropdown with Arrow */}
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-purple-200 hidden sm:inline">Viewing Subject:</span>
                      <div className="relative">
                        <select
                          value={activeSetupSubject}
                          onChange={(e) => setActiveSetupSubject(e.target.value)}
                          className="bg-[#101937] border border-purple-500/60 rounded-xl px-3.5 py-1.5 text-xs text-white font-extrabold focus:outline-none focus:border-purple-400 transition cursor-pointer pr-8 appearance-none shadow"
                        >
                          {ALL_EXAM_SUBJECTS.map((subj) => (
                            <option key={subj} value={subj}>
                              {subj} ({(multiSubjectChapters[subj] || []).length} chaps)
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={14} className="text-amber-400 absolute right-2.5 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Active Subject Chapters Grid */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-purple-200">
                      <span className="font-bold flex items-center space-x-1.5">
                        <BookOpen size={14} className="text-purple-400" />
                        <span>{activeSetupSubject} Syllabus Chapters:</span>
                      </span>

                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => handleSelectAllForSubject(activeSetupSubject)}
                          className="px-2.5 py-1 bg-purple-800/60 hover:bg-purple-700 text-purple-200 text-[10px] font-bold rounded-lg border border-purple-500/40 transition"
                        >
                          Select All ({activeSetupSubject})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeselectAllForSubject(activeSetupSubject)}
                          className="px-2.5 py-1 bg-purple-950 hover:bg-purple-900 text-purple-300 text-[10px] font-bold rounded-lg border border-purple-500/30 transition"
                        >
                          Deselect All
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[280px] overflow-y-auto pr-1 custom-scrollbar">
                      {getDefaultChapters(selectedGrade, activeSetupSubject).map((chapter) => {
                        const isChecked = (multiSubjectChapters[activeSetupSubject] || []).includes(chapter);
                        return (
                          <div
                            key={chapter}
                            onClick={() => toggleChapterForSubject(activeSetupSubject, chapter)}
                            className={`p-2.5 rounded-xl border transition cursor-pointer flex items-center space-x-2.5 ${
                              isChecked
                                ? 'bg-purple-900/60 border-purple-400/80 text-white shadow'
                                : 'bg-[#0f1733] border-purple-800/40 text-purple-300/80 hover:border-purple-600/50'
                            }`}
                          >
                            <button type="button" className="text-purple-300 shrink-0">
                              {isChecked ? (
                                <CheckSquare size={16} className="text-amber-400 fill-purple-900" />
                              ) : (
                                <Square size={16} className="text-purple-500/60" />
                              )}
                            </button>
                            <span className="text-xs font-medium leading-tight">
                              {chapter}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Portions Total Summary Bar */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] text-purple-300/90 pt-2 border-t border-purple-800/40 gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white">Syllabus Coverage:</span>
                      {ALL_EXAM_SUBJECTS.map((subj) => (
                        <span key={subj} className="bg-purple-900/60 px-2 py-0.5 rounded border border-purple-600/30 text-purple-200">
                          {subj}: <strong>{(multiSubjectChapters[subj] || []).length}</strong>
                        </span>
                      ))}
                    </div>

                    <span className="text-amber-300 font-extrabold shrink-0">
                      Window: {calculateDaysRemaining()} Days
                    </span>
                  </div>
                </div>

                {/* Generate Master Exam Plan Button */}
                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={isGeneratingExam}
                    className="w-full sm:w-auto py-3.5 px-8 bg-gradient-to-r from-purple-600 via-indigo-600 to-amber-600 hover:from-purple-500 hover:to-amber-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xl transition flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    {isGeneratingExam ? (
                      <>
                        <RefreshCw size={16} className="animate-spin text-amber-300" />
                        <span>Infinity Study AI Crafting Day-by-Day Exam Schedule...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} className="text-amber-300" />
                        <span>Generate Complete Multi-Subject Exam Roadmap</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Day-by-Day Dashboard Layout (Left Sidebar Day 1, Day 2, Day 3... + Main View) */
            <div className="space-y-5">
              {/* Top Control Bar */}
              <div className="bg-[#0d152e] border border-purple-500/40 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xl">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white flex items-center space-x-2">
                    <Trophy size={20} className="text-amber-400" />
                    <span>Multi-Subject Day-by-Day Exam Roadmap</span>
                  </h3>
                  <p className="text-xs text-purple-200/80 mt-0.5">
                    Class: {selectedGrade} | Preparation Period: {parsedDaysList.length} Days
                  </p>
                </div>

                <div className="flex items-center space-x-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => requestNavigation(() => setHasGeneratedExamPlan(false))}
                    className="flex-1 sm:flex-none py-2 px-3.5 bg-[#15224b] hover:bg-purple-900/80 border border-purple-500/40 text-purple-200 text-xs font-bold rounded-xl transition flex items-center justify-center space-x-1.5"
                  >
                    <RotateCcw size={14} className="text-purple-400" />
                    <span>Change Chapters</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSaveNote(`Multi-Subject Exam Plan (${selectedGrade})`, examPlanText, 'Saved Plans', selectedGrade);
                      setCopiedExam(true);
                      setTimeout(() => setCopiedExam(false), 2000);
                    }}
                    className="flex-1 sm:flex-none py-2 px-3.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold rounded-xl shadow transition flex items-center justify-center space-x-1.5"
                  >
                    <BookmarkPlus size={14} />
                    <span>{copiedExam ? 'Saved to Notes!' : 'Save Plan'}</span>
                  </button>
                </div>
              </div>

              {/* Main Day-by-Day Split Screen (Sidebar Days List + Active Day Details) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left Sidebar: Day 1, Day 2, Day 3... Navigation */}
                <div className="lg:col-span-4 bg-[#0d152e] border border-purple-500/40 rounded-2xl p-4 shadow-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-purple-800/40 pb-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center space-x-1.5">
                      <CalendarDays size={15} className="text-amber-400" />
                      <span>Select Day Target</span>
                    </span>
                    <span className="text-[10px] font-extrabold text-amber-300 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/30">
                      {parsedDaysList.length} Total Days
                    </span>
                  </div>

                  {/* Day Buttons List */}
                  <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1 custom-scrollbar">
                    {parsedDaysList.map((day) => {
                      const completedTasks = day.tasks.filter((t) => t.completed).length;
                      const totalTasks = day.tasks.length;
                      const isFullyCompleted = totalTasks > 0 && completedTasks === totalTasks;
                      const isSelected = day.dayIndex === selectedDayIndex;

                      return (
                        <button
                          key={day.dayIndex}
                          type="button"
                          onClick={() => requestNavigation(() => setSelectedDayIndex(day.dayIndex))}
                          className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-gradient-to-r from-purple-700 to-indigo-700 border-amber-400/80 text-white shadow-lg'
                              : isFullyCompleted
                              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200 hover:border-emerald-400'
                              : 'bg-[#121d41] border-purple-800/40 text-purple-200 hover:border-purple-500/60'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${
                              isFullyCompleted
                                ? 'bg-emerald-500 text-black'
                                : isSelected
                                ? 'bg-amber-400 text-black'
                                : 'bg-purple-900 text-purple-200'
                            }`}>
                              {isFullyCompleted ? <Check size={16} /> : `D${day.dayIndex}`}
                            </div>

                            <div>
                              <h4 className="text-xs font-bold leading-tight">
                                {day.dayTitle}
                              </h4>
                              <span className="text-[10px] text-purple-300/70 block mt-0.5">
                                {completedTasks} / {totalTasks} Tasks Completed
                              </span>
                            </div>
                          </div>

                          <div className="shrink-0 flex items-center space-x-1">
                            {isFullyCompleted && (
                              <span className="text-[10px] font-extrabold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-400/40">
                                Done!
                              </span>
                            )}
                            <ChevronRight size={16} className={isSelected ? 'text-amber-300' : 'text-purple-500'} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right Main Panel: Selected Day Target Tasks & Description */}
                <div className="lg:col-span-8 space-y-5">
                  {/* Current Active Day Header & Party Popper Goal Card */}
                  <div className="bg-[#0d152e] border border-amber-500/40 rounded-2xl p-5 shadow-2xl space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-purple-800/40 pb-3">
                      <div>
                        <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                          <PartyPopper size={18} className="animate-bounce text-amber-300" />
                          <span>Active Focus Target: {activeDayCard?.dayTitle}</span>
                        </div>
                        <h3 className="text-lg font-black text-white mt-1">
                          Single-Day Checklist for {activeDayCard?.dayTitle}
                        </h3>
                      </div>

                      {/* Progress bar */}
                      <div className="flex items-center space-x-3 bg-[#080d20] px-4 py-2 rounded-xl border border-purple-600/40">
                        <div className="text-xs font-extrabold text-amber-300">
                          {activeDayCompletedTasks} / {activeDayTotalTasks} Tasks ({activeDayProgressPercent}%)
                        </div>
                        <div className="w-24 bg-purple-950 h-3 rounded-full overflow-hidden border border-purple-600/40">
                          <div
                            className="bg-gradient-to-r from-amber-400 via-emerald-400 to-purple-400 h-full transition-all duration-500"
                            style={{ width: `${activeDayProgressPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Task Checkboxes */}
                    <div className="space-y-2.5">
                      {activeDayCard?.tasks.map((task, idx) => (
                        <div
                          key={task.id}
                          onClick={() => toggleTaskCompletion(activeDayCard.dayIndex, task.id)}
                          className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                            task.completed
                              ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-100 shadow'
                              : 'bg-[#141f43] border-purple-500/40 text-purple-100 hover:border-amber-400/50'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <button type="button" className="text-amber-400 shrink-0 focus:outline-none">
                              {task.completed ? (
                                <CheckCircle2 size={22} className="text-emerald-400 fill-emerald-950" />
                              ) : (
                                <Circle size={22} className="text-purple-400" />
                              )}
                            </button>
                            <div>
                              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                                Task #{idx + 1}
                              </span>
                              <span className={`text-xs sm:text-sm font-medium ${task.completed ? 'line-through text-emerald-200/80' : 'text-white'}`}>
                                {task.topicText}
                              </span>
                            </div>
                          </div>

                          {task.completed ? (
                            <span className="shrink-0 bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold px-2.5 py-1 rounded-full border border-emerald-400/40 flex items-center space-x-1">
                              <PartyPopper size={12} />
                              <span>Done!</span>
                            </span>
                          ) : (
                            <span className="shrink-0 text-purple-400 hover:text-amber-300 text-[10px] font-bold border border-purple-500/30 px-2 py-0.5 rounded-md">
                              Mark Done
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Excess Time / Advance to Next Day Button */}
                    {selectedDayIndex < parsedDaysList.length && (
                      <div className="pt-2 border-t border-purple-800/40 flex items-center justify-between">
                        <span className="text-xs text-purple-300/80">
                          Finished early or have extra time today?
                        </span>
                        <button
                          type="button"
                          onClick={() => requestNavigation(() => setSelectedDayIndex(selectedDayIndex + 1))}
                          className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
                        >
                          <span>Advance to Day {selectedDayIndex + 1} Work</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Day Content Detailed Notes */}
                  <div className="bg-[#0d152e] border border-purple-500/30 rounded-2xl p-5 shadow-xl space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center space-x-1.5">
                      <BookOpen size={14} className="text-purple-400" />
                      <span>{activeDayCard?.dayTitle} Detailed Syllabus Guide</span>
                    </h4>

                    <div className="p-4 bg-[#111c3f] border border-purple-600/40 rounded-xl text-xs sm:text-sm text-purple-50 leading-relaxed font-sans whitespace-pre-wrap max-h-[300px] overflow-y-auto custom-scrollbar">
                      {activeDayCard?.content || 'Follow your single-day study tasks above.'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. SINGLE DAY TIMETABLE TAB */}
      {/* ========================================================= */}
      {plannerSubTab === 'daily' && (
        <div className="space-y-6">
          <div className="bg-[#0e1631] border border-purple-500/30 rounded-2xl p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-purple-800/40 pb-3.5 mb-4">
              <div className="flex items-center space-x-2 text-purple-200 text-xs font-bold uppercase tracking-wider">
                <Clock size={16} className="text-amber-400" />
                <span>Configure Single Day Study Timetable ({selectedGrade})</span>
              </div>
            </div>

            <form onSubmit={handleGenerateDailyPlan} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-purple-200 mb-1 flex items-center space-x-1">
                    <Calendar size={13} className="text-purple-400" />
                    <span>Study Date:</span>
                  </label>
                  <input
                    type="date"
                    value={dailyDate}
                    onChange={(e) => setDailyDate(e.target.value)}
                    className="w-full bg-[#152045] border border-purple-500/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400 transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-purple-200 mb-1 flex items-center space-x-1">
                    <BookOpen size={13} className="text-purple-400" />
                    <span>Subject:</span>
                  </label>
                  <select
                    value={dailySubject}
                    onChange={(e) => setDailySubject(e.target.value)}
                    className="w-full bg-[#152045] border border-purple-500/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400 transition"
                  >
                    {ALL_EXAM_SUBJECTS.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-purple-200 mb-1 flex items-center space-x-1">
                    <Clock size={13} className="text-emerald-400" />
                    <span>Start Time:</span>
                  </label>
                  <select
                    value={dailyStartTime}
                    onChange={(e) => setDailyStartTime(e.target.value)}
                    className="w-full bg-[#152045] border border-purple-500/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400 transition"
                  >
                    <option value="05:00 AM">05:00 AM</option>
                    <option value="06:00 AM">06:00 AM</option>
                    <option value="07:00 AM">07:00 AM</option>
                    <option value="08:00 AM">08:00 AM</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-purple-200 mb-1 flex items-center space-x-1">
                    <Clock size={13} className="text-amber-400" />
                    <span>End Time:</span>
                  </label>
                  <select
                    value={dailyEndTime}
                    onChange={(e) => setDailyEndTime(e.target.value)}
                    className="w-full bg-[#152045] border border-purple-500/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400 transition"
                  >
                    <option value="08:00 PM">08:00 PM</option>
                    <option value="09:00 PM">09:00 PM</option>
                    <option value="10:00 PM">10:00 PM</option>
                    <option value="11:00 PM">11:00 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-purple-200 mb-1 flex items-center space-x-1">
                  <Edit3 size={13} className="text-purple-400" />
                  <span>Topics / Chapters to cover today in {dailySubject}:</span>
                </label>
                <textarea
                  value={dailyTopics}
                  onChange={(e) => setDailyTopics(e.target.value)}
                  placeholder={`Type specific topics to cover today (e.g. ${dailySubject}: Chemical Equations balancing, 10 numerical problems)...`}
                  rows={2}
                  className="w-full bg-[#152045] border border-purple-500/40 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-purple-300/40 focus:outline-none focus:border-purple-400 transition"
                  required
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={isGeneratingDaily || !dailyTopics.trim()}
                  className="w-full sm:w-auto py-3 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg transition flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {isGeneratingDaily ? (
                    <>
                      <RefreshCw size={15} className="animate-spin text-purple-300" />
                      <span>Generating Single Day Plan...</span>
                    </>
                  ) : (
                    <>
                      <Zap size={15} className="text-amber-300" />
                      <span>Generate Single Day Timetable</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {dailyPlanText && (
            <div className="bg-[#0e1631] border border-purple-500/30 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-purple-800/40 pb-3">
                <div className="flex items-center space-x-2">
                  <Award size={18} className="text-purple-400" />
                  <h3 className="text-base font-bold text-white">Full Hourly Timetable for {dailyDate}</h3>
                </div>

                <button
                  onClick={() => {
                    onSaveNote(`Daily Study Plan (${dailyDate}) - ${selectedGrade}`, dailyPlanText, 'Saved Plans', selectedGrade);
                    setCopiedDaily(true);
                    setTimeout(() => setCopiedDaily(false), 2000);
                  }}
                  className="py-1.5 px-3 bg-[#15224b] hover:bg-purple-900/60 border border-purple-500/40 text-purple-200 text-xs font-semibold rounded-lg transition flex items-center space-x-1.5"
                >
                  <BookmarkPlus size={14} className="text-purple-400" />
                  <span>{copiedDaily ? 'Saved!' : 'Save to Notes'}</span>
                </button>
              </div>

              <div className="p-4 bg-[#111c3f] border border-purple-600/40 rounded-xl text-xs sm:text-sm text-purple-50 leading-relaxed font-sans whitespace-pre-wrap max-h-[400px] overflow-y-auto custom-scrollbar">
                {dailyPlanText}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
