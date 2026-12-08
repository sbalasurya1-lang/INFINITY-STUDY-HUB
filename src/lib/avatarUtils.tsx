import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';

/**
 * Derives a reliable avatar URL for a student or user,
 * prioritizing Gmail/Google profile pictures and high-res fallbacks.
 */
export function getStudentAvatarUrl(user?: Partial<UserProfile> | null): string {
  if (!user) {
    return 'https://api.dicebear.com/7.x/initials/svg?seed=Student&backgroundColor=7c3aed&textColor=ffffff';
  }

  // 1. Direct verified picture override if set
  if (user.picture && user.picture.trim().length > 5) {
    return user.picture.trim();
  }

  const primaryEmail = (user.studentEmail || user.email || '').trim().toLowerCase();
  const studentName = (user.name || (primaryEmail ? primaryEmail.split('@')[0] : 'Student')).trim();

  // 2. If it's a Gmail / Google account or standard verified email, query unavatar google source
  if (primaryEmail.includes('@')) {
    if (primaryEmail.endsWith('@gmail.com') || primaryEmail.includes('google')) {
      return `https://unavatar.io/google/${encodeURIComponent(primaryEmail)}`;
    }
    return `https://unavatar.io/${encodeURIComponent(primaryEmail)}`;
  }

  // 3. High quality initials avatar
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(studentName || 'Scholar')}&backgroundColor=7c3aed,db2777,2563eb&textColor=ffffff&fontWeight=bold`;
}

interface StudentAvatarProps {
  user?: Partial<UserProfile> | null;
  className?: string;
  alt?: string;
  size?: number;
}

export const StudentAvatar: React.FC<StudentAvatarProps> = ({
  user,
  className = 'w-9 h-9 rounded-full object-cover',
  alt = 'Student Avatar',
}) => {
  const primaryEmail = (user?.studentEmail || user?.email || '').trim().toLowerCase();
  const studentName = (user?.name || (primaryEmail ? primaryEmail.split('@')[0] : 'Student')).trim();

  const [avatarIndex, setAvatarIndex] = useState(0);

  // List of fallback avatar candidates in descending priority
  const avatarCandidates: string[] = [];

  if (user?.picture && user.picture.trim().length > 5) {
    avatarCandidates.push(user.picture.trim());
  }

  if (primaryEmail.includes('@')) {
    avatarCandidates.push(`https://unavatar.io/google/${encodeURIComponent(primaryEmail)}`);
    avatarCandidates.push(`https://unavatar.io/${encodeURIComponent(primaryEmail)}`);
  }

  avatarCandidates.push(
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(studentName || 'Scholar')}&backgroundColor=7c3aed,db2777,2563eb&textColor=ffffff&fontWeight=bold`
  );
  avatarCandidates.push(
    `https://ui-avatars.com/api/?name=${encodeURIComponent(studentName || 'Scholar')}&background=7c3aed&color=fff&bold=true`
  );

  useEffect(() => {
    setAvatarIndex(0);
  }, [user?.picture, user?.studentEmail, user?.email, user?.name]);

  const currentSrc = avatarCandidates[avatarIndex] || avatarCandidates[avatarCandidates.length - 1];

  const handleError = () => {
    if (avatarIndex < avatarCandidates.length - 1) {
      setAvatarIndex((prev) => prev + 1);
    }
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
};


