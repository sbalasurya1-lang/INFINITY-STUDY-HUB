import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';

export interface LevelInfo {
  level: number;
  title: string;
  rankTitle: string;
  minXp: number;
  maxXp: number;
  badgeIcon: string;
  color: string;
  tierName: string;
}

export interface FloatingXpToast {
  id: string;
  amount: number;
  reason: string;
  isLimitWarning?: boolean;
  x?: number;
  y?: number;
}

export interface MilestoneModalData {
  type: 'level' | 'streak' | 'tier';
  title: string;
  subtitle: string;
  rewardBadge: string;
  highlightText: string;
  levelNumber?: number;
}

export interface DailyXpTracker {
  date: string; // YYYY-MM-DD
  chatXp: number;
  chatMessageCount: number;
  chatSessionsAwarded: string[];
  downloadedPdfIds: string[];
  completedGoalIds: string[];
  dailyGoalsBonusAwarded: boolean;
  passedQuizCount: number;
  completedLabIds: string[];
  totalDailyXp: number;
}

export interface TierInfo {
  name: string;
  badgeIcon: string;
  color: string;
  ringColor: string;
  bgGradient: string;
}

export interface GamificationState {
  xp: number;
  level: number;
  rankTitle: string;
  streak: number;
  lastActiveDate: string;
  dailyXpEarned: DailyXpTracker;
}

export const DAILY_XP_CAP = 150;

/**
 * PROGRESSIVE LEVELING CURVE (Tiered Ranks):
 * - Level 1 (Bronze): 0 - 100 XP (Title: "Bronze Scholar")
 * - Level 2 (Silver): 101 - 300 XP (Title: "Silver Scholar")
 * - Level 3 (Gold): 301 - 700 XP (Title: "Gold Scholar")
 * - Level 4 (Platinum): 701 - 1500 XP (Title: "Platinum Scholar")
 * - Level 5 (Diamond): 1501+ XP (Title: "Diamond Scholar")
 */
export const LEVEL_TIERS: LevelInfo[] = [
  {
    level: 1,
    title: 'Bronze Scholar',
    rankTitle: 'Bronze Scholar',
    minXp: 0,
    maxXp: 100,
    badgeIcon: '🥉',
    color: 'text-amber-400',
    tierName: 'Bronze Scholar',
  },
  {
    level: 2,
    title: 'Silver Scholar',
    rankTitle: 'Silver Scholar',
    minXp: 101,
    maxXp: 300,
    badgeIcon: '🥈',
    color: 'text-slate-200',
    tierName: 'Silver Scholar',
  },
  {
    level: 3,
    title: 'Gold Scholar',
    rankTitle: 'Gold Scholar',
    minXp: 301,
    maxXp: 700,
    badgeIcon: '🥇',
    color: 'text-yellow-300',
    tierName: 'Gold Scholar',
  },
  {
    level: 4,
    title: 'Platinum Scholar',
    rankTitle: 'Platinum Scholar',
    minXp: 701,
    maxXp: 1500,
    badgeIcon: '💎',
    color: 'text-cyan-300',
    tierName: 'Platinum Scholar',
  },
  {
    level: 5,
    title: 'Diamond Scholar',
    rankTitle: 'Diamond Scholar',
    minXp: 1501,
    maxXp: 5000,
    badgeIcon: '👑',
    color: 'text-purple-300',
    tierName: 'Diamond Scholar',
  },
];

export function getLevelForXp(xp: number): LevelInfo {
  const safeXp = Math.max(0, xp || 0);
  if (safeXp <= 100) return LEVEL_TIERS[0];
  if (safeXp <= 300) return LEVEL_TIERS[1];
  if (safeXp <= 700) return LEVEL_TIERS[2];
  if (safeXp <= 1500) return LEVEL_TIERS[3];
  return LEVEL_TIERS[4];
}

export function getTierForLevel(level: number): TierInfo {
  const info = LEVEL_TIERS.find((t) => t.level === level) || LEVEL_TIERS[0];
  return {
    name: info.rankTitle,
    badgeIcon: info.badgeIcon,
    color: info.color,
    ringColor: 'border-cyan-400/50',
    bgGradient: 'from-purple-900/40 to-indigo-900/40',
  };
}

export function getTodayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDayDifference(dateStr1: string, dateStr2: string): number {
  if (!dateStr1 || !dateStr2) return 999;
  try {
    const d1 = new Date(dateStr1 + 'T00:00:00');
    const d2 = new Date(dateStr2 + 'T00:00:00');
    const diffTime = d2.getTime() - d1.getTime();
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
  } catch {
    return 999;
  }
}

const STORAGE_KEY = 'infinity_user_stats';
const LEDGER_KEY = 'infinity_action_ledger_v2';

interface GamificationContextType {
  xp: number;
  level: number;
  rankTitle: string;
  levelTitle: string;
  tierName: string;
  currentTier: TierInfo;
  currentLevelInfo: LevelInfo;
  nextLevelInfo: LevelInfo | null;
  currentLevelFloorXp: number;
  nextLevelCeilingXp: number;
  xpInCurrentLevel: number;
  xpNeededForNextLevel: number;
  levelProgressPercent: number;
  streak: number;
  isStreakActiveToday: boolean;
  hasLeveledUp: boolean;
  floatingXpList: FloatingXpToast[];
  milestoneModal: MilestoneModalData | null;
  dailyTracker: DailyXpTracker;
  dailyXpCap: number;
  // Core XP & Activity methods
  addXP: (amount: number, reason: string, coords?: { x: number; y: number }, ignoreDailyCap?: boolean) => boolean;
  addXp: (amount: number, reason: string, coords?: { x: number; y: number }, ignoreDailyCap?: boolean) => boolean;
  addChatXp: (message: string, sessionId?: string, totalMessagesInSession?: number) => boolean;
  addGoalXp: (goalId: string, goalTitle?: string) => boolean;
  addDailyGoalsBonusXp: () => boolean;
  addQuizCompletionXp: (totalQuestions: number, correctCount: number, topic: string) => number;
  addMasterPdfDownloadXp: (chapterName: string, subject?: string, grade?: string) => boolean;
  addLabScenarioXp: (scenarioId: string, scenarioName?: string) => boolean;
  addSimulatorXp: (simulatorId: string, simulatorName?: string) => boolean;
  addFlashcardDeckXp: (deckId: string, deckTitle?: string) => boolean;
  addChapterSummaryXp: (chapterId: string, chapterTitle?: string) => boolean;
  addHomeworkSolvedXp: (questionId: string, questionTitle?: string) => boolean;
  recordLearningActivity: (activityName?: string) => void;
  closeMilestoneModal: () => void;
  playXpSound: () => void;
  playCelebrationSound: () => void;
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

// Web Audio API synth sound generators
function playSynthTone(frequencies: number[], duration = 0.15, type: OscillatorType = 'sine') {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    frequencies.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.08);

      gain.gain.setValueAtTime(0.14, ctx.currentTime + index * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.08 + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + index * 0.08);
      osc.stop(ctx.currentTime + index * 0.08 + duration);
    });
  } catch {
    // Fallback if audio suspended
  }
}

function getInitialState(): GamificationState {
  const today = getTodayString();
  const defaultTracker: DailyXpTracker = {
    date: today,
    chatXp: 0,
    chatMessageCount: 0,
    chatSessionsAwarded: [],
    downloadedPdfIds: [],
    completedGoalIds: [],
    dailyGoalsBonusAwarded: false,
    passedQuizCount: 0,
    completedLabIds: [],
    totalDailyXp: 0,
  };

  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('infinity_core_gamification') ||
      localStorage.getItem('infinity_gamification_data');

    if (raw) {
      const parsed = JSON.parse(raw);
      const xp = typeof parsed.xp === 'number' ? Math.max(0, parsed.xp) : (typeof parsed.totalXP === 'number' ? Math.max(0, parsed.totalXP) : 0);
      const levelMeta = getLevelForXp(xp);
      const lastActiveDate = typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : today;

      const rawStreak = typeof parsed.streak === 'number' ? Math.max(0, parsed.streak) : (typeof parsed.streakCount === 'number' ? Math.max(0, parsed.streakCount) : 0);
      const dayDiff = getDayDifference(lastActiveDate, today);

      // Persistent Streak logic on initial load:
      let streak = rawStreak;
      if (dayDiff > 1) {
        streak = 0;
      } else if (streak === 0 && dayDiff <= 1) {
        streak = 1;
      }

      let dailyXpEarned = defaultTracker;
      if (parsed.dailyXpEarned && parsed.dailyXpEarned.date === today) {
        dailyXpEarned = {
          date: today,
          chatXp: Number(parsed.dailyXpEarned.chatXp) || 0,
          chatMessageCount: Number(parsed.dailyXpEarned.chatMessageCount) || 0,
          chatSessionsAwarded: Array.isArray(parsed.dailyXpEarned.chatSessionsAwarded) ? parsed.dailyXpEarned.chatSessionsAwarded : [],
          downloadedPdfIds: Array.isArray(parsed.dailyXpEarned.downloadedPdfIds) ? parsed.dailyXpEarned.downloadedPdfIds : [],
          completedGoalIds: Array.isArray(parsed.dailyXpEarned.completedGoalIds) ? parsed.dailyXpEarned.completedGoalIds : [],
          dailyGoalsBonusAwarded: Boolean(parsed.dailyXpEarned.dailyGoalsBonusAwarded),
          passedQuizCount: Number(parsed.dailyXpEarned.passedQuizCount) || 0,
          completedLabIds: Array.isArray(parsed.dailyXpEarned.completedLabIds) ? parsed.dailyXpEarned.completedLabIds : [],
          totalDailyXp: Number(parsed.dailyXpEarned.totalDailyXp) || 0,
        };
      }

      return {
        xp,
        level: levelMeta.level,
        rankTitle: levelMeta.rankTitle,
        streak,
        lastActiveDate,
        dailyXpEarned,
      };
    }
  } catch (e) {
    console.error('Failed to parse gamification state:', e);
  }

  // Exact baseline starting state
  return {
    xp: 0,
    level: 1,
    rankTitle: 'Bronze Scholar',
    streak: 0,
    lastActiveDate: today,
    dailyXpEarned: defaultTracker,
  };
}

export const GamificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GamificationState>(getInitialState);
  const [floatingXpList, setFloatingXpList] = useState<FloatingXpToast[]>([]);
  const [milestoneModal, setMilestoneModal] = useState<MilestoneModalData | null>(null);
  const [hasLeveledUp, setHasLeveledUp] = useState<boolean>(false);

  // 24-Hour Action Ledger mapping action keys to timestamps
  const [actionLedger, setActionLedger] = useState<{ [key: string]: number }>(() => {
    try {
      const raw = localStorage.getItem(LEDGER_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  });

  const actionLedgerRef = useRef(actionLedger);
  useEffect(() => {
    actionLedgerRef.current = actionLedger;
    try {
      localStorage.setItem(LEDGER_KEY, JSON.stringify(actionLedger));
    } catch {}
  }, [actionLedger]);

  const today = getTodayString();
  const isStreakActiveToday = state.lastActiveDate === today && state.streak > 0;

  // Level info
  const currentLevelInfo = getLevelForXp(state.xp);
  const currentLevel = currentLevelInfo.level;
  const currentTier = getTierForLevel(currentLevel);
  const nextLevelInfo = currentLevel < 5 ? LEVEL_TIERS[currentLevel] : null;

  let currentLevelFloorXp = 0;
  let nextLevelCeilingXp = 100;

  if (currentLevel === 1) {
    currentLevelFloorXp = 0;
    nextLevelCeilingXp = 100;
  } else if (currentLevel === 2) {
    currentLevelFloorXp = 100;
    nextLevelCeilingXp = 300;
  } else if (currentLevel === 3) {
    currentLevelFloorXp = 300;
    nextLevelCeilingXp = 700;
  } else if (currentLevel === 4) {
    currentLevelFloorXp = 700;
    nextLevelCeilingXp = 1500;
  } else {
    currentLevelFloorXp = 1500;
    nextLevelCeilingXp = 5000;
  }

  const xpInCurrentLevel = Math.max(0, state.xp - currentLevelFloorXp);
  const xpNeededForNextLevel = Math.max(1, nextLevelCeilingXp - currentLevelFloorXp);
  const levelProgressPercent = nextLevelInfo
    ? Math.min(100, Math.max(0, Math.round((xpInCurrentLevel / xpNeededForNextLevel) * 100)))
    : 100;

  // Persist State to localStorage
  const persistState = useCallback((newState: GamificationState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      localStorage.setItem(
        'infinity_core_gamification',
        JSON.stringify({
          totalXP: newState.xp,
          level: newState.level,
          tierName: newState.rankTitle,
          streakCount: newState.streak,
          lastActiveDate: newState.lastActiveDate,
          dailyXpEarned: newState.dailyXpEarned,
        })
      );
      localStorage.setItem('infinity_user_xp', newState.xp.toString());
      localStorage.setItem('infinity_user_streak', newState.streak.toString());
    } catch (e) {
      console.warn('Failed to persist gamification state:', e);
    }
  }, []);

  const playXpSound = useCallback(() => {
    playSynthTone([523.25, 659.25, 783.99], 0.18, 'sine');
  }, []);

  const playCelebrationSound = useCallback(() => {
    playSynthTone([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.4, 'triangle');
  }, []);

  /**
   * Main addXP function with Strict Academic Rules:
   * - Daily 150 XP Cap with warning toast
   * - 24-Hour Deduplication
   * - Meaningful task rewards: 15 XP Quiz, 5 XP PDF, 20 XP Lab, 10 XP Chat (5 msgs), 25 XP Goal Bonus
   */
  const addXP = useCallback(
    (amount: number, reason: string, coords?: { x: number; y: number }, ignoreDailyCap = false): boolean => {
      if (amount <= 0 || !reason) return false;

      // Extract normalized unique key from reason
      const rawKey = reason.trim();
      const normalizedKey = rawKey.split(':')[0].trim().toLowerCase();
      const now = Date.now();
      const COOLDOWN_24H_MS = 24 * 60 * 60 * 1000;

      // Action ledger check: 24h cooldown on same action
      const lastPerformed = actionLedgerRef.current[rawKey] || actionLedgerRef.current[normalizedKey];
      if (lastPerformed && now - lastPerformed < COOLDOWN_24H_MS) {
        return false;
      }

      const currentToday = getTodayString();

      // Check current daily tracker
      const currentDailyEarned =
        state.dailyXpEarned.date === currentToday ? state.dailyXpEarned.totalDailyXp : 0;

      // Check Daily Cap (150 XP)
      if (!ignoreDailyCap && currentDailyEarned >= DAILY_XP_CAP) {
        const toastId = `xp-cap-${Date.now()}`;
        setFloatingXpList((list) => [
          ...list.slice(-2),
          {
            id: toastId,
            amount: 0,
            reason: 'Daily study XP limit reached (150/150 XP). Come back tomorrow to earn more!',
            isLimitWarning: true,
          },
        ]);
        setTimeout(() => {
          setFloatingXpList((list) => list.filter((t) => t.id !== toastId));
        }, 4000);
        return false;
      }

      // Calculate safe amount considering remaining cap space
      const remainingCap = Math.max(0, DAILY_XP_CAP - currentDailyEarned);
      const safeAmount = ignoreDailyCap ? amount : Math.min(amount, remainingCap);

      if (safeAmount <= 0) return false;

      // Register key in 24h action ledger
      setActionLedger((prev) => ({
        ...prev,
        [rawKey]: now,
        [normalizedKey]: now,
      }));

      setState((prev) => {
        const oldXp = prev.xp;
        const newXp = oldXp + safeAmount;
        const oldLevelInfo = getLevelForXp(oldXp);
        const newLevelInfo = getLevelForXp(newXp);
        const oldLevel = oldLevelInfo.level;
        const newLevel = newLevelInfo.level;

        let currentTracker: DailyXpTracker =
          prev.dailyXpEarned.date === currentToday
            ? { ...prev.dailyXpEarned }
            : {
                date: currentToday,
                chatXp: 0,
                chatMessageCount: 0,
                chatSessionsAwarded: [],
                downloadedPdfIds: [],
                completedGoalIds: [],
                dailyGoalsBonusAwarded: false,
                passedQuizCount: 0,
                completedLabIds: [],
                totalDailyXp: 0,
              };

        currentTracker.totalDailyXp += safeAmount;

        const dayDiff = getDayDifference(prev.lastActiveDate, currentToday);
        let updatedStreak = prev.streak;

        if (prev.lastActiveDate !== currentToday) {
          if (dayDiff === 1) {
            updatedStreak = Math.max(1, prev.streak + 1);
          } else {
            updatedStreak = 1;
          }
        } else if (updatedStreak === 0) {
          updatedStreak = 1;
        }

        const nextState: GamificationState = {
          xp: newXp,
          level: newLevel,
          rankTitle: newLevelInfo.rankTitle,
          streak: updatedStreak,
          lastActiveDate: currentToday,
          dailyXpEarned: currentTracker,
        };

        persistState(nextState);

        const cleanReason = reason.includes(':') ? reason.split(':')[1].trim() : reason;
        const toastId = `xp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
        setFloatingXpList((list) => [
          ...list.slice(-3),
          { id: toastId, amount: safeAmount, reason: cleanReason, x: coords?.x, y: coords?.y },
        ]);

        setTimeout(() => {
          setFloatingXpList((list) => list.filter((t) => t.id !== toastId));
        }, 3200);

        playXpSound();

        // Level Up Celebration
        if (newLevel > oldLevel) {
          setHasLeveledUp(true);
          setTimeout(async () => {
            try {
              const { default: confetti } = await import('canvas-confetti');
              confetti({
                particleCount: 160,
                spread: 100,
                origin: { y: 0.45 },
                colors: ['#FFD700', '#00F5FF', '#6784e5', '#EC4899', '#10B981'],
              });
            } catch {}
            playCelebrationSound();
            setMilestoneModal({
              type: 'level',
              levelNumber: newLevel,
              title: `🎉 LEVEL UP! You are now a ${newLevelInfo.rankTitle}!`,
              subtitle: `Phenomenal dedication! You ascended to Level ${newLevel} (${newLevelInfo.minXp} - ${newLevelInfo.maxXp} XP) with ${newXp} Total XP.`,
              rewardBadge: `${newLevelInfo.badgeIcon} ${newLevelInfo.rankTitle}`,
              highlightText: `Level ${newLevel}`,
            });
          }, 300);
        }

        return nextState;
      });

      return true;
    },
    [persistState, playCelebrationSound, playXpSound, state.dailyXpEarned]
  );

  const addXp = addXP;

  /**
   * 1. Continuous Educational AI Chat: +10 XP
   * Requires at least 5 messages in conversation thread. Limit 1 per session thread / day.
   */
  const addChatXp = useCallback(
    (_message: string, sessionId?: string, totalMessagesInSession = 1): boolean => {
      const currentToday = getTodayString();
      const threadId = sessionId || 'active_chat_thread';

      // Check if this thread was already rewarded today
      if (
        state.dailyXpEarned.date === currentToday &&
        state.dailyXpEarned.chatSessionsAwarded?.includes(threadId)
      ) {
        return false;
      }

      // Must have at least 5 messages in the chat session for continuous learning
      if (totalMessagesInSession < 5) {
        return false;
      }

      const key = `continuous_chat_${threadId}_${currentToday}`;
      const awarded = addXP(10, `${key}:💬 Continuous Educational AI Study Session (+10 XP)`);

      if (awarded) {
        setState((prev) => {
          const next = { ...prev };
          if (next.dailyXpEarned.date === currentToday) {
            next.dailyXpEarned.chatSessionsAwarded = [
              ...(next.dailyXpEarned.chatSessionsAwarded || []),
              threadId,
            ];
            next.dailyXpEarned.chatXp = (next.dailyXpEarned.chatXp || 0) + 10;
          }
          return next;
        });
      }
      return awarded;
    },
    [addXP, state.dailyXpEarned]
  );

  /**
   * 2. Homework / Question Solved (Meaningful academic doubt)
   */
  const addHomeworkSolvedXp = useCallback(
    (questionId: string, questionTitle?: string): boolean => {
      const currentToday = getTodayString();
      const key = `hw_${questionId.slice(0, 30)}_${currentToday}`;
      const name = questionTitle ? questionTitle.slice(0, 24) : 'Homework Problem Solved';
      return addXP(5, `${key}:${name} (+5 XP)`);
    },
    [addXP]
  );

  /**
   * 3. Single Daily Goal check-in
   */
  const addGoalXp = useCallback(
    (goalId: string, goalTitle?: string): boolean => {
      const key = `goal_${goalId}_${getTodayString()}`;
      const title = goalTitle ? `Daily Goal: ${goalTitle.slice(0, 24)}` : 'Daily Goal Completed';
      const awarded = addXP(5, `${key}:${title} (+5 XP)`);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('infinity:daily-goal-completed', {
            detail: { goalId, title, timestamp: Date.now() },
          })
        );
      }
      return awarded;
    },
    [addXP]
  );

  /**
   * 4. Daily Goals 100% Completion Bonus: +25 XP
   */
  const addDailyGoalsBonusXp = useCallback((): boolean => {
    const currentToday = getTodayString();
    if (
      state.dailyXpEarned.date === currentToday &&
      state.dailyXpEarned.dailyGoalsBonusAwarded
    ) {
      return false;
    }

    const key = `daily_goals_bonus_${currentToday}`;
    const awarded = addXP(25, `${key}:🏆 All Daily Goals Completed Bonus (+25 XP)`);
    if (awarded) {
      setState((prev) => {
        const next = { ...prev };
        if (next.dailyXpEarned.date === currentToday) {
          next.dailyXpEarned.dailyGoalsBonusAwarded = true;
        }
        return next;
      });
      playCelebrationSound();
    }
    return awarded;
  }, [addXP, playCelebrationSound, state.dailyXpEarned]);

  /**
   * 5. Interactive Topic Quiz: +15 XP (Requires completing quiz)
   */
  const addQuizCompletionXp = useCallback(
    (totalQuestions: number, correctCount: number, topic: string): number => {
      // XP now reflects RESULTS, not just finishing: below 50% earns nothing, 100% earns the full 15.
      const total = Math.max(1, totalQuestions || 1);
      const ratio = Math.max(0, Math.min(1, (correctCount || 0) / total));
      if (ratio < 0.5) return 0;
      const xpAmount = Math.round(5 + ratio * 10); // 50% -> 10 XP ... 100% -> 15 XP
      const tier = Math.floor(ratio * 4); // a clearly better retake on the same day can earn once more
      const currentToday = getTodayString();
      const key = `quiz_${topic.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${currentToday}_t${tier}`;
      const awarded = addXP(xpAmount, `${key}:🎯 Quiz ${correctCount}/${total} - ${topic} (+${xpAmount} XP)`);
      return awarded ? xpAmount : 0;
    },
    [addXP]
  );

  /**
   * 6. Download 10-Page Master PDF: +5 XP (Limit once per chapter per day)
   */
  const addMasterPdfDownloadXp = useCallback(
    (chapterName: string, _subject?: string, _grade?: string): boolean => {
      const currentToday = getTodayString();
      const cleanChapter = chapterName.toLowerCase().replace(/[^a-z0-9]/g, '_');
      const key = `pdf_dl_${cleanChapter}_${currentToday}`;

      if (
        state.dailyXpEarned.date === currentToday &&
        state.dailyXpEarned.downloadedPdfIds?.includes(cleanChapter)
      ) {
        return false;
      }

      const awarded = addXP(5, `${key}:📄 10-Page Master PDF Downloaded (${chapterName}) (+5 XP)`);
      if (awarded) {
        setState((prev) => {
          const next = { ...prev };
          if (next.dailyXpEarned.date === currentToday) {
            next.dailyXpEarned.downloadedPdfIds = [
              ...(next.dailyXpEarned.downloadedPdfIds || []),
              cleanChapter,
            ];
          }
          return next;
        });
      }
      return awarded;
    },
    [addXP, state.dailyXpEarned]
  );

  /**
   * 7. Lab Simulation (MyChemLab / OmniLab): +20 XP
   */
  const addLabScenarioXp = useCallback(
    (scenarioId: string, scenarioName?: string): boolean => {
      const currentToday = getTodayString();
      const key = `lab_${scenarioId}_${currentToday}`;
      const name = scenarioName || 'Lab Experiment Simulation Mastered';
      return addXP(5, `${key}:🧪 ${name} (+5 XP)`);
    },
    [addXP]
  );

  /**
   * 8. Real-World Simulator: +10 XP
   */
  const addSimulatorXp = useCallback(
    (simulatorId: string, simulatorName?: string): boolean => {
      const currentToday = getTodayString();
      const key = `sim_${simulatorId}_${currentToday}`;
      const name = simulatorName || 'Physics Simulation Completed';
      return addXP(10, `${key}:${name} (+10 XP)`);
    },
    [addXP]
  );

  const addFlashcardDeckXp = useCallback(
    (_deckId: string, _deckTitle?: string): boolean => {
      return false;
    },
    []
  );

  const addChapterSummaryXp = useCallback(
    (_chapterId: string, _chapterTitle?: string): boolean => {
      return false;
    },
    []
  );

  const recordLearningActivity = useCallback((_activityName?: string) => {
    // Activity recorder
  }, []);

  const closeMilestoneModal = useCallback(() => {
    setMilestoneModal(null);
    setHasLeveledUp(false);
  }, []);

  return (
    <GamificationContext.Provider
      value={{
        xp: state.xp,
        level: state.level,
        rankTitle: state.rankTitle,
        levelTitle: state.rankTitle,
        tierName: state.rankTitle,
        currentTier,
        currentLevelInfo,
        nextLevelInfo,
        currentLevelFloorXp,
        nextLevelCeilingXp,
        xpInCurrentLevel,
        xpNeededForNextLevel,
        levelProgressPercent,
        streak: state.streak,
        isStreakActiveToday,
        hasLeveledUp,
        floatingXpList,
        milestoneModal,
        dailyTracker: state.dailyXpEarned,
        dailyXpCap: DAILY_XP_CAP,
        addXP,
        addXp,
        addChatXp,
        addGoalXp,
        addDailyGoalsBonusXp,
        addQuizCompletionXp,
        addMasterPdfDownloadXp,
        addLabScenarioXp,
        addSimulatorXp,
        addFlashcardDeckXp,
        addChapterSummaryXp,
        addHomeworkSolvedXp,
        recordLearningActivity,
        closeMilestoneModal,
        playXpSound,
        playCelebrationSound,
      }}
    >
      {children}

      {/* Floating XP Gain / Limit Warning Toasts */}
      <div className="fixed bottom-20 right-5 z-[9999] pointer-events-none flex flex-col space-y-2 max-w-sm">
        {floatingXpList.map((toast) => (
          <div
            key={toast.id}
            className={`animate-in slide-in-from-bottom-5 fade-in duration-300 border text-white px-4 py-2.5 rounded-2xl shadow-2xl flex items-center space-x-2.5 backdrop-blur-xl ${
              toast.isLimitWarning
                ? 'bg-amber-950/95 border-amber-400 text-amber-100'
                : 'bg-gradient-to-r from-purple-950/95 via-indigo-950/95 to-cyan-950/95 border-cyan-400/70'
            }`}
          >
            {toast.isLimitWarning ? (
              <span className="text-sm">⚠️</span>
            ) : (
              <span className="text-amber-400 font-black text-sm">+{toast.amount} XP</span>
            )}
            <span className="text-xs font-medium leading-tight">{toast.reason}</span>
          </div>
        ))}
      </div>

      {/* Global Glassmorphic Level Up Celebration Modal */}
      {milestoneModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="relative w-full max-w-md bg-gradient-to-b from-[#0e183a]/95 via-[#070d1f]/95 to-[#030712]/95 border-2 border-cyan-400/80 rounded-3xl p-6 sm:p-8 text-center shadow-[0_0_50px_rgba(6,182,212,0.35)] text-white backdrop-blur-2xl">
            <div className="absolute -top-12 -left-12 w-36 h-36 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

            <div className="text-6xl sm:text-7xl mb-3 animate-bounce">
              {milestoneModal.rewardBadge.split(' ')[0] || '🎉'}
            </div>

            <span className="inline-block px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-400/60 text-cyan-300 text-xs font-black uppercase tracking-widest mb-3 shadow-inner">
              🎉 LEVEL UP!
            </span>

            <h3 className="text-2xl sm:text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 mb-2">
              Congratulations!
            </h3>

            <p className="text-sm font-semibold text-purple-100 mb-3">
              You are now a <span className="text-amber-300 font-black">{milestoneModal.rewardBadge.replace(/^[^\s]+\s*/, '')}</span>!
            </p>

            <p className="text-xs sm:text-sm text-purple-200/80 mb-6 leading-relaxed">
              {milestoneModal.subtitle}
            </p>

            <div className="bg-purple-950/70 border border-purple-500/40 rounded-2xl p-4 mb-6 shadow-inner">
              <span className="text-[11px] text-purple-300 block uppercase font-bold tracking-wider mb-1">
                Active Scholar Rank
              </span>
              <span className="text-xl font-black text-amber-300">
                {milestoneModal.rewardBadge}
              </span>
            </div>

            <button
              id="btn-close-level-up-modal"
              onClick={closeMilestoneModal}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 hover:from-cyan-300 hover:to-purple-500 text-slate-950 font-black text-sm transition shadow-lg shadow-cyan-500/30 cursor-pointer active:scale-95"
            >
              Continue Learning 🚀
            </button>
          </div>
        </div>
      )}
    </GamificationContext.Provider>
  );
};

export const useGamification = (): GamificationContextType => {
  const context = useContext(GamificationContext);
  if (!context) {
    throw new Error('useGamification must be used within a GamificationProvider');
  }
  return context;
};
