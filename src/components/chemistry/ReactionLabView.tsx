import React, { useState, useMemo } from 'react';
import {
  FlaskConical,
  Search,
  Sliders,
  Sparkles,
  Zap,
  RotateCcw,
  Flame,
  Gauge,
  Info,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Plus,
  Minus,
  Trash2,
  BookOpen,
  Atom,
  TestTube2
} from 'lucide-react';
import { ElementData, CompoundData, ReactantItem, ReactionResult } from './types';
import { ALL_118_ELEMENTS, CATEGORY_COLORS } from './data/elementsData';
import { COMPOUNDS_DATABASE } from './data/compoundsData';
import { computeChemicalReaction } from './data/reactionEngine';

interface ReactionLabViewProps {
  reactants: ReactantItem[];
  setReactants: React.Dispatch<React.SetStateAction<ReactantItem[]>>;
  tempK: number;
  setTempK: (t: number) => void;
  pressureAtm: number;
  setPressureAtm: (p: number) => void;
  isSandboxMode: boolean;
  setIsSandboxMode: (s: boolean) => void;
  onReactionExecuted: (result: ReactionResult) => void;
  onSaveToNotes?: (title: string, content: string, subject: string) => void;
}

export const ReactionLabView: React.FC<ReactionLabViewProps> = ({
  reactants,
  setReactants,
  tempK,
  setTempK,
  pressureAtm,
  setPressureAtm,
  isSandboxMode,
  setIsSandboxMode,
  onReactionExecuted,
  onSaveToNotes,
}) => {
  // Catalog tab: 'elements' | 'compounds'
  const [catalogTab, setCatalogTab] = useState<'elements' | 'compounds'>('elements');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  // Reaction execution state
  const [isReacting, setIsReacting] = useState(false);
  const [currentResult, setCurrentResult] = useState<ReactionResult | null>(null);

  // 1-Question quiz interactive state
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<number | null>(null);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);

  // Filtered elements
  const filteredElements = useMemo(() => {
    return ALL_118_ELEMENTS.filter((el) => {
      const matchesSearch =
        el.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        el.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        el.atomicNumber.toString() === searchQuery.trim();
      const matchesCategory =
        selectedCategoryFilter === 'all' || el.category === selectedCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategoryFilter]);

  // Filtered compounds
  const filteredCompounds = useMemo(() => {
    return COMPOUNDS_DATABASE.filter((cp) => {
      const matchesSearch =
        cp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cp.formula.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategoryFilter === 'all' || cp.category.toLowerCase() === selectedCategoryFilter.toLowerCase();
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategoryFilter]);

  // Add reactant to flask
  const handleAddElement = (el: ElementData) => {
    if (reactants.length >= 6) return;
    const existing = reactants.find((r) => r.type === 'element' && (r.data as ElementData).symbol === el.symbol);
    if (existing) {
      setReactants((prev) =>
        prev.map((r) =>
          r.id === existing.id ? { ...r, quantity: Math.min(6, r.quantity + 1) } : r
        )
      );
    } else {
      setReactants((prev) => [
        ...prev,
        {
          id: `el_${el.symbol}_${Date.now()}`,
          type: 'element',
          data: el,
          quantity: 1,
        },
      ]);
    }
  };

  const handleAddCompound = (cp: CompoundData) => {
    if (reactants.length >= 6) return;
    const existing = reactants.find((r) => r.type === 'compound' && (r.data as CompoundData).id === cp.id);
    if (existing) {
      setReactants((prev) =>
        prev.map((r) =>
          r.id === existing.id ? { ...r, quantity: Math.min(6, r.quantity + 1) } : r
        )
      );
    } else {
      setReactants((prev) => [
        ...prev,
        {
          id: `cp_${cp.id}_${Date.now()}`,
          type: 'compound',
          data: cp,
          quantity: 1,
        },
      ]);
    }
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setReactants((prev) =>
      prev
        .map((r) => {
          if (r.id === id) {
            const nextQ = r.quantity + delta;
            return nextQ > 0 ? { ...r, quantity: nextQ } : null;
          }
          return r;
        })
        .filter(Boolean) as ReactantItem[]
    );
  };

  const handleRemoveReactant = (id: string) => {
    setReactants((prev) => prev.filter((r) => r.id !== id));
  };

  const handleClearFlask = () => {
    setReactants([]);
    setCurrentResult(null);
    setSelectedQuizAnswer(null);
    setIsQuizSubmitted(false);
  };

  // Trigger Reaction
  const handleExecuteReaction = () => {
    if (reactants.length === 0) return;
    setIsReacting(true);
    setSelectedQuizAnswer(null);
    setIsQuizSubmitted(false);

    setTimeout(() => {
      const result = computeChemicalReaction(reactants, tempK, pressureAtm, isSandboxMode);
      setCurrentResult(result);
      setIsReacting(false);
      onReactionExecuted(result);
    }, 850);
  };

  // Save current reaction note
  const handleSaveCurrentReaction = () => {
    if (!currentResult || !onSaveToNotes) return;
    const title = `MyChemLab: ${currentResult.reactantsFormatted} ➔ ${currentResult.productsFormatted}`;
    const body = `### Chemical Reaction Summary\n**Equation:** ${currentResult.equation}\n**Type:** ${currentResult.reactionType} (${currentResult.deltaH})\n**Conditions:** ${tempK} K (${tempK - 273}°C), ${pressureAtm} atm\n\n**Observable Changes:**\n${currentResult.observableChanges.map((c) => `- ${c}`).join('\n')}\n\n**Dr. Sam Explanation:**\n${currentResult.drSamExplanation}\n\n*Logged via Infinity study . hub MyChemLab AI*`;
    onSaveToNotes(title, body, 'Chemistry');
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-3 sm:p-4 space-y-4">
      {/* 3-Column Top Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* ========================================================
            LEFT COLUMN (3.5 cols): Reagent & Elements Catalog
           ======================================================== */}
        <div className="lg:col-span-4 bg-slate-900/80 backdrop-blur-md border border-purple-500/20 rounded-2xl p-3.5 flex flex-col space-y-3 shadow-xl h-[520px]">
          {/* Header with Element vs Compound Switch */}
          <div className="flex items-center justify-between pb-2 border-b border-purple-500/20">
            <div className="flex items-center space-x-1.5 bg-slate-950/80 p-1 rounded-xl border border-white/5 w-full">
              <button
                onClick={() => {
                  setCatalogTab('elements');
                  setSelectedCategoryFilter('all');
                }}
                className={`flex-1 flex items-center justify-center space-x-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  catalogTab === 'elements'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md font-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Atom size={14} />
                <span>118 Elements</span>
              </button>
              <button
                onClick={() => {
                  setCatalogTab('compounds');
                  setSelectedCategoryFilter('all');
                }}
                className={`flex-1 flex items-center justify-center space-x-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  catalogTab === 'compounds'
                    ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-md font-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <TestTube2 size={14} />
                <span>Compounds Library</span>
              </button>
            </div>
          </div>

          {/* Search bar & quick filters */}
          <div className="space-y-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder={catalogTab === 'elements' ? 'Search symbol, name, # (e.g. H, Sodium, 26)...' : 'Search formula, name (e.g. HCl, Water)...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-950/90 border border-slate-700/60 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
              />
            </div>

            {/* Category pills */}
            <div className="flex items-center space-x-1 overflow-x-auto pb-1 text-[10px] scrollbar-none">
              <button
                onClick={() => setSelectedCategoryFilter('all')}
                className={`px-2 py-0.5 rounded-full whitespace-nowrap transition cursor-pointer font-semibold ${
                  selectedCategoryFilter === 'all'
                    ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-400/50'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white'
                }`}
              >
                All
              </button>
              {catalogTab === 'elements' ? (
                <>
                  <button
                    onClick={() => setSelectedCategoryFilter('reactive-nonmetal')}
                    className={`px-2 py-0.5 rounded-full whitespace-nowrap transition cursor-pointer font-semibold ${
                      selectedCategoryFilter === 'reactive-nonmetal'
                        ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-400/50'
                        : 'bg-slate-800/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    Non-Metals
                  </button>
                  <button
                    onClick={() => setSelectedCategoryFilter('alkali-metal')}
                    className={`px-2 py-0.5 rounded-full whitespace-nowrap transition cursor-pointer font-semibold ${
                      selectedCategoryFilter === 'alkali-metal'
                        ? 'bg-rose-500/30 text-rose-300 border border-rose-400/50'
                        : 'bg-slate-800/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    Alkali Metals
                  </button>
                  <button
                    onClick={() => setSelectedCategoryFilter('transition-metal')}
                    className={`px-2 py-0.5 rounded-full whitespace-nowrap transition cursor-pointer font-semibold ${
                      selectedCategoryFilter === 'transition-metal'
                        ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-400/50'
                        : 'bg-slate-800/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    Transition
                  </button>
                  <button
                    onClick={() => setSelectedCategoryFilter('noble-gas')}
                    className={`px-2 py-0.5 rounded-full whitespace-nowrap transition cursor-pointer font-semibold ${
                      selectedCategoryFilter === 'noble-gas'
                        ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-400/50'
                        : 'bg-slate-800/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    Noble Gases
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setSelectedCategoryFilter('Acid')}
                    className={`px-2 py-0.5 rounded-full whitespace-nowrap transition cursor-pointer font-semibold ${
                      selectedCategoryFilter === 'Acid'
                        ? 'bg-red-500/30 text-red-300 border border-red-400/50'
                        : 'bg-slate-800/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    Acids
                  </button>
                  <button
                    onClick={() => setSelectedCategoryFilter('Base')}
                    className={`px-2 py-0.5 rounded-full whitespace-nowrap transition cursor-pointer font-semibold ${
                      selectedCategoryFilter === 'Base'
                        ? 'bg-blue-500/30 text-blue-300 border border-blue-400/50'
                        : 'bg-slate-800/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    Bases
                  </button>
                  <button
                    onClick={() => setSelectedCategoryFilter('Salt')}
                    className={`px-2 py-0.5 rounded-full whitespace-nowrap transition cursor-pointer font-semibold ${
                      selectedCategoryFilter === 'Salt'
                        ? 'bg-amber-500/30 text-amber-300 border border-amber-400/50'
                        : 'bg-slate-800/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    Salts
                  </button>
                  <button
                    onClick={() => setSelectedCategoryFilter('Oxide')}
                    className={`px-2 py-0.5 rounded-full whitespace-nowrap transition cursor-pointer font-semibold ${
                      selectedCategoryFilter === 'Oxide'
                        ? 'bg-orange-500/30 text-orange-300 border border-orange-400/50'
                        : 'bg-slate-800/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    Oxides
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Scrollable Reagent Grid */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-1.5 scrollbar-thin">
            {catalogTab === 'elements' ? (
              filteredElements.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">No elements match your search.</div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {filteredElements.map((el) => {
                    const catStyle = CATEGORY_COLORS[el.category] || CATEGORY_COLORS['unknown'];
                    return (
                      <button
                        key={el.atomicNumber}
                        onClick={() => handleAddElement(el)}
                        className={`p-2 rounded-xl border ${catStyle.border} ${catStyle.bg} hover:brightness-125 transition-all text-left flex flex-col justify-between group active:scale-95 cursor-pointer shadow-sm`}
                        title={`${el.name} (Z=${el.atomicNumber}) - Click to load into flask`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono text-slate-400">#{el.atomicNumber}</span>
                          <span className="text-[9px] px-1 rounded bg-black/40 text-slate-300 font-bold">{el.stateAtStp}</span>
                        </div>
                        <div className="my-0.5">
                          <span className={`text-base font-black tracking-tight ${catStyle.text}`}>{el.symbol}</span>
                          <span className="block text-[10px] text-slate-200 truncate font-semibold">{el.name}</span>
                        </div>
                        <span className="text-[9px] text-slate-400 font-mono">{el.atomicMass.toFixed(2)} u</span>
                      </button>
                    );
                  })}
                </div>
              )
            ) : filteredCompounds.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">No compounds match your search.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {filteredCompounds.map((cp) => (
                  <button
                    key={cp.id}
                    onClick={() => handleAddCompound(cp)}
                    className="p-2.5 rounded-xl border border-purple-500/20 bg-slate-950/70 hover:bg-purple-950/40 hover:border-purple-400/50 transition-all text-left flex flex-col justify-between active:scale-95 cursor-pointer shadow-sm group"
                    title={`${cp.name} (${cp.formula}) - Click to load into flask`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-900/60 text-purple-200 font-bold">
                        {cp.category}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono">{cp.state}</span>
                    </div>
                    <div className="my-1">
                      <span className="text-sm font-black text-cyan-300 font-mono tracking-tight">{cp.formula}</span>
                      <span className="block text-[11px] text-slate-200 font-semibold truncate">{cp.name}</span>
                    </div>
                    <div className="flex items-center justify-between text-[9px] text-slate-400">
                      <span>{cp.molarMass.toFixed(1)} g/mol</span>
                      {cp.ghsHazards.length > 0 && (
                        <span className="text-amber-400 font-bold flex items-center gap-0.5">
                          <AlertTriangle size={10} /> {cp.ghsHazards[0]}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ========================================================
            CENTER COLUMN (5 cols): Reaction Flask & Live Animation
           ======================================================== */}
        <div className="lg:col-span-5 bg-gradient-to-b from-slate-900/90 via-[#0a0f1f] to-slate-950 border border-cyan-500/30 rounded-2xl p-4 flex flex-col items-center justify-between shadow-2xl relative overflow-hidden h-[520px]">
          {/* Top Bar inside Center Column */}
          <div className="w-full flex items-center justify-between z-10">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                <FlaskConical size={16} className={isReacting ? 'animate-bounce text-cyan-300' : ''} />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Reaction Flask (250ml)</h3>
                <p className="text-[10px] text-cyan-300">
                  {reactants.length} Reactant{reactants.length !== 1 ? 's' : ''} Loaded •{' '}
                  <span className="font-mono">{tempK} K</span>, <span className="font-mono">{pressureAtm} atm</span>
                </p>
              </div>
            </div>

            {reactants.length > 0 && (
              <button
                onClick={handleClearFlask}
                className="flex items-center space-x-1 text-[10px] text-rose-300 hover:text-white bg-rose-950/60 hover:bg-rose-900 border border-rose-600/40 px-2 py-1 rounded-lg transition active:scale-95 cursor-pointer"
                title="Clear all reactants from flask"
              >
                <Trash2 size={11} />
                <span>Clear Flask</span>
              </button>
            )}
          </div>

          {/* Central Animated Reaction Chamber Graphic */}
          <div className="relative my-auto flex flex-col items-center justify-center w-full max-w-[280px]">
            {/* Ambient reaction glow behind flask */}
            <div
              className="absolute w-48 h-48 rounded-full blur-3xl opacity-40 transition-all duration-700 pointer-events-none"
              style={{
                backgroundColor: currentResult?.colorShift || (reactants.length > 0 ? '#38bdf8' : '#6366f1'),
              }}
            />

            {/* Flask SVG Graphic */}
            <div className="relative w-44 h-56 flex items-end justify-center">
              {/* Steam / Smoke particle animation */}
              {(isReacting || currentResult?.steamEffect || currentResult?.gasEvolution) && (
                <div className="absolute -top-6 flex items-center justify-center space-x-2 z-20 animate-pulse pointer-events-none">
                  <div className="w-4 h-4 rounded-full bg-white/20 blur-xs animate-bounce" />
                  <div className="w-5 h-5 rounded-full bg-cyan-200/30 blur-xs animate-bounce delay-100" />
                  <div className="w-3 h-3 rounded-full bg-white/30 blur-xs animate-bounce delay-200" />
                </div>
              )}

              <svg viewBox="0 0 200 240" className="w-full h-full drop-shadow-2xl z-10">
                {/* Flask Body Outline */}
                <defs>
                  <linearGradient id="flaskGlass" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="rgba(255, 255, 255, 0.4)" />
                    <stop offset="50%" stopColor="rgba(255, 255, 255, 0.08)" />
                    <stop offset="100%" stopColor="rgba(0, 245, 255, 0.2)" />
                  </linearGradient>

                  <linearGradient id="liquidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop
                      offset="0%"
                      stopColor={currentResult?.colorShift || (reactants.length > 0 ? '#38bdf8' : 'rgba(56, 189, 248, 0.15)')}
                      stopOpacity="0.85"
                    />
                    <stop
                      offset="100%"
                      stopColor={currentResult?.colorShift || (reactants.length > 0 ? '#0284c7' : 'rgba(2, 132, 199, 0.15)')}
                      stopOpacity="0.95"
                    />
                  </linearGradient>
                </defs>

                {/* Flask Neck & Body */}
                <path
                  d="M 85 20 L 115 20 L 115 70 L 175 195 C 185 215 170 230 145 230 L 55 230 C 30 230 15 215 25 195 L 85 70 Z"
                  fill="url(#flaskGlass)"
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />

                {/* Liquid fill inside flask */}
                {reactants.length > 0 && (
                  <path
                    d="M 45 190 Q 100 185 155 190 L 148 222 C 145 228 135 228 130 228 L 70 228 C 65 228 55 228 52 222 Z"
                    fill="url(#liquidGrad)"
                    className={isReacting ? 'animate-pulse' : 'transition-all duration-500'}
                  />
                )}

                {/* Measurement Volume Lines */}
                <line x1="125" y1="130" x2="140" y2="130" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
                <text x="145" y="133" fill="rgba(255,255,255,0.5)" fontSize="9" fontFamily="monospace">200ml</text>

                <line x1="135" y1="160" x2="150" y2="160" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
                <text x="155" y="163" fill="rgba(255,255,255,0.5)" fontSize="9" fontFamily="monospace">150ml</text>

                <line x1="145" y1="190" x2="160" y2="190" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
                <text x="165" y="193" fill="rgba(255,255,255,0.5)" fontSize="9" fontFamily="monospace">100ml</text>

                {/* Animated Liquid Bubbles when Reacting or Gas Evolution */}
                {(isReacting || currentResult?.gasEvolution) && (
                  <>
                    <circle cx="85" cy="210" r="3.5" fill="rgba(255,255,255,0.8)" className="animate-ping" />
                    <circle cx="115" cy="205" r="4" fill="rgba(255,255,255,0.7)" className="animate-ping delay-150" />
                    <circle cx="100" cy="195" r="2.5" fill="rgba(255,255,255,0.9)" className="animate-ping delay-300" />
                  </>
                )}
              </svg>
            </div>

            {/* Live Flask Status text */}
            <div className="text-center mt-2">
              {isReacting ? (
                <span className="text-xs font-black text-cyan-400 tracking-wider animate-pulse">
                  🧪 BREAKING & FORMING BONDS...
                </span>
              ) : reactants.length === 0 ? (
                <span className="text-xs text-slate-400">Add reactants from catalog to begin</span>
              ) : currentResult ? (
                <span className="text-xs font-bold text-emerald-400">
                  {currentResult.statusLabel}
                </span>
              ) : (
                <span className="text-xs font-semibold text-cyan-300">
                  Ready: {reactants.length} substance{reactants.length > 1 ? 's' : ''} loaded
                </span>
              )}
            </div>
          </div>

          {/* Loaded Reactants Pills / Steppers */}
          <div className="w-full z-10">
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Loaded Reactants ({reactants.length}/6)</span>
              <span className="text-[9px] text-purple-300 font-normal">Use +/- to adjust stoichiometry</span>
            </div>

            {reactants.length === 0 ? (
              <div className="p-2.5 rounded-xl border border-dashed border-slate-700 text-center text-xs text-slate-500">
                Click any element or compound on the left to add to the flask.
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                {reactants.map((r) => {
                  const symbol = r.type === 'element' ? (r.data as ElementData).symbol : (r.data as CompoundData).formula;
                  const name = r.data.name;
                  return (
                    <div
                      key={r.id}
                      className="bg-slate-950/90 border border-cyan-500/40 rounded-xl px-2.5 py-1 flex items-center space-x-2 shadow-sm text-xs"
                    >
                      <div className="flex flex-col">
                        <span className="font-mono font-black text-cyan-300 leading-tight">
                          {r.quantity > 1 ? `${r.quantity} ` : ''}{symbol}
                        </span>
                        <span className="text-[9px] text-slate-400 truncate max-w-[70px]">{name}</span>
                      </div>

                      <div className="flex items-center space-x-1 border-l border-slate-800 pl-1.5">
                        <button
                          onClick={() => handleUpdateQuantity(r.id, -1)}
                          className="w-4 h-4 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center text-[10px] cursor-pointer"
                          title="Decrease quantity"
                        >
                          <Minus size={9} />
                        </button>
                        <span className="font-mono font-bold text-[11px] text-white px-0.5">{r.quantity}</span>
                        <button
                          onClick={() => handleUpdateQuantity(r.id, 1)}
                          className="w-4 h-4 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center text-[10px] cursor-pointer"
                          title="Increase quantity"
                        >
                          <Plus size={9} />
                        </button>
                        <button
                          onClick={() => handleRemoveReactant(r.id)}
                          className="text-rose-400 hover:text-rose-200 pl-1 cursor-pointer"
                          title="Remove from flask"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ========================================================
            RIGHT COLUMN (3.5 cols): Reaction Controls & Trigger
           ======================================================== */}
        <div className="lg:col-span-3 bg-slate-900/80 backdrop-blur-md border border-purple-500/20 rounded-2xl p-3.5 flex flex-col justify-between space-y-3 shadow-xl h-[520px]">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-purple-500/20">
            <div className="flex items-center space-x-1.5">
              <Sliders size={14} className="text-purple-400" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">Lab Controls</span>
            </div>
            {/* Sandbox mode toggle */}
            <button
              onClick={() => setIsSandboxMode(!isSandboxMode)}
              className={`text-[9px] px-2 py-0.5 rounded-full font-bold transition-all border cursor-pointer ${
                isSandboxMode
                  ? 'bg-purple-500/30 text-purple-200 border-purple-400'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
              title="Toggle between strict NCERT textbook reactions and exploratory AI sandbox"
            >
              {isSandboxMode ? '🧪 AI Sandbox Mode' : '📚 NCERT Mode'}
            </button>
          </div>

          <div className="space-y-4 flex-1 overflow-y-auto pr-1">
            {/* 1. Temperature Control */}
            <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 font-bold text-slate-200">
                  <Flame size={13} className="text-amber-400" /> Temperature ($T$)
                </span>
                <span className="font-mono font-extrabold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-500/30">
                  {tempK} K ({tempK - 273}°C)
                </span>
              </div>

              <input
                type="range"
                min="0"
                max="1500"
                step="25"
                value={tempK}
                onChange={(e) => setTempK(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />

              {/* Quick Presets */}
              <div className="grid grid-cols-4 gap-1 text-[9px]">
                <button
                  onClick={() => setTempK(273)}
                  className="py-1 px-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-700/60 text-center cursor-pointer truncate"
                >
                  Ice (0°C)
                </button>
                <button
                  onClick={() => setTempK(298)}
                  className="py-1 px-1 bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 rounded border border-amber-500/40 text-center font-bold cursor-pointer truncate"
                >
                  Room (25°C)
                </button>
                <button
                  onClick={() => setTempK(373)}
                  className="py-1 px-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-700/60 text-center cursor-pointer truncate"
                >
                  Boil (100°C)
                </button>
                <button
                  onClick={() => setTempK(1100)}
                  className="py-1 px-1 bg-red-950/60 hover:bg-red-900/80 text-red-300 rounded border border-red-500/40 text-center font-bold cursor-pointer truncate"
                >
                  Furnace (827°C)
                </button>
              </div>
            </div>

            {/* 2. Pressure Control */}
            <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 font-bold text-slate-200">
                  <Gauge size={13} className="text-cyan-400" /> Pressure ($P$)
                </span>
                <span className="font-mono font-extrabold text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded-md border border-cyan-500/30">
                  {pressureAtm} atm
                </span>
              </div>

              <input
                type="range"
                min="0.1"
                max="300"
                step="5"
                value={pressureAtm}
                onChange={(e) => setPressureAtm(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />

              {/* Quick Presets */}
              <div className="grid grid-cols-3 gap-1 text-[9px]">
                <button
                  onClick={() => setPressureAtm(1)}
                  className="py-1 px-1 bg-cyan-950/60 hover:bg-cyan-900 text-cyan-300 rounded border border-cyan-500/40 text-center font-bold cursor-pointer"
                >
                  Standard (1 atm)
                </button>
                <button
                  onClick={() => setPressureAtm(50)}
                  className="py-1 px-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-700/60 text-center cursor-pointer"
                >
                  High (50 atm)
                </button>
                <button
                  onClick={() => setPressureAtm(200)}
                  className="py-1 px-1 bg-purple-950/60 hover:bg-purple-900 text-purple-300 rounded border border-purple-500/40 text-center font-bold cursor-pointer"
                >
                  Haber (200 atm)
                </button>
              </div>
            </div>

            {/* Pedagogical Hint Card */}
            <div className="bg-purple-950/40 border border-purple-500/30 p-2.5 rounded-xl text-[11px] text-purple-200 flex items-start space-x-2">
              <Sparkles size={14} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-tight">
                Try synthesizing <strong>H₂O</strong>, forming <strong>NaCl</strong>, triggering <strong>Limestone calcination</strong>, or creating <strong>Ammonia</strong>!
              </p>
            </div>
          </div>

          {/* Glowing Big Action Button: REACT NOW */}
          <button
            onClick={handleExecuteReaction}
            disabled={reactants.length === 0 || isReacting}
            className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-lg transition-all active:scale-95 cursor-pointer ${
              reactants.length === 0
                ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                : isReacting
                ? 'bg-gradient-to-r from-cyan-600 to-purple-600 text-white animate-pulse border border-cyan-400/50'
                : 'bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-slate-950 font-black shadow-cyan-500/30 border border-cyan-300/60'
            }`}
          >
            <Zap size={15} className={isReacting ? 'animate-spin' : ''} />
            <span>{isReacting ? 'Simulating Reaction...' : '⚡ REACT NOW'}</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          BOTTOM PANEL: Reaction Results, Dr. Sam AI & Quiz
         ======================================================== */}
      {currentResult && (
        <div className="bg-gradient-to-b from-slate-900/95 via-[#0a1126] to-slate-950 border border-cyan-500/40 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {/* Result Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-purple-500/20">
            <div className="flex items-center space-x-2.5">
              <span
                className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider shadow-sm flex items-center gap-1.5 ${
                  currentResult.status === 'verified'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                    : currentResult.status === 'equilibrium'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                    : currentResult.status === 'hazard'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                    : 'bg-slate-800 text-slate-300 border border-slate-700'
                }`}
              >
                {currentResult.status === 'verified' && <CheckCircle2 size={13} />}
                {currentResult.status === 'hazard' && <AlertTriangle size={13} />}
                {currentResult.status === 'equilibrium' && <RotateCcw size={13} />}
                {currentResult.statusLabel}
              </span>

              <span className="text-xs font-bold text-slate-300">
                {currentResult.reactionType}
              </span>
            </div>

            {/* Enthalpy and Save buttons */}
            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold ${
                  currentResult.thermoProfile === 'exothermic'
                    ? 'bg-rose-950/80 text-rose-300 border border-rose-600/40'
                    : currentResult.thermoProfile === 'endothermic'
                    ? 'bg-blue-950/80 text-blue-300 border border-blue-600/40'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {currentResult.deltaH}
              </span>

              {onSaveToNotes && (
                <button
                  onClick={handleSaveCurrentReaction}
                  className="flex items-center space-x-1 px-3 py-1 rounded-lg text-xs font-bold bg-purple-950/80 hover:bg-purple-900 border border-purple-500/40 text-purple-200 transition cursor-pointer"
                  title="Save reaction findings to Study Notes"
                >
                  <BookOpen size={12} />
                  <span>Save to Notes</span>
                </button>
              )}
            </div>
          </div>

          {/* Balanced Chemical Equation Box */}
          <div className="bg-slate-950/90 border border-cyan-500/30 p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">
                Balanced Chemical Equation
              </span>
              <span className="text-base sm:text-lg font-black font-mono text-white tracking-wide">
                {currentResult.equation}
              </span>
            </div>
            <div className="text-right sm:border-l border-slate-800 sm:pl-4">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Thermodynamic Profile</span>
              <span className="text-xs font-bold text-amber-300">{currentResult.energyNote}</span>
            </div>
          </div>

          {/* 2-Column: Observable Changes & Dr. Sam AI Explanation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left: Observable Physical & Chemical Changes */}
            <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-2">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-200 uppercase tracking-wider">
                <Info size={14} className="text-cyan-400" />
                <span>Observable Laboratory Changes</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {currentResult.observableChanges.map((change, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-cyan-400 font-bold">•</span>
                    <span>{change}</span>
                  </li>
                ))}
              </ul>
              {currentResult.hazardWarning && (
                <div className="p-2 bg-rose-950/50 border border-rose-500/40 rounded-lg text-xs text-rose-200 flex items-start space-x-1.5 mt-2">
                  <AlertTriangle size={14} className="text-rose-400 shrink-0 mt-0.5" />
                  <span>{currentResult.hazardWarning}</span>
                </div>
              )}
            </div>

            {/* Right: Dr. Sam AI Chemistry Mentor Breakdown */}
            <div className="bg-gradient-to-br from-purple-950/60 to-slate-950 border border-purple-500/30 p-3.5 rounded-xl space-y-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-purple-200 uppercase tracking-wider">
                <Sparkles size={14} className="text-amber-400" />
                <span>Dr. Sam AI Chemistry Mentor Breakdown</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {currentResult.drSamExplanation}
              </p>
            </div>
          </div>

          {/* Interactive 1-Question Chemistry Check Quiz */}
          {currentResult.quizQuestion && (
            <div className="bg-slate-950/80 border border-indigo-500/30 p-4 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  <HelpCircle size={14} className="text-indigo-400" />
                  <span>1-Question Chemistry Check (Instant Feedback)</span>
                </div>
                <span className="text-[10px] text-amber-300 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  +10 Knowledge XP
                </span>
              </div>

              <p className="text-xs font-semibold text-white">
                {currentResult.quizQuestion.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {currentResult.quizQuestion.options.map((opt, oIdx) => {
                  const isSelected = selectedQuizAnswer === oIdx;
                  const isCorrect = oIdx === currentResult.quizQuestion.correctIndex;
                  let btnStyle = 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-600';

                  if (isQuizSubmitted) {
                    if (isCorrect) {
                      btnStyle = 'bg-emerald-950/90 text-emerald-200 border-emerald-500 font-bold';
                    } else if (isSelected && !isCorrect) {
                      btnStyle = 'bg-rose-950/90 text-rose-200 border-rose-500';
                    }
                  } else if (isSelected) {
                    btnStyle = 'bg-cyan-950/90 text-cyan-200 border-cyan-400 font-bold';
                  }

                  return (
                    <button
                      key={oIdx}
                      onClick={() => {
                        if (!isQuizSubmitted) {
                          setSelectedQuizAnswer(oIdx);
                          setIsQuizSubmitted(true);
                        }
                      }}
                      className={`p-2.5 rounded-xl border text-xs text-left transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
                    >
                      <span>{opt}</span>
                      {isQuizSubmitted && isCorrect && <CheckCircle2 size={13} className="text-emerald-400 shrink-0 ml-1" />}
                    </button>
                  );
                })}
              </div>

              {/* Quiz explanation after submission */}
              {isQuizSubmitted && (
                <div
                  className={`p-2.5 rounded-xl border text-xs leading-relaxed animate-in fade-in duration-200 ${
                    selectedQuizAnswer === currentResult.quizQuestion.correctIndex
                      ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                      : 'bg-amber-950/50 border-amber-500/40 text-amber-200'
                  }`}
                >
                  <span className="font-bold block mb-0.5">
                    {selectedQuizAnswer === currentResult.quizQuestion.correctIndex ? '🎉 Correct!' : '💡 Explanation:'}
                  </span>
                  {currentResult.quizQuestion.explanation}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
