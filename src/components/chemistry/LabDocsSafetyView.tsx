import React from 'react';
import {
  BookOpen,
  ShieldCheck,
  AlertTriangle,
  Flame,
  Droplets,
  HelpCircle,
  Sparkles,
  CheckCircle2,
  Atom,
  TestTube2,
  Zap,
  RotateCcw
} from 'lucide-react';

export const LabDocsSafetyView: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto p-4 sm:p-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-950/90 via-slate-900/90 to-blue-950/90 border border-purple-500/30 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-lg shadow-cyan-500/10">
            <BookOpen size={26} />
          </div>
          <div>
            <h2 className="text-lg font-black text-white tracking-wide">
              MyChemLab AI Documentation & Safety Protocols
            </h2>
            <p className="text-xs text-slate-300">
              Complete digital laboratory manual, stoichiometric principles, and laboratory safety standards.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 bg-slate-950/80 px-3.5 py-2 rounded-xl border border-slate-800 text-xs font-mono text-emerald-400 shrink-0">
          <ShieldCheck size={16} />
          <span>Virtual Safety: 100% Zero Hazard</span>
        </div>
      </div>

      {/* 4 Step User Manual Cards */}
      <div className="space-y-3">
        <h3 className="text-sm font-black text-cyan-300 uppercase tracking-wider flex items-center gap-2">
          <Sparkles size={16} />
          <span>Laboratory User Manual: Step-by-Step</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1 */}
          <div className="bg-slate-900/80 border border-purple-500/20 rounded-2xl p-4 space-y-2.5 shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center justify-center font-bold text-xs font-mono">
                  1
                </span>
                <Atom size={16} className="text-cyan-400" />
              </div>
              <h4 className="text-xs font-bold text-white mt-2">1. Choose Reagents</h4>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">
                Select any of the <strong>118 periodic elements</strong> or <strong>50+ chemical compounds</strong> from the catalog to load into the 250ml flask.
              </p>
            </div>
            <span className="text-[10px] text-cyan-400 font-mono">Up to 6 active reactants</span>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/80 border border-purple-500/20 rounded-2xl p-4 space-y-2.5 shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center font-bold text-xs font-mono">
                  2
                </span>
                <Flame size={16} className="text-amber-400" />
              </div>
              <h4 className="text-xs font-bold text-white mt-2">2. Adjust Conditions</h4>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">
                Slide the <strong>Temperature (0–1500 K)</strong> and <strong>Pressure (0.1–300 atm)</strong> controls to simulate room, boiling, or furnace reactions.
              </p>
            </div>
            <span className="text-[10px] text-amber-400 font-mono">Le Chatelier equilibrium</span>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/80 border border-purple-500/20 rounded-2xl p-4 space-y-2.5 shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 flex items-center justify-center font-bold text-xs font-mono">
                  3
                </span>
                <Zap size={16} className="text-purple-400" />
              </div>
              <h4 className="text-xs font-bold text-white mt-2">3. React & Observe</h4>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">
                Hit <strong>React Now</strong>! Watch color shifts, gas effervescence, precipitate crystals, and balanced enthalpy equations ($\Delta H$).
              </p>
            </div>
            <span className="text-[10px] text-purple-400 font-mono">Real-time animation</span>
          </div>

          {/* Card 4 */}
          <div className="bg-slate-900/80 border border-purple-500/20 rounded-2xl p-4 space-y-2.5 shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center justify-center font-bold text-xs font-mono">
                  4
                </span>
                <CheckCircle2 size={16} className="text-emerald-400" />
              </div>
              <h4 className="text-xs font-bold text-white mt-2">4. AI Tutor & Quests</h4>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">
                Read molecular insights from <strong>Dr. Sam AI</strong>, solve 1-question check quizzes, and complete tiered quests for <strong>XP rewards</strong>!
              </p>
            </div>
            <span className="text-[10px] text-emerald-400 font-mono">+30 to +50 XP per quest</span>
          </div>
        </div>
      </div>

      {/* Chemical Safety & GHS Protocols */}
      <div className="space-y-3">
        <h3 className="text-sm font-black text-amber-300 uppercase tracking-wider flex items-center gap-2">
          <AlertTriangle size={16} />
          <span>Universal Chemistry Lab Safety & GHS Standards</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Golden Rule of Acid Dilution */}
          <div className="bg-slate-900/80 border border-amber-500/30 rounded-2xl p-4 space-y-2.5 shadow-lg">
            <div className="flex items-center space-x-2 text-xs font-bold text-amber-300">
              <Droplets size={16} />
              <span>The Golden Rule of Acid Dilution</span>
            </div>
            <blockquote className="p-3 bg-slate-950/80 border-l-4 border-amber-400 rounded-r-xl text-xs text-slate-200 italic">
              &quot;Do as you oughta, add acid to water!&quot;
            </blockquote>
            <p className="text-xs text-slate-300 leading-relaxed">
              Never pour water into concentrated sulfuric or nitric acid! The rapid hydration is intensely exothermic, which causes the water to boil instantly and splash concentrated corrosive acid outward. Always pour small streams of acid into a large volume of water with continuous stirring.
            </p>
          </div>

          {/* GHS Hazard Identification Symbols */}
          <div className="bg-slate-900/80 border border-purple-500/20 rounded-2xl p-4 space-y-2.5 shadow-lg">
            <div className="flex items-center space-x-2 text-xs font-bold text-purple-300">
              <ShieldCheck size={16} />
              <span>GHS Hazard Classification Matrix</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center space-x-2">
                <span className="text-rose-400 font-bold">🔥 Flammable</span>
                <span className="text-[10px] text-slate-400">Keep away from open flame</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center space-x-2">
                <span className="text-amber-400 font-bold">🧪 Corrosive</span>
                <span className="text-[10px] text-slate-400">Attacks skin & metals</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center space-x-2">
                <span className="text-purple-400 font-bold">☠️ Toxic</span>
                <span className="text-[10px] text-slate-400">Harmful if ingested/inhaled</span>
              </div>
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center space-x-2">
                <span className="text-cyan-400 font-bold">⚡ Oxidizer</span>
                <span className="text-[10px] text-slate-400">Supplies oxygen rapidly</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
