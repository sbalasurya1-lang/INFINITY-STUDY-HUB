import React, { useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle, Sparkles, ChevronRight, RotateCcw, Award, Lightbulb, ChevronDown, ChevronUp, Target, Download } from 'lucide-react';
import { generateQuizPdf } from '../lib/pdfUtils';
import { showToast } from '../lib/emailUtils';

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizData {
  topic: string;
  questions: QuizQuestion[];
}

interface InteractiveQuizCardProps {
  quizData: QuizData;
  onAskNewTopic?: () => void;
}

export const InteractiveQuizCard: React.FC<InteractiveQuizCardProps> = ({ quizData, onAskNewTopic }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentQ = quizData.questions[currentIndex];

  if (!currentQ) return null;

  const handleSelectOption = (index: number) => {
    if (selectedOption !== null) return; // Already selected for this question

    setSelectedOption(index);
    setAnsweredCount((prev) => prev + 1);

    if (index === currentQ.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < quizData.questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      setIsCompleted(true);
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setShowExplanation(false);
    setScore(0);
    setAnsweredCount(0);
    setIsCompleted(false);
  };

  const handleDownloadPdf = () => {
    generateQuizPdf({
      title: `Quiz Assessment: ${quizData.topic}`,
      topic: quizData.topic,
      subject: 'Subject Assessment',
      grade: 'Class 10',
      score,
      questions: quizData.questions.map((q) => ({
        id: q.id,
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      })),
    });
    showToast('📥 Downloading Topic Quiz PDF with Answer Key & Explanations!');
  };

  const optionLetters = ['A', 'B', 'C', 'D'];

  return (
    <div className="my-4 w-full bg-gradient-to-br from-[#0f1733] via-[#0b122a] to-[#090f22] border-2 border-purple-500/50 rounded-2xl p-4 sm:p-6 text-white shadow-2xl overflow-hidden relative">
      {/* Ambient background glow */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-4 border-b border-purple-800/50 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 p-0.5 shadow-lg flex items-center justify-center">
            <div className="w-full h-full bg-[#0c142c] rounded-[10px] flex items-center justify-center text-amber-300">
              <Sparkles size={18} />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-400/40">
                Interactive Quiz Engine
              </span>
            </div>
            <h4 className="text-sm sm:text-base font-extrabold text-white truncate max-w-[200px] sm:max-w-md mt-0.5">
              {quizData.topic || 'Topic Knowledge Check'}
            </h4>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {!isCompleted && (
            <span className="text-xs font-black text-amber-300 bg-purple-900/80 px-3 py-1 rounded-full border border-purple-500/50 shadow">
              Q{currentIndex + 1} / {quizData.questions.length}
            </span>
          )}
          <button
            onClick={handleDownloadPdf}
            className="p-1.5 bg-cyan-950/80 hover:bg-cyan-600 text-cyan-300 hover:text-slate-950 rounded-lg border border-cyan-500/40 transition text-xs font-bold flex items-center space-x-1 cursor-pointer"
            title="Download Quiz PDF with Answer Key"
          >
            <Download size={14} />
            <span className="hidden sm:inline">PDF</span>
          </button>
          {onAskNewTopic && (
            <button
              onClick={onAskNewTopic}
              className="p-1.5 bg-purple-900/60 hover:bg-purple-800 text-purple-200 hover:text-white rounded-lg border border-purple-500/30 transition text-xs font-semibold flex items-center space-x-1"
              title="Select another topic for quiz"
            >
              <Target size={14} className="text-amber-400" />
              <span className="hidden sm:inline">Change Topic</span>
            </button>
          )}
        </div>
      </div>

      {!isCompleted ? (
        <div>
          {/* Progress bar */}
          <div className="w-full bg-purple-950/90 rounded-full h-2 mb-5 overflow-hidden border border-purple-800/40 shadow-inner">
            <div
              className="bg-gradient-to-r from-purple-500 via-indigo-400 to-amber-400 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / quizData.questions.length) * 100}%` }}
            />
          </div>

          {/* Question Box */}
          <div className="mb-5 bg-[#131e42]/80 p-4 rounded-xl border border-purple-600/40 shadow-md">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300 block mb-1">
              Question {currentIndex + 1}:
            </span>
            <h5 className="text-sm sm:text-base font-bold text-white leading-snug">
              {currentQ.question}
            </h5>
          </div>

          {/* Answer Options Grid */}
          <div className="space-y-2.5 mb-5">
            {currentQ.options.map((optionText, optIdx) => {
              const isChosen = selectedOption === optIdx;
              const isCorrectOpt = optIdx === currentQ.correctIndex;
              const hasAnswered = selectedOption !== null;

              let btnStyle = 'bg-[#121b39] border-purple-700/50 text-purple-100 hover:bg-purple-900/60 hover:border-purple-400';
              let badgeStyle = 'bg-purple-900/80 text-purple-300 border-purple-700/50';

              if (hasAnswered) {
                if (isCorrectOpt) {
                  btnStyle = 'bg-gradient-to-r from-emerald-950 via-emerald-900/90 to-emerald-950 border-2 border-emerald-400 text-emerald-100 font-bold shadow-lg shadow-emerald-950/70 ring-2 ring-emerald-400/40 animate-in fade-in duration-200';
                  badgeStyle = 'bg-emerald-500 text-black border-emerald-300 font-extrabold';
                } else if (isChosen && !isCorrectOpt) {
                  btnStyle = 'bg-gradient-to-r from-rose-950 via-rose-900/90 to-rose-950 border-2 border-rose-500 text-rose-100 font-bold shadow-lg shadow-rose-950/70 ring-2 ring-rose-500/40';
                  badgeStyle = 'bg-rose-500 text-white border-rose-300 font-extrabold';
                } else {
                  btnStyle = 'bg-[#0f162f]/40 border-purple-950 text-purple-400/50 opacity-50';
                  badgeStyle = 'bg-purple-950 text-purple-500/50 border-purple-950';
                }
              }

              return (
                <button
                  key={optIdx}
                  onClick={() => handleSelectOption(optIdx)}
                  disabled={hasAnswered}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all duration-200 flex items-center justify-between group ${btnStyle}`}
                >
                  <div className="flex items-center space-x-3 min-w-0 pr-2">
                    <span className={`w-7 h-7 rounded-lg border text-xs flex items-center justify-center shrink-0 shadow ${badgeStyle}`}>
                      {optionLetters[optIdx] || optIdx + 1}
                    </span>
                    <span className="font-semibold leading-normal">{optionText}</span>
                  </div>

                  {hasAnswered && (
                    <div className="shrink-0 ml-2">
                      {isCorrectOpt && (
                        <div className="flex items-center space-x-1.5 bg-emerald-900/80 text-emerald-300 border border-emerald-400/60 px-2.5 py-1 rounded-lg text-xs font-extrabold shadow">
                          <CheckCircle2 size={16} className="text-emerald-400 animate-bounce" />
                          <span>Correct</span>
                        </div>
                      )}
                      {isChosen && !isCorrectOpt && (
                        <div className="flex items-center space-x-1.5 bg-rose-900/80 text-rose-300 border border-rose-500/60 px-2.5 py-1 rounded-lg text-xs font-extrabold shadow">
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

          {/* Visual Answer Feedback Banner */}
          {selectedOption !== null && (
            <div className="space-y-3 mb-5 animate-in fade-in slide-in-from-top-2 duration-300">
              <div
                className={`p-3.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold flex items-center justify-between shadow-lg ${
                  selectedOption === currentQ.correctIndex
                    ? 'bg-gradient-to-r from-emerald-950 via-[#0a2f1d] to-emerald-950 border-emerald-400 text-emerald-200 shadow-emerald-950/60 ring-1 ring-emerald-400/40'
                    : 'bg-gradient-to-r from-rose-950 via-[#330a17] to-rose-950 border-rose-500 text-rose-200 shadow-rose-950/60 ring-1 ring-rose-500/40'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  {selectedOption === currentQ.correctIndex ? (
                    <>
                      <div className="w-7 h-7 rounded-full bg-emerald-500/30 border border-emerald-400 flex items-center justify-center text-emerald-300 shrink-0">
                        <CheckCircle2 size={20} className="text-emerald-400" />
                      </div>
                      <div>
                        <span className="block text-emerald-300 text-sm">🎉 Excellent! Spot on!</span>
                        <span className="text-[11px] font-normal text-emerald-200/90">
                          You picked option {optionLetters[selectedOption]} correctly!
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-7 h-7 rounded-full bg-rose-500/30 border border-rose-400 flex items-center justify-center text-rose-300 shrink-0">
                        <XCircle size={20} className="text-rose-400" />
                      </div>
                      <div>
                        <span className="block text-rose-300 text-sm">❌ Incorrect Answer</span>
                        <span className="text-[11px] font-normal text-rose-200/90">
                          The correct answer is Option {optionLetters[currentQ.correctIndex]}:{' '}
                          <strong className="underline font-bold text-amber-300">
                            {currentQ.options[currentQ.correctIndex]}
                          </strong>
                        </span>
                      </div>
                    </>
                  )}
                </div>

                <div className="shrink-0 text-right">
                  <span className="text-[10px] uppercase font-extrabold text-amber-300 block">Current Score</span>
                  <span className="text-base font-black text-white">{score} / {answeredCount}</span>
                </div>
              </div>

              {/* Toggle Step-by-step Explanation Box */}
              <div>
                <button
                  onClick={() => setShowExplanation(!showExplanation)}
                  className="w-full py-2.5 px-3.5 bg-purple-900/50 hover:bg-purple-900/80 border border-purple-500/50 text-purple-200 rounded-xl text-xs font-extrabold transition flex items-center justify-between shadow"
                >
                  <div className="flex items-center space-x-2">
                    <Lightbulb size={16} className="text-amber-400" />
                    <span>{showExplanation ? 'Hide Step-by-Step Explanation' : '💡 View Detailed Step-by-Step Explanation'}</span>
                  </div>
                  {showExplanation ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>

                {showExplanation && (
                  <div className="mt-2 p-4 bg-[#141f43] border border-purple-500/40 rounded-xl text-xs text-purple-100 leading-relaxed animate-in slide-in-from-top-1 duration-200 shadow-inner">
                    <div className="flex items-center space-x-1.5 font-extrabold text-amber-300 mb-1.5 border-b border-purple-800/40 pb-1">
                      <Sparkles size={14} />
                      <span>AI Teacher Explanation:</span>
                    </div>
                    <p className="text-purple-100/90 leading-normal">{currentQ.explanation}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Next Question Control */}
          {selectedOption !== null && (
            <div className="flex items-center justify-between pt-2 border-t border-purple-900/50">
              <span className="text-xs text-purple-300 font-semibold">
                Question {currentIndex + 1} of {quizData.questions.length}
              </span>
              <button
                onClick={handleNext}
                className="py-2.5 px-5 bg-gradient-to-r from-purple-600 via-indigo-600 to-amber-500 hover:from-purple-500 hover:to-amber-400 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-xl transition flex items-center space-x-2 cursor-pointer"
              >
                <span>{currentIndex + 1 < quizData.questions.length ? 'Next Question' : 'View Final Score'}</span>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Quiz Completed Final Score Board */
        <div className="text-center py-6 animate-in zoom-in-95 duration-200">
          <div className="w-20 h-20 bg-gradient-to-tr from-purple-600 via-indigo-600 to-amber-400 rounded-full flex items-center justify-center mx-auto mb-3 text-white shadow-2xl shadow-purple-950/80 ring-4 ring-purple-500/30">
            <Award size={42} />
          </div>

          <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300 bg-amber-950/80 px-3 py-1 rounded-full border border-amber-400/40">
            Topic Quiz Completed!
          </span>
          <h4 className="text-2xl font-black text-white mt-2 mb-2">
            Performance Summary on {quizData.topic}! 🏆
          </h4>

          <div className="p-5 bg-[#131e42] border-2 border-purple-500/50 rounded-2xl max-w-sm mx-auto mb-6 text-center shadow-xl">
            <span className="text-xs text-purple-300 block mb-1 uppercase font-bold tracking-wider">Your Total Score:</span>
            <span className="text-4xl font-black text-amber-300">
              {score} / {quizData.questions.length}
            </span>
            <div className="w-full bg-purple-950 rounded-full h-2 my-3 border border-purple-800">
              <div
                className="bg-amber-400 h-2 rounded-full"
                style={{ width: `${(score / quizData.questions.length) * 100}%` }}
              />
            </div>
            <p className="text-xs text-purple-200 mt-2 font-medium">
              {score === quizData.questions.length
                ? '🌟 Perfect Score! You have mastered this topic completely!'
                : score >= quizData.questions.length / 2
                ? '👍 Great job! You have a solid grasp of this concept.'
                : '💪 Good practice! Review the step-by-step explanations to build stronger understanding.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={handleReset}
              className="py-2.5 px-4 bg-[#152044] hover:bg-purple-900/70 border border-purple-500/40 text-purple-200 text-xs font-bold rounded-xl transition flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <RotateCcw size={15} />
              <span>Retake This Quiz</span>
            </button>
            <button
              onClick={handleDownloadPdf}
              className="py-2.5 px-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:brightness-110 text-white text-xs font-extrabold rounded-xl shadow-lg transition flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Download size={15} />
              <span>Download Quiz PDF</span>
            </button>
            {onAskNewTopic && (
              <button
                onClick={onAskNewTopic}
                className="py-2.5 px-5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-extrabold rounded-xl shadow-lg transition flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Target size={15} className="text-amber-300" />
                <span>🎯 Select New Topic Quiz</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

