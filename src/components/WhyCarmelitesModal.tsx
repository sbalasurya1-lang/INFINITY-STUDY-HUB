import React from 'react';
import { X } from 'lucide-react';
import { WhyThisAppView } from './WhyThisAppView';
import { TabType } from '../types';
import { useScrollLock } from '../hooks/useScrollLock';

interface WhyCarmelitesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTab?: (tab: TabType) => void;
}

export const WhyCarmelitesModal: React.FC<WhyCarmelitesModalProps> = ({
  isOpen,
  onClose,
  onNavigateToTab
}) => {
  useScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-3 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-slate-900 border border-purple-500/40 rounded-3xl p-4 sm:p-8 text-white shadow-2xl custom-scrollbar">
        {/* Glow Background Effects */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2.5 text-purple-300 hover:text-white hover:bg-purple-900/60 rounded-full transition z-20 cursor-pointer border border-purple-500/30"
          title="Close"
        >
          <X size={20} />
        </button>

        <div className="pt-2">
          <WhyThisAppView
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
