import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  X,
  Zap,
  BookOpen,
  MessageSquare,
  Clock,
  Award,
  CheckCircle2,
  Sparkles,
  GraduationCap,
  FlaskConical,
  Volume2,
  FolderLock,
  Calendar,
  Gamepad2,
  Heart,
  Newspaper,
  User,
  Layout,
  Search,
  Bot,
  Layers,
  ArrowRight,
  Compass,
  Video,
  FileCheck,
  Code2,
  Users,
  Shield,
  HelpCircle,
  BrainCircuit,
  Apple,
  Mic,
  Lightbulb,
  Lock
} from 'lucide-react';
import { TabType, UserProfile } from '../types';
import { StudentAvatar } from '../lib/avatarUtils';
import { useGamification } from '../context/GamificationContext';

export interface TourStep {
  id: string;
  targetId: string;
  title: string;
  description: string;
  badge: string;
  icon: React.ReactNode;
  category: TabType | 'general';
  placement?: 'bottom' | 'top' | 'left' | 'right';
}

// ============================================================================
// CONTEXTUAL MASTER TOUR DICTIONARIES FOR EVERY WEBSITE TAB (19+ TABS)
// ============================================================================

const TAB_TOUR_DICTIONARY: Record<TabType, TourStep[]> = {
  chat: [
    {
      id: 'chat_input',
      targetId: 'chat-input-container',
      title: 'Infinity AI Student Doubt Solver',
      badge: '24/7 AI TUTOR',
      category: 'chat',
      description: 'Ask any textbook question, attach photos of handwritten problems or textbook pages, and receive step-by-step guidance formatted like NCERT solutions.',
      icon: <MessageSquare className="text-cyan-400" size={18} />,
      placement: 'top',
    },
    {
      id: 'chat_tools',
      targetId: 'ai-study-tools-section',
      title: 'Integrated Science & Math Modules',
      badge: 'STUDY TOOLS',
      category: 'chat',
      description: 'Access revision flashcards, CBSE quizzes, oral podcasts, MyChemLab, and OmniLab 3D right from your chat workspace.',
      icon: <Zap className="text-amber-400" size={18} />,
      placement: 'bottom',
    },
    {
      id: 'chat_vault',
      targetId: 'academic-vault-section',
      title: 'Academic Vault (10-Page Master Compendiums)',
      badge: 'CBSE & NCERT',
      category: 'chat',
      description: 'Download verified chapter compendiums containing concept summaries, derivations, formulas, diagrams, and past board questions.',
      icon: <BookOpen className="text-indigo-400" size={18} />,
      placement: 'bottom',
    },
    {
      id: 'chat_class',
      targetId: 'student-class-selector-pill',
      title: 'Dynamic Syllabus & Class Switcher',
      badge: 'CLASS 1-12',
      category: 'chat',
      description: 'Select your class (from Class 1 up to Class 12) anytime to dynamically load age-appropriate curriculum textbooks and NCERT topics.',
      icon: <GraduationCap className="text-pink-400" size={18} />,
      placement: 'bottom',
    },
  ],

  friend_chat: [
    {
      id: 'friend_mode',
      targetId: 'friend-chat-view-container',
      title: 'Peer Study Companion & Empathetic Friend',
      badge: 'EMPATHETIC AI',
      category: 'friend_chat',
      description: 'Talk through study stress, exam anxiety, daily motivation, and personal school goals with a kind, friendly peer who listens without judgment.',
      icon: <Heart className="text-pink-400" size={18} />,
      placement: 'bottom',
    },
    {
      id: 'friend_modes',
      targetId: 'friend-chat-prompt-chips',
      title: 'Conversation Starters & Mood Check-Ins',
      badge: 'WELLBEING',
      category: 'friend_chat',
      description: 'Choose instant conversation prompts like "How to handle pre-exam nerves?", "Help me celebrate finishing a chapter!", or "Share a motivational thought."',
      icon: <Sparkles className="text-purple-400" size={18} />,
      placement: 'top',
    },
  ],

  brain_hub: [
    {
      id: 'vault_library',
      targetId: 'academic-vault-container',
      title: 'Academic Vault & Master Chapter Library',
      badge: '10-PAGE COMPENDIUMS',
      category: 'brain_hub',
      description: 'Explore comprehensive, verified 10-page NCERT chapter breakdowns across Science, Mathematics, English, Social Science, and Computer Science.',
      icon: <BookOpen className="text-blue-400" size={18} />,
      placement: 'bottom',
    },
    {
      id: 'vault_pdf',
      targetId: 'vault-pdf-generator-btn',
      title: 'Printable High-Definition PDF Exporter',
      badge: 'OFFLINE PRINT',
      category: 'brain_hub',
      description: 'Generate clean, printable multi-page chapter notes formatted with proper Unicode mathematical symbols and diagrams for exam revision.',
      icon: <FolderLock className="text-emerald-400" size={18} />,
      placement: 'left',
    },
  ],

  youtube_analyzer: [
    {
      id: 'yt_input',
      targetId: 'yt-analyzer-input-card',
      title: 'Educational YouTube Video Analyzer',
      badge: 'SMART VIDEO NOTES',
      category: 'youtube_analyzer',
      description: 'Paste any YouTube educational video URL to extract structured lecture notes, key takeaways, and automatic 5-question conceptual quizzes.',
      icon: <Video className="text-rose-400" size={18} />,
      placement: 'bottom',
    },
    {
      id: 'yt_curated',
      targetId: 'yt-curated-videos-section',
      title: 'Curated STEM & Study Skills Library',
      badge: 'VERIFIED LECTURES',
      category: 'youtube_analyzer',
      description: 'Browse verified, top-rated study habit tutorials, science experiments, and NCERT concept explanations without distracting algorithm ads.',
      icon: <Layers className="text-amber-400" size={18} />,
      placement: 'top',
    },
  ],

  homework_helper: [
    {
      id: 'hw_socratic',
      targetId: 'homework-helper-container',
      title: 'Socratic Homework Guide',
      badge: 'SOCRATIC METHOD',
      category: 'homework_helper',
      description: 'Instead of handing you raw answers to copy, Socratic AI guides you with leading hints, formula reminders, and conceptual checkpoints so you learn to solve problems yourself.',
      icon: <FileCheck className="text-emerald-400" size={18} />,
      placement: 'bottom',
    },
    {
      id: 'hw_upload',
      targetId: 'homework-upload-box',
      title: 'Photo & PDF Question Scanner',
      badge: 'DOCUMENT RECOGNITION',
      category: 'homework_helper',
      description: 'Upload a picture of your notebook or worksheet. The system recognizes the question text and starts interactive step-by-step resolution.',
      icon: <Zap className="text-cyan-400" size={18} />,
      placement: 'top',
    },
  ],

  computational_thinking: [
    {
      id: 'ct_overview',
      targetId: 'cbse-ct-primer-banner',
      title: 'Official CBSE NEP 2020 CT Initiative',
      badge: 'LOGICAL THINKING',
      category: 'computational_thinking',
      description: 'Understand Computational Thinking as human logical problem solving: Deconstruction, Pattern Recognition, Abstraction, and Algorithm Design.',
      icon: <BrainCircuit className="text-indigo-400" size={18} />,
      placement: 'bottom',
    },
    {
      id: 'ct_wasm',
      targetId: 'ct-python-playground-container',
      title: 'Client-Side Pyodide WebAssembly Python',
      badge: 'REAL PYTHON WASM',
      category: 'computational_thinking',
      description: 'Run real Python 3 code directly inside your browser via Pyodide WebAssembly with zero server lag, 5-second watchdog safety, and automated test cases.',
      icon: <Code2 className="text-amber-400" size={18} />,
      placement: 'top',
    },
    {
      id: 'ct_junior',
      targetId: 'ct-junior-lab-tab',
      title: 'Junior CT Lab (Classes 3 to 8)',
      badge: 'PLAIN ENGLISH RECIPES',
      category: 'computational_thinking',
      description: 'Learn logic through everyday human recipes, visual flowcharts, and interactive puzzles without confusing computer jargon.',
      icon: <GraduationCap className="text-pink-400" size={18} />,
      placement: 'bottom',
    },
  ],

  entertainment: [
    {
      id: 'ent_games',
      targetId: 'entertainment-hub-container',
      title: 'Brain Breaks & Cognitive Games',
      badge: 'HEALTHY FOCUS',
      category: 'entertainment',
      description: 'Engage in science-backed focus breaks including memory grids, speed arithmetic, pattern solvers, and trivia to reset cognitive stamina between study sessions.',
      icon: <Gamepad2 className="text-purple-400" size={18} />,
      placement: 'bottom',
    },
  ],

  teachers: [
    {
      id: 'teach_plans',
      targetId: 'teachers-corner-container',
      title: '5E Lesson Plan & Assessment Builder',
      badge: 'EDUCATOR SUITE',
      category: 'teachers',
      description: 'Generate complete 5E lesson plans (Engage, Explore, Explain, Elaborate, Evaluate), chalkboard diagrams, and Bloom’s taxonomy rubrics in seconds.',
      icon: <Users className="text-cyan-400" size={18} />,
      placement: 'bottom',
    },
    {
      id: 'teach_sync',
      targetId: 'teachers-cbse-sync-btn',
      title: 'Live CBSE Curriculum Sync Report',
      badge: 'VERIFIED SYLLABUS',
      category: 'teachers',
      description: 'Check active NCERT rationalisation changes, competency-based evaluation shares, and official board circulars verified against cbseacademic.nic.in.',
      icon: <CheckCircle2 className="text-emerald-400" size={18} />,
      placement: 'left',
    },
  ],

  planner: [
    {
      id: 'plan_smart',
      targetId: 'study-planner-container',
      title: 'Adaptive Study Timetable & Revision Tracker',
      badge: 'SMART SCHEDULE',
      category: 'planner',
      description: 'Build balanced weekly revision schedules with built-in rest intervals, exam countdowns, and automated spaced repetition intervals.',
      icon: <Calendar className="text-amber-400" size={18} />,
      placement: 'bottom',
    },
  ],

  health_diet: [
    {
      id: 'health_wellness',
      targetId: 'health-diet-container',
      title: 'Student Nutrition, Sleep & Mental Balance',
      badge: 'HOLISTIC WELLBEING',
      category: 'health_diet',
      description: 'Scientifically crafted nutrition guidance, hydration trackers, sleep hygiene protocols, and eye relaxation techniques for marathon study sessions.',
      icon: <Apple className="text-rose-400" size={18} />,
      placement: 'bottom',
    },
  ],

  day_importance: [
    {
      id: 'day_history',
      targetId: 'day-importance-container',
      title: 'Today in Science, History & National Heritage',
      badge: 'DAILY SPOTLIGHT',
      category: 'day_importance',
      description: 'Discover monumental scientific breakthroughs, Indian historical milestones, world observances, and inspiring student lessons tied to today’s exact calendar date.',
      icon: <Compass className="text-amber-400" size={18} />,
      placement: 'bottom',
    },
  ],

  notes: [
    {
      id: 'notes_cloud',
      targetId: 'tab-saved-notes',
      title: 'Cloud Saved Notes & Compendiums',
      badge: 'STUDY NOTEBOOK',
      category: 'notes',
      description: 'All AI explanations, reaction logs, news summaries, and chapter notes are stored with 1-click bookmarks and organized by subject.',
      icon: <FolderLock className="text-indigo-400" size={18} />,
      placement: 'bottom',
    },
  ],

  student_news: [
    {
      id: 'news_header',
      targetId: 'student-news-header-banner',
      title: 'Daily Student News & CBSE Live Sync',
      badge: 'VERIFIED RSS & GROUNDING',
      category: 'student_news',
      description: 'Curated daily educational headlines from The Hindu, official CBSE board circulars (cbse.gov.in), and Kerala school weather/holiday notices updated every 30 minutes.',
      icon: <Newspaper className="text-pink-400" size={18} />,
      placement: 'bottom',
    },
    {
      id: 'news_rules',
      targetId: 'student-news-rule-changes',
      title: 'Rule Changes & Policy Breakdown',
      badge: 'HIGH PRIORITY',
      category: 'student_news',
      description: 'Track passing marks criteria, 50% competency-based question shares, and two-board examination guidelines with clear before-and-after comparisons.',
      icon: <CheckCircle2 className="text-amber-400" size={18} />,
      placement: 'bottom',
    },
    {
      id: 'news_audio',
      targetId: 'student-news-articles-grid',
      title: 'Direct Official Sources & Speech Audio',
      badge: 'AUDIO & REAL URLS',
      category: 'student_news',
      description: 'Every article links directly to the official government or newspaper publication with verified publish dates and built-in text-to-speech audio.',
      icon: <Volume2 className="text-cyan-400" size={18} />,
      placement: 'top',
    },
  ],

  ai_warehouse: [
    {
      id: 'warehouse_blueprints',
      targetId: 'ai-warehouse-container',
      title: 'Science Fair Inventions & Blueprints',
      badge: 'INNOVATION LAB',
      category: 'ai_warehouse',
      description: 'Generate award-winning, budget-friendly science fair project blueprints, complete with circuit schematics, cost estimates, and judge Q&A preparation.',
      icon: <Lightbulb className="text-amber-400" size={18} />,
      placement: 'bottom',
    },
  ],

  pdf_studio: [],

  pdf_reader: [],

  story_video: [],

  gemini_live: [
    {
      id: 'live_voice',
      targetId: 'gemini-live-container',
      title: 'Spoken Conversational Voice Tutor',
      badge: 'LIVE AUDIO',
      category: 'gemini_live',
      description: 'Speak out loud naturally with your AI study buddy! Receive concise 2 to 4 sentence verbal explanations with full microphone permission handling and barge-in capability.',
      icon: <Mic className="text-emerald-400" size={18} />,
      placement: 'bottom',
    },
  ],

  table: [
    {
      id: 'table_room',
      targetId: 'interactive-table-studio-container',
      title: 'The Table: Collaborative Virtual Study Room',
      badge: 'PEER FOCUS',
      category: 'table',
      description: 'Join synchronized silent study rooms with classmates, timed Pomodoro sprints, shared focus goals, and real-time live presence indicators.',
      icon: <Users className="text-indigo-400" size={18} />,
      placement: 'bottom',
    },
    {
      id: 'table_pomodoro',
      targetId: 'table-pomodoro-timer-card',
      title: 'Synchronized Server-Timed Pomodoro',
      badge: 'SHARED TIMER',
      category: 'table',
      description: 'Start 25/5 minute study-rest intervals together with classmates worldwide to eliminate isolation and foster collective discipline.',
      icon: <Clock className="text-purple-400" size={18} />,
      placement: 'top',
    },
  ],

  my_chem_lab: [
    {
      id: 'chem_drawer',
      targetId: 'chem-lab-compounds-drawer',
      title: '118 Elements & 20 Core CBSE Compounds',
      badge: 'VIRTUAL INVENTORY',
      category: 'my_chem_lab',
      description: 'Explore state-of-matter properties, molar masses, and physical hazards for all 118 Periodic Table elements and standard curriculum compounds.',
      icon: <FlaskConical className="text-cyan-400" size={18} />,
      placement: 'right',
    },
    {
      id: 'chem_chamber',
      targetId: 'chem-lab-workbench',
      title: 'Reaction Chamber & Thermodynamic STP',
      badge: 'REACTION SIMULATOR',
      category: 'my_chem_lab',
      description: 'Combine chemicals safely, observe precipitate formation, effervescence, and color transitions under variable temperature and pressure conditions.',
      icon: <Zap className="text-pink-400" size={18} />,
      placement: 'bottom',
    },
    {
      id: 'chem_sam',
      targetId: 'chem-lab-dr-sam-panel',
      title: 'Dr. Sam Dedicated Chemistry Mentor',
      badge: 'DR. SAM AI',
      category: 'my_chem_lab',
      description: 'Receive instant balanced chemical equations with state symbols, stoichiometric calculations, and lab safety protocols from Dr. Sam.',
      icon: <Bot className="text-purple-400" size={18} />,
      placement: 'left',
    },
  ],

  why_app: [
    {
      id: 'why_mission',
      targetId: 'why-this-app-container',
      title: '100% Free Education for Every Student',
      badge: 'FOUNDING PLEDGE',
      category: 'why_app',
      description: 'Built on the principle inspired by Saint Kuriakose Elias Chavara that world-class education and AI tools must remain 100% free of charge without paywalls or subscriptions.',
      icon: <Shield className="text-emerald-400" size={18} />,
      placement: 'bottom',
    },
  ],

  founder: [
    {
      id: 'founder_story',
      targetId: 'founder-view-container',
      title: 'Meet Balasurya S & Nived Krishna P',
      badge: 'STUDENT INVENTORS',
      category: 'founder',
      description: 'Discover how 15-year-old CBSE Class 10 student Balasurya S and best friend Nived Krishna P architected and designed Infinity Study Hub from scratch to democratize learning.',
      icon: <User className="text-blue-400" size={18} />,
      placement: 'bottom',
    },
  ],

  parent_portal: [
    {
      id: 'parent_connect',
      targetId: 'parent-connect-root-widget',
      title: 'Parent Connect & Remote Screen Guard',
      badge: 'PARENTAL SUPERVISION',
      category: 'parent_portal',
      description: 'Link parent and student devices using a secure 6-digit pair code. View live study sprint telemetry, set daily focus goals, or trigger remote screen locks.',
      icon: <Lock className="text-purple-400" size={18} />,
      placement: 'bottom',
    },
  ],
};

const ALL_TAB_KEYS: Array<{ key: TabType; label: string }> = [
  { key: 'chat', label: 'Infinity Chat' },
  { key: 'student_news', label: 'Student News' },
  { key: 'computational_thinking', label: 'CT Hub (Python)' },
  { key: 'my_chem_lab', label: 'MyChem Lab' },
  { key: 'brain_hub', label: 'Academic Vault' },
  { key: 'youtube_analyzer', label: 'YouTube Analyzer' },
  { key: 'homework_helper', label: 'Homework Helper' },
  { key: 'table', label: 'The Table Room' },
  { key: 'teachers', label: "Teachers' Corner" },
  { key: 'gemini_live', label: 'Gemini Live Voice' },
  { key: 'planner', label: 'Study Planner' },
  { key: 'health_diet', label: 'Health & Diet' },
  { key: 'day_importance', label: 'Day Importance' },
  { key: 'entertainment', label: 'Brain Breaks' },
  { key: 'ai_warehouse', label: 'AI Warehouse' },
  { key: 'friend_chat', label: 'Friend Chat' },
  { key: 'notes', label: 'Saved Notes' },
  { key: 'parent_portal', label: 'Parent Connect' },
  { key: 'why_app', label: 'Why This App' },
  { key: 'founder', label: 'Founders' },
];

interface InteractiveOnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab?: TabType;
  user?: UserProfile;
  onNavigateTab?: (tab: TabType) => void;
}

export const InteractiveOnboardingTour: React.FC<InteractiveOnboardingTourProps> = ({
  isOpen,
  onClose,
  activeTab = 'chat',
  user,
  onNavigateTab,
}) => {
  const { level, levelTitle, tierName } = useGamification();

  // Active tour category being viewed (defaults to active tab)
  const [selectedTourTab, setSelectedTourTab] = useState<TabType>(activeTab);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);

  // Synchronize tour category when user opens tour on a specific tab
  useEffect(() => {
    if (activeTab && TAB_TOUR_DICTIONARY[activeTab]) {
      setSelectedTourTab(activeTab);
    } else {
      setSelectedTourTab('chat');
    }
    setCurrentStepIndex(0);
  }, [activeTab, isOpen]);

  // Active steps based on current selected tab
  const activeSteps = useMemo(() => {
    return TAB_TOUR_DICTIONARY[selectedTourTab] || TAB_TOUR_DICTIONARY.chat;
  }, [selectedTourTab]);

  const currentStep = activeSteps[currentStepIndex] || activeSteps[0];

  const primaryEmail = (user?.studentEmail || user?.email || '').trim().toLowerCase();
  const studentName = user?.name || (primaryEmail ? primaryEmail.split('@')[0] : 'Scholar');
  const studentGrade = user?.studentClass || user?.grade || 'Class 10';

  // Measure target bounding rect without layout thrashing
  const measureRect = useCallback(() => {
    if (!isOpen || !currentStep) return;
    const targetElement = document.getElementById(currentStep.targetId);
    if (targetElement) {
      const rect = targetElement.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setTargetRect(rect);
        return;
      }
    }
    setTargetRect(null);
  }, [isOpen, currentStep]);

  // Smooth scroll to target element on step change
  useEffect(() => {
    if (!isOpen || !currentStep) return;
    const targetElement = document.getElementById(currentStep.targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const timer = setTimeout(() => {
        measureRect();
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setTargetRect(null);
    }
  }, [isOpen, currentStepIndex, currentStep, measureRect]);

  // Handle window resize and scroll
  useEffect(() => {
    if (!isOpen) return;

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const handleWindowUpdate = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => {
          measureRect();
        });
      }, 100);
    };

    window.addEventListener('resize', handleWindowUpdate, { passive: true });
    window.addEventListener('scroll', handleWindowUpdate, { passive: true });

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', handleWindowUpdate);
      window.removeEventListener('scroll', handleWindowUpdate);
    };
  }, [isOpen, measureRect]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleComplete();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentStepIndex, activeSteps.length]);

  if (!isOpen || activeSteps.length === 0) return null;

  const handleNext = () => {
    if (currentStepIndex < activeSteps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleComplete = () => {
    try {
      localStorage.setItem('infinity_tour_completed', 'true');
    } catch {}
    setCurrentStepIndex(0);
    onClose();
  };

  const handleCategorySwitch = (cat: TabType) => {
    setSelectedTourTab(cat);
    setCurrentStepIndex(0);
    if (onNavigateTab) {
      onNavigateTab(cat);
    }
  };

  // Tooltip position calculation
  let tooltipStyle: React.CSSProperties = {
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
  };

  if (targetRect && targetRect.width > 0 && targetRect.height > 0) {
    const margin = 16;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;

    if (isMobile) {
      tooltipStyle = {
        bottom: '20px',
        left: '16px',
        right: '16px',
        margin: 'auto',
      };
    } else {
      const { top, bottom, left, width } = targetRect;
      if (currentStep.placement === 'top') {
        tooltipStyle = {
          bottom: `${Math.max(20, window.innerHeight - top + margin)}px`,
          left: `${Math.max(16, Math.min(window.innerWidth - 440, left + width / 2 - 210))}px`,
        };
      } else if (currentStep.placement === 'left') {
        tooltipStyle = {
          bottom: `${Math.max(20, window.innerHeight - bottom)}px`,
          right: `${Math.max(20, window.innerWidth - left + margin)}px`,
        };
      } else if (currentStep.placement === 'right') {
        tooltipStyle = {
          top: `${Math.max(80, top)}px`,
          left: `${Math.min(window.innerWidth - 440, left + width + margin)}px`,
        };
      } else {
        tooltipStyle = {
          top: `${Math.min(window.innerHeight - 340, bottom + margin)}px`,
          left: `${Math.max(16, Math.min(window.innerWidth - 440, left + width / 2 - 210))}px`,
        };
      }
    }
  }

  return (
    <div className="fixed inset-0 z-[99999] overflow-hidden pointer-events-auto select-none">
      {/* Darkened Spotlight SVG Cutout Mask */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none transition-all duration-300">
        <defs>
          <mask id="tour-spotlight-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={Math.max(0, targetRect.left - 8)}
                y={Math.max(0, targetRect.top - 8)}
                width={targetRect.width + 16}
                height={targetRect.height + 16}
                rx="14"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(3, 7, 18, 0.85)"
          mask="url(#tour-spotlight-mask)"
        />
      </svg>

      {/* Target Pulsing Halo Box if element found */}
      {targetRect && (
        <div
          className="absolute pointer-events-none rounded-2xl border-2 border-cyan-400/80 shadow-[0_0_30px_rgba(34,211,238,0.5)] transition-all duration-300 animate-pulse"
          style={{
            top: `${Math.max(0, targetRect.top - 8)}px`,
            left: `${Math.max(0, targetRect.left - 8)}px`,
            width: `${targetRect.width + 16}px`,
            height: `${targetRect.height + 16}px`,
          }}
        />
      )}

      {/* Floating Guided Card */}
      <div
        className="absolute w-[calc(100vw-32px)] sm:w-[420px] bg-slate-900/95 backdrop-blur-2xl border border-slate-700/80 rounded-2xl p-5 shadow-2xl transition-all duration-300 z-10 text-left pointer-events-auto flex flex-col gap-4 animate-in fade-in zoom-in-95"
        style={tooltipStyle}
      >
        {/* Top Header: Badge, Progress & Close */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30">
              {currentStep.icon}
            </div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-300">
              {currentStep.badge}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400">
              {currentStepIndex + 1} / {activeSteps.length}
            </span>
            <button
              onClick={handleComplete}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Close Tour (Esc)"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tab Explorer Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {ALL_TAB_KEYS.map((tab) => {
            const isTabActive = selectedTourTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => handleCategorySwitch(tab.key)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap transition-all border ${
                  isTabActive
                    ? 'bg-blue-600 text-white border-blue-400'
                    : 'bg-slate-800/60 text-slate-400 border-slate-700/60 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Card Body */}
        <div className="space-y-1.5">
          <h3 className="text-base font-bold text-white leading-snug">
            {currentStep.title}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            {currentStep.description}
          </p>
        </div>

        {/* Personalized Student Context */}
        <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-400">
          <div className="flex items-center gap-2">
            <StudentAvatar
              user={user}
              size={20}
              className="border border-blue-400/40"
            />
            <span>
              <strong className="text-slate-200">{studentName}</strong> • {studentGrade}
            </span>
          </div>
          <span className="text-amber-400 font-semibold">{tierName || 'Level 1'}</span>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-1">
          <button
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 border border-transparent disabled:opacity-30 disabled:pointer-events-none transition-all"
          >
            <ChevronLeft size={14} />
            <span>Prev</span>
          </button>

          <div className="flex items-center gap-1">
            {activeSteps.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentStepIndex
                    ? 'w-5 bg-cyan-400'
                    : 'w-1.5 bg-slate-700'
                }`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-md shadow-blue-500/25 transition-all hover:scale-105 active:scale-95"
          >
            <span>
              {currentStepIndex === activeSteps.length - 1 ? 'Finish Tour' : 'Next'}
            </span>
            {currentStepIndex === activeSteps.length - 1 ? (
              <CheckCircle2 size={14} />
            ) : (
              <ChevronRight size={14} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
