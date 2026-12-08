import React, { useState, useRef, useEffect } from 'react';
import { Rocket, RotateCcw, Sparkles, Gauge, Compass, Zap, Flame, Trophy } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

export const AerospaceSimulation: React.FC = () => {
  const { addXP, playCelebrationSound } = useGamification();

  const [angleDeg, setAngleDeg] = useState<number>(45);
  const [thrustPower, setThrustPower] = useState<number>(75);
  const [isLaunching, setIsLaunching] = useState<boolean>(false);
  const [flightProgress, setFlightProgress] = useState<number>(0);
  const [hasCompleted, setHasCompleted] = useState<boolean>(false);
  const [liveAlt, setLiveAlt] = useState<number>(0);
  const [liveDist, setLiveDist] = useState<number>(0);
  const [liveVel, setLiveVel] = useState<number>(0);

  const animRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);

  // Physics constants
  const g = 9.8;
  const initialVelocity = 20 + (thrustPower / 100) * 80; // 20 to 100 m/s
  const angleRad = (angleDeg * Math.PI) / 180;
  const v0x = initialVelocity * Math.cos(angleRad);
  const v0y = initialVelocity * Math.sin(angleRad);

  const totalFlightTime = (2 * v0y) / g;
  const maxAltitude = Math.round((v0y * v0y) / (2 * g));
  const flightDistance = Math.round((initialVelocity * initialVelocity * Math.sin(2 * angleRad)) / g);

  const visualDurationMs = 3000;

  const handleLaunch = () => {
    if (isLaunching) return;

    if (animRef.current) cancelAnimationFrame(animRef.current);
    setIsLaunching(true);
    setFlightProgress(0);
    startRef.current = performance.now();

    // Award +3 XP on explicit click (Tiered XP: Simulator)
    const awarded = addXP(3, 'sim_rocket_launch:🚀 Rocket Launch Simulator Completed (+3 XP)');
    if (awarded) {
      try {
        confetti({
          particleCount: 70,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#00F5FF', '#F59E0B', '#EF4444', '#6784e5'],
        });
      } catch {}
      playCelebrationSound();
    }

    const step = (now: number) => {
      if (!startRef.current) startRef.current = now;
      const elapsed = now - startRef.current;
      const progress = Math.min(1, elapsed / visualDurationMs);
      setFlightProgress(progress);

      const currentSec = progress * totalFlightTime;
      const curY = Math.max(0, v0y * currentSec - 0.5 * g * currentSec * currentSec);
      const curX = v0x * currentSec;
      const curVy = v0y - g * currentSec;
      const curV = Math.sqrt(v0x * v0x + curVy * curVy);

      setLiveAlt(Math.round(curY));
      setLiveDist(Math.round(curX));
      setLiveVel(Math.round(curV));

      if (progress < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        setIsLaunching(false);
        setHasCompleted(true);
        setLiveAlt(0);
        setLiveDist(flightDistance);
        setLiveVel(0);
      }
    };

    animRef.current = requestAnimationFrame(step);
  };

  const handleReset = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    setIsLaunching(false);
    setFlightProgress(0);
    setLiveAlt(0);
    setLiveDist(0);
    setLiveVel(0);
  };

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  // SVG grid dimensions
  const svgWidth = 600;
  const svgHeight = 280;
  const originX = 60;
  const originY = 230;
  const usableWidth = 480;
  const usableHeight = 170;

  // Calculate rocket path points for parabolic curve
  const pointsCount = 40;
  const pathPoints: string[] = [];
  for (let i = 0; i <= pointsCount; i++) {
    const tNorm = i / pointsCount;
    const px = originX + tNorm * usableWidth;
    // Parabola peak at tNorm = 0.5
    const py = originY - 4 * tNorm * (1 - tNorm) * usableHeight;
    pathPoints.push(`${px},${py}`);
  }
  const trajectoryD = `M ${pathPoints.join(' L ')}`;

  // Current rocket position
  const currentRocketX = originX + flightProgress * usableWidth;
  const currentRocketY = originY - 4 * flightProgress * (1 - flightProgress) * usableHeight;
  // Rocket rotation angle in degrees
  const currentSlope = -4 * (1 - 2 * flightProgress) * usableHeight / usableWidth;
  const rocketAngle = (Math.atan(currentSlope) * 180) / Math.PI;

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Top HUD Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400">
            <Compass size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Launch Angle</span>
            <span className="text-base font-black text-white">{angleDeg}°</span>
          </div>
        </div>

        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400">
            <Flame size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Thrust</span>
            <span className="text-base font-black text-white">{thrustPower}%</span>
          </div>
        </div>

        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-pink-500/20 rounded-lg text-pink-400">
            <Gauge size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Max Altitude</span>
            <span className="text-base font-black text-pink-300">
              {isLaunching ? `${liveAlt} m` : `${maxAltitude} m`}
            </span>
          </div>
        </div>

        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
            <Zap size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Velocity</span>
            <span className="text-base font-black text-emerald-300">
              {isLaunching ? `${liveVel} m/s` : `${Math.round(initialVelocity)} m/s`}
            </span>
          </div>
        </div>
      </div>

      {/* Center 2D SVG Viewport */}
      <div className="relative flex-1 min-h-[260px] bg-[#050916] border border-cyan-500/30 rounded-2xl overflow-hidden shadow-inner flex flex-col justify-center items-center p-2">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full max-h-[300px] select-none">
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#060c1f" />
              <stop offset="100%" stopColor="#0c1532" />
            </linearGradient>
            <linearGradient id="groundGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#131e44" />
              <stop offset="100%" stopColor="#091028" />
            </linearGradient>
            <linearGradient id="flameGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
            {/* Grid Pattern */}
            <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#182652" strokeWidth="0.75" />
            </pattern>
          </defs>

          {/* Background Grid */}
          <rect width={svgWidth} height={svgHeight} fill="url(#skyGrad)" />
          <rect width={svgWidth} height={svgHeight} fill="url(#grid)" opacity="0.6" />

          {/* Ground Base */}
          <rect x="0" y={originY} width={svgWidth} height={svgHeight - originY} fill="url(#groundGrad)" stroke="#213474" strokeWidth="1" />
          <line x1="0" y1={originY} x2={svgWidth} y2={originY} stroke="#00F5FF" strokeWidth="2" opacity="0.7" />

          {/* Launch Pad Stand */}
          <rect x={originX - 18} y={originY - 8} width="36" height="8" rx="2" fill="#38BDF8" opacity="0.8" />
          <polygon points={`${originX - 10},${originY} ${originX + 10},${originY} ${originX},${originY - 14}`} fill="#0284C7" />

          {/* Parabolic Trajectory Guide Line */}
          <path
            d={trajectoryD}
            fill="none"
            stroke="#00F5FF"
            strokeWidth="2"
            strokeDasharray="6 4"
            opacity="0.4"
          />

          {/* Target landing marker */}
          <circle cx={originX + usableWidth} cy={originY} r="8" fill="none" stroke="#F59E0B" strokeWidth="2" />
          <circle cx={originX + usableWidth} cy={originY} r="3" fill="#F59E0B" />
          <text x={originX + usableWidth} y={originY + 20} fill="#F59E0B" fontSize="10" textAnchor="middle" fontWeight="bold">
            Target ({flightDistance}m)
          </text>

          {/* Apogee Peak Marker */}
          <circle cx={originX + usableWidth / 2} cy={originY - usableHeight} r="4" fill="#EC4899" />
          <text x={originX + usableWidth / 2} y={originY - usableHeight - 8} fill="#EC4899" fontSize="10" textAnchor="middle" fontWeight="bold">
            Apogee: {maxAltitude}m
          </text>

          {/* Animated SVG Rocket */}
          <g
            transform={`translate(${currentRocketX}, ${currentRocketY}) rotate(${-rocketAngle + 45})`}
            style={{ transition: isLaunching ? 'none' : 'transform 0.2s ease-out' }}
          >
            {/* Thrust Flame when Launching */}
            {isLaunching && (
              <polygon
                points="-3,14 0,26 3,14"
                fill="url(#flameGrad)"
                className="animate-pulse"
                style={{ filter: 'drop-shadow(0 0 6px #ef4444)' }}
              />
            )}
            {/* Rocket Body */}
            <path
              d="M 0,-14 C 5,-8 6,4 4,12 L -4,12 C -6,4 -5,-8 0,-14 Z"
              fill="#FFFFFF"
              stroke="#00F5FF"
              strokeWidth="1.5"
            />
            {/* Rocket Nose Cone */}
            <path d="M 0,-14 L 3,-6 L -3,-6 Z" fill="#EF4444" />
            {/* Rocket Fins */}
            <polygon points="-4,6 -10,13 -4,12" fill="#3B82F6" />
            <polygon points="4,6 10,13 4,12" fill="#3B82F6" />
            {/* Window */}
            <circle cx="0" cy="-2" r="2.5" fill="#38BDF8" stroke="#1E293B" strokeWidth="0.5" />
          </g>
        </svg>

        {/* Live Overlay Banner */}
        {hasCompleted && !isLaunching && (
          <div className="absolute top-3 right-3 bg-purple-950/90 border border-emerald-400 text-white px-3 py-1.5 rounded-xl shadow-lg flex items-center space-x-2 text-xs backdrop-blur-md">
            <Trophy size={14} className="text-amber-400" />
            <span className="font-bold">Touchdown! Range: {flightDistance}m • Max Height: {maxAltitude}m</span>
          </div>
        )}
      </div>

      {/* Bottom Control Bar */}
      <div className="bg-[#080e22]/90 border border-purple-800/60 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Sliders */}
        <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-purple-200">
              <span>📐 Launch Angle</span>
              <span className="text-cyan-400 font-mono">{angleDeg}°</span>
            </div>
            <input
              type="range"
              min="15"
              max="85"
              value={angleDeg}
              disabled={isLaunching}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-2 bg-purple-950 rounded-lg"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-purple-200">
              <span>🚀 Thrust Power</span>
              <span className="text-amber-400 font-mono">{thrustPower}%</span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              value={thrustPower}
              disabled={isLaunching}
              onChange={(e) => setThrustPower(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer h-2 bg-purple-950 rounded-lg"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            disabled={isLaunching}
            className="p-3 bg-purple-950/80 hover:bg-purple-900 border border-purple-700/50 rounded-xl text-purple-300 hover:text-white transition cursor-pointer active:scale-95 disabled:opacity-50"
            title="Reset Simulation"
          >
            <RotateCcw size={16} />
          </button>

          <button
            type="button"
            onClick={handleLaunch}
            disabled={isLaunching}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-cyan-500/30 transition-all flex items-center space-x-2 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <Rocket size={18} className={isLaunching ? 'animate-bounce' : ''} />
            <span>{isLaunching ? 'LAUNCHING...' : 'LAUNCH ROCKET 🚀'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
