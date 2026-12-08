import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  MessageSquare,
  Sparkles,
  Radio,
  FlaskConical,
  Compass,
  Zap,
  Users,
  FolderClosed,
  Smile,
  Brain,
  Youtube,
  BookOpen,
  Binary,
  Calendar,
  Clock,
  Apple,
  Newspaper,
  GraduationCap,
  ShieldCheck,
  Target,
  Trophy,
  ChevronRight,
  HelpCircle,
  BookMarked,
  Atom,
  Gift,
} from 'lucide-react';
import { TabType, UserProfile } from '../types';

export interface MobileAllToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  user?: UserProfile;
  selectedGrade?: string;
  notesCount?: number;
  onOpenClassHub?: () => void;
  onOpenDashboard?: () => void;
  onOpenDailyGoals?: () => void;
  onOpenSimulator?: () => void;
  onOpenChemistryLab?: () => void;
  onOpenOmniLab?: () => void;
  onOpenParentPortal?: () => void;
  onOpenWhyModal?: () => void;
  onOpenFounder?: () => void;
  onStartTour?: () => void;
  onOpenTour?: () => void;
}

interface ToolCategory {
  id: string;
  name: string;
  badge: string;
  color: string;
  tools: ToolItem[];
}

interface ToolItem {
  id: string;
  tab?: TabType;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: string;
  action?: () => void;
}

export const MobileAllToolsModal: React.FC<MobileAllToolsModalProps> = ({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  user,
  selectedGrade,
  notesCount = 0,
  onOpenClassHub,
  onOpenDashboard,
  onOpenDailyGoals,
  onOpenSimulator,
  onOpenChemistryLab,
  onOpenOmniLab,
  onOpenParentPortal,
  onOpenWhyModal,
  onOpenFounder,
  onStartTour,
  onOpenTour,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const studentGrade = selectedGrade || user?.studentClass || user?.grade || 'Class 10';

  const categories: ToolCategory[] = useMemo(() => [
    {
      id: 'ai',
      name: 'AI Study & Mentors',
      badge: '4 Tools',
      color: 'from-cyan-500 to-blue-600',
      tools: [
        {
          id: 'chat',
          tab: 'chat',
          title: 'Infinity AI Chat',
          subtitle: 'Socratic doubt clearing, LaTeX math formulas & step-by-step guidance',
          icon: <MessageSquare size={20} className="text-cyan-400" />,
          badge: 'PRIMARY',
          badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
        },
        {
          id: 'ai_warehouse',
          tab: 'ai_warehouse',
          title: 'AI Warehouse',
          subtitle: 'Advanced reasoning models, exam problem solvers & essay engines',
          icon: <Sparkles size={20} className="text-amber-400" />,
          badge: 'PRO AI',
          badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
        },
        {
          id: 'gemini_live',
          tab: 'gemini_live',
          title: 'Infinity Live Voice',
          subtitle: 'Real-time two-way conversational voice tutor for fluent practice',
          icon: <Radio size={20} className="text-rose-400" />,
          badge: 'VOICE AI',
          badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
        },
        {
          id: 'homework_helper',
          tab: 'homework_helper',
          title: 'Socratic Homework Helper',
          subtitle: 'Guided problem solving that helps you learn without giving away direct answers',
          icon: <BookOpen size={20} className="text-emerald-400" />,
          badge: 'CBSE / NCERT',
          badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
        },
      ],
    },
    {
      id: 'labs',
      name: 'Labs & 3D Simulations',
      badge: '3 Labs',
      color: 'from-purple-500 to-pink-600',
      tools: [
        {
          id: 'my_chem_lab',
          tab: 'my_chem_lab',
          title: 'MyChemLab AI',
          subtitle: 'Virtual test-tube chemical reactions, precipitate simulations & titrations',
          icon: <FlaskConical size={20} className="text-purple-400" />,
          badge: 'VIRTUAL LAB',
          badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-400/30',
        },
        {
          id: 'simulators_modal',
          title: '3D Science Simulators',
          subtitle: 'Interactive physics sandbox, optics, ray diagrams & gravity mechanics',
          icon: <Compass size={20} className="text-cyan-400" />,
          badge: '3D INTERACTIVE',
          badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
          action: () => {
            onClose();
            if (onOpenSimulator) onOpenSimulator();
          },
        },
        {
          id: 'omnilab_modal',
          title: 'OmniLab Circuit & Waves',
          subtitle: 'Electrical circuit builder, wave acoustics, prism optics & diagrams',
          icon: <Zap size={20} className="text-amber-400" />,
          badge: 'SIMULATION',
          badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
          action: () => {
            onClose();
            if (onOpenOmniLab) onOpenOmniLab();
          },
        },
      ],
    },
    {
      id: 'learn',
      name: 'Curriculum & Revision',
      badge: '4 Tools',
      color: 'from-pink-500 to-rose-600',
      tools: [
        {
          id: 'brain_hub',
          tab: 'brain_hub',
          title: 'Brain Hub Vault',
          subtitle: 'CBSE chapter revision notes, flashcards, MCQs & mnemonic generators',
          icon: <Brain size={20} className="text-pink-400" />,
          badge: 'CHAPTER VAULT',
          badgeColor: 'bg-pink-500/20 text-pink-300 border-pink-400/30',
        },
        {
          id: 'youtube_analyzer',
          tab: 'youtube_analyzer',
          title: 'YouTube & PDF Analyzer',
          subtitle: 'Extract textbook summaries, generate mock exams & analyze video lectures',
          icon: <Youtube size={20} className="text-red-400" />,
          badge: 'PDF AI',
          badgeColor: 'bg-red-500/20 text-red-300 border-red-400/30',
        },
        {
          id: 'notes',
          tab: 'notes',
          title: 'Saved Notes & Vault',
          subtitle: `Access your saved chapter notes, formulas, and flashcard decks (${notesCount} saved)`,
          icon: <FolderClosed size={20} className="text-amber-400" />,
          badge: `${notesCount} NOTES`,
          badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
        },
        {
          id: 'ct',
          tab: 'computational_thinking',
          title: 'Computational Thinking',
          subtitle: 'Algorithms, logic puzzles, flowchart analysis & pattern recognition',
          icon: <Binary size={20} className="text-indigo-400" />,
          badge: 'LOGIC & CS',
          badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
        },
      ],
    },
    {
      id: 'focus',
      name: 'Focus, Social & Health',
      badge: '4 Tools',
      color: 'from-amber-500 to-orange-600',
      tools: [
        {
          id: 'table',
          tab: 'table',
          title: 'The Table Study Room',
          subtitle: 'Global silent virtual study room with synchronized Pomodoro & lofi audio',
          icon: <Users size={20} className="text-orange-400" />,
          badge: 'LIVE POMODORO',
          badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-400/30',
        },
        {
          id: 'friend_chat',
          tab: 'friend_chat',
          title: 'Fun AI Friend',
          subtitle: 'Empathetic conversational friend for stress relief, jokes & motivation',
          icon: <Smile size={20} className="text-pink-400" />,
          badge: 'WELLNESS',
          badgeColor: 'bg-pink-500/20 text-pink-300 border-pink-400/30',
        },
        {
          id: 'day_importance',
          tab: 'day_importance',
          title: 'Day in History & Science',
          subtitle: 'Daily historical breakthroughs, famous scientist birthdays & facts',
          icon: <Clock size={20} className="text-blue-400" />,
          badge: 'DAILY FACTS',
          badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-400/30',
        },
        {
          id: 'health_diet',
          tab: 'health_diet',
          title: 'Health & Diet Planner',
          subtitle: 'Brain-boosting meal suggestions, hydration tracker & sleep guidelines',
          icon: <Apple size={20} className="text-emerald-400" />,
          badge: 'HEALTH AI',
          badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
        },
      ],
    },
    {
      id: 'management',
      name: 'Planning & Governance',
      badge: '4 Tools',
      color: 'from-indigo-500 to-purple-600',
      tools: [
        {
          id: 'study_planner',
          tab: 'planner',
          title: 'AI Study Timetable Planner',
          subtitle: 'Generate customized revision schedules tailored to your exam dates',
          icon: <Calendar size={20} className="text-purple-400" />,
          badge: 'PLANNER',
          badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-400/30',
        },
        {
          id: 'student_news',
          tab: 'student_news',
          title: 'Student Academic News',
          subtitle: 'Curated CBSE circulars, Olympiad announcements & science updates',
          icon: <Newspaper size={20} className="text-cyan-400" />,
          badge: 'NEWS',
          badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
        },
        {
          id: 'teachers_corner',
          tab: 'teachers',
          title: "Teacher's Corner Suite",
          subtitle: '5E lesson plan generators, rubric creators & classroom worksheets',
          icon: <GraduationCap size={20} className="text-amber-400" />,
          badge: 'EDUCATORS',
          badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
        },
        {
          id: 'parent_portal',
          tab: 'parent_portal',
          title: 'Parent Portal Supervision',
          subtitle: 'Live study telemetry, weekly summaries, time limits & 4-digit PIN lock',
          icon: <ShieldCheck size={20} className="text-emerald-400" />,
          badge: 'PARENT SYNC',
          badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
          action: () => {
            onClose();
            if (onOpenParentPortal) onOpenParentPortal();
            else onSelectTab('parent_portal');
          },
        },
      ],
    },
  ], [notesCount, onOpenSimulator, onOpenOmniLab, onOpenParentPortal, onSelectTab, onClose]);

  // Filter tools based on search query and category
  const filteredCategories = useMemo(() => {
    return categories
      .map((cat) => {
        if (activeCategory !== 'all' && cat.id !== activeCategory) {
          return null;
        }
        const matchingTools = cat.tools.filter((tool) => {
          if (!searchQuery.trim()) return true;
          const query = searchQuery.toLowerCase();
          return (
            tool.title.toLowerCase().includes(query) ||
            tool.subtitle.toLowerCase().includes(query) ||
            tool.badge?.toLowerCase().includes(query)
          );
        });
        if (matchingTools.length === 0) return null;
        return {
          ...cat,
          tools: matchingTools,
        };
      })
      .filter((cat): cat is ToolCategory => cat !== null);
  }, [categories, searchQuery, activeCategory]);

  if (!isOpen) return null;

  const handleToolClick = (tool: ToolItem) => {
    if (tool.action) {
      tool.action();
    } else if (tool.tab) {
      onSelectTab(tool.tab);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-all-tools-heading"
      className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center bg-black/80 backdrop-blur-md animate-in fade-in duration-200 p-0 sm:p-4"
    >
      <div
        className="w-full max-w-2xl bg-[#0a1025] border border-purple-500/40 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[85vh] overflow-hidden text-white animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200"
      >
        {/* Modal Top Drag Handle / Header */}
        <div className="p-4 sm:p-5 border-b border-purple-800/40 bg-gradient-to-r from-[#0e1735] via-[#131e41] to-[#0b132e] shrink-0">
          {/* Mobile Handle Indicator */}
          <div className="w-12 h-1.5 bg-purple-500/40 rounded-full mx-auto mb-3 sm:hidden" />

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-400 via-purple-500 to-pink-500 p-0.5 shadow-md flex items-center justify-center">
                <div className="w-full h-full bg-[#0a122a] rounded-[14px] flex items-center justify-center text-cyan-400 font-black text-lg">
                  ∞
                </div>
              </div>
              <div>
                <h2 id="mobile-all-tools-heading" className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  <span>Infinity Study . Hub Tools</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/40 font-mono">
                    18+ Features
                  </span>
                </h2>
                <p className="text-xs text-purple-300/80">
                  Select any tool or laboratory to launch directly ({studentGrade})
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Tools Menu"
              className="p-2 rounded-full bg-purple-900/60 hover:bg-purple-800 text-purple-200 hover:text-white border border-purple-600/40 transition active:scale-95 cursor-pointer shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Action Pills Row (Class Hub, Daily Goals, Dashboard, Tour) */}
          <div className="flex items-center gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
            {onOpenClassHub && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenClassHub();
                }}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/40 text-indigo-200 text-xs font-bold shrink-0 transition active:scale-95 cursor-pointer"
              >
                <GraduationCap size={13} className="text-indigo-400" />
                <span>Class: {studentGrade}</span>
              </button>
            )}

            {onOpenDailyGoals && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDailyGoals();
                }}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-950/80 hover:bg-amber-900 border border-amber-500/40 text-amber-200 text-xs font-bold shrink-0 transition active:scale-95 cursor-pointer"
              >
                <Target size={13} className="text-amber-400" />
                <span>Daily Goals</span>
              </button>
            )}

            {onOpenDashboard && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDashboard();
                }}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-500/40 text-purple-200 text-xs font-bold shrink-0 transition active:scale-95 cursor-pointer"
              >
                <Trophy size={13} className="text-purple-400" />
                <span>Ranks & XP</span>
              </button>
            )}

            {onOpenWhyModal && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWhyModal();
                }}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-pink-950/80 hover:bg-pink-900 border border-pink-500/40 text-pink-200 text-xs font-bold shrink-0 transition active:scale-95 cursor-pointer"
              >
                <Sparkles size={13} className="text-pink-400" />
                <span>Why Hub?</span>
              </button>
            )}

            {onStartTour && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartTour();
                }}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-xs font-bold shrink-0 transition active:scale-95 cursor-pointer"
              >
                <HelpCircle size={13} className="text-cyan-400" />
                <span>Tour</span>
              </button>
            )}
          </div>

          {/* Search Input */}
          <div className="relative mt-3">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-purple-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by topic, lab, feature or tool name..."
              className="w-full bg-[#070d20] border border-purple-600/50 rounded-2xl pl-10 pr-4 py-2 text-xs text-purple-100 placeholder-purple-400/60 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400 hover:text-white text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 mt-3 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-md'
                  : 'bg-purple-950/50 text-purple-300 hover:text-white border border-purple-800/40'
              }`}
            >
              All Tools ({categories.reduce((acc, c) => acc + c.tools.length, 0)})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-md'
                    : 'bg-purple-950/50 text-purple-300 hover:text-white border border-purple-800/40'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Tool Grid */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-6 max-h-[60vh]">
          {filteredCategories.length === 0 ? (
            <div className="py-12 text-center text-purple-300/70">
              <p className="text-sm font-semibold">No tools found matching &quot;{searchQuery}&quot;</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="mt-3 px-4 py-2 rounded-xl bg-purple-900/60 border border-purple-600/50 text-xs font-bold text-white hover:bg-purple-800 transition"
              >
                Show All Features
              </button>
            </div>
          ) : (
            filteredCategories.map((category) => (
              <div key={category.id} className="space-y-2.5">
                <div className="flex items-center justify-between border-b border-purple-800/40 pb-1.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-2">
                    <span>{category.name}</span>
                  </h3>
                  <span className="text-[10px] text-purple-400 font-medium">{category.badge}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {category.tools.map((tool) => {
                    const isCurrentActive = tool.tab && activeTab === tool.tab;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => handleToolClick(tool)}
                        className={`p-3 rounded-2xl border text-left transition-all flex items-start space-x-3 group cursor-pointer active:scale-[0.98] ${
                          isCurrentActive
                            ? 'bg-gradient-to-r from-purple-900/90 to-indigo-950/90 border-cyan-400/80 shadow-lg shadow-purple-950/50 ring-1 ring-cyan-400/50'
                            : 'bg-[#0c132b]/80 hover:bg-[#111c3e] border-purple-700/40 hover:border-purple-500/70'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-[#131f47] border border-purple-500/40 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-inner">
                          {tool.icon}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-cyan-200 transition truncate">
                              {tool.title}
                            </h4>
                            {tool.badge && (
                              <span
                                className={`text-[9px] font-black px-1.5 py-0.2 rounded-full border uppercase shrink-0 ${
                                  tool.badgeColor || 'bg-purple-500/20 text-purple-300 border-purple-400/30'
                                }`}
                              >
                                {tool.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-purple-300/80 line-clamp-2 leading-relaxed">
                            {tool.subtitle}
                          </p>
                        </div>

                        <ChevronRight
                          size={15}
                          className="text-purple-400 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-transform shrink-0 self-center"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal Footer Bar */}
        <div className="p-3.5 bg-[#060c1e] border-t border-purple-800/40 flex items-center justify-between text-xs text-purple-300/80 shrink-0">
          <span className="text-[11px]">
            ⚡ 100% Free Forever • Zero Ads • NCERT & CBSE Class 1–12
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1 rounded-xl bg-purple-900/80 hover:bg-purple-800 text-white font-bold transition active:scale-95"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
