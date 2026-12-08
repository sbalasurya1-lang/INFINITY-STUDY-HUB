import React, { useState } from 'react';
import { X, Sparkles, Layers, Atom, Eye, Dna, Box, Zap, Compass, HelpCircle } from 'lucide-react';
import { MicroscopeLab } from './omnilab/MicroscopeLab';
import { OpticsRayLab } from './omnilab/OpticsRayLab';
import { GeneticsLab } from './omnilab/GeneticsLab';
import { Geometry3DLab } from './omnilab/Geometry3DLab';
import { SmartFeatureGuide } from './SmartFeatureGuide';
import { useScrollLock } from '../hooks/useScrollLock';

export type OmniLabTab = 'microscope' | 'optics' | 'genetics' | 'geometry';

export interface OmniLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedGrade?: string;
  selectedSubject?: string;
}

export const OmniLabModal: React.FC<OmniLabModalProps> = ({
  isOpen,
  onClose,
  selectedGrade = '10th',
  selectedSubject = 'Science'
}) => {
  const [activeTab, setActiveTab] = useState<OmniLabTab>('microscope');

  useScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#040712]/95 backdrop-blur-2xl flex flex-col text-white animate-in fade-in duration-200">
      {/* TOP HEADER & NAVIGATION BAR */}
      <header className="px-4 sm:px-6 py-3 border-b border-purple-900/60 bg-[#060b1a]/90 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-lg">
        {/* Left Branding */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-purple-600 to-pink-500 flex items-center justify-center shadow-[0_0_20px_rgba(0,245,255,0.4)]">
            <Atom className="w-6 h-6 text-white animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-purple-200 to-pink-300">
                OmniLab 3D 🌌
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-cyan-950 border border-cyan-500/50 text-cyan-300">
                Universal STEM Studio
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Interactive Microscopic Biology, Optical Waves, Mendelian Genetics & 3D Spatial Geometry
            </p>
          </div>
        </div>

        {/* Center 4 Studio Tabs */}
        <nav className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0b1227] border border-purple-800/60 shadow-inner">
          <button
            type="button"
            onClick={() => setActiveTab('microscope')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'microscope'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-950/60'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <Eye size={14} className={activeTab === 'microscope' ? 'text-emerald-200' : 'text-emerald-400'} />
            <span className="hidden md:inline">Micro-World</span>
            <span className="text-[10px] font-bold opacity-80">(Bio)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('optics')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'optics'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-950/60'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <Zap size={14} className={activeTab === 'optics' ? 'text-cyan-200' : 'text-cyan-400'} />
            <span className="hidden md:inline">Optics & Ray</span>
            <span className="text-[10px] font-bold opacity-80">(Phys)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('genetics')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'genetics'
                ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-md shadow-pink-950/60'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <Dna size={14} className={activeTab === 'genetics' ? 'text-pink-200' : 'text-pink-400'} />
            <span className="hidden md:inline">Genetics</span>
            <span className="text-[10px] font-bold opacity-80">(Heredity)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('geometry')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'geometry'
                ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md shadow-amber-950/60'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <Box size={14} className={activeTab === 'geometry' ? 'text-amber-200' : 'text-amber-400'} />
            <span className="hidden md:inline">3D Geometry</span>
            <span className="text-[10px] font-bold opacity-80">(Math)</span>
          </button>
        </nav>

        {/* Right Action & Guide */}
        <div className="flex items-center space-x-2">
          <SmartFeatureGuide
            title="Master Guide: OmniLab 3D Discovery Studio 🌌"
            description="Welcome to OmniLab 3D! Step into an interactive virtual research facility combining advanced microscopic biology, optical wave physics, Mendelian genetics, and 3D spatial geometry."
            steps={[
              {
                stepNumber: 1,
                title: "Step 1 (Micro-World)",
                text: "Switch biological slides (Plant cell, Blood smear, Pond water) and adjust magnification (10x, 40x, 100x) with the fine-focus knob."
              },
              {
                stepNumber: 2,
                title: "Step 2 (Optics & Ray Bench)",
                text: "Place plane/concave mirrors, equilateral prisms, and convex/concave lenses on the blueprint bench to bend and disperse lasers."
              },
              {
                stepNumber: 3,
                title: "Step 3 (Genetics & Heredity)",
                text: "Pick parent genotypes (BB, Bb, bb) and click Breed to reveal live 2x2 Punnett square ratios and visual offspring traits!"
              },
              {
                stepNumber: 4,
                title: "Step 4 (3D Spatial Geometry)",
                text: "Rotate 3D solids in real-time and inspect live step-by-step surface area & volume mathematical derivations."
              }
            ]}
            proTips={[
              "Explore all 4 discovery labs to master interconnected physics, biology, and math concepts.",
              "Use the fine-focus knob on the microscope to reveal intracellular organelles!"
            ]}
            xpDetails="🏆 Earn +5 XP for discovering experiments in each laboratory!"
            icon={Sparkles}
            buttonLabel="OmniLab Guide"
            compact
          />

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-purple-950/60 hover:bg-rose-950/80 border border-purple-800/80 hover:border-rose-500/80 text-purple-300 hover:text-rose-200 transition-all flex items-center justify-center cursor-pointer shadow"
            title="Close OmniLab 3D"
          >
            <X size={16} />
          </button>
        </div>
      </header>

      {/* MAIN LAB CANVAS WORKSPACE */}
      <main className="flex-1 p-3 sm:p-5 overflow-hidden">
        {activeTab === 'microscope' && <MicroscopeLab />}
        {activeTab === 'optics' && <OpticsRayLab />}
        {activeTab === 'genetics' && <GeneticsLab />}
        {activeTab === 'geometry' && <Geometry3DLab />}
      </main>

      {/* BOTTOM LIVE ANALYSIS HUD FOOTER */}
      <footer className="px-4 py-2.5 bg-[#060b1a]/90 border-t border-purple-900/60 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2 shrink-0">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-slate-300">
            {activeTab === 'microscope' && 'Microscopy Mode: Light condensation & dual-refractive lens active.'}
            {activeTab === 'optics' && 'Optics Bench: Real-time ray tracing conforming to Snell\'s Law & Fermat\'s Principle.'}
            {activeTab === 'genetics' && 'Genetics Simulator: Independent assortment and Mendelian dominance probability.'}
            {activeTab === 'geometry' && 'Spatial Geometry: Pure CSS 3D matrix rendering with live dimensional calculus.'}
          </span>
        </div>

        <div className="flex items-center space-x-3 text-[11px] font-mono">
          <span className="text-cyan-300">Target Grade: {selectedGrade}</span>
          <span className="text-purple-400">•</span>
          <span className="text-pink-300">Curriculum: CBSE / NCERT / ICSE / STEM</span>
        </div>
      </footer>
    </div>
  );
};
