import React, { useState, useEffect } from 'react';
import { Sparkles, Dna, Play, RefreshCw, Layers, CheckCircle2, User, Award } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

interface TraitConfig {
  id: string;
  name: string;
  domSymbol: string;
  recSymbol: string;
  domName: string;
  recName: string;
  domIcon: string;
  recIcon: string;
  domColor: string;
  recColor: string;
}

const TRAITS: TraitConfig[] = [
  {
    id: 'eye_color',
    name: 'Human Eye Color',
    domSymbol: 'B',
    recSymbol: 'b',
    domName: 'Brown Eyes (Dominant)',
    recName: 'Blue Eyes (Recessive)',
    domIcon: '👁️',
    recIcon: '👀',
    domColor: 'text-amber-400',
    recColor: 'text-cyan-400'
  },
  {
    id: 'plant_height',
    name: 'Mendel\'s Pea Plant Height',
    domSymbol: 'T',
    recSymbol: 't',
    domName: 'Tall Plant (Dominant)',
    recName: 'Dwarf Plant (Recessive)',
    domIcon: '🌲',
    recIcon: '🌱',
    domColor: 'text-emerald-400',
    recColor: 'text-lime-300'
  },
  {
    id: 'seed_shape',
    name: 'Pea Seed Shape',
    domSymbol: 'R',
    recSymbol: 'r',
    domName: 'Round Seed (Dominant)',
    recName: 'Wrinkled Seed (Recessive)',
    domIcon: '🟡',
    recIcon: '🟤',
    domColor: 'text-yellow-300',
    recColor: 'text-orange-400'
  },
  {
    id: 'flower_color',
    name: 'Pea Flower Color',
    domSymbol: 'P',
    recSymbol: 'p',
    domName: 'Purple Flower (Dominant)',
    recName: 'White Flower (Recessive)',
    domIcon: '🌺',
    recIcon: '💮',
    domColor: 'text-purple-400',
    recColor: 'text-slate-200'
  }
];

export const GeneticsLab: React.FC<{
  onDiscoveryUnlocked?: () => void;
}> = ({ onDiscoveryUnlocked }) => {
  const { addLabScenarioXp, playCelebrationSound } = useGamification();
  const [selectedTrait, setSelectedTrait] = useState<TraitConfig>(TRAITS[0]);
  const [parent1Type, setParent1Type] = useState<'homo_dom' | 'hetero' | 'homo_rec'>('hetero');
  const [parent2Type, setParent2Type] = useState<'homo_dom' | 'hetero' | 'homo_rec'>('hetero');
  const [isBreeding, setIsBreeding] = useState<boolean>(false);
  const [hasBred, setHasBred] = useState<boolean>(false);
  const [hasCompletedDiscovery, setHasCompletedDiscovery] = useState<boolean>(false);

  // Helper to extract alleles
  const getAlleles = (type: 'homo_dom' | 'hetero' | 'homo_rec', trait: TraitConfig): [string, string] => {
    if (type === 'homo_dom') return [trait.domSymbol, trait.domSymbol];
    if (type === 'hetero') return [trait.domSymbol, trait.recSymbol];
    return [trait.recSymbol, trait.recSymbol];
  };

  const p1Alleles = getAlleles(parent1Type, selectedTrait);
  const p2Alleles = getAlleles(parent2Type, selectedTrait);

  // 4 Quadrants: Top (P1) and Left (P2)
  const q1 = [p1Alleles[0], p2Alleles[0]].sort().join(''); // Top-Left
  const q2 = [p1Alleles[1], p2Alleles[0]].sort().join(''); // Top-Right
  const q3 = [p1Alleles[0], p2Alleles[1]].sort().join(''); // Bottom-Left
  const q4 = [p1Alleles[1], p2Alleles[1]].sort().join(''); // Bottom-Right

  const allQuadrants = [q1, q2, q3, q4];

  // Helper to normalize genotype display (e.g. 'Bb' instead of 'bB')
  const formatGenotype = (g: string) => {
    if (g.includes(selectedTrait.domSymbol) && g.includes(selectedTrait.recSymbol)) {
      return `${selectedTrait.domSymbol}${selectedTrait.recSymbol}`;
    }
    return g;
  };

  const isDominantPhenotype = (genotype: string) => {
    return genotype.includes(selectedTrait.domSymbol);
  };

  // Compute Ratios
  const domHomo = allQuadrants.filter(g => g === `${selectedTrait.domSymbol}${selectedTrait.domSymbol}`).length;
  const hetero = allQuadrants.filter(g => g.includes(selectedTrait.domSymbol) && g.includes(selectedTrait.recSymbol)).length;
  const recHomo = allQuadrants.filter(g => g === `${selectedTrait.recSymbol}${selectedTrait.recSymbol}`).length;

  const domPhenoCount = allQuadrants.filter(g => isDominantPhenotype(g)).length;
  const recPhenoCount = 4 - domPhenoCount;

  const handleBreed = () => {
    setIsBreeding(true);
    setTimeout(() => {
      setIsBreeding(false);
      setHasBred(true);

      if (!hasCompletedDiscovery) {
        setHasCompletedDiscovery(true);
        addLabScenarioXp('omni_lab_genetics', 'Mendelian Genetics Lab Simulation Mastered');
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#A855F7', '#EC4899', '#38BDF8', '#F59E0B']
          });
        } catch {}
        playCelebrationSound();
        if (onDiscoveryUnlocked) onDiscoveryUnlocked();
      }
    }, 600);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5 h-full overflow-y-auto">
      {/* LEFT COLUMN: Parent Genotype Configuration (32%) */}
      <div className="lg:w-[32%] flex flex-col gap-4 bg-[#0e0426]/80 border border-purple-900/60 rounded-2xl p-4 sm:p-5 shadow-xl backdrop-blur-md">
        {/* Trait Selector */}
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5 mb-2">
            <Dna size={15} className="text-pink-400" />
            <span>1. Select Genetic Trait</span>
          </h3>
          <div className="grid grid-cols-2 gap-1.5">
            {TRAITS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTrait(t);
                  setHasBred(false);
                }}
                className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                  selectedTrait.id === t.id
                    ? 'bg-purple-900/90 border-pink-400 text-white font-bold shadow'
                    : 'bg-purple-950/40 border-purple-800/40 text-purple-300 hover:bg-purple-900/40'
                }`}
              >
                <span className="text-xs block truncate">{t.domIcon} {t.name}</span>
                <span className="text-[9px] text-pink-300 block font-mono">
                  {t.domSymbol} (Dom) / {t.recSymbol} (Rec)
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Parent 1 (Maternal) Genotype */}
        <div className="pt-2 border-t border-purple-900/50">
          <div className="flex items-center justify-between mb-1.5">
            <h4 className="text-xs font-black text-pink-300 flex items-center gap-1">
              <span>♀ Maternal Parent 1</span>
            </h4>
            <span className="text-[10px] font-mono bg-pink-950/80 text-pink-300 px-2 py-0.5 rounded-full border border-pink-500/40">
              {p1Alleles.join('')}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'homo_dom' as const, label: `${selectedTrait.domSymbol}${selectedTrait.domSymbol}`, name: 'Homozygous Dominant' },
              { id: 'hetero' as const, label: `${selectedTrait.domSymbol}${selectedTrait.recSymbol}`, name: 'Heterozygous' },
              { id: 'homo_rec' as const, label: `${selectedTrait.recSymbol}${selectedTrait.recSymbol}`, name: 'Homozygous Recessive' }
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setParent1Type(opt.id);
                  setHasBred(false);
                }}
                className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                  parent1Type === opt.id
                    ? 'bg-pink-600 border-pink-300 text-white font-black shadow-lg shadow-pink-900/40'
                    : 'bg-purple-950/40 border-purple-800/40 text-purple-300 hover:bg-purple-900/40'
                }`}
              >
                <div className="text-xs font-mono font-bold">{opt.label}</div>
                <div className="text-[8px] opacity-80 truncate">{opt.name.split(' ')[0]}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Parent 2 (Paternal) Genotype */}
        <div className="pt-2 border-t border-purple-900/50">
          <div className="flex items-center justify-between mb-1.5">
            <h4 className="text-xs font-black text-cyan-300 flex items-center gap-1">
              <span>♂ Paternal Parent 2</span>
            </h4>
            <span className="text-[10px] font-mono bg-cyan-950/80 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-500/40">
              {p2Alleles.join('')}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'homo_dom' as const, label: `${selectedTrait.domSymbol}${selectedTrait.domSymbol}`, name: 'Homozygous Dominant' },
              { id: 'hetero' as const, label: `${selectedTrait.domSymbol}${selectedTrait.recSymbol}`, name: 'Heterozygous' },
              { id: 'homo_rec' as const, label: `${selectedTrait.recSymbol}${selectedTrait.recSymbol}`, name: 'Homozygous Recessive' }
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setParent2Type(opt.id);
                  setHasBred(false);
                }}
                className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                  parent2Type === opt.id
                    ? 'bg-cyan-500 border-cyan-200 text-slate-950 font-black shadow-lg shadow-cyan-900/40'
                    : 'bg-purple-950/40 border-purple-800/40 text-purple-300 hover:bg-purple-900/40'
                }`}
              >
                <div className="text-xs font-mono font-bold">{opt.label}</div>
                <div className="text-[8px] opacity-80 truncate">{opt.name.split(' ')[0]}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Breed Generation Button */}
        <div className="pt-3">
          <button
            type="button"
            onClick={handleBreed}
            disabled={isBreeding}
            className="w-full py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-400 hover:from-pink-400 hover:to-cyan-300 text-white shadow-xl shadow-purple-900/50 transition-all active:scale-98 cursor-pointer flex items-center justify-center space-x-2"
          >
            <Dna size={16} className={isBreeding ? 'animate-spin' : 'animate-bounce'} />
            <span>{isBreeding ? 'Crossing Alleles...' : '🧬 Breed Generation Cross'}</span>
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN: Center 2x2 Punnett Square & Offspring Phenotypes (68%) */}
      <div className="lg:w-[68%] flex flex-col justify-between bg-[#04010d] border border-purple-900/50 rounded-2xl p-4 sm:p-5 relative shadow-2xl">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-pink-400 animate-ping" />
            <h4 className="text-xs font-black uppercase tracking-wider text-pink-300">
              Mendelian Monohybrid Cross: {p1Alleles.join('')} × {p2Alleles.join('')}
            </h4>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800 font-mono text-[10px]">
            Law of Segregation
          </span>
        </div>

        {/* PUNNETT SQUARE 2x2 GRID */}
        <div className="my-auto py-4 flex flex-col items-center justify-center">
          <div className="relative p-6 rounded-2xl bg-[#0b031f] border border-purple-800/60 shadow-2xl">
            {/* Top Alleles (Parent 1) */}
            <div className="flex justify-end gap-4 mb-3 pl-16">
              <div className="w-20 sm:w-24 text-center py-1.5 rounded-lg bg-pink-950/80 border border-pink-500/50 text-pink-300 font-mono text-base font-black shadow">
                {p1Alleles[0]}
              </div>
              <div className="w-20 sm:w-24 text-center py-1.5 rounded-lg bg-pink-950/80 border border-pink-500/50 text-pink-300 font-mono text-base font-black shadow">
                {p1Alleles[1]}
              </div>
            </div>

            {/* Row 1 & Row 2 */}
            <div className="flex items-center gap-3">
              {/* Left Allele (Parent 2 - Allele 1) */}
              <div className="flex flex-col gap-4">
                <div className="w-12 sm:w-14 h-20 sm:h-24 flex items-center justify-center rounded-lg bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 font-mono text-base font-black shadow">
                  {p2Alleles[0]}
                </div>
                <div className="w-12 sm:w-14 h-20 sm:h-24 flex items-center justify-center rounded-lg bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 font-mono text-base font-black shadow">
                  {p2Alleles[1]}
                </div>
              </div>

              {/* 2x2 Matrix */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { id: 'q1', val: formatGenotype(q1) },
                  { id: 'q2', val: formatGenotype(q2) },
                  { id: 'q3', val: formatGenotype(q3) },
                  { id: 'q4', val: formatGenotype(q4) }
                ].map((quad, idx) => {
                  const isDom = isDominantPhenotype(quad.val);
                  return (
                    <div
                      key={quad.id}
                      className={`w-20 sm:w-24 h-20 sm:h-24 rounded-xl border-2 flex flex-col items-center justify-center transition-all duration-500 shadow-lg ${
                        isDom
                          ? 'bg-gradient-to-br from-purple-950/90 to-indigo-950/90 border-purple-500/80 shadow-purple-950/50'
                          : 'bg-gradient-to-br from-cyan-950/90 to-blue-950/90 border-cyan-500/80 shadow-cyan-950/50'
                      }`}
                    >
                      <span className="text-xl font-black font-mono tracking-widest text-white">
                        {quad.val}
                      </span>
                      <span className="text-lg mt-1">
                        {isDom ? selectedTrait.domIcon : selectedTrait.recIcon}
                      </span>
                      <span className="text-[8px] font-bold text-slate-300 uppercase mt-0.5">
                        {isDom ? 'Dominant' : 'Recessive'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ANALYSIS & RATIOS HUD */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 z-10">
          {/* Genotypic Ratio */}
          <div className="p-3 rounded-xl bg-[#13072b]/90 border border-purple-800/60 shadow">
            <span className="text-[10px] font-black uppercase text-purple-300 block mb-1">
              📊 Genotypic Ratio (Allele Combinations)
            </span>
            <div className="flex items-center gap-2 text-xs font-mono font-bold">
              <span className="text-pink-300">{domHomo} {selectedTrait.domSymbol}{selectedTrait.domSymbol}</span>
              <span className="text-slate-500">:</span>
              <span className="text-purple-300">{hetero} {selectedTrait.domSymbol}{selectedTrait.recSymbol}</span>
              <span className="text-slate-500">:</span>
              <span className="text-cyan-300">{recHomo} {selectedTrait.recSymbol}{selectedTrait.recSymbol}</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              {(domHomo / 4) * 100}% Homozygous Dom • {(hetero / 4) * 100}% Heterozygous • {(recHomo / 4) * 100}% Recessive
            </div>
          </div>

          {/* Phenotypic Ratio */}
          <div className="p-3 rounded-xl bg-[#13072b]/90 border border-purple-800/60 shadow">
            <span className="text-[10px] font-black uppercase text-cyan-300 block mb-1">
              🧬 Phenotypic Ratio (Physical Expression)
            </span>
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className={selectedTrait.domColor}>
                {domPhenoCount} {selectedTrait.domName.split(' ')[0]} ({(domPhenoCount / 4) * 100}%)
              </span>
              <span className="text-slate-500">vs</span>
              <span className={selectedTrait.recColor}>
                {recPhenoCount} {selectedTrait.recName.split(' ')[0]} ({(recPhenoCount / 4) * 100}%)
              </span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              Dominant trait fully masks recessive allele in heterozygous ({selectedTrait.domSymbol}{selectedTrait.recSymbol}) state.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
