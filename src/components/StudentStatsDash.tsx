import React, { useState, useEffect, useRef } from 'react';
import {
  GraduationCap,
  Flame,
  Sparkles,
  ChevronDown,
  Award,
  Zap,
  TrendingUp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserProfile } from '../types';
import { useGamification } from '../context/GamificationContext';
import { useClass } from '../context/ClassContext';

interface StudentStatsDashProps {
  user: UserProfile;
  onOpenClassHub?: () => void;
  onOpenDashboard?: () => void;
}

// Particle parameters for the subtle fire & sparkle burst
interface SparkleParticle {
  id: number;
  startX: number;
  endX: number;
  endY: number;
  scale: number;
  rotate: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
  type: 'sparkle' | 'flame';
}

const STREAK_FIRE_PARTICLES: SparkleParticle[] = [
  { id: 1, startX: -14, endX: -28, endY: -32, scale: 1.15, rotate: -25, size: 14, duration: 1.5, delay: 0.04, color: '#f59e0b', type: 'sparkle' },
  { id: 2, startX: 12, endX: 26, endY: -36, scale: 1.25, rotate: 30, size: 15, duration: 1.6, delay: 0.08, color: '#fbbf24', type: 'sparkle' },
  { id: 3, startX: -6, endX: -12, endY: -40, scale: 0.95, rotate: 15, size: 12, duration: 1.45, delay: 0.16, color: '#ea580c', type: 'flame' },
  { id: 4, startX: 18, endX: 32, endY: -26, scale: 0.9, rotate: -35, size: 11, duration: 1.35, delay: 0.22, color: '#fde047', type: 'sparkle' },
  { id: 5, startX: -20, endX: -34, endY: -20, scale: 1.0, rotate: 40, size: 12, duration: 1.4, delay: 0.12, color: '#f43f5e', type: 'flame' },
  { id: 6, startX: 2, endX: 4, endY: -44, scale: 1.2, rotate: -12, size: 14, duration: 1.7, delay: 0.26, color: '#fb923c', type: 'sparkle' },
];

export const StudentStatsDash: React.FC<StudentStatsDashProps> = ({
  user,
  onOpenClassHub,
  onOpenDashboard,
}) => {
  const {
    xp,
    level,
    tierName,
    currentTier,
    nextLevelCeilingXp,
    levelProgressPercent,
    streak,
    isStreakActiveToday,
  } = useGamification();
  const { selectedClass } = useClass();

  const displayClass = selectedClass || user.studentClass || user.grade || 'Class 10';
  const studentName = user.name || user.studentEmail?.split('@')[0] || 'Student';

  // Animation state for the daily streak counter when a daily study goal is completed
  const [isStreakIgnited, setIsStreakIgnited] = useState(false);
  const [igniteKey, setIgniteKey] = useState(0);
  const igniteTimerRef = useRef<NodeJS.Timeout | null>(null);

  const triggerStreakFireEffect = () => {
    setIsStreakIgnited(true);
    setIgniteKey((k) => k + 1);

    if (igniteTimerRef.current) {
      clearTimeout(igniteTimerRef.current);
    }

    igniteTimerRef.current = setTimeout(() => {
      setIsStreakIgnited(false);
    }, 2400);
  };

  useEffect(() => {
    const handleGoalCompleted = () => {
      triggerStreakFireEffect();
    };

    window.addEventListener('infinity:daily-goal-completed', handleGoalCompleted);
    window.addEventListener('infinity:study-goal-completed', handleGoalCompleted);

    return () => {
      window.removeEventListener('infinity:daily-goal-completed', handleGoalCompleted);
      window.removeEventListener('infinity:study-goal-completed', handleGoalCompleted);
      if (igniteTimerRef.current) {
        clearTimeout(igniteTimerRef.current);
      }
    };
  }, []);

  return (
    <div
      id="student-stats-dashboard-bar"
      className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mb-4 animate-in fade-in duration-300"
    >
      <div className="relative bg-gradient-to-r from-[#111831]/90 via-[#131c3c]/90 to-[#0e152c]/90 backdrop-blur-2xl border border-purple-500/30 hover:border-purple-500/50 rounded-2xl sm:rounded-3xl p-3 sm:p-4 shadow-[0_8px_30px_rgba(0,0,0,0.6)] transition-all">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-1/4 w-48 h-12 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-48 h-12 bg-pink-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
          
          {/* SECTION 1: CLASS SELECTION & SYLLABUS PILL */}
          <div className="flex items-center justify-between md:justify-start gap-2.5">
            <button
              type="button"
              onClick={onOpenClassHub}
              id="student-class-selector-pill"
              className="flex items-center space-x-2.5 bg-gradient-to-r from-indigo-950/90 to-purple-950/90 hover:from-indigo-900 hover:to-purple-900 border border-indigo-500/50 hover:border-indigo-400 px-3.5 py-2 rounded-2xl text-xs font-bold text-indigo-100 shadow-md shadow-indigo-950/50 transition-all active:scale-95 cursor-pointer group shrink-0"
              title="Click to Switch Class / View CBSE NCERT Syllabus & Competency Guides"
            >
              <div className="w-7 h-7 rounded-xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-indigo-300 group-hover:scale-110 transition-transform">
                <GraduationCap size={15} />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-indigo-300 font-semibold leading-none uppercase tracking-wider">
                  Academic Class
                </span>
                <div className="flex items-center space-x-1 mt-0.5">
                  <span className="text-xs font-black text-white">{displayClass}</span>
                  <ChevronDown size={12} className="text-indigo-400 group-hover:translate-y-0.5 transition-transform" />
                </div>
              </div>
            </button>

            {/* Student Welcome Brief */}
            <div className="hidden sm:flex flex-col text-left border-l border-purple-800/40 pl-3">
              <span className="text-[10px] text-purple-300/80 font-medium">Logged in Scholar</span>
              <span className="text-xs font-bold text-purple-100 truncate max-w-[140px]">
                {studentName}
              </span>
            </div>
          </div>

          {/* SECTION 2: LEVEL & XP PROGRESS BAR (Interactive Progress Dashboard Trigger) */}
          <button
            id="gamification-level-badge"
            type="button"
            onClick={onOpenDashboard}
            className="flex-1 max-w-xl bg-gradient-to-r from-purple-950/80 via-[#131e41]/90 to-purple-950/80 hover:from-purple-900/90 hover:to-[#182654]/90 border border-purple-500/50 hover:border-amber-400/80 px-4 py-2 rounded-2xl text-xs shadow-md transition-all cursor-pointer group text-left"
            title={`Click to open Student Progress Dashboard (Level ${level}: ${tierName} • ${xp} / ${nextLevelCeilingXp} XP)`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center space-x-2">
                <span className="text-base group-hover:scale-125 transition-transform">
                  {currentTier.badgeIcon || '🎓'}
                </span>
                <span className={`text-xs font-black ${currentTier.color || 'text-amber-300'}`}>
                  Lvl {level} • {tierName}
                </span>
                <span className="text-[10px] bg-purple-900/70 border border-purple-700/50 text-purple-200 px-1.5 py-0.2 rounded-md font-semibold hidden sm:inline">
                  +{Math.max(0, nextLevelCeilingXp - xp)} XP to Next Rank
                </span>
              </div>
              <div className="flex items-center space-x-1 text-purple-300 text-[11px] font-bold">
                <Sparkles size={12} className="text-amber-400" />
                <span>{xp} / {nextLevelCeilingXp} XP</span>
              </div>
            </div>

            {/* Visual Level Progress Bar */}
            <div className="w-full bg-[#080d20] rounded-full h-2 overflow-hidden border border-purple-800/60 p-0.5">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-pink-500 to-purple-400 rounded-full transition-all duration-700 ease-out shadow-[0_0_10px_rgba(236,72,153,0.5)]"
                style={{ width: `${Math.min(100, Math.max(5, levelProgressPercent))}%` }}
              />
            </div>
          </button>

          {/* SECTION 3: FIRE DAY STREAK WITH SUBTLE FRAMER-MOTION FIRE/SPARKLE EFFECT */}
          <div className="relative">
            <motion.div
              key={`streak-badge-${igniteKey}`}
              animate={
                isStreakIgnited
                  ? {
                      scale: [1, 1.08, 0.98, 1.04, 1],
                      boxShadow: [
                        '0 0 0px rgba(245, 158, 11, 0)',
                        '0 0 24px rgba(245, 158, 11, 0.75), 0 0 45px rgba(234, 88, 12, 0.45)',
                        '0 0 16px rgba(245, 158, 11, 0.5)',
                        '0 0 0px rgba(245, 158, 11, 0)',
                      ],
                      borderColor: [
                        'rgba(245, 158, 11, 0.4)',
                        'rgba(251, 191, 36, 1)',
                        'rgba(249, 115, 22, 0.85)',
                        'rgba(245, 158, 11, 0.4)',
                      ],
                    }
                  : {}
              }
              transition={{ duration: 1.8, ease: 'easeInOut' }}
              className={`relative flex items-center space-x-2.5 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all shrink-0 border select-none cursor-pointer overflow-visible ${
                isStreakActiveToday || isStreakIgnited
                  ? 'bg-gradient-to-r from-amber-950/90 via-orange-950/90 to-amber-950/90 border-amber-500/60 text-amber-200 shadow-md shadow-amber-950/40'
                  : 'bg-purple-950/60 border-purple-800/40 text-purple-300/80'
              }`}
              onClick={triggerStreakFireEffect}
              title={
                isStreakIgnited
                  ? '🔥 Daily Study Goal Achieved! Streak Fire & Sparkles Ignited!'
                  : isStreakActiveToday
                  ? `🔥 ${streak} Day Streak Active! Keep studying today to earn daily bonus XP!`
                  : `🔥 ${streak} Day Streak! Ask a doubt or complete a daily goal to maintain today's streak.`
              }
            >
              {/* Animated Flame Icon Container */}
              <motion.div
                animate={
                  isStreakIgnited
                    ? {
                        scale: [1, 1.35, 1.15, 1.28, 1],
                        rotate: [0, -10, 10, -6, 6, 0],
                        filter: [
                          'drop-shadow(0 0 0px rgba(245, 158, 11, 0))',
                          'drop-shadow(0 0 12px rgba(245, 158, 11, 0.95)) drop-shadow(0 0 20px rgba(234, 88, 12, 0.8))',
                          'drop-shadow(0 0 6px rgba(245, 158, 11, 0.6))',
                          'drop-shadow(0 0 0px rgba(245, 158, 11, 0))',
                        ],
                      }
                    : {}
                }
                transition={{ duration: 1.6, ease: 'easeOut' }}
                className={`w-7 h-7 rounded-xl flex items-center justify-center relative ${
                  isStreakActiveToday || isStreakIgnited
                    ? 'bg-amber-500/20 text-amber-400'
                    : 'bg-purple-900/40 text-purple-400'
                }`}
              >
                <Flame
                  size={16}
                  className={
                    isStreakActiveToday || isStreakIgnited
                      ? 'text-amber-400 animate-pulse'
                      : 'text-amber-500/60'
                  }
                />
              </motion.div>

              {/* Streak Text & Status */}
              <div className="flex flex-col text-left">
                <div className="flex items-center space-x-1">
                  <span className="text-xs font-black text-amber-300">
                    {streak} {streak === 1 ? 'Day' : 'Days'}
                  </span>
                  {(isStreakActiveToday || isStreakIgnited) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                  )}
                </div>

                {/* Smooth label swap during goal completion */}
                <AnimatePresence mode="wait">
                  {isStreakIgnited ? (
                    <motion.span
                      key="ignited-label"
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      transition={{ duration: 0.2 }}
                      className="text-[10px] text-amber-300 font-extrabold leading-none bg-amber-500/25 px-1 rounded text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-300 to-yellow-200"
                    >
                      Goal Boosted! ✨
                    </motion.span>
                  ) : (
                    <motion.span
                      key="normal-label"
                      initial={{ opacity: 0, y: -3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 3 }}
                      transition={{ duration: 0.2 }}
                      className="text-[10px] text-amber-400/90 font-medium leading-none"
                    >
                      {isStreakActiveToday ? 'Streak Active 🔥' : 'Maintain Streak'}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              {/* Subtle Sparkle & Ember Particles Burst with framer-motion */}
              <AnimatePresence>
                {isStreakIgnited && (
                  <div className="absolute inset-0 pointer-events-none overflow-visible">
                    {/* Expanding Radiance Aura Ring */}
                    <motion.div
                      initial={{ scale: 0.75, opacity: 0.85 }}
                      animate={{ scale: 1.45, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.25, ease: 'easeOut' }}
                      className="absolute inset-0 rounded-2xl border-2 border-amber-400/70 shadow-[0_0_24px_rgba(245,158,11,0.6)]"
                    />

                    {/* Floating Fire Embers & Sparkles */}
                    {STREAK_FIRE_PARTICLES.map((particle) => (
                      <motion.span
                        key={`streak-particle-${igniteKey}-${particle.id}`}
                        initial={{
                          x: particle.startX,
                          y: 0,
                          scale: 0,
                          opacity: 0,
                          rotate: 0,
                        }}
                        animate={{
                          x: particle.endX,
                          y: particle.endY,
                          scale: [0, particle.scale, 0],
                          opacity: [0, 1, 0],
                          rotate: particle.rotate,
                        }}
                        transition={{
                          duration: particle.duration,
                          delay: particle.delay,
                          ease: 'easeOut',
                        }}
                        className="absolute top-1/2 left-1/2 flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
                        style={{ color: particle.color }}
                      >
                        {particle.type === 'sparkle' ? (
                          <Sparkles
                            size={particle.size}
                            className="drop-shadow-[0_0_8px_currentColor]"
                          />
                        ) : (
                          <Flame
                            size={particle.size}
                            className="drop-shadow-[0_0_8px_currentColor]"
                          />
                        )}
                      </motion.span>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
};
