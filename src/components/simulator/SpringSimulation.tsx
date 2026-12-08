import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Sliders, Gauge } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

export const SpringSimulation: React.FC = () => {
  const { addXP, playCelebrationSound } = useGamification();

  const [springK, setSpringK] = useState<number>(50); // N/m (10 to 150)
  const [mass, setMass] = useState<number>(1.5); // kg (0.5 to 5.0)
  const [initialDisplacement, setInitialDisplacement] = useState<number>(0.8); // meters (-1.5 to 1.5)
  const [damping, setDamping] = useState<number>(0.05); // damping factor

  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [time, setTime] = useState<number>(0);

  const animRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Physics formulas
  const omega = Math.sqrt(springK / mass); // rad/s
  const period = 2 * Math.PI * Math.sqrt(mass / springK); // seconds
  const frequency = 1 / period; // Hz

  // Displacement x(t) = x0 * exp(-damping * t) * cos(omega * t)
  const currentDisplacement = initialDisplacement * Math.exp(-damping * time) * Math.cos(omega * time);
  const restoringForce = -springK * currentDisplacement;
  const potentialEnergy = 0.5 * springK * currentDisplacement * currentDisplacement;
  const maxEnergy = 0.5 * springK * initialDisplacement * initialDisplacement;
  const kineticEnergy = Math.max(0, maxEnergy - potentialEnergy);

  useEffect(() => {
    const loop = (now: number) => {
      if (lastTimeRef.current !== null && isRunning) {
        const dt = (now - lastTimeRef.current) / 1000;
        setTime((prev) => prev + dt);
      }
      lastTimeRef.current = now;
      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isRunning]);

  const handleToggleRun = () => {
    const nextRunning = !isRunning;
    setIsRunning(nextRunning);
    if (nextRunning) {
      const awarded = addXP(3, 'sim_spring_oscillation:🌀 Spring Hooke\'s Law Oscillator Completed (+3 XP)');
      if (awarded) {
        try {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#38bdf8', '#6784e5', '#ec4899', '#f59e0b'],
          });
        } catch {}
        playCelebrationSound();
      }
    }
  };

  const handleReset = () => {
    setTime(0);
    setIsRunning(false);
  };

  // SVG Geometry
  // Wall at x = 30, Mass block equilibrium at x = 200
  // Visual position of block = 200 + currentDisplacement * 70
  const wallX = 30;
  const blockEquilibriumX = 220;
  const blockX = blockEquilibriumX + currentDisplacement * 65;
  const blockWidth = 50 + (mass / 5.0) * 25;
  const blockHeight = 50 + (mass / 5.0) * 25;
  const blockY = 160 - blockHeight / 2;

  // Spring coils generation
  const coils = 12;
  const springLength = blockX - wallX;
  const coilSpacing = springLength / (coils + 2);
  let springPath = `M ${wallX} 160 L ${wallX + coilSpacing} 160`;
  for (let i = 1; i <= coils; i++) {
    const x = wallX + coilSpacing * (i + 0.5);
    const y = i % 2 === 1 ? 135 : 185;
    springPath += ` L ${x} ${y}`;
  }
  springPath += ` L ${blockX} 160`;

  return (
    <div className="w-full h-full flex flex-col space-y-4 animate-in fade-in duration-300">
      {/* Simulation Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gradient-to-r from-purple-950/70 via-[#0b122a] to-cyan-950/70 border border-cyan-500/30 rounded-2xl p-4 shadow-xl gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-black uppercase tracking-wider bg-cyan-500/20 text-cyan-300 px-2.5 py-0.5 rounded-full border border-cyan-400/30">
              Hooke's Law & Oscillations
            </span>
            <span className="text-xs text-purple-300 font-bold">F = -kx • E = ½kx²</span>
          </div>
          <h2 className="text-lg font-black text-white mt-1 flex items-center space-x-2">
            <span>🌀 Mass-Spring Harmonic Oscillator</span>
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
            <span>{isRunning ? 'Pause Oscillation' : 'Release & Oscillate (+3 XP)'}</span>
          </button>

          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-purple-900/40 hover:bg-purple-800/60 border border-purple-600/40 text-purple-200 transition cursor-pointer"
            title="Reset Position"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        {/* Canvas (7 Cols) */}
        <div className="lg:col-span-7 bg-[#04060f] border border-purple-900/60 rounded-2xl p-4 flex flex-col items-center justify-center relative overflow-hidden shadow-inner min-h-[340px]">
          <div className="absolute inset-0 bg-[radial-gradient(#1e103f_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

          {/* SVG Visualizer */}
          <svg viewBox="0 0 420 280" className="w-full max-h-[260px] select-none">
            {/* Rigid Wall */}
            <rect x="15" y="60" width="15" height="180" fill="#151e3a" stroke="#00f5ff" strokeWidth="2" rx="3" />
            {/* Floor Track */}
            <line x1="20" y1="210" x2="400" y2="210" stroke="#3a57b8" strokeWidth="3" />
            <line x1={blockEquilibriumX + blockWidth / 2} y1="80" x2={blockEquilibriumX + blockWidth / 2} y2="230" stroke="#6784e5" strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />
            <text x={blockEquilibriumX + blockWidth / 2 - 18} y="75" fill="#6784e5" fontSize="10" fontWeight="bold">
              x = 0
            </text>

            {/* Spring Coil */}
            <path d={springPath} fill="none" stroke="#00f5ff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

            {/* Oscillating Block */}
            <rect
              x={blockX}
              y={blockY}
              width={blockWidth}
              height={blockHeight}
              rx="8"
              fill="url(#blockGrad)"
              stroke="#f59e0b"
              strokeWidth="2"
              className="filter drop-shadow-[0_0_12px_rgba(245,158,11,0.5)]"
            />
            <text
              x={blockX + blockWidth / 2}
              y={blockY + blockHeight / 2 + 4}
              fill="#ffffff"
              fontSize="12"
              fontWeight="900"
              textAnchor="middle"
            >
              {mass}kg
            </text>

            {/* Force Vector Arrow */}
            {Math.abs(restoringForce) > 2 && (
              <g>
                <line
                  x1={blockX + blockWidth / 2}
                  y1={blockY - 15}
                  x2={blockX + blockWidth / 2 + (restoringForce > 0 ? 35 : -35)}
                  y2={blockY - 15}
                  stroke="#ef4444"
                  strokeWidth="2.5"
                  markerEnd="url(#arrowRed)"
                />
                <text
                  x={blockX + blockWidth / 2}
                  y={blockY - 22}
                  fill="#ef4444"
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  F = {restoringForce.toFixed(1)} N
                </text>
              </g>
            )}

            <defs>
              <linearGradient id="blockGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>
          </svg>

          {/* Energy Bar */}
          <div className="w-full max-w-sm mt-2 bg-purple-950/80 border border-purple-700/50 rounded-xl p-2.5 backdrop-blur-md">
            <div className="flex justify-between text-[11px] font-bold text-purple-200 mb-1">
              <span className="text-cyan-400">Kinetic (KE): {kineticEnergy.toFixed(2)} J</span>
              <span className="text-amber-400">Elastic (PE): {potentialEnergy.toFixed(2)} J</span>
            </div>
            <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden flex border border-purple-800">
              <div
                className="bg-cyan-400 h-full transition-all duration-75"
                style={{ width: `${maxEnergy > 0 ? (kineticEnergy / maxEnergy) * 100 : 0}%` }}
              />
              <div
                className="bg-amber-400 h-full transition-all duration-75"
                style={{ width: `${maxEnergy > 0 ? (potentialEnergy / maxEnergy) * 100 : 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Controls & Metrics (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-3 justify-between">
          <div className="bg-[#060b1a] border border-purple-900/60 rounded-2xl p-4 space-y-3.5 shadow-lg">
            <div className="flex items-center space-x-1.5 text-xs font-black text-white border-b border-purple-900/50 pb-2">
              <Sliders size={14} className="text-cyan-400" />
              <span>Spring & Mass Controls</span>
            </div>

            {/* Spring Constant Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-purple-200">
                <span>Spring Constant (k):</span>
                <span className="text-cyan-300 font-mono">{springK} N/m</span>
              </div>
              <input
                type="range"
                min="10"
                max="150"
                step="5"
                value={springK}
                onChange={(e) => setSpringK(parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Mass Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-purple-200">
                <span>Block Mass (m):</span>
                <span className="text-amber-300 font-mono">{mass.toFixed(1)} kg</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="5.0"
                step="0.1"
                value={mass}
                onChange={(e) => setMass(parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            {/* Initial Displacement */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-purple-200">
                <span>Initial Stretch (x₀):</span>
                <span className="text-pink-300 font-mono">{initialDisplacement.toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min="-1.2"
                max="1.2"
                step="0.1"
                value={initialDisplacement}
                onChange={(e) => {
                  setInitialDisplacement(parseFloat(e.target.value));
                  setTime(0);
                }}
                className="w-full accent-pink-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Telemetry Output */}
          <div className="bg-[#070d1f] border border-cyan-500/30 rounded-2xl p-4 shadow-lg space-y-2">
            <div className="flex items-center space-x-1.5 text-xs font-black text-cyan-300">
              <Gauge size={14} />
              <span>Oscillation Telemetry</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="bg-purple-950/50 p-2 rounded-xl border border-purple-800/40">
                <span className="text-purple-300 block text-[10px]">Period (T = 2π√(m/k)):</span>
                <span className="text-amber-300 font-bold text-sm">{period.toFixed(2)} s</span>
              </div>
              <div className="bg-purple-950/50 p-2 rounded-xl border border-purple-800/40">
                <span className="text-purple-300 block text-[10px]">Restoring Force (-kx):</span>
                <span className="text-cyan-300 font-bold text-sm">{restoringForce.toFixed(1)} N</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
