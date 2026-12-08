import React, { useState, useEffect, useRef } from 'react';
import { FormattedText } from './FormattedText';
import {
  Gamepad2,
  Trophy,
  Sparkles,
  Clock,
  Lock,
  Play,
  RotateCcw,
  Send,
  User,
  Zap,
  Target,
  Flame,
  Award,
  BookOpen,
  MessageSquare,
  ShieldAlert,
  Smile,
  CheckCircle,
  HelpCircle,
  Activity,
  Flame as FireIcon
} from 'lucide-react';
import Markdown from 'react-markdown';
import { VoiceInputButton } from './VoiceInputButton';
import { useClass } from '../context/ClassContext';
import { showToast } from '../lib/emailUtils';

interface EntertainmentCornerViewProps {
  onBackToStudy?: () => void;
  isActive?: boolean;
}

// Inspirational Study Quotes when Entertainment Time Expires / Locked
const STUDY_QUOTES = [
  {
    quote: "Knowledge is the supreme light that transforms humanity. Return to your books with renewed energy and purpose!",
    author: "Saint Kuriakose Elias Chavara (Chavara Father)",
    context: "Educational Pioneer & Visionary"
  },
  {
    quote: "Dream, dream, dream. Dreams transform into thoughts and thoughts result in action. Your hard work today crafts your future!",
    author: "Dr. A.P.J. Abdul Kalam",
    context: "Former President of India & Scientist"
  },
  {
    quote: "Arise, awake, and stop not till the goal is reached!",
    author: "Swami Vivekananda",
    context: "Youth Icon & Philosopher"
  },
  {
    quote: "I built Infinity study . hub so every student could study freely with AI and excel in exams without barriers. Now let's crush those chapters!",
    author: "Balasurya S",
    context: "15-Year-Old Founder of Infinity study . hub"
  },
  {
    quote: "Education is the most powerful weapon which you can use to change the world.",
    author: "Nelson Mandela",
    context: "Global Visionary Leader"
  }
];

export const EntertainmentCornerView: React.FC<EntertainmentCornerViewProps> = ({ onBackToStudy, isActive = true }) => {
  const { selectedClass } = useClass();
  // --- 20-Minute Break Timer & Lock State ---
  // Initial 20-minute break timer (1200 seconds = 20 minutes)
  const [breakSecondsLeft, setBreakSecondsLeft] = useState<number>(() => {
    const saved = localStorage.getItem('carmelites_break_seconds');
    if (saved) {
      const num = parseInt(saved, 10);
      if (!isNaN(num) && num > 0) return num;
    }
    return 1200;
  });
  const [isLocked, setIsLocked] = useState<boolean>(false);

  // 1-Hour Study Mode Timer State
  const [studySecondsLeft, setStudySecondsLeft] = useState<number>(3600);
  const [isStudyTimerActive, setIsStudyTimerActive] = useState<boolean>(false);
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState<number>(0);

  // Entertainment Navigation Sub-Tabs: 'ai_buddy' | 'riddles' | 'football' | 'cricket' | 'tennis'
  const [activeSubTab, setActiveSubTab] = useState<'ai_buddy' | 'riddles' | 'football' | 'cricket' | 'tennis'>('ai_buddy');

  // --- Riddles & Brain Teasers State ---
  const RIDDLES_BANK = [
    {
      question: "I have keys, but no locks. I have space, but no room. You can enter, but you can't go outside. What am I?",
      hint: "You use it every day to type your AI queries!",
      answer: "A Keyboard!",
      category: "Tech & Science"
    },
    {
      question: "What has to be broken before you can use it?",
      hint: "It's a healthy breakfast favorite packed with protein!",
      answer: "An Egg!",
      category: "Fun & Everyday"
    },
    {
      question: "I am light as a feather, yet the strongest person can't hold me for much longer than five minutes. What am I?",
      hint: "Think about human respiratory system in Biology!",
      answer: "Your Breath!",
      category: "Science"
    },
    {
      question: "What comes once in a minute, twice in a moment, but never in a thousand years?",
      hint: "Look at the spelling of the words very closely!",
      answer: "The letter 'M'!",
      category: "Word Puzzle"
    },
    {
      question: "If you have me, you want to share me. If you share me, you haven't got me. What am I?",
      hint: "Something kept quietly between best friends!",
      answer: "A Secret!",
      category: "Logic"
    },
    {
      question: "What can travel around the world while staying in a corner?",
      hint: "Stuck on an envelope sent to your school!",
      answer: "A Stamp!",
      category: "Curiosity"
    }
  ];

  const [currentRiddleIdx, setCurrentRiddleIdx] = useState<number>(0);
  const [showRiddleAnswer, setShowRiddleAnswer] = useState<boolean>(false);
  const [showRiddleHint, setShowRiddleHint] = useState<boolean>(false);
  const [riddlePoints, setRiddlePoints] = useState<number>(0);
  const [aiRiddle, setAiRiddle] = useState<{ question: string; hint: string; answer: string; category: string } | null>(null);
  const [isGeneratingRiddle, setIsGeneratingRiddle] = useState<boolean>(false);

  // --- Dedicated AI Chat State ---
  const [selectedInterest, setSelectedInterest] = useState<string>('Football');
  const [aiMessages, setAiMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; time: string }>>([
    {
      sender: 'ai',
      text: `Hey there champ! ⚽🏏🎾 Welcome to your **Infinity study . hub Entertainment Corner**! I'm your dedicated sports and entertainment AI buddy. Tell me about your favorite sports, players, team tactics, or ask me for a fun quiz!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // --- FC Mobile Style Football Mini-Game State ---
  const [footballScore, setFootballScore] = useState<number>(0);
  const [footballGoals, setFootballGoals] = useState<number>(0);
  const [footballShots, setFootballShots] = useState<number>(0);
  const [footballStreak, setFootballStreak] = useState<number>(0);
  const [footballLastResult, setFootballLastResult] = useState<string | null>(null);
  const [footballAim, setFootballAim] = useState<'top_left' | 'top_center' | 'top_right' | 'bottom_left' | 'bottom_center' | 'bottom_right'>('top_right');
  const [footballPower, setFootballPower] = useState<'low' | 'medium' | 'max'>('medium');
  const [footballKicking, setFootballKicking] = useState<boolean>(false);

  // --- Cricket Boundary Master Mini-Game State ---
  const [cricketRuns, setCricketRuns] = useState<number>(0);
  const [cricketWickets, setCricketWickets] = useState<number>(0);
  const [cricketBalls, setCricketBalls] = useState<number>(0);
  const [cricketLastDelivery, setCricketLastDelivery] = useState<string | null>(null);
  const [cricketBowlerType, setCricketBowlerType] = useState<string>('Fast Yorker');
  const [cricketTimingState, setCricketTimingState] = useState<'idle' | 'bowling' | 'hit'>('idle');

  // --- Tennis Rally & Ace Mini-Game State ---
  const [tennisPlayerScore, setTennisPlayerScore] = useState<number>(0);
  const [tennisAiScore, setTennisAiScore] = useState<number>(0);
  const [tennisAces, setTennisAces] = useState<number>(0);
  const [tennisLastShot, setTennisLastShot] = useState<string | null>(null);
  const [tennisRallying, setTennisRallying] = useState<boolean>(false);

  // --- Flying Sports Celebration State (on mount / entering view) ---
  const [showCelebration, setShowCelebration] = useState<boolean>(true);
  const [isFootballKicked, setIsFootballKicked] = useState<boolean>(true);
  const [showGoalBanner, setShowGoalBanner] = useState<boolean>(false);

  // Auto scroll to top on entering Entertainment Corner
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const playKickAudio = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(180, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.8, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // Fallback if audio muted
    }
  };

  const kickFootballEffect = () => {
    setIsFootballKicked(false);
    setShowGoalBanner(false);
    playKickAudio();
    setTimeout(() => {
      setIsFootballKicked(true);
      setTimeout(() => setShowGoalBanner(true), 900);
      setTimeout(() => setShowGoalBanner(false), 4500);
    }, 50);
  };

  // Auto-hide flying party popper celebration after 7 seconds, allow re-trigger
  useEffect(() => {
    if (showCelebration) {
      const timer = setTimeout(() => setShowCelebration(false), 7000);
      return () => clearTimeout(timer);
    }
  }, [showCelebration]);

  const triggerSportsCelebration = () => {
    setShowCelebration(false);
    kickFootballEffect();
    setTimeout(() => setShowCelebration(true), 50);
  };

  // Save break seconds to localStorage
  useEffect(() => {
    localStorage.setItem('carmelites_break_seconds', breakSecondsLeft.toString());
  }, [breakSecondsLeft]);

  // Main 20-Minute Break Timer Effect (Only ticks down when user is inside Entertainment Corner view)
  useEffect(() => {
    let timer: any = null;
    if (isActive && !isLocked && breakSecondsLeft > 0) {
      timer = setInterval(() => {
        setBreakSecondsLeft((prev) => {
          if (prev <= 1) {
            setIsLocked(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isActive, isLocked, breakSecondsLeft]);

  // 1-Hour Study Timer Effect
  useEffect(() => {
    let timer: any = null;
    if (isStudyTimerActive && studySecondsLeft > 0) {
      timer = setInterval(() => {
        setStudySecondsLeft((prev) => {
          if (prev <= 1) {
            setIsStudyTimerActive(false);
            // Unlock 20 minutes break!
            setBreakSecondsLeft(1200);
            setIsLocked(false);
            showToast('🎉 Outstanding job! You completed 1 hour of study work! 20 Minutes Entertainment Break unlocked!', 'success');
            return 3600;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isStudyTimerActive, studySecondsLeft]);

  // Auto-scroll AI chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages, aiLoading]);

  // Format MM:SS
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle Send Message to Entertainment AI
  const handleSendAiMessage = async (customPrompt?: string) => {
    const messageToSend = (customPrompt || chatInput).trim();
    if (!messageToSend) return;

    const userMsgObj = {
      sender: 'user' as const,
      text: messageToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setAiMessages((prev) => [...prev, userMsgObj]);
    if (!customPrompt) setChatInput('');
    setAiLoading(true);

    try {
      const res = await fetch('/api/entertainment-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interest: selectedInterest,
          userMessage: messageToSend,
          mode: messageToSend.toLowerCase().includes('quiz') ? 'quiz' : 'chat'
        }),
      });

      const data = await res.json();
      const replyText = data?.reply || data?.text || data?.content;
      if (replyText) {
        setAiMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: replyText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else {
        setAiMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: `That's an awesome point about ${selectedInterest}! Keep enjoying your break, and remember that a relaxed mind learns 2x faster!`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err) {
      console.error('Error contacting Entertainment AI:', err);
      setAiMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: `Awesome question! Sports strategy requires focus just like exams. What's your prediction for the next big match?`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  // --- FC Mobile Football Penalty Shootout Logic ---
  const handleFootballShoot = () => {
    if (footballKicking) return;
    setFootballKicking(true);

    setTimeout(() => {
      // Goalkeeper dives randomly to one of the 6 target zones
      const keeperPositions = ['top_left', 'top_center', 'top_right', 'bottom_left', 'bottom_center', 'bottom_right'];
      const keeperDive = keeperPositions[Math.floor(Math.random() * keeperPositions.length)];

      const isGoal = footballAim !== keeperDive || (footballPower === 'max' && Math.random() > 0.3);

      setFootballShots((prev) => prev + 1);

      if (isGoal) {
        const pts = footballPower === 'max' ? 150 : 100;
        setFootballGoals((prev) => prev + 1);
        setFootballScore((prev) => prev + pts + footballStreak * 20);
        setFootballStreak((prev) => prev + 1);
        setFootballLastResult(`⚽ GOAL! Perfect ${footballAim.replace('_', ' ').toUpperCase()} strike past the keeper! (+${pts} pts)`);
        triggerSportsCelebration();
      } else {
        setFootballStreak(0);
        setFootballLastResult(`🧤 SAVED! The goalkeeper anticipated your shot to ${footballAim.replace('_', ' ').toUpperCase()}!`);
      }

      setFootballKicking(false);
    }, 600);
  };

  // --- Cricket Boundary Master Logic ---
  const handleCricketPlayShot = (shotType: 'lofted_six' | 'ground_drive' | 'defend') => {
    if (cricketBalls >= 6 && cricketWickets < 2) {
      // reset over
      setCricketBalls(0);
    }

    setCricketTimingState('bowling');

    setTimeout(() => {
      setCricketTimingState('hit');
      const rand = Math.random();

      let outcomeText = '';
      if (shotType === 'lofted_six') {
        if (rand > 0.35) {
          setCricketRuns((prev) => prev + 6);
          outcomeText = '💥 MAXIMUM 6 RUNS! Cleared the stadium boundary with effortless power!';
        } else {
          setCricketWickets((prev) => prev + 1);
          outcomeText = '🔴 CAUGHT IN THE DEEP! Out at long-on!';
        }
      } else if (shotType === 'ground_drive') {
        if (rand > 0.2) {
          setCricketRuns((prev) => prev + 4);
          outcomeText = '⚡ BEAUTIFUL COVER DRIVE FOR 4 RUNS! Pure timing through cover point!';
        } else {
          setCricketRuns((prev) => prev + 1);
          outcomeText = '🏏 Single taken to deep mid-wicket.';
        }
      } else {
        setCricketRuns((prev) => prev + 2);
        outcomeText = '🛡️ Solid placement into the gap for 2 runs!';
      }

      setCricketBalls((prev) => prev + 1);
      setCricketLastDelivery(outcomeText);

      // Randomize next delivery bowler type
      const nextDeliveries = ['In-swing Yorker', 'Out-swing Bouncer', 'Spinning Googly', 'Slower Cutter'];
      setCricketBowlerType(nextDeliveries[Math.floor(Math.random() * nextDeliveries.length)]);
    }, 500);
  };

  // --- Tennis Ace & Rally Logic ---
  const handleTennisServe = (shot: 'ace_flat' | 'topspin_cross' | 'drop_shot') => {
    setTennisRallying(true);

    setTimeout(() => {
      const rand = Math.random();
      if (shot === 'ace_flat' && rand > 0.4) {
        setTennisPlayerScore((prev) => prev + 15);
        setTennisAces((prev) => prev + 1);
        setTennisLastShot('⚡ UNTOUCHABLE ACE! 125 mph flat serve right down the T!');
      } else if (shot === 'topspin_cross' && rand > 0.3) {
        setTennisPlayerScore((prev) => prev + 15);
        setTennisLastShot('🎾 CROSSCOURT WINNER! Deep topspin painting the baseline boundary line!');
      } else if (rand > 0.5) {
        setTennisPlayerScore((prev) => prev + 15);
        setTennisLastShot('✨ DELICATE DROP SHOT WINNER! Perfect touch right over the net!');
      } else {
        setTennisAiScore((prev) => prev + 15);
        setTennisLastShot('🔴 OUT! Ball narrowly missed the sideline.');
      }
      setTennisRallying(false);
    }, 600);
  };

  // If Entertainment Corner is locked (10 mins over)
  if (isLocked) {
    const activeQuote = STUDY_QUOTES[currentQuoteIndex];

    return (
      <div className="max-w-5xl mx-auto px-4 py-8 text-white space-y-6 animate-in fade-in duration-300">
        {/* Lock Screen Container */}
        <div className="bg-gradient-to-r from-purple-950 via-[#0e1733] to-indigo-950 border-2 border-purple-500/60 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6 text-center">
          <div className="w-20 h-20 rounded-full bg-purple-900/60 border-2 border-purple-400/80 flex items-center justify-center mx-auto text-purple-300 shadow-xl">
            <Lock size={38} className="animate-pulse" />
          </div>

          <div className="space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400 bg-amber-950/80 px-3 py-1 rounded-full border border-amber-500/40">
              20-Minute Relaxation Limit Reached
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Great Break! Time to Recharge Your Brain with Study Work
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
              In accordance with smart study balance rules, completing <span className="text-white font-bold">1 hour of study work</span> unlocks your next 20-minute relaxation break!
            </p>
          </div>

          {/* Inspirational Quote Card */}
          <div className="p-6 bg-[#0c142c] border border-purple-500/40 rounded-2xl max-w-2xl mx-auto space-y-3 shadow-xl relative overflow-hidden">
            <div className="absolute -top-6 -right-6 text-6xl opacity-10 text-purple-300 font-serif select-none">
              “
            </div>

            <p className="text-sm sm:text-base text-purple-100 font-serif italic leading-relaxed">
              "{activeQuote.quote}"
            </p>

            <div className="pt-2 border-t border-purple-800/40">
              <span className="block text-xs font-extrabold text-amber-300">{activeQuote.author}</span>
              <span className="text-[10px] text-purple-300/80 font-medium">{activeQuote.context}</span>
            </div>

            <button
              onClick={() => setCurrentQuoteIndex((prev) => (prev + 1) % STUDY_QUOTES.length)}
              className="mt-2 text-[11px] text-purple-300 hover:text-white underline font-semibold transition"
            >
              🔄 Next Motivational Quote
            </button>
          </div>

          {/* 1-Hour Focus Session Timer & Controls */}
          <div className="p-5 bg-gradient-to-r from-purple-900/50 via-indigo-900/50 to-purple-900/50 border border-purple-500/30 rounded-2xl max-w-lg mx-auto space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center justify-center space-x-2">
              <Clock size={16} className="text-amber-400" />
              <span>1-Hour Study Focus Timer</span>
            </h4>

            <div className="text-3xl font-black font-mono text-white tracking-widest">
              {formatTime(studySecondsLeft)}
            </div>

            <div className="flex justify-center space-x-3 pt-1">
              {!isStudyTimerActive ? (
                <button
                  onClick={() => setIsStudyTimerActive(true)}
                  className="bg-gradient-to-r from-amber-500 via-purple-600 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white font-extrabold text-xs px-6 py-3 rounded-xl shadow-lg transition flex items-center space-x-2"
                >
                  <Play size={16} />
                  <span>Start 1-Hour Study Session</span>
                </button>
              ) : (
                <button
                  onClick={() => setIsStudyTimerActive(false)}
                  className="bg-red-900/80 hover:bg-red-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl border border-red-500/40 transition"
                >
                  Pause Focus Timer
                </button>
              )}

              {onBackToStudy && (
                <button
                  onClick={onBackToStudy}
                  className="bg-purple-800/80 hover:bg-purple-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl border border-purple-500/40 transition flex items-center space-x-1.5"
                >
                  <BookOpen size={15} />
                  <span>Go to Study Chat</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-white animate-in fade-in duration-300 relative">
      {/* Goal Celebration Banner */}
      {showGoalBanner && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none animate-in zoom-in-75 duration-300">
          <div className="bg-gradient-to-r from-emerald-500 via-amber-400 to-pink-500 text-white font-black px-8 py-4 rounded-3xl shadow-[0_0_50px_rgba(250,204,21,0.9)] border-4 border-white text-xl sm:text-3xl flex items-center space-x-3 animate-bounce">
            <span>⚽ GOAL! SUPER KICK! 🎉</span>
          </div>
        </div>
      )}

      {/* --- Flying Sports Balls & Party Poppers Celebration Overlay --- */}
      {showCelebration && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {/* Flying Cricket Balls & Bats 🏏 🔴 */}
          <div className="absolute top-[25%] left-[-10%] text-6xl sm:text-8xl transition-all duration-[3200ms] translate-x-[115vw] translate-y-[35vh] rotate-[360deg] opacity-95 drop-shadow-[0_0_25px_rgba(245,158,11,0.9)]">
            🏏
          </div>
          <div className="absolute top-[60%] left-[-10%] text-5xl sm:text-7xl transition-all duration-[2800ms] translate-x-[110vw] -translate-y-[40vh] rotate-[480deg] opacity-90 drop-shadow-[0_0_18px_rgba(239,68,68,0.9)]">
            🔴
          </div>

          {/* Flying Tennis Rackets & Party Poppers 🎉 🎾 🏆 */}
          <div className="absolute top-[15%] right-[-10%] text-6xl sm:text-8xl transition-all duration-[2600ms] -translate-x-[110vw] translate-y-[45vh] rotate-[600deg] opacity-95 drop-shadow-[0_0_20px_rgba(34,197,94,0.9)]">
            🎾
          </div>
          <div className="absolute top-[70%] right-[-10%] text-7xl sm:text-9xl transition-all duration-[3100ms] -translate-x-[110vw] -translate-y-[50vh] rotate-[360deg] opacity-95 drop-shadow-[0_0_25px_rgba(250,204,21,0.9)]">
            🎉
          </div>
          <div className="absolute top-[35%] left-[-10%] text-6xl sm:text-8xl transition-all duration-[3800ms] translate-x-[110vw] -translate-y-[10vh] rotate-[180deg] opacity-90 drop-shadow-[0_0_20px_rgba(234,179,8,0.9)]">
            🏆
          </div>

          {/* Central Flying Banner */}
          <div className="absolute top-12 left-1/2 -translate-x-1/2 bg-gradient-to-r from-pink-600 via-purple-600 to-amber-500 text-white font-black px-6 py-3 rounded-full shadow-2xl border-2 border-amber-300 text-sm sm:text-base animate-bounce flex items-center space-x-2 pointer-events-auto">
            <span>🎉 WELCOME CHAMPION TO YOUR SPORTS BREAK! ⚽🏏🎾</span>
          </div>
        </div>
      )}

      {/* Welcome Banner with Sports Items & Re-Trigger Celebration Button */}
      <div className="bg-gradient-to-r from-purple-950 via-pink-950 to-indigo-950 border-2 border-amber-500/50 rounded-3xl p-5 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 text-center sm:text-left">
          <div className="text-3xl sm:text-4xl animate-bounce">
            ⚽🏏🎾
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-amber-300 flex items-center justify-center sm:justify-start space-x-2">
              <span>Welcome Back After Lots of Studies!</span>
              <span className="text-pink-400">🎉</span>
            </h2>
            <p className="text-xs text-purple-200">
              Sports items, flying footballs, cricket bats & balls are set up to celebrate your hard study work!
            </p>
          </div>
        </div>

        <button
          onClick={triggerSportsCelebration}
          className="bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white font-black text-xs px-5 py-2.5 rounded-full shadow-xl transition border border-amber-300 flex items-center space-x-2 shrink-0 active:scale-95"
        >
          <span>🎉 Launch Flying Sports Celebration! ⚽🏏</span>
        </button>
      </div>

      {/* Top Banner with 20-Minute Break Timer */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#0f1733] via-[#152148] to-[#0b122a] border border-pink-500/40 rounded-3xl p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="bg-pink-900/80 text-pink-300 text-xs font-extrabold px-3 py-0.5 rounded-full border border-pink-500/40 flex items-center space-x-1.5">
                <Gamepad2 size={14} />
                <span>Students Relaxation & Sports Corner</span>
              </span>
              <span className="bg-purple-900/80 text-purple-200 text-xs font-bold px-2.5 py-0.5 rounded-full border border-purple-500/30">
                Study-Break Mode
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Entertainment & Sports AI Hub
            </h1>

            <p className="text-xs text-purple-200/90 max-w-2xl">
              Talk sports with your dedicated Entertainment AI buddy or play mobile-style mini-games in Football, Cricket, and Tennis to relax your mind after studying!
            </p>
          </div>

          {/* 10-Minute Break Countdown Box */}
          <div className="bg-[#0f1733] border border-pink-500/50 rounded-2xl p-4 shadow-xl shrink-0 space-y-1.5 text-center sm:text-right min-w-[200px]">
            <div className="flex items-center justify-center sm:justify-end space-x-2 text-xs font-extrabold text-pink-300">
              <Clock size={15} className="animate-pulse text-pink-400" />
              <span>Break Time Remaining</span>
            </div>

            <div className="text-2xl font-black font-mono text-white tracking-widest">
              {formatTime(breakSecondsLeft)}
            </div>

            <p className="text-[10px] text-purple-300/80 font-medium">
              20-minute relaxation balance
            </p>
          </div>
        </div>
      </div>

      {/* Sub-Tab Navigation Bar */}
      <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
        <button
          onClick={() => setActiveSubTab('ai_buddy')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center space-x-2 shrink-0 border ${
            activeSubTab === 'ai_buddy'
              ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white border-pink-400 shadow-lg'
              : 'bg-[#0f1731] text-purple-200 border-purple-900/60 hover:bg-purple-900/40'
          }`}
        >
          <Sparkles size={16} />
          <span>AI Sports & Hobby Buddy</span>
        </button>

        <button
          onClick={() => setActiveSubTab('riddles')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center space-x-2 shrink-0 border ${
            activeSubTab === 'riddles'
              ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white border-pink-400 shadow-lg'
              : 'bg-[#0f1731] text-purple-200 border-purple-900/60 hover:bg-purple-900/40'
          }`}
        >
          <span>🧩 Riddles & Brain Teasers</span>
        </button>

        <button
          onClick={() => setActiveSubTab('football')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center space-x-2 shrink-0 border ${
            activeSubTab === 'football'
              ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white border-pink-400 shadow-lg'
              : 'bg-[#0f1731] text-purple-200 border-purple-900/60 hover:bg-purple-900/40'
          }`}
        >
          <span>⚽ FC Mobile Penalty Challenge</span>
        </button>

        <button
          onClick={() => setActiveSubTab('cricket')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center space-x-2 shrink-0 border ${
            activeSubTab === 'cricket'
              ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white border-pink-400 shadow-lg'
              : 'bg-[#0f1731] text-purple-200 border-purple-900/60 hover:bg-purple-900/40'
          }`}
        >
          <span>🏏 Cricket Boundary Master</span>
        </button>

        <button
          onClick={() => setActiveSubTab('tennis')}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center space-x-2 shrink-0 border ${
            activeSubTab === 'tennis'
              ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white border-pink-400 shadow-lg'
              : 'bg-[#0f1731] text-purple-200 border-purple-900/60 hover:bg-purple-900/40'
          }`}
        >
          <span>🎾 Tennis Ace & Rally</span>
        </button>
      </div>

      {/* SUB-VIEW 1: Dedicated AI Sports & Hobby Companion */}
      {activeSubTab === 'ai_buddy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interest Selector Sidebar (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-[#0f1731] border border-purple-900/50 rounded-2xl p-5 space-y-4 shadow-xl">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-purple-300 flex items-center space-x-2 border-b border-purple-900/50 pb-2.5">
                <Target size={16} className="text-pink-400" />
                <span>Select Your Main Interest</span>
              </h3>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: 'Football', icon: '⚽' },
                  { name: 'Cricket', icon: '🏏' },
                  { name: 'Tennis', icon: '🎾' },
                  { name: 'Gaming / eSports', icon: '🎮' },
                  { name: 'Chess & Tactics', icon: '♟️' },
                  { name: 'Motorsport / F1', icon: '🏎️' },
                  { name: 'Anime & Movies', icon: '🍿' },
                  { name: 'Music & Pop Culture', icon: '🎧' },
                ].map((item) => (
                  <button
                    key={item.name}
                    onClick={() => setSelectedInterest(item.name)}
                    className={`p-2.5 rounded-xl text-left border text-xs font-bold transition flex items-center space-x-2 ${
                      selectedInterest === item.name
                        ? 'bg-gradient-to-r from-pink-600 to-purple-600 border-pink-400 text-white shadow-md'
                        : 'bg-[#091025] border-purple-900/50 text-purple-200 hover:bg-purple-900/40'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span className="truncate">{item.name}</span>
                  </button>
                ))}
              </div>

              {/* Quick AI Action Prompts */}
              <div className="space-y-2 pt-2 border-t border-purple-900/50">
                <span className="text-[11px] font-bold text-purple-300 uppercase tracking-wider block">
                  Quick Prompts for {selectedInterest}:
                </span>
                <div className="space-y-1.5">
                  {[
                    `Give me 3 fun sports trivia questions about ${selectedInterest}`,
                    `Who is the greatest of all time in ${selectedInterest}?`,
                    `Explain a top winning strategy or tactic in ${selectedInterest}`,
                    `Tell me an inspiring story of a famous player in ${selectedInterest}`
                  ].map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendAiMessage(p)}
                      disabled={aiLoading}
                      className="w-full text-left p-2 rounded-xl bg-[#091025] hover:bg-purple-800/40 border border-purple-900/50 text-purple-200 text-[11px] font-medium transition truncate"
                    >
                      💡 {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* AI Conversation Container (8 cols) */}
          <div className="lg:col-span-8 bg-[#0f1731] border border-purple-500/40 rounded-2xl shadow-2xl flex flex-col h-[520px]">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-950 via-[#131e43] to-pink-950 p-4 border-b border-purple-800/40 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-500 flex items-center justify-center text-white font-extrabold text-sm shadow">
                  🤖
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">
                    {selectedInterest} AI Sports Companion
                  </h3>
                  <span className="text-[10px] text-pink-300 font-semibold block">
                    100% Free Infinity Study Entertainment AI
                  </span>
                </div>
              </div>

              <span className="text-xs bg-pink-950/80 text-pink-300 px-2.5 py-1 rounded-full border border-pink-500/30 font-extrabold">
                Active Topic: {selectedInterest}
              </span>
            </div>

            {/* Chat Messages */}
            <div className="p-4 overflow-y-auto custom-scrollbar flex-1 space-y-4">
              {aiMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-purple-600 text-white rounded-br-none shadow-md'
                        : 'bg-[#091025] border border-purple-500/30 text-purple-100 rounded-bl-none shadow-md'
                    }`}
                  >
                    <FormattedText content={msg.text} />
                    <span className="block text-[9px] opacity-60 mt-1 text-right">{msg.time}</span>
                  </div>
                </div>
              ))}

              {aiLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#091025] border border-purple-500/30 p-3 rounded-2xl text-xs text-purple-300 flex items-center space-x-2 animate-pulse">
                    <Sparkles size={14} className="text-pink-400 animate-spin" />
                    <span>Analyzing sports strategies & facts...</span>
                  </div>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Chat Input Bar */}
            <div className="p-3 bg-[#091025] border-t border-purple-800/40 flex items-center gap-2 shrink-0">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendAiMessage()}
                placeholder={`Ask or speak anything about ${selectedInterest}, players, match tactics, or request a quiz...`}
                className="flex-1 bg-[#0f1731] border border-purple-500/40 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-purple-400/60 focus:outline-none focus:border-pink-400"
              />

              <VoiceInputButton
                onTranscript={(transcript) => {
                  setChatInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
                }}
                className="p-2.5 bg-pink-950/80 border border-pink-500/40 text-pink-300 hover:text-white"
                title="Speak your question about sports or hobbies"
              />

              <button
                onClick={() => handleSendAiMessage()}
                disabled={aiLoading || !chatInput.trim()}
                className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-lg transition flex items-center space-x-1.5 disabled:opacity-50"
              >
                <Send size={15} />
                <span>Send</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW: Riddles & Brain Teasers */}
      {activeSubTab === 'riddles' && (
        <div className="bg-[#0f1731] border border-purple-500/40 rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-900/50 pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs bg-pink-950/80 text-pink-300 px-2.5 py-0.5 rounded-full border border-pink-500/40 font-extrabold">
                  🧩 Student Riddles & Mind Puzzles
                </span>
                <span className="text-xs bg-purple-900/60 text-purple-200 px-2 py-0.5 rounded-full border border-purple-500/30">
                  Points: {riddlePoints} ⭐
                </span>
              </div>
              <h3 className="text-xl font-black text-white mt-1">Brain Teasers, Science Riddles & Logic Puzzles</h3>
            </div>

            <button
              onClick={async () => {
                setIsGeneratingRiddle(true);
                try {
                  const res = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      message: 'Generate 1 fun, clever student riddle with category, a subtle hint, and answer. Output format strictly JSON: {"question": "...", "hint": "...", "answer": "...", "category": "..."}',
                      studentClass: selectedClass || 'Class 10',
                      subject: 'Riddles',
                    }),
                  });
                  const data = await res.json();
                  let parsed = null;
                  try {
                    const cleaned = data.reply.replace(/```json|```/g, '').trim();
                    parsed = JSON.parse(cleaned);
                  } catch {
                    parsed = {
                      question: data.reply,
                      hint: "Think logically about the clues!",
                      answer: "Check the problem carefully!",
                      category: "Brain Teaser"
                    };
                  }
                  setAiRiddle(parsed);
                  setShowRiddleAnswer(false);
                  setShowRiddleHint(false);
                } catch {
                  setAiRiddle({
                    question: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?",
                    hint: "Sound bouncing in a valley or cave!",
                    answer: "An Echo!",
                    category: "Physics & Science"
                  });
                } finally {
                  setIsGeneratingRiddle(false);
                }
              }}
              disabled={isGeneratingRiddle}
              className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-lg transition flex items-center space-x-2 shrink-0 disabled:opacity-50"
            >
              <Sparkles size={16} />
              <span>{isGeneratingRiddle ? 'Generating AI Riddle...' : 'Generate New AI Riddle'}</span>
            </button>
          </div>

          {/* Current Riddle Display Card */}
          {(() => {
            const activeRiddle = aiRiddle || RIDDLES_BANK[currentRiddleIdx % RIDDLES_BANK.length];
            return (
              <div className="bg-[#091025] border border-purple-500/30 rounded-2xl p-6 space-y-6 text-center max-w-2xl mx-auto shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-pink-300 bg-pink-900/60 px-3 py-1 rounded-full border border-pink-500/30">
                    Category: {activeRiddle.category}
                  </span>
                  <span className="text-xs font-bold text-purple-300">
                    Riddle #{currentRiddleIdx + 1}
                  </span>
                </div>

                <div className="p-4 bg-purple-950/40 rounded-xl border border-purple-800/40 min-h-[100px] flex items-center justify-center">
                  <h4 className="text-base sm:text-lg font-black text-amber-200 leading-relaxed">
                    "{activeRiddle.question}"
                  </h4>
                </div>

                {/* Hint Box */}
                {showRiddleHint && (
                  <div className="p-3 bg-indigo-950/80 border border-indigo-500/40 rounded-xl text-xs text-indigo-200 animate-in fade-in">
                    💡 <strong className="text-white">Hint:</strong> {activeRiddle.hint}
                  </div>
                )}

                {/* Answer Box */}
                {showRiddleAnswer && (
                  <div className="p-4 bg-emerald-950/80 border border-emerald-500/50 rounded-2xl text-emerald-200 font-extrabold text-sm sm:text-base animate-in zoom-in-95">
                    🎉 <strong className="text-white">Answer:</strong> {activeRiddle.answer}
                  </div>
                )}

                {/* Interactive Controls */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => setShowRiddleHint(!showRiddleHint)}
                    className="px-4 py-2 bg-indigo-900/80 hover:bg-indigo-800 text-indigo-200 text-xs font-bold rounded-xl border border-indigo-500/40 transition flex items-center space-x-1"
                  >
                    <HelpCircle size={14} />
                    <span>{showRiddleHint ? 'Hide Hint' : 'Show Hint'}</span>
                  </button>

                  <button
                    onClick={() => {
                      if (!showRiddleAnswer) {
                        setRiddlePoints((prev) => prev + 10);
                      }
                      setShowRiddleAnswer(!showRiddleAnswer);
                    }}
                    className="px-5 py-2 bg-gradient-to-r from-amber-500 to-pink-600 hover:from-amber-400 hover:to-pink-500 text-white text-xs font-extrabold rounded-xl shadow transition flex items-center space-x-1"
                  >
                    <CheckCircle size={14} />
                    <span>{showRiddleAnswer ? 'Hide Answer' : 'Reveal Answer (+10 Pts)'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setAiRiddle(null);
                      setCurrentRiddleIdx((prev) => (prev + 1) % RIDDLES_BANK.length);
                      setShowRiddleAnswer(false);
                      setShowRiddleHint(false);
                    }}
                    className="px-4 py-2 bg-purple-900/80 hover:bg-purple-800 text-purple-200 text-xs font-bold rounded-xl border border-purple-500/40 transition flex items-center space-x-1"
                  >
                    <RotateCcw size={14} />
                    <span>Next Riddle ➔</span>
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* SUB-VIEW 2: FC Mobile Style Football Penalty Challenge */}
      {activeSubTab === 'football' && (
        <div className="bg-[#0f1731] border border-purple-500/40 rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-900/50 pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs bg-emerald-950/80 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/40 font-extrabold">
                  ⚽ FC Mobile Style Penalty Shooter
                </span>
              </div>
              <h3 className="text-xl font-black text-white mt-1">Football Free-Kick & Target Challenge</h3>
            </div>

            {/* Scoreboard */}
            <div className="flex items-center space-x-4 bg-[#091025] border border-purple-500/30 px-4 py-2 rounded-2xl shadow">
              <div className="text-center">
                <span className="block text-[10px] text-purple-300 font-bold uppercase">Points</span>
                <span className="text-lg font-black text-amber-300">{footballScore}</span>
              </div>
              <div className="text-center border-l border-purple-800/50 pl-4">
                <span className="block text-[10px] text-purple-300 font-bold uppercase">Goals</span>
                <span className="text-lg font-black text-emerald-400">{footballGoals} / {footballShots}</span>
              </div>
              <div className="text-center border-l border-purple-800/50 pl-4">
                <span className="block text-[10px] text-purple-300 font-bold uppercase">Streak</span>
                <span className="text-lg font-black text-pink-400">🔥 {footballStreak}</span>
              </div>
            </div>
          </div>

          {/* Student How-To-Play Guide Banner */}
          <div className="bg-[#091025] border border-emerald-500/40 rounded-2xl p-4 shadow-lg space-y-3">
            <div className="flex items-center justify-between border-b border-purple-800/50 pb-2">
              <span className="text-emerald-300 font-extrabold text-sm flex items-center space-x-2">
                <span>📖 How to Play Penalty Shootout (3 Easy Steps):</span>
              </span>
              <span className="text-[10px] text-purple-300 font-medium bg-purple-900/60 px-2.5 py-0.5 rounded-full border border-purple-700/30">
                Student Guide
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-purple-950/60 border border-purple-700/40 rounded-xl space-y-1">
                <span className="font-extrabold text-amber-300 block">Step 1: Click a Net Target 🎯</span>
                <p className="text-purple-200 text-[11px] leading-relaxed">
                  Tap any of the 6 target boxes inside the goal net below (Top Left, Top Center, Top Right, Bottom Left, Low Center, or Bottom Right) to set your shot aim.
                </p>
              </div>
              <div className="p-3 bg-purple-950/60 border border-purple-700/40 rounded-xl space-y-1">
                <span className="font-extrabold text-pink-300 block">Step 2: Choose Power & Curve ⚡</span>
                <p className="text-purple-200 text-[11px] leading-relaxed">
                  Select <strong>Low</strong> (controlled shot), <strong>Medium</strong> (balanced), or <strong>MAX</strong> (150 pts & 70% chance to score even if goalkeeper dives right!).
                </p>
              </div>
              <div className="p-3 bg-purple-950/60 border border-purple-700/40 rounded-xl space-y-1">
                <span className="font-extrabold text-emerald-300 block">Step 3: Press "SHOOT PENALTY NOW!" ⚽</span>
                <p className="text-purple-200 text-[11px] leading-relaxed">
                  Kick the ball! Outsmart the AI keeper to score goals, build 🔥 Streaks, and earn high scores on your student profile!
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Football Goal Canvas Simulation */}
          <div className="relative bg-gradient-to-b from-slate-900 via-emerald-950 to-emerald-900 border-2 border-emerald-500/40 rounded-2xl p-6 text-center shadow-inner overflow-hidden min-h-[280px] flex flex-col justify-between">
            {/* Crossbar & Net Lines */}
            <div className="relative mx-auto w-full max-w-lg h-44 border-4 border-white rounded-t-xl bg-emerald-900/30 flex flex-col justify-between p-2 shadow-2xl">
              {/* Goalkeeper Position Indicator */}
              <div className="flex items-center justify-center space-x-2 pt-1">
                <div className="px-3 py-1 bg-amber-500/90 text-slate-950 text-xs font-black rounded-full shadow-lg animate-bounce flex items-center space-x-1">
                  <span>🧤 AI Goalkeeper Guarding Goal</span>
                </div>
              </div>

              {/* Aiming Target Grid */}
              <div className="grid grid-cols-3 gap-2 h-28 px-2 mt-1">
                {[
                  { id: 'top_left', label: 'Top Left' },
                  { id: 'top_center', label: 'Top Center' },
                  { id: 'top_right', label: 'Top Right' },
                  { id: 'bottom_left', label: 'Bottom Left' },
                  { id: 'bottom_center', label: 'Low Center' },
                  { id: 'bottom_right', label: 'Bottom Right' },
                ].map((pos) => {
                  const isSelected = footballAim === pos.id;
                  return (
                    <button
                      key={pos.id}
                      onClick={() => setFootballAim(pos.id as any)}
                      className={`rounded-xl border text-[11px] font-black transition flex flex-col items-center justify-center p-1.5 ${
                        isSelected
                          ? 'bg-gradient-to-r from-pink-600 to-purple-600 border-pink-300 text-white shadow-xl ring-2 ring-pink-400 scale-[1.02]'
                          : 'bg-white/10 border-white/20 text-white/90 hover:bg-white/20'
                      }`}
                    >
                      <span>{isSelected ? '🎯 TARGET' : pos.label}</span>
                      <span className="text-[9px] opacity-75 font-normal">
                        {isSelected ? 'SELECTED ⚽' : 'Click to Aim'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ball & Kick Action */}
            <div className="pt-4 flex flex-col items-center justify-center space-y-3">
              {footballLastResult && (
                <div className="p-2.5 bg-black/60 border border-emerald-400/50 rounded-xl text-xs font-black text-amber-300 shadow-xl max-w-md animate-in fade-in">
                  {footballLastResult}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center space-y-3 sm:space-y-0 sm:space-x-4">
                {/* Power Selector */}
                <div className="flex items-center space-x-1 bg-[#091025] p-1.5 rounded-xl border border-purple-500/30">
                  <span className="text-[10px] text-purple-300 font-bold px-2">Shot Curve:</span>
                  {(['low', 'medium', 'max'] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setFootballPower(p)}
                      className={`px-3 py-1 text-[10px] font-black rounded-lg uppercase transition ${
                        footballPower === p ? 'bg-pink-600 text-white shadow' : 'text-purple-300 hover:text-white'
                      }`}
                    >
                      {p === 'max' ? '🔥 MAX' : p}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleFootballShoot}
                  disabled={footballKicking}
                  className="bg-gradient-to-r from-emerald-500 via-pink-600 to-purple-600 hover:from-emerald-400 hover:to-purple-500 text-white font-black text-xs px-6 py-3 rounded-xl shadow-2xl transition flex items-center space-x-2 disabled:opacity-50 active:scale-95"
                >
                  <Target size={16} />
                  <span>{footballKicking ? '⚽ Kicking Penalty...' : '⚽ SHOOT PENALTY NOW!'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: Cricket Boundary Master Challenge */}
      {activeSubTab === 'cricket' && (
        <div className="bg-[#0f1731] border border-purple-500/40 rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-900/50 pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs bg-amber-950/80 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-500/40 font-extrabold">
                  🏏 Real Cricket Style Boundary Master
                </span>
              </div>
              <h3 className="text-xl font-black text-white mt-1">Cricket 6-Ball Over Challenge</h3>
            </div>

            {/* Cricket Scorecard */}
            <div className="flex items-center space-x-4 bg-[#091025] border border-purple-500/30 px-4 py-2 rounded-2xl shadow">
              <div className="text-center">
                <span className="block text-[10px] text-purple-300 font-bold uppercase">Runs</span>
                <span className="text-lg font-black text-amber-300">{cricketRuns}</span>
              </div>
              <div className="text-center border-l border-purple-800/50 pl-4">
                <span className="block text-[10px] text-purple-300 font-bold uppercase">Wickets</span>
                <span className="text-lg font-black text-red-400">{cricketWickets} / 2</span>
              </div>
              <div className="text-center border-l border-purple-800/50 pl-4">
                <span className="block text-[10px] text-purple-300 font-bold uppercase">Over Balls</span>
                <span className="text-lg font-black text-purple-300">{cricketBalls} / 6</span>
              </div>
            </div>
          </div>

          {/* Interactive Cricket Pitch Simulator */}
          <div className="relative bg-gradient-to-b from-amber-950 via-emerald-950 to-emerald-900 border-2 border-amber-500/40 rounded-2xl p-6 text-center shadow-inner overflow-hidden space-y-4">
            <div className="flex items-center justify-between bg-black/40 border border-amber-500/30 p-3 rounded-xl">
              <span className="text-xs font-bold text-amber-200">
                Bowler Delivery: <span className="text-white font-extrabold">{cricketBowlerType}</span>
              </span>
              <span className="text-[11px] text-purple-200 font-semibold">
                Status: {cricketTimingState === 'bowling' ? '⚡ Ball in flight!' : 'Batter Ready'}
              </span>
            </div>

            {cricketLastDelivery && (
              <div className="p-3 bg-black/60 border border-amber-400/50 rounded-xl text-xs sm:text-sm font-black text-amber-300 shadow-xl max-w-lg mx-auto">
                {cricketLastDelivery}
              </div>
            )}

            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => handleCricketPlayShot('lofted_six')}
                disabled={cricketWickets >= 2}
                className="bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white font-black text-xs px-5 py-3 rounded-xl shadow-xl transition flex items-center space-x-1.5 disabled:opacity-50"
              >
                <span>💥 LOFTED SHOT (AIM FOR 6)</span>
              </button>

              <button
                onClick={() => handleCricketPlayShot('ground_drive')}
                disabled={cricketWickets >= 2}
                className="bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-black text-xs px-5 py-3 rounded-xl shadow-xl transition flex items-center space-x-1.5 disabled:opacity-50"
              >
                <span>⚡ COVER DRIVE (AIM FOR 4)</span>
              </button>

              <button
                onClick={() => handleCricketPlayShot('defend')}
                disabled={cricketWickets >= 2}
                className="bg-purple-800/80 hover:bg-purple-700 text-white font-bold text-xs px-4 py-3 rounded-xl border border-purple-500/40 transition"
              >
                <span>🛡️ DEFEND & STEAL 2</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 4: Tennis Ace & Rally Championship */}
      {activeSubTab === 'tennis' && (
        <div className="bg-[#0f1731] border border-purple-500/40 rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-900/50 pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs bg-indigo-950/80 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-500/40 font-extrabold">
                  🎾 Grand Slam Tennis Rally
                </span>
              </div>
              <h3 className="text-xl font-black text-white mt-1">Tennis Ace & Precision Championship</h3>
            </div>

            {/* Scorecard */}
            <div className="flex items-center space-x-4 bg-[#091025] border border-purple-500/30 px-4 py-2 rounded-2xl shadow">
              <div className="text-center">
                <span className="block text-[10px] text-purple-300 font-bold uppercase">You</span>
                <span className="text-lg font-black text-indigo-300">{tennisPlayerScore}</span>
              </div>
              <div className="text-center border-l border-purple-800/50 pl-4">
                <span className="block text-[10px] text-purple-300 font-bold uppercase">AI Opponent</span>
                <span className="text-lg font-black text-purple-300">{tennisAiScore}</span>
              </div>
              <div className="text-center border-l border-purple-800/50 pl-4">
                <span className="block text-[10px] text-purple-300 font-bold uppercase">Aces</span>
                <span className="text-lg font-black text-amber-300">⚡ {tennisAces}</span>
              </div>
            </div>
          </div>

          {/* Interactive Tennis Court */}
          <div className="relative bg-gradient-to-b from-blue-950 via-indigo-950 to-blue-900 border-2 border-indigo-500/40 rounded-2xl p-6 text-center shadow-inner overflow-hidden space-y-4">
            {tennisLastShot && (
              <div className="p-3 bg-black/60 border border-indigo-400/50 rounded-xl text-xs sm:text-sm font-black text-indigo-200 shadow-xl max-w-lg mx-auto">
                {tennisLastShot}
              </div>
            )}

            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => handleTennisServe('ace_flat')}
                disabled={tennisRallying}
                className="bg-gradient-to-r from-indigo-600 via-pink-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-xs px-5 py-3 rounded-xl shadow-xl transition flex items-center space-x-1.5 disabled:opacity-50"
              >
                <span>⚡ FLAT POWER SERVE (ACE)</span>
              </button>

              <button
                onClick={() => handleTennisServe('topspin_cross')}
                disabled={tennisRallying}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs px-5 py-3 rounded-xl shadow-xl transition flex items-center space-x-1.5 disabled:opacity-50"
              >
                <span>🎾 CROSSCOURT FOREHAND WINNER</span>
              </button>

              <button
                onClick={() => handleTennisServe('drop_shot')}
                disabled={tennisRallying}
                className="bg-purple-800/80 hover:bg-purple-700 text-white font-bold text-xs px-4 py-3 rounded-xl border border-purple-500/40 transition"
              >
                <span>✨ DELICATE DROP SHOT</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
