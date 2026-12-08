import React, { useState, useMemo } from 'react';
import {
  Search,
  Atom,
  TestTube2,
  AlertTriangle,
  FlaskConical,
  Layers,
  X,
  ExternalLink,
  Sparkles,
  Info
} from 'lucide-react';
import { ElementData, CompoundData, ElementCategory } from './types';
import { ALL_118_ELEMENTS, CATEGORY_COLORS } from './data/elementsData';
import { COMPOUNDS_DATABASE } from './data/compoundsData';

interface CompoundExplorerViewProps {
  onAddElementToLab: (el: ElementData) => void;
  onAddCompoundToLab: (cp: CompoundData) => void;
}

export const CompoundExplorerView: React.FC<CompoundExplorerViewProps> = ({
  onAddElementToLab,
  onAddCompoundToLab,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'periodic_table' | 'compounds'>('periodic_table');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedElementModal, setSelectedElementModal] = useState<ElementData | null>(null);

  // Filtered compounds
  const filteredCompounds = useMemo(() => {
    return COMPOUNDS_DATABASE.filter((cp) => {
      const matchQuery =
        cp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cp.formula.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (cp.iupacName && cp.iupacName.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchCat =
        selectedCategory === 'all' || cp.category.toLowerCase() === selectedCategory.toLowerCase();
      return matchQuery && matchCat;
    });
  }, [searchQuery, selectedCategory]);

  // Periodic table row/column coordinates helper
  // Groups 1 to 18, Periods 1 to 7
  const getElementGridPosition = (el: ElementData): { row: number; col: number } => {
    // Lanthanides (57-71) -> Period 8, col 4-18
    if (el.atomicNumber >= 57 && el.atomicNumber <= 71) {
      return { row: 8, col: el.atomicNumber - 57 + 3 };
    }
    // Actinides (89-103) -> Period 9, col 4-18
    if (el.atomicNumber >= 89 && el.atomicNumber <= 103) {
      return { row: 9, col: el.atomicNumber - 89 + 3 };
    }
    // Standard table
    return { row: el.period, col: el.group };
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-3 sm:p-5 space-y-4">
      {/* Top Bar Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/80 border border-purple-500/20 p-3 rounded-2xl shadow-md">
        <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-xl border border-white/5">
          <button
            onClick={() => {
              setActiveSubTab('periodic_table');
              setSelectedCategory('all');
            }}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'periodic_table'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Atom size={14} />
            <span>Interactive 118 Periodic Table</span>
          </button>
          <button
            onClick={() => {
              setActiveSubTab('compounds');
              setSelectedCategory('all');
            }}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'compounds'
                ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white font-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <TestTube2 size={14} />
            <span>Compounds Encyclopedia</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder={
              activeSubTab === 'periodic_table'
                ? 'Search element symbol, name, #...'
                : 'Search chemical formula, name...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950/90 border border-slate-700/60 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition"
          />
        </div>
      </div>

      {/* ========================================================
          SUB-TAB 1: Interactive 118 Periodic Table
         ======================================================== */}
      {activeSubTab === 'periodic_table' && (
        <div className="space-y-4">
          {/* Category Filter Legend */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-2.5 py-1 rounded-full font-semibold transition cursor-pointer whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-400/50'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              All Categories
            </button>
            {Object.entries(CATEGORY_COLORS).map(([catKey, style]) => (
              <button
                key={catKey}
                onClick={() => setSelectedCategory(selectedCategory === catKey ? 'all' : catKey)}
                className={`px-2.5 py-1 rounded-full font-semibold transition cursor-pointer whitespace-nowrap flex items-center space-x-1.5 ${
                  selectedCategory === catKey
                    ? `${style.bg} ${style.text} border ${style.border} font-bold`
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${style.bg} border ${style.border}`} />
                <span>{style.label}</span>
              </button>
            ))}
          </div>

          {/* Full Interactive Periodic Grid */}
          <div className="bg-slate-950/90 border border-purple-500/20 rounded-2xl p-3 sm:p-4 overflow-x-auto shadow-2xl">
            <div className="min-w-[780px] grid grid-cols-18 gap-1.5">
              {ALL_118_ELEMENTS.map((el) => {
                const pos = getElementGridPosition(el);
                const catStyle = CATEGORY_COLORS[el.category] || CATEGORY_COLORS['unknown'];
                const isSelected = selectedElementModal?.atomicNumber === el.atomicNumber;
                const isMatchingSearch =
                  searchQuery === '' ||
                  el.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  el.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  el.atomicNumber.toString() === searchQuery.trim();
                const isMatchingCategory =
                  selectedCategory === 'all' || el.category === selectedCategory;

                const isDimmed = !isMatchingSearch || !isMatchingCategory;

                return (
                  <button
                    key={el.atomicNumber}
                    onClick={() => setSelectedElementModal(el)}
                    style={{
                      gridRow: pos.row,
                      gridColumn: pos.col,
                    }}
                    className={`aspect-square p-1 rounded-xl border flex flex-col justify-between text-left transition-all active:scale-95 cursor-pointer shadow-sm relative group ${
                      catStyle.bg
                    } ${catStyle.border} ${
                      isDimmed ? 'opacity-20 hover:opacity-100' : 'hover:scale-105 hover:z-20 hover:shadow-lg'
                    } ${isSelected ? 'ring-2 ring-cyan-400' : ''}`}
                    title={`${el.name} (${el.symbol}) - Atomic # ${el.atomicNumber}`}
                  >
                    <div className="flex items-center justify-between text-[9px] text-slate-400 leading-none">
                      <span className="font-mono">{el.atomicNumber}</span>
                      <span className="text-[7px] text-slate-400 hidden sm:inline">{el.stateAtStp[0]}</span>
                    </div>

                    <div className="text-center my-auto">
                      <span className={`text-xs sm:text-sm font-black font-mono leading-none ${catStyle.text}`}>
                        {el.symbol}
                      </span>
                      <span className="block text-[8px] text-slate-200 truncate leading-tight font-medium">
                        {el.name}
                      </span>
                    </div>

                    <span className="text-[7px] font-mono text-slate-400 leading-none truncate hidden sm:block">
                      {el.atomicMass.toFixed(1)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Lanthanides / Actinides Label divider */}
            <div className="min-w-[780px] mt-4 pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between px-2 font-mono">
              <span>* Lanthanide Series (57-71)</span>
              <span>** Actinide Series (89-103)</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          SUB-TAB 2: Compounds Encyclopedia
         ======================================================== */}
      {activeSubTab === 'compounds' && (
        <div className="space-y-4">
          {/* Category Filter Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            {['all', 'Acid', 'Base', 'Salt', 'Oxide', 'Organic', 'Hydrocarbon', 'Biomolecule'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full font-bold whitespace-nowrap transition cursor-pointer ${
                  selectedCategory.toLowerCase() === cat.toLowerCase()
                    ? 'bg-purple-500/30 text-purple-200 border border-purple-400'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat === 'all' ? 'All Compounds' : cat}
              </button>
            ))}
          </div>

          {/* Compounds Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredCompounds.map((cp) => (
              <div
                key={cp.id}
                className="bg-slate-900/80 hover:bg-slate-900 border border-purple-500/20 hover:border-purple-500/40 rounded-2xl p-4 flex flex-col justify-between space-y-3 shadow-lg transition-all"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-purple-950/80 text-purple-300 border border-purple-500/30">
                      {cp.category}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{cp.state}</span>
                  </div>

                  <div className="mt-2">
                    <div className="flex items-baseline space-x-2">
                      <span className="text-xl font-black font-mono text-cyan-300 tracking-wide">
                        {cp.formula}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">({cp.molarMass.toFixed(2)} g/mol)</span>
                    </div>
                    <h3 className="text-sm font-bold text-white mt-0.5">{cp.name}</h3>
                    {cp.iupacName && (
                      <span className="text-[10px] text-purple-300 italic block">IUPAC: {cp.iupacName}</span>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">{cp.description}</p>

                  {/* Hazard & pH row */}
                  <div className="flex items-center flex-wrap gap-1.5 mt-3">
                    {cp.phApprox !== undefined && (
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-slate-300 font-mono font-bold">
                        pH ≈ {cp.phApprox}
                      </span>
                    )}
                    {cp.ghsHazards.map((hz, hIdx) => (
                      <span
                        key={hIdx}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-amber-950/60 border border-amber-500/40 text-amber-300 font-bold flex items-center gap-1"
                      >
                        <AlertTriangle size={10} /> {hz}
                      </span>
                    ))}
                  </div>

                  {/* Applications */}
                  <div className="mt-2.5 pt-2 border-t border-slate-800">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                      Industrial & Daily Uses:
                    </span>
                    <ul className="text-[11px] text-slate-300 space-y-0.5">
                      {cp.industrialApplications.slice(0, 2).map((app, aIdx) => (
                        <li key={aIdx} className="flex items-center space-x-1.5">
                          <span className="text-cyan-400 font-bold">•</span>
                          <span className="truncate">{app}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  onClick={() => onAddCompoundToLab(cp)}
                  className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 hover:text-white flex items-center justify-center space-x-1.5 transition active:scale-95 cursor-pointer shadow-sm"
                >
                  <FlaskConical size={13} />
                  <span>Load Reagent into Lab 🧪</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          DETAILED ELEMENT BREAKDOWN MODAL / DRAWER
         ======================================================== */}
      {selectedElementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-cyan-500/50 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 relative">
            {/* Close Button */}
            <button
              onClick={() => setSelectedElementModal(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 p-1.5 rounded-full transition cursor-pointer"
            >
              <X size={16} />
            </button>

            {/* Element Header */}
            <div className="flex items-center space-x-4">
              <div
                className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center border shadow-lg ${
                  CATEGORY_COLORS[selectedElementModal.category]?.bg || 'bg-slate-800'
                } ${CATEGORY_COLORS[selectedElementModal.category]?.border || 'border-slate-700'}`}
              >
                <span className="text-[10px] font-mono text-slate-400 leading-none">
                  #{selectedElementModal.atomicNumber}
                </span>
                <span
                  className={`text-2xl font-black font-mono leading-none ${
                    CATEGORY_COLORS[selectedElementModal.category]?.text || 'text-white'
                  }`}
                >
                  {selectedElementModal.symbol}
                </span>
              </div>

              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-black text-white">{selectedElementModal.name}</h2>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-purple-950/80 text-purple-300 border border-purple-500/30">
                    {CATEGORY_COLORS[selectedElementModal.category]?.label || selectedElementModal.category}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono">
                  Atomic Mass: <strong className="text-white">{selectedElementModal.atomicMass.toFixed(3)} u</strong> • Block:{' '}
                  <strong className="text-cyan-300 uppercase">{selectedElementModal.block}-block</strong>
                </p>
              </div>
            </div>

            {/* Summary */}
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-3 rounded-xl border border-slate-800">
              {selectedElementModal.summary}
            </p>

            {/* Atomic Properties Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Electron Config</span>
                <span className="font-mono font-bold text-cyan-300 text-[11px] truncate block">
                  {selectedElementModal.electronConfiguration}
                </span>
              </div>
              <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Electronegativity</span>
                <span className="font-mono font-bold text-amber-300">
                  {selectedElementModal.electronegativity ?? 'N/A'}
                </span>
              </div>
              <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Oxidation States</span>
                <span className="font-mono font-bold text-slate-200 truncate block">
                  {selectedElementModal.oxidationStates ?? '0'}
                </span>
              </div>
              <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">State at STP</span>
                <span className="font-bold text-emerald-300">{selectedElementModal.stateAtStp}</span>
              </div>
              <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Melting Point</span>
                <span className="font-mono font-bold text-slate-200">
                  {selectedElementModal.meltingPointK ? `${selectedElementModal.meltingPointK} K` : 'N/A'}
                </span>
              </div>
              <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Boiling Point</span>
                <span className="font-mono font-bold text-slate-200">
                  {selectedElementModal.boilingPointK ? `${selectedElementModal.boilingPointK} K` : 'N/A'}
                </span>
              </div>
            </div>

            {/* Applications */}
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Everyday & High-Tech Applications:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedElementModal.applications.map((app, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-purple-950/50 border border-purple-500/30 text-purple-200"
                  >
                    ✨ {app}
                  </span>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center space-x-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  onAddElementToLab(selectedElementModal);
                  setSelectedElementModal(null);
                }}
                className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 flex items-center justify-center space-x-1.5 active:scale-95 cursor-pointer shadow-md font-black"
              >
                <FlaskConical size={14} />
                <span>Add {selectedElementModal.symbol} to Reaction Flask 🧪</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
