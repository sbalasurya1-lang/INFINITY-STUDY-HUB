import React, { useRef, useEffect } from 'react';

export interface OrbCanvasVisualizerProps {
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  audioLevel: number;
  className?: string;
}

/**
 * High-performance, 60fps Fluid Glowing Audio Orb Visualizer
 * - Tracks requestAnimationFrame in animationRef and cancels it strictly on unmount.
 * - Pauses rendering when tab is hidden (document.visibilityState) to save CPU/GPU cycles.
 * - Uses ResizeObserver with proper disconnect cleanup for fluid responsive canvas sizing.
 */
export const OrbCanvasVisualizer: React.FC<OrbCanvasVisualizerProps> = ({
  isListening,
  isSpeaking,
  isProcessing,
  audioLevel,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Store active props in refs to avoid recreating the animation loop on every micro-update
  const propsRef = useRef({ isListening, isSpeaking, isProcessing, audioLevel });
  useEffect(() => {
    propsRef.current = { isListening, isSpeaking, isProcessing, audioLevel };
  }, [isListening, isSpeaking, isProcessing, audioLevel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;
    let isVisible = document.visibilityState === 'visible';

    // Particle orbits pool
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      hue: number;
    }> = [];

    for (let i = 0; i < 30; i++) {
      particles.push({
        x: (Math.random() - 0.5) * 160,
        y: (Math.random() - 0.5) * 160,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        size: Math.random() * 2.2 + 0.8,
        alpha: Math.random() * 0.6 + 0.2,
        hue: Math.random() > 0.5 ? 195 : 285,
      });
    }

    // Update canvas size matching container dimensions
    const updateSize = (w?: number, h?: number) => {
      const width = Math.max(w || container.clientWidth || 240, 240);
      const height = Math.max(h || container.clientHeight || 240, 240);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
    };

    updateSize();

    // ResizeObserver for zero-layout-shift container tracking
    const resizeObserver = new ResizeObserver((entries) => {
      if (entries[0] && entries[0].contentRect) {
        const { width, height } = entries[0].contentRect;
        updateSize(width, height);
      } else {
        updateSize();
      }
    });
    resizeObserver.observe(container);

    // Tab visibility handler to suspend canvas rendering in background tabs
    const handleVisibilityChange = () => {
      isVisible = document.visibilityState === 'visible';
      if (isVisible && !animationFrameRef.current) {
        animationFrameRef.current = requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Main 60fps Render Loop
    const render = () => {
      if (!isVisible) {
        animationFrameRef.current = null;
        return;
      }

      const { isListening: listening, isSpeaking: speaking, isProcessing: thinking, audioLevel: level } = propsRef.current;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Base radius and morphing factor
      const baseRadius = Math.min(width, height) * 0.25;
      let energyScale = 1.0;

      if (speaking) {
        energyScale = 1.28 + Math.sin(phase * 0.08) * 0.12 + Math.cos(phase * 0.14) * 0.08;
      } else if (listening) {
        energyScale = 1.05 + level * 0.65;
      } else if (thinking) {
        energyScale = 1.1 + Math.sin(phase * 0.1) * 0.08;
      } else {
        energyScale = 1.0 + Math.sin(phase * 0.03) * 0.04;
      }

      const orbRadius = baseRadius * energyScale;

      // 1. Ambient Glow Aura
      const auraGradient = ctx.createRadialGradient(
        centerX,
        centerY,
        orbRadius * 0.2,
        centerX,
        centerY,
        orbRadius * 2.2
      );

      if (speaking) {
        auraGradient.addColorStop(0, 'rgba(236, 72, 153, 0.45)');
        auraGradient.addColorStop(0.5, 'rgba(103, 132, 229, 0.25)');
        auraGradient.addColorStop(0.8, 'rgba(56, 189, 248, 0.1)');
        auraGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (listening) {
        auraGradient.addColorStop(0, 'rgba(6, 182, 212, 0.45)');
        auraGradient.addColorStop(0.5, 'rgba(59, 130, 246, 0.25)');
        auraGradient.addColorStop(0.8, 'rgba(71, 104, 214, 0.1)');
        auraGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (thinking) {
        auraGradient.addColorStop(0, 'rgba(71, 104, 214, 0.5)');
        auraGradient.addColorStop(0.5, 'rgba(236, 72, 153, 0.2)');
        auraGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        auraGradient.addColorStop(0, 'rgba(71, 104, 214, 0.25)');
        auraGradient.addColorStop(0.6, 'rgba(59, 130, 246, 0.1)');
        auraGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }

      ctx.fillStyle = auraGradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, orbRadius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // 2. Floating Orbit Particles
      particles.forEach((p) => {
        p.x += p.vx * (speaking ? 1.6 : 1);
        p.y += p.vy * (speaking ? 1.6 : 1);

        const dist = Math.sqrt(p.x * p.x + p.y * p.y);
        if (dist > orbRadius * 1.8) {
          p.x = (Math.random() - 0.5) * orbRadius * 0.6;
          p.y = (Math.random() - 0.5) * orbRadius * 0.6;
        }

        ctx.fillStyle = `hsla(${p.hue}, 90%, 75%, ${p.alpha * (speaking ? 0.9 : 0.6)})`;
        ctx.beginPath();
        ctx.arc(centerX + p.x, centerY + p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // 3. Fluid Organic Deformed Orb Body
      const numPoints = 64;
      ctx.beginPath();

      for (let i = 0; i <= numPoints; i++) {
        const angle = (i / numPoints) * Math.PI * 2;
        let distortion = 0;

        if (speaking) {
          distortion =
            Math.sin(angle * 4 + phase * 0.07) * 10 +
            Math.cos(angle * 7 - phase * 0.05) * 7 +
            Math.sin(angle * 2 + phase * 0.1) * 5;
        } else if (listening) {
          distortion = Math.sin(angle * 5 + phase * 0.04) * (6 + level * 24);
        } else if (thinking) {
          distortion =
            Math.sin(angle * 6 + phase * 0.09) * 8 +
            Math.cos(angle * 3 - phase * 0.06) * 6;
        } else {
          distortion = Math.sin(angle * 3 + phase * 0.025) * 3.5;
        }

        const r = orbRadius + distortion;
        const x = centerX + Math.cos(angle) * r;
        const y = centerY + Math.sin(angle) * r;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      // Fluid Radial Gradient Fill
      const fluidGrad = ctx.createRadialGradient(
        centerX - orbRadius * 0.3 * Math.cos(phase * 0.02),
        centerY - orbRadius * 0.3 * Math.sin(phase * 0.02),
        orbRadius * 0.1,
        centerX,
        centerY,
        orbRadius * 1.2
      );

      if (speaking) {
        fluidGrad.addColorStop(0, '#ffffff');
        fluidGrad.addColorStop(0.2, '#f472b6'); // pink-400
        fluidGrad.addColorStop(0.5, '#91a7ef'); // purple-400
        fluidGrad.addColorStop(0.8, '#38bdf8'); // sky-400
        fluidGrad.addColorStop(1, '#1e1b4b'); // indigo-950
      } else if (listening) {
        fluidGrad.addColorStop(0, '#ffffff');
        fluidGrad.addColorStop(0.25, '#22d3ee'); // cyan-400
        fluidGrad.addColorStop(0.55, '#38bdf8'); // sky-400
        fluidGrad.addColorStop(0.85, '#818cf8'); // indigo-400
        fluidGrad.addColorStop(1, '#0f172a');
      } else if (thinking) {
        fluidGrad.addColorStop(0, '#ffffff');
        fluidGrad.addColorStop(0.3, '#879eeb');
        fluidGrad.addColorStop(0.6, '#818cf8');
        fluidGrad.addColorStop(1, '#312e81');
      } else {
        fluidGrad.addColorStop(0, '#f1f5f9');
        fluidGrad.addColorStop(0.3, '#91a7ef');
        fluidGrad.addColorStop(0.7, '#6366f1');
        fluidGrad.addColorStop(1, '#0f172a');
      }

      ctx.fillStyle = fluidGrad;
      ctx.fill();

      // Glowing Rim Stroke
      ctx.lineWidth = 2;
      ctx.strokeStyle = speaking ? 'rgba(255, 255, 255, 0.75)' : 'rgba(255, 255, 255, 0.4)';
      ctx.stroke();

      // 4. Brilliant White-Hot Center Core
      const coreGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        orbRadius * 0.35
      );
      coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      coreGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.4)');
      coreGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, orbRadius * 0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      phase += 1;
      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative w-full h-full flex items-center justify-center ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
