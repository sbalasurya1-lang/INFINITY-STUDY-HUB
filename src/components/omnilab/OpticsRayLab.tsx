import React, { useState } from 'react';
import {
  Sparkles,
  Zap,
  Layers,
  CheckCircle2,
  Sun,
  Maximize2,
  Minimize2,
  Trash2,
  Power,
  RotateCcw,
  Sliders,
  HelpCircle,
} from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

type LightSource = 'laser' | 'white';
type OpticalElement = 'none' | 'mirror' | 'prism' | 'convex' | 'concave';

export const OpticsRayLab: React.FC<{
  onDiscoveryUnlocked?: () => void;
}> = ({ onDiscoveryUnlocked }) => {
  const { addLabScenarioXp, playCelebrationSound } = useGamification();
  const [sourceType, setSourceType] = useState<LightSource>('laser');
  const [activeElement, setActiveElement] = useState<OpticalElement>('mirror');
  const [isPowerOn, setIsPowerOn] = useState<boolean>(true);
  const [incidentAngle, setIncidentAngle] = useState<number>(45);
  const [focalLength, setFocalLength] = useState<number>(60);
  const [hasCompletedDiscovery, setHasCompletedDiscovery] = useState<boolean>(false);

  const handleSelectElement = (elemId: OpticalElement) => {
    setActiveElement(elemId);
    if (elemId !== 'none' && !hasCompletedDiscovery) {
      setHasCompletedDiscovery(true);
      addLabScenarioXp('omni_lab_optics', 'Optics & Light Wave Lab Simulation Mastered');
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#EF4444', '#F59E0B', '#10B981', '#00F5FF', '#A855F7'],
        });
      } catch {}
      playCelebrationSound();
      if (onDiscoveryUnlocked) onDiscoveryUnlocked();
    }
  };

  // Scientific calculation values
  const reflectionAngle = incidentAngle;
  const refractionIndex = 1.52; // Crown glass index
  const criticalAngleDeg = 41.8; // arcsin(1/1.52)

  // Geometric ray math for lenses
  const lensCenterX = 335;
  const opticalAxisY = 200;
  const fScaling = focalLength * 2.5; // pixel representation of focal length

  // Convex Lens Convergence calculations
  const convexFocusX = lensCenterX + fScaling;
  // Top ray: from (lensCenterX, 150) through (convexFocusX, 200) to (650, convexTopExitY)
  const convexTopSlope = (opticalAxisY - 150) / fScaling; // positive slope (moving down)
  const convexTopExitY = opticalAxisY + convexTopSlope * (650 - convexFocusX);
  // Bottom ray: from (lensCenterX, 250) through (convexFocusX, 200) to (650, convexBottomExitY)
  const convexBottomSlope = (opticalAxisY - 250) / fScaling; // negative slope (moving up)
  const convexBottomExitY = opticalAxisY + convexBottomSlope * (650 - convexFocusX);

  // Concave Lens Divergence calculations
  // Virtual focal point is on the left: (lensCenterX - fScaling, opticalAxisY)
  const concaveVirtualFocusX = lensCenterX - fScaling;
  // Top ray: enters at (lensCenterX, 150). Line from (concaveVirtualFocusX, 200) through (lensCenterX, 150)
  // Slope = (150 - 200) / (lensCenterX - concaveVirtualFocusX) = -50 / fScaling (negative slope, bends UPWARDS)
  const concaveTopSlope = -50 / fScaling;
  const concaveTopExitY = 150 + concaveTopSlope * (650 - lensCenterX);
  // Bottom ray: enters at (lensCenterX, 250). Line from (concaveVirtualFocusX, 200) through (lensCenterX, 250)
  // Slope = (250 - 200) / (lensCenterX - concaveVirtualFocusX) = +50 / fScaling (positive slope, bends DOWNWARDS)
  const concaveBottomSlope = 50 / fScaling;
  const concaveBottomExitY = 250 + concaveBottomSlope * (650 - lensCenterX);

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full max-h-[calc(100vh-140px)] select-none">
      {/* LEFT COLUMN: Optics Bench Toolbox (30%) */}
      <div className="lg:w-[30%] flex flex-col gap-3.5 bg-[#0e0426]/90 border border-purple-900/60 rounded-2xl p-4 shadow-xl backdrop-blur-md overflow-y-auto max-h-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {/* 1. Light Source Switcher */}
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5 mb-2">
            <Zap size={14} className="text-amber-400" />
            <span>1. Light Emitter</span>
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSourceType('laser')}
              className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                sourceType === 'laser'
                  ? 'border-cyan-400 bg-cyan-500/20 text-white shadow-[0_0_15px_rgba(6,182,212,0.35)] font-bold ring-1 ring-cyan-400/50'
                  : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-purple-200'
              }`}
            >
              <div className="flex items-center space-x-1.5">
                <Zap size={14} className="text-rose-400" />
                <span className="text-xs font-black text-white">Red Laser</span>
              </div>
              <span className="text-[10px] text-slate-300 block mt-1 font-mono">650nm Monochromatic</span>
            </button>

            <button
              type="button"
              onClick={() => setSourceType('white')}
              className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                sourceType === 'white'
                  ? 'border-cyan-400 bg-cyan-500/20 text-white shadow-[0_0_15px_rgba(6,182,212,0.35)] font-bold ring-1 ring-cyan-400/50'
                  : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-purple-200'
              }`}
            >
              <div className="flex items-center space-x-1.5">
                <Sun size={14} className="text-amber-300" />
                <span className="text-xs font-black text-white">White Beam</span>
              </div>
              <span className="text-[10px] text-slate-300 block mt-1 font-mono">Polychromatic (RGB)</span>
            </button>
          </div>
        </div>

        {/* 2. Optical Element Selector */}
        <div className="pt-2 border-t border-purple-900/50">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
              <Layers size={14} className="text-purple-400" />
              <span>2. Optical Element</span>
            </h3>
            <span className="text-[10px] font-mono text-purple-300 bg-purple-950 px-2 py-0.5 rounded-full border border-purple-800">
              Glass n=1.52
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {[
              {
                id: 'mirror' as const,
                title: 'Plane Mirror',
                desc: 'Law of Reflection: θi = θr',
                icon: <Layers size={15} className="text-sky-400" />,
              },
              {
                id: 'prism' as const,
                title: 'Equilateral Prism',
                desc: 'Newtonian Dispersion & Spectrum',
                icon: <Sparkles size={15} className="text-amber-400" />,
              },
              {
                id: 'convex' as const,
                title: 'Double Convex Lens',
                desc: 'Converging Parallel Rays to Focus (F)',
                icon: <Maximize2 size={15} className="text-emerald-400" />,
              },
              {
                id: 'concave' as const,
                title: 'Double Concave Lens',
                desc: "Diverging Rays From Virtual Focus (F')",
                icon: <Minimize2 size={15} className="text-cyan-400" />,
              },
            ].map((elem) => {
              const isActive = activeElement === elem.id;
              return (
                <button
                  key={elem.id}
                  type="button"
                  onClick={() => handleSelectElement(elem.id)}
                  className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                    isActive
                      ? 'border-cyan-400 bg-cyan-500/20 text-white shadow-[0_0_15px_rgba(6,182,212,0.35)] font-bold ring-1 ring-cyan-400/50'
                      : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-purple-200'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className="p-1.5 rounded-lg bg-black/40 flex-shrink-0">
                      {elem.icon}
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-white block truncate">{elem.title}</span>
                      <span className="text-[10px] text-slate-400 block truncate">{elem.desc}</span>
                    </div>
                  </div>
                  {isActive && <CheckCircle2 size={16} className="text-cyan-300 shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Dynamic Parameter Sliders */}
        <div className="pt-2 border-t border-purple-900/50 space-y-3">
          {activeElement === 'mirror' && (
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-purple-200 mb-1">
                <span className="flex items-center gap-1">
                  <Sliders size={12} className="text-cyan-400" />
                  Incident Angle (θi)
                </span>
                <span className="text-cyan-300 font-mono bg-purple-950 px-2 py-0.5 rounded border border-purple-800">
                  {incidentAngle}°
                </span>
              </div>
              <input
                type="range"
                min="15"
                max="75"
                value={incidentAngle}
                onChange={(e) => setIncidentAngle(Number(e.target.value))}
                className="w-full h-2 bg-purple-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
          )}

          {(activeElement === 'convex' || activeElement === 'concave') && (
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-purple-200 mb-1">
                <span className="flex items-center gap-1">
                  <Sliders size={12} className="text-cyan-400" />
                  Focal Length (f)
                </span>
                <span className="text-cyan-300 font-mono bg-purple-950 px-2 py-0.5 rounded border border-purple-800">
                  {focalLength} mm
                </span>
              </div>
              <input
                type="range"
                min="35"
                max="90"
                value={focalLength}
                onChange={(e) => setFocalLength(Number(e.target.value))}
                className="w-full h-2 bg-purple-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
          )}

          {/* 4. Quick Presets */}
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              Quick Setup Presets
            </span>
            <div className="grid grid-cols-2 gap-1.5 text-[10px] font-bold">
              <button
                type="button"
                onClick={() => {
                  setSourceType('laser');
                  setActiveElement('mirror');
                  setIncidentAngle(45);
                  setIsPowerOn(true);
                }}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/40 text-purple-200 hover:text-white transition flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>90° Reflection</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceType('white');
                  setActiveElement('prism');
                  setIsPowerOn(true);
                }}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/40 text-purple-200 hover:text-white transition flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Rainbow Prism</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceType('laser');
                  setActiveElement('convex');
                  setFocalLength(60);
                  setIsPowerOn(true);
                }}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/40 text-purple-200 hover:text-white transition flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Convex Focus</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceType('laser');
                  setActiveElement('concave');
                  setFocalLength(60);
                  setIsPowerOn(true);
                }}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/40 text-purple-200 hover:text-white transition flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Concave Diverge</span>
              </button>
            </div>
          </div>

          {/* 5. Power & Clear Actions */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsPowerOn(!isPowerOn)}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5 ${
                isPowerOn
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/50'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/50'
              }`}
            >
              <Power size={14} />
              <span>{isPowerOn ? 'Beam: ON' : 'Beam: OFF'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveElement('none');
                setIsPowerOn(false);
              }}
              className="py-2.5 px-3 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-purple-300 hover:text-white border border-white/10 hover:border-white/20 transition flex items-center gap-1 cursor-pointer"
              title="Clear Optical Bench"
            >
              <Trash2 size={14} />
              <span>Clear</span>
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Center Ray Sandbox Grid (70%) */}
      <div className="lg:w-[70%] flex flex-col justify-between bg-[#04010d] border border-cyan-500/30 rounded-2xl p-4 sm:p-5 relative overflow-hidden shadow-2xl">
        {/* Top Sandbox Telemetry Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 z-10">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h4 className="text-xs font-black uppercase tracking-wider text-cyan-300">
              Interactive Ray Workbench:{' '}
              {activeElement === 'mirror'
                ? 'Law of Reflection (θi = θr)'
                : activeElement === 'prism'
                ? "Snell's Law & Newtonian Dispersion"
                : activeElement === 'convex'
                ? 'Double Convex Lens (Converging Optics)'
                : activeElement === 'concave'
                ? 'Double Concave Lens (Diverging Optics)'
                : 'Free Emitter Bench'}
            </h4>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-200 font-mono text-[10px]">
              Critical Angle: {criticalAngleDeg}°
            </span>
          </div>
        </div>

        {/* THE INTERACTIVE BLUEPRINT SVG CANVAS */}
        <div
          onClick={() => {
            if (!isPowerOn) setIsPowerOn(true);
          }}
          className="my-auto py-2 w-full h-[320px] sm:h-[400px] relative rounded-xl border border-purple-900/40 bg-[#070216] overflow-hidden flex items-center justify-center cursor-crosshair"
          title="Interactive Optics Stage: Click to activate emitter"
        >
          {/* Blueprint Grid Background Pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(#1e1145_1px,transparent_1px)] [background-size:20px_20px] opacity-70" />

          <svg viewBox="0 0 700 400" className="w-full h-full relative z-10">
            <defs>
              {/* Glow Filters */}
              <filter id="laserGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="whiteGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Rainbow Spectrum Gradient for Prism */}
              <linearGradient id="spectrumGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#EF4444" />
                <stop offset="16%" stopColor="#F97316" />
                <stop offset="33%" stopColor="#EAB308" />
                <stop offset="50%" stopColor="#22C55E" />
                <stop offset="66%" stopColor="#06B6D4" />
                <stop offset="83%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#A855F7" />
              </linearGradient>

              {/* Mirror Glass Gradient */}
              <linearGradient id="mirrorGlass" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#0284C7" stopOpacity="0.3" />
              </linearGradient>

              {/* Lens Glass Gradient */}
              <linearGradient id="lensGlass" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#A855F7" stopOpacity="0.35" />
                <stop offset="50%" stopColor="#00F5FF" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#A855F7" stopOpacity="0.35" />
              </linearGradient>
            </defs>

            {/* LIGHT SOURCE EMITTER APPARATUS (LEFT SIDE) */}
            <g
              transform="translate(40, 180)"
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setIsPowerOn(!isPowerOn);
              }}
            >
              <rect x="0" y="0" width="60" height="40" rx="6" fill="#1E123D" stroke="#00F5FF" strokeWidth="2" />
              <rect x="55" y="10" width="15" height="20" rx="3" fill="#3B0764" stroke="#A855F7" strokeWidth="1.5" />
              <circle
                cx="25"
                cy="20"
                r="6"
                fill={isPowerOn ? (sourceType === 'laser' ? '#EF4444' : '#FFFFFF') : '#4B5563'}
                className={isPowerOn ? 'animate-pulse' : ''}
              />
              <text x="5" y="-8" fill="#00F5FF" fontSize="10" fontWeight="bold" fontFamily="monospace">
                EMITTER ({sourceType === 'laser' ? '650nm' : 'RGB'})
              </text>
            </g>

            {/* SCENARIO 1: PLANE MIRROR (REFLECTION) */}
            {activeElement === 'mirror' && (
              <g>
                {/* Mirror Element (Center) */}
                <g transform="translate(350, 200) rotate(45)">
                  <rect x="-8" y="-90" width="16" height="180" rx="4" fill="url(#mirrorGlass)" stroke="#38BDF8" strokeWidth="2" />
                  {/* Silver backing */}
                  <line x1="8" y1="-90" x2="8" y2="90" stroke="#94A3B8" strokeWidth="3" strokeDasharray="3 3" />
                  <text x="18" y="0" fill="#38BDF8" fontSize="10" fontWeight="bold">
                    Plane Mirror
                  </text>
                </g>

                {/* Normal line */}
                <line x1="280" y1="130" x2="420" y2="270" stroke="#A855F7" strokeWidth="1" strokeDasharray="4 4" />
                <text x="425" y="275" fill="#A855F7" fontSize="9" fontFamily="monospace">
                  Normal (N)
                </text>

                {/* Light Ray Emission */}
                {isPowerOn && (
                  <>
                    {/* Incoming Ray */}
                    <line
                      x1="110"
                      y1="200"
                      x2="350"
                      y2="200"
                      stroke={sourceType === 'laser' ? '#EF4444' : '#FFFFFF'}
                      strokeWidth={sourceType === 'laser' ? '3.5' : '4.5'}
                      filter={sourceType === 'laser' ? 'url(#laserGlow)' : 'url(#whiteGlow)'}
                    />
                    {/* Direction Arrow */}
                    <polygon points="230,195 245,200 230,205" fill={sourceType === 'laser' ? '#EF4444' : '#FFFFFF'} />

                    {/* Reflected Ray at 90 deg */}
                    <line
                      x1="350"
                      y1="200"
                      x2="350"
                      y2="40"
                      stroke={sourceType === 'laser' ? '#EF4444' : '#FFFFFF'}
                      strokeWidth={sourceType === 'laser' ? '3.5' : '4.5'}
                      filter={sourceType === 'laser' ? 'url(#laserGlow)' : 'url(#whiteGlow)'}
                    />
                    <polygon points="345,120 350,105 355,120" fill={sourceType === 'laser' ? '#EF4444' : '#FFFFFF'} />

                    {/* Angle Badges */}
                    <text x="270" y="185" fill="#00F5FF" fontSize="11" fontWeight="bold">
                      θi = {reflectionAngle}°
                    </text>
                    <text x="365" y="130" fill="#00F5FF" fontSize="11" fontWeight="bold">
                      θr = {reflectionAngle}°
                    </text>
                  </>
                )}
              </g>
            )}

            {/* SCENARIO 2: EQUILATERAL PRISM (DISPERSION) */}
            {activeElement === 'prism' && (
              <g>
                {/* Triangular Glass Prism */}
                <polygon
                  points="340,90 260,270 420,270"
                  fill="url(#mirrorGlass)"
                  stroke="#A855F7"
                  strokeWidth="2.5"
                  opacity="0.9"
                />
                <text x="310" y="240" fill="#C084FC" fontSize="11" fontWeight="bold">
                  Glass Prism (n=1.52)
                </text>

                {isPowerOn && (
                  <>
                    {/* Incoming Light Ray */}
                    <line
                      x1="110"
                      y1="200"
                      x2="295"
                      y2="200"
                      stroke={sourceType === 'laser' ? '#EF4444' : '#FFFFFF'}
                      strokeWidth="4"
                      filter={sourceType === 'laser' ? 'url(#laserGlow)' : 'url(#whiteGlow)'}
                    />

                    {sourceType === 'white' ? (
                      <>
                        {/* Internal Refraction Ray Fan */}
                        <line x1="295" y1="200" x2="365" y2="185" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.8" />
                        <line x1="295" y1="200" x2="370" y2="205" stroke="#A855F7" strokeWidth="2.5" opacity="0.8" />

                        {/* Exiting 7-Color Rainbow Fan Triangle */}
                        <polygon
                          points="365,185 370,205 650,310 650,110"
                          fill="url(#spectrumGradient)"
                          opacity="0.85"
                        />

                        {/* Individual Color Label Ticks */}
                        <text x="655" y="125" fill="#EF4444" fontSize="9" fontWeight="bold">
                          Red (700nm - Least Refracted)
                        </text>
                        <text x="655" y="160" fill="#F97316" fontSize="9" fontWeight="bold">
                          Orange
                        </text>
                        <text x="655" y="190" fill="#EAB308" fontSize="9" fontWeight="bold">
                          Yellow
                        </text>
                        <text x="655" y="220" fill="#22C55E" fontSize="9" fontWeight="bold">
                          Green
                        </text>
                        <text x="655" y="250" fill="#06B6D4" fontSize="9" fontWeight="bold">
                          Cyan
                        </text>
                        <text x="655" y="280" fill="#3B82F6" fontSize="9" fontWeight="bold">
                          Blue
                        </text>
                        <text x="655" y="310" fill="#A855F7" fontSize="9" fontWeight="bold">
                          Violet (400nm - Most Refracted)
                        </text>
                      </>
                    ) : (
                      <>
                        {/* Monochromatic Red Laser Dispersion (Single beam bends) */}
                        <line x1="295" y1="200" x2="365" y2="188" stroke="#EF4444" strokeWidth="3" filter="url(#laserGlow)" />
                        <line x1="365" y1="188" x2="650" y2="140" stroke="#EF4444" strokeWidth="3.5" filter="url(#laserGlow)" />
                        <text x="500" y="130" fill="#EF4444" fontSize="10" fontWeight="bold">
                          Refracted Laser (λ = 650nm)
                        </text>
                      </>
                    )}
                  </>
                )}
              </g>
            )}

            {/* SCENARIO 3: CONVEX LENS (CONVERGENCE) */}
            {activeElement === 'convex' && (
              <g>
                {/* Principal Optical Axis */}
                <line x1="50" y1={opticalAxisY} x2="660" y2={opticalAxisY} stroke="#6B21A8" strokeWidth="1.5" strokeDasharray="4 4" />

                {/* Double Convex Lens Shape (Thick in middle, tapered on ends) */}
                <path
                  d="M 335 90 Q 355 200 335 310 Q 315 200 335 90 Z"
                  fill="url(#lensGlass)"
                  stroke="#00F5FF"
                  strokeWidth="2"
                />
                {/* Lens vertical aperture line */}
                <line x1="335" y1="75" x2="335" y2="325" stroke="#00F5FF" strokeWidth="1" strokeDasharray="3 3" />
                <text x="270" y="70" fill="#00F5FF" fontSize="11" fontWeight="bold">
                  Double Convex Lens (Converging)
                </text>

                {/* Real Focus point on the right (F) */}
                <circle cx={convexFocusX} cy={opticalAxisY} r="4.5" fill="#F59E0B" filter="url(#laserGlow)" />
                <text x={convexFocusX - 10} y={opticalAxisY + 22} fill="#F59E0B" fontSize="11" fontWeight="bold">
                  F (+{focalLength}mm)
                </text>

                {/* Real 2F point */}
                <circle cx={lensCenterX + fScaling * 2} cy={opticalAxisY} r="3" fill="#A855F7" />
                <text x={lensCenterX + fScaling * 2 - 8} y={opticalAxisY + 20} fill="#A855F7" fontSize="10">
                  2F
                </text>

                {/* Left side focal point F' */}
                <circle cx={lensCenterX - fScaling} cy={opticalAxisY} r="3" fill="#A855F7" />
                <text x={lensCenterX - fScaling - 6} y={opticalAxisY + 20} fill="#A855F7" fontSize="10">
                  F'
                </text>

                {isPowerOn && (
                  <>
                    {/* Top Parallel Ray -> Converges through F to the right */}
                    <line x1="110" y1="150" x2={lensCenterX} y2="150" stroke="#EF4444" strokeWidth="2.5" filter="url(#laserGlow)" />
                    <line x1={lensCenterX} y1="150" x2="650" y2={convexTopExitY} stroke="#EF4444" strokeWidth="2.5" filter="url(#laserGlow)" />
                    <polygon points={`${lensCenterX + 40},${150 + convexTopSlope * 40 - 4} ${lensCenterX + 55},${150 + convexTopSlope * 55} ${lensCenterX + 40},${150 + convexTopSlope * 40 + 4}`} fill="#EF4444" />

                    {/* Central Principal Ray -> Passes undeviated */}
                    <line x1="110" y1={opticalAxisY} x2="650" y2={opticalAxisY} stroke="#EF4444" strokeWidth="3" filter="url(#laserGlow)" />

                    {/* Bottom Parallel Ray -> Converges through F to the right */}
                    <line x1="110" y1="250" x2={lensCenterX} y2="250" stroke="#EF4444" strokeWidth="2.5" filter="url(#laserGlow)" />
                    <line x1={lensCenterX} y1="250" x2="650" y2={convexBottomExitY} stroke="#EF4444" strokeWidth="2.5" filter="url(#laserGlow)" />
                    <polygon points={`${lensCenterX + 40},${250 + convexBottomSlope * 40 - 4} ${lensCenterX + 55},${250 + convexBottomSlope * 55} ${lensCenterX + 40},${250 + convexBottomSlope * 40 + 4}`} fill="#EF4444" />
                  </>
                )}
              </g>
            )}

            {/* SCENARIO 4: CONCAVE LENS (DIVERGENCE) - PHYSICALLY ACCURATE */}
            {activeElement === 'concave' && (
              <g>
                {/* Principal Optical Axis */}
                <line x1="50" y1={opticalAxisY} x2="660" y2={opticalAxisY} stroke="#6B21A8" strokeWidth="1.5" strokeDasharray="4 4" />

                {/* Double Concave Lens Shape (Thin in middle, curved hourglass edges) */}
                <path
                  d="M 325 90 Q 338 200 325 310 L 345 310 Q 332 200 345 90 Z"
                  fill="url(#lensGlass)"
                  stroke="#00F5FF"
                  strokeWidth="2"
                />
                {/* Lens vertical aperture line */}
                <line x1="335" y1="75" x2="335" y2="325" stroke="#00F5FF" strokeWidth="1" strokeDasharray="3 3" />
                <text x="270" y="70" fill="#00F5FF" fontSize="11" fontWeight="bold">
                  Double Concave Lens (Diverging)
                </text>

                {/* Virtual Focal Point on the LEFT (F') */}
                <circle cx={concaveVirtualFocusX} cy={opticalAxisY} r="4.5" fill="#F59E0B" filter="url(#laserGlow)" />
                <text x={concaveVirtualFocusX - 18} y={opticalAxisY + 22} fill="#F59E0B" fontSize="11" fontWeight="bold">
                  F' (-{focalLength}mm)
                </text>

                {/* Virtual 2F' point */}
                <circle cx={lensCenterX - fScaling * 2} cy={opticalAxisY} r="3" fill="#A855F7" />
                <text x={lensCenterX - fScaling * 2 - 8} y={opticalAxisY + 20} fill="#A855F7" fontSize="10">
                  2F'
                </text>

                {/* Right side symmetry point F */}
                <circle cx={lensCenterX + fScaling} cy={opticalAxisY} r="3" fill="#A855F7" />
                <text x={lensCenterX + fScaling - 4} y={opticalAxisY + 20} fill="#A855F7" fontSize="10">
                  F
                </text>

                {isPowerOn && (
                  <>
                    {/* Top Parallel Ray -> DIVERGES upwards away from axis */}
                    <line x1="110" y1="150" x2={lensCenterX} y2="150" stroke="#EF4444" strokeWidth="2.5" filter="url(#laserGlow)" />
                    {/* Exiting diverging ray spreading outward */}
                    <line x1={lensCenterX} y1="150" x2="650" y2={concaveTopExitY} stroke="#EF4444" strokeWidth="2.5" filter="url(#laserGlow)" />
                    {/* Dashed Virtual Back-Trace to Virtual Focus F' */}
                    <line
                      x1={lensCenterX}
                      y1="150"
                      x2={concaveVirtualFocusX}
                      y2={opticalAxisY}
                      stroke="#F59E0B"
                      strokeWidth="1.8"
                      strokeDasharray="4 4"
                      opacity="0.9"
                    />

                    {/* Central Principal Ray -> Passes through undeviated */}
                    <line x1="110" y1={opticalAxisY} x2="650" y2={opticalAxisY} stroke="#EF4444" strokeWidth="3" filter="url(#laserGlow)" />

                    {/* Bottom Parallel Ray -> DIVERGES downwards away from axis */}
                    <line x1="110" y1="250" x2={lensCenterX} y2="250" stroke="#EF4444" strokeWidth="2.5" filter="url(#laserGlow)" />
                    {/* Exiting diverging ray spreading outward */}
                    <line x1={lensCenterX} y1="250" x2="650" y2={concaveBottomExitY} stroke="#EF4444" strokeWidth="2.5" filter="url(#laserGlow)" />
                    {/* Dashed Virtual Back-Trace to Virtual Focus F' */}
                    <line
                      x1={lensCenterX}
                      y1="250"
                      x2={concaveVirtualFocusX}
                      y2={opticalAxisY}
                      stroke="#F59E0B"
                      strokeWidth="1.8"
                      strokeDasharray="4 4"
                      opacity="0.9"
                    />
                  </>
                )}
              </g>
            )}

            {/* No element on bench */}
            {activeElement === 'none' && isPowerOn && (
              <line
                x1="110"
                y1="200"
                x2="660"
                y2="200"
                stroke={sourceType === 'laser' ? '#EF4444' : '#FFFFFF'}
                strokeWidth={sourceType === 'laser' ? '3.5' : '4.5'}
                filter={sourceType === 'laser' ? 'url(#laserGlow)' : 'url(#whiteGlow)'}
              />
            )}
          </svg>
        </div>

        {/* Real-Time Mathematical Insight Box */}
        <div className="bg-[#12072e]/90 border border-purple-800/60 rounded-xl p-3 text-xs shadow-lg z-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-cyan-300 flex items-center gap-1.5">
              {activeElement === 'mirror' && '📐 Law of Reflection: Angle of Incidence (θi) = Angle of Reflection (θr)'}
              {activeElement === 'prism' && "🌈 Snell's Law: n₁·sin(θ₁) = n₂·sin(θ₂). Violet bends highest due to shortest wavelength."}
              {activeElement === 'convex' && '🔍 Lens Formula: 1/f = 1/v - 1/u. Real, inverted focal point at F on the right.'}
              {activeElement === 'concave' && "🔎 Diverging Optics: Rays spread outward; virtual focal point F' is formed on incoming side."}
              {activeElement === 'none' && '⚡ Straight Line Propagation of Light in Homogeneous Vacuum / Air'}
            </span>
            <span className="text-[10px] font-mono text-amber-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800">
              {activeElement === 'mirror' && `θi = ${reflectionAngle}° | θr = ${reflectionAngle}°`}
              {activeElement === 'prism' && `n(glass) = ${refractionIndex} | θ_crit = ${criticalAngleDeg}°`}
              {activeElement === 'convex' && `f = +${focalLength} mm (Real Focus)`}
              {activeElement === 'concave' && `f = -${focalLength} mm (Virtual Focus)`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
