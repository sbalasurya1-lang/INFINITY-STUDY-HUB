/**
 * INFINITY STUDY HUB ♾️ - Safe Storage Engine
 * Hardened localStorage wrapper with in-memory Map fallback for private browsing / quota errors / SSR / JSON corruption
 */

const inMemoryFallback = new Map<string, string>();

export const safeStorage = {
  getRaw(key: string, fallback = ''): string {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return inMemoryFallback.get(key) ?? fallback;
      }
      const val = window.localStorage.getItem(key);
      return val !== null ? val : (inMemoryFallback.get(key) ?? fallback);
    } catch (e) {
      console.warn(`safeStorage.getRaw fallback for key "${key}":`, e);
      return inMemoryFallback.get(key) ?? fallback;
    }
  },

  setRaw(key: string, value: string): boolean {
    try {
      inMemoryFallback.set(key, value);
      if (typeof window === 'undefined' || !window.localStorage) return true;
      window.localStorage.setItem(key, value);
      return true;
    } catch (e) {
      console.warn(`safeStorage.setRaw fallback for key "${key}":`, e);
      return true; // Still saved in memory
    }
  },

  getJSON<T>(key: string, fallback: T): T {
    try {
      const raw = this.getRaw(key, '');
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch (e) {
      console.warn(`safeStorage.getJSON failed to parse key "${key}":`, e);
      return fallback;
    }
  },

  setJSON<T>(key: string, value: T): boolean {
    try {
      const str = JSON.stringify(value);
      return this.setRaw(key, str);
    } catch (e) {
      console.warn(`safeStorage.setJSON failed for key "${key}":`, e);
      return false;
    }
  },

  remove(key: string): boolean {
    try {
      inMemoryFallback.delete(key);
      if (typeof window === 'undefined' || !window.localStorage) return true;
      window.localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.warn(`safeStorage.remove failed for key "${key}":`, e);
      return true;
    }
  },

  clear(): boolean {
    try {
      inMemoryFallback.clear();
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.clear();
      }
      return true;
    } catch (e) {
      console.warn('safeStorage.clear failed:', e);
      return true;
    }
  }
};

export const safeGet = <T>(key: string, fallback: T): T => safeStorage.getJSON(key, fallback);
export const safeSet = <T>(key: string, value: T): boolean => safeStorage.setJSON(key, value);
export const safeRemove = (key: string): boolean => safeStorage.remove(key);
