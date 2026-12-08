import React, { useState, useEffect } from 'react';
import { useScrollLock } from '../../hooks/useScrollLock';
import {
  Brain,
  Sparkles,
  BookOpen,
  Layers,
  Search,
  Code,
  Award,
  CheckCircle2,
  X,
  Volume2,
  VolumeX,
  ArrowRight,
  Gamepad2,
  Check,
  Trophy,
  Compass,
  Play
} from 'lucide-react';

interface CtOrientationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab?: (tab: string) => void;
  userName?: string;
}

export const CtOrientationModal: React.FC<CtOrientationModalProps> = ({
  isOpen,
  onClose,
  onSelectTab,
  userName = 'Scholar'
}) => {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [miniTaskDone, setMiniTaskDone] = useState<Record<number, boolean>>({});

  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    } else {
      // Load saved tour step
      try {
        const saved = localStorage.getItem('infinity_ct_tour_step');
        if (saved) {
          const stepNum = parseInt(saved, 10);
          if (!isNaN(stepNum) && stepNum >= 0 && stepNum < 9) {
            setActiveStep(stepNum);
          }
        }
      } catch {}
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleStepChange = (newStep: number) => {
    setActiveStep(newStep);
    try {
      localStorage.setItem('infinity_ct_tour_step', newStep.toString());
      localStorage.setItem('infinity_ct_guide_seen', 'true');
    } catch {}
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (isSpeaking) {
        setIsSpeaking(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  const steps = [
    {
      id: 1,
      title: '1. What is Computational Thinking? 🧠',
      subtitle: 'The 1-Minute School Bag Story',
      icon: '🎒',
      color: 'from-purple-600 to-indigo-600',
      badge: 'Logic Starter Badge 🌟',
      story: `Imagine packing your school bag every morning without checking the timetable! You'd end up carrying 15 heavy books you don't even need today.
Computational Thinking is how your brain solves this:
1. You check today's timetable (Decomposition).
2. You notice Tuesday always has Science & Math (Pattern).
3. You leave home storybooks and games behind (Abstraction).
4. You pack the exact books in order of morning periods (Algorithm).`,
      miniTask: 'Quick Question: Does Computational Thinking require an actual computer to practice?',
      taskOptions: ['Yes, only computers can do logic', 'No, it is human problem-solving logic!'],
      correctOptionIndex: 1,
      targetTab: 'lessons'
    },
    {
      id: 2,
      title: '2. The 4 Golden Pillars 🏛️',
      subtitle: 'Decomposition, Patterns, Abstraction & Algorithms',
      icon: '🏛️',
      color: 'from-blue-600 to-cyan-600',
      badge: 'Pillar Architect Badge 🏛️',
      story: `Every question in Science, Math, and real life bends to the 4 pillars:
• Decomposition: Break big problems into bite-sized pieces.
• Pattern Recognition: Spot similarities and rules.
• Abstraction: Ignore unnecessary background details.
• Algorithm: A foolproof step-by-step recipe.`,
      miniTask: 'Try it: Metro train route maps show only station names and line colors, hiding road buildings. Which pillar is this?',
      taskOptions: ['Abstraction (filtering details)', 'Decomposition (breaking down)'],
      correctOptionIndex: 0,
      targetTab: 'pillars'
    },
    {
      id: 3,
      title: '3. Junior CT Lab (Classes 3–5) 🎨',
      subtitle: 'Unplugged Block & Sequence Puzzles',
      icon: '🧩',
      color: 'from-amber-500 to-orange-600',
      badge: 'Junior Explorer Badge 🎨',
      story: `For younger scholars in Classes 3 to 5, we feature zero typing! Visual sequence cards, grid navigation games, and sandwich recipe flowcharts build rock-solid logic naturally before touching code.`,
      miniTask: 'Which direction should the robot turn first to dodge an obstacle on its left?',
      taskOptions: ['Turn Right ➡️', 'Walk straight into it 💥'],
      correctOptionIndex: 0,
      targetTab: 'lessons'
    },
    {
      id: 4,
      title: '4. Topic Solver by CBSE Chapter 📚',
      subtitle: 'Pick Class, Subject & Chapter for 4-Pillar Breakdown',
      icon: '📖',
      color: 'from-emerald-600 to-teal-600',
      badge: 'Curriculum Master Badge 📖',
      story: `Whether studying Photosynthesis in Class 10 Biology or Compound Interest in Class 8 Math, our Topic Solver automatically deconstructs the syllabus chapter using the 4 Pillars in clean, human language.`,
      miniTask: 'Open Topic Solver to view any NCERT chapter broken into 4 logical steps.',
      taskOptions: ['Understood! I will use this for homework revision.'],
      correctOptionIndex: 0,
      targetTab: 'lessons'
    },
    {
      id: 5,
      title: '5. In-Browser Python Lab 🐍',
      subtitle: 'Real WebAssembly Execution & Automated Test Cases',
      icon: '💻',
      color: 'from-green-600 to-emerald-700',
      badge: 'Python Pioneer Badge 🐍',
      story: `Run genuine Python 3 programs right in your browser! With preloaded CBSE starter templates, deterministic test case runners, and friendly error explanations that pinpoint typos and missing colons.`,
      miniTask: 'What happens when you run code with an infinite loop in Infinity Study Hub?',
      taskOptions: ['The 5-second watchdog safely stops it and explains why!', 'It crashes the whole computer'],
      correctOptionIndex: 0,
      targetTab: 'sandbox'
    },
    {
      id: 6,
      title: '6. Board Exam Case Studies (Class 9–10) 📜',
      subtitle: 'Real-World CBSE Scenarios & Comparative Analysis',
      icon: '⚡',
      color: 'from-indigo-600 to-violet-700',
      badge: 'Case Solver Badge ⚡',
      story: `Official CBSE Class 10 Artificial Intelligence (Code 417) case studies: Binary Search vs Linear Search, Stack Call Histories, Sorting Algorithms, and AI Project Cycles with step-by-step simulations.`,
      miniTask: 'Binary search works only on lists that are already sorted. True or False?',
      taskOptions: ['True (list must be sorted)', 'False (works on any order)'],
      correctOptionIndex: 0,
      targetTab: 'lessons'
    },
    {
      id: 7,
      title: '7. Dynamic CBSE Practice Quiz 📝',
      subtitle: 'Instant Scoring & Step Explanations',
      icon: '🎯',
      color: 'from-rose-600 to-pink-600',
      badge: 'Quiz Champion Badge 🎯',
      story: `Test your mastery with CBSE board-pattern multiple-choice questions. If an answer is incorrect, the engine gives a gentle explanation showing why each option behaves the way it does.`,
      miniTask: 'Ready to earn +25 XP per completed quiz?',
      taskOptions: ['Yes, ready for the challenge!'],
      correctOptionIndex: 0,
      targetTab: 'quiz'
    },
    {
      id: 8,
      title: '8. Doubt Clearance AI Mentor 🤖',
      subtitle: 'Warm & Encouraging Explanations Without Jargon',
      icon: '💬',
      color: 'from-cyan-600 to-blue-700',
      badge: 'Curious Mind Badge 💬',
      story: `Ask any question in your own words. The AI mentor replies with human-friendly analogies, Indian school examples, and always closes with an inspiring "Try this" practice thought!`,
      miniTask: 'Does our AI mentor ever show raw code fences or technical error codes to students?',
      taskOptions: ['Never! All responses are sanitized and student-friendly.', 'Yes, it dumps technical traces'],
      correctOptionIndex: 0,
      targetTab: 'doubts'
    },
    {
      id: 9,
      title: '9. My Progress & Next Steps 🏆',
      subtitle: 'Streaks, Badges & Personalized Study Paths',
      icon: '🎖️',
      color: 'from-amber-600 to-yellow-500',
      badge: 'Mastery Completer Badge 🏆',
      story: `Track your completed exercises, quiz scores, and daily streaks. Your progress dashboard recommends exactly what to practice next so you and your parents stay confident ahead of exams!`,
      miniTask: 'You have completed the tour! Ready to enter Infinity CT Hub?',
      taskOptions: ['Launch My CT Adventure 🚀'],
      correctOptionIndex: 0,
      targetTab: 'lessons'
    }
  ];

  const curr = steps[activeStep];
  const isMiniDone = miniTaskDone[activeStep];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 rounded-3xl shadow-2xl border border-purple-500/40 overflow-hidden flex flex-col max-h-[92vh] text-white">
        {/* Header */}
        <div className={`p-5 sm:p-6 bg-gradient-to-r ${curr.color} relative shrink-0`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center space-x-3">
              <span className="text-3xl p-2 bg-white/20 rounded-2xl backdrop-blur-sm">
                {curr.icon}
              </span>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-white/90 bg-black/30 px-2.5 py-0.5 rounded-full">
                  Step {activeStep + 1} of {steps.length} • Guided Tour
                </span>
                <h3 className="text-lg sm:text-xl font-black mt-1 leading-tight text-white">
                  {curr.title}
                </h3>
                <p className="text-xs text-white/80 font-medium">{curr.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={() => handleSpeak(`${curr.title}. ${curr.story}`)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition active:scale-95 cursor-pointer"
                title={isSpeaking ? 'Mute Audio' : 'Listen to Explanation'}
              >
                {isSpeaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition active:scale-95 cursor-pointer"
                title="Close Tour"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* Story Card */}
          <div className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700 space-y-2">
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line font-medium">
              {curr.story}
            </p>
          </div>

          {/* Mini-Task Spotlight */}
          <div className="p-4 bg-gradient-to-r from-purple-950/60 to-indigo-950/60 rounded-2xl border border-purple-500/40 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center space-x-1">
                <Sparkles size={13} />
                <span>Try It Now Mini-Task</span>
              </span>
              {isMiniDone && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center space-x-1">
                  <Check size={11} />
                  <span>{curr.badge}</span>
                </span>
              )}
            </div>

            <p className="text-xs font-bold text-white">{curr.miniTask}</p>

            <div className="space-y-2">
              {curr.taskOptions.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (idx === curr.correctOptionIndex) {
                      setMiniTaskDone((prev) => ({ ...prev, [activeStep]: true }));
                    }
                  }}
                  className={`w-full text-left p-3 rounded-xl text-xs font-semibold border transition active:scale-98 cursor-pointer flex items-center justify-between ${
                    isMiniDone && idx === curr.correctOptionIndex
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-bold'
                      : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-200'
                  }`}
                >
                  <span>{opt}</span>
                  {isMiniDone && idx === curr.correctOptionIndex && (
                    <CheckCircle2 size={15} className="text-emerald-400" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="p-4 sm:p-5 bg-slate-950 border-t border-slate-800 flex items-center justify-between shrink-0">
          {/* Step dots */}
          <div className="flex items-center space-x-1">
            {steps.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleStepChange(i)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === activeStep ? 'w-5 bg-purple-500' : 'w-1.5 bg-slate-700 hover:bg-slate-600'
                }`}
                title={`Jump to Step ${i + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center space-x-2">
            {activeStep > 0 && (
              <button
                type="button"
                onClick={() => handleStepChange(activeStep - 1)}
                className="px-3.5 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 rounded-xl transition cursor-pointer"
              >
                Back
              </button>
            )}

            {activeStep < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => handleStepChange(activeStep + 1)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-md transition active:scale-95 cursor-pointer"
              >
                <span>Next Step</span>
                <ArrowRight size={13} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                  if (onSelectTab && curr.targetTab) onSelectTab(curr.targetTab);
                  onClose();
                }}
                className="px-5 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white rounded-xl font-black text-xs shadow-lg transition active:scale-95 cursor-pointer flex items-center space-x-1.5"
              >
                <Trophy size={14} />
                <span>Enter CT Hub!</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
