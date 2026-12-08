import React from 'react';
import { Home, MessageSquare, FlaskConical, FolderClosed, LayoutGrid } from 'lucide-react';
import { TabType } from '../types';

export interface MobileBottomNavProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  notesCount?: number;
  onOpenAllTools: () => void;
  onOpenLabsMenu?: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ activeTab, setActiveTab, notesCount = 0, onOpenAllTools, onOpenLabsMenu }) => {
  const items: { id: string; label: string; icon: React.ReactNode; active: boolean; onClick: () => void; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: <Home size={20} />, active: activeTab === 'home', onClick: () => setActiveTab('home') },
    { id: 'chat', label: 'Tutor', icon: <MessageSquare size={20} />, active: activeTab === 'chat', onClick: () => setActiveTab('chat') },
    { id: 'labs', label: 'Labs', icon: <FlaskConical size={20} />, active: activeTab === 'my_chem_lab', onClick: () => (onOpenLabsMenu ? onOpenLabsMenu() : setActiveTab('my_chem_lab')) },
    { id: 'notes', label: 'Notes', icon: <FolderClosed size={20} />, active: activeTab === 'notes', onClick: () => setActiveTab('notes'), badge: notesCount },
    { id: 'more', label: 'More', icon: <LayoutGrid size={20} />, active: false, onClick: onOpenAllTools },
  ];
  return (
    <nav aria-label="Quick navigation" className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#05060b]/90 backdrop-blur-xl border-t border-white/[0.08] pb-safe">
      <div className="max-w-md mx-auto px-2 py-1.5 flex items-stretch justify-around">
        {items.map((it) => (
          <button
            key={it.id}
            onClick={it.onClick}
            aria-current={it.active ? 'page' : undefined}
            className={`relative flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-xl transition cursor-pointer ${it.active ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <span className={`w-12 h-7 rounded-full flex items-center justify-center transition ${it.active ? 'bg-[#5b8cff]/25 text-[#9db8ff]' : ''}`}>{it.icon}</span>
            <span className="text-[10.5px] font-medium leading-none">{it.label}</span>
            {!!it.badge && <span className="absolute top-0.5 right-[calc(50%-24px)] min-w-[16px] h-4 px-1 rounded-full bg-[#5b8cff] text-white text-[9.5px] font-semibold flex items-center justify-center">{it.badge}</span>}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
