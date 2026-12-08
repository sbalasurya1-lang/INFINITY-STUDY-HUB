import React from 'react';
import { CBSE_CT_TOPICS, CLASS_10_CASE_STUDIES, CtTopic } from '../../data/cbseCurriculumData';
import { 
  Trophy, 
  CheckCircle2, 
  BookOpen, 
  RotateCcw, 
  ArrowRight, 
  Flame, 
  Target, 
  Sparkles, 
  AlertCircle, 
  Clock, 
  Brain,
  Award,
  Zap
} from 'lucide-react';

export interface ProgressState {
  completedTopics: Record<string, { studied: boolean; codeCompleted: boolean; quizScore?: number }>;
  totalPoints: number;
  streakDays: number;
}

interface CtProgressDashboardProps {
  progress?: ProgressState;
  progressState?: ProgressState;
  onSelectTopic?: (topicId: string) => void;
  onNavigateToTopic?: (topicId: string) => void;
  onSelectCaseStudy?: (caseId: string) => void;
  onOpenQuiz?: () => void;
  onResetProgress?: () => void;
}

export const CtProgressDashboard: React.FC<CtProgressDashboardProps> = ({
  progress,
  progressState,
  onSelectTopic,
  onNavigateToTopic,
  onSelectCaseStudy,
  onOpenQuiz,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = React.useState(false);
  const activeProgress = progress || progressState || {
    completedTopics: {},
    totalPoints: 0,
    streakDays: 1,
  };
  const handleSelect = (topicId: string) => {
    if (onSelectTopic) onSelectTopic(topicId);
    if (onNavigateToTopic) onNavigateToTopic(topicId);
  };
  // Compute overall stats
  const totalTopicsCount = CBSE_CT_TOPICS.length + CLASS_10_CASE_STUDIES.length;
  const completedTopicsCount = Object.values(activeProgress.completedTopics).filter(t => t.studied || t.codeCompleted).length;
  const completionPercentage = Math.round((completedTopicsCount / Math.max(1, totalTopicsCount)) * 100);

  // Compute Domain Breakdown
  const domains = [
    { id: 'data_structures', label: 'Advanced Data Structures', icon: '🥞', color: 'from-blue-600 to-indigo-600' },
    { id: 'algorithms', label: 'Algorithms & Complexity', icon: '⚡', color: 'from-amber-500 to-orange-600' },
    { id: 'python_oop', label: 'Python Logic & OOP', icon: '🐍', color: 'from-emerald-600 to-teal-600' },
    { id: 'machine_learning', label: 'Machine Learning & AI', icon: '🧠', color: 'from-purple-600 to-pink-600' },
    { id: 'board_scenarios', label: 'CBSE Board Scenarios', icon: '📜', color: 'from-rose-600 to-red-600' },
  ];

  // Suggest review sessions for topics that have low quiz score or haven't been studied
  const reviewSuggestions: { id: string; title: string; reason: string; type: 'topic' | 'case' }[] = [];

  // Check case studies first
  CLASS_10_CASE_STUDIES.forEach(c => {
    const stat = activeProgress.completedTopics[c.id];
    if (!stat || (!stat.studied && !stat.codeCompleted)) {
      reviewSuggestions.push({
        id: c.id,
        title: `Class 10: ${c.shortTitle}`,
        reason: 'Unexplored core case study for Board exams',
        type: 'case'
      });
    }
  });

  // Check topics
  CBSE_CT_TOPICS.forEach(t => {
    const stat = activeProgress.completedTopics[t.id];
    if (!stat || !stat.studied) {
      if (reviewSuggestions.length < 5) {
        reviewSuggestions.push({
          id: t.id,
          title: `${t.grade}: ${t.title}`,
          reason: 'Key syllabus module pending completion',
          type: 'topic'
        });
      }
    } else if (stat.quizScore !== undefined && stat.quizScore < 75) {
      reviewSuggestions.unshift({
        id: t.id,
        title: `${t.grade}: ${t.title}`,
        reason: `Low Quiz Score (${stat.quizScore}%) - Needs revision`,
        type: 'topic'
      });
    }
  });

  return (
    <div className="bg-slate-900/90 border border-purple-800/40 rounded-2xl p-5 space-y-6 shadow-xl">
      {/* Dashboard Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-purple-900/40 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-emerald-400/20 text-emerald-300 text-xs font-black px-3 py-1 rounded-full border border-emerald-400/30 uppercase tracking-wide">
            <Trophy size={13} />
            <span>Visual Progress & Mastery Dashboard</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            CBSE Computational Thinking Curriculum Progress
          </h2>
          <p className="text-xs text-purple-200/80">
            Real-time tracking across Classes 8 to 12, coding problem completions, and review recommendations.
          </p>
        </div>

        {onResetProgress && (
          <div className="flex items-center space-x-2">
            {confirmReset ? (
              <div className="flex items-center space-x-2 bg-red-950/80 border border-red-800/80 px-2.5 py-1 rounded-lg">
                <span className="text-[11px] text-red-300 font-medium">Reset all CT stats?</span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetProgress();
                  }}
                  className="text-xs bg-red-600 hover:bg-red-500 text-white font-bold px-2 py-0.5 rounded cursor-pointer transition"
                >
                  Yes, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-xs text-slate-400 hover:text-white px-1.5 py-0.5 rounded cursor-pointer transition"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-xs text-slate-400 hover:text-red-400 flex items-center space-x-1 transition cursor-pointer"
                title="Reset Progress"
                aria-label="Reset CT Progress"
              >
                <RotateCcw size={12} />
                <span>Reset Stats</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Hero Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-950 p-4 rounded-xl border border-purple-800/40">
          <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Overall Mastery</div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">
            {completionPercentage}%
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-purple-800/40">
          <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Topics Mastered</div>
          <div className="text-2xl sm:text-3xl font-black text-amber-400 mt-1">
            {completedTopicsCount} <span className="text-xs text-slate-500 font-normal">/ {totalTopicsCount}</span>
          </div>
          <div className="text-[11px] text-purple-300 mt-1">Classes 8–12 syllabus</div>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-purple-800/40">
          <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Curriculum Points</div>
          <div className="text-2xl sm:text-3xl font-black text-purple-300 mt-1">
            {activeProgress.totalPoints} XP
          </div>
          <div className="text-[11px] text-slate-400 mt-1">+25 XP per exercise</div>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-purple-800/40">
          <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Study Streak</div>
          <div className="text-2xl sm:text-3xl font-black text-orange-400 mt-1 flex items-center space-x-1">
            <span>{Math.max(1, activeProgress.streakDays)}</span>
            <Flame size={20} className="text-orange-500" />
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Active learning streak</div>
        </div>
      </div>

      {/* Plain Language Student & Parent Actionable Summary */}
      <div className="p-4 bg-gradient-to-r from-[#0a1330] to-[#080e22] border border-purple-500/50 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Student & Parent Progress Summary
            </span>
            <span className="text-xs font-bold text-amber-300">
              {completionPercentage >= 50 ? '🌟 Outstanding Pace' : '🌱 Steady Growth'}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-white">
            {completedTopicsCount > 0
              ? `You have mastered Decomposition and Initial Program Construction! Practise Pattern Recognition and Algorithm Optimization next to excel in your upcoming assessments.`
              : `Start with the 1-minute school bag story in Decomposition, then solve your first 2 practice puzzles!`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (onOpenQuiz) onOpenQuiz();
          }}
          className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold text-xs rounded-xl shadow-md transition active:scale-95 shrink-0 cursor-pointer flex items-center space-x-1.5"
        >
          <Sparkles size={13} />
          <span>Practise Next Step</span>
        </button>
      </div>

      {/* Suggested Review Sessions (Algorithmically generated) */}
      <div className="bg-slate-950 border border-purple-900/40 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="text-amber-400" size={18} />
            <h3 className="font-extrabold text-sm sm:text-base text-white">
              Recommended Review & Practice Sessions
            </h3>
          </div>
          <span className="text-xs bg-amber-400/20 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-400/30">
            Based on your progress
          </span>
        </div>

        {reviewSuggestions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {reviewSuggestions.slice(0, 4).map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-900/90 border border-purple-800/40 p-3.5 rounded-xl flex items-center justify-between gap-3 hover:border-amber-500/50 transition"
              >
                <div className="space-y-0.5">
                  <div className="text-xs sm:text-sm font-bold text-purple-100">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-amber-300/90 flex items-center space-x-1">
                    <AlertCircle size={12} className="shrink-0" />
                    <span>{item.reason}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (item.type === 'case' && onSelectCaseStudy) {
                      onSelectCaseStudy(item.id);
                    } else {
                      handleSelect(item.id);
                    }
                  }}
                  className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-xs rounded-lg flex items-center space-x-1 shadow transition shrink-0 cursor-pointer"
                >
                  <span>Review</span>
                  <ArrowRight size={12} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 text-center text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-500/40 rounded-xl">
            🎉 Outstanding! You have reviewed and mastered all curriculum topics!
          </div>
        )}
      </div>

      {/* 5 Core Curriculum Pillars Progress Breakdown */}
      <div className="space-y-3">
        <h3 className="font-extrabold text-sm text-white flex items-center space-x-2">
          <BookOpen size={16} className="text-purple-400" />
          <span>Core Domain Mastery Matrix</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {domains.map(dom => {
            const domainTopics = CBSE_CT_TOPICS.filter(t => t.category === dom.id);
            const domCompleted = domainTopics.filter(t => activeProgress.completedTopics[t.id]?.studied).length;
            const domPct = domainTopics.length > 0 ? Math.round((domCompleted / domainTopics.length) * 100) : 0;

            return (
              <div
                key={dom.id}
                className="bg-slate-950 p-4 rounded-xl border border-purple-800/40 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{dom.icon}</span>
                    <span className="text-xs font-bold text-purple-200">{dom.label}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-amber-300">{domPct}%</span>
                </div>

                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${dom.color} transition-all duration-300`}
                    style={{ width: `${domPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span>{domCompleted} / {domainTopics.length} Topics</span>
                  {domPct === 100 ? (
                    <span className="text-emerald-400 font-bold flex items-center space-x-0.5">
                      <CheckCircle2 size={11} />
                      <span>Complete</span>
                    </span>
                  ) : (
                    <span>In Progress</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Badges and Milestones */}
      <div className="bg-slate-950 border border-purple-900/40 rounded-2xl p-5 space-y-3">
        <h3 className="font-extrabold text-sm text-white flex items-center space-x-2">
          <Award size={16} className="text-amber-400" />
          <span>Curriculum Badges & Achievements</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className={`p-3 rounded-xl border text-center ${
            completedTopicsCount >= 1
              ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
              : 'bg-slate-900/40 border-slate-800 text-slate-600'
          }`}>
            <div className="text-xl">🚀</div>
            <div className="text-xs font-bold mt-1">First Code Run</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Ran first Python simulation</div>
          </div>

          <div className={`p-3 rounded-xl border text-center ${
            completedTopicsCount >= 3
              ? 'bg-purple-950/40 border-purple-500/50 text-purple-200'
              : 'bg-slate-900/40 border-slate-800 text-slate-600'
          }`}>
            <div className="text-xl">🥞</div>
            <div className="text-xs font-bold mt-1">Data Master</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Mastered Stacks & Queues</div>
          </div>

          <div className={`p-3 rounded-xl border text-center ${
            completedTopicsCount >= 5
              ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
              : 'bg-slate-900/40 border-slate-800 text-slate-600'
          }`}>
            <div className="text-xl">🧠</div>
            <div className="text-xs font-bold mt-1">AI Explorer</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Completed AI Project Cycle</div>
          </div>

          <div className={`p-3 rounded-xl border text-center ${
            completionPercentage >= 80
              ? 'bg-rose-950/40 border-rose-500/50 text-rose-200'
              : 'bg-slate-900/40 border-slate-800 text-slate-600'
          }`}>
            <div className="text-xl">🏆</div>
            <div className="text-xs font-bold mt-1">Board Champion</div>
            <div className="text-[10px] text-slate-400 mt-0.5">80%+ Curriculum Mastery</div>
          </div>
        </div>
      </div>
    </div>
  );
};
