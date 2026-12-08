import { useEffect, useRef, useCallback } from 'react';
import { recordActiveStudySeconds, recordAcademicQuestionLog, recordQuizAttempt } from '../lib/studentTelemetry';
import { UserProfile, TabType } from '../types';

interface UseActiveStudyTrackerProps {
  user: UserProfile;
  activeTab: TabType;
  selectedSubject: string;
  selectedGrade: string;
}

export function useActiveStudyTracker({
  user,
  activeTab,
  selectedSubject,
  selectedGrade
}: UseActiveStudyTrackerProps) {
  const accumulatedSecondsRef = useRef<number>(0);
  const lastActiveTimestampRef = useRef<number>(Date.now());
  const currentSubjectRef = useRef<string>(selectedSubject);
  const currentGradeRef = useRef<string>(selectedGrade);
  const currentTabRef = useRef<TabType>(activeTab);
  const userRef = useRef<UserProfile>(user);

  userRef.current = user;
  currentGradeRef.current = selectedGrade;
  currentTabRef.current = activeTab;

  // Determine current active academic subject based on active tab and selected subject
  let effectiveSubject = selectedSubject || 'Mathematics';
  if (activeTab === 'computational_thinking' || activeTab === 'idea_master' as any) {
    effectiveSubject = 'AI & Computational Thinking';
  } else if (activeTab === 'my_chem_lab' || activeTab === 'chemistry_suite' as any) {
    effectiveSubject = 'Science (Physics/Chem/Bio)';
  } else if (activeTab === 'notes') {
    effectiveSubject = selectedSubject || 'Mathematics';
  }
  currentSubjectRef.current = effectiveSubject;

  // Flush accumulated study time
  const flushStudyTime = useCallback(() => {
    if (accumulatedSecondsRef.current > 0) {
      const secondsToFlush = accumulatedSecondsRef.current;
      accumulatedSecondsRef.current = 0;
      recordActiveStudySeconds(
        userRef.current.studentEmail || userRef.current.email,
        userRef.current.name,
        currentGradeRef.current,
        currentSubjectRef.current,
        secondsToFlush,
        `${currentSubjectRef.current} Active Study Session`
      );
    }
  }, []);

  // Flush when subject or tab changes
  useEffect(() => {
    flushStudyTime();
  }, [effectiveSubject, activeTab, flushStudyTime]);

  // Main 1-second interval ticking active study time
  useEffect(() => {
    let lastThrottledTime = 0;
    const handleActivity = () => {
      const now = Date.now();
      if (now - lastThrottledTime > 3000) {
        lastThrottledTime = now;
        lastActiveTimestampRef.current = now;
      }
    };

    window.addEventListener('mousemove', handleActivity, { passive: true });
    window.addEventListener('keydown', handleActivity, { passive: true });
    window.addEventListener('touchstart', handleActivity, { passive: true });
    window.addEventListener('scroll', handleActivity, { passive: true });

    const interval = setInterval(() => {
      const now = Date.now();
      const isVisible = typeof document !== 'undefined' ? !document.hidden : true;
      const isUserActive = now - lastActiveTimestampRef.current < 120000; // active within last 2 mins

      if (isVisible && isUserActive) {
        accumulatedSecondsRef.current += 1;

        // Auto-save every 30 seconds to minimize mobile storage IO
        if (accumulatedSecondsRef.current >= 30) {
          flushStudyTime();
        }
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      flushStudyTime();
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
      window.removeEventListener('scroll', handleActivity);
    };
  }, [flushStudyTime]);

  // Expose helper to record quizzes
  const logQuizAttempt = useCallback(
    (subject: string, topic: string, score: number, totalQuestions: number) => {
      recordQuizAttempt(
        userRef.current.studentEmail || userRef.current.email,
        userRef.current.name,
        currentGradeRef.current,
        { subject, topic, score, totalQuestions }
      );
    },
    []
  );

  // Expose helper to record academic chat questions
  const logAcademicQuestion = useCallback(
    (query: string, subject: string, aiActionSnippet: string, isFiltered?: boolean) => {
      recordAcademicQuestionLog(
        userRef.current.studentEmail || userRef.current.email,
        userRef.current.name,
        currentGradeRef.current,
        { query, subject, aiActionSnippet, isFiltered }
      );
    },
    []
  );

  return {
    flushStudyTime,
    logQuizAttempt,
    logAcademicQuestion
  };
}
