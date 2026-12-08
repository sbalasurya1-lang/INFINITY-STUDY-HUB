import React, { useState } from 'react';
import {
  Sparkles,
  DollarSign,
  BookOpen,
  MessageSquare,
  Zap,
  Mic,
  Users,
  FileText,
  Smile,
  Brain,
  Youtube,
  Code2,
  HelpCircle,
  Gamepad2,
  GraduationCap,
  Calendar,
  Heart,
  Newspaper,
  CalendarDays,
  Target,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Award,
  FlaskConical,
  PhoneCall,
  UserCheck,
  Compass,
  FileSpreadsheet
} from 'lucide-react';
import { TabType } from '../types';

interface WhyThisAppViewProps {
  onNavigateToTab?: (tab: TabType) => void;
}

export const WhyThisAppView: React.FC<WhyThisAppViewProps> = ({ onNavigateToTab }) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'ai' | 'study' | 'labs' | 'wellness'>('all');

  const coreModules: Array<{
    id: TabType;
    title: string;
    tag: string;
    icon: string;
    category: 'ai' | 'study' | 'labs' | 'wellness';
    description: string;
  }> = [
    {
      id: 'chat',
      title: '1. Infinity AI Chat & Vision',
      tag: 'CORE AI',
      icon: '💬',
      category: 'ai',
      description: 'Step-by-step textbook doubt solver with image, diagram, and PDF recognition. Grounded in Class 1 to 12 CBSE & NCERT syllabus.'
    },
    {
      id: 'ai_warehouse',
      title: '2. AI Warehouse (PRO Suite)',
      tag: 'PRO GENERATOR',
      icon: '🏪',
      category: 'ai',
      description: '12 academic generators: Formula Sheets, Board Exam Predictors, Chemistry 3D visualizers, Mind Maps, and Mock Tests.'
    },
    {
      id: 'gemini_live',
      title: '3. Infinity Live Voice & Tutor',
      tag: 'REAL-TIME VOICE',
      icon: '🎙️',
      category: 'ai',
      description: 'Spoken real-time AI tutor for conversational concept discussion, viva exam prep, and English language fluency.'
    },
    {
      id: 'my_chem_lab',
      title: '4. MyChemLab AI Virtual Suite',
      tag: 'VIRTUAL LAB',
      icon: '🧪',
      category: 'labs',
      description: 'Interactive virtual chemistry laboratory: simulate reactions, balance complex equations, test indicators, and learn apparatus safely.'
    },
    {
      id: 'table',
      title: '5. The Study Table & Pomodoro Hub',
      tag: 'FOCUS & TIMER',
      icon: '🪑',
      category: 'study',
      description: 'Precision Pomodoro intervals, deep work timers, progress gamification, XP telemetry, and interactive study desk tools.'
    },
    {
      id: 'notes',
      title: '6. Saved Notes & Email Sync',
      tag: 'CLOUD NOTEBOOK',
      icon: '📁',
      category: 'study',
      description: 'Save AI explanations with one click, organize by subject/grade, export directly to registered Gmail IDs, and download PYQs.'
    },
    {
      id: 'friend_chat',
      title: '7. Fun AI Friend',
      tag: 'STRESS RELIEF',
      icon: '🤗',
      category: 'wellness',
      description: 'Warm, positive AI companion built to reduce study stress, share riddles, celebrate milestones, and provide refreshing study-break chats.'
    },
    {
      id: 'brain_hub',
      title: '8. Brain Hub',
      tag: 'LOGIC & PUZZLES',
      icon: '🧠',
      category: 'study',
      description: 'Cognitive gym featuring Mind Benders logic puzzles, Memory Palace mnemonic tools, and CBSE Crosswords for Science and Math.'
    },
    {
      id: 'youtube_analyzer',
      title: '9. YouTube Analyzer & PDF AI',
      tag: 'VIDEO AI',
      icon: '📺',
      category: 'ai',
      description: 'Paste any educational YouTube URL to get instant video timestamps, chapter summaries, flashcards, and AI practice quizzes.'
    },
    {
      id: 'computational_thinking',
      title: '10. CBSE CT & AI (NEP 2020)',
      tag: 'PYTHON COMPILER',
      icon: '🧩',
      category: 'ai',
      description: 'Aligned with CBSE NEP 2020 guidelines for Class 6–12. Interactive Python sandbox, live code compiler, and AI ethics case studies.'
    },
    {
      id: 'homework_helper',
      title: '11. Homework Helper',
      tag: 'SOCRATIC HINTS',
      icon: '📚',
      category: 'ai',
      description: 'Guides students through challenging homework questions step-by-step using Socratic questioning without giving away answers immediately.'
    },
    {
      id: 'entertainment',
      title: '12. Entertainment Corner',
      tag: 'ARCADE BREAK',
      icon: '🎮',
      category: 'wellness',
      description: 'Healthy study-break arcade games: Retro Snake, Card Memory Match, Math Sprint, Word Scrambler, and Sports Trivia.'
    },
    {
      id: 'teachers',
      title: '13. Teachers Corner',
      tag: 'EDUCATORS',
      icon: '👨‍🏫',
      category: 'study',
      description: 'Automated lesson plan generator, customizable printable PDF exam papers with answer keys, and grading rubrics for teachers.'
    },
    {
      id: 'planner',
      title: '14. Study Planner AI',
      tag: 'TIMETABLES',
      icon: '📅',
      category: 'study',
      description: 'Customized timetable scheduler, exam countdown tracker, revision cycles, and printable study calendars.'
    },
    {
      id: 'health_diet',
      title: '15. Health & Diet Welfare',
      tag: 'WELLNESS',
      icon: '💚',
      category: 'wellness',
      description: 'Holistic wellness assistant: Brain-boosting exam meal plans, eye & posture exercise routines, and hydration reminders.'
    },
    {
      id: 'student_news',
      title: '16. Daily News & CBSE Sync',
      tag: 'CURRENT AFFAIRS',
      icon: '📰',
      category: 'study',
      description: 'Curated daily student-safe current affairs, science breakthroughs, and official CBSE notifications fetched live.'
    },
    {
      id: 'day_importance',
      title: '17. Day Importance & Calendar',
      tag: 'HISTORY & CULTURE',
      icon: '🗓️',
      category: 'study',
      description: 'Historical, cultural, and scientific importance of every single day of the year, with archives and trivia deep-dives.'
    },
    {
      id: 'parent_portal',
      title: '18. Parent Connect & Live Sync',
      tag: 'PARENTAL PORTAL',
      icon: '📱',
      category: 'study',
      description: 'Real-time parent monitoring hub with QR code sync, daily academic progress tracking, weekly study trends, and automated WhatsApp/Email reports.'
    }
  ];

  const filteredModules = activeCategory === 'all'
    ? coreModules
    : coreModules.filter(m => m.category === activeCategory);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 pb-16 px-3 sm:px-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-950 via-slate-900 to-indigo-950 border border-purple-500/30 p-6 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-purple-500/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-80 h-80 rounded-full bg-pink-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-900/60 border border-purple-500/40 text-purple-200 text-xs font-bold uppercase tracking-wider">
            <Sparkles size={13} className="text-amber-400" />
            <span>Platform Overview & 2026 Core Architecture</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
            Why Infinity study . hub ♾️?
          </h1>

          <p className="text-sm sm:text-base text-purple-200/90 leading-relaxed font-sans">
            A comprehensive, all-in-one educational platform engineered to dismantle the barriers of expensive paywalled study apps and deliver <strong className="text-amber-300 font-bold">100% Free</strong>, world-class AI tutoring, virtual science labs, and academic telemetry for students from Class 1 through Class 12.
          </p>
        </div>
      </div>

      {/* Philosophy Callout */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-900/70 via-indigo-900/60 to-purple-950/80 border border-purple-500/40 shadow-xl space-y-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <DollarSign size={24} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white">
              Built Out of Frustration with Paid Subscriptions
            </h2>
            <p className="text-xs text-purple-200 font-medium">Free AI education as a fundamental right</p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed">
          Most mainstream educational apps lock solutions behind paywalls, limit daily questions to 3 or 5, or charge steep monthly subscriptions. Infinity study . hub was created by student developer Balasurya S to ensure that every learner—regardless of location or economic background—has unlimited, unrestricted access to high-precision AI guidance.
        </p>
      </div>

      {/* New Additions & Components in Platform */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0f1733] to-[#0a1025] border border-cyan-500/40 shadow-xl space-y-5">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            <Sparkles size={24} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white">
              Latest Additions & Upgraded Platform Capabilities
            </h2>
            <p className="text-xs text-cyan-200 font-medium">What makes Infinity study . hub cutting-edge in 2026</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-purple-950/60 border border-purple-700/40 space-y-2">
            <div className="flex items-center space-x-2 text-cyan-300 font-bold text-sm">
              <FlaskConical size={18} />
              <span>MyChemLab & OmniLab 3D</span>
            </div>
            <p className="text-xs text-purple-200 leading-relaxed">
              Fully interactive real-time chemical reaction simulator and 3D celestial/physics sandbox with safety logs and observation notes.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-950/60 border border-purple-700/40 space-y-2">
            <div className="flex items-center space-x-2 text-amber-300 font-bold text-sm">
              <Award size={18} />
              <span>Scholar XP & Real Telemetry</span>
            </div>
            <p className="text-xs text-purple-200 leading-relaxed">
              Earn XP across 5 tiers (Bronze to Diamond), track real study minutes per subject, maintain streaks, and unlock achievement trophies.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-950/60 border border-purple-700/40 space-y-2">
            <div className="flex items-center space-x-2 text-pink-300 font-bold text-sm">
              <PhoneCall size={18} />
              <span>Parent Connect & QR Sync</span>
            </div>
            <p className="text-xs text-purple-200 leading-relaxed">
              Live mobile QR sync for parents to view real-time subject progress, quiz accuracies, and study duration without interruptions.
            </p>
          </div>
        </div>
      </div>

      {/* Comparison Matrix */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-purple-500/30 shadow-xl space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center space-x-2">
          <Award size={20} className="text-purple-400" />
          <span>How Infinity Study . Hub Compares to Traditional Apps</span>
        </h2>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-rose-950/30 border border-rose-500/30 space-y-3">
            <h3 className="text-sm font-extrabold text-rose-300 uppercase tracking-wide flex items-center gap-1.5">
              <XCircle size={16} /> Typical Commercial Study Apps
            </h3>
            <ul className="text-xs sm:text-sm text-rose-200/80 space-y-2">
              <li className="flex items-start gap-2">❌ Paywalls after 3-5 questions per day</li>
              <li className="flex items-start gap-2">❌ Aggressive pop-up ads and subscription banners</li>
              <li className="flex items-start gap-2">❌ Fragmented tools (must use 5 different apps)</li>
              <li className="flex items-start gap-2">❌ No direct NCERT/CBSE syllabus grounding</li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 space-y-3">
            <h3 className="text-sm font-extrabold text-emerald-300 uppercase tracking-wide flex items-center gap-1.5">
              <CheckCircle2 size={16} /> Infinity study . hub ♾️
            </h3>
            <ul className="text-xs sm:text-sm text-emerald-200/90 space-y-2">
              <li className="flex items-start gap-2">✅ 100% Free Forever with unlimited queries</li>
              <li className="flex items-start gap-2">✅ Zero advertisements, trackers, or paywalls</li>
              <li className="flex items-start gap-2">✅ All 18 specialized modules integrated in one seamless dashboard</li>
              <li className="flex items-start gap-2">✅ Strict CBSE Class 1–12 NCERT syllabus compliance</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Feature Catalog */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-900/40 pb-3">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center space-x-2">
              <BookOpen size={20} className="text-purple-400" />
              <span>Complete Website Feature Catalog</span>
            </h2>
            <p className="text-xs text-purple-300/80">Click any card to jump directly to that module</p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center space-x-2 overflow-x-auto custom-scrollbar">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 ${
                activeCategory === 'all'
                  ? 'bg-purple-600 text-white'
                  : 'text-purple-300 hover:text-white bg-purple-950/60'
              }`}
            >
              All Modules ({coreModules.length})
            </button>
            <button
              onClick={() => setActiveCategory('ai')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 ${
                activeCategory === 'ai'
                  ? 'bg-purple-600 text-white'
                  : 'text-purple-300 hover:text-white bg-purple-950/60'
              }`}
            >
              AI Tutors
            </button>
            <button
              onClick={() => setActiveCategory('labs')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 ${
                activeCategory === 'labs'
                  ? 'bg-purple-600 text-white'
                  : 'text-purple-300 hover:text-white bg-purple-950/60'
              }`}
            >
              Virtual Labs 🧪
            </button>
            <button
              onClick={() => setActiveCategory('study')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 ${
                activeCategory === 'study'
                  ? 'bg-purple-600 text-white'
                  : 'text-purple-300 hover:text-white bg-purple-950/60'
              }`}
            >
              Study Tools
            </button>
            <button
              onClick={() => setActiveCategory('wellness')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 ${
                activeCategory === 'wellness'
                  ? 'bg-purple-600 text-white'
                  : 'text-purple-300 hover:text-white bg-purple-950/60'
              }`}
            >
              Wellness & Games
            </button>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredModules.map((mod) => (
            <div
              key={mod.id}
              onClick={() => onNavigateToTab && onNavigateToTab(mod.id)}
              className="p-5 rounded-2xl bg-slate-900/90 border border-purple-500/25 hover:border-purple-400/60 transition cursor-pointer flex flex-col justify-between space-y-3 group shadow-lg hover:shadow-purple-900/20 hover:-translate-y-0.5"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{mod.icon}</span>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-300 bg-purple-950 px-2 py-0.5 rounded-md border border-purple-700/40">
                    {mod.tag}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-white group-hover:text-purple-300 transition">
                  {mod.title}
                </h4>

                <p className="text-xs text-purple-200/80 leading-relaxed font-sans">
                  {mod.description}
                </p>
              </div>

              <div className="pt-2 border-t border-purple-900/30 flex items-center justify-between text-xs text-purple-400 font-semibold group-hover:text-purple-300">
                <span>Open Tool</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
