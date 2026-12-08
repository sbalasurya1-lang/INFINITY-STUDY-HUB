import React, { useEffect, useRef, useState } from 'react';
import { Search, ChevronDown, LogOut, Trophy, GraduationCap, Target, Smartphone, ShieldCheck, Compass, Home, UserRound, Info, Command } from 'lucide-react';
import { UserProfile, TabType } from '../types';
import { useGamification } from '../context/GamificationContext';
import type { GroupId } from '../data/toolCatalog';

export interface HeaderProps {
  user: UserProfile;
  onOpenAuth: () => void;
  onLogout?: () => void;
  onResetDemo?: () => void;
  onOpenExitModal?: () => void;
  onOpenParentPortal?: () => void;
  onOpenParentConnect?: () => void;
  onOpenFounder: () => void;
  onOpenWhyModal: () => void;
  onOpenClassHub?: () => void;
  onOpenLanding?: () => void;
  onOpenSimulator?: () => void;
  onOpenChemistryLab?: () => void;
  onOpenOmniLab?: () => void;
  onOpenDashboard?: () => void;
  onStartTour?: () => void;
  onOpenAllTools?: () => void;
  /** Opens the tool launcher, optionally on one group. Preferred over onOpenAllTools. */
  onOpenLauncher?: (group?: GroupId | 'all') => void;
  onOpenDailyGoals?: () => void;
  activeTab?: TabType;
  setActiveTab?: (tab: TabType) => void;
  notesCount?: number;
  onSelectSavedPlans?: () => void;
}

const NAV: { id: string; label: string; tab?: TabType; group?: GroupId }[] = [
  { id: 'home', label: 'Home', tab: 'home' },
  { id: 'chat', label: 'AI Tutor', tab: 'chat' },
  { id: 'homework', label: 'Homework', tab: 'homework_helper' },
  { id: 'labs', label: 'Labs', group: 'labs' },
  { id: 'notes', label: 'Notes', tab: 'notes' },
];

export const Header: React.FC<HeaderProps> = ({
  user, onOpenAuth, onLogout, onOpenExitModal, onOpenParentPortal, onOpenParentConnect, onOpenWhyModal, onOpenFounder,
  onOpenClassHub, onOpenLanding, onOpenDashboard, onStartTour, onOpenAllTools, onOpenLauncher, onOpenDailyGoals,
  activeTab, setActiveTab, notesCount = 0,
}) => {
  const { level, xp } = useGamification();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const email = (user.studentEmail || user.email || '').trim();
  const name = user.name || (email ? email.split('@')[0] : 'Student');
  const isGuest = !user.isSignedIn || email.endsWith('@infinity.edu');
  const openLauncher = (g?: GroupId | 'all') => (onOpenLauncher ? onOpenLauncher(g) : onOpenAllTools?.());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openLauncher('all');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onOpenLauncher, onOpenAllTools]);

  useEffect(() => {
    if (!menuOpen) return;
    const away = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setMenuOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', away);
    window.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', away);
      window.removeEventListener('keydown', esc);
    };
  }, [menuOpen]);

  const item = (icon: React.ReactNode, label: string, fn?: () => void, danger = false) =>
    fn ? (
      <button
        key={label}
        role="menuitem"
        onClick={() => { setMenuOpen(false); fn(); }}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] text-left transition cursor-pointer ${danger ? 'text-rose-300 hover:bg-rose-500/10' : 'text-slate-200 hover:bg-white/[0.07]'}`}
      >
        <span className="text-slate-400 [&_svg]:w-4 [&_svg]:h-4">{icon}</span>
        {label}
      </button>
    ) : null;

  return (
    <header className="sticky top-0 z-40 bg-[#05060b]/80 backdrop-blur-xl border-b border-white/[0.07]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-3">
        {/* logo */}
        <button onClick={() => setActiveTab?.('home')} className="flex items-center gap-2.5 shrink-0 cursor-pointer" title="Infinity Study Hub - Home">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#5b8cff] to-[#9b7bff] flex items-center justify-center text-white font-bold text-lg leading-none shadow-lg shadow-[#5b8cff]/25">∞</span>
          <span className="hidden sm:block font-semibold tracking-tight text-[15px] text-white">Infinity Study Hub</span>
        </button>

        {/* primary nav */}
        <nav className="hidden md:flex items-center gap-0.5 ml-4" aria-label="Primary">
          {NAV.map((n) => {
            const active = n.tab ? activeTab === n.tab : activeTab === 'my_chem_lab';
            return (
              <button
                key={n.id}
                onClick={() => (n.tab ? setActiveTab?.(n.tab) : openLauncher(n.group))}
                className={`relative px-3.5 py-2 rounded-full text-[13.5px] font-medium transition cursor-pointer ${active ? 'text-white bg-white/[0.09]' : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'}`}
              >
                {n.label}
                {n.id === 'notes' && notesCount > 0 && <span className="ml-1.5 text-[10.5px] text-slate-500">{notesCount}</span>}
              </button>
            );
          })}
          <button onClick={() => openLauncher('all')} className="ml-1 px-3.5 py-2 rounded-full text-[13.5px] font-medium text-slate-400 hover:text-white hover:bg-white/[0.05] transition inline-flex items-center gap-1 cursor-pointer">
            More <ChevronDown size={14} />
          </button>
        </nav>

        <div className="flex-1" />

        {/* search / launcher */}
        <button
          onClick={() => openLauncher('all')}
          className="flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-slate-400 hover:text-slate-200 transition cursor-pointer"
          aria-label="Search all tools"
          title="Search all tools (Ctrl/Cmd + K)"
        >
          <Search size={15} />
          <span className="hidden lg:inline text-[13px]">Search tools</span>
          <kbd className="hidden lg:inline-flex items-center gap-0.5 text-[10.5px] text-slate-500 border border-white/10 rounded-md px-1.5 py-0.5"><Command size={10} />K</kbd>
        </button>

        <span className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-white/[0.05] border border-white/10 text-[13px] text-slate-300" title={`${xp} XP`}>
          <Trophy size={14} className="text-amber-400" /> Lvl {level}
        </span>

        {/* profile */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => (isGuest && !user.name ? onOpenAuth() : setMenuOpen((o) => !o))}
            className="flex items-center gap-2 h-10 pl-1 pr-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 transition cursor-pointer"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            {user.picture ? (
              <img src={user.picture} alt="" className="w-8 h-8 rounded-full object-cover bg-slate-700" referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
            ) : (
              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5b8cff] to-[#9b7bff] flex items-center justify-center text-[13px] font-semibold text-white">{name.charAt(0).toUpperCase()}</span>
            )}
            <ChevronDown size={14} className="text-slate-400 hidden sm:block" />
          </button>

          {menuOpen && (
            <div role="menu" className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#0d1120] border border-white/12 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] p-2 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-3 border-b border-white/[0.07] mb-1">
                <div className="text-[14px] font-semibold text-white truncate">{name}</div>
                <div className="text-[12px] text-slate-500 truncate">{user.studentClass || user.grade || 'Class 10'}{email && !email.endsWith('@infinity.edu') ? ` · ${email}` : ' · Guest'}</div>
              </div>
              {item(<Trophy />, 'My progress', onOpenDashboard)}
              {item(<GraduationCap />, 'Change class', onOpenClassHub)}
              {item(<Target />, 'Daily goals', onOpenDailyGoals)}
              <div className="my-1 h-px bg-white/[0.07]" />
              {item(<Smartphone />, 'Link a parent’s phone', onOpenParentConnect)}
              {item(<ShieldCheck />, 'Parent portal', onOpenParentPortal)}
              <div className="my-1 h-px bg-white/[0.07]" />
              {item(<Compass />, 'Take the tour', onStartTour)}
              {item(<Info />, 'Why Infinity Study Hub', onOpenWhyModal)}
              {item(<UserRound />, 'Founder & vision', onOpenFounder)}
              {item(<Home />, 'Back to welcome page', onOpenLanding)}
              <div className="my-1 h-px bg-white/[0.07]" />
              {item(<LogOut />, 'Sign out', onOpenExitModal || onLogout, true)}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
