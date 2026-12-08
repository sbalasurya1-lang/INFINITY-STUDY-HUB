import React from 'react';
import { X } from 'lucide-react';
import { FounderView } from './FounderView';
import { useScrollLock } from '../hooks/useScrollLock';
import { TabType } from '../types';

interface FounderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTab?: (tab: TabType) => void;
}

export const FounderModal: React.FC<FounderModalProps> = ({ isOpen, onClose, onNavigateToTab }) => {
  useScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-3 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-slate-900 border border-purple-500/40 rounded-3xl shadow-2xl text-white p-4 sm:p-8 custom-scrollbar">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink-600/15 rounded-full blur-3xl pointer-events-none" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 min-w-[44px] min-h-[44px] flex items-center justify-center text-purple-300 hover:text-white hover:bg-purple-900/60 rounded-full transition z-20 cursor-pointer border border-purple-500/30"
          title="Close Modal"
          aria-label="Close Founder Modal"
        >
          <X size={20} />
        </button>

        <div className="pt-2">
          <FounderView
            onNavigateToTab={(tab) => {
              if (onNavigateToTab) onNavigateToTab(tab);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
};
