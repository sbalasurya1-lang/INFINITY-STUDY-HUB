import React, { useMemo, useState } from 'react';
import { X, Search, ArrowLeft, Award, Rocket, Apple, Zap, Sun, Activity, Compass, Flame, Sparkles, MessageSquare } from 'lucide-react';
import { AerospaceSimulation } from './simulator/AerospaceSimulation';
import { GravityDropSimulation } from './simulator/GravityDropSimulation';
import { CircuitBuilderSimulation } from './simulator/CircuitBuilderSimulation';
import { OpticsSandbox } from './simulator/OpticsSandbox';
import { PendulumSimulation } from './simulator/PendulumSimulation';
import { SpringSimulation } from './simulator/SpringSimulation';
import { FrictionSimulation } from './simulator/FrictionSimulation';
import { OrbitSimulation } from './simulator/OrbitSimulation';
import { ParticlePhysicsBox } from './simulator/ParticlePhysicsBox';
import { SmartFeatureGuide } from './SmartFeatureGuide';
import { ErrorBoundary } from './ErrorBoundary';
import { useGamification } from '../context/GamificationContext';
import { useScrollLock } from '../hooks/useScrollLock';

interface SimDef {
  id: string;
  title: string;
  blurb: string;
  level: string;
  icon: React.ReactNode;
  accent: string;
  keywords: string[];
  render: (topic: string) => React.ReactNode;
}

/** Every lab that actually exists. The search box and the cards are both driven by this list. */
const SIMS: SimDef[] = [
  { id: 'rocket', title: 'Rocket launch', blurb: 'Projectile motion: change angle and thrust, hit the target.', level: 'Class 9-11', icon: <Rocket size={20} />, accent: '#5b8cff', keywords: ['rocket', 'space', 'projectile', 'trajectory', 'launch', 'angle', 'range', 'cannon', 'ball', 'throw', 'motion'], render: () => <AerospaceSimulation /> },
  { id: 'gravity', title: 'Gravity drop', blurb: 'Drop an object on Earth, Moon, Mars or Jupiter.', level: 'Class 8-10', icon: <Apple size={20} />, accent: '#34d399', keywords: ['gravity', 'fall', 'freefall', 'free fall', 'drop', 'weight', 'planet', 'acceleration', 'newton', 'apple'], render: () => <GravityDropSimulation /> },
  { id: 'circuit', title: 'Electric circuit', blurb: 'Battery, bulb and resistor: see current and voltage change.', level: 'Class 8-12', icon: <Zap size={20} />, accent: '#fbbf24', keywords: ['circuit', 'electric', 'electricity', 'battery', 'ohm', 'current', 'voltage', 'resistor', 'bulb', 'resistance', 'wire'], render: () => <CircuitBuilderSimulation /> },
  { id: 'optics', title: 'Light & optics', blurb: 'Lenses, mirrors, prisms and lasers on a light bench.', level: 'Class 8-12', icon: <Sun size={20} />, accent: '#f472b6', keywords: ['optic', 'optics', 'light', 'lens', 'laser', 'prism', 'mirror', 'refraction', 'reflection', 'rainbow', 'ray', 'concave', 'convex'], render: () => <OpticsSandbox /> },
  { id: 'pendulum', title: 'Pendulum', blurb: 'Swing it and watch the period, energy and SHM equations.', level: 'Class 9-12', icon: <Activity size={20} />, accent: '#22d3ee', keywords: ['pendulum', 'oscillation', 'shm', 'period', 'swing', 'harmonic', 'clock', 'frequency'], render: () => <PendulumSimulation /> },
  { id: 'spring', title: 'Mass on a spring', blurb: 'Hooke’s law, stretch, bounce and energy.', level: 'Class 11-12', icon: <Activity size={20} />, accent: '#a78bfa', keywords: ['spring', 'hooke', 'elastic', 'stretch', 'bounce', 'vibration', 'mass'], render: () => <SpringSimulation /> },
  { id: 'friction', title: 'Friction & ramps', blurb: 'Slide a block down an incline and tune the friction.', level: 'Class 9-11', icon: <Flame size={20} />, accent: '#fb923c', keywords: ['friction', 'incline', 'inclined', 'ramp', 'slope', 'slide', 'block', 'force', 'normal'], render: () => <FrictionSimulation /> },
  { id: 'orbit', title: 'Orbits', blurb: 'Satellites and planets under gravity, Kepler’s laws.', level: 'Class 10-12', icon: <Compass size={20} />, accent: '#818cf8', keywords: ['orbit', 'satellite', 'planet', 'kepler', 'solar', 'moon', 'sun', 'earth', 'gravitation'], render: () => <OrbitSimulation /> },
  { id: 'particles', title: 'Particles & gas', blurb: 'Watch molecules move faster as you heat them up.', level: 'Class 8-11', icon: <Sparkles size={20} />, accent: '#2dd4bf', keywords: ['particle', 'particles', 'gas', 'kinetic', 'temperature', 'pressure', 'atom', 'molecule', 'heat', 'matter', 'diffusion'], render: (topic) => <ParticlePhysicsBox topicName={topic} /> },
];

function scoreSim(sim: SimDef, q: string): number {
  const s = q.toLowerCase().trim();
  if (!s) return 0;
  let score = 0;
  if (sim.title.toLowerCase().includes(s)) score += 5;
  for (const word of s.split(/\s+/).filter((w) => w.length > 1)) {
    if (sim.keywords.some((k) => k === word)) score += 4;
    else if (sim.keywords.some((k) => k.includes(word) || (word.length > 3 && word.includes(k)))) score += 2;
    if (sim.blurb.toLowerCase().includes(word)) score += 1;
  }
  return score;
}

export interface RealWorldSimulatorModalProps {
  isOpen?: boolean;
  onClose: () => void;
  selectedGrade?: string;
  selectedSubject?: string;
  onSaveToNotes?: (title: string, content: string, subject: string, grade?: string) => void;
  /** Lets the lab hand an unknown topic over to the AI tutor. */
  onAskTutor?: (question: string) => void;
}

export const RealWorldSimulatorModal: React.FC<RealWorldSimulatorModalProps> = ({ isOpen = true, onClose, onAskTutor }) => {
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [topic, setTopic] = useState('');
  const { xp, level, rankTitle } = useGamification();

  useScrollLock(isOpen);

  const ranked = useMemo(() => {
    const q = query.trim();
    if (!q) return SIMS.map((s) => ({ s, score: 0 }));
    return SIMS.map((s) => ({ s, score: scoreSim(s, q) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  }, [query]);

  if (!isOpen) return null;

  const active = SIMS.find((s) => s.id === activeId) || null;
  const noMatch = query.trim().length > 0 && ranked.length === 0;
  const open = (s: SimDef, t = '') => {
    setTopic(t || s.title);
    setActiveId(s.id);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#05060b] flex flex-col text-white animate-in fade-in duration-200" role="dialog" aria-modal="true" aria-label="Real-World Simulator Lab">
      <header className="h-16 border-b border-white/[0.08] px-4 sm:px-6 flex items-center justify-between shrink-0 bg-[#080a12]">
        <div className="flex items-center gap-3 min-w-0">
          {active ? (
            <button onClick={() => setActiveId(null)} className="h-9 pl-3 pr-3.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-sm text-slate-200 flex items-center gap-1.5 transition cursor-pointer">
              <ArrowLeft size={15} /> All labs
            </button>
          ) : (
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2dd4bf] to-[#5b8cff] flex items-center justify-center text-[#05060b]"><Rocket size={18} /></span>
          )}
          <div className="min-w-0">
            <h1 className="text-[15px] font-semibold tracking-tight truncate">{active ? active.title : 'Real-World Simulator'}</h1>
            <p className="text-[12px] text-slate-500 hidden sm:block truncate">{active ? active.blurb : `${SIMS.length} interactive labs. Pick one, change the numbers, watch what happens.`}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden sm:flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white/[0.05] border border-white/10 text-[12.5px] text-slate-300">
            <Award size={14} className="text-amber-400" /> Lvl {level} · {xp} XP
          </span>
          <SmartFeatureGuide
            title="How the Simulator works"
            description="Each lab is a live physics model. Move the sliders, press the main button, and the numbers and picture update together."
            steps={[
              { stepNumber: 1, title: 'Pick a lab', text: 'Choose a card, or type a topic like “pendulum” or “prism” and press Enter.' },
              { stepNumber: 2, title: 'Change the variables', text: 'Use the sliders for angle, mass, gravity, resistance and more.' },
              { stepNumber: 3, title: 'Run and observe', text: 'Start the experiment and read the live values and equations.' },
            ]}
            proTips={['Each new experiment you run earns +3 XP (daily limit applies).', 'Try the same experiment on the Moon and Jupiter to see how gravity changes it.']}
            xpDetails="+3 XP per experiment"
            icon={Sparkles}
            buttonLabel="Guide"
          />
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer" title="Close" aria-label="Close simulator">
            <X size={17} />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        {active ? (
          <div className="p-3 sm:p-6 max-w-7xl mx-auto w-full h-full flex flex-col animate-in fade-in duration-200">
            <ErrorBoundary key={active.id} fallbackTitle={`The ${active.title} lab hit a problem`} onReset={() => setActiveId(null)}>
              {active.render(topic)}
            </ErrorBoundary>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">What do you want to explore?</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (ranked[0] && ranked[0].score > 0) open(ranked[0].s, query.trim());
              }}
              className="mt-6"
            >
              <div className="flex items-center gap-3 pl-4 pr-2 h-14 rounded-full bg-[#0d1120] border border-white/12 focus-within:border-[#2dd4bf]/70 focus-within:shadow-[0_0_0_4px_rgba(45,212,191,0.12)] transition">
                <Search size={18} className="text-slate-500 shrink-0" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search: pendulum, rainbow, ohm’s law, satellite…"
                  className="flex-1 min-w-0 bg-transparent outline-none text-[15px] text-white placeholder-slate-500"
                  aria-label="Search labs"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} className="w-9 h-9 rounded-full text-slate-500 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer" aria-label="Clear search"><X size={16} /></button>
                )}
              </div>
            </form>

            {noMatch && (
              <div className="mt-6 rounded-2xl border border-white/10 bg-[#0b0e18] p-5 sm:p-6">
                <p className="text-[15px] text-slate-200">There’s no lab for “{query.trim()}” yet. These {SIMS.length} are ready now.</p>
                {onAskTutor && (
                  <button onClick={() => { onClose(); onAskTutor(`Explain ${query.trim()} with a real-world example, step by step.`); }} className="mt-4 inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#5b8cff] hover:bg-[#6f9bff] text-white text-sm font-semibold transition cursor-pointer">
                    <MessageSquare size={15} /> Ask the AI tutor about it
                  </button>
                )}
              </div>
            )}

            <div className="mt-7 grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {(noMatch ? SIMS.map((s) => ({ s, score: 0 })) : ranked).map(({ s }, i) => (
                <button
                  key={s.id}
                  onClick={() => open(s, query.trim())}
                  className="group flex flex-col items-stretch justify-start text-left rounded-3xl p-5 bg-[#0b0e18] border border-white/[0.08] hover:border-white/25 hover:bg-[#0e1220] transition cursor-pointer active:scale-[0.99]"
                >
                  <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `${s.accent}22`, color: s.accent }}>{s.icon}</span>
                  <span className="block mt-5 text-[17px] font-semibold tracking-tight">{s.title}</span>
                  <span className="block mt-1 text-[13px] leading-snug text-slate-400">{s.blurb}</span>
                  <span className="flex items-center justify-between mt-4 text-[11.5px] text-slate-500">
                    <span>{s.level}</span>
                    {query.trim() && !noMatch && i === 0 && <span className="text-[#5eead4]">Best match · Enter</span>}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
