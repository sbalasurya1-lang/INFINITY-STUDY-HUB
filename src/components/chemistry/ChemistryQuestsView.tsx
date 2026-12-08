import React, { useState } from 'react';
import {
  Trophy,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  FlaskConical,
  Flame,
  Gauge,
  HelpCircle
} from 'lucide-react';
import { ChemistryQuest, QuestTier, ReactantItem } from './types';
import { CHEMISTRY_QUESTS } from './data/questsData';
import { ALL_118_ELEMENTS } from './data/elementsData';
import { COMPOUNDS_DATABASE } from './data/compoundsData';

interface ChemistryQuestsViewProps {
  completedQuestIds: string[];
  onLoadQuestIntoLab: (quest: ChemistryQuest, reactants: ReactantItem[]) => void;
}

export const ChemistryQuestsView: React.FC<ChemistryQuestsViewProps> = ({
  completedQuestIds,
  onLoadQuestIntoLab,
}) => {
  const [selectedTier, setSelectedTier] = useState<QuestTier | 'All'>('All');

  const tiers: (QuestTier | 'All')[] = [
    'All',
    'Novice Alchemist',
    'Acid-Base Master',
    'Precipitation & Salt Analysis',
    'Thermal Decomposition',
  ];

  const filteredQuests = CHEMISTRY_QUESTS.filter((q) => {
    return selectedTier === 'All' || q.tier === selectedTier;
  });

  const completedCount = CHEMISTRY_QUESTS.filter((q) => completedQuestIds.includes(q.id)).length;
  const totalCount = CHEMISTRY_QUESTS.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  // Helper to load reagents for a quest
  const handleLoadQuest = (quest: ChemistryQuest) => {
    const loadedReactants: ReactantItem[] = [];

    quest.requiredReactantSymbols.forEach((sym) => {
      // Check compound first
      const cp = COMPOUNDS_DATABASE.find((c) => c.id === sym);
      if (cp) {
        loadedReactants.push({
          id: `cp_${cp.id}_${Date.now()}_${Math.random()}`,
          type: 'compound',
          data: cp,
          quantity: 1,
        });
        return;
      }

      // Check element
      const el = ALL_118_ELEMENTS.find((e) => e.symbol === sym);
      if (el) {
        loadedReactants.push({
          id: `el_${el.symbol}_${Date.now()}_${Math.random()}`,
          type: 'element',
          data: el,
          quantity: 1,
        });
      }
    });

    onLoadQuestIntoLab(quest, loadedReactants);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-4 sm:p-5 space-y-5">
      {/* Top Banner / Progress overview */}
      <div className="bg-gradient-to-r from-purple-950/80 via-slate-900/90 to-cyan-950/80 border border-purple-500/30 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center space-x-3.5">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 shadow-lg shadow-amber-500/20">
            <Trophy size={24} />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-white tracking-wide">
              Virtual AI Chemistry Quests
            </h2>
            <p className="text-xs text-slate-300">
              Master the NCERT curriculum through hands-on laboratory synthesis and earn real XP badges!
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full md:w-64 bg-slate-950/80 border border-slate-800 p-3 rounded-xl space-y-1.5 shrink-0">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-bold">Quest Mastery</span>
            <span className="font-mono font-black text-cyan-300">
              {completedCount}/{totalCount} Completed ({progressPercent}%)
            </span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tier Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
        {tiers.map((tier) => (
          <button
            key={tier}
            onClick={() => setSelectedTier(tier)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedTier === tier
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black shadow-md'
                : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {tier}
          </button>
        ))}
      </div>

      {/* Quests Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredQuests.map((quest) => {
          const isDone = completedQuestIds.includes(quest.id);

          return (
            <div
              key={quest.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3.5 transition-all shadow-lg ${
                isDone
                  ? 'bg-gradient-to-b from-emerald-950/40 to-slate-950/90 border-emerald-500/40 shadow-emerald-950/30'
                  : 'bg-slate-900/80 hover:bg-slate-900 border-purple-500/20 hover:border-purple-500/50'
              }`}
            >
              {/* Header: Tier + Badge + XP */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-purple-950/80 text-purple-300 border border-purple-500/30">
                  {quest.tier}
                </span>

                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-black text-amber-300 flex items-center gap-1 bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-500/30">
                    <Sparkles size={11} /> +{quest.rewardXp} XP
                  </span>
                  {isDone ? (
                    <span className="text-xs text-emerald-400 font-bold flex items-center gap-0.5">
                      <CheckCircle2 size={13} />
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">
                      <Clock size={13} />
                    </span>
                  )}
                </div>
              </div>

              {/* Title & Goal */}
              <div className="space-y-1.5">
                <h3 className="text-sm font-black text-white tracking-wide flex items-center gap-1.5">
                  <span>{quest.badge}</span>
                  <span>{quest.title}</span>
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">{quest.goal}</p>
              </div>

              {/* Conditions / Reagents spec */}
              <div className="bg-slate-950/80 rounded-xl p-2.5 border border-slate-800 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Target Compound:</span>
                  <span className="font-mono font-bold text-cyan-300">{quest.targetProductFormula}</span>
                </div>
                {(quest.minTempK || quest.minPressureAtm) && (
                  <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80 text-[10px] text-slate-400">
                    {quest.minTempK && (
                      <span className="flex items-center gap-0.5 text-amber-300">
                        <Flame size={11} /> T ≥ {quest.minTempK} K
                      </span>
                    )}
                    {quest.minPressureAtm && (
                      <span className="flex items-center gap-0.5 text-cyan-300">
                        <Gauge size={11} /> P ≥ {quest.minPressureAtm} atm
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Hint */}
              <div className="text-[11px] text-slate-400 italic flex items-start space-x-1.5">
                <HelpCircle size={13} className="text-purple-400 shrink-0 mt-0.5" />
                <span className="leading-tight">{quest.hint}</span>
              </div>

              {/* Action: Load into Lab */}
              <button
                onClick={() => handleLoadQuest(quest)}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all active:scale-95 cursor-pointer shadow-md ${
                  isDone
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black shadow-cyan-500/20'
                }`}
              >
                <FlaskConical size={13} />
                <span>{isDone ? 'Re-run in Lab' : 'Load into Lab 🧪'}</span>
                <ArrowRight size={13} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
