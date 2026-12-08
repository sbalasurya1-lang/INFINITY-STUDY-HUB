import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Sparkles, Activity, Gauge, Sliders } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

export const PendulumSimulation: React.FC = () => {
  const { addXP, playCelebrationSound } = useGamification();

  const [length, setLength] = useState<number>(2.0); // meters (0.5 to 4.0)
  const [initialAngleDeg, setInitialAngleDeg] = useState<number>(30); // degrees (5 to 60)
  const [mass, setMass] = useState<number>(1.0); // kg (0.2 to 5.0)
  const [gravity, setGravity] = useState<number>(9.8); // m/s^2 (Earth 9.8, Moon 1.6, Jupiter 24.8)
  const [damping, setDamping] = useState<number>(0.02); // air resistance

  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [time, setTime] = useState<number>(0);

  const animRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Physics calculation
  const omega = Math.sqrt(gravity / length); // rad/s
  const period = 2 * Math.PI * Math.sqrt(length / gravity); // seconds
  const frequency = 1 / period; // Hz

  // Current angle with harmonic decay: theta(t) = theta0 * exp(-damping * t) * cos(omega * t)
  const theta0Rad = (initialAngleDeg * Math.PI) / 180;
  const currentAngleRad = theta0Rad * Math.exp(-damping * time) * Math.cos(omega * time);
  const currentAngleDeg = Math.round((currentAngleRad * 180) / Math.PI);

  // Height and Energy
  const maxH = length * (1 - Math.cos(theta0Rad));
  const currentH = length * (1 - Math.cos(currentAngleRad));
  const potentialEnergy = Math.max(0, mass * gravity * currentH);
  const maxEnergy = mass * gravity * maxH;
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
      const awarded = addXP(3, 'sim_pendulum_swing:⏱️ Simple Harmonic Pendulum Swing Completed (+3 XP)');
      if (awarded) {
        try {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#00f5ff', '#6784e5', '#ec4899', '#f59e0b'],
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

  // SVG Geometry for Pendulum
  // Pivot point at (200, 40)
  const pivotX = 200;
  const pivotY = 40;
  const visualArmLength = 60 + (length / 4.0) * 160; // 60px to 220px
  const bobX = pivotX + visualArmLength * Math.sin(currentAngleRad);
  const bobY = pivotY + visualArmLength * Math.cos(currentAngleRad);
  const bobRadius = 12 + (mass / 5.0) * 12; // 12 to 24px

  return (
    <div className="w-full h-full flex flex-col space-y-4 animate-in fade-in duration-300">
      {/* Simulation Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gradient-to-r from-purple-950/70 via-[#0b122a] to-cyan-950/70 border border-cyan-500/30 rounded-2xl p-4 shadow-xl gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-black uppercase tracking-wider bg-cyan-500/20 text-cyan-300 px-2.5 py-0.5 rounded-full border border-cyan-400/30">
              Simple Harmonic Motion (SHM)
            </span>
            <span className="text-xs text-purple-300 font-bold">Class 11 & Advanced Physics</span>
          </div>
          <h2 className="text-lg font-black text-white mt-1 flex items-center space-x-2">
            <span>⏱️ Simple Harmonic Pendulum Sandbox</span>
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
            <span>{isRunning ? 'Pause Oscillation' : 'Release & Swing (+3 XP)'}</span>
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

      {/* Main Grid: Left Canvas (60%) + Right Controls & Live Readouts (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        {/* SVG Simulation Canvas (7 Cols) */}
        <div className="lg:col-span-7 bg-[#04060f] border border-purple-900/60 rounded-2xl p-4 flex flex-col items-center justify-center relative overflow-hidden shadow-inner min-h-[340px]">
          {/* Subtle Grid Backdrop */}
          <div className="absolute inset-0 bg-[radial-gradient(#1e103f_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

          {/* SVG Visualizer */}
          <svg viewBox="0 0 400 320" className="w-full max-h-[300px] select-none">
            {/* Ceiling Stand */}
            <rect x="140" y="25" width="120" height="12" rx="4" fill="#1b2956" stroke="#00f5ff" strokeWidth="1.5" />
            <circle cx="200" cy="40" r="5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />

            {/* Equilibrium Vertical Reference Line */}
            <line x1="200" y1="40" x2="200" y2="280" stroke="#6784e5" strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />

            {/* Arc Path Trail */}
            <path
              d={`M ${pivotX - visualArmLength * Math.sin(theta0Rad)} ${pivotY + visualArmLength * Math.cos(theta0Rad)} A ${visualArmLength} ${visualArmLength} 0 0 0 ${pivotX + visualArmLength * Math.sin(theta0Rad)} ${pivotY + visualArmLength * Math.cos(theta0Rad)}`}
              fill="none"
              stroke="#00f5ff"
              strokeWidth="1.5"
              strokeDasharray="2 3"
              opacity="0.3"
            />

            {/* Tension Rod / String */}
            <line x1={pivotX} y1={pivotY} x2={bobX} y2={bobY} stroke="#00f5ff" strokeWidth="2.5" strokeLinecap="round" />

            {/* Pendulum Bob Mass */}
            <circle
              cx={bobX}
              cy={bobY}
              r={bobRadius}
              fill="url(#bobGradient)"
              stroke="#00f5ff"
              strokeWidth="2"
              className="filter drop-shadow-[0_0_12px_rgba(0,245,255,0.6)]"
            />

            {/* Center Bob Highlight */}
            <circle cx={bobX - bobRadius * 0.3} cy={bobY - bobRadius * 0.3} r={bobRadius * 0.25} fill="#ffffff" opacity="0.8" />

            {/* Angle Indicator Arc */}
            <text x="205" y="85" fill="#f59e0b" fontSize="11" fontWeight="bold" fontFamily="monospace">
              θ = {currentAngleDeg}°
            </text>

            <defs>
              <radialGradient id="bobGradient" cx="35%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#ff007f" />
                <stop offset="60%" stopColor="#3a57b8" />
                <stop offset="100%" stopColor="#111f4d" />
              </radialGradient>
            </defs>
          </svg>

          {/* Energy Conservation Live Bar */}
          <div className="w-full max-w-sm mt-2 bg-purple-950/80 border border-purple-700/50 rounded-xl p-2.5 backdrop-blur-md">
            <div className="flex justify-between text-[11px] font-bold text-purple-200 mb-1">
              <span className="text-cyan-400">Kinetic (KE): {kineticEnergy.toFixed(2)} J</span>
              <span className="text-pink-400">Potential (PE): {potentialEnergy.toFixed(2)} J</span>
            </div>
            <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden flex border border-purple-800">
              <div
                className="bg-cyan-400 h-full transition-all duration-75"
                style={{ width: `${maxEnergy > 0 ? (kineticEnergy / maxEnergy) * 100 : 0}%` }}
              />
              <div
                className="bg-pink-500 h-full transition-all duration-75"
                style={{ width: `${maxEnergy > 0 ? (potentialEnergy / maxEnergy) * 100 : 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Sliders and Telemetry (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-3 justify-between">
          {/* Controls Panel */}
          <div className="bg-[#060b1a] border border-purple-900/60 rounded-2xl p-4 space-y-3.5 shadow-lg">
            <div className="flex items-center space-x-1.5 text-xs font-black text-white border-b border-purple-900/50 pb-2">
              <Sliders size={14} className="text-cyan-400" />
              <span>Adjust Physical Parameters</span>
            </div>

            {/* String Length Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-purple-200">
                <span>String Length (L):</span>
                <span className="text-cyan-300 font-mono">{length.toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="4.0"
                step="0.1"
                value={length}
                onChange={(e) => setLength(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Release Angle Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-purple-200">
                <span>Release Angle (θ₀):</span>
                <span className="text-amber-300 font-mono">{initialAngleDeg}°</span>
              </div>
              <input
                type="range"
                min="5"
                max="60"
                step="1"
                value={initialAngleDeg}
                onChange={(e) => {
                  setInitialAngleDeg(parseInt(e.target.value));
                  setTime(0);
                }}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            {/* Mass Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-purple-200">
                <span>Bob Mass (m):</span>
                <span className="text-pink-300 font-mono">{mass.toFixed(1)} kg</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="5.0"
                step="0.1"
                value={mass}
                onChange={(e) => setMass(parseFloat(e.target.value))}
                className="w-full accent-pink-400 cursor-pointer"
              />
            </div>

            {/* Gravity Preset Buttons */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] font-bold text-purple-300 block">Planetary Gravity (g):</span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { name: 'Earth 🌍', g: 9.8 },
                  { name: 'Moon 🌕', g: 1.62 },
                  { name: 'Jupiter 🪐', g: 24.79 },
                ].map((planet) => (
                  <button
                    key={planet.name}
                    onClick={() => setGravity(planet.g)}
                    className={`py-1.5 px-2 rounded-xl text-[10px] font-bold transition border cursor-pointer ${
                      gravity === planet.g
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-md'
                        : 'bg-purple-950/40 border-purple-800/40 text-purple-300 hover:bg-purple-900/50'
                    }`}
                  >
                    {planet.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mathematical Equations & Output */}
          <div className="bg-[#070d1f] border border-cyan-500/30 rounded-2xl p-4 shadow-lg space-y-2">
            <div className="flex items-center space-x-1.5 text-xs font-black text-cyan-300">
              <Gauge size={14} />
              <span>Theoretical SHM Equations</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="bg-purple-950/50 p-2 rounded-xl border border-purple-800/40">
                <span className="text-purple-300 block text-[10px]">Period (T = 2π√(L/g)):</span>
                <span className="text-amber-300 font-bold text-sm">{period.toFixed(2)} s</span>
              </div>
              <div className="bg-purple-950/50 p-2 rounded-xl border border-purple-800/40">
                <span className="text-purple-300 block text-[10px]">Frequency (f = 1/T):</span>
                <span className="text-cyan-300 font-bold text-sm">{frequency.toFixed(2)} Hz</span>
              </div>
            </div>
            <div className="text-[10px] text-purple-300 leading-relaxed font-sans bg-purple-950/30 p-2 rounded-xl border border-purple-900/40">
              💡 <span className="font-bold text-amber-300">Key Insight:</span> Notice that the period <span className="font-mono">T</span> depends ONLY on length <span className="font-mono">L</span> and gravity <span className="font-mono">g</span>, independent of the mass <span className="font-mono">m</span>!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
