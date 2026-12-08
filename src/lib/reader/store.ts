import { safeStorage } from '../safeStorage';
import { DEFAULT_SETTINGS } from './types';
import type { Progress, ReaderNote, ReaderSettings, RecentDoc } from './types';

/* ───────── the document text lives in IndexedDB so big PDFs do not fill localStorage ───────── */

const DB_NAME = 'infinity-reader';
const STORE = 'docs';
const memoryDocs = new Map<string, StoredDoc>();

export interface StoredDoc {
  id: string;
  title: string;
  fileName: string;
  createdAt: number;
  pageTexts: string[];
}

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveStoredDoc(doc: StoredDoc): Promise<void> {
  memoryDocs.set(doc.id, doc);
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(doc);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
  db.close();
}

export async function loadStoredDoc(id: string): Promise<StoredDoc | null> {
  const mem = memoryDocs.get(id);
  if (mem) return mem;
  const db = await openDb();
  if (!db) return null;
  const found = await new Promise<StoredDoc | null>((resolve) => {
    try {
      const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(id);
      req.onsuccess = () => resolve((req.result as StoredDoc | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  db.close();
  return found;
}

export async function deleteStoredDoc(id: string): Promise<void> {
  memoryDocs.delete(id);
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
  db.close();
}

/* ───────── small things live in localStorage ───────── */

const K_RECENT = 'infinity_reader_recent_v1';
const K_PROGRESS = 'infinity_reader_progress_v1';
const K_SETTINGS = 'infinity_reader_settings_v1';
const K_STATS = 'infinity_reader_stats_v1';
const kChosen = (id: string) => `infinity_reader_chosen_v1_${id}`;
const kNotes = (id: string) => `infinity_reader_notes_v1_${id}`;

export function getRecent(): RecentDoc[] {
  const list = safeStorage.getJSON<RecentDoc[]>(K_RECENT, []);
  return Array.isArray(list) ? list : [];
}

export function touchRecent(doc: RecentDoc): RecentDoc[] {
  const next = [doc, ...getRecent().filter((d) => d.id !== doc.id)].slice(0, 8);
  safeStorage.setJSON(K_RECENT, next);
  return next;
}

export async function forgetRecent(id: string): Promise<RecentDoc[]> {
  const next = getRecent().filter((d) => d.id !== id);
  safeStorage.setJSON(K_RECENT, next);
  const progress = safeStorage.getJSON<Record<string, Progress>>(K_PROGRESS, {});
  delete progress[id];
  safeStorage.setJSON(K_PROGRESS, progress);
  safeStorage.remove(kChosen(id));
  safeStorage.remove(kNotes(id));
  await deleteStoredDoc(id);
  return next;
}

export function getProgress(id: string): Progress | null {
  const all = safeStorage.getJSON<Record<string, Progress>>(K_PROGRESS, {});
  return all[id] ?? null;
}

export function saveProgress(id: string, p: Progress): void {
  const all = safeStorage.getJSON<Record<string, Progress>>(K_PROGRESS, {});
  all[id] = p;
  safeStorage.setJSON(K_PROGRESS, all);
}

/** The simpler sentence the student chose, by sentence id. */
export function getChosen(id: string): Record<string, string> {
  return safeStorage.getJSON<Record<string, string>>(kChosen(id), {});
}

export function saveChosen(id: string, chosen: Record<string, string>): void {
  const keys = Object.keys(chosen);
  if (keys.length > 400) for (const k of keys.slice(0, keys.length - 400)) delete chosen[k];
  safeStorage.setJSON(kChosen(id), chosen);
}

export function getNotes(id: string): ReaderNote[] {
  const list = safeStorage.getJSON<ReaderNote[]>(kNotes(id), []);
  return Array.isArray(list) ? list : [];
}

export function saveNotes(id: string, notes: ReaderNote[]): void {
  safeStorage.setJSON(kNotes(id), notes.slice(0, 300));
}

export function getSettings(): ReaderSettings {
  const saved = safeStorage.getJSON<Partial<ReaderSettings>>(K_SETTINGS, {});
  const merged = { ...DEFAULT_SETTINGS, ...(saved && typeof saved === 'object' ? saved : {}) };
  merged.rate = Math.min(1.6, Math.max(0.7, Number(merged.rate) || 1));
  merged.fontSize = Math.min(34, Math.max(14, Number(merged.fontSize) || 20));
  merged.lineHeight = Math.min(2.6, Math.max(1.4, Number(merged.lineHeight) || 1.85));
  merged.warmth = Math.min(100, Math.max(0, Number(merged.warmth) || 0));
  return merged;
}

export function saveSettings(s: ReaderSettings): void {
  safeStorage.setJSON(K_SETTINGS, s);
}

/* ───────── reading time and streak ───────── */

const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function getStats(): Record<string, number> {
  const all = safeStorage.getJSON<Record<string, number>>(K_STATS, {});
  return all && typeof all === 'object' ? all : {};
}

export function addReadingSeconds(seconds: number): void {
  if (seconds <= 0) return;
  const all = getStats();
  const key = dayKey();
  all[key] = (all[key] ?? 0) + seconds;
  const keys = Object.keys(all).sort();
  if (keys.length > 120) for (const k of keys.slice(0, keys.length - 120)) delete all[k];
  safeStorage.setJSON(K_STATS, all);
}

export const STREAK_MINUTES = 5;

/** Days in a row (ending today or yesterday) with at least 5 minutes of reading. */
export function computeStreak(stats: Record<string, number>): { today: number; streak: number } {
  const today = Math.floor((stats[dayKey()] ?? 0) / 60);
  let streak = 0;
  const d = new Date();
  if ((stats[dayKey(d)] ?? 0) < STREAK_MINUTES * 60) d.setDate(d.getDate() - 1); // today may still be in progress
  while ((stats[dayKey(d)] ?? 0) >= STREAK_MINUTES * 60) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return { today, streak };
}
