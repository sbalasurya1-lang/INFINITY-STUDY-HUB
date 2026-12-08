import React, { useState, useEffect } from 'react';
import { Box, Sparkles, RefreshCw, Calculator, Layers, Play, CheckCircle2, RotateCw } from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import confetti from 'canvas-confetti';

type ShapeType = 'cuboid' | 'cylinder' | 'cone' | 'sphere' | 'pyramid';

export const Geometry3DLab: React.FC<{
  onDiscoveryUnlocked?: () => void;
}> = ({ onDiscoveryUnlocked }) => {
  const { addLabScenarioXp, playCelebrationSound } = useGamification();
  const [selectedShape, setSelectedShape] = useState<ShapeType>('cuboid');
  const [width, setWidth] = useState<number>(8); // cm
  const [height, setHeight] = useState<number>(12); // cm
  const [depth, setDepth] = useState<number>(6); // cm
  const [radius, setRadius] = useState<number>(5); // cm

  // 3D CSS Rotation Angles
  const [rotX, setRotX] = useState<number>(-25);
  const [rotY, setRotY] = useState<number>(35);
  const [isAutoSpin, setIsAutoSpin] = useState<boolean>(true);
  const [hasCompletedDiscovery, setHasCompletedDiscovery] = useState<boolean>(false);

  // Auto spin animation loop
  useEffect(() => {
    if (!isAutoSpin) return;
    const interval = setInterval(() => {
      setRotY((prev) => (prev + 1) % 360);
    }, 40);
    return () => clearInterval(interval);
  }, [isAutoSpin]);

  const handleSelectShape = (shapeId: ShapeType) => {
    setSelectedShape(shapeId);
    if (!hasCompletedDiscovery) {
      setHasCompletedDiscovery(true);
      addLabScenarioXp('omni_lab_geometry', '3D Spatial Geometry Lab Simulation Mastered');
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#00F5FF', '#A855F7', '#F59E0B', '#10B981']
        });
      } catch {}
      playCelebrationSound();
      if (onDiscoveryUnlocked) onDiscoveryUnlocked();
    }
  };

  // Precise Math Calculations
  const PI = Math.PI;

  // 1. Cuboid
  const cuboidLSA = 2 * height * (width + depth);
  const cuboidTSA = 2 * (width * depth + depth * height + height * width);
  const cuboidVol = width * height * depth;

  // 2. Cylinder
  const cylCSA = 2 * PI * radius * height;
  const cylTSA = 2 * PI * radius * (height + radius);
  const cylVol = PI * radius * radius * height;

  // 3. Cone
  const coneSlantL = Math.sqrt(radius * radius + height * height);
  const coneCSA = PI * radius * coneSlantL;
  const coneTSA = PI * radius * (coneSlantL + radius);
  const coneVol = (1 / 3) * PI * radius * radius * height;

  // 4. Sphere
  const sphereTSA = 4 * PI * radius * radius;
  const sphereVol = (4 / 3) * PI * Math.pow(radius, 3);

  // 5. Square Pyramid
  const pyrSlantH = Math.sqrt(Math.pow(width / 2, 2) + Math.pow(height, 2));
  const pyrLSA = 2 * width * pyrSlantH;
  const pyrTSA = width * width + pyrLSA;
  const pyrVol = (1 / 3) * width * width * height;

  return (
    <div className="flex flex-col lg:flex-row gap-5 h-full overflow-y-auto">
      {/* LEFT COLUMN: Shape & Dimension Controls (28%) */}
      <div className="lg:w-[28%] flex flex-col gap-4 bg-[#0e0426]/80 border border-purple-900/60 rounded-2xl p-4 sm:p-5 shadow-xl backdrop-blur-md">
        {/* Shape Selector */}
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5 mb-2">
            <Box size={15} />
            <span>1. Select 3D Solid</span>
          </h3>
          <div className="grid grid-cols-1 gap-1.5">
            {[
              { id: 'cuboid' as const, label: '📦 Cuboid / Prism', sub: 'L × W × H 6-faced solid' },
              { id: 'cylinder' as const, label: '🥫 Circular Cylinder', sub: 'Base circle + Curved height' },
              { id: 'cone' as const, label: '🍦 Right Circular Cone', sub: 'Circular base + Slant vertex' },
              { id: 'sphere' as const, label: '🌐 Perfect Sphere', sub: 'Constant radius 3D locus' },
              { id: 'pyramid' as const, label: '🔺 Square Pyramid', sub: 'Square base + 4 Triangles' }
            ].map((shape) => (
              <button
                key={shape.id}
                type="button"
                onClick={() => handleSelectShape(shape.id)}
                className={`p-2 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                  selectedShape === shape.id
                    ? 'bg-gradient-to-r from-cyan-950 to-blue-950 border-cyan-400 text-white font-bold shadow'
                    : 'bg-purple-950/40 border-purple-800/40 text-purple-300 hover:bg-purple-900/40'
                }`}
              >
                <div>
                  <span className="text-xs block font-bold text-cyan-200">{shape.label}</span>
                  <span className="text-[9px] text-slate-400 block">{shape.sub}</span>
                </div>
                {selectedShape === shape.id && <CheckCircle2 size={14} className="text-cyan-400 shrink-0" />}
              </button>
            ))}
          </div>
        </div>

        {/* Dimension Sliders */}
        <div className="pt-2 border-t border-purple-900/50 space-y-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-purple-300">
            2. Solid Dimensions
          </h3>

          {(selectedShape === 'cuboid' || selectedShape === 'pyramid') && (
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-purple-200 mb-1">
                <span>Base Width (w / a)</span>
                <span className="text-cyan-300 font-mono">{width} cm</span>
              </div>
              <input
                type="range"
                min="4"
                max="16"
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="w-full h-2 bg-purple-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
          )}

          {selectedShape === 'cuboid' && (
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-purple-200 mb-1">
                <span>Depth (d / b)</span>
                <span className="text-cyan-300 font-mono">{depth} cm</span>
              </div>
              <input
                type="range"
                min="4"
                max="16"
                value={depth}
                onChange={(e) => setDepth(Number(e.target.value))}
                className="w-full h-2 bg-purple-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
          )}

          {(selectedShape === 'cylinder' || selectedShape === 'cone' || selectedShape === 'sphere') && (
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-purple-200 mb-1">
                <span>Radius (r)</span>
                <span className="text-cyan-300 font-mono">{radius} cm</span>
              </div>
              <input
                type="range"
                min="3"
                max="12"
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full h-2 bg-purple-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
          )}

          {selectedShape !== 'sphere' && (
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-purple-200 mb-1">
                <span>Height (h)</span>
                <span className="text-cyan-300 font-mono">{height} cm</span>
              </div>
              <input
                type="range"
                min="4"
                max="20"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full h-2 bg-purple-950 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>
          )}

          {/* 3D Rotation Controls */}
          <div className="pt-2 border-t border-purple-900/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-purple-200">3. Camera Orbit</span>
              <button
                type="button"
                onClick={() => setIsAutoSpin(!isAutoSpin)}
                className={`text-[10px] font-black px-2 py-0.5 rounded-full border transition-all cursor-pointer flex items-center gap-1 ${
                  isAutoSpin
                    ? 'bg-cyan-950 text-cyan-300 border-cyan-500/50'
                    : 'bg-purple-950 text-purple-300 border-purple-800'
                }`}
              >
                <RotateCw size={10} className={isAutoSpin ? 'animate-spin' : ''} />
                <span>{isAutoSpin ? 'Auto-Spin ON' : 'Paused'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div>
                <span className="text-slate-400 block mb-0.5">Tilt X ({rotX}°)</span>
                <input
                  type="range"
                  min="-80"
                  max="80"
                  value={rotX}
                  onChange={(e) => setRotX(Number(e.target.value))}
                  className="w-full h-1.5 bg-purple-950 rounded appearance-none accent-purple-400 cursor-pointer"
                />
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Pan Y ({rotY}°)</span>
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={rotY}
                  onChange={(e) => {
                    setIsAutoSpin(false);
                    setRotY(Number(e.target.value));
                  }}
                  className="w-full h-1.5 bg-purple-950 rounded appearance-none accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CENTER COLUMN: 3D CSS Wireframe Stage (42%) */}
      <div className="lg:w-[42%] flex flex-col justify-between bg-[#04010d] border border-cyan-500/30 rounded-2xl p-4 sm:p-5 relative shadow-2xl overflow-hidden min-h-[360px]">
        {/* Stage Header */}
        <div className="flex items-center justify-between z-10">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            <h4 className="text-xs font-black uppercase tracking-wider text-cyan-300">
              Interactive 3D Stage (CSS Isometric Projection)
            </h4>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800 text-[10px] font-mono">
            3D Wireframe
          </span>
        </div>

        {/* 3D PERSPECTIVE VIEWPORT */}
        <div
          className="my-auto py-8 w-full h-[260px] sm:h-[300px] flex items-center justify-center relative select-none"
          style={{ perspective: '900px' }}
        >
          {/* Spatial Grid Floor */}
          <div
            className="absolute w-64 h-64 rounded-full border border-purple-500/20 bg-radial from-cyan-900/10 to-transparent pointer-events-none"
            style={{
              transform: `rotateX(75deg) translateZ(-80px)`,
            }}
          />

          {/* 3D TRANSFORM WRAPPER */}
          <div
            className="relative transition-transform duration-75"
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
            }}
          >
            {/* 1. CUBOID 3D BOX */}
            {selectedShape === 'cuboid' && (
              <div
                className="relative"
                style={{
                  width: `${width * 14}px`,
                  height: `${height * 14}px`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Front */}
                <div
                  className="absolute inset-0 bg-cyan-500/20 border-2 border-cyan-400 rounded-sm flex items-center justify-center text-cyan-200 font-mono text-[10px] font-bold shadow-[inset_0_0_15px_rgba(0,245,255,0.2)]"
                  style={{ transform: `translateZ(${(depth * 14) / 2}px)` }}
                >
                  Front ({width}×{height})
                </div>
                {/* Back */}
                <div
                  className="absolute inset-0 bg-purple-600/20 border-2 border-purple-400 rounded-sm"
                  style={{ transform: `rotateY(180deg) translateZ(${(depth * 14) / 2}px)` }}
                />
                {/* Left */}
                <div
                  className="absolute top-0 bottom-0 bg-indigo-500/20 border-2 border-indigo-400 rounded-sm"
                  style={{
                    width: `${depth * 14}px`,
                    left: `${(width * 14) / 2 - (depth * 14) / 2}px`,
                    transform: `rotateY(-90deg) translateZ(${(width * 14) / 2}px)`,
                  }}
                />
                {/* Right */}
                <div
                  className="absolute top-0 bottom-0 bg-indigo-500/20 border-2 border-indigo-400 rounded-sm"
                  style={{
                    width: `${depth * 14}px`,
                    left: `${(width * 14) / 2 - (depth * 14) / 2}px`,
                    transform: `rotateY(90deg) translateZ(${(width * 14) / 2}px)`,
                  }}
                />
                {/* Top */}
                <div
                  className="absolute left-0 right-0 bg-teal-500/25 border-2 border-teal-300 rounded-sm flex items-center justify-center text-teal-200 font-mono text-[9px]"
                  style={{
                    height: `${depth * 14}px`,
                    top: `${(height * 14) / 2 - (depth * 14) / 2}px`,
                    transform: `rotateX(90deg) translateZ(${(height * 14) / 2}px)`,
                  }}
                >
                  Top ({width}×{depth})
                </div>
                {/* Bottom */}
                <div
                  className="absolute left-0 right-0 bg-teal-500/20 border-2 border-teal-400 rounded-sm"
                  style={{
                    height: `${depth * 14}px`,
                    top: `${(height * 14) / 2 - (depth * 14) / 2}px`,
                    transform: `rotateX(-90deg) translateZ(${(height * 14) / 2}px)`,
                  }}
                />
              </div>
            )}

            {/* 2. CYLINDER 3D */}
            {selectedShape === 'cylinder' && (
              <div
                className="relative"
                style={{
                  width: `${radius * 20}px`,
                  height: `${height * 14}px`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Top Disk */}
                <div
                  className="absolute inset-x-0 rounded-full bg-cyan-400/30 border-2 border-cyan-300 shadow-[0_0_15px_rgba(0,245,255,0.4)] flex items-center justify-center text-cyan-200 font-mono text-[9px] font-bold"
                  style={{
                    height: `${radius * 20}px`,
                    transform: `rotateX(90deg) translateZ(${(height * 14) / 2}px)`,
                  }}
                >
                  r={radius}cm
                </div>
                {/* Bottom Disk */}
                <div
                  className="absolute inset-x-0 rounded-full bg-purple-600/30 border-2 border-purple-400"
                  style={{
                    height: `${radius * 20}px`,
                    transform: `rotateX(-90deg) translateZ(${(height * 14) / 2}px)`,
                  }}
                />
                {/* Curved Facets */}
                {[0, 45, 90, 135].map((ang) => (
                  <div
                    key={ang}
                    className="absolute inset-0 border-x-2 border-cyan-400/50 bg-cyan-500/10"
                    style={{ transform: `rotateY(${ang}deg)` }}
                  />
                ))}
              </div>
            )}

            {/* 3. CONE 3D */}
            {selectedShape === 'cone' && (
              <div
                className="relative"
                style={{
                  width: `${radius * 20}px`,
                  height: `${height * 14}px`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Base Disk */}
                <div
                  className="absolute inset-x-0 rounded-full bg-cyan-400/30 border-2 border-cyan-300 flex items-center justify-center text-cyan-200 font-mono text-[9px] font-bold"
                  style={{
                    height: `${radius * 20}px`,
                    transform: `rotateX(-90deg) translateZ(${(height * 14) / 2}px)`,
                  }}
                >
                  Base r={radius}cm
                </div>
                {/* Slant Ribs meeting at Vertex */}
                {[0, 60, 120].map((ang) => (
                  <div
                    key={ang}
                    className="absolute inset-0 flex justify-center"
                    style={{ transform: `rotateY(${ang}deg)` }}
                  >
                    <div
                      className="w-0 h-0 border-l-[40px] border-l-transparent border-r-[40px] border-r-transparent border-b-[160px] border-b-purple-500/20"
                      style={{
                        borderLeftWidth: `${radius * 10}px`,
                        borderRightWidth: `${radius * 10}px`,
                        borderBottomWidth: `${height * 14}px`,
                      }}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* 4. SPHERE 3D */}
            {selectedShape === 'sphere' && (
              <div
                className="relative"
                style={{
                  width: `${radius * 22}px`,
                  height: `${radius * 22}px`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* 3 Orthogonal Orbit Rings */}
                <div
                  className="absolute inset-0 rounded-full border-2 border-cyan-400 bg-cyan-500/20 shadow-[0_0_20px_rgba(0,245,255,0.4)] flex items-center justify-center text-cyan-200 font-mono text-[10px] font-bold"
                >
                  r = {radius} cm
                </div>
                <div
                  className="absolute inset-0 rounded-full border-2 border-purple-400 bg-purple-500/10"
                  style={{ transform: 'rotateY(90deg)' }}
                />
                <div
                  className="absolute inset-0 rounded-full border-2 border-amber-400 bg-amber-500/10"
                  style={{ transform: 'rotateX(90deg)' }}
                />
              </div>
            )}

            {/* 5. SQUARE PYRAMID 3D */}
            {selectedShape === 'pyramid' && (
              <div
                className="relative"
                style={{
                  width: `${width * 14}px`,
                  height: `${height * 14}px`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Base Square */}
                <div
                  className="absolute inset-0 bg-cyan-500/30 border-2 border-cyan-300 flex items-center justify-center text-cyan-200 font-mono text-[9px] font-bold"
                  style={{
                    transform: `rotateX(-90deg) translateZ(${(height * 14) / 2}px)`,
                  }}
                >
                  Base ({width}×{width})
                </div>
                {/* 4 Triangular Faces */}
                {[0, 90, 180, 270].map((ang) => (
                  <div
                    key={ang}
                    className="absolute inset-0 flex justify-center"
                    style={{ transform: `rotateY(${ang}deg)` }}
                  >
                    <div
                      className="w-0 h-0 border-l-[40px] border-l-transparent border-r-[40px] border-r-transparent border-b-[150px] border-b-purple-500/25"
                      style={{
                        borderLeftWidth: `${(width * 14) / 2}px`,
                        borderRightWidth: `${(width * 14) / 2}px`,
                        borderBottomWidth: `${height * 14}px`,
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Live HUD Footer */}
        <div className="text-[10px] text-slate-400 font-mono text-center z-10">
          CSS 3D Engine • Perspective: 900px • Live Spatial Projections
        </div>
      </div>

      {/* RIGHT COLUMN: Formula Vault & Step-by-Step Calculator (30%) */}
      <div className="lg:w-[30%] flex flex-col gap-3 bg-[#0e0426]/80 border border-purple-900/60 rounded-2xl p-4 sm:p-5 shadow-xl backdrop-blur-md">
        <h3 className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
          <Calculator size={15} className="text-amber-400" />
          <span>4. Live Step-by-Step Math</span>
        </h3>

        {/* Volume Metric Card */}
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-purple-950 to-indigo-950 border border-purple-600/60 shadow-lg">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-black uppercase text-purple-300">Volume (Capacity)</span>
            <span className="text-base font-black text-cyan-300 font-mono">
              {selectedShape === 'cuboid' && `${cuboidVol.toFixed(1)} cm³`}
              {selectedShape === 'cylinder' && `${cylVol.toFixed(1)} cm³`}
              {selectedShape === 'cone' && `${coneVol.toFixed(1)} cm³`}
              {selectedShape === 'sphere' && `${sphereVol.toFixed(1)} cm³`}
              {selectedShape === 'pyramid' && `${pyrVol.toFixed(1)} cm³`}
            </span>
          </div>
          <p className="text-[10px] text-slate-300 font-mono">
            {selectedShape === 'cuboid' && `V = l · w · h = ${width} × ${height} × ${depth}`}
            {selectedShape === 'cylinder' && `V = π·r²·h = π × ${radius}² × ${height}`}
            {selectedShape === 'cone' && `V = ⅓·π·r²·h = ⅓ × π × ${radius}² × ${height}`}
            {selectedShape === 'sphere' && `V = ⁴⁄₃·π·r³ = ⁴⁄₃ × π × ${radius}³`}
            {selectedShape === 'pyramid' && `V = ⅓·a²·h = ⅓ × ${width}² × ${height}`}
          </p>
        </div>

        {/* Total Surface Area (TSA) Card */}
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-cyan-950 to-teal-950 border border-cyan-600/60 shadow-lg">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-black uppercase text-cyan-300">Total Surface Area (TSA)</span>
            <span className="text-base font-black text-emerald-300 font-mono">
              {selectedShape === 'cuboid' && `${cuboidTSA.toFixed(1)} cm²`}
              {selectedShape === 'cylinder' && `${cylTSA.toFixed(1)} cm²`}
              {selectedShape === 'cone' && `${coneTSA.toFixed(1)} cm²`}
              {selectedShape === 'sphere' && `${sphereTSA.toFixed(1)} cm²`}
              {selectedShape === 'pyramid' && `${pyrTSA.toFixed(1)} cm²`}
            </span>
          </div>
          <p className="text-[10px] text-slate-300 font-mono">
            {selectedShape === 'cuboid' && `TSA = 2(lw + wh + hl) = 2(${width*depth} + ${depth*height} + ${height*width})`}
            {selectedShape === 'cylinder' && `TSA = 2πr(h + r) = 2π × ${radius}(${height} + ${radius})`}
            {selectedShape === 'cone' && `TSA = πr(l + r) = π × ${radius}(${coneSlantL.toFixed(1)} + ${radius})`}
            {selectedShape === 'sphere' && `TSA = 4πr² = 4 × π × ${radius}²`}
            {selectedShape === 'pyramid' && `TSA = a² + 2a·s = ${width*width} + 2(${width})(${pyrSlantH.toFixed(1)})`}
          </p>
        </div>

        {/* Lateral / Curved Surface Area (LSA / CSA) Card */}
        <div className="p-3.5 rounded-xl bg-[#12072e] border border-purple-800/60 shadow">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-black uppercase text-purple-300">Curved / Lateral Area</span>
            <span className="text-sm font-black text-amber-300 font-mono">
              {selectedShape === 'cuboid' && `${cuboidLSA.toFixed(1)} cm²`}
              {selectedShape === 'cylinder' && `${cylCSA.toFixed(1)} cm²`}
              {selectedShape === 'cone' && `${coneCSA.toFixed(1)} cm²`}
              {selectedShape === 'sphere' && `${sphereTSA.toFixed(1)} cm²`}
              {selectedShape === 'pyramid' && `${pyrLSA.toFixed(1)} cm²`}
            </span>
          </div>
          <p className="text-[10px] text-slate-300 font-mono">
            {selectedShape === 'cuboid' && `LSA = 2h(l + w) = 2 × ${height}(${width} + ${depth})`}
            {selectedShape === 'cylinder' && `CSA = 2πrh = 2 × π × ${radius} × ${height}`}
            {selectedShape === 'cone' && `CSA = πrl = π × ${radius} × ${coneSlantL.toFixed(1)}`}
            {selectedShape === 'sphere' && `CSA = 4πr² (All curved)`}
            {selectedShape === 'pyramid' && `LSA = 2a·s = 2 × ${width} × ${pyrSlantH.toFixed(1)}`}
          </p>
        </div>

        {/* Real World Applications */}
        <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-800/40 text-[11px] text-purple-200">
          <span className="font-bold text-cyan-300 block mb-0.5">🌍 Real-World Engineering:</span>
          {selectedShape === 'cuboid' && 'Shipping containers, architectural rooms, brick fabrication.'}
          {selectedShape === 'cylinder' && 'Industrial beverage cans, oil silos, pipeline hydraulics.'}
          {selectedShape === 'cone' && 'Traffic cones, rocket nozzles, funnel filtration dynamics.'}
          {selectedShape === 'sphere' && 'Planetary astrophysics, pressurized gas tanks, ball bearings.'}
          {selectedShape === 'pyramid' && 'Giza architecture, structural roof trusses, force distribution.'}
        </div>
      </div>
    </div>
  );
};
