import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Sliders, Gauge, ArrowDownRight } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

export const FrictionSimulation: React.FC = () => {
  const { addXP, playCelebrationSound } = useGamification();

  const [angleDeg, setAngleDeg] = useState<number>(30); // 5 to 60 deg
  const [mass, setMass] = useState<number>(2.0); // kg (0.5 to 5.0)
  const [muS, setMuS] = useState<number>(0.5); // static friction (0.1 to 0.9)
  const [muK, setMuK] = useState<number>(0.3); // kinetic friction (0.05 to 0.7)

  const [isSliding, setIsSliding] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0); // 0 to 1 along incline
  const [liveVelocity, setLiveVelocity] = useState<number>(0);
  const [liveAccel, setLiveAccel] = useState<number>(0);

  const animRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const g = 9.8;
  const angleRad = (angleDeg * Math.PI) / 180;
  const normalForce = mass * g * Math.cos(angleRad); // N = mg cos(theta)
  const parallelGravity = mass * g * Math.sin(angleRad); // F_parallel = mg sin(theta)
  const maxStaticFriction = muS * normalForce; // f_s_max = mu_s * N

  // Check if block overcomes static friction to slide
  const willSlide = parallelGravity > maxStaticFriction;
  const kineticFriction = willSlide ? muK * normalForce : parallelGravity;
  const netForce = willSlide ? parallelGravity - kineticFriction : 0;
  const acceleration = willSlide ? netForce / mass : 0;

  // Incline length = 10 meters
  const inclineLength = 10;
  const totalSlideTime = willSlide && acceleration > 0 ? Math.sqrt((2 * inclineLength) / acceleration) : 0;

  const handleRelease = () => {
    if (isSliding) return;
    setIsSliding(true);
    setProgress(0);
    startTimeRef.current = performance.now();

    const awarded = addXP(3, 'sim_friction_incline:📐 Inclined Plane Friction Experiment Completed (+3 XP)');
    if (awarded) {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#38bdf8', '#10b981', '#6784e5'],
        });
      } catch {}
      playCelebrationSound();
    }

    if (!willSlide) {
      setLiveAccel(0);
      setLiveVelocity(0);
      return;
    }

    const durationMs = Math.min(4000, Math.max(1200, totalSlideTime * 1000));

    const step = (now: number) => {
      if (!startTimeRef.current) startTimeRef.current = now;
      const elapsed = now - startTimeRef.current;
      const p = Math.min(1, elapsed / durationMs);
      setProgress(p);

      const curSec = (elapsed / 1000);
      setLiveAccel(acceleration);
      setLiveVelocity(Math.min(acceleration * totalSlideTime, acceleration * curSec));

      if (p < 1) {
        animRef.current = requestAnimationFrame(step);
      }
    };

    animRef.current = requestAnimationFrame(step);
  };

  const handleReset = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    setIsSliding(false);
    setProgress(0);
    setLiveVelocity(0);
    setLiveAccel(0);
  };

  // SVG Incline Visuals
  // Ramp starts at (60, 230) base, extends to (360, 230), height at (60, 230 - heightPx)
  const rampWidthPx = 280;
  const rampHeightPx = Math.min(160, Math.max(40, rampWidthPx * Math.tan(angleRad)));
  const rampTopX = 60;
  const rampTopY = 230 - rampHeightPx;
  const rampBottomX = 60 + rampWidthPx;
  const rampBottomY = 230;

  // Block position along ramp
  const blockCurX = rampTopX + progress * (rampBottomX - rampTopX - 40);
  const blockCurY = rampTopY + progress * (rampBottomY - rampTopY - 20);

  return (
    <div className="w-full h-full flex flex-col space-y-4 animate-in fade-in duration-300">
      {/* Simulation Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gradient-to-r from-purple-950/70 via-[#0b122a] to-cyan-950/70 border border-cyan-500/30 rounded-2xl p-4 shadow-xl gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-400/30">
              Mechanics & Dynamics
            </span>
            <span className="text-xs text-purple-300 font-bold">Newton's Laws & Friction Vectors</span>
          </div>
          <h2 className="text-lg font-black text-white mt-1 flex items-center space-x-2">
            <span>📐 Inclined Plane & Friction Dynamics</span>
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleRelease}
            className="px-4 py-2 rounded-xl font-black text-xs transition flex items-center space-x-1.5 cursor-pointer active:scale-95 shadow-lg bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-slate-950 shadow-amber-500/30"
          >
            <Play size={15} />
            <span>Release Block (+3 XP)</span>
          </button>

          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-purple-900/40 hover:bg-purple-800/60 border border-purple-600/40 text-purple-200 transition cursor-pointer"
            title="Reset Ramp"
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
            {/* Ground Level */}
            <line x1="20" y1="230" x2="400" y2="230" stroke="#2a4088" strokeWidth="2" />

            {/* Incline Wedge Polygon */}
            <polygon
              points={`${rampTopX},230 ${rampTopX},${rampTopY} ${rampBottomX},${rampBottomY}`}
              fill="#0e1735"
              stroke="#00f5ff"
              strokeWidth="2.5"
            />

            {/* Angle Indicator Arc */}
            <text x={rampBottomX - 45} y={rampBottomY - 10} fill="#00f5ff" fontSize="12" fontWeight="bold">
              {angleDeg}°
            </text>

            {/* Sliding Block */}
            <g transform={`translate(${blockCurX}, ${blockCurY}) rotate(${angleDeg})`}>
              <rect x="0" y="-30" width="45" height="30" rx="4" fill="url(#inclineBlockGrad)" stroke="#f59e0b" strokeWidth="2" />
              <text x="22" y="-10" fill="#ffffff" fontSize="10" fontWeight="900" textAnchor="middle">
                {mass}kg
              </text>
            </g>

            {/* Free-Body Diagram Vectors */}
            <g transform={`translate(${blockCurX + 20}, ${blockCurY - 10})`}>
              {/* Gravity Vector Downwards (mg) */}
              <line x1="0" y1="0" x2="0" y2="40" stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrowRed)" />
              <text x="5" y="38" fill="#ef4444" fontSize="9" fontWeight="bold">mg = {(mass * g).toFixed(1)}N</text>

              {/* Normal Force Vector */}
              <line
                x1="0"
                y1="0"
                x2={-30 * Math.sin(angleRad)}
                y2={-30 * Math.cos(angleRad)}
                stroke="#10b981"
                strokeWidth="2"
              />
              <text x={-45 * Math.sin(angleRad)} y={-35 * Math.cos(angleRad)} fill="#10b981" fontSize="9" fontWeight="bold">
                N = {normalForce.toFixed(1)}N
              </text>

              {/* Friction Force Vector Up Incline */}
              <line
                x1="0"
                y1="0"
                x2={-25 * Math.cos(angleRad)}
                y2={-25 * Math.sin(angleRad)}
                stroke="#f59e0b"
                strokeWidth="2"
              />
              <text x={-35 * Math.cos(angleRad)} y={-28 * Math.sin(angleRad)} fill="#f59e0b" fontSize="9" fontWeight="bold">
                f = {kineticFriction.toFixed(1)}N
              </text>
            </g>

            <defs>
              <linearGradient id="inclineBlockGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
            </defs>
          </svg>

          {/* Status Message */}
          <div className="w-full max-w-sm mt-2 p-2 rounded-xl text-center text-xs font-bold border backdrop-blur-md transition-all flex items-center justify-center space-x-2 bg-purple-950/80 border-purple-700/50 text-purple-200">
            {willSlide ? (
              <span className="text-emerald-400">✅ Dynamic Slide: Parallel Gravity &gt; Max Static Friction</span>
            ) : (
              <span className="text-amber-400">⏸️ Static Equilibrium: Block is stuck (Increase Angle or Lower Friction)</span>
            )}
          </div>
        </div>

        {/* Sliders & Physics Telemetry (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-3 justify-between">
          <div className="bg-[#060b1a] border border-purple-900/60 rounded-2xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center space-x-1.5 text-xs font-black text-white border-b border-purple-900/50 pb-2">
              <Sliders size={14} className="text-cyan-400" />
              <span>Incline & Friction Parameters</span>
            </div>

            {/* Incline Angle Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-purple-200">
                <span>Incline Angle (θ):</span>
                <span className="text-cyan-300 font-mono">{angleDeg}°</span>
              </div>
              <input
                type="range"
                min="5"
                max="60"
                step="1"
                value={angleDeg}
                onChange={(e) => {
                  setAngleDeg(parseInt(e.target.value));
                  handleReset();
                }}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Static Friction Coefficient (mu_s) */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-purple-200">
                <span>Static Friction (μₛ):</span>
                <span className="text-amber-300 font-mono">{muS.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.9"
                step="0.05"
                value={muS}
                onChange={(e) => {
                  setMuS(parseFloat(e.target.value));
                  handleReset();
                }}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            {/* Kinetic Friction Coefficient (mu_k) */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-purple-200">
                <span>Kinetic Friction (μₖ):</span>
                <span className="text-pink-300 font-mono">{muK.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.7"
                step="0.05"
                value={muK}
                onChange={(e) => {
                  setMuK(parseFloat(e.target.value));
                  handleReset();
                }}
                className="w-full accent-pink-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Telemetry Output */}
          <div className="bg-[#070d1f] border border-cyan-500/30 rounded-2xl p-4 shadow-lg space-y-2">
            <div className="flex items-center space-x-1.5 text-xs font-black text-cyan-300">
              <Gauge size={14} />
              <span>Live Force & Motion Readout</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="bg-purple-950/50 p-2 rounded-xl border border-purple-800/40">
                <span className="text-purple-300 block text-[10px]">Net Acceleration (a):</span>
                <span className="text-amber-300 font-bold text-sm">{acceleration.toFixed(2)} m/s²</span>
              </div>
              <div className="bg-purple-950/50 p-2 rounded-xl border border-purple-800/40">
                <span className="text-purple-300 block text-[10px]">Live Velocity (v):</span>
                <span className="text-cyan-300 font-bold text-sm">{liveVelocity.toFixed(2)} m/s</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
