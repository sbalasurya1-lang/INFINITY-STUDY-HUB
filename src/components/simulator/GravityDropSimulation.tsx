import React, { useState, useRef, useEffect } from 'react';
import { Play, RotateCcw, Sparkles, Globe, Clock, ArrowDown, Trophy } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

interface Planet {
  id: string;
  name: string;
  gravity: number; // m/s^2
  emoji: string;
  color: string;
  fallDurationMs: number; // calculated visual duration
}

const PLANETS: Planet[] = [
  { id: 'earth', name: 'Earth', gravity: 9.8, emoji: '🌍', color: 'text-emerald-400', fallDurationMs: 1400 },
  { id: 'moon', name: 'Moon', gravity: 1.6, emoji: '🌕', color: 'text-slate-200', fallDurationMs: 3400 },
  { id: 'jupiter', name: 'Jupiter', gravity: 24.7, emoji: '🪐', color: 'text-amber-400', fallDurationMs: 800 },
  { id: 'mars', name: 'Mars', gravity: 3.7, emoji: '🔴', color: 'text-orange-400', fallDurationMs: 2300 },
];

export const GravityDropSimulation: React.FC = () => {
  const { addXP, playCelebrationSound } = useGamification();

  const [selectedPlanetId, setSelectedPlanetId] = useState<string>('earth');
  const [isDropping, setIsDropping] = useState<boolean>(false);
  const [dropProgress, setDropProgress] = useState<number>(0);
  const [elapsedTimeMs, setElapsedTimeMs] = useState<number>(0);
  const [hasCompleted, setHasCompleted] = useState<boolean>(false);

  const planet = PLANETS.find((p) => p.id === selectedPlanetId) || PLANETS[0];

  const animRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  // Height of virtual drop tower: 50 meters
  const towerHeightMeters = 50;
  // Real theoretical fall time: t = sqrt(2 * h / g)
  const theoreticalFallTimeSec = Math.sqrt((2 * towerHeightMeters) / planet.gravity);
  const impactVelocity = planet.gravity * theoreticalFallTimeSec;

  const handleDrop = () => {
    if (isDropping) return;

    if (animRef.current) cancelAnimationFrame(animRef.current);
    setIsDropping(true);
    setDropProgress(0);
    setElapsedTimeMs(0);
    setHasCompleted(false);
    startTimeRef.current = performance.now();

    // Award +3 XP on explicit click (Tiered XP: Simulator)
    const awarded = addXP(3, 'sim_gravity_drop:🍎 Planetary Gravity Drop Lab Completed (+3 XP)');
    if (awarded) {
      try {
        confetti({
          particleCount: 70,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#EF4444', '#10B981', '#F59E0B', '#00F5FF'],
        });
      } catch {}
      playCelebrationSound();
    }

    const duration = planet.fallDurationMs;

    const step = (now: number) => {
      if (!startTimeRef.current) startTimeRef.current = now;
      const elapsed = now - startTimeRef.current;
      const progress = Math.min(1, elapsed / duration);
      // Quadratic motion for realistic acceleration: d = 1/2 * a * t^2 -> progress = t^2
      const quadraticProgress = Math.pow(progress, 2);
      setDropProgress(quadraticProgress);

      const simulatedTimeSec = progress * theoreticalFallTimeSec;
      setElapsedTimeMs(Math.round(simulatedTimeSec * 1000));

      if (progress < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        setIsDropping(false);
        setHasCompleted(true);
        setDropProgress(1);
        setElapsedTimeMs(Math.round(theoreticalFallTimeSec * 1000));
      }
    };

    animRef.current = requestAnimationFrame(step);
  };

  const handleReset = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    setIsDropping(false);
    setDropProgress(0);
    setElapsedTimeMs(0);
    setHasCompleted(false);
  };

  useEffect(() => {
    handleReset();
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [selectedPlanetId]);

  // SVG dimensions
  const svgWidth = 600;
  const svgHeight = 280;
  const topY = 45;
  const bottomY = 225;
  const dropDistance = bottomY - topY;
  const appleCurrentY = topY + dropProgress * dropDistance;

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Top HUD Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-purple-500/20 rounded-lg text-purple-300 text-lg">
            {planet.emoji}
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Planet</span>
            <span className="text-sm font-black text-white">{planet.name}</span>
          </div>
        </div>

        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400">
            <Globe size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Gravity (g)</span>
            <span className="text-base font-black text-cyan-300">{planet.gravity} m/s²</span>
          </div>
        </div>

        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400">
            <Clock size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Fall Timer</span>
            <span className="text-base font-mono font-black text-amber-300">
              {(elapsedTimeMs / 1000).toFixed(2)} s
            </span>
          </div>
        </div>

        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
            <ArrowDown size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Impact Velocity</span>
            <span className="text-base font-black text-emerald-300">{Math.round(impactVelocity)} m/s</span>
          </div>
        </div>
      </div>

      {/* Center 2D SVG Viewport */}
      <div className="relative flex-1 min-h-[260px] bg-[#050916] border border-cyan-500/30 rounded-2xl overflow-hidden shadow-inner flex flex-col justify-center items-center p-2">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full max-h-[300px] select-none">
          <defs>
            <linearGradient id="towerGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1d2d61" />
              <stop offset="100%" stopColor="#131e44" />
            </linearGradient>
            <pattern id="gravGrid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#182652" strokeWidth="0.75" />
            </pattern>
          </defs>

          {/* Background */}
          <rect width={svgWidth} height={svgHeight} fill="#060c1f" />
          <rect width={svgWidth} height={svgHeight} fill="url(#gravGrid)" opacity="0.5" />

          {/* Tower Measurement Ruler on Left */}
          <rect x="120" y="30" width="30" height="205" fill="url(#towerGrad)" stroke="#3b5cc6" strokeWidth="1" rx="4" />
          {/* Ruler Marks */}
          {[0, 10, 20, 30, 40, 50].map((m, idx) => {
            const yPos = 230 - idx * 37;
            return (
              <g key={m}>
                <line x1="140" y1={yPos} x2="150" y2={yPos} stroke="#00F5FF" strokeWidth="1.5" />
                <text x="110" y={yPos + 4} fill="#97abee" fontSize="9" textAnchor="end" fontWeight="bold">
                  {m}m
                </text>
              </g>
            );
          })}

          {/* Drop Track Line */}
          <line x1="300" y1={topY} x2="300" y2={bottomY} stroke="#00F5FF" strokeWidth="2" strokeDasharray="6 4" opacity="0.4" />

          {/* Ground Platform */}
          <rect x="80" y="235" width="440" height="25" fill="#131e44" stroke="#00F5FF" strokeWidth="1.5" rx="4" />
          <text x="300" y="252" fill="#38BDF8" fontSize="11" textAnchor="middle" fontWeight="bold">
            Surface Impact Sensor (0 m)
          </text>

          {/* Falling SVG Apple */}
          <g transform={`translate(300, ${appleCurrentY})`}>
            {/* Apple Glow shadow */}
            <circle cx="0" cy="0" r="14" fill="#EF4444" opacity="0.25" filter="drop-shadow(0 0 8px #ef4444)" />
            {/* Apple Body */}
            <circle cx="-3" cy="2" r="9" fill="#DC2626" />
            <circle cx="3" cy="2" r="9" fill="#EF4444" />
            {/* Apple Stem & Leaf */}
            <path d="M 0,-7 Q 3,-13 6,-14" stroke="#78350F" strokeWidth="2" fill="none" />
            <path d="M 3,-11 Q 8,-13 8,-9 Q 5,-8 3,-11" fill="#22C55E" />
          </g>

          {/* Dropper Arm at top */}
          <rect x="250" y="25" width="100" height="12" fill="#2a4088" stroke="#6d89e5" strokeWidth="1" rx="2" />
          <circle cx="300" cy="31" r="4" fill="#00F5FF" />
          <text x="300" y="20" fill="#91a7ef" fontSize="10" textAnchor="middle" fontWeight="bold">
            Release Platform (50m)
          </text>
        </svg>

        {/* Live Fall Completed Banner */}
        {hasCompleted && !isDropping && (
          <div className="absolute top-3 right-3 bg-purple-950/90 border border-emerald-400 text-white px-3 py-1.5 rounded-xl shadow-lg flex items-center space-x-2 text-xs backdrop-blur-md">
            <Trophy size={14} className="text-amber-400" />
            <span className="font-bold">
              Landed on {planet.name}! Time: {(elapsedTimeMs / 1000).toFixed(2)}s • Velocity: {Math.round(impactVelocity)} m/s
            </span>
          </div>
        )}
      </div>

      {/* Bottom Control Bar */}
      <div className="bg-[#080e22]/90 border border-purple-800/60 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Planet Dropdown Selector */}
        <div className="flex-1 w-full sm:w-auto">
          <label className="text-xs font-bold text-purple-200 block mb-1.5">
            🪐 Select Target Celestial Body
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PLANETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPlanetId(p.id)}
                disabled={isDropping}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                  selectedPlanetId === p.id
                    ? 'bg-purple-800/90 border-cyan-400 text-white shadow-md shadow-cyan-500/20'
                    : 'bg-purple-950/60 border-purple-800/40 text-purple-300 hover:bg-purple-900/60 hover:text-white'
                }`}
              >
                <span>{p.emoji}</span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            disabled={isDropping}
            className="p-3 bg-purple-950/80 hover:bg-purple-900 border border-purple-700/50 rounded-xl text-purple-300 hover:text-white transition cursor-pointer active:scale-95 disabled:opacity-50"
            title="Reset Drop"
          >
            <RotateCcw size={16} />
          </button>

          <button
            type="button"
            onClick={handleDrop}
            disabled={isDropping}
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-emerald-500/30 transition-all flex items-center space-x-2 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <Play size={18} className={isDropping ? 'animate-bounce' : ''} />
            <span>{isDropping ? 'DROPPING...' : 'DROP APPLE 🍎'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
