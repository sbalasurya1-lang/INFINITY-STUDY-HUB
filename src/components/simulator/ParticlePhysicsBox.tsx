import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Sparkles, Sliders, Gauge, Plus } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

export const ParticlePhysicsBox: React.FC<{ topicName?: string }> = ({ topicName = 'Interactive Kinetic Particle Physics' }) => {
  const { addXP, playCelebrationSound } = useGamification();

  const [temperature, setTemperature] = useState<number>(300); // Kelvin (100 to 1000)
  const [gravityEnabled, setGravityEnabled] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [particles, setParticles] = useState<Particle[]>(() => {
    const list: Particle[] = [];
    const colors = ['#00f5ff', '#6784e5', '#ec4899', '#f59e0b', '#10b981', '#38bdf8'];
    for (let i = 0; i < 24; i++) {
      list.push({
        id: i,
        x: 40 + Math.random() * 320,
        y: 40 + Math.random() * 200,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        radius: 6 + Math.random() * 4,
        color: colors[i % colors.length],
      });
    }
    return list;
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);
  const particlesRef = useRef(particles);
  particlesRef.current = particles;

  const speedScale = Math.sqrt(temperature / 300);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    const loop = () => {
      if (isRunning) {
        // Clear
        ctx.fillStyle = '#04060f';
        ctx.fillRect(0, 0, width, height);

        const currentParticles = particlesRef.current;
        const g = gravityEnabled ? 0.15 : 0;

        currentParticles.forEach((p, idx) => {
          // Update position
          p.x += p.vx * speedScale;
          p.y += p.vy * speedScale + g;

          // Wall collisions
          if (p.x - p.radius < 0) {
            p.x = p.radius;
            p.vx = -p.vx;
          } else if (p.x + p.radius > width) {
            p.x = width - p.radius;
            p.vx = -p.vx;
          }

          if (p.y - p.radius < 0) {
            p.y = p.radius;
            p.vy = -p.vy;
          } else if (p.y + p.radius > height) {
            p.y = height - p.radius;
            p.vy = -p.vy;
          }

          // Simple pairwise collision
          for (let j = idx + 1; j < currentParticles.length; j++) {
            const p2 = currentParticles[j];
            const dx = p2.x - p.x;
            const dy = p2.y - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const minDist = p.radius + p2.radius;

            if (dist < minDist && dist > 0) {
              // Elastic bounce
              const nx = dx / dist;
              const ny = dy / dist;
              const kx = p.vx - p2.vx;
              const ky = p.vy - p2.vy;
              const p_val = 2 * (nx * kx + ny * ky) / 2;

              p.vx -= p_val * nx;
              p.vy -= p_val * ny;
              p2.vx += p_val * nx;
              p2.vy += p_val * ny;
            }
          }

          // Draw particle
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
          ctx.fill();
          ctx.shadowBlur = 0;
        });
      }

      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [gravityEnabled, isRunning, speedScale]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const clickY = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const colors = ['#00f5ff', '#6784e5', '#ec4899', '#f59e0b', '#10b981', '#38bdf8'];
    const newP: Particle = {
      id: Date.now() + Math.random(),
      x: clickX,
      y: clickY,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      radius: 6 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
    };

    setParticles((prev) => [...prev.slice(-40), newP]);

    const awarded = addXP(3, 'sim_particle_box:💥 Particle Physics Kinetic Sandbox Mastered (+3 XP)');
    if (awarded) {
      try {
        confetti({
          particleCount: 40,
          spread: 50,
          origin: { y: 0.6 },
          colors: ['#00f5ff', '#ec4899', '#f59e0b'],
        });
      } catch {}
      playCelebrationSound();
    }
  };

  const handleToggleRun = () => {
    const next = !isRunning;
    setIsRunning(next);
    if (next) {
      const awarded = addXP(3, 'sim_particle_box:💥 Particle Physics Kinetic Sandbox Mastered (+3 XP)');
      if (awarded) {
        playCelebrationSound();
      }
    }
  };

  const handleReset = () => {
    setTemperature(300);
    setGravityEnabled(false);
  };

  return (
    <div className="w-full h-full flex flex-col space-y-4 animate-in fade-in duration-300">
      {/* Simulation Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gradient-to-r from-purple-950/70 via-[#0b122a] to-cyan-950/70 border border-cyan-500/30 rounded-2xl p-4 shadow-xl gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-black uppercase tracking-wider bg-cyan-500/20 text-cyan-300 px-2.5 py-0.5 rounded-full border border-cyan-400/30">
              Interactive Physics Sandbox
            </span>
            <span className="text-xs text-purple-300 font-bold">Kinetic Theory of Matter</span>
          </div>
          <h2 className="text-lg font-black text-white mt-1 flex items-center space-x-2">
            <span>✨ {topicName}</span>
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
            <span>{isRunning ? 'Pause Particles' : 'Run Simulation (+3 XP)'}</span>
          </button>

          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-purple-900/40 hover:bg-purple-800/60 border border-purple-600/40 text-purple-200 transition cursor-pointer"
            title="Reset"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        {/* Canvas (7 Cols) */}
        <div className="lg:col-span-7 bg-[#04060f] border border-purple-900/60 rounded-2xl p-4 flex flex-col items-center justify-center relative overflow-hidden shadow-inner min-h-[340px]">
          <canvas
            ref={canvasRef}
            width={400}
            height={280}
            onClick={handleCanvasClick}
            className="w-full max-h-[280px] rounded-xl border border-purple-800/40 cursor-crosshair"
          />
          <div className="w-full max-w-sm mt-2 text-center text-[10px] text-purple-300/80 font-mono">
            👆 Click anywhere inside the box to spawn additional particles!
          </div>
        </div>

        {/* Sliders (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-3 justify-between">
          <div className="bg-[#060b1a] border border-purple-900/60 rounded-2xl p-4 space-y-3.5 shadow-lg">
            <div className="flex items-center space-x-1.5 text-xs font-black text-white border-b border-purple-900/50 pb-2">
              <Sliders size={14} className="text-cyan-400" />
              <span>Thermal & Kinetic Controls</span>
            </div>

            {/* Temperature Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-purple-200">
                <span>Temperature (T):</span>
                <span className="text-amber-300 font-mono">{temperature} K</span>
              </div>
              <input
                type="range"
                min="100"
                max="1000"
                step="25"
                value={temperature}
                onChange={(e) => setTemperature(parseInt(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            {/* Gravity Toggle */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-bold text-purple-200">Enable Gravitational Field:</span>
              <button
                onClick={() => setGravityEnabled(!gravityEnabled)}
                className={`py-1.5 px-3 rounded-xl text-xs font-black transition border cursor-pointer ${
                  gravityEnabled
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-md'
                    : 'bg-purple-950/50 border-purple-800/50 text-purple-300'
                }`}
              >
                {gravityEnabled ? 'Gravity ON (9.8 m/s²)' : 'Zero-G (Microgravity)'}
              </button>
            </div>
          </div>

          {/* Telemetry */}
          <div className="bg-[#070d1f] border border-cyan-500/30 rounded-2xl p-4 shadow-lg space-y-2">
            <div className="flex items-center space-x-1.5 text-xs font-black text-cyan-300">
              <Gauge size={14} />
              <span>Kinetic Gas Law Principles</span>
            </div>
            <div className="text-[10px] text-purple-300 leading-relaxed font-sans bg-purple-950/40 p-2.5 rounded-xl border border-purple-800/40 space-y-1">
              <div>🌡️ <span className="font-bold text-amber-300">Average Kinetic Energy:</span> <span className="font-mono">KE_avg = 3/2 · k_B · T</span></div>
              <div>💨 <span className="font-bold text-cyan-300">Collision Pressure:</span> Particles bouncing off container walls generate macroscopic pressure proportional to velocity and density.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
