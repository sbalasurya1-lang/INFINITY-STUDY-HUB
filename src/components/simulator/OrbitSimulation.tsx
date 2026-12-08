import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Sparkles, Sliders, Gauge, Globe } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

export const OrbitSimulation: React.FC = () => {
  const { addXP, playCelebrationSound } = useGamification();

  const [orbitalRadius, setOrbitalRadius] = useState<number>(100); // pixels (50 to 140)
  const [starMassFactor, setStarMassFactor] = useState<number>(1.0); // 0.5 to 2.5
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.0); // 0.5 to 2.0
  const [isRunning, setIsRunning] = useState<boolean>(true);

  const [orbitAngle, setOrbitAngle] = useState<number>(0);
  const animRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Keplerian speed: omega = sqrt(GM / r^3)
  const baseOmega = Math.sqrt((starMassFactor * 4000) / Math.pow(orbitalRadius, 3));
  const angularVelocity = baseOmega * speedMultiplier;
  const orbitalVelocityKms = Math.round(29.8 * Math.sqrt(starMassFactor / (orbitalRadius / 100)));
  const orbitalPeriodYears = (Math.pow(orbitalRadius / 100, 1.5) / Math.sqrt(starMassFactor)).toFixed(2);

  useEffect(() => {
    const loop = (now: number) => {
      if (lastTimeRef.current !== null && isRunning) {
        const dt = (now - lastTimeRef.current) / 1000;
        setOrbitAngle((prev) => (prev + angularVelocity * dt) % (2 * Math.PI));
      }
      lastTimeRef.current = now;
      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [angularVelocity, isRunning]);

  const handleToggleRun = () => {
    const nextRunning = !isRunning;
    setIsRunning(nextRunning);
    if (nextRunning) {
      const awarded = addXP(3, 'sim_orbit_gravity:🪐 2D Planetary Orbital Mechanics Completed (+3 XP)');
      if (awarded) {
        try {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#00f5ff', '#f59e0b', '#ec4899', '#38bdf8'],
          });
        } catch {}
        playCelebrationSound();
      }
    }
  };

  const handleReset = () => {
    setOrbitAngle(0);
    setIsRunning(false);
  };

  const centerX = 200;
  const centerY = 150;
  const planetX = centerX + orbitalRadius * Math.cos(orbitAngle);
  const planetY = centerY + orbitalRadius * Math.sin(orbitAngle);

  return (
    <div className="w-full h-full flex flex-col space-y-4 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gradient-to-r from-purple-950/70 via-[#0b122a] to-cyan-950/70 border border-cyan-500/30 rounded-2xl p-4 shadow-xl gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-black uppercase tracking-wider bg-cyan-500/20 text-cyan-300 px-2.5 py-0.5 rounded-full border border-cyan-400/30">
              Astrophysics & Gravitation
            </span>
            <span className="text-xs text-purple-300 font-bold">Kepler's Laws & Newton's Gravity</span>
          </div>
          <h2 className="text-lg font-black text-white mt-1 flex items-center space-x-2">
            <span>🪐 2D Planetary Orbital Gravity Simulation</span>
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleToggleRun}
            className={`px-4 py-2 rounded-xl font-black text-xs transition flex items-center space-x-1.5 cursor-pointer active:scale-95 shadow-lg ${
              isRunning
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/30'
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 shadow-cyan-500/30'
            }`}
          >
            {isRunning ? <Pause size={15} /> : <Play size={15} />}
            <span>{isRunning ? 'Pause Orbit' : 'Launch Satellite (+3 XP)'}</span>
          </button>

          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-purple-900/40 hover:bg-purple-800/60 border border-purple-600/40 text-purple-200 transition cursor-pointer"
            title="Reset Orbit"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        {/* Canvas (7 Cols) */}
        <div className="lg:col-span-7 bg-[#020409] border border-purple-900/60 rounded-2xl p-4 flex flex-col items-center justify-center relative overflow-hidden shadow-inner min-h-[340px]">
          {/* Starfield backdrop */}
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff_0.8px,transparent_0.8px)] [background-size:24px_24px] opacity-30 pointer-events-none" />

          {/* SVG Visualizer */}
          <svg viewBox="0 0 400 300" className="w-full max-h-[280px] select-none">
            {/* Orbital Path Ellipse/Circle */}
            <circle
              cx={centerX}
              cy={centerY}
              r={orbitalRadius}
              fill="none"
              stroke="#00f5ff"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.5"
            />

            {/* Central Star (Sun) */}
            <circle
              cx={centerX}
              cy={centerY}
              r={18 * Math.sqrt(starMassFactor)}
              fill="url(#sunGrad)"
              className="filter drop-shadow-[0_0_20px_rgba(245,158,11,0.9)]"
            />
            <text x={centerX} y={centerY + 4} fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
              Sun
            </text>

            {/* Centripetal Gravity Vector Arrow */}
            <line
              x1={planetX}
              y1={planetY}
              x2={planetX + (centerX - planetX) * 0.3}
              y2={planetY + (centerY - planetY) * 0.3}
              stroke="#ef4444"
              strokeWidth="2"
              markerEnd="url(#arrowRed)"
            />

            {/* Orbiting Planet */}
            <circle
              cx={planetX}
              cy={planetY}
              r="9"
              fill="url(#planetGrad)"
              stroke="#00f5ff"
              strokeWidth="1.5"
              className="filter drop-shadow-[0_0_8px_rgba(0,245,255,0.8)]"
            />

            <defs>
              <radialGradient id="sunGrad" cx="40%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="40%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </radialGradient>
              <radialGradient id="planetGrad" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="60%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </radialGradient>
            </defs>
          </svg>

          <div className="w-full max-w-sm mt-1 text-center text-[11px] font-mono text-cyan-300 bg-purple-950/70 border border-purple-800/40 rounded-xl p-2">
            🛰️ Orbital Speed: <span className="font-bold text-amber-300">{orbitalVelocityKms} km/s</span> • Period: <span className="font-bold text-pink-300">{orbitalPeriodYears} yrs</span>
          </div>
        </div>

        {/* Sliders & Telemetry (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-3 justify-between">
          <div className="bg-[#060b1a] border border-purple-900/60 rounded-2xl p-4 space-y-3.5 shadow-lg">
            <div className="flex items-center space-x-1.5 text-xs font-black text-white border-b border-purple-900/50 pb-2">
              <Sliders size={14} className="text-cyan-400" />
              <span>Orbital Parameters</span>
            </div>

            {/* Orbit Radius Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-purple-200">
                <span>Semi-Major Axis (r):</span>
                <span className="text-cyan-300 font-mono">{(orbitalRadius / 100).toFixed(2)} AU</span>
              </div>
              <input
                type="range"
                min="50"
                max="140"
                step="2"
                value={orbitalRadius}
                onChange={(e) => setOrbitalRadius(parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Star Mass Factor */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-purple-200">
                <span>Central Star Mass (M):</span>
                <span className="text-amber-300 font-mono">{starMassFactor.toFixed(1)} M☉</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.1"
                value={starMassFactor}
                onChange={(e) => setStarMassFactor(parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Telemetry Output */}
          <div className="bg-[#070d1f] border border-cyan-500/30 rounded-2xl p-4 shadow-lg space-y-2">
            <div className="flex items-center space-x-1.5 text-xs font-black text-cyan-300">
              <Gauge size={14} />
              <span>Gravitational Physics Laws</span>
            </div>
            <div className="text-[10px] text-purple-300 leading-relaxed font-sans bg-purple-950/40 p-2.5 rounded-xl border border-purple-800/40 space-y-1">
              <div>📐 <span className="font-bold text-amber-300">Kepler's 3rd Law:</span> <span className="font-mono">T² ∝ r³ / M</span></div>
              <div>⚡ <span className="font-bold text-cyan-300">Orbital Velocity:</span> <span className="font-mono">v = √(GM / r)</span> (Inner planets orbit much faster than outer gas giants!)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
