import React, { useState, useEffect } from 'react';
import { ZoomIn, ZoomOut, Sparkles, RefreshCw, Eye, Info, Layers, CheckCircle2 } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

interface OrganelleInfo {
  name: string;
  role: string;
  organism: string;
  examTip?: string;
}

const ORGANELLE_DATA: Record<string, OrganelleInfo> = {
  nucleus: {
    name: 'Nucleus & Nucleolus 🧬',
    role: 'Double-membrane command center containing genetic chromatin DNA threads and the dense nucleolus for ribosome assembly.',
    organism: 'Found in all Eukaryotic cells (Plant & Animal).',
    examTip: 'CBSE Tip: Regulates cellular metabolism and hereditary transmission via genes on chromosomes.'
  },
  cell_wall: {
    name: 'Primary & Secondary Cell Wall 🧱',
    role: 'Rigid, porous outermost protective framework constructed of cellulose microfibrils, hemicellulose, and pectin with plasmodesmata intercellular channels.',
    organism: 'Exclusively in Plant Cells and Fungi (absent in Animal Cells).',
    examTip: 'CBSE Tip: Prevents plant cells from bursting (lysis) in hypotonic solutions by exerting turgor wall pressure.'
  },
  plasma_membrane: {
    name: 'Plasma Membrane (Fluid Mosaic Model) 🛡️',
    role: 'Selectively permeable phospholipid bilayer studded with intrinsic and peripheral proteins that regulates molecular transport (diffusion & active transport).',
    organism: 'Universal to all living cells (Plants, Animals, Bacteria).',
    examTip: 'CBSE Tip: Proposed by Singer and Nicolson (1972).'
  },
  chloroplast: {
    name: 'Chloroplast (Thylakoids & Stroma) 🌿',
    role: 'Double-membraned photosynthetic organelle with disc-shaped thylakoid stacks (grana) containing green chlorophyll pigment and enzymatic stroma.',
    organism: 'Found in green plant cells and autotrophic algae.',
    examTip: 'CBSE Tip: The "Kitchen of the Cell" — converts light energy, CO₂ and H₂O into glucose (C₆H₁₂O₆) and O₂.'
  },
  mitochondria: {
    name: 'Mitochondria (Cristae & Matrix) ⚡',
    role: 'Double-membraned semi-autonomous organelle with folded inner cristae carrying ATP synthase complexes for cellular aerobic respiration.',
    organism: 'Present in both Plant and Animal cells.',
    examTip: 'CBSE Tip: The "Powerhouse of the Cell" — produces ATP (Adenosine Triphosphate) energy currency and contains its own circular DNA and 70S ribosomes.'
  },
  vacuole: {
    name: 'Central Vacuole & Tonoplast 💧',
    role: 'Enormous central osmotic reservoir bounded by the semi-permeable tonoplast membrane, storing cell sap, sugars, ions, and maintaining cell rigidity.',
    organism: 'Occupies 80-90% of mature Plant Cell volume.',
    examTip: 'CBSE Tip: Tonoplast actively transports ions against concentration gradients into the vacuole.'
  },
  er_ribosomes: {
    name: 'Endoplasmic Reticulum (Rough & Smooth ER) 🏭',
    role: 'Interconnected network of membranous tubules; Rough ER (studded with 80S ribosomes) synthesizes proteins, while Smooth ER synthesizes lipids and detoxifies drugs.',
    organism: 'Extensive in both Plant and Animal cells.',
    examTip: 'CBSE Tip: RER proteins are packaged into vesicles and sent to the Golgi apparatus for sorting.'
  },
  golgi_body: {
    name: 'Golgi Apparatus (Dictyosomes) 📦',
    role: 'Stacks of flattened parallel cisternae with cis (forming) and trans (maturing) faces that modify, package, and secrete proteins and synthesize complex carbohydrates.',
    organism: 'Present in Plant (dictyosomes) and Animal cells.',
    examTip: 'CBSE Tip: Discovered by Camillo Golgi (1898); packages materials into secretory vesicles.'
  },
  lysosome: {
    name: 'Lysosome ("Suicide Bags") 💣',
    role: 'Spherical membrane-bound vesicles containing acidic hydrolytic digestive enzymes (lipases, proteases, carbohydrases) for intracellular digestion and organelle turnover.',
    organism: 'Prominent in Animal Cells (rare in higher plants).',
    examTip: 'CBSE Tip: Known as "Suicidal Bags" because when damaged, they rupture and digest their own cell.'
  },
  centriole: {
    name: 'Centrosome & Centrioles 🎯',
    role: 'Pair of cylindrical structures made of 9 microtubule triplets arranged at right angles; organizes spindle fibers during mitotic and meiotic cell division.',
    organism: 'Found exclusively in Animal Cells (absent in higher plant cells).',
    examTip: 'CBSE Tip: Initiates spindle apparatus formation during Prophase.'
  },
  erythrocyte: {
    name: 'Erythrocyte (Red Blood Cell) 🩸',
    role: 'Flexible biconcave disc packed with iron-rich Hemoglobin protein complexes to transport Oxygen (O₂) from lungs to all tissues.',
    organism: 'Human blood circulatory system.',
    examTip: 'CBSE Tip: Mature human RBCs are enucleated (lack nucleus & mitochondria) to maximize O₂ payload.'
  },
  leukocyte: {
    name: 'Leukocyte (Neutrophil / White Blood Cell) 🛡️',
    role: 'Phagocytic immune defense warrior with a characteristic multi-lobed nucleus and granular cytoplasm that engulfs bacterial invaders.',
    organism: 'Human immune vascular system.',
    examTip: 'CBSE Tip: Displays amoeboid movement (diapedesis) to squeeze through capillary walls.'
  },
  amoeba_pseudopod: {
    name: 'Amoeba Proteus & Pseudopodia 🦠',
    role: 'Unicellular eukaryotic organism moving via cytoplasmic streaming (endoplasm/ectoplasm sol-gel shifts) forming pseudopodia for phagocytosis of food particles.',
    organism: 'Freshwater ecosystem.',
    examTip: 'CBSE Tip: Possesses a contractile vacuole for osmoregulation.'
  },
  paramecium_cilia: {
    name: 'Paramecium Caudatum & Ciliary Waves 🏊',
    role: 'Slipper-shaped ciliated protozoan with coordinated metachronal ciliary beating, oral groove, cytostome, and dual nuclei (macronucleus & micronucleus).',
    organism: 'Freshwater pond ecosystem.',
    examTip: 'CBSE Tip: Dual nucleus: Macronucleus controls vegetative metabolism; Micronucleus controls sexual conjugation.'
  }
};

export const MicroscopeLab: React.FC<{
  onDiscoveryUnlocked?: () => void;
}> = ({ onDiscoveryUnlocked }) => {
  const { addLabScenarioXp, playCelebrationSound } = useGamification();
  const [selectedSlide, setSelectedSlide] = useState<'plant' | 'animal' | 'blood' | 'pond'>('plant');
  const [magnification, setMagnification] = useState<10 | 40 | 100>(40);
  const [focusOffset, setFocusOffset] = useState<number>(0); // 0 is sharp, -5 to +5 is blur
  const [brightness, setBrightness] = useState<number>(100);
  const [activeStain, setActiveStain] = useState<'none' | 'iodine' | 'fluorescent'>('iodine');
  const [selectedOrganelle, setSelectedOrganelle] = useState<string | null>('nucleus');
  const [hasCompletedDiscovery, setHasCompletedDiscovery] = useState<boolean>(false);

  // Compute blur amount based on distance from focus sweet spot (0)
  const blurAmount = Math.abs(focusOffset) * 0.9;
  const isSharp = Math.abs(focusOffset) <= 1;

  const handleSelectMagnification = (mag: 10 | 40 | 100) => {
    setMagnification(mag);
    if (mag === 100 && !hasCompletedDiscovery) {
      setHasCompletedDiscovery(true);
      addLabScenarioXp('omni_lab_microscope', 'Microscope 100x Deep Resolution Lab Simulation Mastered');
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#00F5FF', '#A855F7', '#10B981', '#F59E0B']
        });
      } catch {}
      playCelebrationSound();
      if (onDiscoveryUnlocked) onDiscoveryUnlocked();
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5 h-full">
      {/* LEFT COLUMN: Microscope Controls (32%) */}
      <div className="lg:w-[32%] flex flex-col gap-4 bg-[#0e0426]/80 border border-purple-900/60 rounded-2xl p-4 sm:p-5 shadow-xl backdrop-blur-md overflow-y-auto custom-scrollbar">
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5 mb-2">
            <Layers size={15} />
            <span>1. Select Specimen Slide</span>
          </h3>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedSlide('plant');
                setSelectedOrganelle('nucleus');
              }}
              className={`p-3 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                selectedSlide === 'plant'
                  ? 'bg-gradient-to-r from-emerald-950/90 to-teal-950/90 border-emerald-400 text-white shadow-lg shadow-emerald-950/50'
                  : 'bg-purple-950/40 border-purple-800/40 hover:bg-purple-900/40 text-purple-200'
              }`}
            >
              <div>
                <span className="text-xs font-bold text-emerald-300 block">🌱 Plant Cell (Onion Epidermis)</span>
                <span className="text-[10px] text-slate-300">Cell wall, chloroplasts, central vacuole</span>
              </div>
              {selectedSlide === 'plant' && <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedSlide('animal');
                setSelectedOrganelle('nucleus');
              }}
              className={`p-3 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                selectedSlide === 'animal'
                  ? 'bg-gradient-to-r from-purple-950/90 to-indigo-950/90 border-purple-400 text-white shadow-lg shadow-purple-950/50'
                  : 'bg-purple-950/40 border-purple-800/40 hover:bg-purple-900/40 text-purple-200'
              }`}
            >
              <div>
                <span className="text-xs font-bold text-purple-300 block">🔬 Animal Cell (Cheek Epithelium)</span>
                <span className="text-[10px] text-slate-300">Plasma membrane, lysosomes, centrioles</span>
              </div>
              {selectedSlide === 'animal' && <CheckCircle2 size={16} className="text-purple-400 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedSlide('blood');
                setSelectedOrganelle('erythrocyte');
              }}
              className={`p-3 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                selectedSlide === 'blood'
                  ? 'bg-gradient-to-r from-rose-950/90 to-red-950/90 border-rose-400 text-white shadow-lg shadow-rose-950/50'
                  : 'bg-purple-950/40 border-purple-800/40 hover:bg-purple-900/40 text-purple-200'
              }`}
            >
              <div>
                <span className="text-xs font-bold text-rose-300 block">🩸 Human Blood Smear</span>
                <span className="text-[10px] text-slate-300">Erythrocytes & Leukocytes</span>
              </div>
              {selectedSlide === 'blood' && <CheckCircle2 size={16} className="text-rose-400 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedSlide('pond');
                setSelectedOrganelle('amoeba_pseudopod');
              }}
              className={`p-3 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                selectedSlide === 'pond'
                  ? 'bg-gradient-to-r from-cyan-950/90 to-blue-950/90 border-cyan-400 text-white shadow-lg shadow-cyan-950/50'
                  : 'bg-purple-950/40 border-purple-800/40 hover:bg-purple-900/40 text-purple-200'
              }`}
            >
              <div>
                <span className="text-xs font-bold text-cyan-300 block">💧 Living Pond Water</span>
                <span className="text-[10px] text-slate-300">Amoeba proteus & Paramecium cilia</span>
              </div>
              {selectedSlide === 'pond' && <CheckCircle2 size={16} className="text-cyan-400 shrink-0" />}
            </button>
          </div>
        </div>

        {/* Magnification Turret */}
        <div className="pt-2 border-t border-purple-900/50">
          <h3 className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center justify-between mb-2">
            <span>2. Objective Lens Turret</span>
            <span className="text-[10px] font-bold text-amber-300 px-2 py-0.5 bg-amber-950/70 border border-amber-500/40 rounded-full">
              {magnification}x Power
            </span>
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {[
              { mag: 10 as const, label: '10x', sub: 'Scanning' },
              { mag: 40 as const, label: '40x', sub: 'High Dry' },
              { mag: 100 as const, label: '100x', sub: 'Oil Immersion' }
            ].map(({ mag, label, sub }) => (
              <button
                key={mag}
                type="button"
                onClick={() => handleSelectMagnification(mag)}
                className={`py-2.5 px-2 rounded-xl text-center border transition-all cursor-pointer ${
                  magnification === mag
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 border-cyan-300 text-slate-950 font-black shadow-lg shadow-cyan-900/40 scale-102'
                    : 'bg-purple-950/40 border-purple-800/40 hover:bg-purple-900/50 text-purple-300'
                }`}
              >
                <div className="text-sm font-extrabold">{label}</div>
                <div className="text-[9px] opacity-80 uppercase tracking-tight">{sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Fine Focus Knob */}
        <div className="pt-2 border-t border-purple-900/50 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-200">3. Fine Focus Adjustment</span>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${isSharp ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50' : 'bg-rose-950 text-rose-300 border border-rose-500/50'}`}>
              {isSharp ? '✨ In Focus (Sharp)' : '⚠️ Out of Focus'}
            </span>
          </div>
          <input
            type="range"
            min="-5"
            max="5"
            step="1"
            value={focusOffset}
            onChange={(e) => setFocusOffset(Number(e.target.value))}
            className="w-full h-2 bg-purple-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <div className="flex justify-between text-[9px] text-purple-400 font-mono">
            <span>-5 (Blurry)</span>
            <button
              type="button"
              onClick={() => setFocusOffset(0)}
              className="text-cyan-300 hover:underline font-bold"
            >
              [Auto-Focus Center]
            </button>
            <span>+5 (Blurry)</span>
          </div>
        </div>

        {/* Illumination & Staining Dye */}
        <div className="pt-2 border-t border-purple-900/50 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-200">4. Condenser Light Brightness</span>
            <span className="text-[10px] font-mono text-cyan-300">{brightness}%</span>
          </div>
          <input
            type="range"
            min="40"
            max="160"
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
            className="w-full h-2 bg-purple-950 rounded-lg appearance-none cursor-pointer accent-amber-400"
          />

          <div className="pt-1">
            <span className="text-xs font-bold text-purple-200 block mb-1.5">5. Chemical Dye / Contrast</span>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'none' as const, label: 'Unstained', color: 'text-slate-300' },
                { id: 'iodine' as const, label: 'Methylene / Iodine', color: 'text-blue-300' },
                { id: 'fluorescent' as const, label: 'Fluorescent Dye', color: 'text-emerald-300' }
              ].map((stain) => (
                <button
                  key={stain.id}
                  type="button"
                  onClick={() => setActiveStain(stain.id)}
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                    activeStain === stain.id
                      ? 'bg-purple-600 border-purple-300 text-white shadow'
                      : 'bg-purple-950/50 border-purple-800/40 text-purple-300 hover:bg-purple-900/50'
                  }`}
                >
                  <span className={stain.color}>{stain.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Center Eyepiece Viewport (68%) */}
      <div className="lg:w-[68%] flex flex-col justify-between bg-[#060212] border border-purple-900/50 rounded-2xl p-4 sm:p-5 relative overflow-hidden">
        {/* Top Viewport Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 z-10">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            <h4 className="text-xs font-black uppercase tracking-wider text-cyan-200">
              Field of View: {selectedSlide === 'plant' ? 'Plant Cell (Onion Epidermis)' : selectedSlide === 'animal' ? 'Animal Cell (Cheek Epithelium)' : selectedSlide === 'blood' ? 'Human Blood Smear' : 'Living Pond Biosphere'} ({magnification}x)
            </h4>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-mono text-[10px]">
              Scale: {magnification === 10 ? '100 µm' : magnification === 40 ? '25 µm' : '5 µm'}
            </span>
          </div>
        </div>

        {/* THE CIRCULAR EYEPIECE CONTAINER */}
        <div className="my-auto py-3 flex items-center justify-center relative">
          {/* Eyepiece Outer Housing */}
          <div className="w-72 h-72 sm:w-84 sm:h-84 md:w-96 md:h-96 rounded-full border-8 border-[#12082b] shadow-[0_0_60px_rgba(0,245,255,0.25)] relative overflow-hidden bg-black flex items-center justify-center">
            {/* Specimen Slide SVG Visualizer */}
            <div
              className="w-full h-full relative transition-all duration-500"
              style={{
                filter: `blur(${blurAmount}px) brightness(${brightness / 100}) contrast(${activeStain === 'iodine' ? 1.3 : activeStain === 'fluorescent' ? 1.6 : 1.0})`,
                transform: `scale(${magnification === 10 ? 1 : magnification === 40 ? 1.5 : 2.5})`,
                transformOrigin: 'center center'
              }}
            >
              {/* Specimen 1: Authentic Biological Plant Cell SVG */}
              {selectedSlide === 'plant' && (
                <svg viewBox="0 0 400 400" className="w-full h-full">
                  <defs>
                    <linearGradient id="plantWallGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={activeStain === 'fluorescent' ? '#00FF88' : activeStain === 'iodine' ? '#2563EB' : '#10B981'} stopOpacity="0.9" />
                      <stop offset="100%" stopColor={activeStain === 'fluorescent' ? '#10B981' : activeStain === 'iodine' ? '#1E40AF' : '#047857'} stopOpacity="1" />
                    </linearGradient>
                    <radialGradient id="plantCytoGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor={activeStain === 'fluorescent' ? '#064E3B' : activeStain === 'iodine' ? '#1E1B4B' : '#064E3B'} stopOpacity="0.6" />
                      <stop offset="100%" stopColor="#022C22" stopOpacity="0.85" />
                    </radialGradient>
                    <radialGradient id="nucGrad" cx="40%" cy="40%" r="60%">
                      <stop offset="0%" stopColor="#818CF8" />
                      <stop offset="60%" stopColor="#4F46E5" />
                      <stop offset="100%" stopColor="#312E81" />
                    </radialGradient>
                    <radialGradient id="chlorGrad" cx="35%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#4ADE80" />
                      <stop offset="60%" stopColor="#16A34A" />
                      <stop offset="100%" stopColor="#14532D" />
                    </radialGradient>
                  </defs>

                  {/* Hexagonal Biological Plant Cell Wall Outline */}
                  <g className="cursor-pointer" onClick={() => setSelectedOrganelle('cell_wall')}>
                    {/* Primary Outer Wall */}
                    <polygon
                      points="60,60 340,50 370,330 40,340"
                      fill="url(#plantCytoGrad)"
                      stroke="url(#plantWallGrad)"
                      strokeWidth="10"
                      strokeLinejoin="round"
                    />
                    {/* Inner Plasma Membrane Line */}
                    <polygon
                      points="66,66 334,56 364,324 46,334"
                      fill="none"
                      stroke="#34D399"
                      strokeWidth="2"
                      strokeDasharray="4 2"
                    />
                  </g>

                  {/* Enormous Central Vacuole with Tonoplast */}
                  <g className="cursor-pointer" onClick={() => setSelectedOrganelle('vacuole')}>
                    <path
                      d="M 120,110 C 260,90 320,140 310,240 C 300,310 180,310 120,290 C 70,270 60,140 120,110 Z"
                      fill={activeStain === 'fluorescent' ? '#059669' : '#064E3B'}
                      fillOpacity="0.45"
                      stroke="#6EE7B7"
                      strokeWidth="2"
                    />
                    <text x="180" y="210" fill="#A7F3D0" fontSize="10" fontWeight="bold" opacity="0.7">Central Vacuole</text>
                  </g>

                  {/* Nucleus with Double Membrane, Chromatin & Dense Nucleolus */}
                  <g className="cursor-pointer" onClick={() => setSelectedOrganelle('nucleus')}>
                    <circle cx="110" cy="115" r="28" fill="url(#nucGrad)" stroke="#C7D2FE" strokeWidth="2" />
                    {/* Nucleolus */}
                    <circle cx="106" cy="110" r="10" fill="#1E1B4B" stroke="#FBBF24" strokeWidth="1.5" />
                    {/* Coiled Chromatin Fibers */}
                    <path d="M 95 125 Q 115 130 125 120 Q 130 105 118 100" fill="none" stroke="#FDE68A" strokeWidth="1" opacity="0.8" />
                  </g>

                  {/* Chloroplasts with visible Thylakoid Grana Discs */}
                  {[
                    { cx: 70, cy: 220, rot: 25 },
                    { cx: 280, cy: 90, rot: -15 },
                    { cx: 330, cy: 190, rot: 45 },
                    { cx: 260, cy: 300, rot: -30 },
                    { cx: 90, cy: 300, rot: 15 }
                  ].map((ch, idx) => (
                    <g key={idx} transform={`rotate(${ch.rot} ${ch.cx} ${ch.cy})`} className="cursor-pointer" onClick={() => setSelectedOrganelle('chloroplast')}>
                      <ellipse cx={ch.cx} cy={ch.cy} rx="18" ry="10" fill="url(#chlorGrad)" stroke="#86EFAC" strokeWidth="1.5" />
                      {/* Thylakoid stacks */}
                      <line x1={ch.cx - 8} y1={ch.cy - 3} x2={ch.cx - 8} y2={ch.cy + 3} stroke="#BBF7D0" strokeWidth="2" />
                      <line x1={ch.cx} y1={ch.cy - 4} x2={ch.cx} y2={ch.cy + 4} stroke="#BBF7D0" strokeWidth="2" />
                      <line x1={ch.cx + 8} y1={ch.cy - 3} x2={ch.cx + 8} y2={ch.cy + 3} stroke="#BBF7D0" strokeWidth="2" />
                    </g>
                  ))}

                  {/* Mitochondria with Cristae */}
                  {[
                    { cx: 160, cy: 80, rot: 10 },
                    { cx: 320, cy: 260, rot: -40 }
                  ].map((mito, idx) => (
                    <g key={idx} transform={`rotate(${mito.rot} ${mito.cx} ${mito.cy})`} className="cursor-pointer" onClick={() => setSelectedOrganelle('mitochondria')}>
                      <rect x={mito.cx - 14} y={mito.cy - 7} width="28" height="14" rx="7" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.5" />
                      {/* Inner Cristae zigzag */}
                      <path d={`M ${mito.cx - 10} ${mito.cy} Q ${mito.cx - 5} ${mito.cy - 4} ${mito.cx} ${mito.cy} Q ${mito.cx + 5} ${mito.cy + 4} ${mito.cx + 10} ${mito.cy}`} fill="none" stroke="#FEE2E2" strokeWidth="1.5" />
                    </g>
                  ))}

                  {/* Endoplasmic Reticulum & Golgi Dictyosomes */}
                  <g className="cursor-pointer" onClick={() => setSelectedOrganelle('er_ribosomes')}>
                    <path d="M 138 120 Q 155 130 145 145 Q 165 155 150 170" fill="none" stroke="#E9D5FF" strokeWidth="3" strokeLinecap="round" />
                    {/* Ribosome dots */}
                    <circle cx="148" cy="128" r="1.5" fill="#F472B6" />
                    <circle cx="152" cy="148" r="1.5" fill="#F472B6" />
                    <circle cx="156" cy="162" r="1.5" fill="#F472B6" />
                  </g>
                </svg>
              )}

              {/* Specimen 2: Authentic Animal / Human Cheek Cell SVG */}
              {selectedSlide === 'animal' && (
                <svg viewBox="0 0 400 400" className="w-full h-full">
                  <defs>
                    <radialGradient id="animalCytoGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#4C1D95" stopOpacity="0.5" />
                      <stop offset="80%" stopColor="#311042" stopOpacity="0.7" />
                      <stop offset="100%" stopColor="#1E0A2E" stopOpacity="0.9" />
                    </radialGradient>
                    <radialGradient id="animalNucGrad" cx="35%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#A855F7" />
                      <stop offset="50%" stopColor="#7E22CE" />
                      <stop offset="100%" stopColor="#3B0764" />
                    </radialGradient>
                  </defs>

                  {/* Organic Irregular Animal Plasma Membrane */}
                  <g className="cursor-pointer" onClick={() => setSelectedOrganelle('plasma_membrane')}>
                    <path
                      d="M 190,40 C 290,30 360,90 370,190 C 380,280 320,360 210,370 C 110,380 40,310 30,210 C 20,110 90,50 190,40 Z"
                      fill="url(#animalCytoGrad)"
                      stroke="#C084FC"
                      strokeWidth="3"
                    />
                  </g>

                  {/* Spherical Nucleus with Nuclear Pores and Nucleolus */}
                  <g className="cursor-pointer" onClick={() => setSelectedOrganelle('nucleus')}>
                    <circle cx="190" cy="190" r="42" fill="url(#animalNucGrad)" stroke="#E879F9" strokeWidth="2.5" strokeDasharray="14 3" />
                    {/* Dense Nucleolus */}
                    <circle cx="180" cy="180" r="14" fill="#2E0854" stroke="#F59E0B" strokeWidth="2" />
                    {/* Chromatin Threads */}
                    <path d="M 160 205 Q 190 220 210 200 Q 220 180 205 170" fill="none" stroke="#FDE047" strokeWidth="1.2" opacity="0.85" />
                  </g>

                  {/* Centrosome & Centrioles (Perpendicular Rods) */}
                  <g className="cursor-pointer" onClick={() => setSelectedOrganelle('centriole')}>
                    <rect x="235" y="150" width="12" height="4" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
                    <rect x="239" y="146" width="4" height="12" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
                  </g>

                  {/* Lysosomes ("Suicide Bags") */}
                  {[
                    { cx: 120, cy: 110 },
                    { cx: 280, cy: 260 },
                    { cx: 100, cy: 250 }
                  ].map((lyso, idx) => (
                    <g key={idx} className="cursor-pointer" onClick={() => setSelectedOrganelle('lysosome')}>
                      <circle cx={lyso.cx} cy={lyso.cy} r="9" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.5" />
                      <circle cx={lyso.cx - 2} cy={lyso.cy - 2} r="2" fill="#FEF2F2" />
                    </g>
                  ))}

                  {/* Mitochondria ("Powerhouses") */}
                  {[
                    { cx: 100, cy: 170, rot: 30 },
                    { cx: 270, cy: 120, rot: -40 },
                    { cx: 230, cy: 290, rot: 60 }
                  ].map((mito, idx) => (
                    <g key={idx} transform={`rotate(${mito.rot} ${mito.cx} ${mito.cy})`} className="cursor-pointer" onClick={() => setSelectedOrganelle('mitochondria')}>
                      <rect x={mito.cx - 16} y={mito.cy - 8} width="32" height="16" rx="8" fill="#B91C1C" stroke="#F87171" strokeWidth="1.5" />
                      <path d={`M ${mito.cx - 12} ${mito.cy} Q ${mito.cx - 6} ${mito.cy - 5} ${mito.cx} ${mito.cy} Q ${mito.cx + 6} ${mito.cy + 5} ${mito.cx + 12} ${mito.cy}`} fill="none" stroke="#FEE2E2" strokeWidth="1.5" />
                    </g>
                  ))}

                  {/* Golgi Apparatus Cisternae & Secretory Vesicles */}
                  <g className="cursor-pointer" onClick={() => setSelectedOrganelle('golgi_body')}>
                    <path d="M 130 290 Q 160 300 180 280" fill="none" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
                    <path d="M 125 300 Q 160 312 185 292" fill="none" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
                    <path d="M 120 310 Q 160 324 190 304" fill="none" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="195" cy="275" r="3" fill="#7DD3FC" />
                    <circle cx="200" cy="295" r="3.5" fill="#7DD3FC" />
                  </g>
                </svg>
              )}

              {/* Specimen 3: Blood Smear SVG */}
              {selectedSlide === 'blood' && (
                <svg viewBox="0 0 400 400" className="w-full h-full">
                  <defs>
                    <radialGradient id="rbcGrad" cx="35%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#EF4444" />
                      <stop offset="50%" stopColor="#DC2626" />
                      <stop offset="100%" stopColor="#7F1D1D" />
                    </radialGradient>
                    <radialGradient id="wbcGrad" cx="30%" cy="30%" r="70%">
                      <stop offset="0%" stopColor="#C084FC" />
                      <stop offset="70%" stopColor="#7E22CE" />
                      <stop offset="100%" stopColor="#3B0764" />
                    </radialGradient>
                  </defs>

                  {/* Red Blood Cells (Biconcave Discs) */}
                  {[
                    { cx: 80, cy: 90, r: 16 },
                    { cx: 130, cy: 70, r: 15 },
                    { cx: 180, cy: 110, r: 17 },
                    { cx: 240, cy: 80, r: 16 },
                    { cx: 310, cy: 100, r: 15 },
                    { cx: 70, cy: 170, r: 16 },
                    { cx: 130, cy: 190, r: 17 },
                    { cx: 280, cy: 180, r: 16 },
                    { cx: 330, cy: 220, r: 15 },
                    { cx: 90, cy: 260, r: 16 },
                    { cx: 150, cy: 280, r: 15 },
                    { cx: 230, cy: 260, r: 17 },
                    { cx: 300, cy: 290, r: 16 },
                    { cx: 110, cy: 330, r: 16 },
                    { cx: 200, cy: 340, r: 17 },
                    { cx: 270, cy: 350, r: 15 }
                  ].map((rbc, idx) => (
                    <g key={idx} onClick={() => setSelectedOrganelle('erythrocyte')} className="cursor-pointer">
                      <circle cx={rbc.cx} cy={rbc.cy} r={rbc.r} fill="url(#rbcGrad)" stroke="#B91C1C" strokeWidth="1" />
                      {/* Biconcave Center Dimple */}
                      <circle cx={rbc.cx} cy={rbc.cy} r={rbc.r * 0.45} fill="#450A0A" fillOpacity="0.6" />
                    </g>
                  ))}

                  {/* Leukocytes (White Blood Cells with Lobed Nuclei) */}
                  <g onClick={() => setSelectedOrganelle('leukocyte')} className="cursor-pointer">
                    <circle cx="205" cy="185" r="26" fill="url(#wbcGrad)" stroke="#E879F9" strokeWidth="2" />
                    {/* Multi-lobed Neutrophil Nucleus */}
                    <path
                      d="M 195 175 Q 215 170 218 185 Q 220 200 205 198 Q 190 195 195 175 Z"
                      fill="#3B0764"
                      stroke="#A855F7"
                      strokeWidth="1.5"
                    />
                    <circle cx="218" cy="180" r="5" fill="#3B0764" />
                    <circle cx="196" cy="190" r="4.5" fill="#3B0764" />
                  </g>
                </svg>
              )}

              {/* Specimen 4: Living Pond Water SVG */}
              {selectedSlide === 'pond' && (
                <svg viewBox="0 0 400 400" className="w-full h-full">
                  <defs>
                    <radialGradient id="amoebaGrad" cx="40%" cy="40%" r="60%">
                      <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.8" />
                      <stop offset="70%" stopColor="#0284C7" stopOpacity="0.6" />
                      <stop offset="100%" stopColor="#0369A1" stopOpacity="0.4" />
                    </radialGradient>
                    <linearGradient id="paramGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#A855F7" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#6366F1" stopOpacity="0.6" />
                    </linearGradient>
                  </defs>

                  {/* Amoeba with Pseudopods */}
                  <g onClick={() => setSelectedOrganelle('amoeba_pseudopod')} className="cursor-pointer">
                    <path
                      d="M 120 140 C 90 110, 60 160, 80 200 C 60 230, 110 270, 150 250 C 190 270, 230 220, 210 180 C 230 140, 180 110, 150 130 C 135 120, 130 135, 120 140 Z"
                      fill="url(#amoebaGrad)"
                      stroke="#38BDF8"
                      strokeWidth="2"
                    />
                    <circle cx="145" cy="185" r="9" fill="#1E293B" stroke="#00F5FF" strokeWidth="1.5" />
                    <circle cx="120" cy="170" r="5" fill="#0369A1" />
                    <circle cx="165" cy="210" r="6" fill="#0284C7" />
                  </g>

                  {/* Paramecium */}
                  <g onClick={() => setSelectedOrganelle('paramecium_cilia')} className="cursor-pointer">
                    <ellipse cx="280" cy="270" rx="45" ry="20" transform="rotate(-35 280 270)" fill="url(#paramGrad)" stroke="#C084FC" strokeWidth="2" strokeDasharray="3 2" />
                    <circle cx="280" cy="270" r="6" fill="#4C1D95" stroke="#E879F9" strokeWidth="1" />
                    <circle cx="265" cy="260" r="4" fill="#312E81" />
                  </g>

                  {/* Spirulina Algae Spiral */}
                  <path
                    d="M 270 70 Q 300 85 270 100 Q 240 115 270 130 Q 300 145 270 160"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>

            {/* Circular Crosshair Reticle & Micrometer Overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              {/* Concentric rings */}
              <div className="w-[85%] h-[85%] rounded-full border border-cyan-500/20" />
              <div className="w-[50%] h-[50%] rounded-full border border-cyan-500/25" />
              <div className="w-[20%] h-[20%] rounded-full border border-cyan-500/30" />

              {/* Crosshair Lines */}
              <div className="absolute w-full h-[1px] bg-cyan-400/40" />
              <div className="absolute h-full w-[1px] bg-cyan-400/40" />

              {/* Millimeter Ticks along axes */}
              <div className="absolute flex justify-between w-48 text-[7px] text-cyan-400/70 font-mono">
                <span>-2.0</span>
                <span>-1.0</span>
                <span className="opacity-0">0</span>
                <span>+1.0</span>
                <span>+2.0</span>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Organelle Card Popover with Exam Tip */}
        {selectedOrganelle && ORGANELLE_DATA[selectedOrganelle] && (
          <div className="bg-[#140833]/95 border border-cyan-400/60 rounded-xl p-3.5 text-xs shadow-2xl animate-fadeIn z-10">
            <div className="flex items-center justify-between">
              <span className="font-black text-cyan-300 text-sm">
                {ORGANELLE_DATA[selectedOrganelle].name}
              </span>
              <button
                type="button"
                onClick={() => setSelectedOrganelle(null)}
                className="text-purple-400 hover:text-white font-bold text-xs"
              >
                ✕ Close
              </button>
            </div>
            <p className="text-purple-200 mt-1.5 leading-relaxed">{ORGANELLE_DATA[selectedOrganelle].role}</p>
            {ORGANELLE_DATA[selectedOrganelle].examTip && (
              <div className="mt-2 p-2 rounded-lg bg-amber-950/60 border border-amber-500/40 text-amber-200 font-medium">
                💡 {ORGANELLE_DATA[selectedOrganelle].examTip}
              </div>
            )}
            <p className="text-[10px] text-slate-400 mt-1.5 font-mono">{ORGANELLE_DATA[selectedOrganelle].organism}</p>
          </div>
        )}
      </div>
    </div>
  );
};
