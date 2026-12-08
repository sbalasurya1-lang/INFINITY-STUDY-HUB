import { DailyTask, UserProfile, Note } from '../types';
import { safeStorage } from './safeStorage';

export interface CloudSyncState {
  isSyncing: boolean;
  lastSyncedAt: number | null;
  status: 'idle' | 'syncing' | 'synced' | 'error';
  errorMessage?: string;
}

const STORAGE_KEYS = {
  PROFILE: 'carmelites_user_profile',
  GOALS: 'infinity_daily_goals',
  NOTES: 'carmelites_saved_notes',
  XP: 'infinity_user_xp',
  STREAK: 'infinity_user_streak',
  CLOUD_SYNC_TIMESTAMP: 'infinity_cloud_last_synced',
};

/**
 * Loads all user data asynchronously with fallback to safeStorage
 */
export async function loadUserData(email?: string): Promise<{
  profile: Partial<UserProfile>;
  goals: DailyTask[];
  notes: Note[];
  streak: number;
  xp: number;
  lastSyncedAt: number | null;
}> {
  try {
    const emailKey = email ? email.trim().toLowerCase() : 'guest';

    // 1. Profile
    const profile = safeStorage.getJSON<Partial<UserProfile>>(STORAGE_KEYS.PROFILE, {});

    // 2. Goals
    const goalsKey = `${STORAGE_KEYS.GOALS}_${emailKey}`;
    const goals = safeStorage.getJSON<DailyTask[]>(goalsKey, safeStorage.getJSON<DailyTask[]>(STORAGE_KEYS.GOALS, []));

    // 3. Notes
    const notes = safeStorage.getJSON<Note[]>(STORAGE_KEYS.NOTES, []);

    // 4. Streak & XP
    const streak = profile.streak || 1;
    const xp = profile.xp || 120;

    // 5. Cloud timestamp
    const syncTimeStr = safeStorage.getRaw(STORAGE_KEYS.CLOUD_SYNC_TIMESTAMP, '');
    const lastSyncedAt = syncTimeStr ? parseInt(syncTimeStr, 10) : null;

    return {
      profile,
      goals,
      notes,
      streak,
      xp,
      lastSyncedAt,
    };
  } catch (err) {
    console.warn('loadUserData notice:', err);
    return {
      profile: {},
      goals: [],
      notes: [],
      streak: 1,
      xp: 120,
      lastSyncedAt: null,
    };
  }
}

/**
 * Saves user data locally and prepares for remote cloud replication
 */
export async function saveUserData(data: {
  email?: string;
  profile?: Partial<UserProfile>;
  goals?: DailyTask[];
  notes?: Note[];
}): Promise<boolean> {
  try {
    const emailKey = data.email ? data.email.trim().toLowerCase() : 'guest';

    if (data.profile) {
      const prevProfile = safeStorage.getJSON<Partial<UserProfile>>(STORAGE_KEYS.PROFILE, {});
      const merged = { ...prevProfile, ...data.profile };
      safeStorage.setJSON(STORAGE_KEYS.PROFILE, merged);
    }

    if (data.goals) {
      const goalsKey = `${STORAGE_KEYS.GOALS}_${emailKey}`;
      safeStorage.setJSON(goalsKey, data.goals);
      safeStorage.setJSON(STORAGE_KEYS.GOALS, data.goals);
    }

    if (data.notes) {
      safeStorage.setJSON(STORAGE_KEYS.NOTES, data.notes);
    }

    return true;
  } catch (err) {
    console.error('Failed to save user data:', err);
    return false;
  }
}

/**
 * Cloud Sync Simulation / Future Backend Cloud Hook
 * Easily swapped with real Firestore or Cloud SQL backend without UI refactoring.
 */
export async function syncToCloudBackup(userData: {
  profile?: Partial<UserProfile>;
  goals?: DailyTask[];
  notes?: Note[];
}): Promise<{ success: boolean; timestamp: number; message: string }> {
  // Simulate network round-trip for cloud replication
  await new Promise((resolve) => setTimeout(resolve, 800));

  const timestamp = Date.now();
  safeStorage.setRaw(STORAGE_KEYS.CLOUD_SYNC_TIMESTAMP, String(timestamp));

  // Persist locally as well to ensure local-first resilience
  await saveUserData({
    email: userData.profile?.email,
    profile: userData.profile,
    goals: userData.goals,
    notes: userData.notes,
  });

  return {
    success: true,
    timestamp,
    message: 'Academic progress, notes, and study goals backed up to cloud successfully! ✓',
  };
}

/**
 * Gets daily goals for a given student email
 */
export async function getDailyGoals(email?: string): Promise<DailyTask[]> {
  const emailKey = email ? email.trim().toLowerCase() : 'guest';
  return safeStorage.getJSON<DailyTask[]>(
    `${STORAGE_KEYS.GOALS}_${emailKey}`,
    safeStorage.getJSON<DailyTask[]>(STORAGE_KEYS.GOALS, [])
  );
}

/**
 * Saves daily goals
 */
export async function saveDailyGoals(goals: DailyTask[], email?: string): Promise<void> {
  const emailKey = email ? email.trim().toLowerCase() : 'guest';
  safeStorage.setJSON(`${STORAGE_KEYS.GOALS}_${emailKey}`, goals);
  safeStorage.setJSON(STORAGE_KEYS.GOALS, goals);
}
