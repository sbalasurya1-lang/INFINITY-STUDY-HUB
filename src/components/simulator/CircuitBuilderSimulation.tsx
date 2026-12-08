import React, { useState } from 'react';
import { Zap, RotateCcw, Lightbulb, BatteryCharging, CheckCircle2, Trophy } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

export const CircuitBuilderSimulation: React.FC = () => {
  const { addXP, playCelebrationSound } = useGamification();

  // Two toggle switches
  const [batterySwitch, setBatterySwitch] = useState<boolean>(true);
  const [mainSwitch, setMainSwitch] = useState<boolean>(false);

  // Both switches must be TRUE for circuit completion
  const isCircuitClosed = batterySwitch && mainSwitch;

  const toggleBatterySwitch = () => {
    const nextVal = !batterySwitch;
    setBatterySwitch(nextVal);
    checkAndAward(nextVal, mainSwitch);
  };

  const toggleMainSwitch = () => {
    const nextVal = !mainSwitch;
    setMainSwitch(nextVal);
    checkAndAward(batterySwitch, nextVal);
  };

  const checkAndAward = (bVal: boolean, mVal: boolean) => {
    if (bVal && mVal) {
      const awarded = addXP(3, 'sim_circuit_builder:💡 Electric Circuit Loop Completed (+3 XP)');
      if (awarded) {
        try {
          confetti({
            particleCount: 70,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#FBBF24', '#F59E0B', '#10B981', '#00F5FF'],
          });
        } catch {}
        playCelebrationSound();
      }
    }
  };

  const handleReset = () => {
    setBatterySwitch(false);
    setMainSwitch(false);
  };

  // SVG parameters
  const svgWidth = 600;
  const svgHeight = 280;

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Top HUD Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className={`p-2 rounded-lg ${batterySwitch ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
            <BatteryCharging size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Battery Unit</span>
            <span className={`text-sm font-black ${batterySwitch ? 'text-emerald-400' : 'text-red-400'}`}>
              {batterySwitch ? '9V ACTIVE' : 'DISCONNECTED'}
            </span>
          </div>
        </div>

        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className={`p-2 rounded-lg ${mainSwitch ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
            <Zap size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Circuit Switch</span>
            <span className={`text-sm font-black ${mainSwitch ? 'text-emerald-400' : 'text-amber-400'}`}>
              {mainSwitch ? 'CLOSED (ON)' : 'OPEN (OFF)'}
            </span>
          </div>
        </div>

        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className={`p-2 rounded-lg ${isCircuitClosed ? 'bg-yellow-500/20 text-yellow-400' : 'bg-slate-700/20 text-slate-400'}`}>
            <Lightbulb size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Incandescent Bulb</span>
            <span className={`text-sm font-black ${isCircuitClosed ? 'text-yellow-300' : 'text-slate-400'}`}>
              {isCircuitClosed ? 'GLOWING (100%)' : 'OFF (0%)'}
            </span>
          </div>
        </div>

        <div className="bg-[#091028]/90 border border-purple-800/60 rounded-xl p-3 flex items-center space-x-2.5">
          <div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400">
            <Zap size={18} />
          </div>
          <div>
            <span className="text-[10px] text-purple-300 font-bold uppercase block">Current Flow</span>
            <span className="text-sm font-black text-cyan-300">
              {isCircuitClosed ? '1.5 Amperes' : '0.0 Amperes'}
            </span>
          </div>
        </div>
      </div>

      {/* Center 2D SVG Circuit Viewport */}
      <div className="relative flex-1 min-h-[260px] bg-[#050916] border border-cyan-500/30 rounded-2xl overflow-hidden shadow-inner flex flex-col justify-center items-center p-2">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full max-h-[300px] select-none">
          <defs>
            <linearGradient id="bulbGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#eab308" />
            </linearGradient>
            <pattern id="circGrid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#182652" strokeWidth="0.75" />
            </pattern>
          </defs>

          {/* Background */}
          <rect width={svgWidth} height={svgHeight} fill="#060c1f" />
          <rect width={svgWidth} height={svgHeight} fill="url(#circGrid)" opacity="0.5" />

          {/* Circuit Loop Copper Wire Path:
              Top wire: (120, 60) -> (480, 60)
              Right wire: (480, 60) -> (480, 220)
              Bottom wire: (480, 220) -> (120, 220)
              Left wire: (120, 220) -> (120, 60)
          */}
          <rect
            x="120"
            y="60"
            width="360"
            height="160"
            rx="12"
            fill="none"
            stroke="#475569"
            strokeWidth="6"
          />

          {/* Animated Electron Flow Wire when closed */}
          {isCircuitClosed && (
            <rect
              x="120"
              y="60"
              width="360"
              height="160"
              rx="12"
              fill="none"
              stroke="#00F5FF"
              strokeWidth="4"
              strokeDasharray="12 12"
              className="animate-[dash_1s_linear_infinite]"
              style={{
                filter: 'drop-shadow(0 0 8px #00F5FF)',
              }}
            />
          )}

          {/* 1. LEFT SIDE: Battery Component (at x=120, y=140) */}
          <g transform="translate(120, 140)">
            {/* Battery Body */}
            <rect x="-24" y="-35" width="48" height="70" rx="6" fill="#1e1b4b" stroke={batterySwitch ? '#22c55e' : '#ef4444'} strokeWidth="2.5" />
            <rect x="-10" y="-42" width="20" height="7" rx="2" fill="#94a3b8" />
            {/* Battery Terminal Markings */}
            <text x="0" y="-14" fill="#ef4444" fontSize="14" fontWeight="bold" textAnchor="middle">+</text>
            <text x="0" y="24" fill="#3b82f6" fontSize="14" fontWeight="bold" textAnchor="middle">-</text>
            <text x="0" y="5" fill="#f8fafc" fontSize="10" fontWeight="bold" textAnchor="middle">9V</text>
            <text x="0" y="48" fill={batterySwitch ? '#4ade80' : '#f87171'} fontSize="9" fontWeight="bold" textAnchor="middle">
              {batterySwitch ? 'BATTERY ON' : 'BATTERY OFF'}
            </text>
          </g>

          {/* 2. TOP SIDE: Main Circuit Switch (at x=300, y=60) */}
          <g transform="translate(300, 60)">
            {/* Switch Contacts */}
            <circle cx="-30" cy="0" r="6" fill="#38bdf8" />
            <circle cx="30" cy="0" r="6" fill="#38bdf8" />
            {/* Switch Arm Knife */}
            {mainSwitch ? (
              <line x1="-30" y1="0" x2="30" y2="0" stroke="#22c55e" strokeWidth="5" strokeLinecap="round" />
            ) : (
              <line x1="-30" y1="0" x2="20" y2="-28" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
            )}
            <text x="0" y="-32" fill={mainSwitch ? '#4ade80' : '#f59e0b'} fontSize="10" fontWeight="bold" textAnchor="middle">
              {mainSwitch ? 'SWITCH CLOSED (ON)' : 'SWITCH OPEN (OFF)'}
            </text>
          </g>

          {/* 3. RIGHT SIDE: Incandescent Bulb Component (at x=480, y=140) */}
          <g transform="translate(480, 140)">
            {/* Bulb Socket Base */}
            <rect x="-16" y="16" width="32" height="18" rx="3" fill="#64748b" stroke="#334155" strokeWidth="1.5" />
            <path d="M -12 34 L 12 34 L 6 42 L -6 42 Z" fill="#475569" />

            {/* Glowing Aura if on */}
            {isCircuitClosed && (
              <>
                <circle cx="0" cy="-6" r="38" fill="#facc15" opacity="0.35" filter="drop-shadow(0 0 25px #facc15)" />
                <circle cx="0" cy="-6" r="28" fill="#fde047" opacity="0.55" filter="drop-shadow(0 0 16px #fde047)" />
              </>
            )}

            {/* Glass Bulb Body */}
            <circle
              cx="0"
              cy="-6"
              r="22"
              fill={isCircuitClosed ? 'url(#bulbGlow)' : '#1e293b'}
              stroke={isCircuitClosed ? '#fef08a' : '#475569'}
              strokeWidth="2"
            />

            {/* Filament */}
            <path
              d="M -7 12 L -7 -2 L -2 -12 L 2 -12 L 7 -2 L 7 12"
              fill="none"
              stroke={isCircuitClosed ? '#ffffff' : '#64748b'}
              strokeWidth="2"
            />

            <text x="0" y="56" fill={isCircuitClosed ? '#fde047' : '#94a3b8'} fontSize="10" fontWeight="bold" textAnchor="middle">
              {isCircuitClosed ? 'BULB GLOWING ✨' : 'BULB OFF'}
            </text>
          </g>
        </svg>

        {/* Live Banner when glowing */}
        {isCircuitClosed && (
          <div className="absolute top-3 right-3 bg-purple-950/90 border border-yellow-400 text-white px-3 py-1.5 rounded-xl shadow-lg flex items-center space-x-2 text-xs backdrop-blur-md">
            <Trophy size={14} className="text-yellow-400" />
            <span className="font-bold">Circuit Loop Closed! 9V Potential • 1.5A Current Flowing</span>
          </div>
        )}
      </div>

      {/* Bottom Control Bar */}
      <div className="bg-[#080e22]/90 border border-purple-800/60 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Toggle Switches */}
        <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={toggleBatterySwitch}
            className={`py-3 px-4 rounded-xl border font-bold text-xs transition flex items-center justify-between cursor-pointer ${
              batterySwitch
                ? 'bg-emerald-950/70 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-900/30'
                : 'bg-purple-950/70 border-purple-800/60 text-purple-300 hover:bg-purple-900/70 hover:text-white'
            }`}
          >
            <div className="flex items-center space-x-2">
              <BatteryCharging size={16} />
              <span>1. Battery Switch</span>
            </div>
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${batterySwitch ? 'bg-emerald-500 text-slate-950' : 'bg-purple-800 text-purple-200'}`}>
              {batterySwitch ? 'POWER ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleMainSwitch}
            className={`py-3 px-4 rounded-xl border font-bold text-xs transition flex items-center justify-between cursor-pointer ${
              mainSwitch
                ? 'bg-emerald-950/70 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-900/30'
                : 'bg-purple-950/70 border-purple-800/60 text-purple-300 hover:bg-purple-900/70 hover:text-white'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Zap size={16} />
              <span>2. Main Circuit Switch</span>
            </div>
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${mainSwitch ? 'bg-emerald-500 text-slate-950' : 'bg-purple-800 text-purple-200'}`}>
              {mainSwitch ? 'CLOSED' : 'OPEN'}
            </span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="p-3 bg-purple-950/80 hover:bg-purple-900 border border-purple-700/50 rounded-xl text-purple-300 hover:text-white transition cursor-pointer active:scale-95"
            title="Reset Switches"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
