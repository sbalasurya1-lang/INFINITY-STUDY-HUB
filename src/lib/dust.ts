/**
 * "Turn to dust" page transition.
 * Takes a picture-like copy (DOM clone) of the tab that is leaving, lays it over the page and
 * lets it crumble away with an SVG displacement filter while the new tab fades in underneath.
 * Never mounts React again, so nothing (microphone, timers) restarts. Safe if anything fails.
 */
const FILTER_ID = 'infinity-dust-filter';

function ensureFilter(): SVGFEDisplacementMapElement | null {
  let svg = document.getElementById(FILTER_ID + '-svg');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = FILTER_ID + '-svg';
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:fixed;width:0;height:0;pointer-events:none';
    svg.innerHTML = `<filter id="${FILTER_ID}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`;
    document.body.appendChild(svg);
  }
  return svg.querySelector('feDisplacementMap');
}

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function dustOut(source: HTMLElement | null, onEntered?: () => void) {
  try {
    if (!source || reduced() || typeof source.animate !== 'function') return;
    const rect = source.getBoundingClientRect();
    if (rect.width < 50 || rect.height < 50) return;
    const disp = ensureFilter();
    const ghost = source.cloneNode(true) as HTMLElement;
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    ghost.querySelectorAll('video,audio,iframe,canvas').forEach((n) => n.remove());
    ghost.querySelectorAll('input,textarea,button,a,select').forEach((n) => { n.setAttribute('tabindex', '-1'); });
    const h = Math.min(rect.height, window.innerHeight - Math.max(rect.top, 0));
    Object.assign(ghost.style, {
      position: 'fixed', left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: h + 'px',
      overflow: 'hidden', margin: '0', pointerEvents: 'none', zIndex: '9990', willChange: 'transform, opacity, filter',
      filter: disp ? `url(#${FILTER_ID})` : 'none', background: 'transparent',
    } as Partial<CSSStyleDeclaration>);
    ghost.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ghost);

    const DUR = 800;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / DUR);
      if (disp) disp.setAttribute('scale', String(Math.round(p * p * 260)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const anim = ghost.animate(
      [
        { opacity: 1, transform: 'translate3d(0,0,0) scale(1)', filter: disp ? `url(#${FILTER_ID}) blur(0px)` : 'blur(0px)' },
        { opacity: 0.85, offset: 0.35 },
        { opacity: 0, transform: 'translate3d(60px,-40px,0) scale(1.04)', filter: disp ? `url(#${FILTER_ID}) blur(6px)` : 'blur(6px)' },
      ],
      { duration: DUR, easing: 'cubic-bezier(.4,0,.8,.4)', fill: 'forwards' },
    );
    const cleanup = () => { cancelAnimationFrame(raf); ghost.remove(); if (disp) disp.setAttribute('scale', '0'); };
    anim.onfinish = cleanup;
    anim.oncancel = cleanup;
    setTimeout(cleanup, DUR + 400); // safety net
    sprinkle(rect, h);
    onEntered?.();
  } catch { /* the transition is decoration only */ }
}

/** a few drifting specks so it reads as dust, not just a blur */
function sprinkle(rect: DOMRect, h: number) {
  const wrap = document.createElement('div');
  Object.assign(wrap.style, { position: 'fixed', left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: h + 'px', pointerEvents: 'none', zIndex: '9991', overflow: 'hidden' } as Partial<CSSStyleDeclaration>);
  const N = 46;
  for (let i = 0; i < N; i++) {
    const d = document.createElement('i');
    const s = 2 + Math.random() * 4;
    Object.assign(d.style, {
      position: 'absolute', left: Math.random() * 100 + '%', top: Math.random() * 100 + '%', width: s + 'px', height: s + 'px',
      borderRadius: '50%', background: i % 3 ? 'rgba(180,200,255,.85)' : 'rgba(255,255,255,.9)', opacity: '0',
    } as Partial<CSSStyleDeclaration>);
    wrap.appendChild(d);
    d.animate(
      [{ opacity: 0, transform: 'translate(0,0)' }, { opacity: 0.9, offset: 0.2 }, { opacity: 0, transform: `translate(${80 + Math.random() * 160}px, ${-60 - Math.random() * 120}px)` }],
      { duration: 700 + Math.random() * 500, delay: Math.random() * 250, easing: 'ease-out', fill: 'forwards' },
    );
  }
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 1700);
}
