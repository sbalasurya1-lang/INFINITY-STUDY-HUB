import React, { useEffect, useRef } from 'react';

export type LivePhase = 'idle' | 'listening' | 'thinking' | 'speaking';

/**
 * A soft, flowing orb in the style of modern voice assistants.
 * Everything (size, speed, brightness, wobble) eases toward a target for the current phase, so changing from
 * "listening" to "thinking" to "speaking" glides instead of snapping. Pure canvas, pauses when hidden.
 */
export const FlowOrb: React.FC<{ phase: LivePhase; level: number; className?: string }> = ({ phase, level, className = '' }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ phase, level });
  live.current = { phase, level };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let running = false;
    let visible = true;
    let size = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // eased state
    const st = { energy: 0.25, speed: 0.4, glow: 0.5, wobble: 0.04, hue: 215, lvl: 0 };
    let t = 0;
    let last = performance.now();

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      size = Math.max(120, Math.min(r.width, r.height));
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
    };

    const targets = (p: LivePhase, lvl: number) => {
      switch (p) {
        case 'listening':
          return { energy: 0.42 + lvl * 0.5, speed: 0.9, glow: 0.85, wobble: 0.07 + lvl * 0.1, hue: 195 };
        case 'thinking':
          return { energy: 0.3, speed: 2.2, glow: 0.7, wobble: 0.05, hue: 265 };
        case 'speaking':
          return { energy: 0.52, speed: 1.3, glow: 1, wobble: 0.13, hue: 230 };
        default:
          return { energy: 0.22, speed: 0.35, glow: 0.45, wobble: 0.035, hue: 218 };
      }
    };

    const ease = (a: number, b: number, k: number) => a + (b - a) * k;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { phase: p, level: l } = live.current;
      const tg = targets(p, l);
      const k = 1 - Math.pow(0.0015, dt); // frame-rate independent easing
      st.energy = ease(st.energy, tg.energy, k);
      st.speed = ease(st.speed, tg.speed, k);
      st.glow = ease(st.glow, tg.glow, k);
      st.wobble = ease(st.wobble, tg.wobble, k);
      st.hue = ease(st.hue, tg.hue, k);
      st.lvl = ease(st.lvl, l, 1 - Math.pow(0.0001, dt));
      t += dt * st.speed;

      const W = canvas.width / dpr;
      const H = canvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2;
      const cy = H / 2;
      const R = size * 0.5 * (0.5 + st.energy * 0.55);

      // outer halo
      ctx.globalCompositeOperation = 'lighter';
      const halo = ctx.createRadialGradient(cx, cy, R * 0.4, cx, cy, R * 2.3);
      halo.addColorStop(0, `hsla(${st.hue}, 95%, 60%, ${0.28 * st.glow})`);
      halo.addColorStop(0.5, `hsla(${st.hue + 50}, 90%, 55%, ${0.1 * st.glow})`);
      halo.addColorStop(1, 'hsla(220, 90%, 50%, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      // three morphing, overlapping blobs = the flowing body
      const layers = [
        { h: st.hue - 20, a: 0.9, off: 0, s: 1 },
        { h: st.hue + 45, a: 0.75, off: 2.1, s: 0.92 },
        { h: st.hue + 110, a: 0.6, off: 4.2, s: 0.84 },
      ];
      for (const L of layers) {
        const pts = 64;
        ctx.beginPath();
        for (let i = 0; i <= pts; i++) {
          const ang = (i / pts) * Math.PI * 2;
          const n =
            Math.sin(ang * 3 + t * 1.7 + L.off) * st.wobble +
            Math.sin(ang * 5 - t * 1.2 + L.off * 1.3) * st.wobble * 0.55 +
            Math.sin(ang * 2 + t * 0.8) * st.wobble * 0.7;
          const r = R * L.s * (1 + n + st.lvl * 0.08);
          const x = cx + Math.cos(ang) * r + Math.sin(t * 0.6 + L.off) * R * 0.06;
          const y = cy + Math.sin(ang) * r + Math.cos(t * 0.5 + L.off) * R * 0.06;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        const g = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.3, R * 0.05, cx, cy, R * 1.15);
        g.addColorStop(0, `hsla(${L.h + 25}, 100%, 78%, ${L.a * 0.95})`);
        g.addColorStop(0.55, `hsla(${L.h}, 95%, 58%, ${L.a * 0.7})`);
        g.addColorStop(1, `hsla(${L.h - 20}, 90%, 42%, ${L.a * 0.15})`);
        ctx.fillStyle = g;
        ctx.fill();
      }

      // soft ripples while listening/speaking
      if (p === 'listening' || p === 'speaking') {
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.55 + i / 3) % 1;
          ctx.beginPath();
          ctx.arc(cx, cy, R * (1.05 + ph * 0.75), 0, Math.PI * 2);
          ctx.strokeStyle = `hsla(${st.hue + 20}, 95%, 70%, ${(1 - ph) * 0.22})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    };

    const loop = (now: number) => {
      if (!running) return;
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduce) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const sync = () => (visible && !document.hidden ? start() : stop());

    resize();
    draw(performance.now());
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { resize(); draw(performance.now()); }) : null;
    ro?.observe(canvas);
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((e) => { visible = e[0]?.isIntersecting ?? true; sync(); }) : null;
    io?.observe(canvas);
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

export default FlowOrb;
