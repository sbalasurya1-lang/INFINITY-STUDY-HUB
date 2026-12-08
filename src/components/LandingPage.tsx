import React, { useState, useEffect, lazy, Suspense } from 'react';
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CheckCircle,
  GraduationCap,
  Mail,
  Shield,
  Zap,
  Target,
  Trophy,
  Flame,
  User,
  Users,
  Building,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Atom,
  Binary,
  Cpu,
  Calculator,
  Compass,
  FileText,
  Clock,
  Play,
  HelpCircle,
  Award,
  Layers,
  Send,
  Eye,
  Maximize2,
  Presentation,
  KeyRound,
  AlertCircle
} from 'lucide-react';
import { AVAILABLE_CLASSES, useClass } from '../context/ClassContext';
import { signInWithGoogle } from '../lib/googleSignIn';
import { useGamification } from '../context/GamificationContext';
import { UserProfile } from '../types';
import { MasterDeckPresentationModal } from './MasterDeckPresentationModal';
import { MASTER_DECK_SLIDES } from '../data/masterDeckSlides';
import { COUNTRIES_DATA, DEFAULT_COUNTRY, DEFAULT_STATE, DEFAULT_DISTRICT } from '../data/regionalData';
import { showToast } from '../lib/emailUtils';
import { AuroraCanvas } from './landing/AuroraCanvas';
import { Reveal, useTypedPrompts, MockTutor, MockLab, MockParent } from './landing/LandingParts';

const HERO_PROMPTS = [
  'Explain Newton’s third law with an example from cricket…',
  'Solve this quadratic step by step…',
  'Make a revision quiz for Class 10 Science…',
  'Why is the sky blue?',
  'Simulate a rocket launch…',
];

interface LandingPageProps {
  onCompleteOnboarding: (profile: UserProfile) => void;
  onExploreGuest?: () => void;
}


const CURRICULUM_TABS = [
  {
    tier: 'Class 1 to 5',
    title: 'Foundational & Primary',
    desc: 'Visual arithmetic, foundational science, storytelling, grammar & computational puzzles.',
    subjects: ['Mathematics & Mental Math', 'Environmental Studies (EVS)', 'English Grammar & Vocabulary', 'Hindi & Creative Writing', 'Coding & Logic Fundamentals'],
  },
  {
    tier: 'Class 6 to 8',
    title: 'Middle School (NEP 2020)',
    desc: 'Algebra, physical sciences, biology systems, geography, civics & computational thinking.',
    subjects: ['NCERT Mathematics', 'Integrated Science (PCB)', 'Social Science (History, Civics, Geography)', 'English & Literature', 'Computational Thinking & AI'],
  },
  {
    tier: 'Class 9 & 10',
    title: 'Secondary Board Prep',
    desc: 'Rigorous CBSE Board exam prep, chapter summaries, formula sheets, mock tests & past papers.',
    subjects: ['Mathematics (Standard & Basic)', 'Science (Physics, Chemistry, Biology)', 'Social Science (Eco, Pol, Hist, Geo)', 'English Language & Literature', 'AI / IT Skill Subjects'],
  },
  {
    tier: 'Class 11 & 12',
    title: 'Senior Secondary & Competitive',
    desc: 'Advanced PCM, PCB, Commerce & Humanities with JEE / NEET / CUET conceptual depth.',
    subjects: ['Physics & Chemistry', 'Pure Mathematics & Applied Math', 'Biology & Biotechnology', 'Accountancy, Business & Economics', 'Computer Science & Python'],
  },
];

const FAQS = [
  {
    q: 'Is Infinity Study . Hub really 100% Free for all students?',
    a: 'Yes, 100% Free Forever! There are no hidden paywalls, subscriptions, or credit card requirements. Every student from Class 1 to 12 across India has full access to AI mentoring, simulators, notes, and quizzes.',
  },
  {
    q: 'How does the automated Parental Progress Reporting work?',
    a: 'During onboarding, you provide the email addresses for both Mother and Father. When revision sessions or quizzes are completed, the system formats a polished academic digest with mastery scores, study time, and streak stats, allowing one-click email dispatch to both parents.',
  },
  {
    q: 'Does the curriculum align with CBSE and NCERT guidelines?',
    a: 'Yes, all doubt solving, chapter summaries, practice problems, formulas, and flashcards strictly adhere to the latest 2025–2026 NCERT textbooks and CBSE curriculum guidelines.',
  },
  {
    q: 'Can I upload textbook photos of my homework and math doubts?',
    a: 'Yes! The Infinity AI engine supports multimodal photo and PDF uploads. Simply snap a photo of any numerical, equation, or diagram, and receive step-by-step illustrated solutions.',
  },
  {
    q: 'How does the Gamification (XP & Streaks) engine keep students motivated?',
    a: 'Every doubt asked, chapter summary reviewed, quiz completed, or daily goal achieved awards XP points. Maintain daily study streaks to unlock scholar ranks (from Novice Scholar to Grandmaster) and earn achievement badges.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onCompleteOnboarding }) => {
  const { setSelectedClass } = useClass();
  const { addXp, playCelebrationSound } = useGamification();

  const [isOpenOnboardingModal, setIsOpenOnboardingModal] = useState(false);
  const [isOpenMasterDeckModal, setIsOpenMasterDeckModal] = useState(false);
  const [modalInitialSlide, setModalInitialSlide] = useState(1);
  const [activeCurriculumTab, setActiveCurriculumTab] = useState(2); // Class 9 & 10 by default
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);
  const [heroPrompt, setHeroPrompt] = useState('');
  const typed = useTypedPrompts(HERO_PROMPTS, !heroPrompt);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const rememberHeroPrompt = () => {
    try {
      if (heroPrompt.trim()) localStorage.setItem('infinity_pending_prompt', heroPrompt.trim());
    } catch {}
  };

  // Mini preview carousel on right side of hero
  const [previewSlideIdx, setPreviewSlideIdx] = useState(0);
  const previewSlides = [0, 1, 7, 14, 24, 29, 43, 45, 49]; // Key highlight slides (0-indexed)

  useEffect(() => {
    const timer = setInterval(() => {
      setPreviewSlideIdx((prev) => (prev + 1) % previewSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [previewSlides.length]);

  // Form Fields for Student Registration
  const [name, setName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [studentClass, setStudentClass] = useState('Class 10');
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [stateName, setStateName] = useState(DEFAULT_STATE);
  const [district, setDistrict] = useState(DEFAULT_DISTRICT);
  const [studentEmail, setStudentEmail] = useState('');
  const [motherEmail, setMotherEmail] = useState('');
  const [fatherEmail, setFatherEmail] = useState('');

  // Available states & districts based on selections
  const currentCountryObj = COUNTRIES_DATA.find((c) => c.name === country) || COUNTRIES_DATA[0];
  const availableStates = currentCountryObj?.states || [];
  const currentStateObj = availableStates.find((s) => s.name === stateName) || availableStates[0];
  const availableDistricts = currentStateObj?.districts || [];

  const handleCountryChange = (newCountry: string) => {
    setCountry(newCountry);
    const countryObj = COUNTRIES_DATA.find((c) => c.name === newCountry);
    const firstState = countryObj?.states[0]?.name || '';
    setStateName(firstState);
    const stateObj = countryObj?.states[0];
    const firstDistrict = stateObj?.districts[0] || '';
    setDistrict(firstDistrict);
  };

  const handleStateChange = (newState: string) => {
    setStateName(newState);
    const stateObj = availableStates.find((s) => s.name === newState);
    const firstDistrict = stateObj?.districts[0] || '';
    setDistrict(firstDistrict);
  };

  // Inline OTP verification states for registration
  const [verifyingEmail, setVerifyingEmail] = useState<'student' | 'mother' | 'father' | null>(null);
  const [otpInputs, setOtpInputs] = useState<{ student: string; mother: string; father: string }>({
    student: '',
    mother: '',
    father: '',
  });
  const [emailVerifiedStatus, setEmailVerifiedStatus] = useState<{
    student: boolean;
    mother: boolean;
    father: boolean;
  }>({
    student: false,
    mother: false,
    father: false,
  });

  const handleSendRegOtp = async (role: 'student' | 'mother' | 'father', emailVal: string) => {
    if (!emailVal || !emailVal.includes('@')) {
      showToast('Please enter a valid email address first.', 'info');
      return;
    }
    setVerifyingEmail(role);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailVal.trim().toLowerCase(), role }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        setVerifyingEmail(null);
        showToast(data.error || 'Could not send a verification code. Please try again.', 'error');
        return;
      }
      // Development servers return the code directly since no email provider is wired up.
      if (data.otp) showToast(`Demo mode: email is not set up, your code is ${data.otp}`, 'info');
    } catch {
      setVerifyingEmail(null);
      showToast('Network error while sending the code. Please try again.', 'error');
    }
  };

  const handleConfirmRegOtp = async (role: 'student' | 'mother' | 'father', emailVal: string) => {
    const code = otpInputs[role].trim();
    if (!code) return;
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailVal.trim().toLowerCase(), otp: code }),
      });
      const data = await res.json();
      if (data.success) {
        setEmailVerifiedStatus((prev) => ({ ...prev, [role]: true }));
        setVerifyingEmail(null);
      } else {
        showToast(data.error || 'Invalid OTP. Please try again.', 'error');
      }
    } catch {
      showToast('Could not reach the server to verify the code. Please try again.', 'error');
    }
  };

  // Smart Routing check on Get Started click
  const handleGetStarted = () => {
    rememberHeroPrompt();
    try {
      const saved = localStorage.getItem('infinity_user_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && (parsed.name || parsed.email || parsed.studentEmail)) {
          onCompleteOnboarding(parsed);
          return;
        }
      }
    } catch {}
    setIsOpenOnboardingModal(true);
  };

  // Continue with Google (Firebase). Falls back to a clear message if Google sign-in is not set up yet.
  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleError, setGoogleError] = useState('');
  const handleGoogleStart = async () => {
    if (googleBusy) return;
    rememberHeroPrompt();
    setGoogleBusy(true);
    setGoogleError('');
    try {
      const acc = await signInWithGoogle();
      let saved: Partial<UserProfile> = {};
      try {
        const raw = JSON.parse(localStorage.getItem('infinity_user_profile') || '{}');
        if (raw && (raw.email === acc.email || raw.studentEmail === acc.email)) saved = raw;
      } catch { /* ignore */ }
      const grade = saved.studentClass || studentClass || 'Class 10';
      setSelectedClass(grade);
      const profile: UserProfile = {
        studentEmail: acc.email,
        motherEmail: '',
        ...saved,
        name: acc.name,
        email: acc.email,
        picture: acc.picture || saved.picture || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(acc.name)}&backgroundColor=2563eb&textColor=ffffff`,
        studentClass: grade,
        grade,
        isSignedIn: true,
        onboarded: true,
        xp: saved.xp ?? 0,
        streak: saved.streak ?? 1,
        lastActiveDate: new Date().toISOString().split('T')[0],
      };
      localStorage.setItem('infinity_user_profile', JSON.stringify(profile));
      localStorage.setItem('infinity_onboarded', 'true');
      localStorage.setItem('infinity_auth_chosen', 'true');
      localStorage.setItem('infinity_selected_grade', grade);
      onCompleteOnboarding(profile);
    } catch (e: any) {
      setGoogleError(e?.message || 'Google sign-in did not work. You can continue as a guest.');
    } finally {
      setGoogleBusy(false);
    }
  };

  // Continue as Guest handler
  const handleContinueAsGuest = () => {
    rememberHeroPrompt();
    setSelectedClass(studentClass || 'Class 10');
    const guestProfile: UserProfile = {
      name: 'Guest Student',
      studentClass: studentClass || 'Class 10',
      studentEmail: 'guest@infinity.edu',
      motherEmail: 'mother.guest@infinity.edu',
      fatherEmail: 'father.guest@infinity.edu',
      email: 'guest@infinity.edu',
      grade: studentClass || 'Class 10',
      school: 'CBSE / NCERT Affiliated',
      isSignedIn: true,
      onboarded: true,
      xp: 0,
      streak: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
    };
    localStorage.setItem('infinity_user_profile', JSON.stringify(guestProfile));
    localStorage.setItem('infinity_onboarded', 'true');
    localStorage.setItem('infinity_selected_grade', guestProfile.studentClass || 'Class 10');
    localStorage.setItem('infinity_user_xp', '0');
    localStorage.setItem('infinity_user_streak', '1');

    import('canvas-confetti')
      .then(({ default: confetti }) => {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 },
        });
      })
      .catch(() => {});
    playCelebrationSound();
    onCompleteOnboarding(guestProfile);
  };

  // Strict Unique Email Validation Logic
  const studentTrim = studentEmail.trim().toLowerCase();
  const motherTrim = motherEmail.trim().toLowerCase();
  const fatherTrim = fatherEmail.trim().toLowerCase();

  const hasDuplicateEmails =
    (studentTrim !== '' && motherTrim !== '' && studentTrim === motherTrim) ||
    (studentTrim !== '' && fatherTrim !== '' && studentTrim === fatherTrim) ||
    (motherTrim !== '' && fatherTrim !== '' && motherTrim === fatherTrim);

  const isFormValid =
    name.trim() !== '' &&
    studentClass !== '' &&
    studentEmail.includes('@') &&
    motherEmail.includes('@') &&
    !hasDuplicateEmails;

  const handleSubmitOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    // Set class in global context
    setSelectedClass(studentClass);

    const resolvedPicture = studentEmail.trim().includes('@')
      ? `https://unavatar.io/google/${encodeURIComponent(studentEmail.trim().toLowerCase())}`
      : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name.trim() || 'Student')}&backgroundColor=7c3aed,db2777,2563eb&textColor=ffffff`;

    const newProfile: UserProfile = {
      name: name.trim(),
      schoolName: schoolName.trim() || 'CBSE / NCERT Affiliated School',
      school: schoolName.trim() || 'CBSE / NCERT Affiliated School',
      studentClass: studentClass,
      country: country,
      state: stateName,
      district: district,
      studentEmail: studentEmail.trim(),
      motherEmail: motherEmail.trim(),
      fatherEmail: fatherEmail.trim(),
      email: studentEmail.trim() || motherEmail.trim(),
      picture: resolvedPicture,
      grade: studentClass,
      emailVerified: {
        student: emailVerifiedStatus.student,
        mother: emailVerifiedStatus.mother,
        father: emailVerifiedStatus.father,
      },
      isSignedIn: true,
      onboarded: true,
      xp: 0,
      streak: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
    };

    // Save profile persistently to localStorage
    localStorage.setItem('infinity_user_profile', JSON.stringify(newProfile));
    localStorage.setItem('infinity_onboarded', 'true');
    localStorage.setItem('infinity_selected_grade', studentClass);
    localStorage.setItem('infinity_user_xp', '0');
    localStorage.setItem('infinity_user_streak', '1');

    // Also persist email verified map
    const verifiedMap: Record<string, boolean> = {};
    if (studentEmail.trim()) verifiedMap[studentEmail.trim().toLowerCase()] = emailVerifiedStatus.student;
    if (motherEmail.trim()) verifiedMap[motherEmail.trim().toLowerCase()] = emailVerifiedStatus.mother;
    if (fatherEmail.trim()) verifiedMap[fatherEmail.trim().toLowerCase()] = emailVerifiedStatus.father;
    localStorage.setItem('infinity_verified_emails', JSON.stringify(verifiedMap));

    // Confetti celebration
    import('canvas-confetti')
      .then(({ default: confetti }) => {
        confetti({
          particleCount: 160,
          spread: 100,
          origin: { y: 0.5 },
          colors: ['#38bdf8', '#6784e5', '#ec4899', '#f59e0b', '#10b981'],
        });
      })
      .catch(() => {});

    playCelebrationSound();

    // Complete onboarding and reveal normal website dashboard
    onCompleteOnboarding(newProfile);
  };

  return (
    <div className="min-h-screen bg-[#05060b] text-[#eceffa] font-sans selection:bg-[#5b8cff] selection:text-white">
      {/* ───────── Top bar ───────── */}
      <header className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${scrolled ? 'bg-[#05060b]/80 backdrop-blur-xl border-b border-white/[0.07]' : 'bg-transparent border-b border-transparent'}`}>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#5b8cff] to-[#9b7bff] flex items-center justify-center text-white font-bold text-lg leading-none shadow-lg shadow-[#5b8cff]/30">∞</span>
            <span className="font-semibold tracking-tight text-[15px]">Infinity Study Hub</span>
          </a>

          <nav className="hidden md:flex items-center gap-1 text-sm text-slate-300" aria-label="Sections">
            {[['What it does', 'features'], ['Labs', 'labs'], ['For parents', 'parents'], ['Classes', 'curriculum'], ['FAQ', 'faq']].map(([label, id]) => (
              <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); }} className="px-3.5 py-2 rounded-full hover:bg-white/[0.07] hover:text-white transition">
                {label}
              </a>
            ))}
          </nav>

          <button id="btn-nav-get-started" onClick={handleGetStarted} className="px-4 sm:px-5 py-2 rounded-full bg-white text-[#05060b] text-sm font-semibold hover:bg-slate-200 active:scale-95 transition cursor-pointer whitespace-nowrap">
            Get started
          </button>
        </div>
      </header>

      {/* ───────── Hero ───────── */}
      <section id="top" className="relative min-h-[100svh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <AuroraCanvas />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#05060b] to-transparent pointer-events-none" />

        <div className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-8 pt-28 pb-24 text-center">
          <div className="lp-rise inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.07] border border-white/15 backdrop-blur text-[12.5px] text-slate-200" style={{ animationDelay: '0.05s' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Free for every student · Class 1–12 · CBSE / NCERT
          </div>

          <h1 className="lp-rise mt-7 text-[2.6rem] leading-[1.04] sm:text-6xl md:text-7xl font-semibold tracking-[-0.035em]" style={{ animationDelay: '0.15s' }}>
            Learn anything.
            <br />
            <span className="bg-gradient-to-r from-[#8fb0ff] via-[#b79cff] to-[#5eead4] bg-clip-text text-transparent">Understand everything.</span>
          </h1>

          <p className="lp-rise mt-6 text-base sm:text-lg text-slate-300/90 max-w-2xl mx-auto leading-relaxed" style={{ animationDelay: '0.28s' }}>
            An AI tutor, hands-on science labs and a live parent dashboard, together in one calm workspace.
          </p>

          {/* prompt box - looks and feels like an AI studio prompt */}
          <form
            onSubmit={(e) => { e.preventDefault(); handleGetStarted(); }}
            className="lp-rise mt-9 max-w-2xl mx-auto"
            style={{ animationDelay: '0.4s' }}
          >
            <div className="flex items-center gap-2 p-2 pl-5 rounded-full bg-[#0b0e18]/75 backdrop-blur-xl border border-white/15 shadow-[0_20px_80px_-20px_rgba(91,140,255,0.55)] focus-within:border-[#8fb0ff]/60 transition">
              <Sparkles size={18} className="text-[#8fb0ff] shrink-0" />
              <input
                aria-label="Ask a question"
                value={heroPrompt}
                onChange={(e) => setHeroPrompt(e.target.value)}
                placeholder={typed || 'Ask anything…'}
                className="flex-1 min-w-0 bg-transparent outline-none text-[15px] sm:text-base text-white placeholder-slate-400 py-2.5"
              />
              <button type="submit" id="btn-hero-get-started" className="shrink-0 h-11 pl-5 pr-4 rounded-full bg-white text-[#05060b] font-semibold text-sm flex items-center gap-1.5 hover:bg-slate-200 active:scale-95 transition cursor-pointer">
                <span className="hidden sm:inline">Start free</span>
                <ArrowRight size={16} />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {['Explain photosynthesis', 'Solve x² − 5x + 6 = 0', 'Simulate a pendulum', 'Quiz me on Class 10 Science'].map((c) => (
                <button key={c} type="button" onClick={() => { setHeroPrompt(c); handleGetStarted(); }} className="text-[12.5px] px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-300 hover:text-white transition cursor-pointer">
                  {c}
                </button>
              ))}
            </div>
          </form>

          <div className="lp-rise mt-6 flex flex-col items-center gap-2" style={{ animationDelay: '0.5s' }}>
            <button id="btn-hero-google" onClick={handleGoogleStart} disabled={googleBusy} className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white text-[#1f2437] text-sm font-semibold hover:bg-slate-100 active:scale-95 transition cursor-pointer disabled:opacity-60 shadow-lg shadow-[#5b8cff]/20">
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
              {googleBusy ? 'Opening Google…' : 'Continue with Google'}
            </button>
            {googleError && <p role="alert" className="max-w-md text-center text-xs text-amber-300">{googleError}</p>}
          </div>

          <div className="lp-rise mt-8 flex items-center justify-center gap-5 text-sm" style={{ animationDelay: '0.55s' }}>
            <button id="btn-hero-explore-guest" onClick={handleContinueAsGuest} className="text-slate-300 hover:text-white underline underline-offset-4 decoration-white/30 hover:decoration-white transition cursor-pointer">
              Try it as a guest
            </button>
            <span className="text-white/20">|</span>
            <button onClick={() => { setModalInitialSlide(1); setIsOpenMasterDeckModal(true); }} className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition cursor-pointer">
              <Play size={13} /> 2-minute tour
            </button>
          </div>
        </div>

        <a href="#features" onClick={(e) => { e.preventDefault(); document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }); }} className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-slate-400 hover:text-white transition" aria-label="Scroll down">
          <ChevronDown size={26} className="animate-bounce" />
        </a>
      </section>

      {/* ───────── Proof strip ───────── */}
      <section className="relative border-y border-white/[0.06] bg-[#080a12]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-7 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[['Class 1 – 12', 'full CBSE / NCERT coverage'], ['9 labs', 'physics, chemistry & more'], ['Live', 'parent progress reports'], ['₹0', 'no plans, no ads, no card']].map(([big, small]) => (
            <div key={big}>
              <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">{big}</div>
              <div className="text-xs sm:text-[13px] text-slate-400 mt-1">{small}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── Three things ───────── */}
      <section id="features" className="relative scroll-mt-16 py-24 sm:py-32">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <Reveal>
            <p className="text-sm font-medium text-[#8fb0ff]">What it does</p>
            <h2 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-[-0.03em] max-w-3xl leading-[1.08]">
              One place to ask, practise and stay on track.
            </h2>
          </Reveal>

          <div className="mt-14 grid md:grid-cols-3 gap-5">
            {[
              { n: '01', t: 'Ask your AI tutor', d: 'Type, speak or snap a photo of any doubt. Get step-by-step answers written for your class, with the maths properly formatted.', mock: <MockTutor /> },
              { n: '02', t: 'See it in the lab', d: 'Don’t just read about a pendulum, orbit or reaction. Change the numbers and watch the physics respond.', mock: <MockLab /> },
              { n: '03', t: 'Keep parents in the loop', d: 'A weekly report on real quiz accuracy and study time. No guesswork, no nagging.', mock: <MockParent /> },
            ].map((c, i) => (
              <Reveal key={c.n} delay={i * 110}>
                <article className="h-full rounded-3xl bg-[#0b0e18] border border-white/[0.08] p-6 flex flex-col hover:border-white/20 transition">
                  <div className="min-h-[188px] flex flex-col justify-center">{c.mock}</div>
                  <div className="mt-6 text-xs font-mono text-slate-500">{c.n}</div>
                  <h3 className="mt-1.5 text-xl font-semibold tracking-tight">{c.t}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-slate-400">{c.d}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Labs ───────── */}
      <section id="labs" className="relative scroll-mt-16 py-24 sm:py-28 bg-[#080a12] border-y border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <Reveal>
            <p className="text-sm font-medium text-[#5eead4]">Labs</p>
            <h2 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08]">Experiments you can’t break.</h2>
            <p className="mt-5 text-slate-400 text-[16px] leading-relaxed max-w-lg">
              Launch a rocket, bend light through a prism, build a circuit or mix chemicals safely. Every lab runs in your browser and explains what just happened.
            </p>
            <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-3 text-[14.5px] text-slate-300 max-w-md">
              {['Rocket & projectile', 'Gravity on planets', 'Electric circuits', 'Optics & lenses', 'Pendulum & springs', 'Orbits', 'Friction & ramps', 'Chemistry reactions'].map((x) => (
                <li key={x} className="flex items-center gap-2"><CheckCircle2 size={15} className="text-[#5eead4] shrink-0" />{x}</li>
              ))}
            </ul>
            <button onClick={handleGetStarted} className="mt-9 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#05060b] font-semibold text-sm hover:bg-slate-200 active:scale-95 transition cursor-pointer">
              Open the labs <ArrowRight size={16} />
            </button>
          </Reveal>
          <Reveal delay={120}>
            <div className="rounded-3xl bg-gradient-to-br from-[#121a3a] to-[#0b0e18] border border-white/10 p-4 sm:p-6 shadow-[0_40px_120px_-40px_rgba(91,140,255,0.5)]">
              <div className="flex items-center gap-1.5 mb-4">
                <span className="w-2.5 h-2.5 rounded-full bg-white/15" /><span className="w-2.5 h-2.5 rounded-full bg-white/15" /><span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                <span className="ml-3 text-xs text-slate-500">Pendulum lab</span>
              </div>
              <MockLab />
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                {[['Length', '1.0 m'], ['Gravity', '9.8 m/s²'], ['Period', '2.01 s']].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-white/[0.04] border border-white/[0.08] py-2.5">
                    <div className="text-[11px] text-slate-500">{k}</div>
                    <div className="text-sm font-semibold mt-0.5">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── Parents ───────── */}
      <section id="parents" className="relative scroll-mt-16 py-24 sm:py-32">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <Reveal className="order-2 lg:order-1">
            <div className="rounded-3xl bg-[#0b0e18] border border-white/[0.08] p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-500">Weekly report</div>
                  <div className="text-lg font-semibold">Aarav · Class 8</div>
                </div>
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-400/10 text-emerald-300 border border-emerald-400/20">Sent Sunday 6 pm</span>
              </div>
              <MockParent />
              <div className="grid grid-cols-2 gap-3 text-[13px]">
                <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-3.5"><div className="text-slate-500 text-[11px]">Needs revision</div><div className="mt-1 font-medium">Fractions · Light</div></div>
                <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-3.5"><div className="text-slate-500 text-[11px]">Study time</div><div className="mt-1 font-medium">4 h 20 min</div></div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120} className="order-1 lg:order-2">
            <p className="text-sm font-medium text-[#b79cff]">For parents</p>
            <h2 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08]">Know how they’re really doing.</h2>
            <p className="mt-5 text-slate-400 text-[16px] leading-relaxed max-w-lg">
              Reports are built from quiz accuracy, weak topics and actual study minutes, not points or streaks. Parents can lock study time, and a child only ever shares a live camera by tapping Allow.
            </p>
            <ul className="mt-7 space-y-3 text-[14.5px] text-slate-300">
              {['Weekly email report, plus WhatsApp if you set it up', 'Parent PIN and server-verified unlock', 'Nothing is recorded: live view is peer-to-peer'].map((x) => (
                <li key={x} className="flex items-start gap-2.5"><Shield size={16} className="text-[#b79cff] mt-0.5 shrink-0" />{x}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ───────── Classes ───────── */}
      <section id="curriculum" className="relative scroll-mt-16 py-24 sm:py-28 bg-[#080a12] border-y border-white/[0.06]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <Reveal>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] max-w-2xl">Built for your class, not for “everyone”.</h2>
          </Reveal>
          <Reveal delay={80}>
            <div role="tablist" className="mt-10 inline-flex flex-wrap gap-1.5 p-1.5 rounded-full bg-white/[0.05] border border-white/[0.08]">
              {CURRICULUM_TABS.map((tab, idx) => (
                <button key={tab.tier} role="tab" aria-selected={activeCurriculumTab === idx} onClick={() => setActiveCurriculumTab(idx)} className={`px-4 py-2 rounded-full text-sm font-medium transition cursor-pointer ${activeCurriculumTab === idx ? 'bg-white text-[#05060b]' : 'text-slate-300 hover:text-white'}`}>
                  {tab.tier}
                </button>
              ))}
            </div>
            <div className="mt-8 grid md:grid-cols-[1fr_1.2fr] gap-8 items-start">
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">{CURRICULUM_TABS[activeCurriculumTab].title}</h3>
                <p className="mt-3 text-slate-400 leading-relaxed">{CURRICULUM_TABS[activeCurriculumTab].desc}</p>
              </div>
              <ul className="grid sm:grid-cols-2 gap-2.5">
                {CURRICULUM_TABS[activeCurriculumTab].subjects.map((s) => (
                  <li key={s} className="rounded-xl bg-[#0b0e18] border border-white/[0.08] px-4 py-3 text-[14px] text-slate-200">{s}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section id="faq" className="relative scroll-mt-16 py-24 sm:py-28">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <Reveal><h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em]">Questions</h2></Reveal>
          <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {FAQS.map((f, i) => {
              const open = openFaqIndex === i;
              return (
                <div key={f.q}>
                  <button onClick={() => setOpenFaqIndex(open ? null : i)} aria-expanded={open} className="w-full flex items-center justify-between gap-6 py-5 text-left cursor-pointer group">
                    <span className="font-medium text-[15.5px] group-hover:text-white text-slate-100">{f.q}</span>
                    <ChevronDown size={18} className={`shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && <p className="pb-5 -mt-1 text-[14.5px] leading-relaxed text-slate-400 animate-in fade-in duration-200">{f.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────── Final CTA ───────── */}
      <section className="relative overflow-hidden border-t border-white/[0.06]">
        <div className="absolute inset-0 opacity-70"><AuroraCanvas /></div>
        <div className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8 py-28 text-center">
          <h2 className="text-4xl sm:text-6xl font-semibold tracking-[-0.035em] leading-[1.05]">Start learning in a minute.</h2>
          <p className="mt-5 text-slate-300">No card. No plan to choose. Pick your class and go.</p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <button id="btn-bottom-get-started" onClick={handleGetStarted} className="px-8 py-3.5 rounded-full bg-white text-[#05060b] font-semibold hover:bg-slate-200 active:scale-95 transition cursor-pointer inline-flex items-center gap-2">
              Get started free <ArrowRight size={17} />
            </button>
            <button onClick={handleContinueAsGuest} className="px-8 py-3.5 rounded-full bg-white/[0.08] border border-white/15 text-white font-medium hover:bg-white/[0.14] transition cursor-pointer">
              Try as a guest
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.06] bg-[#05060b]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} Infinity Study Hub · Free AI learning for Class 1–12</span>
          <span>Built for CBSE / NCERT students</span>
        </div>
      </footer>

      {/* 8. Student Registration Onboarding Modal */}
      {isOpenOnboardingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#0a1129] border border-purple-600/80 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden text-white relative animate-in zoom-in-95">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-purple-950 via-[#101a3c] to-indigo-950 p-6 border-b border-purple-800/60 relative">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#5b8cff] to-[#9b7bff] flex items-center justify-center text-white font-bold shadow-md">
                    ∞
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white">Student Registration</h2>
                    <span className="text-xs text-purple-300">Fill details or continue as guest to enter dashboard</span>
                  </div>
                </div>

                <button
                  onClick={() => setIsOpenOnboardingModal(false)}
                  className="text-purple-400 hover:text-white text-xs px-2.5 py-1 rounded-lg bg-purple-900/50 hover:bg-purple-900 transition cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>
            </div>

            {/* Modal Body / Registration Form */}
            <form onSubmit={handleSubmitOnboarding} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Reminder Banner */}
              <div className="p-3.5 bg-gradient-to-r from-purple-950/90 to-indigo-950/90 rounded-2xl border border-purple-600/50 text-xs text-purple-200 space-y-1.5 shadow-md">
                <div className="flex items-center gap-1.5 font-bold text-amber-300">
                  <Shield size={15} className="text-amber-400 shrink-0" />
                  <span>Student & Parental Sync System</span>
                </div>
                <p className="text-[11px] leading-relaxed text-purple-300">
                  Fill in your details below. You can complete registration and explore immediately.
                </p>
                <div className="flex items-start gap-1.5 p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px]">
                  <AlertCircle size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Verification Notice:</strong> Account creation is permitted without verifying now, but academic study reports will only dispatch to emails verified with an OTP.
                  </span>
                </div>
              </div>

              {/* Duplicate Email Warning */}
              {hasDuplicateEmails && (
                <div className="p-2.5 bg-rose-950/80 border border-rose-500/60 rounded-xl text-xs text-rose-200 font-bold flex items-center gap-2">
                  <span>⚠️ Student, Mother, and Father email addresses must all be unique.</span>
                </div>
              )}

              {/* Field 1: Student's Full Name (Required) */}
              <div>
                <label className="block text-xs font-bold text-purple-200 mb-1 flex items-center gap-1.5">
                  <User size={14} className="text-amber-400" />
                  Student&apos;s Full Name <span className="text-rose-400">*</span>
                </label>
                <input
                  id="input-onboarding-student-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  required
                  className="w-full px-4 py-2.5 bg-[#040816] border border-purple-700/60 rounded-xl text-sm text-white placeholder-purple-400/50 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  autoFocus
                />
              </div>

              {/* Field 2: School Name (Required) */}
              <div>
                <label className="block text-xs font-bold text-purple-200 mb-1 flex items-center gap-1.5">
                  <Building size={14} className="text-emerald-400" />
                  School Name <span className="text-purple-400 font-medium">(optional)</span>
                </label>
                <input
                  id="input-onboarding-school-name"
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="e.g. Delhi Public School / Kendriya Vidyalaya / St. Xavier's"
                  required
                  className="w-full px-4 py-2.5 bg-[#040816] border border-purple-700/60 rounded-xl text-sm text-white placeholder-purple-400/50 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              {/* Field 3: Student's Class Selection (Required, Class 1 through 12) */}
              <div>
                <label className="block text-xs font-bold text-purple-200 mb-1 flex items-center gap-1.5">
                  <GraduationCap size={14} className="text-cyan-400" />
                  Select Student Class <span className="text-rose-400">*</span>
                </label>
                <select
                  id="select-onboarding-class"
                  value={studentClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 bg-[#040816] border border-purple-700/60 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400 font-medium cursor-pointer"
                >
                  {AVAILABLE_CLASSES.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls} (CBSE / NCERT Curriculum)
                    </option>
                  ))}
                </select>
              </div>

              {/* Field 4: Regional Location (Country -> State -> District) */}
              <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-800/40 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <label className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                    <Building size={14} className="text-amber-400" />
                    Location (for local news & school alerts)
                  </label>
                  <span className="text-[10px] text-amber-300 font-semibold">Live advisory</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {/* Country Selector */}
                  <div>
                    <label className="block text-[10px] text-purple-300 font-medium mb-1">Country</label>
                    <select
                      id="select-onboarding-country"
                      value={country}
                      onChange={(e) => handleCountryChange(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-[#040816] border border-purple-700/60 rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                    >
                      {COUNTRIES_DATA.map((c) => (
                        <option key={c.code} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* State Selector */}
                  <div>
                    <label className="block text-[10px] text-purple-300 font-medium mb-1">State / Province</label>
                    <select
                      id="select-onboarding-state"
                      value={stateName}
                      onChange={(e) => handleStateChange(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-[#040816] border border-purple-700/60 rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                    >
                      {availableStates.map((s) => (
                        <option key={s.name} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* District Selector */}
                  <div>
                    <label className="block text-[10px] text-purple-300 font-medium mb-1">District / City</label>
                    <select
                      id="select-onboarding-district"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-[#040816] border border-purple-700/60 rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                    >
                      {availableDistricts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* EMAIL SECTION: Student (1st), Mother (2nd), Father (3rd) */}
              <div className="pt-2 border-t border-purple-800/40 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-purple-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Mail size={13} className="text-pink-400" />
                    Communication & Report Emails
                  </span>
                  <span className="text-[10px] text-purple-400">Order: Student → Mother → Father</span>
                </div>
                <div className="text-[11px] text-purple-300/80 bg-purple-900/30 p-2 rounded-lg border border-purple-800/30">
                  ℹ️ <strong>Note:</strong> Email verification via OTP is optional during initial registration. Verification is only mandatory for receiving downloadable PDF study reports.
                </div>

                {/* 1st: Student's Email Address (Required) */}
                <div className="space-y-1.5 p-3 rounded-xl bg-purple-950/40 border border-purple-800/40">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                      <Mail size={13} className="text-purple-400" />
                      1. Student&apos;s Email Address <span className="text-rose-400">*</span>
                    </label>
                    {emailVerifiedStatus.student ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        <CheckCircle size={10} /> Verified
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendRegOtp('student', studentEmail)}
                        disabled={!studentEmail.includes('@')}
                        className="text-[10px] font-bold text-amber-300 hover:text-amber-200 underline disabled:opacity-40 disabled:no-underline cursor-pointer"
                      >
                        Verify with OTP
                      </button>
                    )}
                  </div>
                  <input
                    id="input-onboarding-student-email"
                    type="email"
                    value={studentEmail}
                    onChange={(e) => {
                      setStudentEmail(e.target.value);
                      setEmailVerifiedStatus((prev) => ({ ...prev, student: false }));
                    }}
                    placeholder="e.g. rahul.student@gmail.com"
                    required
                    className="w-full px-3.5 py-2 bg-[#040816] border border-purple-700/60 rounded-lg text-sm text-white placeholder-purple-400/50 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  {verifyingEmail === 'student' && (
                    <div className="flex items-center gap-2 pt-1 animate-in fade-in">
                      <input
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        value={otpInputs.student}
                        onChange={(e) => setOtpInputs((prev) => ({ ...prev, student: e.target.value }))}
                        className="flex-1 px-3 py-1.5 bg-black/60 border border-amber-500/60 rounded text-xs text-white placeholder-purple-400/50"
                        maxLength={6}
                      />
                      <button
                        type="button"
                        onClick={() => handleConfirmRegOtp('student', studentEmail)}
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded transition"
                      >
                        Confirm
                      </button>
                    </div>
                  )}
                </div>

                {/* 2nd: Mother's Email Address (Required) */}
                <div className="space-y-1.5 p-3 rounded-xl bg-purple-950/40 border border-purple-800/40">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                      <Mail size={13} className="text-pink-400" />
                      2. Mother&apos;s Email Address <span className="text-rose-400">*</span>
                    </label>
                    {emailVerifiedStatus.mother ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        <CheckCircle size={10} /> Verified
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendRegOtp('mother', motherEmail)}
                        disabled={!motherEmail.includes('@')}
                        className="text-[10px] font-bold text-pink-300 hover:text-pink-200 underline disabled:opacity-40 disabled:no-underline cursor-pointer"
                      >
                        Verify with OTP
                      </button>
                    )}
                  </div>
                  <input
                    id="input-onboarding-mother-email"
                    type="email"
                    value={motherEmail}
                    onChange={(e) => {
                      setMotherEmail(e.target.value);
                      setEmailVerifiedStatus((prev) => ({ ...prev, mother: false }));
                    }}
                    placeholder="e.g. mother@gmail.com"
                    required
                    className="w-full px-3.5 py-2 bg-[#040816] border border-purple-700/60 rounded-lg text-sm text-white placeholder-purple-400/50 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  {verifyingEmail === 'mother' && (
                    <div className="flex items-center gap-2 pt-1 animate-in fade-in">
                      <input
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        value={otpInputs.mother}
                        onChange={(e) => setOtpInputs((prev) => ({ ...prev, mother: e.target.value }))}
                        className="flex-1 px-3 py-1.5 bg-black/60 border border-pink-500/60 rounded text-xs text-white placeholder-purple-400/50"
                        maxLength={6}
                      />
                      <button
                        type="button"
                        onClick={() => handleConfirmRegOtp('mother', motherEmail)}
                        className="px-3 py-1.5 bg-pink-500 hover:bg-pink-400 text-white font-bold text-xs rounded transition"
                      >
                        Confirm
                      </button>
                    </div>
                  )}
                </div>

                {/* 3rd: Father's Email Address (Optional) */}
                <div className="space-y-1.5 p-3 rounded-xl bg-purple-950/40 border border-purple-800/40">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                      <Mail size={13} className="text-blue-400" />
                      3. Father&apos;s Email Address <span className="text-[10px] text-purple-400 font-normal">(Optional)</span>
                    </label>
                    {fatherEmail && (
                      emailVerifiedStatus.father ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          <CheckCircle size={10} /> Verified
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSendRegOtp('father', fatherEmail)}
                          disabled={!fatherEmail.includes('@')}
                          className="text-[10px] font-bold text-cyan-300 hover:text-cyan-200 underline disabled:opacity-40 disabled:no-underline cursor-pointer"
                        >
                          Verify with OTP
                        </button>
                      )
                    )}
                  </div>
                  <input
                    id="input-onboarding-father-email"
                    type="email"
                    value={fatherEmail}
                    onChange={(e) => {
                      setFatherEmail(e.target.value);
                      setEmailVerifiedStatus((prev) => ({ ...prev, father: false }));
                    }}
                    placeholder="e.g. father@gmail.com (Optional)"
                    className="w-full px-3.5 py-2 bg-[#040816] border border-purple-700/60 rounded-lg text-sm text-white placeholder-purple-400/50 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  {verifyingEmail === 'father' && (
                    <div className="flex items-center gap-2 pt-1 animate-in fade-in">
                      <input
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        value={otpInputs.father}
                        onChange={(e) => setOtpInputs((prev) => ({ ...prev, father: e.target.value }))}
                        className="flex-1 px-3 py-1.5 bg-black/60 border border-blue-500/60 rounded text-xs text-white placeholder-purple-400/50"
                        maxLength={6}
                      />
                      <button
                        type="button"
                        onClick={() => handleConfirmRegOtp('father', fatherEmail)}
                        className="px-3 py-1.5 bg-blue-500 hover:bg-blue-400 text-white font-bold text-xs rounded transition"
                      >
                        Confirm
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button: "Let's Begin" - Disabled until required fields are valid */}
              <div className="pt-2 space-y-3">
                <button
                  id="btn-onboarding-submit-lets-begin"
                  type="submit"
                  disabled={!isFormValid}
                  className={`w-full py-3.5 rounded-xl text-white font-bold text-sm shadow-xl transition flex items-center justify-center space-x-2 ${
                    isFormValid
                      ? 'bg-gradient-to-r from-[#5b8cff] to-[#9b7bff] hover:brightness-110 cursor-pointer active:scale-95 shadow-[#5b8cff]/30'
                      : 'bg-slate-700 text-slate-400 opacity-50 cursor-not-allowed border border-slate-600'
                  }`}
                >
                  <span>Let&apos;s begin</span>
                </button>

                <button type="button" onClick={handleGoogleStart} disabled={googleBusy} className="w-full py-2.5 rounded-xl bg-white text-[#1f2437] font-bold text-xs hover:bg-slate-100 transition cursor-pointer disabled:opacity-60">
                  {googleBusy ? 'Opening Google…' : 'Continue with Google'}
                </button>
                {googleError && <p role="alert" className="text-xs text-amber-300 text-center">{googleError}</p>}

                {/* OR Divider & Continue as Guest Link */}
                <div className="flex items-center space-x-3 my-2">
                  <div className="h-px bg-purple-800/60 flex-1" />
                  <span className="text-[11px] font-bold text-purple-400 uppercase tracking-wider">or</span>
                  <div className="h-px bg-purple-800/60 flex-1" />
                </div>

                <button
                  id="btn-onboarding-continue-as-guest"
                  type="button"
                  onClick={handleContinueAsGuest}
                  className="w-full py-2.5 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-600/50 text-cyan-300 hover:text-cyan-200 font-bold text-xs transition cursor-pointer flex items-center justify-center space-x-2"
                >
                  <span>Continue as guest (skip registration)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full 50-Slide Interactive Master Deck Presentation Modal */}
      <MasterDeckPresentationModal
        isOpen={isOpenMasterDeckModal}
        onClose={() => setIsOpenMasterDeckModal(false)}
        initialSlideId={modalInitialSlide}
        onGetStarted={handleGetStarted}
      />
    </div>
  );
};
