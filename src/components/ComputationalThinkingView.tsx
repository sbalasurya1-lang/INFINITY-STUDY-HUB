import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import {
  CBSE_CT_TOPICS,
  CLASS_10_CASE_STUDIES,
  ALL_CBSE_GRADES,
  CtTopic,
  CaseStudy
} from '../data/cbseCurriculumData';
import { CtOrientationModal } from './ct/CtOrientationModal';
import { CtJuniorLab } from './ct/CtJuniorLab';
import { CtFourPillarsPlayground } from './ct/CtFourPillarsPlayground';
import { CtCodePlayground } from './ct/CtCodePlayground';
import { CtClass10CaseStudies } from './ct/CtClass10CaseStudies';
import { CtQuizModule } from './ct/CtQuizModule';
import { CtDoubtClearance } from './ct/CtDoubtClearance';
import { CtProgressDashboard, ProgressState } from './ct/CtProgressDashboard';
import { SmartFeatureGuide } from './SmartFeatureGuide';
import {
  Brain,
  Sparkles,
  BookOpen,
  Layers,
  Code,
  Award,
  Bot,
  HelpCircle,
  Play,
  RotateCcw,
  CheckCircle2,
  Trophy,
  Flame,
  Zap,
  BookMarked,
  ShieldCheck,
  Compass,
  FileText,
  Gamepad2,
  ArrowRight,
  Info
} from 'lucide-react';

interface ComputationalThinkingViewProps {
  user: UserProfile;
  selectedGrade: string;
  onSaveToNotes?: (title: string, content: string, subject: string, grade: string) => void;
}

type CtActiveTab = 'lessons' | 'pillars' | 'sandbox' | 'quiz' | 'doubts';

export const ComputationalThinkingView: React.FC<ComputationalThinkingViewProps> = ({
  user,
  selectedGrade,
  onSaveToNotes
}) => {
  // Current active sub-tab
  const [activeTab, setActiveTab] = useState<CtActiveTab>('lessons');
  const [activeGrade, setActiveGrade] = useState<string>(selectedGrade || 'Class 10');

  // Welcome modal state (auto-opens for first-time visitors)
  const [showOrientationModal, setShowOrientationModal] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const visited = localStorage.getItem('infinity_ct_guide_seen');
      return !visited;
    }
    return false;
  });

  // Selected topic in lessons
  const gradeTopics = CBSE_CT_TOPICS.filter(t => t.grade === activeGrade);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(gradeTopics[0]?.id || CBSE_CT_TOPICS[0].id);

  // Sync selected topic when active grade changes
  useEffect(() => {
    const matching = CBSE_CT_TOPICS.filter(t => t.grade === activeGrade);
    if (matching.length > 0) {
      setSelectedTopicId(matching[0].id);
    }
  }, [activeGrade]);

  // Gamification progress state in localStorage
  const [progressState, setProgressState] = useState<ProgressState>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('infinity_ct_progress');
        if (saved) return JSON.parse(saved);
      } catch (e) {
        console.warn(e);
      }
    }
    return {
      completedTopics: {},
      totalPoints: 50,
      streakDays: 1
    };
  });

  const recordProgress = (topicId?: string, type: 'study' | 'code' | 'quiz' | 'doubt' = 'study', scorePct?: number) => {
    setProgressState(prev => {
      const id = topicId || selectedTopicId;
      const current = prev.completedTopics[id] || { studied: false, codeCompleted: false };
      const updated = {
        ...current,
        studied: type === 'study' ? true : current.studied,
        codeCompleted: type === 'code' ? true : current.codeCompleted,
        quizScore: type === 'quiz' ? (scorePct ?? 100) : current.quizScore
      };

      const newState: ProgressState = {
        ...prev,
        totalPoints: prev.totalPoints + (type === 'quiz' ? 25 : 15),
        completedTopics: {
          ...prev.completedTopics,
          [id]: updated
        }
      };

      if (typeof window !== 'undefined') {
        localStorage.setItem('infinity_ct_progress', JSON.stringify(newState));
      }
      return newState;
    });
  };

  const handleCloseModal = () => {
    setShowOrientationModal(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('infinity_ct_guide_seen', 'true');
    }
  };

  const currentTopic = CBSE_CT_TOPICS.find(t => t.id === selectedTopicId) || gradeTopics[0] || CBSE_CT_TOPICS[0];
  const isJuniorGrade = ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'].includes(activeGrade);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6 pb-20">
      {/* 1. Orientation Modal */}
      <CtOrientationModal
        isOpen={showOrientationModal}
        onClose={handleCloseModal}
        userName={user?.name}
      />

      {/* 2. Top Header & Navigation Banner */}
      <div className="p-6 sm:p-8 bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 rounded-3xl text-white shadow-2xl border border-indigo-800/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-indigo-500/20 text-indigo-300 text-xs font-black px-3.5 py-1.5 rounded-full border border-indigo-400/30 uppercase tracking-wider">
              <Brain size={14} className="text-amber-400" />
              <span>Official CBSE Computational Thinking & AI Code 417</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              Computational Thinking & AI Hub ♾️
            </h1>

            <p className="text-xs sm:text-sm text-indigo-200/90 max-w-2xl leading-relaxed">
              Master the 4 core pillars of Computational Thinking: <strong>Decomposition</strong>, <strong>Pattern Recognition</strong>, <strong>Abstraction</strong>, and <strong>Algorithms</strong> tailored for Classes 1 through 12.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Master User Guide */}
            <SmartFeatureGuide
              title="Master Guide: Computational Thinking & AI Studio 🧩"
              description="Master 21st-century problem-solving aligned with NEP 2020! Learn algorithms, pattern recognition, logic gates, and Python syntax through visual puzzles."
              steps={[
                {
                  stepNumber: 1,
                  title: "Step 1 (Choose Module)",
                  text: "Select between 'Algorithm Puzzles', 'Logic Gate Builder (AND/OR/NOT)', 'Pattern Recognition', or 'Python Sandbox'."
                },
                {
                  stepNumber: 2,
                  title: "Step 2 (Arrange Logic Blocks)",
                  text: "Drag visual code blocks or toggle logic inputs (A=1, B=0) to build your computational solution."
                },
                {
                  stepNumber: 3,
                  title: "Step 3 (Run & Debug)",
                  text: "Press 'Execute Program' to run the test cases against your algorithm."
                },
                {
                  stepNumber: 4,
                  title: "Step 4 (Read AI Hint)",
                  text: "If test cases fail, expand the AI Debugger panel to see where your logic diverged."
                }
              ]}
              proTips={[
                "Decompose big problems into smaller, numbered steps before writing any code blocks.",
                "Remember: In an AND gate, BOTH inputs must be ON (1) for the output to activate!"
              ]}
              xpDetails="🏆 Earn +2 XP for every puzzle level or code challenge solved!"
              icon={Brain}
              buttonLabel="CT Guide"
            />

            {/* Guide Button */}
            <button
              onClick={() => setShowOrientationModal(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-2xl text-xs font-black flex items-center space-x-2 shadow-lg shadow-orange-500/20 transition active:scale-95 cursor-pointer"
            >
              <Compass size={15} />
              <span>Full Orientation 🧭</span>
            </button>

            {/* Total Points Badge */}
            <div className="flex items-center space-x-2 bg-black/40 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-indigo-500/30">
              <Trophy className="text-amber-400" size={16} />
              <span className="text-xs font-black text-amber-300">
                {progressState.totalPoints} XP
              </span>
            </div>
          </div>
        </div>

        {/* Grade Selector Row */}
        <div className="mt-6 pt-5 border-t border-indigo-800/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 max-w-full">
            <span className="text-xs font-bold text-indigo-300 mr-1 flex items-center space-x-1">
              <span>Select Grade:</span>
            </span>
            {ALL_CBSE_GRADES.map(g => (
              <button
                key={g}
                onClick={() => setActiveGrade(g)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  activeGrade === g
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md font-black ring-2 ring-indigo-400'
                    : 'bg-white/10 hover:bg-white/20 text-indigo-200'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          {isJuniorGrade && (
            <div className="inline-flex items-center space-x-1.5 bg-amber-400/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-xl border border-amber-400/30">
              <Gamepad2 size={13} />
              <span>Junior CT Unplugged Lab Enabled 🎨</span>
            </div>
          )}
        </div>
      </div>

      {/* 2.5 NEP 2020 Pedagogical Welcome Banner (Step-by-Step Primer) */}
      <div id="cbse-ct-primer-banner" className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#0a122e]/90 via-[#0b1227]/95 to-[#0c1533]/90 border border-purple-500/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              CBSE & NEP 2020 Core Initiative
            </span>
            <span className="text-xs font-black text-amber-300">
              No Computer Programming Required!
            </span>
          </div>
          <h2 className="text-sm sm:text-base font-black text-white">
            What is CBSE Computational Thinking (CT)? 🧠
          </h2>
          <p className="text-xs text-purple-200/90 leading-relaxed max-w-3xl">
            Computational Thinking is <strong>human problem-solving logic</strong>, not scary computer jargon! It teaches students how to solve complex challenges in 4 simple steps: <strong>1. Break it down (Decompose)</strong> · <strong>2. Spot patterns</strong> · <strong>3. Ignore distractions (Abstract)</strong> · <strong>4. Write a step-by-step recipe (Algorithm)</strong>.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('pillars')}
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white text-xs font-black rounded-2xl shadow-lg shadow-emerald-950 transition active:scale-95 flex items-center space-x-1.5 cursor-pointer"
          >
            <Layers size={14} />
            <span>Try 4 Pillars Missions 🚀</span>
          </button>
        </div>
      </div>

      {/* 3. The 5 Main CT Navigation Tabs */}
      <div id="cbse-ct-tabs-bar" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
        {[
          {
            id: 'lessons' as CtActiveTab,
            title: 'Concept Lessons',
            subtitle: 'Curriculum & Case Studies',
            icon: BookOpen,
            color: 'from-blue-600 to-indigo-600',
            border: 'border-blue-500'
          },
          {
            id: 'pillars' as CtActiveTab,
            title: '4 Pillars Playground',
            subtitle: 'Real-World Missions',
            icon: Layers,
            color: 'from-purple-600 to-pink-600',
            border: 'border-purple-500'
          },
          {
            id: 'sandbox' as CtActiveTab,
            title: 'Python Sandbox',
            subtitle: 'Browser Code Editor',
            icon: Code,
            color: 'from-emerald-600 to-teal-600',
            border: 'border-emerald-500'
          },
          {
            id: 'quiz' as CtActiveTab,
            title: 'Practice Quiz',
            subtitle: 'CBSE Competency MCQs',
            icon: Award,
            color: 'from-amber-500 to-orange-600',
            border: 'border-amber-500'
          },
          {
            id: 'doubts' as CtActiveTab,
            title: 'Doubt Solver AI',
            subtitle: '24/7 Socratic Mentor',
            icon: Bot,
            color: 'from-violet-600 to-purple-700',
            border: 'border-violet-500'
          }
        ].map(tab => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl text-left transition relative border ${
                isActive
                  ? `bg-gradient-to-br ${tab.color} text-white shadow-xl ${tab.border} scale-[1.02]`
                  : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className={`p-2 rounded-xl ${isActive ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  <Icon size={18} className={isActive ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'} />
                </div>
                {isActive && (
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                )}
              </div>

              <div className="font-black text-xs sm:text-sm truncate">{tab.title}</div>
              <div className={`text-[10px] sm:text-[11px] truncate ${isActive ? 'text-white/80' : 'text-slate-400'}`}>
                {tab.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* 4. Tab Content Area */}
      <div id="cbse-ct-content-area">
        {/* SUB-TAB 1: CONCEPT LESSONS & CASE STUDIES */}
        {activeTab === 'lessons' && (
          <div className="space-y-6">
            {/* If Junior Grade (Class 1-5), show Junior Lab first */}
            {isJuniorGrade ? (
              <CtJuniorLab
                selectedGrade={activeGrade}
                onSaveToNotes={onSaveToNotes}
              />
            ) : activeGrade === 'Class 10' ? (
              /* Class 10 Advanced Official CBSE Case Studies */
              <div className="space-y-6">
                <CtClass10CaseStudies
                  onSaveToNotes={onSaveToNotes}
                  onRecordProgress={(topicId, type) => recordProgress(topicId, type)}
                />
              </div>
            ) : (
              /* Standard Grade Topics Browser (Classes 6-9, 11-12) */
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left 1 Col: Topic List */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">
                      {activeGrade} Topics ({gradeTopics.length})
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono font-bold">CBSE Core</span>
                  </div>

                  <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                    {gradeTopics.map(topic => {
                      const isSelected = topic.id === selectedTopicId;
                      const isDone = progressState.completedTopics[topic.id]?.studied;

                      return (
                        <button
                          key={topic.id}
                          onClick={() => setSelectedTopicId(topic.id)}
                          className={`w-full p-3 rounded-2xl text-left text-xs transition border flex items-center justify-between ${
                            isSelected
                              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold border-indigo-600 shadow-md'
                              : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <div className="truncate pr-2">
                            <div className="truncate">{topic.title}</div>
                            <div className={`text-[10px] ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                              {topic.categoryLabel || topic.category}
                            </div>
                          </div>
                          {isDone && <CheckCircle2 size={15} className={isSelected ? 'text-emerald-300' : 'text-emerald-500'} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right 2 Cols: Selected Topic Lesson Details */}
                <div className="lg:col-span-2 space-y-6">
                  {currentTopic && (
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="px-2.5 py-1 bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 rounded-lg text-xs font-mono font-bold">
                              {currentTopic.grade}
                            </span>
                            <span className="px-2.5 py-1 bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 rounded-lg text-xs font-bold">
                              {currentTopic.categoryLabel || currentTopic.cbseCode}
                            </span>
                          </div>
                          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-2">
                            {currentTopic.title}
                          </h2>
                        </div>

                        {onSaveToNotes && (
                          <button
                            onClick={() => {
                              onSaveToNotes(
                                `${currentTopic.grade}: ${currentTopic.title}`,
                                `# ${currentTopic.title}\n\n${currentTopic.summary}\n\n${currentTopic.explanationMarkdown}\n\n## Python Code\n\`\`\`python\n${currentTopic.pythonCodeSnippet || currentTopic.codeSnippet || ''}\n\`\`\``,
                                'Computational Thinking',
                                currentTopic.grade
                              );
                            }}
                            className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition"
                          >
                            <BookMarked size={14} />
                            <span>Save to Notes</span>
                          </button>
                        )}
                      </div>

                      {/* Overview */}
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {currentTopic.summary}
                      </p>

                      {/* Explanation Markdown Preview / Content */}
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                        {currentTopic.explanationMarkdown}
                      </div>

                      {/* Key Concepts */}
                      {currentTopic.keyConcepts && currentTopic.keyConcepts.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-black uppercase text-slate-500 tracking-wider">
                            Key Computational Concepts
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {currentTopic.keyConcepts.map((kc, idx) => (
                              <span
                                key={idx}
                                className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-semibold border border-indigo-200 dark:border-indigo-800/40"
                              >
                                {kc}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Python Sandbox for this topic */}
                      <div className="pt-2">
                        <CtCodePlayground
                          initialCode={currentTopic.pythonCodeSnippet || currentTopic.codeSnippet}
                          defaultOutput={currentTopic.defaultOutput}
                          topicTitle={currentTopic.title}
                          onRecordProgress={() => recordProgress(currentTopic.id, 'code')}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SUB-TAB 2: THE 4 PILLARS REAL-WORLD PLAYGROUND */}
        {activeTab === 'pillars' && (
          <CtFourPillarsPlayground
            onSaveToNotes={onSaveToNotes}
            onRecordProgress={type => recordProgress(undefined, 'study')}
          />
        )}

        {/* SUB-TAB 3: PYTHON CODE SANDBOX */}
        {activeTab === 'sandbox' && (
          <CtCodePlayground
            initialCode={currentTopic?.pythonCodeSnippet || currentTopic?.codeSnippet}
            defaultOutput={currentTopic?.defaultOutput}
            topicTitle="Browser Python Sandbox"
            onRecordProgress={() => recordProgress(undefined, 'code')}
          />
        )}

        {/* SUB-TAB 4: PRACTICE QUIZ */}
        {activeTab === 'quiz' && (
          <CtQuizModule
            selectedGrade={activeGrade}
            onSaveToNotes={onSaveToNotes}
            onRecordProgress={(topicId, type, scorePct) => recordProgress(topicId, type, scorePct)}
          />
        )}

        {/* SUB-TAB 5: DOUBT SOLVER AI */}
        {activeTab === 'doubts' && (
          <CtDoubtClearance
            selectedGrade={activeGrade}
            onSaveToNotes={onSaveToNotes}
            onRecordProgress={() => recordProgress(undefined, 'doubt')}
          />
        )}
      </div>
    </div>
  );
};
