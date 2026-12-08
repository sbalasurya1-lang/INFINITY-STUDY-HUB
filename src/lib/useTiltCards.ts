import { useEffect } from 'react';

/**
 * 3D tilt + moving glare for any element with class "lp-tilt" inside the element with the given id.
 * One delegated listener (cheap), disabled on touch screens and for reduced-motion users.
 */
export function useTiltCards(containerId: string) {
  useEffect(() => {
    const root = document.getElementById(containerId);
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(hover: none)').matches) return;
    let active: HTMLElement | null = null;
    const reset = (el: HTMLElement | null) => { if (el) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); } };
    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest?.('.lp-tilt') as HTMLElement | null;
      if (active && active !== el) reset(active);
      active = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${(px - 0.5) * 12}deg`);
      el.style.setProperty('--rx', `${(0.5 - py) * 12}deg`);
      el.style.setProperty('--gx', `${px * 100}%`);
      el.style.setProperty('--gy', `${py * 100}%`);
    };
    const leave = () => { reset(active); active = null; };
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerleave', leave);
    return () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); };
  }, [containerId]);
}
