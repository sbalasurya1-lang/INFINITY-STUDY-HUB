import React, { useEffect, useRef } from 'react';

/**
 * Full-bleed animated "living gradient" background.
 * Soft colour masses drift on slow orbits while thin silk-like flow lines ripple across them,
 * so the hero reads like a looping video - but it is pure canvas: tiny, crisp at any size, no media file.
 *
 *  - renders at reduced resolution (the blur is the point) so it is cheap on phones
 *  - pauses when scrolled off-screen or when the tab is hidden
 *  - draws a single still frame when the user prefers reduced motion
 */

interface Blob {
  hue: number; // hsl hue
  sat: number;
  light: number;
  r: number; // radius as fraction of the shorter side
  ax: number; // x orbit amplitude (fraction of width)
  ay: number;
  fx: number; // frequencies
  fy: number;
  px: number; // phase
  py: number;
  cx: number; // centre
  cy: number;
  alpha: number;
}

const BLOBS: Blob[] = [
  { hue: 222, sat: 95, light: 58, r: 0.62, ax: 0.22, ay: 0.12, fx: 0.11, fy: 0.15, px: 0.0, py: 1.2, cx: 0.22, cy: 0.38, alpha: 0.55 },
  { hue: 262, sat: 90, light: 60, r: 0.55, ax: 0.2, ay: 0.16, fx: 0.13, fy: 0.09, px: 2.1, py: 0.4, cx: 0.74, cy: 0.3, alpha: 0.5 },
  { hue: 190, sat: 90, light: 50, r: 0.5, ax: 0.18, ay: 0.14, fx: 0.08, fy: 0.12, px: 4.0, py: 2.6, cx: 0.58, cy: 0.78, alpha: 0.42 },
  { hue: 330, sat: 85, light: 62, r: 0.36, ax: 0.14, ay: 0.1, fx: 0.15, fy: 0.1, px: 1.0, py: 3.3, cx: 0.86, cy: 0.72, alpha: 0.3 },
  { hue: 210, sat: 100, light: 62, r: 0.42, ax: 0.2, ay: 0.12, fx: 0.07, fy: 0.14, px: 5.2, py: 0.9, cx: 0.12, cy: 0.86, alpha: 0.38 },
];

const LINES = 34;

export const AuroraCanvas: React.FC<{ className?: string }> = ({ className = '' }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SCALE = 0.5; // internal resolution relative to CSS pixels
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;
    let visible = true;
    const t0 = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(2, Math.round(rect.width * SCALE));
      h = Math.max(2, Math.round(rect.height * SCALE));
      canvas.width = w;
      canvas.height = h;
    };

    const draw = (now: number) => {
      const t = (now - t0) / 1000;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#05060b';
      ctx.fillRect(0, 0, w, h);

      // 1. drifting colour masses (additive so overlaps glow)
      ctx.globalCompositeOperation = 'lighter';
      const base = Math.min(w, h);
      for (const b of BLOBS) {
        const x = (b.cx + Math.sin(t * b.fx * 2 + b.px) * b.ax) * w;
        const y = (b.cy + Math.cos(t * b.fy * 2 + b.py) * b.ay) * h;
        const pulse = 1 + Math.sin(t * 0.35 + b.px) * 0.08;
        const r = base * b.r * 1.25 * pulse;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `hsla(${b.hue}, ${b.sat}%, ${b.light}%, ${b.alpha})`);
        g.addColorStop(0.55, `hsla(${b.hue}, ${b.sat}%, ${b.light - 12}%, ${b.alpha * 0.35})`);
        g.addColorStop(1, `hsla(${b.hue}, ${b.sat}%, ${b.light - 20}%, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }

      // 2. silk flow lines - the "video" texture
      ctx.lineWidth = Math.max(1, w / 900);
      const midY = h * 0.56;
      for (let i = 0; i < LINES; i++) {
        const k = i / (LINES - 1); // 0..1
        const spread = (k - 0.5) * h * 0.62;
        const hue = 200 + k * 90 + Math.sin(t * 0.2) * 12;
        ctx.strokeStyle = `hsla(${hue}, 90%, ${66 + k * 10}%, ${0.05 + (1 - Math.abs(k - 0.5) * 2) * 0.11})`;
        ctx.beginPath();
        const steps = 48;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const x = u * w;
          const wave =
            Math.sin(u * 5.2 + t * 0.55 + k * 2.4) * h * 0.075 +
            Math.sin(u * 2.4 - t * 0.38 + k * 4.1) * h * 0.1 +
            Math.sin(u * 11 + t * 0.9 + k * 7) * h * 0.012;
          const y = midY + spread * (0.55 + 0.45 * Math.sin(u * 3.1 + t * 0.25)) + wave;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // 3. vignette so text stays readable
      ctx.globalCompositeOperation = 'source-over';
      const v = ctx.createRadialGradient(w / 2, h * 0.45, base * 0.2, w / 2, h * 0.5, Math.max(w, h) * 0.75);
      v.addColorStop(0, 'rgba(5,6,11,0.05)');
      v.addColorStop(1, 'rgba(5,6,11,0.78)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, w, h);
    };

    const loop = (now: number) => {
      if (!running) return;
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduce) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const sync = () => (visible && !document.hidden ? start() : stop());

    resize();
    draw(performance.now() + 4000);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        resize();
        draw(performance.now());
      });
      ro.observe(canvas);
    }
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        sync();
      });
      io.observe(canvas);
    }
    document.addEventListener('visibilitychange', sync);
    sync();

    return () => {
      stop();
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`block w-full h-full ${className}`} />;
};

export default AuroraCanvas;
