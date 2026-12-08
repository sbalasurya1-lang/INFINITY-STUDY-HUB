import React, { useState } from 'react';
import { CLASS_10_CASE_STUDIES, CaseStudy } from '../../data/cbseCurriculumData';
import { CtCodePlayground } from './CtCodePlayground';
import {
  Sparkles,
  Layers,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Zap,
  Play,
  RotateCcw,
  ShieldCheck,
  Clock,
  Database,
  Flame,
  Info,
  Check,
  Globe,
  Sliders,
  Target
} from 'lucide-react';

interface CtClass10CaseStudiesProps {
  onSaveToNotes?: (title: string, content: string, subject: string, grade?: string) => void;
  onRecordProgress?: (topicId: string, type: 'study' | 'code' | 'quiz') => void;
}

export const CtClass10CaseStudies: React.FC<CtClass10CaseStudiesProps> = ({
  onSaveToNotes,
  onRecordProgress
}) => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(CLASS_10_CASE_STUDIES[0].id);
  const activeCase = CLASS_10_CASE_STUDIES.find(c => c.id === selectedCaseId) || CLASS_10_CASE_STUDIES[0];

  // -------------------------------------------------------------------
  // 1. Binary vs Linear Search Interactive Simulator State
  // -------------------------------------------------------------------
  const sampleArray = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 81, 93, 104, 115, 128, 140];
  const [searchTarget, setSearchTarget] = useState<number>(104);
  const [linearStep, setLinearStep] = useState<number>(-1);
  const [binaryLow, setBinaryLow] = useState<number>(0);
  const [binaryHigh, setBinaryHigh] = useState<number>(sampleArray.length - 1);
  const [binaryMid, setBinaryMid] = useState<number>(-1);
  const [binaryFound, setBinaryFound] = useState<boolean>(false);
  const [searchComparisons, setSearchComparisons] = useState<number>(0);
  const [searchLog, setSearchLog] = useState<string[]>([]);

  const handleResetSearch = () => {
    setLinearStep(-1);
    setBinaryLow(0);
    setBinaryHigh(sampleArray.length - 1);
    setBinaryMid(-1);
    setBinaryFound(false);
    setSearchComparisons(0);
    setSearchLog([]);
  };

  const handleStepLinearSearch = () => {
    const nextStep = linearStep + 1;
    if (nextStep >= sampleArray.length) {
      setSearchLog(prev => [...prev, `End of array reached. Item ${searchTarget} not found.`]);
      return;
    }
    setLinearStep(nextStep);
    setSearchComparisons(nextStep + 1);
    const currentVal = sampleArray[nextStep];
    if (currentVal === searchTarget) {
      setSearchLog(prev => [...prev, `🎯 Step ${nextStep + 1}: Index [${nextStep}] has value ${currentVal} == Target ${searchTarget}! Found in ${nextStep + 1} steps!`]);
      if (onRecordProgress) onRecordProgress(activeCase.id, 'study');
    } else {
      setSearchLog(prev => [...prev, `Step ${nextStep + 1}: Index [${nextStep}] has value ${currentVal} != ${searchTarget}. Moving next...`]);
    }
  };

  const handleStepBinarySearch = () => {
    if (binaryLow > binaryHigh || binaryFound) return;
    const mid = Math.floor((binaryLow + binaryHigh) / 2);
    setBinaryMid(mid);
    const midVal = sampleArray[mid];
    const newCount = searchComparisons + 1;
    setSearchComparisons(newCount);

    if (midVal === searchTarget) {
      setBinaryFound(true);
      setSearchLog(prev => [
        ...prev,
        `🎯 Comparison #${newCount}: Mid index [${mid}] has value ${midVal} == ${searchTarget}! FOUND in only ${newCount} steps! (O(log n))`
      ]);
      if (onRecordProgress) onRecordProgress(activeCase.id, 'study');
    } else if (midVal < searchTarget) {
      setSearchLog(prev => [
        ...prev,
        `Comparison #${newCount}: Mid [${mid}] value ${midVal} < ${searchTarget}. Discard left half [${binaryLow}..${mid}]. Search right half [${mid + 1}..${binaryHigh}].`
      ]);
      setBinaryLow(mid + 1);
    } else {
      setSearchLog(prev => [
        ...prev,
        `Comparison #${newCount}: Mid [${mid}] value ${midVal} > ${searchTarget}. Discard right half [${mid}..${binaryHigh}]. Search left half [${binaryLow}..${mid - 1}].`
      ]);
      setBinaryHigh(mid - 1);
    }
  };

  // -------------------------------------------------------------------
  // 2. Stack vs Queue Interactive Simulator State
  // -------------------------------------------------------------------
  const [stackItems, setStackItems] = useState<string[]>([
    'https://cbseacademic.nic.in',
    'https://infinitystudy.hub',
    'https://ncert.nic.in'
  ]);
  const [newStackInput, setNewStackInput] = useState<string>('');
  const [sqLog, setSqLog] = useState<string>('Stack (LIFO Principle) ready for operations.');

  const handlePushStack = () => {
    const val = newStackInput.trim() || `Page_${Date.now().toString().slice(-4)}`;
    setStackItems(prev => [...prev, val]);
    setNewStackInput('');
    setSqLog(`[Stack PUSH] + Added '${val}' on top of the Stack (LIFO).`);
    if (onRecordProgress) onRecordProgress(activeCase.id, 'study');
  };

  const handlePopStack = () => {
    if (stackItems.length === 0) {
      setSqLog(`[Stack UNDERFLOW] Cannot POP! Stack is empty.`);
      return;
    }
    const popped = stackItems[stackItems.length - 1];
    setStackItems(prev => prev.slice(0, -1));
    setSqLog(`[Stack POP] - Removed '${popped}' from top of Stack (LIFO Back button).`);
  };

  // -------------------------------------------------------------------
  // 3. Sorting Algorithms Simulator State
  // -------------------------------------------------------------------
  const initialSortData = [64, 34, 25, 12, 22, 11, 90];
  const [sortArray, setSortArray] = useState<number[]>([...initialSortData]);
  const [sortPass, setSortPass] = useState<number>(0);
  const [sortStats, setSortStats] = useState<{ comparisons: number; swaps: number }>({ comparisons: 0, swaps: 0 });
  const [sortLog, setSortLog] = useState<string[]>(['Click "Next Pass" to see step-by-step element bubbles!']);

  const handleStepBubbleSort = () => {
    const arr = [...sortArray];
    const n = arr.length;
    let comps = sortStats.comparisons;
    let swaps = sortStats.swaps;

    if (sortPass >= n - 1) {
      setSortLog(prev => [...prev, '🎉 Sorting Complete! Entire array is sorted in ascending order.']);
      return;
    }

    const currentI = sortPass;
    const passChanges: string[] = [];

    for (let j = 0; j < n - currentI - 1; j++) {
      comps++;
      if (arr[j] > arr[j + 1]) {
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        swaps++;
        passChanges.push(`Swapped (${arr[j+1]} > ${arr[j]})`);
      }
    }

    setSortArray(arr);
    setSortPass(prev => prev + 1);
    setSortStats({ comparisons: comps, swaps: swaps });
    setSortLog(prev => [
      ...prev,
      `Pass ${currentI + 1}: Element [${arr[n - currentI - 1]}] placed in final sorted position. (${passChanges.length} swaps)`
    ]);
    if (onRecordProgress) onRecordProgress(activeCase.id, 'study');
  };

  const handleResetSort = () => {
    setSortArray([...initialSortData]);
    setSortPass(0);
    setSortStats({ comparisons: 0, swaps: 0 });
    setSortLog(['Reset array to initial state: [64, 34, 25, 12, 22, 11, 90]']);
  };

  // -------------------------------------------------------------------
  // 4. AI Project Cycle & 4Ws Canvas Simulator State
  // -------------------------------------------------------------------
  const [whoText, setWhoText] = useState<string>('CBSE Class 10 Students');
  const [whatText, setWhatText] = useState<string>('Difficulty clearing complex coding & science doubts at home');
  const [whereText, setWhereText] = useState<string>('Home self-study environments');
  const [whyText, setWhyText] = useState<string>('Instant 24/7 step-by-step guidance without direct answers');
  const [canvasGenerated, setCanvasGenerated] = useState<boolean>(true);

  // -------------------------------------------------------------------
  // 5. NLP & Confusion Matrix Metrics Simulator State
  // -------------------------------------------------------------------
  const [tp, setTp] = useState<number>(85);
  const [tn, setTn] = useState<number>(90);
  const [fp, setFp] = useState<number>(10);
  const [fn, setFn] = useState<number>(15);

  const accuracy = ((tp + tn) / (tp + tn + fp + fn || 1)) * 100;
  const precision = (tp / (tp + fp || 1)) * 100;
  const recall = (tp / (tp + fn || 1)) * 100;
  const f1 = (2 * (precision / 100) * (recall / 100)) / ((precision / 100) + (recall / 100) || 1);

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-900 border border-purple-800/50 p-6 rounded-3xl shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 bg-amber-400/20 text-amber-300 text-xs font-black px-3.5 py-1 rounded-full border border-amber-400/30 uppercase tracking-wider">
              <Sparkles size={13} />
              <span>CBSE Class 10 Advanced Case Studies Lab</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Official CBSE Curriculum Deep-Dive Scenarios 🎓
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/80 max-w-3xl leading-relaxed">
              Interactive visual laboratories covering Binary Search vs Linear Search, Stacks (LIFO), Sorting Algorithms, 
              CBSE AI Project Cycle (4Ws Canvas), and NLP Text Normalization with Confusion Matrix Evaluation.
            </p>
          </div>

          {onSaveToNotes && (
            <button
              onClick={() => {
                onSaveToNotes(
                  `Class 10 Case Study: ${activeCase.shortTitle}`,
                  `# ${activeCase.title}\n\n**Real-World Application:** ${activeCase.realWorldApplication}\n\n**Python Code:**\n\`\`\`python\n${activeCase.pythonCode}\n\`\`\`\n\n**Exam Tips:**\n${activeCase.examTips.map(t => `- ${t}`).join('\n')}`,
                  'Computational Thinking'
                );
              }}
              className="px-4 py-2 bg-purple-800/60 hover:bg-purple-700 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 border border-purple-600/50 shadow-md transition active:scale-95"
            >
              <BookOpen size={14} />
              <span>Save Case Study to Notes</span>
            </button>
          )}
        </div>

        {/* 5 Case Studies Switcher Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mt-5 pt-4 border-t border-purple-800/40">
          {CLASS_10_CASE_STUDIES.map((c, index) => {
            const isSelected = c.id === selectedCaseId;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCaseId(c.id)}
                className={`p-3 rounded-xl text-left transition relative border ${
                  isSelected
                    ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white border-amber-300 shadow-lg shadow-amber-950/50 scale-[1.02]'
                    : 'bg-slate-900/80 hover:bg-purple-950 text-purple-200 border-purple-900/50'
                }`}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-base">{c.icon}</span>
                  <span className="text-[10px] font-mono font-bold opacity-80">CASE #{index + 1}</span>
                </div>
                <div className="font-bold text-xs line-clamp-1">{c.shortTitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Case Study Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Simulator */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-black uppercase text-purple-600 dark:text-purple-400 tracking-wider">
                  Interactive Lab Simulator
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {activeCase.title}
                </h3>
              </div>
              <span className="text-2xl">{activeCase.icon}</span>
            </div>

            {/* SIMULATOR 1: BINARY VS LINEAR */}
            {activeCase.interactiveType === 'binary_vs_linear' && (
              <div className="space-y-4">
                <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-between text-xs">
                  <div className="font-mono font-bold text-slate-700 dark:text-slate-300">
                    Sorted Array (16 items) | Target: <strong>{searchTarget}</strong>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleStepLinearSearch}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition active:scale-95"
                    >
                      Step Linear
                    </button>
                    <button
                      onClick={handleStepBinarySearch}
                      disabled={binaryFound}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white rounded-xl font-bold transition active:scale-95"
                    >
                      Step Binary
                    </button>
                    <button
                      onClick={handleResetSearch}
                      className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      title="Reset Search"
                    >
                      <RotateCcw size={16} />
                    </button>
                  </div>
                </div>

                {/* Array Visualization */}
                <div className="grid grid-cols-8 sm:grid-cols-16 gap-1 p-3 bg-slate-950 rounded-2xl overflow-x-auto">
                  {sampleArray.map((val, idx) => {
                    const isLinear = linearStep === idx;
                    const isMid = binaryMid === idx;
                    const inBinaryRange = idx >= binaryLow && idx <= binaryHigh;
                    const isMatch = val === searchTarget && (isLinear || (isMid && binaryFound));

                    let bg = 'bg-slate-800 text-slate-400';
                    if (isMatch) bg = 'bg-emerald-500 text-white font-black animate-bounce';
                    else if (isMid) bg = 'bg-amber-500 text-white font-bold ring-2 ring-amber-300';
                    else if (isLinear) bg = 'bg-blue-500 text-white font-bold';
                    else if (inBinaryRange) bg = 'bg-slate-700 text-white';

                    return (
                      <div
                        key={idx}
                        className={`h-12 rounded-xl flex flex-col items-center justify-center font-mono text-[11px] transition ${bg}`}
                      >
                        <span>{val}</span>
                        <span className="text-[8px] opacity-60">[{idx}]</span>
                      </div>
                    );
                  })}
                </div>

                {/* Step Log */}
                <div className="p-3 bg-slate-950 text-slate-300 font-mono text-xs rounded-2xl max-h-36 overflow-y-auto space-y-1">
                  {searchLog.length === 0 ? (
                    <div className="text-slate-500">Click Step Linear or Step Binary to begin tracing...</div>
                  ) : (
                    searchLog.map((log, i) => <div key={i}>{log}</div>)
                  )}
                </div>
              </div>
            )}

            {/* SIMULATOR 2: STACKS LIFO */}
            {activeCase.interactiveType === 'stack_call_history' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={newStackInput}
                    onChange={e => setNewStackInput(e.target.value)}
                    placeholder="Enter URL to navigate or task to push..."
                    className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                  />
                  <button
                    onClick={handlePushStack}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-xs transition active:scale-95"
                  >
                    PUSH (Add Top)
                  </button>
                  <button
                    onClick={handlePopStack}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs transition active:scale-95"
                  >
                    POP (Back Button)
                  </button>
                </div>

                {/* Stack Visualizer */}
                <div className="p-4 bg-slate-950 rounded-2xl flex flex-col-reverse gap-2 min-h-[140px] justify-start border border-slate-800">
                  {stackItems.length === 0 ? (
                    <div className="text-slate-500 text-xs font-mono text-center py-6">
                      [Stack is Empty (Underflow Condition)]
                    </div>
                  ) : (
                    stackItems.map((item, idx) => (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-xl font-mono text-xs flex items-center justify-between transition ${
                          idx === stackItems.length - 1
                            ? 'bg-purple-600 text-white font-bold ring-2 ring-purple-400'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        <span>{item}</span>
                        <span className="text-[10px] uppercase font-bold opacity-80">
                          {idx === stackItems.length - 1 ? 'TOP OF STACK 🥞' : `Slot [${idx}]`}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-3 bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200 font-mono text-xs rounded-xl">
                  {sqLog}
                </div>
              </div>
            )}

            {/* SIMULATOR 3: SORTING */}
            {activeCase.interactiveType === 'sorting_algorithms' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Pass: {sortPass} / {initialSortData.length - 1} | Swaps: {sortStats.swaps}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleStepBubbleSort}
                      className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs transition active:scale-95"
                    >
                      Next Bubble Pass 🫧
                    </button>
                    <button
                      onClick={handleResetSort}
                      className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    >
                      <RotateCcw size={16} />
                    </button>
                  </div>
                </div>

                {/* Bars Visualization */}
                <div className="p-4 bg-slate-950 rounded-2xl flex items-end justify-center space-x-3 h-44">
                  {sortArray.map((val, idx) => (
                    <div key={idx} className="flex flex-col items-center space-y-1">
                      <span className="text-[10px] font-mono text-white">{val}</span>
                      <div
                        style={{ height: `${val * 1.3}px` }}
                        className="w-10 bg-gradient-to-t from-amber-600 to-orange-400 rounded-t-lg transition-all duration-300 flex items-center justify-center text-[10px] font-mono font-bold text-white shadow-md"
                      />
                      <span className="text-[9px] font-mono text-slate-500">[{idx}]</span>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-slate-950 text-slate-300 font-mono text-xs rounded-xl max-h-24 overflow-y-auto">
                  {sortLog.map((log, i) => <div key={i}>{log}</div>)}
                </div>
              </div>
            )}

            {/* SIMULATOR 4: 4Ws PROBLEM SCOPING CANVAS */}
            {activeCase.interactiveType === 'ai_project_cycle' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-800">
                    <span className="text-[11px] font-black text-blue-700 dark:text-blue-300 uppercase">1. Who Canvas (Stakeholders)</span>
                    <input
                      type="text"
                      value={whoText}
                      onChange={e => setWhoText(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-800 rounded-lg text-xs border border-blue-200 dark:border-blue-700"
                    />
                  </div>
                  <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-xl border border-purple-200 dark:border-purple-800">
                    <span className="text-[11px] font-black text-purple-700 dark:text-purple-300 uppercase">2. What Canvas (Problem Nature)</span>
                    <input
                      type="text"
                      value={whatText}
                      onChange={e => setWhatText(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-800 rounded-lg text-xs border border-purple-200 dark:border-purple-700"
                    />
                  </div>
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800">
                    <span className="text-[11px] font-black text-amber-700 dark:text-amber-300 uppercase">3. Where Canvas (Context / Location)</span>
                    <input
                      type="text"
                      value={whereText}
                      onChange={e => setWhereText(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-800 rounded-lg text-xs border border-amber-200 dark:border-amber-700"
                    />
                  </div>
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800">
                    <span className="text-[11px] font-black text-emerald-700 dark:text-emerald-300 uppercase">4. Why Canvas (AI Value)</span>
                    <input
                      type="text"
                      value={whyText}
                      onChange={e => setWhyText(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 bg-white dark:bg-slate-800 rounded-lg text-xs border border-emerald-200 dark:border-emerald-700"
                    />
                  </div>
                </div>

                <div className="p-4 bg-slate-950 text-white rounded-2xl border border-slate-800">
                  <span className="text-[11px] font-black uppercase text-amber-400">CBSE AI Problem Statement Output:</span>
                  <p className="text-xs font-mono mt-1 text-slate-200 leading-relaxed">
                    "Our project addresses <strong>{whoText}</strong> who face <strong>{whatText}</strong> in <strong>{whereText}</strong>. An AI solution is valuable because <strong>{whyText}</strong>."
                  </p>
                </div>
              </div>
            )}

            {/* SIMULATOR 5: NLP & CONFUSION MATRIX */}
            {activeCase.interactiveType === 'nlp_cv_pipeline' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800">
                    <span className="text-[10px] font-bold uppercase text-emerald-700">True Positive (TP)</span>
                    <input
                      type="number"
                      value={tp}
                      onChange={e => setTp(Number(e.target.value))}
                      className="w-full mt-1 font-mono text-sm font-bold bg-white dark:bg-slate-800 p-1.5 rounded-lg border border-emerald-200"
                    />
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-800">
                    <span className="text-[10px] font-bold uppercase text-blue-700">True Negative (TN)</span>
                    <input
                      type="number"
                      value={tn}
                      onChange={e => setTn(Number(e.target.value))}
                      className="w-full mt-1 font-mono text-sm font-bold bg-white dark:bg-slate-800 p-1.5 rounded-lg border border-blue-200"
                    />
                  </div>
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-800">
                    <span className="text-[10px] font-bold uppercase text-rose-700">False Positive (FP)</span>
                    <input
                      type="number"
                      value={fp}
                      onChange={e => setFp(Number(e.target.value))}
                      className="w-full mt-1 font-mono text-sm font-bold bg-white dark:bg-slate-800 p-1.5 rounded-lg border border-rose-200"
                    />
                  </div>
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800">
                    <span className="text-[10px] font-bold uppercase text-amber-700">False Negative (FN)</span>
                    <input
                      type="number"
                      value={fn}
                      onChange={e => setFn(Number(e.target.value))}
                      className="w-full mt-1 font-mono text-sm font-bold bg-white dark:bg-slate-800 p-1.5 rounded-lg border border-amber-200"
                    />
                  </div>
                </div>

                {/* Metrics Results */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-slate-900 text-white rounded-xl text-center">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Accuracy</div>
                    <div className="text-base font-mono font-black text-emerald-400 mt-0.5">{accuracy.toFixed(1)}%</div>
                  </div>
                  <div className="p-3 bg-slate-900 text-white rounded-xl text-center">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Precision</div>
                    <div className="text-base font-mono font-black text-cyan-400 mt-0.5">{precision.toFixed(1)}%</div>
                  </div>
                  <div className="p-3 bg-slate-900 text-white rounded-xl text-center">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Recall</div>
                    <div className="text-base font-mono font-black text-amber-400 mt-0.5">{recall.toFixed(1)}%</div>
                  </div>
                  <div className="p-3 bg-slate-900 text-white rounded-xl text-center">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">F1 Score</div>
                    <div className="text-base font-mono font-black text-purple-400 mt-0.5">{f1.toFixed(3)}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Python Code Snippet */}
          <CtCodePlayground
            initialCode={activeCase.pythonCode}
            defaultOutput={activeCase.expectedOutput}
            topicTitle={activeCase.title}
            exercise={{
              question: activeCase.exerciseQuestion,
              hint: 'Follow the algorithmic steps and return values.',
              starterCode: activeCase.exerciseStarterCode,
              solutionCode: activeCase.exerciseSolution,
              testCases: [{ input: 'Standard', expected: 'Matched', description: 'Evaluates correctness' }]
            }}
          />
        </div>

        {/* Right 1 Col: CBSE Tips & Comparative Analysis */}
        <div className="space-y-6">
          {/* Comparative Analysis */}
          {activeCase.comparativeAnalysis && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
              <span className="text-xs font-black uppercase text-amber-600 tracking-wider">
                Comparative Blueprint
              </span>
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-2xl border border-blue-200 dark:border-blue-800">
                  <div className="font-bold text-xs text-blue-900 dark:text-blue-200">
                    {activeCase.comparativeAnalysis.itemA}
                  </div>
                  <div className="text-[11px] font-mono text-blue-700 dark:text-blue-300 mt-1">
                    {activeCase.comparativeAnalysis.complexityA}
                  </div>
                  <ul className="text-[11px] text-slate-600 dark:text-slate-300 mt-2 space-y-1">
                    {activeCase.comparativeAnalysis.prosA.map((p, i) => (
                      <li key={i}>• {p}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800">
                  <div className="font-bold text-xs text-emerald-900 dark:text-emerald-200">
                    {activeCase.comparativeAnalysis.itemB}
                  </div>
                  <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 mt-1">
                    {activeCase.comparativeAnalysis.complexityB}
                  </div>
                  <ul className="text-[11px] text-slate-600 dark:text-slate-300 mt-2 space-y-1">
                    {activeCase.comparativeAnalysis.prosB.map((p, i) => (
                      <li key={i}>• {p}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* CBSE Board Exam Tips */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
            <div className="flex items-center space-x-2 text-purple-600 dark:text-purple-400">
              <ShieldCheck size={16} />
              <h4 className="font-black text-sm">CBSE Board Exam Marking Tips</h4>
            </div>

            <div className="space-y-2">
              {activeCase.examTips.map((tip, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-purple-50/60 dark:bg-purple-950/30 rounded-xl border border-purple-100 dark:border-purple-900/40 text-xs text-slate-700 dark:text-slate-200 flex items-start space-x-2"
                >
                  <CheckCircle2 size={13} className="text-purple-600 mt-0.5 flex-shrink-0" />
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
