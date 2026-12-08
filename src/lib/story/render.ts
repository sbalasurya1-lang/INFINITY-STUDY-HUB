import { splitIntoSentences } from '../reader/text';
import type { Frame, Story, StoryScene } from './types';

/** Everything is drawn from the time alone, so any frame can be drawn on its own (for playing and for recording). */

export const VIDEO_W = 1280;
export const VIDEO_H = 720;
export const BRAND = 'Infinity Study Hub';

const FONT = "Manrope, 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif";
const C = {
  bg0: '#070a17',
  bg1: '#0f1530',
  ink: '#eef1ff',
  soft: '#aab3d6',
  dim: '#5f6a95',
  blue: '#5a74f0',
  blueLight: '#8da2ff',
  violet: '#8f7dfa',
  cyan: '#38bdf8',
  amber: '#fbbf24',
  green: '#34d399',
  pink: '#f472b6',
};
const ACCENTS = [C.blue, C.violet, C.cyan, C.amber, C.green, C.pink];

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeInOut = (x: number) => { const t = clamp01(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeBack = (x: number) => { const t = clamp01(x); const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

function setFont(ctx: CanvasRenderingContext2D, size: number, weight = 700) {
  ctx.font = `${weight} ${Math.round(size)}px ${FONT}`;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Choose the biggest font size (down to a minimum) where the text fits in the box. */
function fit(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number, start: number, min: number, weight: number) {
  let size = start;
  for (; size >= min; size -= 2) {
    setFont(ctx, size, weight);
    const lines = wrap(ctx, text, maxW);
    if (lines.length <= maxLines) return { size, lines };
  }
  setFont(ctx, min, weight);
  let lines = wrap(ctx, text, maxW);
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…';
  }
  return { size: min, lines };
}

/* ───────────────────────── brand shapes ───────────────────────── */

/** The figure-eight (infinity) curve. t from 0 to 2π. */
function lemniscate(t: number, scale: number): [number, number] {
  const s = Math.sin(t);
  const c = Math.cos(t);
  const d = 1 + s * s;
  return [(scale * c) / d, (scale * s * c) / d];
}

function drawInfinity(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, progress: number, time: number, width: number) {
  const steps = 160;
  const n = Math.max(2, Math.floor(steps * clamp01(progress)));
  const grad = ctx.createLinearGradient(cx - scale, cy, cx + scale, cy);
  grad.addColorStop(0, C.cyan);
  grad.addColorStop(0.5, C.blue);
  grad.addColorStop(1, C.violet);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = grad;
  ctx.shadowColor = C.blue;
  ctx.shadowBlur = width * 3.2;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (let i = 0; i <= n; i += 1) {
    const [x, y] = lemniscate((i / steps) * Math.PI * 2, scale);
    if (i === 0) ctx.moveTo(cx + x, cy + y);
    else ctx.lineTo(cx + x, cy + y);
  }
  ctx.stroke();
  ctx.restore();
  if (progress >= 1) {
    // a light that travels around the ring
    const [x, y] = lemniscate(((time * 0.35) % 1) * Math.PI * 2, scale);
    const g = ctx.createRadialGradient(cx + x, cy + y, 0, cx + x, cy + y, width * 5);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.3, 'rgba(141,162,255,0.55)');
    g.addColorStop(1, 'rgba(141,162,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx + x, cy + y, width * 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ───────────────────────── background and frame ───────────────────────── */

function background(ctx: CanvasRenderingContext2D, W: number, H: number, time: number) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.bg1);
  g.addColorStop(1, C.bg0);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const glow = (x: number, y: number, r: number, col: string, a: number) => {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, col.replace('1)', `${a})`));
    rg.addColorStop(1, col.replace('1)', '0)'));
    ctx.fillStyle = rg;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  glow(W * (0.22 + 0.05 * Math.sin(time * 0.3)), H * (0.28 + 0.05 * Math.cos(time * 0.25)), W * 0.5, 'rgba(90,116,240,1)', 0.2);
  glow(W * (0.82 + 0.04 * Math.cos(time * 0.27)), H * (0.78 + 0.05 * Math.sin(time * 0.22)), W * 0.46, 'rgba(143,125,250,1)', 0.17);

  // faint drifting stars
  for (let i = 0; i < 46; i += 1) {
    const x = (hash(i) * W + time * (4 + hash(i + 9) * 9)) % W;
    const y = hash(i + 100) * H;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * (0.6 + hash(i + 50)) + i));
    ctx.fillStyle = `rgba(190,205,255,${0.1 + 0.22 * tw})`;
    ctx.beginPath();
    ctx.arc(x, y, 0.8 + hash(i + 7) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // large faint ring behind everything
  ctx.save();
  ctx.globalAlpha = 0.07;
  drawInfinity(ctx, W * 0.5, H * 0.52, W * 0.46, 1, 0, 5);
  ctx.restore();
}

function brandMark(ctx: CanvasRenderingContext2D, W: number, H: number, story: Story, f: Frame, time: number) {
  const u = W / VIDEO_W;
  drawInfinity(ctx, 52 * u, 44 * u, 20 * u, 1, time, 3.4 * u);
  setFont(ctx, 20 * u, 800);
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(BRAND, 82 * u, 44 * u);

  setFont(ctx, 17 * u, 600);
  ctx.fillStyle = C.dim;
  ctx.textAlign = 'right';
  const t = story.title.length > 46 ? `${story.title.slice(0, 45)}…` : story.title;
  ctx.fillText(t, W - 46 * u, 44 * u);

  // progress along the very bottom
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, H - 6 * u, W, 6 * u);
  const pg = ctx.createLinearGradient(0, 0, W, 0);
  pg.addColorStop(0, C.cyan);
  pg.addColorStop(1, C.violet);
  ctx.fillStyle = pg;
  ctx.fillRect(0, H - 6 * u, W * clamp01(f.globalP), 6 * u);
}

/* ───────────────────────── intro and outro ───────────────────────── */

function drawIntro(ctx: CanvasRenderingContext2D, W: number, H: number, story: Story, f: Frame, time: number) {
  const u = W / VIDEO_W;
  const ringP = easeInOut(f.t / 1.5);
  drawInfinity(ctx, W / 2, H * 0.3, 118 * u, ringP, time, 8 * u);

  const a = easeOut((f.t - 0.9) / 0.8);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  setFont(ctx, 22 * u, 800);
  ctx.fillStyle = C.blueLight;
  ctx.fillText(BRAND.toUpperCase().split('').join(' '), W / 2, H * 0.3 + 108 * u);

  const t = fit(ctx, story.title, W * 0.8, 2, 68 * u, 38 * u, 800);
  const lineH = t.size * 1.18;
  const top = H * 0.3 + 168 * u + (1 - easeOut((f.t - 1.0) / 0.9)) * 24 * u;
  ctx.fillStyle = C.ink;
  t.lines.forEach((l, i) => ctx.fillText(l, W / 2, top + t.size + i * lineH));

  if (story.tagline) {
    setFont(ctx, 26 * u, 600);
    ctx.fillStyle = C.soft;
    const tg = fit(ctx, story.tagline, W * 0.7, 2, 26 * u, 20 * u, 600);
    tg.lines.forEach((l, i) => ctx.fillText(l, W / 2, top + t.size + t.lines.length * lineH + 18 * u + (i + 1) * tg.size * 1.3));
  }
  ctx.restore();
}

function drawOutro(ctx: CanvasRenderingContext2D, W: number, H: number, story: Story, f: Frame, time: number) {
  const u = W / VIDEO_W;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  setFont(ctx, 50 * u, 800);
  ctx.fillStyle = C.ink;
  ctx.globalAlpha = easeOut(f.t / 0.6);
  ctx.fillText('Quick recap', 90 * u, 170 * u);
  ctx.globalAlpha = 1;

  const items = story.recap.length > 0 ? story.recap : story.scenes.slice(0, 3).map((s) => s.heading);
  items.slice(0, 4).forEach((text, i) => {
    const a = easeOut((f.t - 0.5 - i * 0.55) / 0.6);
    if (a <= 0) return;
    const y = 215 * u + i * 92 * u;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate((1 - a) * 40 * u, 0);
    const col = ACCENTS[i % ACCENTS.length];
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    rr(ctx, 90 * u, y, W - 180 * u, 74 * u, 18 * u);
    ctx.fill();
    ctx.fillStyle = col;
    rr(ctx, 90 * u, y, 8 * u, 74 * u, 4 * u);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(140 * u, y + 37 * u, 17 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.bg0;
    ctx.lineWidth = 4 * u;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(132 * u, y + 37 * u);
    ctx.lineTo(138 * u, y + 44 * u);
    ctx.lineTo(149 * u, y + 30 * u);
    ctx.stroke();
    const fitted = fit(ctx, text, W - 340 * u, 2, 28 * u, 20 * u, 700);
    ctx.fillStyle = C.ink;
    ctx.textBaseline = 'middle';
    fitted.lines.forEach((l, k) => ctx.fillText(l, 178 * u, y + 37 * u + (k - (fitted.lines.length - 1) / 2) * fitted.size * 1.2));
    ctx.restore();
  });

  const fa = easeOut((f.t - 3) / 0.8);
  if (fa > 0) {
    ctx.save();
    ctx.globalAlpha = fa;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    setFont(ctx, 24 * u, 700);
    ctx.fillStyle = C.soft;
    ctx.fillText(`Made with ${BRAND}`, W / 2, H - 52 * u);
    ctx.restore();
  }
}

/* ───────────────────────── scene pictures ───────────────────────── */

interface Box { x: number; y: number; w: number; h: number }

function pointCard(ctx: CanvasRenderingContext2D, label: string, cx: number, cy: number, maxW: number, color: string, pop: number, pulse: number, u: number) {
  if (pop <= 0) return;
  const scale = 0.6 + 0.4 * easeBack(pop);
  const fitted = fit(ctx, label, maxW - 40 * u, 3, 28 * u, 17 * u, 700);
  const lh = fitted.size * 1.2;
  const h = Math.max(64 * u, fitted.lines.length * lh + 30 * u);
  const w = Math.min(maxW, Math.max(...fitted.lines.map((l) => ctx.measureText(l).width)) + 48 * u);
  ctx.save();
  ctx.globalAlpha = clamp01(pop * 1.4);
  ctx.translate(cx, cy);
  ctx.scale(scale + pulse * 0.025, scale + pulse * 0.025);
  ctx.shadowColor = color;
  ctx.shadowBlur = (10 + pulse * 18) * u;
  ctx.fillStyle = 'rgba(14,19,46,0.94)';
  rr(ctx, -w / 2, -h / 2, w, h, 20 * u);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.5 * u;
  ctx.strokeStyle = color;
  rr(ctx, -w / 2, -h / 2, w, h, 20 * u);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitted.lines.forEach((l, i) => ctx.fillText(l, 0, (i - (fitted.lines.length - 1) / 2) * lh));
  ctx.restore();
}

function revealOf(i: number, n: number, p: number): number {
  const start = (i + 0.35) / (n + 0.9);
  return clamp01((p - start) / 0.09);
}

function activeIndex(n: number, p: number): number {
  let idx = -1;
  for (let i = 0; i < n; i += 1) if (revealOf(i, n, p) > 0) idx = i;
  return idx;
}

function drawHub(ctx: CanvasRenderingContext2D, scene: StoryScene, b: Box, p: number, time: number, u: number) {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const n = scene.points.length;
  const rx = b.w * 0.36;
  const ry = b.h * 0.36;
  const act = activeIndex(n, p);

  // spokes first
  scene.points.forEach((_, i) => {
    const ang = -Math.PI / 2 + (i / Math.max(1, n)) * Math.PI * 2;
    const x = cx + Math.cos(ang) * rx;
    const y = cy + Math.sin(ang) * ry;
    const r = revealOf(i, n, p);
    if (r <= 0) return;
    ctx.strokeStyle = ACCENTS[i % ACCENTS.length];
    ctx.globalAlpha = 0.55 * r;
    ctx.lineWidth = 3 * u;
    ctx.setLineDash([10 * u, 8 * u]);
    ctx.lineDashOffset = -time * 24 * u;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + (x - cx) * r, cy + (y - cy) * r);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  });

  // centre
  const cr = 74 * u + Math.sin(time * 2) * 2 * u;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
  g.addColorStop(0, C.violet);
  g.addColorStop(1, C.blue);
  ctx.save();
  ctx.shadowColor = C.blue;
  ctx.shadowBlur = 36 * u;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, cr, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const hf = fit(ctx, scene.heading, cr * 1.55, 3, 24 * u, 14 * u, 800);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  hf.lines.forEach((l, i) => ctx.fillText(l, cx, cy + (i - (hf.lines.length - 1) / 2) * hf.size * 1.15));

  scene.points.forEach((label, i) => {
    const ang = -Math.PI / 2 + (i / Math.max(1, n)) * Math.PI * 2;
    pointCard(ctx, label, cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, Math.min(300 * u, b.w * 0.3), ACCENTS[i % ACCENTS.length], revealOf(i, n, p), i === act ? 0.5 + 0.5 * Math.sin(time * 4) : 0, u);
  });
}

function drawFlow(ctx: CanvasRenderingContext2D, scene: StoryScene, b: Box, p: number, time: number, u: number) {
  const n = scene.points.length;
  const gap = 44 * u;
  const cardW = Math.min(250 * u, (b.w - gap * (n - 1)) / n);
  const total = n * cardW + (n - 1) * gap;
  const x0 = b.x + (b.w - total) / 2;
  const cy = b.y + b.h / 2;
  const act = activeIndex(n, p);

  for (let i = 0; i < n - 1; i += 1) {
    const r = clamp01((revealOf(i + 1, n, p) - 0.1) / 0.9);
    if (r <= 0) continue;
    const xa = x0 + i * (cardW + gap) + cardW / 2 + cardW / 2 - 6 * u;
    const xb = xa + (gap + 12 * u) * r;
    ctx.strokeStyle = C.blueLight;
    ctx.lineWidth = 4 * u;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(xa, cy);
    ctx.lineTo(xb, cy);
    ctx.stroke();
    if (r > 0.85) {
      ctx.fillStyle = C.blueLight;
      ctx.beginPath();
      ctx.moveTo(xb + 8 * u, cy);
      ctx.lineTo(xb - 6 * u, cy - 9 * u);
      ctx.lineTo(xb - 6 * u, cy + 9 * u);
      ctx.closePath();
      ctx.fill();
    }
  }
  scene.points.forEach((label, i) => {
    const cx = x0 + i * (cardW + gap) + cardW / 2;
    const r = revealOf(i, n, p);
    pointCard(ctx, label, cx, cy, cardW, ACCENTS[i % ACCENTS.length], r, i === act ? 0.5 + 0.5 * Math.sin(time * 4) : 0, u);
    if (r > 0) {
      ctx.save();
      ctx.globalAlpha = r;
      ctx.fillStyle = ACCENTS[i % ACCENTS.length];
      ctx.beginPath();
      ctx.arc(cx, cy - 78 * u - Math.max(0, 1 - r) * 10 * u, 17 * u, 0, Math.PI * 2);
      ctx.fill();
      setFont(ctx, 20 * u, 800);
      ctx.fillStyle = C.bg0;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), cx, cy - 78 * u - Math.max(0, 1 - r) * 10 * u + 1);
      ctx.restore();
    }
  });
}

function drawCycle(ctx: CanvasRenderingContext2D, scene: StoryScene, b: Box, p: number, time: number, u: number) {
  const n = scene.points.length;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const rx = b.w * 0.3;
  const ry = b.h * 0.38;
  const act = activeIndex(n, p);
  const pos = (i: number): [number, number, number] => {
    const ang = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return [cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, ang];
  };

  // the loop line, drawn as far as the story has got
  const shown = act < 0 ? 0 : Math.min(n, act + clamp01(revealOf(Math.min(n - 1, act + 1), n, p) >= 0 ? 1 : 0));
  const sweep = ((Math.max(0, act) + (p < 0.98 ? 0.0 : 1)) / n) * Math.PI * 2 + (act >= n - 1 ? Math.PI * 2 / n : 0);
  ctx.strokeStyle = 'rgba(141,162,255,0.55)';
  ctx.lineWidth = 4 * u;
  ctx.setLineDash([14 * u, 10 * u]);
  ctx.lineDashOffset = -time * 30 * u;
  ctx.beginPath();
  const upto = Math.min(Math.PI * 2, shown > 0 ? sweep : 0.001);
  for (let a = 0; a <= upto + 1e-6; a += 0.04) {
    const ang = -Math.PI / 2 + a;
    const x = cx + Math.cos(ang) * rx;
    const y = cy + Math.sin(ang) * ry;
    if (a === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // centre label
  const cf = fit(ctx, scene.heading, rx * 1.1, 3, 30 * u, 16 * u, 800);
  ctx.fillStyle = C.soft;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  cf.lines.forEach((l, i) => ctx.fillText(l, cx, cy + (i - (cf.lines.length - 1) / 2) * cf.size * 1.2));

  scene.points.forEach((label, i) => {
    const [x, y] = pos(i);
    pointCard(ctx, label, x, y, Math.min(260 * u, b.w * 0.26), ACCENTS[i % ACCENTS.length], revealOf(i, n, p), i === act ? 0.5 + 0.5 * Math.sin(time * 4) : 0, u);
  });
}

function drawList(ctx: CanvasRenderingContext2D, scene: StoryScene, b: Box, p: number, time: number, u: number) {
  const n = scene.points.length;
  const rowH = Math.min(86 * u, b.h / n);
  const total = rowH * n;
  const y0 = b.y + (b.h - total) / 2;
  const w = Math.min(b.w, 860 * u);
  const x0 = b.x + (b.w - w) / 2;
  const act = activeIndex(n, p);
  scene.points.forEach((label, i) => {
    const r = revealOf(i, n, p);
    if (r <= 0) return;
    const y = y0 + i * rowH;
    const col = ACCENTS[i % ACCENTS.length];
    ctx.save();
    ctx.globalAlpha = clamp01(r * 1.5);
    ctx.translate((1 - easeOut(r)) * -60 * u, 0);
    ctx.fillStyle = i === act ? 'rgba(90,116,240,0.2)' : 'rgba(255,255,255,0.06)';
    rr(ctx, x0, y + 6 * u, w, rowH - 12 * u, 18 * u);
    ctx.fill();
    ctx.fillStyle = col;
    rr(ctx, x0, y + 6 * u, 8 * u, rowH - 12 * u, 4 * u);
    ctx.fill();
    const cy = y + rowH / 2;
    ctx.beginPath();
    ctx.arc(x0 + 52 * u, cy, 17 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.bg0;
    ctx.lineWidth = 4 * u;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const k = easeOut(r * 1.4);
    ctx.moveTo(x0 + 44 * u, cy);
    if (k > 0.3) ctx.lineTo(x0 + 50 * u, cy + 7 * u);
    if (k > 0.6) ctx.lineTo(x0 + 61 * u, cy - 8 * u);
    ctx.stroke();
    const f = fit(ctx, label, w - 130 * u, 2, 30 * u, 18 * u, 700);
    ctx.fillStyle = C.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    f.lines.forEach((l, li) => ctx.fillText(l, x0 + 88 * u, cy + (li - (f.lines.length - 1) / 2) * f.size * 1.2));
    ctx.restore();
  });
  void time;
}

/* ───────────────────────── captions ───────────────────────── */

const sentenceCache = new WeakMap<StoryScene, string[]>();
function sentencesOf(scene: StoryScene): string[] {
  let s = sentenceCache.get(scene);
  if (!s) {
    s = splitIntoSentences(scene.narration);
    if (s.length === 0) s = [scene.narration];
    sentenceCache.set(scene, s);
  }
  return s;
}

function drawCaption(ctx: CanvasRenderingContext2D, W: number, H: number, scene: StoryScene, p: number) {
  const u = W / VIDEO_W;
  const sentences = sentencesOf(scene);
  const totalChars = sentences.reduce((n, s) => n + s.length + 1, 0);
  const pos = clamp01(p * 1.02) * totalChars;
  let acc = 0;
  let idx = sentences.length - 1;
  for (let i = 0; i < sentences.length; i += 1) {
    if (pos < acc + sentences[i].length + 1) {
      idx = i;
      break;
    }
    acc += sentences[i].length + 1;
  }
  const sentence = sentences[idx];
  const spokenChars = Math.max(0, Math.min(sentence.length, pos - acc));

  const maxW = W - 200 * u;
  const f = fit(ctx, sentence, maxW, 3, 32 * u, 22 * u, 700);
  const lh = f.size * 1.4;
  const boxH = f.lines.length * lh + 30 * u;
  const boxY = H - 34 * u - boxH;

  ctx.fillStyle = 'rgba(6,9,22,0.82)';
  rr(ctx, 80 * u, boxY, W - 160 * u, boxH, 24 * u);
  ctx.fill();
  ctx.strokeStyle = 'rgba(141,162,255,0.28)';
  ctx.lineWidth = 1.5 * u;
  rr(ctx, 80 * u, boxY, W - 160 * u, boxH, 24 * u);
  ctx.stroke();

  setFont(ctx, f.size, 700);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let charAt = 0;
  f.lines.forEach((line, li) => {
    const y = boxY + 15 * u + lh * li + lh / 2;
    const lw = ctx.measureText(line).width;
    let x = W / 2 - lw / 2;
    // draw word by word: already-spoken words are bright, the rest are soft
    const words = line.split(' ');
    words.forEach((w, wi) => {
      const spoken = charAt + w.length <= spokenChars + 0.5;
      ctx.fillStyle = spoken ? C.ink : '#7f8ab4';
      ctx.fillText(w, x, y);
      x += ctx.measureText(w + (wi < words.length - 1 ? ' ' : '')).width;
      charAt += w.length + 1;
    });
  });
}

/* ───────────────────────── the scene ───────────────────────── */

function drawScene(ctx: CanvasRenderingContext2D, W: number, H: number, story: Story, f: Frame, time: number) {
  const u = W / VIDEO_W;
  const scene = story.scenes[f.scene];
  if (!scene) return;
  const enter = easeOut(f.t / 0.6);
  const exit = f.dur - f.t < 0.35 ? clamp01((f.dur - f.t) / 0.35) : 1;
  ctx.save();
  ctx.globalAlpha = Math.min(enter, exit);

  // part counter and heading
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  setFont(ctx, 20 * u, 800);
  ctx.fillStyle = C.blueLight;
  ctx.fillText(`Part ${f.scene + 1} of ${story.scenes.length}`, 90 * u, 118 * u);
  const hf = fit(ctx, scene.heading, W - 180 * u, 1, 52 * u, 30 * u, 800);
  ctx.fillStyle = C.ink;
  ctx.fillText(hf.lines[0], 90 * u + (1 - enter) * -30 * u, 172 * u);

  // the picture
  const captionTop = H - 34 * u - 3 * 45 * u - 30 * u;
  const box: Box = { x: 70 * u, y: 200 * u, w: W - 140 * u, h: Math.max(240 * u, captionTop - 200 * u - 8 * u) };
  const points = scene.points.length > 0 ? scene.points : [scene.heading];
  const sc: StoryScene = { ...scene, points };
  ctx.textBaseline = 'middle';
  if (sc.layout === 'flow') drawFlow(ctx, sc, box, f.p, time, u);
  else if (sc.layout === 'cycle' && points.length >= 3) drawCycle(ctx, sc, box, f.p, time, u);
  else if (sc.layout === 'list') drawList(ctx, sc, box, f.p, time, u);
  else drawHub(ctx, sc, box, f.p, time, u);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = Math.min(enter, exit);
  drawCaption(ctx, W, H, scene, f.p);
  ctx.restore();
}

/** Draw one frame of the video. */
export function drawFrame(ctx: CanvasRenderingContext2D, W: number, H: number, story: Story, f: Frame, time: number) {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  background(ctx, W, H, time);
  if (f.kind === 'intro') drawIntro(ctx, W, H, story, f, time);
  else if (f.kind === 'outro') drawOutro(ctx, W, H, story, f, time);
  else drawScene(ctx, W, H, story, f, time);
  brandMark(ctx, W, H, story, f, time);
  ctx.restore();
}
