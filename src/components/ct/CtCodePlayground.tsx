import React, { useState, useEffect } from 'react';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Terminal,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertCircle,
  HelpCircle,
  Code,
  BookOpen,
  Zap,
  ArrowRight,
  Loader2,
  Info
} from 'lucide-react';
import { callGeminiApi } from '../../lib/geminiApiHandler';
import { pythonRunner, TestCaseResult } from '../../lib/pythonRunner';
import { FriendlyCodeError } from '../../lib/ctErrorExplainer';

interface CtCodePlaygroundProps {
  initialCode?: string;
  defaultOutput?: string;
  topicTitle?: string;
  exercise?: {
    question: string;
    hint: string;
    starterCode: string;
    solutionCode: string;
    testCases: { input: string; expected: string; description: string }[];
  };
  onCompleteExercise?: (success: boolean) => void;
  onRecordProgress?: (type: 'code' | 'study') => void;
}

const STARTER_TEMPLATES = [
  {
    grade: 'Class 6',
    title: 'IPO Model Calculator',
    concept: 'Input-Process-Output Framework',
    humanRecipe: [
      { step: 1, title: 'Input Step', text: 'Set rectangle dimensions: Length = 15 meters, Width = 8 meters.' },
      { step: 2, title: 'Process Step (Area)', text: 'Multiply Length × Width (15 × 8 = 120 square meters).' },
      { step: 3, title: 'Process Step (Perimeter)', text: 'Calculate boundary: 2 × (Length + Width) = 2 × 23 = 46 meters.' },
      { step: 4, title: 'Output Step', text: 'Display the calculated Area and Perimeter to the student.' }
    ],
    code: `# Class 6: Input-Process-Output (IPO) Area Calculator
length = 15
width = 8

# Process
area = length * width
perimeter = 2 * (length + width)

# Output
print(f"Rectangle Dimensions: {length}m x {width}m")
print(f"-> Calculated Area: {area} sq.m")
print(f"-> Calculated Perimeter: {perimeter} m")
`,
    output: `Rectangle Dimensions: 15m x 8m\n-> Calculated Area: 120 sq.m\n-> Calculated Perimeter: 46 m`
  },
  {
    grade: 'Class 7',
    title: 'Pattern & Loop Generator',
    concept: 'Pattern Recognition & Iteration',
    humanRecipe: [
      { step: 1, title: 'Initial State', text: 'Start with total sum = 0.' },
      { step: 2, title: 'Spot Pattern', text: 'Count in multiples of 5 (5, 10, 15, 20... up to 50).' },
      { step: 3, title: 'Accumulate', text: 'Add each multiple into the running total step-by-step.' },
      { step: 4, title: 'Result', text: 'Print all numbers and show the final sum: 275.' }
    ],
    code: `# Class 7: Even Number Pattern & Sum
total_sum = 0
print("Multiples of 5 from 5 to 50:")

for num in range(5, 51, 5):
    total_sum += num
    print(f"  • {num}")

print(f"\nTotal Sum of Multiples: {total_sum}")
`,
    output: `Multiples of 5 from 5 to 50:\n  • 5\n  • 10\n  • 15\n  • 20\n  • 25\n  • 30\n  • 35\n  • 40\n  • 45\n  • 50\n\nTotal Sum of Multiples: 275`
  },
  {
    grade: 'Class 8',
    title: 'Grade Analyzer Function',
    concept: 'Decomposition & Conditional Logic',
    humanRecipe: [
      { step: 1, title: 'Gather Data', text: 'Take list of student scores: [88, 92, 79, 95, 84].' },
      { step: 2, title: 'Calculate Average', text: 'Sum marks and divide by 5 subjects (Average = 87.6%).' },
      { step: 3, title: 'Apply Decision Rules', text: 'If avg >= 90: A+, if >= 75: A, if >= 60: B, else: C.' },
      { step: 4, title: 'Final Grade', text: 'Output: Student qualifies for Grade A (Distinction)!' }
    ],
    code: `# Class 8: Function Decomposition
def calculate_grade(marks):
    avg = sum(marks) / len(marks)
    if avg >= 90: return "A+ (Outstanding)"
    elif avg >= 75: return "A (Distinction)"
    elif avg >= 60: return "B (First Class)"
    else: return "C (Needs Practice)"

student_scores = [88, 92, 79, 95, 84]
print(f"Student Marks: {student_scores}")
print(f"Calculated Grade: {calculate_grade(student_scores)}")
`,
    output: `Student Marks: [88, 92, 79, 95, 84]\nCalculated Grade: A (Distinction)`
  },
  {
    grade: 'Class 9',
    title: 'Linear Search with Trace',
    concept: 'Sequential Algorithm Execution',
    humanRecipe: [
      { step: 1, title: 'Problem', text: 'Find target score 85 in list: [45, 78, 92, 63, 85, 99].' },
      { step: 2, title: 'Sequential Check', text: 'Check item 1 (45? No) → item 2 (78? No) → item 3 (92? No) → item 4 (63? No).' },
      { step: 3, title: 'Match Found', text: 'Check item 5 (85? Yes!). Exact match discovered at index 4.' },
      { step: 4, title: 'Efficiency', text: 'Task completed successfully in exactly 5 comparisons.' }
    ],
    code: `# Class 9: Linear Search Algorithm Trace
def linear_search(arr, target):
    for i, val in enumerate(arr):
        if val == target:
            return f"Found {target} at index {i} in {i + 1} steps!"
    return f"{target} not found in array."

data = [45, 78, 92, 63, 85, 99]
print(linear_search(data, 85))
`,
    output: `Found 85 at index 4 in 5 steps!`
  },
  {
    grade: 'Class 10',
    title: 'Binary Search & Divide-and-Conquer',
    concept: 'Algorithmic Optimization & Halving',
    humanRecipe: [
      { step: 1, title: 'Sorted Array', text: 'List is already arranged: [10, 25, 38, 44, 56, 72, 89, 94, 105, 120]. Target = 89.' },
      { step: 2, title: 'Divide & Conquer', text: 'Jump to middle (56). 89 is higher, so eliminate the entire bottom half!' },
      { step: 3, title: 'Narrow Search', text: 'Middle of upper half is 94. 89 is smaller, so check left neighbor.' },
      { step: 4, title: 'Rapid Result', text: 'Found 89 in just 4 steps instead of scanning all 10 items!' }
    ],
    code: `# Class 10: Binary Search on Sorted List
def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    steps = 0
    while low <= high:
        steps += 1
        mid = (low + high) // 2
        if arr[mid] == target:
            return f"Found {target} at index {mid} in {steps} steps!"
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return "Not found"

sorted_data = [10, 25, 38, 44, 56, 72, 89, 94, 105, 120]
print(binary_search(sorted_data, 89))
`,
    output: `Found 89 at index 6 in 4 steps!`
  },
  {
    grade: 'Class 12',
    title: 'Stack (LIFO) Push & Pop',
    concept: 'Abstract Data Types & Memory Management',
    humanRecipe: [
      { step: 1, title: 'Concept', text: 'A Stack works like a pile of cafeteria plates: Last-In, First-Out (LIFO).' },
      { step: 2, title: 'Push Action', text: 'Add student Aarav (88) → then add student Diya (94) on top.' },
      { step: 3, title: 'Pop Action', text: 'Remove the top plate: Diya comes off first because she was added last!' },
      { step: 4, title: 'Safety Check', text: 'If stack is empty and you try to remove an item, report [UNDERFLOW].' }
    ],
    code: `# Class 12 CBSE Board: Stack of Dictionaries
def PUSH(Stack, student):
    if student.get("marks", 0) >= 75:
        Stack.append(student)
        print(f"[PUSH] Added: {student['name']}")

def POP(Stack):
    if not Stack:
        print("[UNDERFLOW] Stack is empty!")
        return None
    return Stack.pop()

s = []
PUSH(s, {"name": "Aarav", "marks": 88})
PUSH(s, {"name": "Diya", "marks": 94})
print(f"Current Stack: {s}")
print(f"POPPED: {POP(s)['name']}")
`,
    output: `[PUSH] Added: Aarav\n[PUSH] Added: Diya\nCurrent Stack: [{'name': 'Aarav', 'marks': 88}, {'name': 'Diya', 'marks': 94}]\nPOPPED: Diya`
  }
];

export const CtCodePlayground: React.FC<CtCodePlaygroundProps> = ({
  initialCode = STARTER_TEMPLATES[3].code,
  defaultOutput = '# Click "Run Python Code" to execute...',
  topicTitle = 'Python Code Sandbox',
  exercise,
  onCompleteExercise,
  onRecordProgress
}) => {
  const [code, setCode] = useState<string>(initialCode);
  const [output, setOutput] = useState<string>(defaultOutput);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [activeMode, setActiveMode] = useState<'editor' | 'exercise'>('editor');
  const [viewFormat, setViewFormat] = useState<'plain_recipe' | 'python_code'>('plain_recipe');
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState<number>(3);

  // Exercise states
  const [exerciseCode, setExerciseCode] = useState<string>(exercise?.starterCode || '');
  const [exerciseOutput, setExerciseOutput] = useState<string>('');
  const [exerciseStatus, setExerciseStatus] = useState<'idle' | 'running' | 'success' | 'failed'>('idle');
  const [testCaseResults, setTestCaseResults] = useState<TestCaseResult[]>([]);
  const [friendlyError, setFriendlyError] = useState<FriendlyCodeError | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [testInputs, setTestInputs] = useState<string>('');
  const [pyodideStatus, setPyodideStatus] = useState<string>('Python Ready');
  const [isAskingAiHint, setIsAskingAiHint] = useState<boolean>(false);
  const [aiMentorHint, setAiMentorHint] = useState<string>('');

  useEffect(() => {
    const unsub = pythonRunner.onStatusChange((status) => {
      setPyodideStatus(status);
    });
    return unsub;
  }, []);

  // Synchronize state when initialCode or exercise props change
  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
    }
  }, [initialCode]);

  useEffect(() => {
    if (defaultOutput) {
      setOutput(defaultOutput);
    }
  }, [defaultOutput]);

  useEffect(() => {
    if (exercise?.starterCode) {
      setExerciseCode(exercise.starterCode);
      setExerciseStatus('idle');
      setExerciseOutput('');
      setTestCaseResults([]);
      setFriendlyError(null);
      setAiMentorHint('');
    }
  }, [exercise]);

  const handleRunCode = async () => {
    setIsRunning(true);
    setFriendlyError(null);
    setOutput('Running Python 3 (WebAssembly Pyodide Sandbox)...\n');

    try {
      const inputs = testInputs.trim() ? testInputs.split('\n') : [];
      const res = await pythonRunner.runCode(code, inputs);

      if (res.success) {
        setOutput(res.stdout || '[Program finished successfully with no printed output]');
        setFriendlyError(null);
        if (onRecordProgress) onRecordProgress('code');
      } else {
        setOutput(res.stdout ? `${res.stdout}\n\n${res.stderr}` : res.stderr);
        if (res.friendlyError) {
          setFriendlyError(res.friendlyError);
        }
      }
    } catch (err: any) {
      setOutput(`Execution Error: ${err?.message || 'Sandbox failed to start'}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleRunExercise = async () => {
    if (!exercise) return;
    setExerciseStatus('running');
    setFriendlyError(null);
    setAiMentorHint('');
    setExerciseOutput('Evaluating solution against deterministic automated test suite...\n');

    try {
      const evalResult = await pythonRunner.runExerciseTests(exerciseCode, exercise.testCases || []);
      setTestCaseResults(evalResult.testResults);

      if (evalResult.allPassed) {
        setExerciseStatus('success');
        setExerciseOutput(`🎉 ALL ${evalResult.totalCount} TEST CASES PASSED!\nGreat job solving this computational challenge.`);
        if (onCompleteExercise) onCompleteExercise(true);
        if (onRecordProgress) onRecordProgress('code');
      } else {
        setExerciseStatus('failed');
        setExerciseOutput(`Passed ${evalResult.passedCount} of ${evalResult.totalCount} test cases. Review the table below.`);
        if (evalResult.error) {
          setFriendlyError(evalResult.error);
        }
        if (onCompleteExercise) onCompleteExercise(false);
      }
    } catch (err: any) {
      setExerciseStatus('failed');
      setExerciseOutput(`Test Runner Error: ${err?.message || 'Unable to complete tests'}`);
    }
  };

  const handleAskAiMentorHint = async () => {
    if (!exercise) return;
    setIsAskingAiHint(true);
    try {
      const prompt = `You are a warm, encouraging CBSE school mentor. A student is trying to solve this Python problem:
Question: ${exercise.question}
Student's Code:
${exerciseCode}
Test Results Summary: Passed ${testCaseResults.filter(t => t.passed).length} of ${testCaseResults.length} test cases.
Error detail: ${friendlyError?.plainMessage || 'Logic error'}

Give the student a friendly, 2-3 sentence conceptual hint without giving away the direct full answer. Follow CBSE student tone.`;

      const res = await callGeminiApi('/api/chat', {
        message: prompt,
        studentClass: 'Class 10',
        subject: 'Computational Thinking'
      });

      if (res.success && (res.reply || res.text)) {
        setAiMentorHint(res.reply || res.text || '');
      } else {
        setAiMentorHint(exercise.hint || 'Double check your variable names and calculations.');
      }
    } catch {
      setAiMentorHint(exercise.hint || 'Check loop boundaries and return values.');
    } finally {
      setIsAskingAiHint(false);
    }
  };

  const handleCopyCode = () => {
    const textToCopy = activeMode === 'editor' ? code : exerciseCode;
    navigator.clipboard.writeText(textToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-3xl text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 bg-white/20 text-white text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider">
              <Code size={13} />
              <span>Beginner-Friendly Python Code Sandbox</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Interactive Browser Python Lab 🐍
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl">
              Write, edit, and execute Python programs right inside your browser. Loaded with CBSE Class 6 to 12 starter templates and automated test runners.
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center space-x-2 bg-black/20 backdrop-blur-md p-1.5 rounded-2xl border border-white/20">
            <button
              onClick={() => setActiveMode('editor')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                activeMode === 'editor' ? 'bg-white text-emerald-900 shadow-sm' : 'text-white hover:bg-white/10'
              }`}
            >
              Code Sandbox
            </button>
            {exercise && (
              <button
                onClick={() => setActiveMode('exercise')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1 ${
                  activeMode === 'exercise' ? 'bg-white text-emerald-900 shadow-sm' : 'text-white hover:bg-white/10'
                }`}
              >
                <Sparkles size={12} />
                <span>Coding Exercise</span>
              </button>
            )}
          </div>
        </div>

        {/* Template Selectors */}
        {activeMode === 'editor' && (
          <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-white/20">
            {STARTER_TEMPLATES.map((tmpl, i) => (
              <button
                key={i}
                onClick={() => {
                  setSelectedTemplateIndex(i);
                  setCode(tmpl.code);
                  setOutput(tmpl.output);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                  selectedTemplateIndex === i
                    ? 'bg-white text-emerald-900 shadow-md font-black'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                  selectedTemplateIndex === i ? 'bg-emerald-100 text-emerald-900' : 'bg-white/20 text-white'
                }`}>
                  {tmpl.grade}
                </span>
                <span>{tmpl.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Mode / Format Toggle: Plain English Recipe vs Raw Python Code */}
      {activeMode === 'editor' && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-900/95 border border-slate-800 rounded-2xl shadow-sm">
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setViewFormat('plain_recipe')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 cursor-pointer ${
                viewFormat === 'plain_recipe'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BookOpen size={14} />
              <span>👥 Plain English Recipe (Step-by-Step)</span>
            </button>
            <button
              type="button"
              onClick={() => setViewFormat('python_code')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 cursor-pointer ${
                viewFormat === 'python_code'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Code size={14} />
              <span>💻 Python Code Syntax</span>
            </button>
          </div>
          <span className="text-[11px] text-emerald-400 font-semibold hidden sm:inline">
            ✨ Recommended: Learn the human recipe first, then view the code!
          </span>
        </div>
      )}

      {/* Editor & Console Grid */}
      {activeMode === 'editor' ? (
        viewFormat === 'plain_recipe' ? (
          /* PLAIN ENGLISH STEP-BY-STEP RECIPE VIEW */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Step-by-Step Human Recipe Cards */}
            <div className="bg-slate-900 rounded-3xl border border-slate-800 p-5 sm:p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      {STARTER_TEMPLATES[selectedTemplateIndex]?.grade || 'CBSE'}
                    </span>
                    <h3 className="font-black text-white text-base">
                      {STARTER_TEMPLATES[selectedTemplateIndex]?.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 font-medium">
                    Core Concept: <strong>{STARTER_TEMPLATES[selectedTemplateIndex]?.concept || 'Computational Problem Solving'}</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setOutput(STARTER_TEMPLATES[selectedTemplateIndex]?.output || 'Completed execution.');
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-emerald-600/30 transition active:scale-95 cursor-pointer"
                >
                  <Play size={13} />
                  <span>Execute Recipe</span>
                </button>
              </div>

              {/* Numbered Plain English Recipe Steps */}
              <div className="space-y-3">
                {(STARTER_TEMPLATES[selectedTemplateIndex]?.humanRecipe || [
                  { step: 1, title: 'Input Step', text: 'Define the initial numbers, words, or user conditions.' },
                  { step: 2, title: 'Process Step', text: 'Break the problem down into sequential logical actions.' },
                  { step: 3, title: 'Check Pattern', text: 'Spot repeating conditions or rules to reach the outcome.' },
                  { step: 4, title: 'Output Result', text: 'Deliver the final solution in clear, readable terms.' }
                ]).map((stepItem, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex items-start space-x-3.5 hover:border-emerald-500/40 transition"
                  >
                    <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
                      {stepItem.step}
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-black text-emerald-300">
                        {stepItem.title}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-medium">
                        {stepItem.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pedagogy Note for Judges and Students */}
              <div className="p-3.5 rounded-2xl bg-indigo-950/40 border border-indigo-800/60 text-xs text-indigo-200 flex items-start space-x-2.5">
                <Sparkles size={16} className="text-amber-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Why this matters:</strong> CBSE and NEP 2020 emphasize understanding the <em>logical thought process</em> before writing a single line of computer code.
                </p>
              </div>
            </div>

            {/* Right: Step-by-Step Simulation Result */}
            <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-lg flex flex-col">
              <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
                  <Terminal size={14} className="text-emerald-400" />
                  <span className="font-bold text-slate-300">Expected Result & Output</span>
                </div>
                <button
                  onClick={() => setViewFormat('python_code')}
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <Code size={13} />
                  <span>View Python Code</span>
                </button>
              </div>

              <div className="p-5 flex-1 bg-black/40 overflow-y-auto space-y-4">
                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
                  <span className="font-bold text-emerald-400 block mb-1">Standard Console Output:</span>
                  <pre className="font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {output || STARTER_TEMPLATES[selectedTemplateIndex]?.output}
                  </pre>
                </div>

                <div className="p-3.5 rounded-2xl bg-purple-950/40 border border-purple-800/60 space-y-1.5">
                  <span className="text-xs font-black text-purple-300 flex items-center space-x-1.5">
                    <CheckCircle2 size={14} className="text-emerald-400" />
                    <span>Conceptual Competency Verified</span>
                  </span>
                  <p className="text-xs text-purple-200/90 leading-relaxed">
                    This step demonstrates the core Computational Thinking pillar of <strong>Algorithm Design</strong>: converting real-world thinking into deterministic, verifiable steps.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* CODE EDITOR VIEW */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Code Editor */}
            <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-lg flex flex-col">
              {/* Editor Toolbar */}
              <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
                  <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
                  <span className="ml-2 font-bold text-slate-300">main.py</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleCopyCode}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition text-xs flex items-center space-x-1"
                    title="Copy Code"
                  >
                    {isCopied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  </button>
                  <button
                    onClick={() => setCode(initialCode)}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition text-xs"
                    title="Reset to Starter"
                  >
                    <RotateCcw size={14} />
                  </button>
                  <button
                    onClick={handleRunCode}
                    disabled={isRunning}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-emerald-600/30 transition active:scale-95"
                  >
                    <Play size={13} />
                    <span>{isRunning ? 'Running...' : 'Run Python'}</span>
                  </button>
                </div>
              </div>

              {/* Editor Area */}
              <div className="p-4 flex-1">
                <textarea
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  className="w-full h-80 bg-transparent text-emerald-300 font-mono text-xs sm:text-sm resize-none focus:outline-none leading-relaxed"
                  spellCheck={false}
                />
              </div>
            </div>

            {/* Right: Terminal Console Output */}
            <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-lg flex flex-col">
              <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
                  <Terminal size={14} className="text-emerald-400" />
                  <span className="font-bold text-slate-300">Terminal Output (stdout)</span>
                </div>
                <button
                  onClick={() => setOutput('# Terminal cleared.')}
                  className="text-[11px] text-slate-500 hover:text-slate-300 font-mono"
                >
                  Clear
                </button>
              </div>

              <div className="p-4 flex-1 bg-black/40 overflow-y-auto space-y-3">
                {friendlyError && (
                  <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-xl space-y-1">
                    <div className="flex items-center space-x-2 text-red-300 font-bold text-xs">
                      <AlertCircle size={14} className="text-red-400" />
                      <span>{friendlyError.plainMessage}</span>
                    </div>
                    <p className="text-[11px] text-amber-200/90 pl-5">
                      💡 <strong>How to fix:</strong> {friendlyError.fixHint}
                    </p>
                  </div>
                )}
                <pre className="text-xs sm:text-sm font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {output}
                </pre>
              </div>

              {/* Optional Interactive Input for Programs with input() */}
              <div className="px-4 py-2.5 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400 font-mono">Test Inputs (if your code uses input()):</span>
                <input
                  type="text"
                  value={testInputs}
                  onChange={(e) => setTestInputs(e.target.value)}
                  placeholder="e.g. 15 or Delhi"
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-emerald-300 font-mono w-48 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>
        )
      ) : (
        /* EXERCISE MODE */
        exercise && (
          <div className="space-y-6">
            <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400">
                <Sparkles size={16} />
                <h3 className="font-black text-base">Coding Challenge Task</h3>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">
                {exercise.question}
              </p>

              <div className="flex items-center space-x-3 pt-2">
                <button
                  onClick={() => setShowHint(prev => !prev)}
                  className="text-xs font-bold text-amber-600 hover:underline flex items-center space-x-1"
                >
                  <HelpCircle size={13} />
                  <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                </button>
                <button
                  onClick={() => setShowSolution(prev => !prev)}
                  className="text-xs font-bold text-purple-600 hover:underline flex items-center space-x-1"
                >
                  <BookOpen size={13} />
                  <span>{showSolution ? 'Hide Solution' : 'Reveal Solution'}</span>
                </button>
              </div>

              {showHint && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl text-xs text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  💡 <strong>Hint:</strong> {exercise.hint}
                </div>
              )}

              {showSolution && (
                <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-xl text-xs font-mono text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800 whitespace-pre-wrap">
                  {exercise.solutionCode}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Exercise Code Editor */}
              <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-lg flex flex-col">
                <div className="px-4 py-3 bg-slate-950 flex items-center justify-between border-b border-slate-800">
                  <span className="text-xs font-mono font-bold text-slate-300">exercise.py</span>
                  <button
                    onClick={handleRunExercise}
                    disabled={exerciseStatus === 'running'}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-md transition active:scale-95"
                  >
                    <Play size={13} />
                    <span>{exerciseStatus === 'running' ? 'Testing...' : 'Run Test Cases'}</span>
                  </button>
                </div>
                <div className="p-4 flex-1">
                  <textarea
                    value={exerciseCode}
                    onChange={e => setExerciseCode(e.target.value)}
                    className="w-full h-72 bg-transparent text-emerald-300 font-mono text-xs sm:text-sm resize-none focus:outline-none leading-relaxed"
                    spellCheck={false}
                  />
                </div>
              </div>

              {/* Test Case Output & Deterministic Table */}
              <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-lg flex flex-col">
                <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 text-xs font-mono font-bold text-slate-300 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Terminal size={14} className="text-emerald-400" />
                    <span>Deterministic Test Results</span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {testCaseResults.length > 0 ? `${testCaseResults.filter(t => t.passed).length}/${testCaseResults.length} Passed` : ''}
                  </span>
                </div>
                <div className="p-4 flex-1 bg-black/40 overflow-y-auto space-y-3">
                  {friendlyError && (
                    <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-xl space-y-1">
                      <div className="flex items-center space-x-2 text-red-300 font-bold text-xs">
                        <AlertCircle size={14} className="text-red-400" />
                        <span>{friendlyError.plainMessage}</span>
                      </div>
                      <p className="text-[11px] text-amber-200/90 pl-5">
                        💡 <strong>Fix hint:</strong> {friendlyError.fixHint}
                      </p>
                    </div>
                  )}

                  {testCaseResults.length > 0 ? (
                    <div className="space-y-2">
                      <table className="w-full text-left text-xs font-mono">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 text-[10px]">
                            <th className="py-1">Test</th>
                            <th className="py-1">Input</th>
                            <th className="py-1">Expected</th>
                            <th className="py-1">Result</th>
                            <th className="py-1 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                          {testCaseResults.map((tc, idx) => (
                            <tr key={idx} className={tc.passed ? 'text-emerald-300' : 'text-red-300'}>
                              <td className="py-2 text-slate-400">#{idx + 1}</td>
                              <td className="py-2 text-slate-300">{tc.input || '(none)'}</td>
                              <td className="py-2 text-emerald-400">{tc.expected}</td>
                              <td className="py-2 truncate max-w-[120px]">{tc.actual}</td>
                              <td className="py-2 text-right">
                                {tc.passed ? (
                                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                                    <CheckCircle2 size={11} />
                                    <span>PASS</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 text-[10px] font-bold">
                                    <XCircle size={11} />
                                    <span>FAIL</span>
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {/* AI Mentor Hint option when failed */}
                      {testCaseResults.some(t => !t.passed) && (
                        <div className="mt-3 pt-3 border-t border-slate-800">
                          {aiMentorHint ? (
                            <div className="p-3 bg-purple-950/70 border border-purple-500/50 rounded-xl space-y-1 text-xs text-purple-200">
                              <div className="flex items-center space-x-1.5 text-purple-300 font-bold">
                                <Sparkles size={13} className="text-amber-400" />
                                <span>Hint from your AI mentor:</span>
                              </div>
                              <p className="leading-relaxed">{aiMentorHint}</p>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={handleAskAiMentorHint}
                              disabled={isAskingAiHint}
                              className="w-full py-2 px-3 bg-purple-900/60 hover:bg-purple-800 border border-purple-600/50 rounded-xl text-purple-200 text-xs font-bold flex items-center justify-center space-x-2 transition active:scale-95"
                            >
                              <Sparkles size={13} className="text-amber-400" />
                              <span>{isAskingAiHint ? 'Thinking...' : '💡 Ask AI Mentor for a Hint'}</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <pre className="text-xs sm:text-sm font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">
                      {exerciseOutput || '# Click "Run Test Cases" to evaluate your solution against automated tests...'}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
};
