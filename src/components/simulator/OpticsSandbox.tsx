import React, { useState } from 'react';
import { Sun, RotateCcw, Sparkles, Layers, Eye, Trophy, Compass, CheckCircle2 } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

type LightSource = 'laser_red' | 'white_light';
type OpticTool = 'mirror' | 'prism' | 'lens';

export const OpticsSandbox: React.FC = () => {
  const { addXP, playCelebrationSound } = useGamification();

  // Active selections
  const [lightSource, setLightSource] = useState<LightSource>('laser_red');
  const [placedTool, setPlacedTool] = useState<OpticTool | null>('mirror');
  const [isLaserOn, setIsLaserOn] = useState<boolean>(true);

  const handleSelectTool = (tool: OpticTool) => {
    setPlacedTool(tool);
    triggerXpAward(tool);
  };

  const triggerXpAward = (tool: OpticTool) => {
    const awarded = addXP(3, `sim_optics_${tool}:🌈 Optics Light Experiment (${tool}) Completed (+3 XP)`);
    if (awarded) {
      try {
        confetti({
          particleCount: 70,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#EF4444', '#F59E0B', '#10B981', '#00F5FF', '#6784e5'],
        });
      } catch {}
      playCelebrationSound();
    }
  };

  const handleReset = () => {
    setPlacedTool(null);
    setIsLaserOn(true);
  };

  // SVG dimensions
  const svgWidth = 600;
  const svgHeight = 280;
  const sourceX = 80;
  const sourceY = 140;
  const toolX = 300;
  const toolY = 140;

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Top HUD Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-red-500/20 rounded-lg text-red-400">
            <Sun size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Light Emitter</span>
            <span className="text-xs sm:text-sm font-black text-white">
              {lightSource === 'laser_red' ? '650nm Red Laser' : 'Full White Light'}
            </span>
          </div>
        </div>

        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-purple-500/20 rounded-lg text-purple-300">
            <Layers size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Placed Element</span>
            <span className="text-xs sm:text-sm font-black text-cyan-300">
              {placedTool === 'mirror' ? 'Plane Mirror (45°)' : placedTool === 'prism' ? 'Equilateral Prism' : placedTool === 'lens' ? 'Convex Lens (f=100)' : 'Empty Stage'}
            </span>
          </div>
        </div>

        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
            <Compass size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Optical Phenomenon</span>
            <span className="text-xs sm:text-sm font-black text-emerald-300">
              {placedTool === 'mirror' ? 'Specular Reflection' : placedTool === 'prism' ? 'Spectral Dispersion' : placedTool === 'lens' ? 'Refractive Convergence' : 'Straight Propagation'}
            </span>
          </div>
        </div>

        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400">
            <Eye size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Emitter Status</span>
            <span className="text-xs sm:text-sm font-black text-amber-300">
              {isLaserOn ? 'BEAM ACTIVE ⚡' : 'MUTED'}
            </span>
          </div>
        </div>
      </div>

      {/* Center 2D SVG Optics Bench */}
      <div className="relative flex-1 min-h-[260px] bg-[#050916] border border-cyan-500/30 rounded-2xl overflow-hidden shadow-inner flex flex-col justify-center items-center p-2">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full max-h-[300px] select-none">
          <defs>
            {/* Rainbow Dispersion Gradient */}
            <linearGradient id="rainbowGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="20%" stopColor="#f97316" />
              <stop offset="40%" stopColor="#eab308" />
              <stop offset="60%" stopColor="#22c55e" />
              <stop offset="80%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#6d89e5" />
            </linearGradient>

            <linearGradient id="lensGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#e0f2fe" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.4" />
            </linearGradient>

            <pattern id="opticsGrid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#182652" strokeWidth="0.75" />
            </pattern>
          </defs>

          {/* Grid Background */}
          <rect width={svgWidth} height={svgHeight} fill="#060c1f" />
          <rect width={svgWidth} height={svgHeight} fill="url(#opticsGrid)" opacity="0.5" />

          {/* Center Target Placement Area */}
          <circle cx={toolX} cy={toolY} r="45" fill="#161f3f" stroke="#2a4088" strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />

          {/* 1. LIGHT SOURCE EMITTER at (sourceX, sourceY) */}
          <g transform={`translate(${sourceX}, ${sourceY})`}>
            {/* Emitter Housing */}
            <rect x="-35" y="-18" width="50" height="36" rx="6" fill="#1e1b4b" stroke="#6366f1" strokeWidth="2" />
            <polygon points="15,-10 25,-4 25,4 15,10" fill={lightSource === 'laser_red' ? '#ef4444' : '#f8fafc'} />
            <text x="-10" y="4" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
              {lightSource === 'laser_red' ? 'LASER' : 'WHITE'}
            </text>
          </g>

          {/* 2. INCIDENT BEAM (from emitter to toolX, toolY) */}
          {isLaserOn && (
            <line
              x1={sourceX + 25}
              y1={sourceY}
              x2={placedTool ? toolX : svgWidth - 20}
              y2={sourceY}
              stroke={lightSource === 'laser_red' ? '#ef4444' : '#ffffff'}
              strokeWidth={lightSource === 'laser_red' ? 3 : 5}
              style={{
                filter: lightSource === 'laser_red' ? 'drop-shadow(0 0 8px #ef4444)' : 'drop-shadow(0 0 10px #ffffff)',
              }}
            />
          )}

          {/* 3. PLACED TOOL & REFRACTED/REFLECTED PATHS */}
          {placedTool === 'mirror' && (
            <g>
              {/* Mirror (45° inclined) */}
              <line
                x1={toolX - 25}
                y1={toolY + 25}
                x2={toolX + 25}
                y2={toolY - 25}
                stroke="#38bdf8"
                strokeWidth="6"
                strokeLinecap="round"
                style={{ filter: 'drop-shadow(0 0 6px #38bdf8)' }}
              />
              {/* Mirror back silvering lines */}
              <line x1={toolX - 22} y1={toolY + 28} x2={toolX - 16} y2={toolY + 34} stroke="#64748b" strokeWidth="2" />
              <line x1={toolX - 2} y1={toolY + 8} x2={toolX + 4} y2={toolY + 14} stroke="#64748b" strokeWidth="2" />

              {/* 90-Degree Reflected Light Beam Upwards */}
              {isLaserOn && (
                <line
                  x1={toolX}
                  y1={toolY}
                  x2={toolX}
                  y2={20}
                  stroke={lightSource === 'laser_red' ? '#ef4444' : '#ffffff'}
                  strokeWidth={lightSource === 'laser_red' ? 3 : 5}
                  style={{
                    filter: lightSource === 'laser_red' ? 'drop-shadow(0 0 8px #ef4444)' : 'drop-shadow(0 0 10px #ffffff)',
                  }}
                />
              )}
            </g>
          )}

          {placedTool === 'prism' && (
            <g>
              {/* Triangular Glass Prism */}
              <polygon
                points={`${toolX - 30},${toolY + 35} ${toolX + 30},${toolY + 35} ${toolX},${toolY - 35}`}
                fill="#38bdf8"
                fillOpacity="0.25"
                stroke="#38bdf8"
                strokeWidth="2"
                style={{ filter: 'drop-shadow(0 0 12px #38bdf8)' }}
              />

              {/* Rainbow Spectrum Dispersion exiting the right face */}
              {isLaserOn && (
                <>
                  {lightSource === 'white_light' ? (
                    <polygon
                      points={`${toolX + 15},${toolY} ${svgWidth - 20},${toolY - 55} ${svgWidth - 20},${toolY + 55}`}
                      fill="url(#rainbowGrad)"
                      opacity="0.85"
                      style={{ filter: 'drop-shadow(0 0 14px #6784e5)' }}
                    />
                  ) : (
                    // Red Laser refracted slightly
                    <line
                      x1={toolX + 15}
                      y1={toolY}
                      x2={svgWidth - 20}
                      y2={toolY + 30}
                      stroke="#ef4444"
                      strokeWidth="3"
                      style={{ filter: 'drop-shadow(0 0 8px #ef4444)' }}
                    />
                  )}
                </>
              )}
            </g>
          )}

          {placedTool === 'lens' && (
            <g>
              {/* Convex Lens Body */}
              <ellipse
                cx={toolX}
                cy={toolY}
                rx="14"
                ry="45"
                fill="url(#lensGrad)"
                stroke="#38bdf8"
                strokeWidth="2"
                style={{ filter: 'drop-shadow(0 0 10px #38bdf8)' }}
              />

              {/* Converging Rays to Focal Point */}
              {isLaserOn && (
                <>
                  {/* Top incident ray */}
                  <line x1={sourceX + 25} y1={toolY - 20} x2={toolX} y2={toolY - 20} stroke="#ef4444" strokeWidth="2" opacity="0.8" />
                  {/* Bottom incident ray */}
                  <line x1={sourceX + 25} y1={toolY + 20} x2={toolX} y2={toolY + 20} stroke="#ef4444" strokeWidth="2" opacity="0.8" />

                  {/* Converging rays to focal point at x=460 */}
                  <line x1={toolX} y1={toolY - 20} x2={460} y2={toolY} stroke="#ef4444" strokeWidth="2.5" />
                  <line x1={toolX} y1={toolY} x2={460} y2={toolY} stroke="#ef4444" strokeWidth="3" />
                  <line x1={toolX} y1={toolY + 20} x2={460} y2={toolY} stroke="#ef4444" strokeWidth="2.5" />

                  {/* Focal point glow */}
                  <circle cx="460" cy={toolY} r="5" fill="#facc15" style={{ filter: 'drop-shadow(0 0 10px #facc15)' }} />
                  <text x="460" y={toolY + 20} fill="#facc15" fontSize="10" fontWeight="bold" textAnchor="middle">
                    Focal Point (F)
                  </text>
                </>
              )}
            </g>
          )}
        </svg>

        {/* Live Banner */}
        {placedTool && isLaserOn && (
          <div className="absolute top-3 right-3 bg-purple-950/90 border border-cyan-400 text-white px-3 py-1.5 rounded-xl shadow-lg flex items-center space-x-2 text-xs backdrop-blur-md">
            <Trophy size={14} className="text-amber-400" />
            <span className="font-bold">
              {placedTool === 'mirror' && '90° Specular Reflection Verified!'}
              {placedTool === 'prism' && 'Newtonian Spectral Dispersion Active!'}
              {placedTool === 'lens' && 'Refraction Converged at Focal Point (f=100mm)!'}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Control Bar */}
      <div className="bg-[#080e22]/90 border border-purple-800/60 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Source and Tool Selector */}
        <div className="flex-1 w-full flex flex-wrap gap-2.5 items-center">
          {/* Emitter switch */}
          <div className="flex items-center space-x-1.5 bg-purple-950/80 p-1 rounded-xl border border-purple-800/60">
            <button
              type="button"
              onClick={() => setLightSource('laser_red')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                lightSource === 'laser_red' ? 'bg-red-600 text-white shadow' : 'text-purple-300 hover:text-white'
              }`}
            >
              🔴 Red Laser
            </button>
            <button
              type="button"
              onClick={() => setLightSource('white_light')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                lightSource === 'white_light' ? 'bg-slate-200 text-slate-950 shadow font-black' : 'text-purple-300 hover:text-white'
              }`}
            >
              ⚪ White Light
            </button>
          </div>

          {/* Optical Element Selector */}
          <div className="flex items-center space-x-1.5 bg-purple-950/80 p-1 rounded-xl border border-purple-800/60">
            <button
              type="button"
              onClick={() => handleSelectTool('mirror')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                placedTool === 'mirror' ? 'bg-cyan-600 text-white shadow' : 'text-purple-300 hover:text-white'
              }`}
            >
              🪞 Plane Mirror
            </button>
            <button
              type="button"
              onClick={() => handleSelectTool('prism')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                placedTool === 'prism' ? 'bg-purple-600 text-white shadow' : 'text-purple-300 hover:text-white'
              }`}
            >
              🔺 Glass Prism
            </button>
            <button
              type="button"
              onClick={() => handleSelectTool('lens')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                placedTool === 'lens' ? 'bg-blue-600 text-white shadow' : 'text-purple-300 hover:text-white'
              }`}
            >
              🔍 Convex Lens
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="p-3 bg-purple-950/80 hover:bg-purple-900 border border-purple-700/50 rounded-xl text-purple-300 hover:text-white transition cursor-pointer active:scale-95"
            title="Reset Optics Bench"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
