import React, { useState } from 'react';
import {
  Gamepad2,
  Sparkles,
  Volume2,
  VolumeX,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  Star,
  Award,
  Smile,
  Heart,
  Lightbulb,
  Compass,
  Layers,
  HelpCircle
} from 'lucide-react';

interface CtJuniorLabProps {
  selectedGrade: string;
  onRecordProgress?: (type: 'junior_game') => void;
  onSaveToNotes?: (title: string, content: string, subject: string, grade: string) => void;
}

export const CtJuniorLab: React.FC<CtJuniorLabProps> = ({
  selectedGrade,
  onRecordProgress,
  onSaveToNotes
}) => {
  const [activeGame, setActiveGame] = useState<'maze' | 'pattern' | 'sequence' | 'decomposition'>('maze');
  const [stars, setStars] = useState<number>(10);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string>('Welcome Little Thinker! Pick a game to start playing!');

  // Speech Helper
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.1; // Cheerful friendly voice
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  // -------------------------------------------------------------
  // GAME 1: ROBOT MAZE ADVENTURE (Grid Navigation Algorithm)
  // -------------------------------------------------------------
  const [robotPos, setRobotPos] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [robotPath, setRobotPath] = useState<string[]>([]);
  const [mazeComplete, setMazeComplete] = useState<boolean>(false);

  const goalPos = { r: 3, c: 3 };
  const obstacles = [
    { r: 1, c: 1 },
    { r: 2, c: 1 },
    { r: 1, c: 2 }
  ];

  const handleMoveRobot = (direction: 'up' | 'down' | 'left' | 'right') => {
    if (mazeComplete) return;

    let nextR = robotPos.r;
    let nextC = robotPos.c;

    if (direction === 'up') nextR = Math.max(0, robotPos.r - 1);
    if (direction === 'down') nextR = Math.min(3, robotPos.r + 1);
    if (direction === 'left') nextC = Math.max(0, robotPos.c - 1);
    if (direction === 'right') nextC = Math.min(3, robotPos.c + 1);

    // Check obstacle collision
    const isObstacle = obstacles.some(obs => obs.r === nextR && obs.c === nextC);
    if (isObstacle) {
      const msg = 'Oops! There is a rock here! Try moving a different way!';
      setFeedbackMessage(msg);
      speakText(msg);
      return;
    }

    setRobotPos({ r: nextR, c: nextC });
    setRobotPath(prev => [...prev, direction]);

    // Check win condition
    if (nextR === goalPos.r && nextC === goalPos.c) {
      setMazeComplete(true);
      const winMsg = 'Hooray! You guided the Robo-Buddy to the Magic Star! You designed a winning algorithm!';
      setFeedbackMessage(winMsg);
      speakText(winMsg);
      setStars(prev => prev + 5);
      if (onRecordProgress) onRecordProgress('junior_game');
    } else {
      setFeedbackMessage(`Robo-Buddy moved ${direction}! Keep going!`);
    }
  };

  const handleResetMaze = () => {
    setRobotPos({ r: 0, c: 0 });
    setRobotPath([]);
    setMazeComplete(false);
    setFeedbackMessage('Maze reset! Use the arrows to reach the Star ⭐!');
  };

  // -------------------------------------------------------------
  // GAME 2: PATTERN DETECTIVE (Spotting Rules)
  // -------------------------------------------------------------
  const patternPuzzles = [
    {
      sequence: ['🍎', '🍌', '🍎', '🍌', '🍎', '❓'],
      options: ['🍌', '🍎', '🍇', '🍉'],
      correct: '🍌',
      explanation: 'The pattern repeats: Apple, Banana, Apple, Banana! So next is Banana! 🍌',
      rule: 'Alternating Fruit Pattern'
    },
    {
      sequence: ['⭐', '⭐', '🌙', '⭐', '⭐', '❓'],
      options: ['⭐', '🌙', '☀️', '☁️'],
      correct: '🌙',
      explanation: 'The pattern is Two Stars, One Moon! So after two stars comes Moon! 🌙',
      rule: 'Two Stars and One Moon'
    },
    {
      sequence: ['2', '4', '6', '8', '❓'],
      options: ['9', '10', '12', '14'],
      correct: '10',
      explanation: 'We are adding 2 each time (Even numbers)! 8 + 2 = 10! 🔢',
      rule: 'Add 2 (Counting by Twos)'
    }
  ];
  const [patternIdx, setPatternIdx] = useState<number>(0);
  const [patternSolved, setPatternSolved] = useState<boolean>(false);

  const handleSelectPatternOption = (opt: string) => {
    const curP = patternPuzzles[patternIdx];
    if (opt === curP.correct) {
      setPatternSolved(true);
      const msg = `Awesome job! ${curP.explanation}`;
      setFeedbackMessage(msg);
      speakText(msg);
      setStars(prev => prev + 5);
      if (onRecordProgress) onRecordProgress('junior_game');
    } else {
      const msg = `Not quite! Look closely at what repeats and try again!`;
      setFeedbackMessage(msg);
      speakText(msg);
    }
  };

  const handleNextPattern = () => {
    setPatternIdx(prev => (prev + 1) % patternPuzzles.length);
    setPatternSolved(false);
    setFeedbackMessage('New pattern puzzle loaded! Find what comes next!');
  };

  // -------------------------------------------------------------
  // GAME 3: ALGORITHM CHEF (Step-by-Step Sequencing)
  // -------------------------------------------------------------
  const algorithmTasks = [
    {
      title: 'Making a Delicious Jam Sandwich 🥪',
      steps: [
        { id: 1, text: 'Take two slices of bread' },
        { id: 2, text: 'Open the jam jar' },
        { id: 3, text: 'Spread sweet strawberry jam on one slice' },
        { id: 4, text: 'Put the other slice on top and enjoy!' }
      ]
    },
    {
      title: 'Morning Routine: Brushing Your Teeth 🪥',
      steps: [
        { id: 1, text: 'Pick up your toothbrush' },
        { id: 2, text: 'Squeeze a pea-sized amount of toothpaste' },
        { id: 3, text: 'Brush all teeth in gentle circles for 2 minutes' },
        { id: 4, text: 'Rinse your mouth with clean water' }
      ]
    }
  ];
  const [algoTaskIdx, setAlgoTaskIdx] = useState<number>(0);
  const [currentAlgoOrder, setCurrentAlgoOrder] = useState<number[]>([3, 1, 4, 2]);
  const [algoSuccess, setAlgoSuccess] = useState<boolean>(false);

  const currentTask = algorithmTasks[algoTaskIdx];

  const handleMoveStep = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= currentAlgoOrder.length) return;
    const newOrder = [...currentAlgoOrder];
    const item = newOrder.splice(fromIndex, 1)[0];
    newOrder.splice(toIndex, 0, item);
    setCurrentAlgoOrder(newOrder);

    // Check if sorted 1, 2, 3, 4
    const isCorrect = newOrder.every((val, i) => val === i + 1);
    if (isCorrect) {
      setAlgoSuccess(true);
      const msg = `Perfect algorithm! You arranged all steps in the exact right order! 🥪`;
      setFeedbackMessage(msg);
      speakText(msg);
      setStars(prev => prev + 5);
      if (onRecordProgress) onRecordProgress('junior_game');
    }
  };

  // -------------------------------------------------------------
  // GAME 4: MYSTERY DECOMPOSITION (Breaking down into parts)
  // -------------------------------------------------------------
  const decompTasks = [
    {
      whole: 'Bicycle 🚲',
      description: 'A bicycle looks big, but it is made of simple smaller parts!',
      parts: [
        { name: 'Wheels & Tyres', role: 'Rolls smoothly on the road' },
        { name: 'Handlebars', role: 'Steers left and right' },
        { name: 'Pedals & Chain', role: 'Gives power to move forward' },
        { name: 'Brakes', role: 'Stops safely when needed' }
      ]
    },
    {
      whole: 'Birthday Party 🎂',
      description: 'Planning a party is easy when decomposed into 4 smaller tasks!',
      parts: [
        { name: 'Invitations', role: 'Inviting best friends and family' },
        { name: 'Cake & Snacks', role: 'Baking delicious treats' },
        { name: 'Decorations', role: 'Blowing colorful balloons' },
        { name: 'Fun Games', role: 'Musical chairs and dancing' }
      ]
    }
  ];
  const [decompIdx, setDecompIdx] = useState<number>(0);
  const currentDecomp = decompTasks[decompIdx];

  return (
    <div className="space-y-6">
      {/* Top Junior Hero Card */}
      <div className="p-6 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-3xl text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-md text-white text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider">
              <Sparkles size={14} className="text-yellow-300 animate-spin" />
              <span>CBSE Junior CT Lab • {selectedGrade} Special Edition</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Playful Logic & Unplugged Games! 🎮
            </h2>
            <p className="text-xs sm:text-sm text-purple-100 font-medium max-w-2xl">
              Learn the 4 superpowers of Computational Thinking through fun puzzles, robot mazes, pattern quests, and audio voice guidance!
            </p>
          </div>

          <div className="flex items-center space-x-3 bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/30">
            <Star className="text-yellow-300 fill-yellow-300" size={24} />
            <div>
              <div className="text-xs font-bold text-white/80 uppercase">Star Rewards</div>
              <div className="text-xl font-black text-white">{stars} ⭐</div>
            </div>
          </div>
        </div>

        {/* Audio Feedback Box */}
        <div className="mt-4 p-3 bg-black/20 backdrop-blur-md rounded-2xl border border-white/20 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-xs font-bold text-white">
            <Smile className="text-yellow-300" size={18} />
            <span>{feedbackMessage}</span>
          </div>
          <button
            onClick={() => speakText(feedbackMessage)}
            className="p-2 bg-white/20 hover:bg-white/30 rounded-xl text-white transition active:scale-95 flex items-center space-x-1.5 text-xs font-bold"
          >
            {isSpeaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
            <span>{isSpeaking ? 'Mute' : 'Listen'}</span>
          </button>
        </div>
      </div>

      {/* Game Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { id: 'maze', name: 'Robo-Maze 🤖', desc: 'Algorithm Navigation', color: 'from-blue-500 to-cyan-500' },
          { id: 'pattern', name: 'Pattern Detective 🔍', desc: 'Find What Repeats', color: 'from-amber-500 to-orange-500' },
          { id: 'sequence', name: 'Algorithm Chef 🥪', desc: 'Step-by-Step Order', color: 'from-emerald-500 to-teal-500' },
          { id: 'decomposition', name: 'Mystery Box 🧩', desc: 'Decompose into Parts', color: 'from-purple-500 to-pink-500' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveGame(tab.id as any);
              const msg = `Switched to ${tab.name}! Let's solve it together!`;
              setFeedbackMessage(msg);
              speakText(msg);
            }}
            className={`p-4 rounded-2xl border text-left transition relative active:scale-95 ${
              activeGame === tab.id
                ? 'bg-white dark:bg-slate-800 border-purple-500 shadow-lg shadow-purple-500/10 ring-2 ring-purple-500'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-purple-300'
            }`}
          >
            <h4 className="font-black text-sm text-slate-900 dark:text-white">{tab.name}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{tab.desc}</p>
          </button>
        ))}
      </div>

      {/* Active Game Area */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        {/* GAME 1: ROBO MAZE */}
        {activeGame === 'maze' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    Guide Robo-Buddy to the Magic Star ⭐
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Use direction buttons to create an algorithm that avoids rocks!
                  </p>
                </div>
                <button
                  onClick={handleResetMaze}
                  className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  title="Reset Maze"
                >
                  <RotateCcw size={18} />
                </button>
              </div>

              {/* 4x4 Grid */}
              <div className="grid grid-cols-4 gap-2.5 max-w-[280px] mx-auto p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl border-2 border-slate-300 dark:border-slate-700">
                {Array.from({ length: 4 }).map((_, r) =>
                  Array.from({ length: 4 }).map((_, c) => {
                    const isRobot = robotPos.r === r && robotPos.c === c;
                    const isGoal = goalPos.r === r && goalPos.c === c;
                    const isObs = obstacles.some(obs => obs.r === r && obs.c === c);

                    return (
                      <div
                        key={`${r}-${c}`}
                        className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-bold transition-all ${
                          isRobot
                            ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/50 scale-105 animate-bounce'
                            : isGoal
                            ? 'bg-amber-400 text-white shadow-lg shadow-amber-400/40'
                            : isObs
                            ? 'bg-slate-400 dark:bg-slate-700 text-white'
                            : 'bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        {isRobot ? '🤖' : isGoal ? '⭐' : isObs ? '🪨' : ''}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col items-center space-y-4">
              <div className="text-center">
                <span className="text-xs font-bold uppercase text-purple-600 dark:text-purple-400 tracking-wider">
                  Algorithm Step Controls
                </span>
                <p className="text-xs text-slate-500 mt-1">Click a direction to move:</p>
              </div>

              <div className="flex flex-col items-center space-y-2">
                <button
                  onClick={() => handleMoveRobot('up')}
                  disabled={mazeComplete}
                  className="p-4 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-2xl shadow-md transition active:scale-90"
                >
                  <ArrowUp size={24} />
                </button>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleMoveRobot('left')}
                    disabled={mazeComplete}
                    className="p-4 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-2xl shadow-md transition active:scale-90"
                  >
                    <ArrowLeft size={24} />
                  </button>
                  <button
                    onClick={() => handleMoveRobot('down')}
                    disabled={mazeComplete}
                    className="p-4 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-2xl shadow-md transition active:scale-90"
                  >
                    <ArrowDown size={24} />
                  </button>
                  <button
                    onClick={() => handleMoveRobot('right')}
                    disabled={mazeComplete}
                    className="p-4 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-2xl shadow-md transition active:scale-90"
                  >
                    <ArrowRight size={24} />
                  </button>
                </div>
              </div>

              {/* Path Steps Log */}
              <div className="w-full p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300">Your Algorithm Path ({robotPath.length} steps):</span>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {robotPath.length === 0 ? (
                    <span className="text-slate-400">No steps taken yet.</span>
                  ) : (
                    robotPath.map((step, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 rounded-lg font-mono font-bold">
                        {idx + 1}. {step}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* GAME 2: PATTERN DETECTIVE */}
        {activeGame === 'pattern' && (
          <div className="space-y-6 max-w-xl mx-auto text-center">
            <div>
              <span className="text-xs font-black uppercase text-amber-600 tracking-wider">
                Puzzle {patternIdx + 1} of {patternPuzzles.length} • {patternPuzzles[patternIdx].rule}
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                What symbol comes next in the sequence? 🔍
              </h3>
            </div>

            {/* Sequence Display */}
            <div className="flex items-center justify-center space-x-3 p-6 bg-amber-50 dark:bg-amber-950/30 rounded-3xl border-2 border-dashed border-amber-300 dark:border-amber-700">
              {patternPuzzles[patternIdx].sequence.map((item, idx) => (
                <div
                  key={idx}
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl font-black shadow-sm ${
                    item === '❓'
                      ? 'bg-amber-400 text-white animate-pulse'
                      : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white'
                  }`}
                >
                  {item}
                </div>
              ))}
            </div>

            {/* Options */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-500 uppercase">Select Your Answer:</div>
              <div className="grid grid-cols-4 gap-3">
                {patternPuzzles[patternIdx].options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectPatternOption(opt)}
                    className="p-4 bg-slate-50 dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-3xl rounded-2xl border border-slate-200 dark:border-slate-700 transition active:scale-95"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {patternSolved && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 rounded-2xl flex items-center justify-between gap-4">
                <div className="text-left">
                  <div className="text-sm font-black text-emerald-800 dark:text-emerald-300">
                    Pattern Mastered! +5 Stars ⭐
                  </div>
                  <div className="text-xs text-emerald-700 dark:text-emerald-400">
                    {patternPuzzles[patternIdx].explanation}
                  </div>
                </div>
                <button
                  onClick={handleNextPattern}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md transition active:scale-95 whitespace-nowrap"
                >
                  Next Puzzle ➡️
                </button>
              </div>
            )}
          </div>
        )}

        {/* GAME 3: ALGORITHM CHEF */}
        {activeGame === 'sequence' && (
          <div className="space-y-6 max-w-xl mx-auto">
            <div className="text-center">
              <span className="text-xs font-black uppercase text-emerald-600 tracking-wider">
                Algorithm Ordering Challenge
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                {currentTask.title}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Use the arrows (⬆️ / ⬇️) to put the steps in the exact sequential order!
              </p>
            </div>

            <div className="space-y-2.5">
              {currentAlgoOrder.map((stepId, index) => {
                const stepObj = currentTask.steps.find(s => s.id === stepId);
                const isCorrectPos = stepId === index + 1;

                return (
                  <div
                    key={stepId}
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition ${
                      isCorrectPos
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-7 h-7 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {stepObj?.text}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleMoveStep(index, index - 1)}
                        disabled={index === 0}
                        className="p-1.5 bg-slate-200 dark:bg-slate-700 disabled:opacity-30 rounded-lg text-slate-700 dark:text-slate-200"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        onClick={() => handleMoveStep(index, index + 1)}
                        disabled={index === currentAlgoOrder.length - 1}
                        className="p-1.5 bg-slate-200 dark:bg-slate-700 disabled:opacity-30 rounded-lg text-slate-700 dark:text-slate-200"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {algoSuccess && (
              <div className="p-4 bg-emerald-100 dark:bg-emerald-950/50 border border-emerald-400 rounded-2xl text-center">
                <span className="text-2xl mb-1 block">🥪🎉</span>
                <h4 className="font-black text-emerald-900 dark:text-emerald-200 text-sm">
                  Delicious! You built a flawless step-by-step algorithm!
                </h4>
                <button
                  onClick={() => {
                    setAlgoTaskIdx(prev => (prev + 1) % algorithmTasks.length);
                    setCurrentAlgoOrder([4, 2, 1, 3]);
                    setAlgoSuccess(false);
                    setFeedbackMessage('Next routine loaded! Put the steps in order!');
                  }}
                  className="mt-3 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs transition active:scale-95"
                >
                  Try Next Routine ➡️
                </button>
              </div>
            )}
          </div>
        )}

        {/* GAME 4: MYSTERY DECOMPOSITION */}
        {activeGame === 'decomposition' && (
          <div className="space-y-6 max-w-2xl mx-auto">
            <div className="text-center">
              <span className="text-xs font-black uppercase text-purple-600 tracking-wider">
                Decomposition Superpower 🧩
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                Deconstructing a {currentDecomp.whole}
              </h3>
              <p className="text-xs text-slate-500 mt-1">{currentDecomp.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {currentDecomp.parts.map((part, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-purple-50 dark:bg-purple-950/40 rounded-2xl border border-purple-200 dark:border-purple-800"
                >
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="w-6 h-6 rounded-full bg-purple-600 text-white text-xs font-black flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <h4 className="font-black text-sm text-purple-950 dark:text-purple-200">
                      {part.name}
                    </h4>
                  </div>
                  <p className="text-xs text-purple-800 dark:text-purple-300 ml-8">
                    {part.role}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => {
                  setDecompIdx(prev => (prev + 1) % decompTasks.length);
                  setStars(prev => prev + 5);
                  const msg = 'Decomposition mystery solved! +5 Stars ⭐';
                  setFeedbackMessage(msg);
                  speakText(msg);
                  if (onRecordProgress) onRecordProgress('junior_game');
                }}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-xs shadow-md transition active:scale-95"
              >
                Deconstruct Another Object ➡️
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
