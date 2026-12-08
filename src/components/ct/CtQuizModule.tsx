import React, { useState } from 'react';
import { CBSE_CT_TOPICS, CtTopic, ALL_CBSE_GRADES } from '../../data/cbseCurriculumData';
import { useGamification } from '../../context/GamificationContext';
import {
  Sparkles,
  HelpCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  Flame,
  ArrowRight,
  Brain,
  Zap,
  AlertCircle,
  RefreshCw,
  Info,
  BookOpen
} from 'lucide-react';

interface CtQuizModuleProps {
  selectedGrade?: string;
  targetGrade?: string;
  onRecordProgress?: (topicId: string, type: 'quiz', scorePct: number) => void;
  onSelectReviewTopic?: (topicId: string) => void;
  onSaveToNotes?: (title: string, content: string, category: string, grade: string) => void;
}

interface QuizQuestionItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  cbseTag: string;
  topicTitle?: string;
  topicId?: string;
}

export const CtQuizModule: React.FC<CtQuizModuleProps> = ({
  selectedGrade,
  targetGrade,
  onRecordProgress,
  onSelectReviewTopic,
  onSaveToNotes
}) => {
  const { addQuizCompletionXp } = useGamification();
  const [activeGrade, setActiveGrade] = useState<string>(selectedGrade || targetGrade || 'Class 10');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');

  const getFilteredQuestions = (): QuizQuestionItem[] => {
    const list: QuizQuestionItem[] = [];
    const gradeTopics = CBSE_CT_TOPICS.filter(t => t.grade === activeGrade);

    gradeTopics.forEach(topic => {
      if (selectedTopicId === 'all' || selectedTopicId === topic.id) {
        topic.quizQuestions.forEach(q => {
          list.push({
            ...q,
            topicTitle: topic.title,
            topicId: topic.id
          });
        });
      }
    });

    if (list.length === 0 && CBSE_CT_TOPICS.length > 0) {
      CBSE_CT_TOPICS.forEach(topic => {
        topic.quizQuestions.forEach(q => {
          list.push({
            ...q,
            topicTitle: topic.title,
            topicId: topic.id
          });
        });
      });
    }

    return list;
  };

  const [questions, setQuestions] = useState<QuizQuestionItem[]>(getFilteredQuestions);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [isQuizCompleted, setIsQuizCompleted] = useState<boolean>(false);
  const [isGeneratingAiQuiz, setIsGeneratingAiQuiz] = useState<boolean>(false);

  const currentQ = questions[currentIndex] || questions[0];

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedAnswer(idx);
    setIsAnswered(true);

    const isCorrect = idx === currentQ.correctIndex;
    if (isCorrect) {
      setScore(prev => prev + 1);
      setStreak(prev => prev + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setIsQuizCompleted(true);
      const finalScore = score + (selectedAnswer === currentQ?.correctIndex ? 1 : 0);
      const finalScorePct = Math.round((finalScore / questions.length) * 100);
      addQuizCompletionXp(questions.length, finalScore, currentQ?.topicTitle || 'CT Quiz');
      if (onRecordProgress && currentQ?.topicId) {
        onRecordProgress(currentQ.topicId, 'quiz', finalScorePct);
      }
    }
  };

  const handleResetQuiz = () => {
    setQuestions(getFilteredQuestions());
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    setStreak(0);
    setIsQuizCompleted(false);
  };

  const handleGenerateAiQuiz = async () => {
    setIsGeneratingAiQuiz(true);
    try {
      const response = await fetch('/api/computational-thinking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: `CBSE ${activeGrade} Computational Thinking & AI Code 417 Practice MCQ Questions`,
          mode: 'core_topic',
          grade: activeGrade
        })
      });

      if (response.ok) {
        const data = await response.json();
        // Fallback refresh
        setQuestions(getFilteredQuestions());
      }
    } catch (e) {
      console.warn('AI Quiz fetch note:', e);
    } finally {
      setIsGeneratingAiQuiz(false);
    }
  };

  const gradeTopics = CBSE_CT_TOPICS.filter(t => t.grade === activeGrade);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-3xl text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 bg-white/20 text-white text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider">
              <Award size={13} className="text-yellow-200" />
              <span>CBSE Competency Practice Quiz</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Dynamic CBSE MCQ & Practice Quiz 📝
            </h2>
            <p className="text-xs sm:text-sm text-amber-100 max-w-2xl">
              100% CBSE-aligned multiple-choice questions with instant step-by-step explanations, streak counters, and board exam tags.
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-md px-3.5 py-1.5 rounded-2xl">
              <Flame className="text-yellow-300 fill-yellow-300" size={18} />
              <span className="text-xs font-black">{streak} Streak</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-md px-3.5 py-1.5 rounded-2xl">
              <span className="text-xs font-black">Score: {score} / {questions.length}</span>
            </div>
          </div>
        </div>

        {/* Grade & Topic Selectors */}
        <div className="flex flex-wrap items-center gap-3 mt-5 pt-4 border-t border-white/20">
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 max-w-full">
            {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'].map(g => (
              <button
                key={g}
                onClick={() => {
                  setActiveGrade(g);
                  setSelectedTopicId('all');
                  setQuestions(getFilteredQuestions());
                  setCurrentIndex(0);
                  setSelectedAnswer(null);
                  setIsAnswered(false);
                  setScore(0);
                  setStreak(0);
                  setIsQuizCompleted(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  activeGrade === g
                    ? 'bg-white text-orange-600 shadow-md font-black'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quiz Body */}
      {!isQuizCompleted && currentQ ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
          {/* Question Header */}
          <div className="flex items-center justify-between gap-4 text-xs font-bold text-slate-500 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 rounded-lg font-mono">
                {currentQ.cbseTag}
              </span>
              <span>•</span>
              <span className="truncate max-w-[200px] sm:max-w-md">{currentQ.topicTitle}</span>
            </div>
            <span>Question {currentIndex + 1} of {questions.length}</span>
          </div>

          {/* Question Text */}
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
            {currentQ.question}
          </h3>

          {/* Options */}
          <div className="space-y-3">
            {currentQ.options.map((option, idx) => {
              const isSelected = selectedAnswer === idx;
              const isCorrect = idx === currentQ.correctIndex;

              let style = 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-amber-400';
              if (isAnswered) {
                if (isCorrect) {
                  style = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-400';
                } else if (isSelected) {
                  style = 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
                } else {
                  style = 'opacity-60 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700';
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  disabled={isAnswered}
                  className={`w-full p-4 rounded-2xl border text-left text-xs sm:text-sm font-medium transition flex items-center justify-between gap-3 ${style}`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="w-6 h-6 rounded-full border border-slate-300 dark:border-slate-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{option}</span>
                  </div>

                  {isAnswered && (
                    <div>
                      {isCorrect && <CheckCircle2 className="text-emerald-600" size={18} />}
                      {isSelected && !isCorrect && <XCircle className="text-rose-600" size={18} />}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation Box */}
          {isAnswered && (
            <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-800 space-y-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                <Info size={14} />
                <span>CBSE Explanation & Marking Scheme</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {currentQ.explanation}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={handleResetQuiz}
              className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Restart Quiz"
            >
              <RotateCcw size={16} />
            </button>

            {isAnswered && (
              <button
                onClick={handleNextQuestion}
                className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-orange-500/20 transition active:scale-95"
              >
                <span>{currentIndex < questions.length - 1 ? 'Next Question' : 'View Results'}</span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Completed Screen */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-6">
          <div className="w-20 h-20 bg-amber-100 dark:bg-amber-950/80 text-amber-600 rounded-full flex items-center justify-center mx-auto text-4xl shadow-lg shadow-amber-500/10">
            🏆
          </div>

          <div className="space-y-1">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              Quiz Completed!
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              You scored <strong className="text-amber-600">{score}</strong> out of <strong className="text-slate-900 dark:text-white">{questions.length}</strong> ({Math.round((score / questions.length) * 100)}%)!
            </p>
          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={handleResetQuiz}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-md transition active:scale-95"
            >
              <RotateCcw size={14} />
              <span>Retry Quiz</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
