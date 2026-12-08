import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { ArrowLeft, LayoutGrid } from 'lucide-react';
import { dustOut } from './lib/dust';
import { Header } from './components/Header';
import { StudyFocusWidget } from './components/StudyFocusWidget';
import { ToastNotificationContainer } from './components/ToastNotification';
import { Footer } from './components/Footer';
import { ParentConnectWidget } from './components/ParentConnectWidget';
import { HomeDashboard } from './components/HomeDashboard';
import { ToolDef, GroupId, toolTitleForTab } from './data/toolCatalog';
import { ParentLockGuardOverlay } from './components/ParentLockGuardOverlay';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TabLoadingSkeleton } from './components/TabLoadingSkeleton';
import { ChatMessage, ChatSession, Note, UserProfile, TabType } from './types';
import { isCtEligible } from './utils/gradeUtils';
import { useClass } from './context/ClassContext';
import { useActiveStudyTracker } from './hooks/useActiveStudyTracker';
import { loadStudentTelemetry, saveStudentTelemetry } from './lib/studentTelemetry';

// Code-split all major tabs and heavy simulation modals
const ChatView = lazy(() => import('./components/ChatView').then((m) => ({ default: m.ChatView })));
const NotesView = lazy(() => import('./components/NotesView').then((m) => ({ default: m.NotesView })));
const StudyPlannerView = lazy(() => import('./components/StudyPlannerView').then((m) => ({ default: m.StudyPlannerView })));
const TeachersCornerView = lazy(() => import('./components/TeachersCornerView').then((m) => ({ default: m.TeachersCornerView })));
const EntertainmentCornerView = lazy(() => import('./components/EntertainmentCornerView').then((m) => ({ default: m.EntertainmentCornerView })));
const BrainHubView = lazy(() => import('./components/BrainHubView').then((m) => ({ default: m.BrainHubView })));
const FriendChatView = lazy(() => import('./components/FriendChatView').then((m) => ({ default: m.FriendChatView })));
const HealthDietView = lazy(() => import('./components/HealthDietView').then((m) => ({ default: m.HealthDietView })));
const DayImportanceView = lazy(() => import('./components/DayImportanceView').then((m) => ({ default: m.DayImportanceView })));
const YouTubeAnalyzerView = lazy(() => import('./components/YouTubeAnalyzerView').then((m) => ({ default: m.YouTubeAnalyzerView })));
const HomeworkHelperView = lazy(() => import('./components/HomeworkHelperView').then((m) => ({ default: m.HomeworkHelperView })));
const ComputationalThinkingView = lazy(() => import('./components/ComputationalThinkingView').then((m) => ({ default: m.ComputationalThinkingView })));
const StudentNewsView = lazy(() => import('./components/StudentNewsView').then((m) => ({ default: m.StudentNewsView })));
const PdfReaderView = lazy(() => import('./components/PdfReaderView').then((m) => ({ default: m.PdfReaderView })));
const StoryVideoView = lazy(() => import('./components/StoryVideoView').then((m) => ({ default: m.StoryVideoView })));
const PdfStudioView = lazy(() => import('./components/PdfStudioView').then((m) => ({ default: m.PdfStudioView })));
const AiWarehouseView = lazy(() => import('./components/AiWarehouseView').then((m) => ({ default: m.AiWarehouseView })));
const InfinityLiveView = lazy(() => import('./components/InfinityLiveView').then((m) => ({ default: m.InfinityLiveView })));
const TableView = lazy(() => import('./components/TableView').then((m) => ({ default: m.TableView })));
const MyChemLabSuite = lazy(() => import('./components/MyChemLabSuite').then((m) => ({ default: m.MyChemLabSuite })));
const LandingPage = lazy(() => import('./components/LandingPage').then((m) => ({ default: m.LandingPage })));
const FounderView = lazy(() => import('./components/FounderView').then((m) => ({ default: m.FounderView })));
const WhyThisAppView = lazy(() => import('./components/WhyThisAppView').then((m) => ({ default: m.WhyThisAppView })));
const ParentPortalDashboard = lazy(() => import('./components/ParentPortalDashboard').then((m) => ({ default: m.ParentPortalDashboard })));

import { MobileBottomNav } from './components/MobileBottomNav';
import { ParentWhatsAppFab } from './components/ParentWhatsAppFab';
import { ServiceStatusBanner } from './components/ServiceStatusBanner';
import { StudentCameraConsent } from './components/StudentDeviceLink';

// Modals
const GoogleAuthModal = lazy(() => import('./components/GoogleAuthModal').then((m) => ({ default: m.GoogleAuthModal })));
const FounderModal = lazy(() => import('./components/FounderModal').then((m) => ({ default: m.FounderModal })));
const ClassHubModal = lazy(() => import('./components/ClassHubModal').then((m) => ({ default: m.ClassHubModal })));
const WhyCarmelitesModal = lazy(() => import('./components/WhyCarmelitesModal').then((m) => ({ default: m.WhyCarmelitesModal })));
const RealWorldSimulatorModal = lazy(() => import('./components/RealWorldSimulatorModal').then((m) => ({ default: m.RealWorldSimulatorModal })));
const ChemistryLabModal = lazy(() => import('./components/ChemistryLabModal').then((m) => ({ default: m.ChemistryLabModal })));
const OmniLabModal = lazy(() => import('./components/OmniLabModal').then((m) => ({ default: m.OmniLabModal })));
const StudentProgressDashboardModal = lazy(() => import('./components/StudentProgressDashboardModal').then((m) => ({ default: m.StudentProgressDashboardModal })));
const DailyGoalsModal = lazy(() => import('./components/DailyGoalsModal').then((m) => ({ default: m.DailyGoalsModal })));
const ParentExitQrModal = lazy(() => import('./components/ParentExitQrModal').then((m) => ({ default: m.ParentExitQrModal })));
const InteractiveOnboardingTour = lazy(() => import('./components/InteractiveOnboardingTour').then((m) => ({ default: m.InteractiveOnboardingTour })));
const ToolLauncher = lazy(() => import('./components/ToolLauncher').then((m) => ({ default: m.ToolLauncher })));

export default function App() {
  const { selectedClass: selectedGrade, setSelectedClass } = useClass();

  // Helper to parse query params
  const getInitialUrlParams = () => {
    try {
      if (typeof window !== 'undefined') {
        const search = window.location.search;
        const hash = window.location.hash;
        const params = new URLSearchParams(search);
        const isParentUrl =
          hash.includes('parent-portal') ||
          hash.includes('parent_portal') ||
          window.location.pathname.includes('parent-portal') ||
          params.get('view') === 'parent-portal' ||
          params.get('view') === 'parent_portal' ||
          params.get('tab') === 'parent_portal' ||
          params.has('period') ||
          params.has('exit_token');

        const periodParam = params.get('period');
        const validPeriod: 'daily' | 'weekly' | 'monthly' | 'yearly' =
          periodParam === 'daily' || periodParam === 'weekly' || periodParam === 'monthly' || periodParam === 'yearly'
            ? (periodParam as 'daily' | 'weekly' | 'monthly' | 'yearly')
            : 'daily';

        const studentParam = params.get('student') || params.get('name');
        const gradeParam = params.get('grade') || params.get('class');

        return { isParentUrl, period: validPeriod, student: studentParam, grade: gradeParam };
      }
    } catch {}
    return { isParentUrl: false, period: 'daily' as const, student: null, grade: null };
  };

  const initialUrlInfo = getInitialUrlParams();

  // User Profile state
  const [user, setUser] = useState<UserProfile>(() => {
    let baseUser: UserProfile = {
      name: '',
      studentClass: 'Class 10',
      studentEmail: '',
      motherEmail: '',
      fatherEmail: '',
      email: '',
      grade: 'Class 10',
      isSignedIn: false,
    };

    const saved = localStorage.getItem('infinity_user_profile') || localStorage.getItem('carmelites_user_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          baseUser = { ...baseUser, ...parsed };
        }
      } catch (e) {
        console.warn('Failed to parse user profile:', e);
      }
    }

    // Hydrate with URL student/grade params if accessed from QR code / Parent Link
    if (initialUrlInfo.student) {
      baseUser.name = initialUrlInfo.student;
    }
    if (initialUrlInfo.grade) {
      baseUser.studentClass = initialUrlInfo.grade;
      baseUser.grade = initialUrlInfo.grade;
    }

    return baseUser;
  });

  // Parent Portal Hash Routing and Initial State
  const [isOnboarded, setIsOnboarded] = useState<boolean>(() => {
    if (initialUrlInfo.isParentUrl) return true;
    try {
      if (typeof window !== 'undefined') {
        const savedOnboarded = localStorage.getItem('infinity_onboarded');
        if (savedOnboarded === 'true') return true;
        const savedUser = localStorage.getItem('infinity_user_profile');
        if (savedUser) {
          const parsed = JSON.parse(savedUser);
          if (parsed && (parsed.name || parsed.studentEmail || parsed.email || parsed.onboarded)) return true;
        }
        const params = new URLSearchParams(window.location.search);
        const hash = window.location.hash;
        if (params.has('room') || params.has('view') || params.has('tab') || hash.includes('#workspace')) return true;
      }
    } catch (e) {}
    // First-time visitors see the landing page + registration.
    return false;
  });

  const [activeTab, setActiveTabRaw] = useState<TabType>(() => {
    if (initialUrlInfo.isParentUrl) return 'parent_portal';
    try {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        if (params.has('room')) return 'table';
      }
    } catch (e) {}
    return 'home';
  });

  useEffect(() => {
    if (window.matchMedia?.('(pointer: coarse)').matches) return;
    let raf = 0;
    const mv = (e: MouseEvent) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { document.documentElement.style.setProperty('--mx', e.clientX + 'px'); document.documentElement.style.setProperty('--my', e.clientY + 'px'); }); };
    window.addEventListener('mousemove', mv, { passive: true });
    return () => window.removeEventListener('mousemove', mv);
  }, []);
  const mainRef = useRef<HTMLElement | null>(null);
  const activeTabRef = useRef<TabType>(activeTab);
  activeTabRef.current = activeTab;
  // every tab change goes through here: the old tab crumbles to dust, the new one rises in
  const setActiveTab = React.useCallback((next: TabType) => {
    if (next !== activeTabRef.current) {
      dustOut(mainRef.current);
      const m = mainRef.current;
      if (m) { m.classList.remove('tab-enter'); void m.offsetWidth; m.classList.add('tab-enter'); setTimeout(() => m.classList.remove('tab-enter'), 900); }
      try { window.scrollTo({ top: 0 }); } catch {}
    }
    setActiveTabRaw(next);
  }, []);

  const [parentPortalPeriod, setParentPortalPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>(
    initialUrlInfo.period
  );

  // Remote Student Screen Lock state
  const [remoteLockData, setRemoteLockData] = useState<{
    isLocked: boolean;
    lockedAt: number;
    durationMins?: number;
    message?: string;
    pin?: string;
    lockedBy?: string;
  } | null>(() => {
    try {
      const saved = localStorage.getItem('infinity_remote_screen_lock');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.isLocked) {
          if (parsed.durationMins && parsed.durationMins > 0) {
            const elapsed = Date.now() - parsed.lockedAt;
            if (elapsed > parsed.durationMins * 60 * 1000) {
              return { ...parsed, isLocked: false };
            }
          }
          return parsed;
        }
      }
    } catch {}
    return null;
  });

  // Sync Remote Lock across server, tabs, and browser events
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    const fetchServerLock = async () => {
      try {
        // Legacy endpoint removed: locks now arrive through ParentLockGuardOverlay (server-verified).
      } catch {}
    };

    // Defer initial lock check slightly after initial paint to speed up mobile FCP
    const timer = setTimeout(() => {
      fetchServerLock();
      interval = setInterval(fetchServerLock, 15000);
    }, 1200);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'infinity_remote_screen_lock' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setRemoteLockData(parsed);
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorage);

    const handleCustomLockEvent = (e: any) => {
      if (e.detail) {
        setRemoteLockData(e.detail);
      }
    };
    window.addEventListener('infinity:remote-screen-lock', handleCustomLockEvent);

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('infinity_device_sync');
      bc.onmessage = (event) => {
        if (event.data?.type === 'REMOTE_LOCK_UPDATE' && event.data.payload) {
          setRemoteLockData(event.data.payload);
        }
      };
    } catch {}

    return () => {
      clearTimeout(timer);
      if (interval) clearInterval(interval);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('infinity:remote-screen-lock', handleCustomLockEvent);
      bc?.close();
    };
  }, []);

  // Unlock screen callback for student overlay
  const handleUnlockScreen = (enteredPin: string): boolean => {
    // Only the built-in timer may release this legacy overlay. Parent PINs are verified by the server
    // (see ParentLockGuardOverlay) - there is no master code any more.
    if (enteredPin === 'auto_timer') {
      const payload = { isLocked: false, lockedAt: Date.now(), durationMins: 0, message: '', pin: '', lockedBy: 'Timer' };
      setRemoteLockData(payload);
      window.dispatchEvent(new CustomEvent('infinity:remote-screen-lock', { detail: payload }));
      return true;
    }
    return false;
  };

  const [initialNotesSubject, setInitialNotesSubject] = useState<string>('All');
  const [selectedSubject, setSelectedSubject] = useState<string>('General');
  const tabsNavRef = useRef<HTMLDivElement>(null);

  // Active Subject Study Telemetry Tracker
  const { flushStudyTime } = useActiveStudyTracker({
    user,
    activeTab,
    selectedSubject,
    selectedGrade
  });

  // Hash-based routing listener for Parent Portal Sandbox Deep Linking
  useEffect(() => {
    const handleHashCheck = () => {
      if (typeof window === 'undefined') return;
      const currentHash = window.location.hash;
      const params = new URLSearchParams(window.location.search);
      if (
        currentHash === '#parent-portal' ||
        currentHash === '#parent_portal' ||
        params.get('view') === 'parent_portal' ||
        params.get('view') === 'parent-portal'
      ) {
        setIsOnboarded(true);
        setActiveTab('parent_portal');
        const p = params.get('period');
        if (p === 'daily' || p === 'weekly' || p === 'monthly' || p === 'yearly') {
          setParentPortalPeriod(p);
        }
      }
    };

    handleHashCheck();
    window.addEventListener('hashchange', handleHashCheck);
    return () => window.removeEventListener('hashchange', handleHashCheck);
  }, []);

  // If user switches to a grade outside Classes 3-8 while on computational_thinking tab, redirect to chat
  useEffect(() => {
    if (activeTab === 'computational_thinking' && !isCtEligible(selectedGrade)) {
      setActiveTab('chat');
    }
  }, [selectedGrade, activeTab]);

  // Cancel any active speech synthesis narration when switching tabs
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [activeTab]);

  // Persist user profile when changed
  useEffect(() => {
    if (user && (user.email || user.name)) {
      localStorage.setItem('infinity_user_profile', JSON.stringify(user));
    }
  }, [user]);

  // Scroll to top automatically when active tab changes
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
    });
  }, [activeTab]);

  const setSelectedGrade = (g: string) => {
    setSelectedClass(g);
    setUser((prev) => ({ ...prev, grade: g }));
  };

  // Modals - GoogleAuthModal accessible on-demand from header profile
  const [isOpenAuthModal, setIsOpenAuthModal] = useState<boolean>(false);
  const [isOpenFounderModal, setIsOpenFounderModal] = useState(false);
  const [isOpenClassHubModal, setIsOpenClassHubModal] = useState(false);
  const [isOpenWhyModal, setIsOpenWhyModal] = useState(false);
  const [isOpenSimulatorModal, setIsOpenSimulatorModal] = useState(false);
  const [isOpenChemistryLabModal, setIsOpenChemistryLabModal] = useState(false);
  const [isOpenOmniLabModal, setIsOpenOmniLabModal] = useState(false);
  const [isOpenProgressDashboardModal, setIsOpenProgressDashboardModal] = useState(false);
  const [isOpenTour, setIsOpenTour] = useState<boolean>(false);
  const [isOpenExitModal, setIsOpenExitModal] = useState<boolean>(false);
  const [isOpenDailyGoalsModal, setIsOpenDailyGoalsModal] = useState<boolean>(false);
  const [isOpenMobileToolsModal, setIsOpenMobileToolsModal] = useState<boolean>(false);
  const [isOpenParentConnectModal, setIsOpenParentConnectModal] = useState<boolean>(false);
  useEffect(() => {
    const open = () => setActiveTab('parent_portal');
    window.addEventListener('infinity:open-parent-portal', open);
    return () => window.removeEventListener('infinity:open-parent-portal', open);
  }, []);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);

  // Monitor tab visibility / window blurs for Parent Portal Anti-Distraction Guard
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        const count = parseInt(localStorage.getItem('infinity_distraction_alerts_count') || '0', 10) + 1;
        localStorage.setItem('infinity_distraction_alerts_count', count.toString());
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Tool launcher (search + grouped list of every tool)
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [launcherGroup, setLauncherGroup] = useState<GroupId | 'all'>('all');
  const openLauncher = (group: GroupId | 'all' = 'all') => {
    setLauncherGroup(group);
    setLauncherOpen(true);
  };

  /** One place that knows how to open any tool: a tab or a modal. */
  const runTool = (tool: ToolDef) => {
    if (tool.tab) {
      if (tool.tab === 'parent_portal') setParentPortalPeriod('daily');
      setActiveTab(tool.tab);
      return;
    }
    switch (tool.action) {
      case 'simulator': return setIsOpenSimulatorModal(true);
      case 'omnilab': return setIsOpenOmniLabModal(true);
      case 'dashboard': return setIsOpenProgressDashboardModal(true);
      case 'dailygoals': return setIsOpenDailyGoalsModal(true);
      case 'classhub': return setIsOpenClassHubModal(true);
      case 'parentconnect': return setIsOpenParentConnectModal(true);
      case 'founder': return setIsOpenFounderModal(true);
      case 'why': return setIsOpenWhyModal(true);
      case 'tour': return setIsOpenTour(true);
    }
  };

  /** Home prompt box -> AI Tutor, with the question pre-filled. */
  const handleAskFromHome = (text: string) => {
    try {
      localStorage.setItem('infinity_pending_prompt', text);
    } catch {}
    setActiveTab('chat');
  };

  // Helper to create default welcome message
  const createWelcomeMsg = (grade: string, subject: string): ChatMessage => ({
    id: 'init-' + Date.now(),
    sender: 'ai',
    text: `Welcome to **Infinity study . hub ♾️**! I am your 100% Free AI Assistant for **${grade}**. Ask me any question about your studies, homework, formulas, or concepts! I explain everything in simple, crystal-clear language that you will understand on the very first read! 🌟`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    grade,
    subject,
  });

  // Chat Sessions state
  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
    const emailKey = user.email ? user.email.trim() : 'guest';
    const saved = localStorage.getItem(`infinity_sessions_${emailKey}`) || localStorage.getItem(`carmelites_sessions_${emailKey}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.warn('Failed to parse chat sessions:', e);
      }
    }

    // Migration fallback from single messages
    const savedOldMsgs = localStorage.getItem(`infinity_messages_${emailKey}`) || localStorage.getItem(`carmelites_messages_${emailKey}`);
    let oldMsgs: ChatMessage[] = [];
    if (savedOldMsgs) {
      try {
        oldMsgs = JSON.parse(savedOldMsgs);
      } catch (e) {
        console.warn('Failed to parse old messages:', e);
      }
    }
    if (!oldMsgs || oldMsgs.length === 0) {
      oldMsgs = [createWelcomeMsg(selectedGrade, selectedSubject)];
    }

    const firstUserMsg = oldMsgs.find((m) => m.sender === 'user');
    const initialTitle = firstUserMsg
      ? (firstUserMsg.text.length > 30 ? firstUserMsg.text.substring(0, 30) + '...' : firstUserMsg.text)
      : 'General Study Chat';

    const defaultSession: ChatSession = {
      id: Date.now().toString(),
      title: initialTitle,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      grade: selectedGrade,
      subject: selectedSubject,
      messages: oldMsgs,
    };
    return [defaultSession];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return chatSessions[0]?.id || Date.now().toString();
  });

  const activeSessionIdRef = React.useRef(activeSessionId);
  React.useEffect(() => {
    activeSessionIdRef.current = activeSessionId;
  }, [activeSessionId]);

  // Notes Workspace loaded from localStorage
  const [notes, setNotes] = useState<Note[]>(() => {
    const emailKey = user.email ? user.email.trim() : 'guest';
    const saved = localStorage.getItem(`infinity_notes_${emailKey}`) || localStorage.getItem(`carmelites_notes_${emailKey}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        console.warn('Failed to parse notes:', e);
      }
    }
    return [];
  });

  // Sync Student Telemetry to Server
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    const syncTelemetry = async () => {
      try {
        const studentEmail = user.studentEmail || user.email || 'student@infinity.edu';
        const studentName = user.name || 'Balasurya S';
        const studentClass = selectedGrade || user.studentClass || 'Class 10';
        const telemetryState = loadStudentTelemetry(studentEmail, studentName, studentClass);
        telemetryState.xp = user.xp || telemetryState.xp;
        telemetryState.streak = user.streak || telemetryState.streak;
        telemetryState.studentName = studentName;
        telemetryState.studentClass = studentClass;
        saveStudentTelemetry(telemetryState);

        await fetch('/api/student-report/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-device-token': localStorage.getItem('infinity_device_token') || '' },
          body: JSON.stringify({ ...telemetryState, studentEmail: (user as any)?.email || '' })
        });
      } catch {}
    };

    // Defer initial telemetry sync slightly on mobile
    const timer = setTimeout(() => {
      syncTelemetry();
      interval = setInterval(syncTelemetry, 30000);
    }, 2000);

    return () => {
      clearTimeout(timer);
      if (interval) clearInterval(interval);
    };
  }, [user, selectedGrade, notes.length]);

  // Calculate & Refresh Daily Consecutive Streak on Mount
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const lastActive = user.lastActiveDate;
    if (!lastActive) {
      setUser(prev => ({ ...prev, lastActiveDate: today, streak: prev.streak || 1 }));
      return;
    }
    if (lastActive === today) {
      return;
    }
    // Calculate if last active was yesterday
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (lastActive === yesterday) {
      setUser(prev => ({
        ...prev,
        lastActiveDate: today,
        streak: (prev.streak || 0) + 1
      }));
    } else {
      // Missed days -> reset to 1
      setUser(prev => ({
        ...prev,
        lastActiveDate: today,
        streak: 1
      }));
    }
  }, []);

  // Persist Chat Sessions whenever sessions update
  useEffect(() => {
    const emailKey = user.email ? user.email.trim() : 'guest';
    localStorage.setItem(`infinity_sessions_${emailKey}`, JSON.stringify(chatSessions));
  }, [chatSessions, user.email]);

  // Load chat sessions ONLY when user email actually changes (skips initial mount)
  const prevEmailRef = React.useRef(user.email);
  useEffect(() => {
    if (prevEmailRef.current === user.email) return;
    prevEmailRef.current = user.email;

    const emailKey = user.email ? user.email.trim() : 'guest';
    const saved = localStorage.getItem(`infinity_sessions_${emailKey}`) || localStorage.getItem(`carmelites_sessions_${emailKey}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setChatSessions(parsed);
          setActiveSessionId(parsed[0].id);
          return;
        }
      } catch (e) {
        console.warn('Failed to reload user sessions:', e);
      }
    }
  }, [user.email]);

  // Persist User Profile
  useEffect(() => {
    localStorage.setItem('infinity_user_profile', JSON.stringify(user));
  }, [user]);

  // Sync Notes when notes change
  useEffect(() => {
    const emailKey = user.email ? user.email.trim() : 'guest';
    localStorage.setItem(`infinity_notes_${emailKey}`, JSON.stringify(notes));
  }, [notes, user.email]);

  // Active session and message handler
  const activeSession = chatSessions.find((s) => s.id === activeSessionId) || chatSessions[0];
  const messages = activeSession ? activeSession.messages : [];

  const handleSetMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>> = React.useCallback((action) => {
    setChatSessions((prevSessions) => {
      const currentActiveId = activeSessionIdRef.current || (prevSessions[0] ? prevSessions[0].id : Date.now().toString());
      return prevSessions.map((session) => {
        if (session.id === currentActiveId) {
          const updatedMessages = typeof action === 'function' ? action(session.messages) : action;

          // Heading of the chat history is permanently derived from the first message given by the user
          let newTitle = session.title;
          const userMsgs = updatedMessages.filter((m) => m.sender === 'user');
          if (userMsgs.length > 0) {
            const firstMsgText = userMsgs[0].text.trim() || (userMsgs[0].attachment?.name ? `File: ${userMsgs[0].attachment.name}` : 'Study Session');
            const cleanText = firstMsgText.replace(/[\r\n]+/g, ' ').trim();
            newTitle = cleanText.length > 35 ? cleanText.substring(0, 35) + '...' : cleanText;
          }

          return {
            ...session,
            title: newTitle || 'Study Session',
            updatedAt: new Date().toISOString(),
            messages: updatedMessages,
          };
        }
        return session;
      });
    });
  }, []);

  const handleNewChat = () => {
    const newId = Date.now().toString();
    const newSession: ChatSession = {
      id: newId,
      title: 'New Chat',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      grade: selectedGrade,
      subject: selectedSubject,
      messages: [createWelcomeMsg(selectedGrade, selectedSubject)],
    };
    setChatSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newId);
  };

  const handleDeleteSession = (sessionId: string) => {
    setChatSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== sessionId);
      if (filtered.length === 0) {
        const freshId = Date.now().toString();
        const freshSession: ChatSession = {
          id: freshId,
          title: 'New Chat',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          grade: selectedGrade,
          subject: selectedSubject,
          messages: [createWelcomeMsg(selectedGrade, selectedSubject)],
        };
        setActiveSessionId(freshId);
        return [freshSession];
      }
      if (activeSessionId === sessionId) {
        setActiveSessionId(filtered[0].id);
      }
      return filtered;
    });
  };

  const handleRenameSession = (sessionId: string, newTitle: string) => {
    setChatSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, title: newTitle } : s))
    );
  };

  const handleLogin = (newProfile: UserProfile) => {
    setUser(newProfile);
    setSelectedGrade(newProfile.studentClass || newProfile.grade || 'Class 10');
    setIsOnboarded(true);
  };

  const handleResetDemo = () => {
    try {
      localStorage.removeItem('infinity_onboarded');
      localStorage.removeItem('infinity_user_profile');
      localStorage.removeItem('carmelites_user_profile');
      localStorage.removeItem('infinity_auth_chosen');
      localStorage.removeItem('carmelites_auth_chosen');
      localStorage.removeItem('infinity_selected_grade');
    } catch (e) {
      console.warn('Error clearing reset data:', e);
    }
    window.location.reload();
  };

  const handleLogout = () => {
    import('./lib/googleSignIn').then((m) => m.signOutGoogle()).catch(() => {});
    handleResetDemo();
  };

  const handleSaveNote = (title: string, content: string, subject: string, grade: string) => {
    const newNote: Note = {
      id: Date.now().toString(),
      title,
      content,
      subject,
      grade,
      createdAt: new Date().toLocaleDateString(),
      updatedAt: new Date().toLocaleDateString(),
    };
    setNotes((prev) => [newNote, ...prev]);
  };

  const handleUpdateNote = (updatedNote: Note) => {
    setNotes((prev) => prev.map((n) => (n.id === updatedNote.id ? updatedNote : n)));
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  // If Parent Portal is active, render standalone portal view
  if (activeTab === 'parent_portal') {
    return (
      <div className="min-h-screen bg-[#040712] text-white flex flex-col font-sans selection:bg-purple-600 selection:text-white">
        <Suspense fallback={<TabLoadingSkeleton message="Opening Parent Portal..." />}>
          <ParentPortalDashboard
            user={user}
            onBackToStudentWorkspace={() => {
              if (typeof window !== 'undefined' && (window.location.hash === '#parent-portal' || window.location.hash === '#parent_portal')) {
                history.replaceState(null, '', window.location.pathname + window.location.search);
              }
              setActiveTab('home');
            }}
            initialReportPeriod={parentPortalPeriod}
          />
        </Suspense>
      </div>
    );
  }

  if (!isOnboarded) {
    return (
      <Suspense fallback={<TabLoadingSkeleton message="Loading Infinity Study Hub..." />}>
        <LandingPage
          onCompleteOnboarding={(newProfile) => {
            setUser(newProfile);
            setSelectedGrade(newProfile.studentClass || newProfile.grade || 'Class 10');
            setIsOnboarded(true);
          }}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-[#090e1f] text-white flex flex-col font-sans selection:bg-purple-600 selection:text-white relative">
      {/* Header */}
      <Header
        user={user}
        onOpenAuth={() => setIsOpenAuthModal(true)}
        onLogout={handleLogout}
        onResetDemo={handleResetDemo}
        onOpenExitModal={() => setIsOpenExitModal(true)}
        onOpenParentConnect={() => setIsOpenParentConnectModal(true)}
        onOpenParentPortal={() => {
          setParentPortalPeriod('daily');
          setActiveTab('parent_portal');
        }}
        onOpenFounder={() => setIsOpenFounderModal(true)}
        onOpenWhyModal={() => setIsOpenWhyModal(true)}
        onOpenClassHub={() => setIsOpenClassHubModal(true)}
        onOpenLanding={() => setIsOnboarded(false)}
        onOpenSimulator={() => setIsOpenSimulatorModal(true)}
        onOpenChemistryLab={() => setIsOpenChemistryLabModal(true)}
        onOpenOmniLab={() => setIsOpenOmniLabModal(true)}
        onOpenDashboard={() => setIsOpenProgressDashboardModal(true)}
        onStartTour={() => setIsOpenTour(true)}
        onOpenAllTools={() => openLauncher('all')}
        onOpenLauncher={openLauncher}
        onOpenDailyGoals={() => setIsOpenDailyGoalsModal(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        notesCount={notes.length}
        onSelectSavedPlans={() => {
          setActiveTab('notes');
          setInitialNotesSubject('Saved Plans');
        }}
      />

      <div className="fx-glow" aria-hidden="true" />
      {/* Main Content Area */}
      <main ref={mainRef} className={`flex-1 max-w-7xl w-full mx-auto transition-all duration-300 ${isFocusMode ? 'pt-2 pb-24 md:pb-8' : activeTab === 'home' ? 'pt-0 pb-28 md:pb-12' : 'pt-5 pb-28 md:pb-12'}`}>
        {/* Slim context bar: where am I + a way back. Replaces the old 20-pill tab strip. */}
        {!isFocusMode && activeTab !== 'home' && (
          <div className="px-4 sm:px-6 lg:px-8 pb-3 flex items-center gap-2.5 text-sm">
            <button
              onClick={() => setActiveTab('home')}
              className="inline-flex items-center gap-1.5 h-9 pl-3 pr-3.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
            >
              <ArrowLeft size={14} /> Home
            </button>
            <span className="text-slate-700">/</span>
            <span className="font-medium text-white truncate">{toolTitleForTab(activeTab)}</span>
            <div className="flex-1" />
            <button
              onClick={() => openLauncher('all')}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-slate-400 hover:text-white hover:bg-white/[0.07] transition cursor-pointer"
            >
              <LayoutGrid size={14} /> <span className="hidden sm:inline">All tools</span>
            </button>
          </div>
        )}

        {/* Tab Content - Render active tab on demand for high performance & 0% idle CPU on mobile and desktop */}
        <ErrorBoundary fallbackTitle="Unable to load this section">
          <Suspense fallback={<TabLoadingSkeleton />}>
            {activeTab === 'home' && (
              <HomeDashboard
                user={user}
                selectedGrade={selectedGrade}
                notesCount={notes.length}
                ctEligible={isCtEligible(selectedGrade)}
                onRunTool={runTool}
                onAsk={handleAskFromHome}
                onOpenLauncher={openLauncher}
                onOpenClassHub={() => setIsOpenClassHubModal(true)}
              />
            )}

            {activeTab === 'chat' && (
              <ChatView
                user={user}
                selectedGrade={selectedGrade}
                setSelectedGrade={setSelectedGrade}
                selectedSubject={selectedSubject}
                setSelectedSubject={setSelectedSubject}
                messages={messages}
                setMessages={handleSetMessages}
                chatSessions={chatSessions}
                activeSessionId={activeSessionId}
                onSelectSession={(id) => setActiveSessionId(id)}
                onNewChat={handleNewChat}
                onDeleteSession={handleDeleteSession}
                onRenameSession={handleRenameSession}
                onSaveNote={handleSaveNote}
                onOpenAuth={() => setIsOpenAuthModal(true)}
                onOpenChemistryLab={() => setIsOpenChemistryLabModal(true)}
                onOpenOmniLab={() => setIsOpenOmniLabModal(true)}
                onOpenPdfStudio={() => setActiveTab('pdf_studio')}
                onOpenSimulator={() => setIsOpenSimulatorModal(true)}
              />
            )}

            {activeTab === 'friend_chat' && <FriendChatView user={user} />}

            {activeTab === 'brain_hub' && <BrainHubView user={user} onSaveToNotes={handleSaveNote} />}

            {activeTab === 'youtube_analyzer' && (
              <YouTubeAnalyzerView
                user={user}
                selectedGrade={selectedGrade}
                onSaveNote={handleSaveNote}
                onOpenAuth={() => setIsOpenAuthModal(true)}
              />
            )}

            {activeTab === 'homework_helper' && (
              <HomeworkHelperView
                user={user}
                selectedGrade={selectedGrade}
                onSaveNote={handleSaveNote}
              />
            )}

            {activeTab === 'computational_thinking' && isCtEligible(selectedGrade) && (
              <ComputationalThinkingView
                user={user}
                selectedGrade={selectedGrade}
                onSaveToNotes={handleSaveNote}
              />
            )}

            {activeTab === 'entertainment' && (
              <EntertainmentCornerView
                onBackToStudy={() => setActiveTab('chat')}
                isActive={activeTab === 'entertainment'}
              />
            )}

            {activeTab === 'teachers' && <TeachersCornerView onSaveToNotes={handleSaveNote} />}

            {activeTab === 'planner' && (
              <StudyPlannerView
                user={user}
                selectedGrade={selectedGrade}
                onSaveNote={handleSaveNote}
                onOpenAuth={() => setIsOpenAuthModal(true)}
              />
            )}

            {activeTab === 'health_diet' && <HealthDietView user={user} selectedGrade={selectedGrade} />}

            {activeTab === 'day_importance' && <DayImportanceView user={user} selectedGrade={selectedGrade} />}

            {activeTab === 'student_news' && (
              <StudentNewsView
                user={user}
                onSaveNote={handleSaveNote}
                onOpenAuth={() => setIsOpenAuthModal(true)}
              />
            )}

            {activeTab === 'pdf_reader' && <PdfReaderView onExplainAsVideo={() => setActiveTab('story_video')} />}
            {activeTab === 'story_video' && <StoryVideoView />}

            {activeTab === 'pdf_studio' && (
              <PdfStudioView
                user={user}
                selectedGrade={selectedGrade}
                selectedSubject={selectedSubject}
                onSaveNote={handleSaveNote}
              />
            )}

            {activeTab === 'ai_warehouse' && (
              <AiWarehouseView
                user={user}
                selectedGrade={selectedGrade}
                selectedSubject={selectedSubject}
                onSaveNote={handleSaveNote}
              />
            )}

            {activeTab === 'gemini_live' && (
              <InfinityLiveView
                user={user}
                selectedGrade={selectedGrade}
                selectedSubject={selectedSubject}
                onSaveNote={handleSaveNote}
                onOpenClassHub={() => setIsOpenClassHubModal(true)}
              />
            )}

            {activeTab === 'table' && (
              <TableView
                user={user}
                selectedGrade={selectedGrade}
                onOpenAuth={() => setIsOpenAuthModal(true)}
                onUpdateUser={(updated) => setUser((prev) => ({ ...prev, ...updated }))}
                onSaveNote={handleSaveNote}
              />
            )}

            {activeTab === 'my_chem_lab' && (
              <MyChemLabSuite
                isStandaloneTab={true}
                selectedGrade={selectedGrade}
                selectedSubject={selectedSubject}
                onSaveToNotes={(title, content, subject) => handleSaveNote(title, content, subject, selectedGrade)}
              />
            )}

            {activeTab === 'notes' && (
              <NotesView
                user={user}
                notes={notes}
                onSaveNote={handleSaveNote}
                onUpdateNote={handleUpdateNote}
                onDeleteNote={handleDeleteNote}
                onOpenAuth={() => setIsOpenAuthModal(true)}
                initialSubject={initialNotesSubject}
              />
            )}

            {activeTab === 'why_app' && <WhyThisAppView onNavigateToTab={(t) => setActiveTab(t)} />}

            {activeTab === 'founder' && <FounderView onNavigateToTab={(t) => setActiveTab(t)} />}
          </Suspense>
        </ErrorBoundary>
      </main>

      {/* Global Toast Notifications */}
      <ToastNotificationContainer />

      {/* Modals wrapped in Suspense */}
      <Suspense fallback={null}>
        {isOpenAuthModal && (
          <GoogleAuthModal
            isOpen={isOpenAuthModal}
            onClose={() => setIsOpenAuthModal(false)}
            onLogin={handleLogin}
            currentUser={user}
          />
        )}

        {/* Parental Exit & Progress QR Interceptor Modal */}
        {isOpenExitModal && (
          <ParentExitQrModal
            isOpen={isOpenExitModal}
            onClose={() => setIsOpenExitModal(false)}
            onConfirmExit={handleResetDemo}
            onOpenParentPortal={(period) => {
              setParentPortalPeriod(period || 'daily');
              setActiveTab('parent_portal');
            }}
            user={user}
          />
        )}

        <ParentWhatsAppFab />
        <ServiceStatusBanner />
        <StudentCameraConsent />

        {/* Parent Connect Live QR & Sync Modal */}
        <ParentConnectWidget
          user={user}
          isOpen={isOpenParentConnectModal}
          onClose={() => setIsOpenParentConnectModal(false)}
          onOpenParentPortal={() => {
            setIsOpenParentConnectModal(false);
            setParentPortalPeriod('daily');
            setActiveTab('parent_portal');
          }}
        />

        {isOpenFounderModal && (
          <FounderModal
            isOpen={isOpenFounderModal}
            onClose={() => setIsOpenFounderModal(false)}
            onNavigateToTab={(t) => setActiveTab(t)}
          />
        )}

        {isOpenWhyModal && (
          <WhyCarmelitesModal
            isOpen={isOpenWhyModal}
            onClose={() => setIsOpenWhyModal(false)}
            onNavigateToTab={(t) => setActiveTab(t)}
          />
        )}

        {isOpenClassHubModal && (
          <ClassHubModal
            isOpen={isOpenClassHubModal}
            onClose={() => setIsOpenClassHubModal(false)}
            onSelectGrade={(g) => {
              setSelectedGrade(g);
              setUser((prev) => ({ ...prev, grade: g }));
            }}
          />
        )}

        {isOpenSimulatorModal && (
          <RealWorldSimulatorModal
            isOpen={isOpenSimulatorModal}
            onClose={() => setIsOpenSimulatorModal(false)}
            selectedGrade={selectedGrade}
            selectedSubject={selectedSubject}
            onSaveToNotes={handleSaveNote}
            onAskTutor={handleAskFromHome}
          />
        )}

        {isOpenChemistryLabModal && (
          <ChemistryLabModal
            isOpen={isOpenChemistryLabModal}
            onClose={() => setIsOpenChemistryLabModal(false)}
            selectedGrade={selectedGrade}
            selectedSubject={selectedSubject}
            onSaveToNotes={(title, content, subject) => handleSaveNote(title, content, subject, selectedGrade)}
          />
        )}

        {isOpenOmniLabModal && (
          <OmniLabModal
            isOpen={isOpenOmniLabModal}
            onClose={() => setIsOpenOmniLabModal(false)}
            selectedGrade={selectedGrade}
            selectedSubject={selectedSubject}
          />
        )}

        {/* SECTION 6: STUDENT PROGRESS & GAMIFICATION DASHBOARD MODAL */}
        {isOpenProgressDashboardModal && (
          <StudentProgressDashboardModal
            isOpen={isOpenProgressDashboardModal}
            onClose={() => setIsOpenProgressDashboardModal(false)}
            user={user}
          />
        )}

        {/* DAILY GOALS & HABIT PLANNER MODAL */}
        {isOpenDailyGoalsModal && (
          <DailyGoalsModal
            isOpen={isOpenDailyGoalsModal}
            onClose={() => setIsOpenDailyGoalsModal(false)}
            user={user}
            onUpdateUser={(up) => setUser((prev) => ({ ...prev, ...up }))}
            selectedGrade={selectedGrade}
            selectedSubject={selectedSubject}
          />
        )}

        {/* SECTION 7: INTERACTIVE ONBOARDING SPOTLIGHT TOUR */}
        {isOpenTour && (
          <InteractiveOnboardingTour
            isOpen={isOpenTour}
            onClose={() => setIsOpenTour(false)}
            activeTab={activeTab}
            user={user}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}

        <ToolLauncher
          isOpen={launcherOpen}
          onClose={() => setLauncherOpen(false)}
          onRunTool={runTool}
          activeTab={activeTab}
          ctEligible={isCtEligible(selectedGrade)}
          initialGroup={launcherGroup}
        />
      </Suspense>

      {/* PARENTAL STUDY LOCK UNESCAPABLE OVERLAY */}
      <ParentLockGuardOverlay
        studentName={user.name}
        studentGrade={selectedGrade}
        activeTab={activeTab}
      />

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        notesCount={notes.length}
        onOpenAllTools={() => openLauncher('all')}
        onOpenLabsMenu={() => openLauncher('labs')}
      />

      {/* Footer */}
      <Footer
        onOpenFounder={() => setIsOpenFounderModal(true)}
        onOpenWhyModal={() => setIsOpenWhyModal(true)}
        onOpenClassHub={() => setIsOpenClassHubModal(true)}
      />
    </div>
  );
}
