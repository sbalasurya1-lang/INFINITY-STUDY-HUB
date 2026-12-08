import React from 'react';

// RemoteScreenLockOverlay is deprecated in favor of ParentLockGuardOverlay
// to ensure the student is NEVER locked out of their study workspace.
// The study website remains 100% active and usable, while external distractions are locked.

interface LockData {
  isLocked: boolean;
  lockedAt: number;
  durationMins?: number;
  message?: string;
  pin?: string;
  lockedBy?: string;
}

interface RemoteScreenLockOverlayProps {
  isLocked: boolean;
  lockData: LockData | null;
  onUnlock: (enteredPin: string) => boolean;
}

export const RemoteScreenLockOverlay: React.FC<RemoteScreenLockOverlayProps> = () => {
  // Never block the study screen. All lock guarding is handled non-intrusively by ParentLockGuardOverlay.
  return null;
};
