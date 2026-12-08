import React from 'react';
import { X, Target } from 'lucide-react';
import { DailyGoal } from './DailyGoal';
import { UserProfile } from '../types';
import { useScrollLock } from '../hooks/useScrollLock';

interface DailyGoalsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateUser?: (updated: Partial<UserProfile>) => void;
  selectedGrade?: string;
  selectedSubject?: string;
}

export const DailyGoalsModal: React.FC<DailyGoalsModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpdateUser,
  selectedGrade = 'Class 10',
  selectedSubject = 'General',
}) => {
  useScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#03040a]/80 backdrop-blur-xl animate-in fade-in duration-200" onClick={onClose} role="dialog" aria-modal="true" aria-label="Daily goals">
      <div className="relative w-full max-w-2xl max-h-[94vh] flex flex-col rounded-[2rem] border border-white/10 bg-[#080b17] text-white shadow-[0_40px_120px_-20px_rgba(91,140,255,.35)] overflow-hidden animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 shrink-0 border-b border-white/[0.07]">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2dd4bf] to-[#5b8cff] flex items-center justify-center"><Target size={19} /></span>
            <div><h2 className="font-semibold tracking-tight leading-tight">Daily Goals</h2><p className="text-[12px] text-slate-500">Small targets, built into a habit</p></div>
          </div>
          <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center cursor-pointer"><X size={17} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <DailyGoal user={user} onUpdateUser={onUpdateUser} selectedGrade={selectedGrade} selectedSubject={selectedSubject} />
        </div>
      </div>
    </div>
  );
};
