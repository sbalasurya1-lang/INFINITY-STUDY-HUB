import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Hero3D — the landing page's WebGL scene.
 *  - a glowing gradient infinity ring with light pulses flowing along it
 *  - an orbiting atom, an open book, a chemistry flask, a dodecahedron & a cube
 *  - a starfield, with mouse / touch parallax
 * Pauses when off-screen or tab hidden, respects reduced-motion, and
 * silently renders nothing if WebGL is unavailable (CSS glow remains behind it).
 */

const CYAN = 0x38bdf8;
const VIOLET = 0xa855f7;
const PINK = 0xec4899;
const AMBER = 0xfbbf24;

/** Lemniscate of Gerono / Bernoulli-like figure-eight in the XY plane, with gentle Z weave. */
function infinityPoint(t: number, scale: number, target = new THREE.Vector3()) {
  const s = Math.sin(t);
  const c = Math.cos(t);
  const d = 1 + s * s;
  return target.set((scale * 1.55 * c) / d, (scale * 1.55 * s * c) / d, Math.sin(t * 2) * 0.35 * scale);
}

class InfinityCurve extends THREE.Curve<THREE.Vector3> {
  scale: number;
  constructor(scale = 1) {
    super();
    this.scale = scale;
  }
  getPoint(u: number, target = new THREE.Vector3()) {
    return infinityPoint(u * Math.PI * 2, this.scale, target);
  }
}

function makeGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const Hero3D: React.FC<{ className?: string }> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return; // no WebGL — the page's CSS glow stays as the fallback
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmall = () => mount.clientWidth < 700;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 11);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(o: T): T => {
      disposables.push(o);
      return o;
    };

    // ---------- Lights ----------
    scene.add(new THREE.AmbientLight(0x8b7bd8, 0.9));
    const key = new THREE.PointLight(CYAN, 60, 40, 1.6);
    key.position.set(-5, 4, 6);
    const rim = new THREE.PointLight(PINK, 55, 40, 1.6);
    rim.position.set(6, -3, 5);
    const top = new THREE.PointLight(VIOLET, 45, 40, 1.6);
    top.position.set(0, 6, -2);
    scene.add(key, rim, top);

    // Root group that follows the mouse
    const root = new THREE.Group();
    scene.add(root);

    // ---------- Infinity ring ----------
    const curve = new InfinityCurve(2.35);
    const tubeSeg = 420;
    const tubeGeo = track(new THREE.TubeGeometry(curve, tubeSeg, 0.2, 28, true));
    // gradient vertex colours along the length
    const colors: number[] = [];
    const pos = tubeGeo.attributes.position;
    const cA = new THREE.Color(CYAN);
    const cB = new THREE.Color(VIOLET);
    const cC = new THREE.Color(PINK);
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const u = (Math.floor(i / 29) % tubeSeg) / tubeSeg; // 28 radial + 1
      const k = (Math.sin(u * Math.PI * 2 - Math.PI / 2) + 1) / 2; // 0..1..0
      if (k < 0.5) tmp.copy(cA).lerp(cB, k * 2);
      else tmp.copy(cB).lerp(cC, (k - 0.5) * 2);
      colors.push(tmp.r, tmp.g, tmp.b);
    }
    tubeGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const tubeMat = track(
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        metalness: 0.35,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.15,
        emissive: 0x3b1d8f,
        emissiveIntensity: 0.55,
      }),
    );
    const ring = new THREE.Mesh(tubeGeo, tubeMat);
    root.add(ring);

    // outer soft glow shell
    const haloMat = track(
      new THREE.MeshBasicMaterial({ color: VIOLET, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    const halo = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 240, 0.42, 16, true)), haloMat);
    root.add(halo);

    // ---------- Light pulses travelling the ring ----------
    const glowTex = track(makeGlowTexture());
    const pulseCount = 7;
    const pulses: THREE.Sprite[] = [];
    for (let i = 0; i < pulseCount; i++) {
      const mat = track(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: i % 2 ? CYAN : AMBER,
          blending: THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false,
        }),
      );
      const sp = new THREE.Sprite(mat);
      sp.scale.setScalar(0.95);
      root.add(sp);
      pulses.push(sp);
    }

    // ---------- Atom (left-top orbit) ----------
    const atom = new THREE.Group();
    const nucleus = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.32, 32, 32)),
      track(new THREE.MeshStandardMaterial({ color: AMBER, emissive: 0xf59e0b, emissiveIntensity: 1.1, roughness: 0.3 })),
    );
    atom.add(nucleus);
    const orbitMat = track(new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.75 }));
    const orbitGeo = track(new THREE.TorusGeometry(0.85, 0.016, 8, 96));
    const electronGeo = track(new THREE.SphereGeometry(0.075, 16, 16));
    const electronMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const electrons: { mesh: THREE.Mesh; speed: number; phase: number; pivot: THREE.Group }[] = [];
    [0, Math.PI / 3, -Math.PI / 3].forEach((rot, i) => {
      const pivot = new THREE.Group();
      pivot.rotation.z = rot;
      pivot.rotation.x = Math.PI / 2.6;
      const o = new THREE.Mesh(orbitGeo, orbitMat);
      pivot.add(o);
      const e = new THREE.Mesh(electronGeo, electronMat);
      pivot.add(e);
      electrons.push({ mesh: e, speed: 1.4 + i * 0.35, phase: i * 2.1, pivot });
      atom.add(pivot);
    });
    atom.position.set(-2.3, 2.9, 0.8);
    root.add(atom);

    // ---------- Open book (right-bottom) ----------
    const book = new THREE.Group();
    const pageMat = track(new THREE.MeshStandardMaterial({ color: 0xf5f3ff, roughness: 0.6, emissive: 0x4c1d95, emissiveIntensity: 0.15 }));
    const coverMat = track(new THREE.MeshStandardMaterial({ color: PINK, roughness: 0.35, metalness: 0.2, emissive: 0x9d174d, emissiveIntensity: 0.35 }));
    const pageGeo = track(new THREE.BoxGeometry(1.05, 0.06, 1.4));
    const coverGeo = track(new THREE.BoxGeometry(1.15, 0.05, 1.5));
    const makeHalf = (side: 1 | -1) => {
      const g = new THREE.Group();
      const cover = new THREE.Mesh(coverGeo, coverMat);
      cover.position.y = -0.06;
      const pages = new THREE.Mesh(pageGeo, pageMat);
      const pages2 = new THREE.Mesh(pageGeo, pageMat);
      pages2.position.y = 0.065;
      pages2.scale.set(0.97, 1, 0.97);
      g.add(cover, pages, pages2);
      g.position.x = side * 0.56;
      g.rotation.z = side * -0.28;
      return g;
    };
    book.add(makeHalf(1), makeHalf(-1));
    book.position.set(3.2, -2.3, 1.0);
    book.rotation.set(0.9, -0.5, 0);
    root.add(book);

    // ---------- Chemistry flask (left-bottom) ----------
    const flask = new THREE.Group();
    const glassMat = track(
      new THREE.MeshPhysicalMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0, transmission: 0.2, clearcoat: 1 }),
    );
    const liquidMat = track(new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.9, roughness: 0.2 }));
    const body = new THREE.Mesh(track(new THREE.SphereGeometry(0.62, 32, 32)), glassMat);
    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.17, 0.2, 0.75, 24)), glassMat);
    neck.position.y = 0.78;
    const liquid = new THREE.Mesh(track(new THREE.SphereGeometry(0.5, 32, 32, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55)), liquidMat);
    liquid.position.y = -0.08;
    flask.add(body, neck, liquid);
    // bubbles
    const bubbleGeo = track(new THREE.SphereGeometry(0.05, 12, 12));
    const bubbleMat = track(new THREE.MeshBasicMaterial({ color: 0xa7f3d0, transparent: true, opacity: 0.8 }));
    const bubbles: { m: THREE.Mesh; off: number }[] = [];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(bubbleGeo, bubbleMat);
      flask.add(m);
      bubbles.push({ m, off: i / 5 });
    }
    flask.position.set(-1.9, -3.0, 1.2);
    flask.rotation.z = 0.2;
    root.add(flask);

    // ---------- Floating solids ----------
    const wireDodeca = new THREE.Mesh(
      track(new THREE.DodecahedronGeometry(0.62)),
      track(new THREE.MeshStandardMaterial({ color: VIOLET, wireframe: true, emissive: VIOLET, emissiveIntensity: 0.9 })),
    );
    wireDodeca.position.set(3.6, 2.5, -0.5);
    root.add(wireDodeca);

    const cube = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.62, 0.62, 0.62)),
      track(new THREE.MeshPhysicalMaterial({ color: CYAN, metalness: 0.5, roughness: 0.15, clearcoat: 1, emissive: 0x0369a1, emissiveIntensity: 0.4 })),
    );
    cube.position.set(1.0, -3.7, 1.4);
    root.add(cube);

    const octa = new THREE.Mesh(
      track(new THREE.OctahedronGeometry(0.34)),
      track(new THREE.MeshStandardMaterial({ color: AMBER, emissive: 0xd97706, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.4 })),
    );
    octa.position.set(1.3, 3.7, 1.0);
    root.add(octa);

    // ---------- Starfield + dust ----------
    const starCount = isSmall() ? 450 : 1100;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const palette = [new THREE.Color(0xffffff), new THREE.Color(CYAN), new THREE.Color(PINK), new THREE.Color(VIOLET)];
    for (let i = 0; i < starCount; i++) {
      const r = 8 + Math.random() * 28;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      starPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.7;
      starPos[i * 3 + 2] = r * Math.cos(ph) - 6;
      const c = palette[Math.floor(Math.random() * palette.length)];
      starCol[i * 3] = c.r;
      starCol[i * 3 + 1] = c.g;
      starCol[i * 3 + 2] = c.b;
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const stars = new THREE.Points(
      starGeo,
      track(new THREE.PointsMaterial({ size: 0.075, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 })),
    );
    scene.add(stars);

    // ---------- Sizing ----------
    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      // pull the camera back on narrow / portrait screens so the whole scene fits
      const portrait = camera.aspect < 1;
      camera.position.z = portrait ? 11 + (1 - camera.aspect) * 9 : camera.aspect < 1.4 ? 12.5 : 11;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // ---------- Pointer parallax ----------
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      const r = mount.getBoundingClientRect();
      pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    // ---------- Loop ----------
    let raf = 0;
    let running = false;
    let visible = true;
    const clock = new THREE.Clock();
    const p = new THREE.Vector3();

    const frame = () => {
      const t = clock.getElapsedTime();
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;

      root.rotation.y = pointer.x * 0.4 + Math.sin(t * 0.35) * 0.22;
      root.rotation.x = pointer.y * 0.22 + Math.sin(t * 0.27) * 0.06;
      root.position.y = Math.sin(t * 0.6) * 0.08;

      ring.rotation.z = Math.sin(t * 0.25) * 0.05;
      halo.rotation.copy(ring.rotation);
      haloMat.opacity = 0.09 + Math.sin(t * 1.6) * 0.03;

      pulses.forEach((sp, i) => {
        const u = ((t * 0.07 + i / pulseCount) % 1) * Math.PI * 2;
        infinityPoint(u, 2.35, p);
        sp.position.copy(p);
        sp.scale.setScalar(0.8 + Math.sin(t * 3 + i) * 0.18);
      });

      atom.rotation.y = t * 0.5;
      atom.rotation.x = Math.sin(t * 0.4) * 0.3;
      atom.position.y = 2.9 + Math.sin(t * 0.9) * 0.18;
      electrons.forEach((el) => {
        const a = t * el.speed + el.phase;
        el.mesh.position.set(Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0);
      });

      book.rotation.y = -0.5 + Math.sin(t * 0.55) * 0.35;
      book.position.y = -2.3 + Math.sin(t * 0.8 + 1) * 0.2;

      flask.rotation.z = 0.2 + Math.sin(t * 0.7) * 0.08;
      flask.position.y = -3.0 + Math.sin(t * 0.75 + 2) * 0.18;
      bubbles.forEach((b) => {
        const k = (t * 0.35 + b.off) % 1;
        b.m.position.set(Math.sin(k * 9 + b.off * 7) * 0.18, -0.1 + k * 1.3, 0.1);
        b.m.scale.setScalar(0.6 + (1 - k) * 0.7);
        (b.m.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - k * 0.8);
      });

      wireDodeca.rotation.x = t * 0.4;
      wireDodeca.rotation.y = t * 0.55;
      wireDodeca.position.y = 2.6 + Math.sin(t * 0.7 + 0.5) * 0.2;
      cube.rotation.x = t * 0.5;
      cube.rotation.y = t * 0.7;
      cube.position.y = -3.7 + Math.sin(t * 0.9 + 3) * 0.15;
      octa.rotation.y = t * 0.9;
      octa.position.y = 3.7 + Math.sin(t * 1.1) * 0.15;

      stars.rotation.y = t * 0.012 + pointer.x * 0.05;
      stars.rotation.x = pointer.y * 0.03;

      renderer.render(scene, camera);
    };

    const loop = () => {
      if (!running) return;
      frame();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      clock.start();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    // Static frame for reduced motion
    if (reduceMotion) {
      clock.elapsedTime = 3;
      frame();
    } else {
      start();
    }
    setReady(true);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        visible && !document.hidden ? start() : stop();
      },
      { threshold: 0.01 },
    );
    io.observe(mount);
    const onVis = () => (document.hidden || !visible ? stop() : start());
    document.addEventListener('visibilitychange', onVis);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={`${className} transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}
      aria-hidden="true"
    />
  );
};

export default Hero3D;
