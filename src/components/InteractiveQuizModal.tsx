import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  XCircle,
  Search,
  RotateCcw,
  Award,
  Lightbulb,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Volume2,
  Clock,
  Send,
  Check,
  Flame,
  BookOpen,
  Share2,
  Copy,
  Mail,
  Zap,
  GraduationCap,
  Download
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { VoiceInputButton } from './VoiceInputButton';
import { useGamification } from '../context/GamificationContext';
import { UserProfile } from '../types';
import { sendMailto, showToast, getSavedParentEmails } from '../lib/emailUtils';
import { SmartFeatureGuide } from './SmartFeatureGuide';
import { recordQuizAttempt } from '../lib/studentTelemetry';
import { generateQuizPdf } from '../lib/pdfUtils';
import { useScrollLock } from '../hooks/useScrollLock';
import { formatTextbookMath } from '../lib/textbookMathFormatter';

export interface QuizQuestionItem {
  id: number;
  type?: 'conceptual' | 'assertion_reason' | 'case_based' | 'ncert_fact' | 'application' | string;
  typeBadge?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard' | string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  ncertRef?: string;
}

export interface InteractiveQuizData {
  topic: string;
  grade?: string;
  subject?: string;
  difficulty?: string;
  questions: QuizQuestionItem[];
}

interface InteractiveQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedGrade: string;
  selectedSubject?: string;
  user?: UserProfile;
  initialTopic?: string;
  onSaveToNotes?: (title: string, content: string, subject: string, grade: string) => void;
}

// Curated CBSE Grade & Subject Fallback Question Banks
const CURATED_CBSE_FALLBACKS: Record<string, QuizQuestionItem[]> = {
  science_10: [
    {
      id: 1,
      type: 'conceptual',
      typeBadge: 'Application & Concept',
      difficulty: 'Medium',
      question: 'Why does white silver chloride turn grey when exposed to sunlight in a china dish?',
      options: [
        'Due to decomposition into silver metal and chlorine gas by photolysis',
        'Due to oxidation into silver oxide',
        'Due to combination with atmospheric nitrogen',
        'Due to condensation of ambient water vapor'
      ],
      correctIndex: 0,
      explanation: 'Photolytic decomposition: 2AgCl(s) ➔ 2Ag(s) + Cl₂(g). Sunlight supplies energy to decompose white silver chloride into grey metallic silver.',
      ncertRef: 'NCERT Class 10 Science, Chapter 1 (Chemical Reactions & Equations)'
    },
    {
      id: 2,
      type: 'application',
      typeBadge: 'Numerical & Application',
      difficulty: 'Medium',
      question: 'A convex lens of focal length 20 cm produces a real, inverted image at 30 cm from the lens. What is the object distance (u)?',
      options: [
        '-60 cm',
        '-40 cm',
        '-15 cm',
        '+60 cm'
      ],
      correctIndex: 0,
      explanation: 'Using lens formula 1/f = 1/v - 1/u ➔ 1/20 = 1/30 - 1/u ➔ 1/u = 1/30 - 1/20 = -1/60 ➔ u = -60 cm. The object is placed 60 cm in front of the lens.',
      ncertRef: 'NCERT Class 10 Science, Chapter 10 (Light - Reflection & Refraction)'
    },
    {
      id: 3,
      type: 'assertion_reason',
      typeBadge: 'Assertion & Reason (CBSE)',
      difficulty: 'Hard',
      question: 'Assertion (A): The inner lining of the small intestine has numerous finger-like projections called villi.\nReason (R): Villi increase the surface area for efficient absorption of digested food.',
      options: [
        'Both (A) and (R) are true and (R) is the correct explanation of (A).',
        'Both (A) and (R) are true but (R) is NOT the correct explanation of (A).',
        '(A) is true but (R) is false.',
        '(A) is false but (R) is true.'
      ],
      correctIndex: 0,
      explanation: 'Both statements are true and Reason directly explains Assertion. Millions of micro-villi vastly multiply the absorptive surface area supplied with blood capillaries.',
      ncertRef: 'NCERT Class 10 Science, Chapter 6 (Life Processes - Nutrition)'
    },
    {
      id: 4,
      type: 'case_based',
      typeBadge: 'Case Study & Analysis',
      difficulty: 'Hard',
      question: 'Case Study: A student passes electric current through an aqueous solution of sodium chloride (brine). They collect Gas X at the anode and Gas Y at the cathode.\n\nIdentify Gas X and Gas Y:',
      options: [
        'Gas X = Chlorine (Cl₂), Gas Y = Hydrogen (H₂)',
        'Gas X = Oxygen (O₂), Gas Y = Chlorine (Cl₂)',
        'Gas X = Hydrogen (H₂), Gas Y = Sodium (Na)',
        'Gas X = Nitrogen (N₂), Gas Y = Oxygen (O₂)'
      ],
      correctIndex: 0,
      explanation: 'Chlor-alkali process: 2NaCl + 2H₂O ➔ 2NaOH + Cl₂(at anode) + H₂(at cathode). Chlorine forms at the positive anode and hydrogen at the negative cathode.',
      ncertRef: 'NCERT Class 10 Science, Chapter 2 (Acids, Bases and Salts)'
    },
    {
      id: 5,
      type: 'ncert_fact',
      typeBadge: 'NCERT Core Fact',
      difficulty: 'Easy',
      question: 'Which hormone regulates carbohydrate, protein, and fat metabolism in the human body to provide the best balance for growth?',
      options: [
        'Thyroxine (secreted by thyroid gland)',
        'Insulin (secreted by pancreas)',
        'Adrenaline (secreted by adrenal gland)',
        'Growth Hormone (secreted by pituitary)'
      ],
      correctIndex: 0,
      explanation: 'Thyroxine regulates basic metabolic rate (BMR). Iodine is essential for the synthesis of thyroxine by the thyroid gland.',
      ncertRef: 'NCERT Class 10 Science, Chapter 7 (Control and Coordination)'
    }
  ],
  math_general: [
    {
      id: 1,
      type: 'conceptual',
      typeBadge: 'Application & Concept',
      difficulty: 'Medium',
      question: 'If the discriminant D = b² - 4ac of a quadratic equation ax² + bx + c = 0 is greater than zero (D > 0), what is the nature of its roots?',
      options: [
        'Two distinct and real roots',
        'Two equal and real roots',
        'No real roots (imaginary roots)',
        'Exactly one zero root'
      ],
      correctIndex: 0,
      explanation: 'When D > 0, the quadratic formula x = (-b ± √D)/(2a) yields two distinct real solutions.',
      ncertRef: 'NCERT Mathematics, Quadratic Equations'
    },
    {
      id: 2,
      type: 'application',
      typeBadge: 'Numerical & Application',
      difficulty: 'Medium',
      question: 'In an Arithmetic Progression (AP), the first term a = 5 and common difference d = 3. What is the 10th term (a₁₀)?',
      options: [
        '32',
        '35',
        '28',
        '30'
      ],
      correctIndex: 0,
      explanation: 'a_n = a + (n - 1)d ➔ a₁₀ = 5 + (10 - 1) × 3 = 5 + 27 = 32.',
      ncertRef: 'NCERT Mathematics, Arithmetic Progressions'
    },
    {
      id: 3,
      type: 'assertion_reason',
      typeBadge: 'Assertion & Reason (CBSE)',
      difficulty: 'Hard',
      question: 'Assertion (A): The value of sin(90° - θ) is equal to cos(θ) for any acute angle θ.\nReason (R): In a right-angled triangle, the complementary angle switches the opposite and adjacent sides relative to the hypotenuse.',
      options: [
        'Both (A) and (R) are true and (R) is the correct explanation of (A).',
        'Both (A) and (R) are true but (R) is NOT the correct explanation of (A).',
        '(A) is true but (R) is false.',
        '(A) is false but (R) is true.'
      ],
      correctIndex: 0,
      explanation: 'Trigonometric identities of complementary angles: sin(90° - θ) = cos θ because the perpendicular of angle θ becomes the base for (90° - θ).',
      ncertRef: 'NCERT Mathematics, Trigonometry Identities'
    },
    {
      id: 4,
      type: 'case_based',
      typeBadge: 'Case Study & Analysis',
      difficulty: 'Hard',
      question: 'Case Study: A cylindrical water tank has radius r = 7 m and height h = 10 m. What volume of water (in m³) can it hold? (Use π = 22/7)',
      options: [
        '1540 m³',
        '1400 m³',
        '770 m³',
        '2200 m³'
      ],
      correctIndex: 0,
      explanation: 'Volume of cylinder V = πr²h = (22/7) × 7 × 7 × 10 = 22 × 7 × 10 = 1540 m³.',
      ncertRef: 'NCERT Mathematics, Surface Areas and Volumes'
    },
    {
      id: 5,
      type: 'ncert_fact',
      typeBadge: 'NCERT Core Fact',
      difficulty: 'Easy',
      question: 'The Fundamental Theorem of Arithmetic states that every composite number can be expressed as:',
      options: [
        'A unique product of prime factors (apart from the order of factors)',
        'The sum of two consecutive prime numbers',
        'A multiple of only even numbers',
        'A rational fraction with non-zero denominator'
      ],
      correctIndex: 0,
      explanation: 'Fundamental Theorem of Arithmetic guarantees unique prime factorization for every integer composite greater than 1.',
      ncertRef: 'NCERT Mathematics, Real Numbers'
    }
  ]
};

export const InteractiveQuizModal: React.FC<InteractiveQuizModalProps> = ({
  isOpen,
  onClose,
  selectedGrade,
  selectedSubject = 'Science',
  user,
  initialTopic = '',
  onSaveToNotes,
}) => {
  const {
    addXp,
    addQuizCompletionXp,
    playCelebrationSound,
    recordLearningActivity,
  } = useGamification();

  const [topicInput, setTopicInput] = useState(initialTopic || '');
  const [activeTopic, setActiveTopic] = useState(initialTopic || '');
  const [difficulty, setDifficulty] = useState<'Foundation' | 'Board-Level' | 'HOTS'>('Board-Level');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [isLoading, setIsLoading] = useState(false);
  const [quizData, setQuizData] = useState<InteractiveQuizData | null>(null);

  // Quiz Execution State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(true);
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{ [qIndex: number]: number }>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [timeSpentSeconds, setTimeSpentSeconds] = useState(0);
  const [questionTimer, setQuestionTimer] = useState(45);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [copiedResult, setCopiedResult] = useState(false);

  // Suggestions based on active subject
  const quickTopics = [
    'Chemical Reactions & Equations',
    'Electricity & Ohm’s Law',
    'Life Processes & Circulation',
    'Light: Reflection & Refraction',
    'Quadratic Equations',
    'Trigonometry & Heights',
    'Structure of Atom',
    'Nationalism in India'
  ];

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync initial topic
  useEffect(() => {
    if (initialTopic && isOpen) {
      setTopicInput(initialTopic);
      handleGenerateQuiz(initialTopic);
    }
  }, [initialTopic, isOpen]);

  // Lock body scroll on modal open using robust hook
  useScrollLock(isOpen);

  // Question countdown timer
  useEffect(() => {
    if (isOpen && quizData && !isCompleted && !isReviewMode && !isTimerPaused && selectedOption === null) {
      timerRef.current = setInterval(() => {
        setQuestionTimer((prev) => {
          if (prev <= 1) {
            // Auto time-out: lock option
            setSelectedOption(-1);
            return 0;
          }
          return prev - 1;
        });
        setTimeSpentSeconds((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, quizData, isCompleted, isReviewMode, isTimerPaused, selectedOption, currentIndex]);

  // Keyboard navigation (1-4, A-D, Enter)
  useEffect(() => {
    if (!isOpen || !quizData || isCompleted || isReviewMode) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const key = e.key.toUpperCase();
      if (selectedOption === null) {
        if (key === '1' || key === 'A') handleSelectOption(0);
        else if (key === '2' || key === 'B') handleSelectOption(1);
        else if (key === '3' || key === 'C') handleSelectOption(2);
        else if (key === '4' || key === 'D') handleSelectOption(3);
      } else {
        if (key === 'ENTER' || key === ' ') {
          e.preventDefault();
          handleNext();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, quizData, selectedOption, isCompleted, isReviewMode, currentIndex]);

  if (!isOpen) return null;

  // Generate Quiz Function
  const handleGenerateQuiz = async (
    topicToGenerate: string,
    diffOverride?: 'Foundation' | 'Board-Level' | 'HOTS',
    countOverride?: number
  ) => {
    const cleanTopic = topicToGenerate.trim();
    if (!cleanTopic || isLoading) return;

    const diffToUse = diffOverride || difficulty;
    const countToUse = countOverride || questionCount;
    setIsLoading(true);
    setActiveTopic(cleanTopic);
    setSelectedOption(null);
    setCurrentIndex(0);
    setScore(0);
    setUserAnswers({});
    setIsCompleted(false);
    setIsReviewMode(false);
    setTimeSpentSeconds(0);
    setQuestionTimer(45);

    try {
      const res = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: cleanTopic,
          grade: selectedGrade,
          subject: selectedSubject,
          count: countToUse,
          difficulty: diffToUse,
        }),
      });

      const data = await res.json();
      if (data.questions && Array.isArray(data.questions) && data.questions.length > 0) {
        setQuizData(data);
      } else {
        throw new Error('Fallback required');
      }
    } catch (err) {
      console.warn('Using curated CBSE fallback questions:', err);
      // Select appropriate curated question set
      const isMath = (selectedSubject || '').toLowerCase().includes('math');
      const baseFallbackList = isMath ? CURATED_CBSE_FALLBACKS.math_general : CURATED_CBSE_FALLBACKS.science_10;
      
      // Expand fallbacks if count > base length
      let extendedList = [...baseFallbackList];
      while (extendedList.length < countToUse) {
        extendedList = extendedList.concat(
          baseFallbackList.map((q, idx) => ({ ...q, id: extendedList.length + idx + 1 }))
        );
      }
      extendedList = extendedList.slice(0, countToUse);

      setQuizData({
        topic: cleanTopic,
        grade: selectedGrade,
        subject: selectedSubject,
        difficulty: diffToUse,
        questions: extendedList,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const currentQ = quizData?.questions[currentIndex];

  const handleSelectOption = (index: number) => {
    if (selectedOption !== null || !currentQ) return;

    setSelectedOption(index);
    setUserAnswers((prev) => ({ ...prev, [currentIndex]: index }));

    if (index === currentQ.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (!quizData) return;

    if (currentIndex + 1 < quizData.questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setShowExplanation(true);
      setQuestionTimer(45);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    if (!quizData) return;
    setIsCompleted(true);

    const totalQ = quizData.questions.length;
    const finalScore = score + (selectedOption === currentQ?.correctIndex && !userAnswers[currentIndex] ? 1 : 0);
    const isPerfect = finalScore === totalQ;

    // Gamification & Audio Trigger (Strictly 2 XP for active quiz completion)
    if (isPerfect) {
      try {
        confetti({
          particleCount: 80,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#06b6d4', '#f59e0b', '#ec4899', '#6d89e5', '#10b981'],
        });
      } catch (e) {}
      playCelebrationSound();
    }

    // Strictly 2 XP awarded upon completing and viewing score
    addQuizCompletionXp(totalQ, finalScore, activeTopic);

    recordLearningActivity(`Topic Quiz (${selectedSubject}): ${activeTopic} - Score ${finalScore}/${totalQ}`);

    // Persist Quiz Record for Parental Digest
    try {
      const emailKey = user?.email ? user.email.trim().toLowerCase() : 'guest';
      const record = {
        topic: activeTopic,
        grade: selectedGrade,
        subject: selectedSubject,
        score: finalScore,
        total: totalQ,
        percentage: Math.round((finalScore / totalQ) * 100),
        timeSpentSeconds,
        date: new Date().toLocaleDateString(),
        timestamp: Date.now(),
      };
      const existing = localStorage.getItem(`infinity_quiz_reports_${emailKey}`);
      const list = existing ? JSON.parse(existing) : [];
      list.unshift(record);
      localStorage.setItem(`infinity_quiz_reports_${emailKey}`, JSON.stringify(list.slice(0, 30)));

      // Sync into student dynamic telemetry engine
      recordQuizAttempt(
        user?.studentEmail || user?.email,
        user?.name,
        selectedGrade,
        {
          subject: selectedSubject || 'Mathematics',
          topic: activeTopic,
          score: finalScore,
          totalQuestions: totalQ
        }
      );
    } catch (e) {}
  };

  const handleResetQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setUserAnswers({});
    setIsCompleted(false);
    setIsReviewMode(false);
    setShowExplanation(true);
    setQuestionTimer(45);
    setTimeSpentSeconds(0);
  };

  const playAudio = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Parental Export Action
  const handleExportToParents = () => {
    if (!quizData) return;
    const parentEmails = getSavedParentEmails();
    const targetEmail = user?.motherEmail || parentEmails.motherEmail || user?.fatherEmail || parentEmails.fatherEmail || '';
    const studentName = user?.name || 'Student';
    const accuracy = Math.round((score / quizData.questions.length) * 100);

    const subjectLine = `📊 Quiz Performance Digest: ${studentName} - ${quizData.topic} (${accuracy}%)`;
    const bodyContent =
      `🎓 INFINITY STUDY . HUB ♾️ - TOPIC QUIZ REPORT\n` +
      `--------------------------------------------------\n` +
      `Student Name: ${studentName}\n` +
      `Class & Subject: ${selectedGrade} • ${selectedSubject}\n` +
      `Topic Assessed: ${quizData.topic}\n` +
      `Score: ${score} / ${quizData.questions.length} (${accuracy}% Mastery)\n` +
      `Time Spent: ${timeSpentSeconds} seconds\n` +
      `Date: ${new Date().toLocaleDateString()}\n` +
      `\nKey Strengths: Comprehensive NCERT conceptual understanding.\n` +
      `Recommended Next Step: Maintain daily revision and solve formula sheets.\n\n` +
      `Powered by Infinity study . hub ♾️ - 100% Free AI Academic Suite`;

    if (targetEmail) {
      sendMailto({
        recipientEmail: targetEmail,
        subject: subjectLine,
        bodyContent,
        customSuccessToast: 'Opening email client with Quiz Performance Report...',
      });
    } else {
      navigator.clipboard.writeText(`${subjectLine}\n\n${bodyContent}`);
      setCopiedResult(true);
      showToast('📋 Quiz Report copied to clipboard! Share with parents.');
      setTimeout(() => setCopiedResult(false), 3000);
    }
  };

  const handleDownloadQuizPdf = () => {
    if (!quizData) return;
    generateQuizPdf({
      title: `Quiz Assessment: ${quizData.topic}`,
      topic: quizData.topic,
      subject: selectedSubject || quizData.subject || 'General Studies',
      grade: selectedGrade || quizData.grade || 'Class 10',
      score,
      questions: quizData.questions,
    });
    showToast('📥 Downloading high-yield Topic Quiz PDF with Answer Key!');
  };

  const optionLetters = ['A', 'B', 'C', 'D'];
  const accuracyPercent = quizData ? Math.round((score / quizData.questions.length) * 100) : 0;

  // Timer Color Calculation
  const timerColorClass =
    questionTimer > 20
      ? 'text-cyan-400 border-cyan-500/40 bg-cyan-950/40'
      : questionTimer > 10
      ? 'text-amber-400 border-amber-500/40 bg-amber-950/40 animate-pulse'
      : 'text-rose-400 border-rose-500/40 bg-rose-950/40 animate-bounce';

  return (
    <div
      id="interactive-topic-quiz-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-3 sm:p-5 overflow-y-auto"
    >
      {/* Outer Glow Card Container */}
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#040712]/95 border border-purple-500/50 rounded-3xl p-4 sm:p-7 text-white shadow-[0_0_50px_rgba(71, 104, 214,0.3)] custom-scrollbar flex flex-col">
        {/* Ambient Neon Backdrops */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          id="btn-close-interactive-quiz"
          onClick={onClose}
          className="absolute top-4 right-4 p-2.5 text-purple-300 hover:text-white bg-purple-950/60 hover:bg-purple-900 border border-purple-700/50 rounded-full transition z-20 cursor-pointer active:scale-95 shadow-md"
          title="Close Quiz Modal"
        >
          <X size={18} />
        </button>

        {/* TOP HEADER SECTION */}
        <div className="flex items-center justify-between mb-4 border-b border-purple-800/50 pb-3 shrink-0 pr-12">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-400 via-purple-600 to-fuchsia-500 p-0.5 shadow-lg flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-[#070c1e] rounded-[14px] flex items-center justify-center text-cyan-300 font-extrabold text-xl">
                <span>∞</span>
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2 flex-wrap">
                <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 px-2.5 py-0.5 rounded-full font-sans shadow-sm">
                  CBSE 2025-26 Competency Engine
                </span>
                <span className="text-xs font-bold text-purple-300 flex items-center gap-1">
                  <GraduationCap size={14} className="text-amber-400" />
                  {selectedGrade} • {selectedSubject}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-wide mt-0.5">
                Interactive Topic Quiz
              </h2>
            </div>
          </div>

          <div className="hidden sm:flex items-center space-x-2">
            {quizData && (
              <button
                id="btn-header-download-quiz-pdf"
                onClick={handleDownloadQuizPdf}
                className="py-1.5 px-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:brightness-110 text-white text-xs font-black rounded-xl shadow-md transition flex items-center space-x-1.5 cursor-pointer active:scale-95 border border-cyan-400/30"
                title="Download Quiz Question Paper & Complete Explanations PDF"
              >
                <Download size={14} />
                <span>Download Quiz PDF</span>
              </button>
            )}
            <SmartFeatureGuide
              title="Master Guide: Interactive Competency Quiz 🎯"
              description="Test your understanding with competency-based diagnostic quizzes tailored to your class and subject with customizable question counts (5, 10, or 15 MCQs)."
              steps={[
                {
                  stepNumber: 1,
                  title: "Step 1 (Configure Quiz)",
                  text: "Select your Class (1-12), Subject (Math, Science, SST, etc.), specific chapter, and choose your desired question count (5, 10, or 15 MCQs)."
                },
                {
                  stepNumber: 2,
                  title: "Step 2 (Answer Questions)",
                  text: "Read each question carefully and select the best option. Watch the timer to practice exam pacing!"
                },
                {
                  stepNumber: 3,
                  title: "Step 3 (Instant Explanations)",
                  text: "After submitting an answer, read the detailed explanation box to understand why the answer is correct."
                },
                {
                  stepNumber: 4,
                  title: "Step 4 (Score & Review)",
                  text: "At the end of your quiz, review your scorecard, accuracy percentage, and streak bonus."
                }
              ]}
              proTips={[
                "Don't guess randomly! Read the eliminated wrong options to understand common CBSE distractors.",
                "Retake quizzes for chapters where your accuracy is below 80% to build mastery."
              ]}
              xpDetails="🏆 Earn +10 XP upon completing your diagnostic quiz!"
              icon={Award}
              buttonLabel="Quiz Guide"
            />
          </div>
        </div>

        {/* SEARCH & TOPIC INPUT BAR (When not in active quiz or to switch topics) */}
        {(!quizData || isCompleted) && (
          <div className="bg-[#091028] border border-purple-500/40 rounded-2xl p-4 mb-4 shadow-inner shrink-0 space-y-3.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-purple-200 flex items-center space-x-1.5">
                <Search size={14} className="text-cyan-400" />
                <span>Search or enter any NCERT Chapter or Concept:</span>
              </label>
              {activeTopic && (
                <span className="text-[10px] font-bold text-cyan-300 bg-purple-950 px-2 py-0.5 rounded border border-purple-700">
                  Current: {activeTopic}
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2">
              <div className="relative flex-1 w-full flex items-center">
                <input
                  id="input-quiz-custom-topic"
                  type="text"
                  placeholder="✨ Type any topic (e.g. Chemical Reactions, Lens Formula, Photosynthesis)..."
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && topicInput.trim()) {
                      handleGenerateQuiz(topicInput);
                    }
                  }}
                  className="w-full bg-[#040712] border border-purple-600/60 rounded-xl pl-3.5 pr-10 py-2.5 text-xs sm:text-sm text-white placeholder-purple-400/60 font-semibold focus:outline-none focus:ring-2 focus:ring-cyan-400 shadow-inner"
                />
                <div className="absolute right-2">
                  <VoiceInputButton
                    onTranscript={(transcript) => {
                      setTopicInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
                    }}
                    className="scale-90"
                  />
                </div>
              </div>

              <button
                id="btn-generate-quiz"
                onClick={() => {
                  if (topicInput.trim()) handleGenerateQuiz(topicInput);
                }}
                disabled={isLoading || !topicInput.trim()}
                className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-cyan-500 via-purple-600 to-fuchsia-500 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs rounded-xl shadow-lg transition flex items-center justify-center space-x-2 shrink-0 disabled:opacity-50 cursor-pointer"
              >
                <Sparkles size={15} className="text-slate-950 animate-pulse" />
                <span>{isLoading ? `Generating ${questionCount} Questions...` : `Start ${questionCount}-MCQ Quiz 🚀`}</span>
              </button>
            </div>

            {/* INTERACTIVE QUESTION COUNT SELECTOR (Neon Glassmorphic Floating Cards) */}
            <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-white flex items-center space-x-1.5">
                  <Zap size={14} className="text-cyan-400" />
                  <span>Choose Number of Questions:</span>
                </span>
                <span className="text-[10px] sm:text-[11px] font-extrabold text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-800/40 flex items-center space-x-1">
                  <Flame size={12} className="text-amber-400 inline mr-0.5" />
                  <span>+10 XP On Completion</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {[
                  { count: 5, label: '5 Questions', sub: 'Quick Drill • 5 MCQs', glow: 'hover:shadow-[0_0_20px_rgba(0,255,255,0.6)]' },
                  { count: 10, label: '10 Questions', sub: 'Standard Test • 10 MCQs', glow: 'hover:shadow-[0_0_20px_rgba(103, 132, 229,0.6)]' },
                  { count: 15, label: '15 Questions', sub: 'Mastery Marathon • 15 MCQs', glow: 'hover:shadow-[0_0_20px_rgba(245,158,11,0.6)]' },
                ].map((item) => {
                  const isSelected = questionCount === item.count;
                  return (
                    <button
                      key={item.count}
                      type="button"
                      onClick={() => setQuestionCount(item.count)}
                      className={`relative p-3 rounded-xl sm:rounded-2xl transition-all duration-300 cursor-pointer flex flex-col items-center justify-center text-center transform hover:-translate-y-0.5 active:scale-95 ${item.glow} ${
                        isSelected
                          ? 'bg-gradient-to-b from-cyan-500/20 via-purple-500/10 to-transparent border-2 border-cyan-400 shadow-[0_0_25px_rgba(0,245,255,0.45)] ring-1 ring-cyan-300/50'
                          : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center shadow-md">
                          <Check size={11} className="stroke-[3]" />
                        </div>
                      )}
                      <span className={`text-sm sm:text-base font-black ${isSelected ? 'text-cyan-300' : 'text-white'}`}>
                        {item.count} MCQs
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-bold text-purple-200 mt-0.5">
                        {item.label}
                      </span>
                      <span className="text-[9px] font-semibold text-amber-300/90 mt-0.5">
                        {item.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty Level Switcher */}
            <div className="flex items-center space-x-2 pt-1 border-t border-purple-900/50 flex-wrap gap-y-1">
              <span className="text-[11px] font-bold text-purple-300 flex items-center space-x-1">
                <Flame size={13} className="text-amber-400" />
                <span>Target Rigor:</span>
              </span>
              {(['Foundation', 'Board-Level', 'HOTS'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficulty(diff)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 ${
                    difficulty === diff
                      ? diff === 'HOTS'
                        ? 'bg-rose-500 text-white shadow-md ring-2 ring-rose-400/50'
                        : diff === 'Board-Level'
                        ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-400/50'
                        : 'bg-emerald-500 text-slate-950 shadow-md ring-2 ring-emerald-400/50'
                      : 'bg-purple-950/80 text-purple-300 hover:text-white border border-purple-700/50'
                  }`}
                >
                  <span>{diff}</span>
                  {diff === 'Foundation' && <span className="text-[9px] opacity-80">(Basics)</span>}
                  {diff === 'Board-Level' && <span className="text-[9px] opacity-80">(CBSE Standard)</span>}
                  {diff === 'HOTS' && <span className="text-[9px] opacity-80">(Advanced)</span>}
                </button>
              ))}
            </div>

            {/* Quick Suggestions Chips */}
            <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 custom-scrollbar text-[11px]">
              <span className="text-purple-400 font-bold shrink-0">Popular:</span>
              {quickTopics.map((qt) => (
                <button
                  key={qt}
                  onClick={() => {
                    setTopicInput(qt);
                    handleGenerateQuiz(qt);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-purple-900/40 hover:bg-purple-800 text-purple-200 hover:text-cyan-300 border border-purple-700/40 whitespace-nowrap font-medium transition cursor-pointer active:scale-95"
                >
                  {qt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MODAL MAIN CONTENT AREA */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
          {isLoading ? (
            /* Loading State with Glowing Spinner */
            <div className="py-20 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-cyan-400 via-purple-600 to-fuchsia-500 p-0.5 flex items-center justify-center mx-auto animate-spin">
                <div className="w-full h-full bg-[#040712] rounded-full flex items-center justify-center">
                  <Sparkles size={28} className="text-cyan-300 animate-pulse" />
                </div>
              </div>
              <div>
                <h4 className="text-base font-extrabold text-white">
                  Curating CBSE Competency Quiz...
                </h4>
                <p className="text-xs text-purple-300 mt-1 max-w-md mx-auto">
                  Generating Assertion-Reasoning, Case-Study, and NCERT Application questions on{' '}
                  <strong className="text-cyan-300">{activeTopic}</strong> for {selectedGrade}.
                </p>
              </div>
            </div>
          ) : quizData && currentQ && !isCompleted && !isReviewMode ? (
            /* ACTIVE QUIZ SCREEN */
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Question Header & Live 45s Countdown Timer */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-black text-cyan-300 bg-purple-950/90 px-3 py-1 rounded-full border border-cyan-500/40 shadow-sm">
                    Question {currentIndex + 1} of {quizData.questions.length}
                  </span>

                  {/* Competency Type Badge */}
                  {currentQ.typeBadge && (
                    <span className="text-[11px] font-extrabold text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-400/40 hidden sm:inline">
                      {currentQ.typeBadge}
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  {/* Live Timer Indicator */}
                  <div
                    className={`flex items-center space-x-1.5 px-3 py-1 rounded-full border text-xs font-black transition-all shadow-sm ${timerColorClass}`}
                    title="Time remaining for this question"
                  >
                    <Clock size={13} />
                    <span>{questionTimer}s</span>
                  </div>

                  {/* Download Quiz PDF Button */}
                  <button
                    onClick={handleDownloadQuizPdf}
                    className="p-1.5 bg-purple-900/60 hover:bg-cyan-500 hover:text-black rounded-lg text-cyan-300 transition border border-purple-500/30 flex items-center space-x-1 cursor-pointer"
                    title="Download Quiz PDF with Answer Key"
                  >
                    <Download size={15} />
                    <span className="text-[10px] hidden sm:inline font-bold">PDF</span>
                  </button>

                  {/* Text-to-Speech Button */}
                  <button
                    onClick={() => playAudio(currentQ.question)}
                    className="p-1.5 bg-purple-900/60 hover:bg-cyan-500 hover:text-black rounded-lg text-cyan-300 transition border border-purple-500/30 flex items-center space-x-1 cursor-pointer"
                    title="Listen to question"
                  >
                    <Volume2 size={15} />
                    <span className="text-[10px] hidden sm:inline font-bold">Listen</span>
                  </button>
                </div>
              </div>

              {/* Glowing Question Progress Bar */}
              <div className="w-full bg-purple-950/90 rounded-full h-2 overflow-hidden border border-purple-800/60">
                <div
                  className="bg-gradient-to-r from-cyan-400 via-purple-500 to-fuchsia-500 h-full rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                  style={{ width: `${((currentIndex + 1) / quizData.questions.length) * 100}%` }}
                />
              </div>

              {/* Question Stem Box */}
              <div className="bg-[#0a1129] p-4 sm:p-5 rounded-2xl border border-purple-500/50 shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">
                    {currentQ.typeBadge || 'Core Question'}
                  </span>
                  {currentQ.difficulty && (
                    <span className="text-[10px] font-bold text-purple-300">
                      Difficulty: {currentQ.difficulty}
                    </span>
                  )}
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-white leading-relaxed whitespace-pre-line">
                  {currentQ.question}
                </h3>
              </div>

              {/* 4 Clickable Option Cards */}
              <div className="space-y-2.5">
                {currentQ.options.map((optionText, optIdx) => {
                  const isChosen = selectedOption === optIdx;
                  const isCorrectOpt = optIdx === currentQ.correctIndex;
                  const hasAnswered = selectedOption !== null;

                  let cardStyle =
                    'bg-[#080e22] hover:bg-[#0e183a] border-purple-700/50 hover:border-cyan-400/60 text-purple-100 hover:shadow-[0_0_15px_rgba(34,211,238,0.15)]';
                  let badgeStyle = 'bg-purple-900/80 text-purple-200 border-purple-700/50';

                  if (hasAnswered) {
                    if (isCorrectOpt) {
                      cardStyle =
                        'bg-gradient-to-r from-emerald-950/90 via-[#0a331c] to-emerald-950/90 border-2 border-emerald-400 text-emerald-100 font-bold shadow-[0_0_20px_rgba(16,185,129,0.3)] ring-1 ring-emerald-400/50';
                      badgeStyle = 'bg-emerald-500 text-slate-950 border-emerald-300 font-black';
                    } else if (isChosen && !isCorrectOpt) {
                      cardStyle =
                        'bg-gradient-to-r from-rose-950/90 via-[#3b0d1e] to-rose-950/90 border-2 border-rose-500 text-rose-100 font-bold shadow-[0_0_20px_rgba(244,63,94,0.3)] ring-1 ring-rose-500/50';
                      badgeStyle = 'bg-rose-500 text-white border-rose-300 font-black';
                    } else {
                      cardStyle = 'bg-[#040712]/60 border-purple-950 text-purple-400/40 opacity-40';
                      badgeStyle = 'bg-purple-950 text-purple-600 border-purple-950';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      id={`quiz-option-${optIdx}`}
                      onClick={() => handleSelectOption(optIdx)}
                      disabled={hasAnswered}
                      className={`w-full text-left p-3.5 sm:p-4 rounded-xl border text-xs sm:text-sm transition-all duration-200 flex items-center justify-between group cursor-pointer active:scale-[0.99] ${cardStyle}`}
                    >
                      <div className="flex items-center space-x-3 min-w-0 pr-2">
                        <span
                          className={`w-8 h-8 rounded-lg border text-xs flex items-center justify-center shrink-0 shadow font-bold ${badgeStyle}`}
                        >
                          {optionLetters[optIdx] || optIdx + 1}
                        </span>
                        <span className="font-semibold leading-snug">{optionText}</span>
                      </div>

                      {hasAnswered && (
                        <div className="shrink-0 ml-2">
                          {isCorrectOpt && (
                            <div className="flex items-center space-x-1 bg-emerald-900/80 text-emerald-300 border border-emerald-400/60 px-2.5 py-1 rounded-lg text-xs font-black shadow">
                              <CheckCircle2 size={16} className="text-emerald-400 animate-bounce" />
                              <span>Correct</span>
                            </div>
                          )}
                          {isChosen && !isCorrectOpt && (
                            <div className="flex items-center space-x-1 bg-rose-900/80 text-rose-300 border border-rose-500/60 px-2.5 py-1 rounded-lg text-xs font-black shadow">
                              <XCircle size={16} className="text-rose-400" />
                              <span>Incorrect</span>
                            </div>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* INSTANT VISUAL FEEDBACK & ACCORDION EXPLANATION */}
              {selectedOption !== null && (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300 pt-1">
                  {/* Feedback Status Header */}
                  <div
                    className={`p-3.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold flex items-center justify-between shadow-lg ${
                      selectedOption === currentQ.correctIndex
                        ? 'bg-gradient-to-r from-emerald-950 via-[#0a331c] to-emerald-950 border-emerald-400 text-emerald-200'
                        : 'bg-gradient-to-r from-rose-950 via-[#3b0d1e] to-rose-950 border-rose-500 text-rose-200'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      {selectedOption === currentQ.correctIndex ? (
                        <>
                          <div className="w-8 h-8 rounded-full bg-emerald-500/30 border border-emerald-400 flex items-center justify-center text-emerald-300 shrink-0">
                            <CheckCircle2 size={20} className="text-emerald-400" />
                          </div>
                          <div>
                            <span className="block text-emerald-300 text-sm font-black">
                              🎉 Spot On! Correct Answer
                            </span>
                            <span className="text-[11px] font-normal text-emerald-200/90">
                              Option {optionLetters[selectedOption]} is the verified CBSE answer.
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-8 h-8 rounded-full bg-rose-500/30 border border-rose-400 flex items-center justify-center text-rose-300 shrink-0">
                            <XCircle size={20} className="text-rose-400" />
                          </div>
                          <div>
                            <span className="block text-rose-300 text-sm font-black">
                              ❌ Incorrect Option
                            </span>
                            <span className="text-[11px] font-normal text-rose-200/90">
                              Correct answer is Option {optionLetters[currentQ.correctIndex]}:{' '}
                              <strong className="underline text-cyan-300">
                                {currentQ.options[currentQ.correctIndex]}
                              </strong>
                            </span>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="shrink-0 text-right pl-2">
                      <span className="text-[10px] uppercase font-extrabold text-cyan-300 block">
                        Score
                      </span>
                      <span className="text-sm font-black text-white">
                        {score} / {currentIndex + 1}
                      </span>
                    </div>
                  </div>

                  {/* Concept & NCERT Solution Breakdown */}
                  <div className="bg-[#0a1129] border border-purple-500/50 rounded-2xl p-4 shadow-md space-y-2">
                    <div className="flex items-center justify-between border-b border-purple-800/40 pb-2">
                      <div className="flex items-center space-x-2 font-extrabold text-cyan-300 text-xs">
                        <Lightbulb size={16} className="text-amber-400" />
                        <span>💡 Concept & NCERT Solution Breakdown:</span>
                      </div>
                      <button
                        onClick={() => playAudio(currentQ.explanation)}
                        className="p-1 bg-purple-900/60 hover:bg-cyan-500 hover:text-black rounded text-cyan-300 transition text-[10px] font-bold flex items-center space-x-1 cursor-pointer"
                        title="Listen to explanation"
                      >
                        <Volume2 size={13} />
                        <span>Listen</span>
                      </button>
                    </div>

                    <p className="text-xs text-purple-100 leading-relaxed font-medium">
                      {currentQ.explanation}
                    </p>

                    {currentQ.ncertRef && (
                      <div className="pt-1.5 flex items-center space-x-1 text-[11px] text-amber-300/90 font-bold">
                        <BookOpen size={13} className="text-amber-400" />
                        <span>Reference: {currentQ.ncertRef}</span>
                      </div>
                    )}
                  </div>

                  {/* Sleek Next Button */}
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-purple-300 font-semibold">
                      Question {currentIndex + 1} of {quizData.questions.length}
                    </span>
                    <button
                      id="btn-next-quiz-question"
                      onClick={handleNext}
                      className="py-2.5 px-6 bg-gradient-to-r from-cyan-500 via-purple-600 to-fuchsia-500 hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-xl transition flex items-center space-x-2 cursor-pointer"
                    >
                      <span>
                        {currentIndex + 1 < quizData.questions.length
                          ? 'Next Question ➔'
                          : 'View Scorecard 🏆'}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : isCompleted && quizData ? (
            /* END-OF-QUIZ SCORECARD & PERFORMANCE AUDIT */
            <div className="text-center py-5 animate-in zoom-in-95 duration-200 space-y-4">
              <div className="w-20 h-20 bg-gradient-to-tr from-cyan-400 via-purple-600 to-fuchsia-500 rounded-full flex items-center justify-center mx-auto text-slate-950 shadow-2xl ring-4 ring-purple-500/30">
                <Award size={40} />
              </div>

              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-cyan-300 bg-purple-950 px-3 py-1 rounded-full border border-cyan-400/40">
                  Topic Mastery Assessment Completed
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
                  Performance Summary: {quizData.topic}
                </h3>
              </div>

              {/* Radial Accuracy & Scorecard Metrics Box */}
              <div className="p-5 bg-[#0a1129] border-2 border-purple-500/50 rounded-2xl max-w-md mx-auto text-center shadow-xl space-y-3">
                <div className="flex items-center justify-around border-b border-purple-800/40 pb-3">
                  <div>
                    <span className="text-[11px] text-purple-300 block uppercase font-bold">
                      Accuracy Score
                    </span>
                    <span className="text-3xl font-black text-cyan-300">
                      {score} / {quizData.questions.length}
                    </span>
                  </div>
                  <div className="h-10 w-[1px] bg-purple-800/60" />
                  <div>
                    <span className="text-[11px] text-purple-300 block uppercase font-bold">
                      Mastery Gauge
                    </span>
                    <span className="text-3xl font-black text-amber-300">
                      {accuracyPercent}%
                    </span>
                  </div>
                  <div className="h-10 w-[1px] bg-purple-800/60" />
                  <div>
                    <span className="text-[11px] text-purple-300 block uppercase font-bold">
                      Time Elapsed
                    </span>
                    <span className="text-3xl font-black text-purple-200">
                      {timeSpentSeconds}s
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-purple-950 rounded-full h-2.5 overflow-hidden border border-purple-800">
                  <div
                    className="bg-gradient-to-r from-cyan-400 via-purple-500 to-fuchsia-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${accuracyPercent}%` }}
                  />
                </div>

                {/* Performance Evaluation Remarks */}
                <p className="text-xs text-purple-200 font-medium">
                  {accuracyPercent === 100
                    ? '🌟 Perfect 100% Mastery! Outstanding competency across all question formats!'
                    : accuracyPercent >= 80
                    ? '🏆 Excellent performance! Strong conceptual clarity with high retention.'
                    : accuracyPercent >= 60
                    ? '👍 Good understanding! Review the few missed concepts to cement 100% mastery.'
                    : '💪 Helpful practice! Review the step-by-step NCERT solutions below.'}
                </p>

                {/* Strengths & Revision Recommendation Tags */}
                <div className="flex items-center justify-center gap-2 flex-wrap pt-1 text-[11px]">
                  <span className="bg-emerald-950/80 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/40 font-bold">
                    ✓ {accuracyPercent >= 80 ? 'Concepts Solid' : 'Practice Active'}
                  </span>
                  <span className="bg-purple-900/60 text-purple-200 px-2.5 py-0.5 rounded-full border border-purple-700/40 font-bold">
                    ⚡ +10 XP Earned
                  </span>
                  <span className="bg-cyan-950/80 text-cyan-300 px-2.5 py-0.5 rounded-full border border-cyan-500/40 font-bold">
                    📚 Synced to Parent Report
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 justify-center pt-2">
                <button
                  id="btn-retake-quiz"
                  onClick={handleResetQuiz}
                  className="py-2.5 px-4 bg-[#0e183a] hover:bg-purple-900/80 border border-purple-500/40 text-purple-200 hover:text-white text-xs font-bold rounded-xl transition flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95 shadow-md"
                >
                  <RotateCcw size={15} />
                  <span>Retake Quiz</span>
                </button>

                <button
                  id="btn-review-all-explanations"
                  onClick={() => setIsReviewMode(true)}
                  className="py-2.5 px-4 bg-[#0e183a] hover:bg-purple-900/80 border border-purple-500/40 text-cyan-300 hover:text-white text-xs font-bold rounded-xl transition flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95 shadow-md"
                >
                  <BookOpen size={15} />
                  <span>Review All {quizData?.questions?.length || 5} Explanations</span>
                </button>

                <button
                  id="btn-export-quiz-parents"
                  onClick={handleExportToParents}
                  className="py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white text-xs font-black rounded-xl shadow-lg transition flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95"
                >
                  {copiedResult ? <Check size={15} /> : <Mail size={15} />}
                  <span>{copiedResult ? 'Report Copied!' : 'Export Result to Parents'}</span>
                </button>

                <button
                  id="btn-download-quiz-pdf"
                  onClick={handleDownloadQuizPdf}
                  className="py-2.5 px-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:brightness-110 text-white text-xs font-black rounded-xl shadow-lg transition flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95"
                >
                  <Download size={15} />
                  <span>Download Quiz PDF</span>
                </button>

                <button
                  id="btn-back-dashboard"
                  onClick={onClose}
                  className="py-2.5 px-5 bg-gradient-to-r from-cyan-500 via-purple-600 to-fuchsia-500 hover:brightness-110 text-slate-950 text-xs font-black rounded-xl shadow-lg transition flex items-center justify-center space-x-1.5 cursor-pointer active:scale-95"
                >
                  <Check size={15} />
                  <span>Back to Dashboard</span>
                </button>
              </div>
            </div>
          ) : isReviewMode && quizData ? (
            /* REVIEW ALL EXPLANATIONS SCREEN */
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-purple-800/40 pb-2">
                <div className="flex items-center space-x-2">
                  <BookOpen size={16} className="text-cyan-400" />
                  <h4 className="text-sm font-extrabold text-white">
                    Review All Explanations: {quizData.topic}
                  </h4>
                </div>
                <button
                  onClick={() => setIsReviewMode(false)}
                  className="text-xs text-cyan-300 hover:underline font-bold"
                >
                  Back to Scorecard ➔
                </button>
              </div>

              <div className="space-y-3">
                {quizData.questions.map((q, idx) => {
                  const userChoice = userAnswers[idx];
                  const isUserCorrect = userChoice === q.correctIndex;

                  return (
                    <div
                      key={q.id || idx}
                      className="p-4 rounded-2xl bg-[#0a1129] border border-purple-600/40 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold text-cyan-300">
                          Q{idx + 1}. {q.typeBadge || 'Question'}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            isUserCorrect
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                              : 'bg-rose-950 text-rose-300 border border-rose-500/40'
                          }`}
                        >
                          {isUserCorrect ? '✓ Correct' : '✗ Incorrect'}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-white">{q.question}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                        {q.options.map((opt, oIdx) => (
                          <div
                            key={oIdx}
                            className={`p-2 rounded-lg text-xs flex items-center space-x-2 ${
                              oIdx === q.correctIndex
                                ? 'bg-emerald-950/80 border border-emerald-400 text-emerald-200 font-bold'
                                : oIdx === userChoice
                                ? 'bg-rose-950/80 border border-rose-500 text-rose-200'
                                : 'bg-purple-950/30 text-purple-300'
                            }`}
                          >
                            <span className="font-black">{optionLetters[oIdx]}.</span>
                            <span className="truncate">{opt}</span>
                          </div>
                        ))}
                      </div>

                      <div className="bg-purple-950/60 p-2.5 rounded-xl border border-purple-800/40 mt-1">
                        <p className="text-[11px] text-purple-200 leading-relaxed font-medium">
                          <strong>NCERT Logic:</strong> {q.explanation}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  id="btn-review-download-quiz-pdf"
                  onClick={handleDownloadQuizPdf}
                  className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:brightness-110 text-white font-black text-xs rounded-xl shadow-lg transition flex items-center space-x-1.5 cursor-pointer active:scale-95"
                >
                  <Download size={15} />
                  <span>Download Quiz PDF</span>
                </button>
                <button
                  onClick={() => setIsReviewMode(false)}
                  className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 text-slate-950 font-black text-xs rounded-xl shadow cursor-pointer active:scale-95"
                >
                  Back to Scorecard
                </button>
              </div>
            </div>
          ) : (
            /* Initial Welcome State */
            <div className="py-16 text-center text-purple-200 space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-purple-900/40 border border-purple-500/40 flex items-center justify-center mx-auto text-cyan-400 shadow-lg">
                <Sparkles size={32} />
              </div>
              <h3 className="text-base font-extrabold text-white">
                Enter any NCERT Chapter or Concept Above!
              </h3>
              <p className="text-xs text-purple-300/80 max-w-md mx-auto">
                Type any chapter from {selectedSubject} ({selectedGrade}) to start an instant
                5-question CBSE competency assessment with step-by-step explanations and score audit.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
