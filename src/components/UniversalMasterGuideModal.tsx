import React, { useEffect } from 'react';
import { useScrollLock } from '../hooks/useScrollLock';
import {
  X,
  Sparkles,
  Zap,
  Award,
  BookOpen,
  Lightbulb,
  Trophy,
  CheckCircle2,
  ArrowRight,
  Flame,
  ShieldCheck,
  Target,
  MessageSquare,
  Compass,
  FileText,
  FlaskConical,
  Boxes,
  HelpCircle,
  Headphones,
  Radio,
  Image as ImageIcon,
  BookCheck,
  Bot,
  BrainCircuit,
  GraduationCap,
  Calendar,
  Layers,
} from 'lucide-react';

export interface MasterGuideSection {
  id: string;
  badge: string;
  title: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  accentColor: string; // Tailwind gradient or color class
  whatIsThis: string;
  stepByStep: { stepNumber: number; title: string; text: string }[];
  proTips: string[];
  gamification: {
    rule: string;
    xpAmount: number; // 0 for passive, 2 for active
    details: string;
  };
}

export const MASTER_GUIDE_DICTIONARY: Record<string, MasterGuideSection> = {
  goals_guide: {
    id: 'goals_guide',
    badge: 'STUDY PRODUCTIVITY',
    title: 'Daily Goals & Task Execution Guide 🎯',
    icon: Target,
    accentColor: 'from-amber-500 via-orange-500 to-red-500',
    whatIsThis:
      'The Daily Goals engine transforms overwhelming CBSE syllabi into micro-learning milestones. By structuring your day into actionable, time-blocked study targets, you build consistent study habits, eliminate procrastination, and maintain high cognitive retention.',
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Review Daily Objectives',
        text: 'Every morning, inspect your personalized goal board tailored to your grade and current exam priorities.',
      },
      {
        stepNumber: 2,
        title: 'Add Custom Study Tasks',
        text: 'Type specific chapter goals, NCERT exercise targets, or revision blocks into the task creator.',
      },
      {
        stepNumber: 3,
        title: 'Check Off As You Learn',
        text: 'When a study session is genuinely completed, click the task checkbox to log your verified academic progress.',
      },
    ],
    proTips: [
      'Complete your high-priority goals before 6 PM to maximize your daily study streak.',
      'Combine a Daily Goal with a 15-minute diagnostic quiz to verify conceptual mastery immediately.',
    ],
    gamification: {
      rule: 'Active Milestone Completion',
      xpAmount: 3,
      details: '🏆 Earn +3 XP for every verified daily goal completed and logged into your persistent study record.',
    },
  },

  chat_guide: {
    id: 'chat_guide',
    badge: 'AI MENTORSHIP',
    title: 'Main AI Tutor & Chat Dashboard Guide 💬',
    icon: MessageSquare,
    accentColor: 'from-cyan-500 via-blue-600 to-indigo-600',
    whatIsThis:
      'The Main AI Chat is your 24/7 personalized CBSE master tutor. Powered by advanced Socratic pedagogy, it explains complex formulas, breaks down history timelines, provides step-by-step math derivations, and evaluates your handwritten or typed doubts without just giving away answers.',
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Choose Grade & Subject Context',
        text: 'Ensure your active grade and subject are selected so the AI aligns its vocabulary and depth strictly to CBSE/NCERT blueprints.',
      },
      {
        stepNumber: 2,
        title: 'Ask Conceptual or Problem Doubts',
        text: 'Type questions, use voice dictation, or upload textbook diagrams to receive structured explanations with KaTeX formulas and visual diagrams.',
      },
      {
        stepNumber: 3,
        title: 'Save to Vault & Export Notes',
        text: 'Click the Bookmark icon on any insightful answer to save it directly into your permanent personal study notebook.',
      },
    ],
    proTips: [
      'Use prompts like "Explain using an everyday Indian real-life analogy" for tricky physics or chemistry concepts.',
      'Ask the AI to test you: "Ask me 3 tough board exam questions on this topic one by one."',
    ],
    gamification: {
      rule: 'Socratic Interactive Dialogue',
      xpAmount: 1,
      details: '🏆 Earn +1 XP for every meaningful academic doubt explored (up to 5 per day).',
    },
  },

  vault_guide: {
    id: 'vault_guide',
    badge: 'ACADEMIC REPOSITORY',
    title: 'Academic Vault & Formula Compendium Guide 📐',
    icon: FileText,
    accentColor: 'from-purple-500 via-pink-500 to-rose-500',
    whatIsThis:
      'The Academic Vault is a search-driven, on-demand textbook compendium containing dense 10-page master documents for Mathematics, Social Science, Science, and CBSE Past Year Questions (PYQs). Each page is typeset with comprehensive formulas, derivations, chronological event tables, and historical trivia.',
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Search Any Subject or Topic',
        text: 'Enter any chapter name, mathematical theorem, or historical era to instantly compile a rich 10-page master document.',
      },
      {
        stepNumber: 2,
        title: 'Navigate Through 10 Dense Pages',
        text: 'Use the glowing Next/Previous page buttons or jump pills to study step-by-step formulas, derivations, and chronology tables.',
      },
      {
        stepNumber: 3,
        title: 'Explore the "Did You Know?" Widgets',
        text: 'Read the unique, scientifically verified trivia at the base of every single page to deepen your conceptual understanding.',
      },
    ],
    proTips: [
      'Use the Maths Formula Vault for rapid 15-minute formula revisions before walking into exam halls.',
      'Check the SST Important Years & Dates vault to memorize key freedom movement timelines chronologically.',
    ],
    gamification: {
      rule: 'Vault Study & Reading',
      xpAmount: 0,
      details: 'Browsing and viewing Vault documents is an essential reference tool and awards 0 XP under the passive study economy.',
    },
  },

  simulator_lab: {
    id: 'simulator_lab',
    badge: 'VIRTUAL LABS',
    title: 'Real-World Simulator LAB Guide 🔬',
    icon: Compass,
    accentColor: 'from-cyan-400 via-teal-500 to-emerald-500',
    whatIsThis:
      'The Real-World Simulator LAB is an interactive sandbox where you can test the fundamental laws of physics and engineering. From launching multi-stage rockets and dropping planetary weights to bending laser beams through glass prisms and oscillating mass-spring systems, you control the variables in real time.',
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Search Any Science Phenomenon',
        text: 'Search keywords like "Rocket", "Gravity", "Optics", "Pendulum", "Spring", "Friction", or "Orbit" to load a dedicated SVG simulation.',
      },
      {
        stepNumber: 2,
        title: 'Adjust Physical Variables',
        text: 'Tweak live sliders for launch angles, spring constants (k), bob masses, planetary gravity (g), and friction coefficients (μ).',
      },
      {
        stepNumber: 3,
        title: 'Execute & Analyze Vectors',
        text: 'Trigger the experiment to watch live force vectors, energy conservation meters (KE/PE), and real-time mathematical readouts.',
      },
    ],
    proTips: [
      'Compare gravity on Earth (9.8 m/s²) vs Moon (1.62 m/s²) to visually witness how mass remains invariant while weight changes.',
      'In the Optics sandbox, notice how total internal reflection occurs only when the incident angle exceeds the critical angle.',
    ],
    gamification: {
      rule: 'Active Hands-On Experimentation',
      xpAmount: 3,
      details: '🏆 Earn +3 XP for every unique physics simulation experiment executed and analyzed in the lab.',
    },
  },

  mychemlab: {
    id: 'mychemlab',
    badge: 'CHEMISTRY SUITE',
    title: 'MyChemLab Suite & Virtual Beaker Guide 🧪',
    icon: FlaskConical,
    accentColor: 'from-emerald-400 via-teal-500 to-cyan-500',
    whatIsThis:
      'MyChemLab is an interactive virtual chemistry laboratory. Mix reagents in a dynamic digital beaker, predict precipitates and gas evolutions, balance complex redox and organic equations, and rotate 3D VSEPR molecular geometry models.',
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Select Reagents & Test Tubes',
        text: 'Choose acids, bases, salts, and indicators (Phenolphthalein, Litmus, Methyl Orange) from the organized chemical shelves.',
      },
      {
        stepNumber: 2,
        title: 'Trigger Chemical Reactions',
        text: 'Pour solutions together to observe exothermic heat changes, color shifts, effervescence, and precipitation.',
      },
      {
        stepNumber: 3,
        title: 'Balance & Verify Equations',
        text: 'Inspect the stoichiometric breakdown and step-by-step oxidation numbers to master board exam chemical balancing.',
      },
    ],
    proTips: [
      'Check the 3D VSEPR model viewer to understand why methane is tetrahedral (109.5°) while water is bent (104.5°).',
      'Test neutralization reactions by titrating strong acids with weak bases to observe the exact equivalence pH point.',
    ],
    gamification: {
      rule: 'Interactive Reaction Synthesis',
      xpAmount: 5,
      details: '🏆 Earn +5 XP for every successful virtual chemical reaction or 3D molecule synthesis completed.',
    },
  },

  omnilab: {
    id: 'omnilab',
    badge: '3D SPATIAL LAB',
    title: 'OmniLab 3D Multi-Disciplinary Sandbox Guide 🌐',
    icon: Boxes,
    accentColor: 'from-indigo-500 via-purple-600 to-pink-500',
    whatIsThis:
      'OmniLab 3D brings abstract 3D spatial geometry, planetary astronomy, and biomechanical systems to life. Rotate, zoom, and dissect 3D prisms, spheres, pyramids, and anatomical systems with interactive cross-sections.',
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Select 3D Geometry or Spatial Model',
        text: 'Pick between Platonic solids, conic sections, coordinate planes, or anatomical biology models.',
      },
      {
        stepNumber: 2,
        title: 'Manipulate Dimensions & Cuts',
        text: 'Drag radius, height, and slant sliders to observe how surface area and volume dynamically scale.',
      },
      {
        stepNumber: 3,
        title: 'Analyze Interactive Formula Breakdowns',
        text: 'View live 3D net unfoldings that visually prove why a cone volume is exactly one-third of a cylinder of identical radius and height.',
      },
    ],
    proTips: [
      'Rotate 3D conic sections to visually grasp how slicing a cone with planes creates circles, ellipses, parabolas, and hyperbolas.',
      'Use the wireframe mode to inspect internal vertex connections and diagonal calculations.',
    ],
    gamification: {
      rule: 'Spatial Sandbox Mastery',
      xpAmount: 5,
      details: '🏆 Earn +5 XP for every unique 3D shape or multi-disciplinary module explored and completed.',
    },
  },

  quiz_guide: {
    id: 'quiz_guide',
    badge: 'DIAGNOSTIC TESTING',
    title: 'Interactive Topic Quiz & Diagnostic Drills Guide 📝',
    icon: Award,
    accentColor: 'from-amber-400 via-orange-500 to-red-500',
    whatIsThis:
      'The Interactive Quiz engine generates syllabus-precise CBSE multiple-choice questions (MCQs), assertion-reasoning items, and case-study problems with instant explanations for both correct and eliminated options.',
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Configure Your Drill',
        text: 'Select your subject, target topic, and question count (5 Quick Drill, 10 Standard Test, or 15 Mastery Marathon).',
      },
      {
        stepNumber: 2,
        title: 'Solve with Elimination Strategy',
        text: 'Read the question carefully, evaluate each distractor, and submit your verified choice before the timer expires.',
      },
      {
        stepNumber: 3,
        title: 'Review Scorecard & Explanations',
        text: 'Examine detailed pedagogical justifications for any missed questions to lock in the correct concept.',
      },
    ],
    proTips: [
      'Assertion-Reasoning tips: First verify if Statement (A) is true, then check if (R) is true, then ask: "Does (R) explain WHY (A) happened?"',
      'Aim for 80%+ accuracy before marking a chapter as "Exam Ready" in your study plan.',
    ],
    gamification: {
      rule: 'Active Assessment Completion',
      xpAmount: 10,
      details: '🏆 Earn +10 XP upon completing your diagnostic quiz and reviewing your detailed scorecard.',
    },
  },

  flashcards_guide: {
    id: 'flashcards_guide',
    badge: 'SPACED REPETITION',
    title: 'Revision Flashcards & Spaced Recall Guide ⚡',
    icon: Zap,
    accentColor: 'from-yellow-400 via-amber-500 to-orange-500',
    whatIsThis:
      'Flashcards utilize the scientifically proven Leitner Spaced Repetition method to transfer key definitions, scientific names, formulas, and historical dates into your long-term memory with minimal cognitive fatigue.',
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Flip the Digital Card',
        text: 'Read the prompt on the front, mentally retrieve the answer, then click or tap the card to flip and verify.',
      },
      {
        stepNumber: 2,
        title: 'Rate Your Confidence',
        text: 'Mark cards as "Mastered" or "Needs Review" to train the algorithm on which concepts require repetition.',
      },
      {
        stepNumber: 3,
        title: 'Complete the Deck',
        text: 'Cycle through all cards in the chapter until your mastery meter reaches 100%.',
      },
    ],
    proTips: [
      'Never flip immediately! Force your brain into active retrieval for at least 3 seconds before checking the back.',
      'Review your flashcard deck right before sleep for enhanced subconscious consolidation.',
    ],
    gamification: {
      rule: 'Passive Revision & Memory Drills',
      xpAmount: 0,
      details: 'Flipping and reviewing flashcards is a memory reinforcement utility and awards 0 XP to prevent automated click farming.',
    },
  },

  audio_guide: {
    id: 'audio_guide',
    badge: 'AUDIO LEARNING',
    title: 'Audio Explanations & Socratic Voice Guide 🎧',
    icon: Headphones,
    accentColor: 'from-pink-500 via-purple-500 to-indigo-500',
    whatIsThis:
      'Audio Explanations convert dense chapter notes into crystal-clear spoken lessons. Listen to soothing, high-clarity voice narrations that explain concepts step-by-step while you rest your eyes or commute.',
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Select Chapter & Audio Mode',
        text: 'Pick your subject and select between standard narration, rapid summary, or conversational breakdown.',
      },
      {
        stepNumber: 2,
        title: 'Play & Follow Along',
        text: 'Use the playback controls (Play, Pause, 1.25x/1.5x Speed, Rewind 10s) to listen comfortably.',
      },
      {
        stepNumber: 3,
        title: 'Read the Synchronized Script',
        text: 'Follow the highlighted transcript on screen to simultaneously engage auditory and visual memory pathways.',
      },
    ],
    proTips: [
      'Listening at 1.25x speed helps you complete a full chapter revision in under 10 minutes.',
      'Use headphones with noise cancellation for maximum focus during audio revisions.',
    ],
    gamification: {
      rule: 'Passive Listening & Rest Mode',
      xpAmount: 0,
      details: 'Listening to audio explanations awards 0 XP under the strict 0 Passive / +2 Active gamification policy.',
    },
  },

  podcast_guide: {
    id: 'podcast_guide',
    badge: 'DUAL-HOST AUDIO',
    title: 'AI Podcast & Socratic Dialogue Guide 🎙️',
    icon: Radio,
    accentColor: 'from-violet-500 via-purple-500 to-pink-500',
    whatIsThis:
      'The AI Podcast turns dry academic topics into engaging, dual-host conversational talk shows. Two AI co-hosts debate counter-arguments, unpack common student misconceptions, and make historical and scientific topics entertaining.',
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Pick a Topic & Episode Style',
        text: 'Select any chapter from History, Economics, Physics, or Biology to generate a fresh podcast episode.',
      },
      {
        stepNumber: 2,
        title: 'Tune In to Socratic Debate',
        text: 'Hear the hosts banter, pose provocative questions, and solve tricky conceptual dilemmas.',
      },
      {
        stepNumber: 3,
        title: 'Download or Read Transcript',
        text: 'Review the episode show notes and timestamped key takeaways to lock in your learnings.',
      },
    ],
    proTips: [
      'Ideal for Social Science and Biology chapters where multiple viewpoints and real-world implications matter.',
      'Listen while exercising, walking, or during downtime between intense study sessions.',
    ],
    gamification: {
      rule: 'Passive Audio Entertainment',
      xpAmount: 0,
      details: 'Passive listening to podcast episodes awards 0 XP to ensure high-rank badges reflect active student problem-solving.',
    },
  },

  infographics_guide: {
    id: 'infographics_guide',
    badge: 'VISUAL LEARNING',
    title: 'Cartoon Infographics & Visual Flowcharts Guide 🎨',
    icon: ImageIcon,
    accentColor: 'from-cyan-500 via-blue-500 to-purple-600',
    whatIsThis:
      'Cartoon Infographics distill complex multi-stage biological processes, chemical reaction pathways, and historical revolutions into vibrant, color-coded visual illustrations with memorable mnemonic characters.',
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Select Visual Diagram',
        text: 'Browse the visual library for digestive systems, electric motor circuits, French revolution stages, and more.',
      },
      {
        stepNumber: 2,
        title: 'Zoom & Inspect Details',
        text: 'Click to expand diagrams into high-resolution view to study annotations, labels, and color-coded pathways.',
      },
      {
        stepNumber: 3,
        title: 'Save or Print Visual Summary',
        text: 'Download the infographic to paste into your physical revision binder or use as desktop wallpaper.',
      },
    ],
    proTips: [
      'Visual diagrams are especially useful for remembering human organ functions and complex industrial processes.',
      'Try sketching the infographic from memory on scrap paper to test active visual recall.',
    ],
    gamification: {
      rule: 'Visual Infographic Review',
      xpAmount: 0,
      details: 'Browsing infographics awards 0 XP under the anti-spam economy.',
    },
  },

  summary_guide: {
    id: 'summary_guide',
    badge: 'RAPID REVISION',
    title: 'Chapter Summaries & Bullet Compendiums Guide 📑',
    icon: BookCheck,
    accentColor: 'from-blue-500 via-indigo-500 to-purple-600',
    whatIsThis:
      'Chapter Summaries provide high-density, bullet-point syntheses of entire NCERT chapters. Every summary is curated to highlight mandatory definitions, board exam keywords, key formulas, and high-frequency question patterns.',
    stepByStep: [
      {
        stepNumber: 1,
        title: 'Select Subject & Chapter',
        text: 'Pick any chapter to immediately reveal the structured bullet-point breakdown.',
      },
      {
        stepNumber: 2,
        title: 'Scan Board Exam Keywords',
        text: 'Focus on bolded terminology and essential examiner rules for writing answers.',
      },
      {
        stepNumber: 3,
        title: 'Download Chapter PDF',
        text: 'Export a cleanly formatted, printable PDF summary to take offline anywhere.',
      },
    ],
    proTips: [
      'Pay special attention to the "Common Student Errors" box to avoid losing silly marks in exams.',
      'Review the chapter summary immediately after reading the full textbook chapter to cement structure.',
    ],
    gamification: {
      rule: 'Passive Summary Reading',
      xpAmount: 0,
      details: 'Reading and downloading summaries awards 0 XP to preserve leaderboard integrity.',
    },
  },
};

export interface UniversalMasterGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  sectionId?: string;
  customData?: Partial<MasterGuideSection>;
}

export const UniversalMasterGuideModal: React.FC<UniversalMasterGuideModalProps> = ({
  isOpen,
  onClose,
  sectionId = 'chat_guide',
  customData,
}) => {
  // Resolve section data from dictionary or custom props
  const baseSection = MASTER_GUIDE_DICTIONARY[sectionId] || MASTER_GUIDE_DICTIONARY.chat_guide;
  const section: MasterGuideSection = {
    ...baseSection,
    ...customData,
    gamification: {
      ...baseSection.gamification,
      ...(customData?.gamification || {}),
    },
  };

  const Icon = section.icon || Sparkles;

  // Escape key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll cleanly using hook
  useScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-2xl animate-in fade-in duration-200 pointer-events-auto select-none"
      onClick={onClose}
    >
      {/* Outer Animated Gradient Border Container */}
      <div
        className="relative z-[10000] w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl p-[2px] bg-gradient-to-r from-purple-500 via-cyan-400 to-pink-500 shadow-[0_0_50px_rgba(0,245,255,0.35)] text-white overflow-hidden animate-in zoom-in-95 pointer-events-auto select-text"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Inner Solid Glassmorphic Card */}
        <div className="w-full h-full bg-[#040815]/95 backdrop-blur-3xl rounded-[22px] flex flex-col overflow-hidden">
          {/* Ambient Background Glows */}
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-purple-600/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-cyan-600/30 rounded-full blur-3xl pointer-events-none" />

          {/* Modal Header */}
          <div className="flex items-start justify-between gap-3 p-5 sm:p-6 pb-4 border-b border-purple-900/60 bg-[#080e22]/90 relative z-20 shrink-0">
            <div className="flex items-center gap-3.5">
              <div className={`w-13 h-13 rounded-2xl bg-gradient-to-tr ${section.accentColor} p-0.5 shadow-xl shrink-0`}>
                <div className="w-full h-full bg-[#080e22] rounded-[14px] flex items-center justify-center text-cyan-300">
                  <Icon size={26} />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 bg-cyan-950/80 px-2.5 py-0.5 rounded-full border border-cyan-700/60 flex items-center gap-1">
                    <Sparkles size={10} className="text-cyan-400" />
                    {section.badge}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                      section.gamification.xpAmount > 0
                        ? 'text-amber-300 bg-amber-950/80 border-amber-600/50'
                        : 'text-purple-300 bg-purple-950/60 border-purple-800/40'
                    }`}
                  >
                    <Trophy size={11} className={section.gamification.xpAmount > 0 ? 'text-amber-400' : 'text-purple-400'} />
                    <span>{section.gamification.xpAmount > 0 ? `+${section.gamification.xpAmount} XP Active Reward` : '0 Passive XP (Anti-Spam)'}</span>
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  {section.title}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="relative z-30 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-gray-200 hover:text-white transition-all cursor-pointer border border-white/20 active:scale-95 shrink-0 pointer-events-auto shadow-md"
              title="Close Guide"
              aria-label="Close Guide"
            >
              <X size={20} className="pointer-events-none" />
            </button>
          </div>

          {/* Scrollable Rich Content Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-5 relative z-10 custom-scrollbar text-purple-100 flex-1">
            {/* SECTION 1: 🎯 What is this? */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-cyan-300">
                <span className="text-sm">🎯</span>
                <span>What is this & Why it Matters</span>
              </div>
              <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/70 via-indigo-950/50 to-[#080e23] border border-purple-800/60 shadow-inner">
                <p className="text-xs sm:text-sm text-purple-100 leading-relaxed font-medium">
                  {section.whatIsThis}
                </p>
              </div>
            </div>

            {/* SECTION 2: 🛠️ Step-by-Step Usage */}
            {section.stepByStep && section.stepByStep.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-cyan-300">
                  <span className="text-sm">🛠️</span>
                  <span>Step-by-Step Usage Guide</span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {section.stepByStep.map((s, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-[#080d20]/90 border border-purple-900/60 hover:border-cyan-500/50 transition-all flex items-start gap-3 group"
                    >
                      <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-slate-950 font-black text-xs flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(0,245,255,0.4)] mt-0.5">
                        {s.stepNumber || idx + 1}
                      </div>
                      <div className="space-y-0.5 text-xs sm:text-sm">
                        <h4 className="font-bold text-cyan-200 group-hover:text-cyan-100 transition-colors">
                          {s.title}
                        </h4>
                        <p className="text-purple-200/90 leading-relaxed text-xs sm:text-sm">
                          {s.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 3: 💡 Pro-Tips & Secrets */}
            {section.proTips && section.proTips.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300">
                  <span className="text-sm">💡</span>
                  <span>Pro-Tips & Hidden Features</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#060a19] border border-amber-500/30 space-y-2.5">
                  <ul className="space-y-2">
                    {section.proTips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                        <div className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0 mt-0.5 border border-amber-500/40">
                          <CheckCircle2 size={11} />
                        </div>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* SECTION 4: 🏆 Gamification Rules */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-pink-300">
                <span className="text-sm">🏆</span>
                <span>Gamification Rules (0 Passive / 2 Active XP)</span>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-cyan-500/15 border border-amber-400/40 flex items-center gap-3.5 shadow-lg">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 font-black text-sm flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(245,158,11,0.5)]">
                  <Zap size={20} className="fill-slate-950" />
                </div>
                <div className="text-xs sm:text-sm space-y-0.5">
                  <span className="font-black text-amber-300 block uppercase tracking-wider text-[11px]">
                    {section.gamification.rule}
                  </span>
                  <p className="text-white font-semibold leading-relaxed">
                    {section.gamification.details}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="p-4 sm:p-5 border-t border-purple-900/60 bg-[#080e22]/95 flex items-center justify-between gap-3 relative z-10 shrink-0">
            <span className="text-[11px] text-purple-300/70 hidden sm:inline font-mono">
              Infinity Study . Hub • Universal Master Guide System
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-slate-950 font-black text-xs sm:text-sm tracking-wide shadow-lg shadow-cyan-500/25 transition active:scale-95 cursor-pointer ml-auto flex items-center justify-center gap-2 relative z-30 pointer-events-auto"
            >
              <span>Got it! Let's Master This</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
