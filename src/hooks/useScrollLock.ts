import { useEffect } from 'react';

/**
 * Global reference counter for stacked modals / overlays
 * to ensure background scroll is only restored when ALL modals are closed.
 */
let lockCount = 0;

/**
 * Locks document body scroll cleanly without layout jitter or freeze.
 */
export function lockBodyScroll(): void {
  if (typeof document === 'undefined') return;

  if (lockCount === 0) {
    document.body.style.overflow = 'hidden';
  }
  lockCount++;
}

/**
 * Unlocks document body scroll and restores natural scrolling.
 */
export function unlockBodyScroll(): void {
  if (typeof document === 'undefined') return;

  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    document.body.style.overflow = '';
  }
}

/**
 * Custom React hook to lock body scrolling whenever isLocked is true.
 * Automatically unlocks on unmount or when isLocked becomes false.
 */
export function useScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked) return;

    lockBodyScroll();

    return () => {
      unlockBodyScroll();
    };
  }, [isLocked]);
}

export default useScrollLock;

