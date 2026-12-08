import React, { useState } from 'react';
import {
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import {
  UniversalMasterGuideModal,
  MASTER_GUIDE_DICTIONARY,
  MasterGuideSection,
} from './UniversalMasterGuideModal';

export interface GuideStep {
  stepNumber?: number | string;
  title?: string;
  text: string;
}

export interface SmartFeatureGuideProps {
  sectionId?: string;
  title?: string;
  description?: string;
  steps?: (GuideStep | string)[];
  proTips?: string[];
  xpDetails?: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  buttonLabel?: string;
  compact?: boolean;
  className?: string;
}

export const SmartFeatureGuide: React.FC<SmartFeatureGuideProps> = ({
  sectionId,
  title,
  description,
  steps,
  proTips,
  xpDetails,
  icon: IconComponent,
  buttonLabel = 'Master Guide',
  compact = false,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  // Auto-detect sectionId if not provided directly
  const resolvedSectionId = React.useMemo(() => {
    if (sectionId && MASTER_GUIDE_DICTIONARY[sectionId]) return sectionId;
    if (title) {
      const lower = title.toLowerCase();
      if (lower.includes('goal')) return 'goals_guide';
      if (lower.includes('chat') || lower.includes('ai tutor')) return 'chat_guide';
      if (lower.includes('vault') || lower.includes('formula') || lower.includes('pyq')) return 'vault_guide';
      if (lower.includes('simulat') || lower.includes('rocket') || lower.includes('physics')) return 'simulator_lab';
      if (lower.includes('chem') || lower.includes('beaker')) return 'mychemlab';
      if (lower.includes('omni') || lower.includes('3d') || lower.includes('geometry')) return 'omnilab';
      if (lower.includes('quiz') || lower.includes('drill')) return 'quiz_guide';
      if (lower.includes('flashcard')) return 'flashcards_guide';
      if (lower.includes('audio') || lower.includes('narration')) return 'audio_guide';
      if (lower.includes('podcast')) return 'podcast_guide';
      if (lower.includes('infographic') || lower.includes('cartoon')) return 'infographics_guide';
      if (lower.includes('summar') || lower.includes('compendium')) return 'summary_guide';
    }
    return 'chat_guide';
  }, [sectionId, title]);

  // Construct custom data if title/steps/description are passed explicitly
  const customData: Partial<MasterGuideSection> | undefined = React.useMemo(() => {
    if (!title && !description && !steps && !proTips) return undefined;
    return {
      ...(title ? { title } : {}),
      ...(description ? { whatIsThis: description } : {}),
      ...(IconComponent ? { icon: IconComponent } : {}),
      ...(steps
        ? {
            stepByStep: steps.map((s, idx) => ({
              stepNumber: typeof s === 'object' && s.stepNumber ? Number(s.stepNumber) || idx + 1 : idx + 1,
              title: typeof s === 'object' && s.title ? s.title : `Step ${idx + 1}`,
              text: typeof s === 'object' ? s.text : s,
            })),
          }
        : {}),
      ...(proTips ? { proTips } : {}),
      ...(xpDetails
        ? {
            gamification: {
              rule: 'Active Milestone Completion',
              xpAmount: xpDetails.includes('+2') ? 2 : 0,
              details: xpDetails,
            },
          }
        : {}),
    };
  }, [title, description, IconComponent, steps, proTips, xpDetails]);

  return (
    <>
      {/* Sleek Floating Trigger Button with Ping Effect */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`text-xs font-bold backdrop-blur-md bg-white/5 border border-white/15 rounded-full px-3 py-1.5 flex items-center gap-1.5 sm:gap-2 text-purple-200 hover:text-white hover:bg-white/10 hover:border-cyan-400/60 transition-all cursor-pointer shadow-[0_0_15px_rgba(103, 132, 229,0.25)] shrink-0 active:scale-95 group ${className}`}
        title={`Open Master Guide: ${title || 'Comprehensive System Guide'}`}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500" />
        </span>
        <HelpCircle size={13} className="text-cyan-300 group-hover:rotate-12 transition-transform" />
        <span className={compact ? 'hidden md:inline' : 'inline'}>{buttonLabel}</span>
      </button>

      {/* Universal Master Guide Modal */}
      <UniversalMasterGuideModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        sectionId={resolvedSectionId}
        customData={customData}
      />
    </>
  );
};
