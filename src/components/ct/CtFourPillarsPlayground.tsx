import React, { useState } from 'react';
import {
  Layers,
  Search,
  Filter,
  Code,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Award,
  Zap,
  HelpCircle,
  Play,
  Terminal
} from 'lucide-react';

interface CtFourPillarsPlaygroundProps {
  onSaveToNotes?: (title: string, content: string, subject: string, grade?: string) => void;
  onRecordProgress?: (type: 'pillars') => void;
}

interface Scenario {
  id: string;
  title: string;
  category: string;
  icon: string;
  problemStatement: string;
  decomposition: {
    prompt: string;
    components: { id: string; name: string; role: string; icon: string }[];
  };
  patterns: {
    prompt: string;
    question: string;
    options: { text: string; correct: boolean; explanation: string }[];
  };
  abstraction: {
    prompt: string;
    items: { label: string; isEssential: boolean; reason: string }[];
  };
  algorithm: {
    prompt: string;
    steps: string[];
    correctOrder: number[];
  };
  simulationOutput: string;
}

export const CtFourPillarsPlayground: React.FC<CtFourPillarsPlaygroundProps> = ({
  onSaveToNotes,
  onRecordProgress
}) => {
  const scenarios: Scenario[] = [
    {
      id: 'smart_traffic',
      title: 'Smart City Traffic Light Automation 🚦',
      category: 'Smart Cities & IoT',
      icon: '🚦',
      problemStatement: 'City junctions experience massive traffic jams during rush hours. Design an automated system to dynamically adjust traffic light timers based on real-time vehicle density.',
      decomposition: {
        prompt: 'Decompose the complex intersection system into 4 core sub-systems:',
        components: [
          { id: 'sensors', name: 'Vehicle Sensors & Cameras', role: 'Counts waiting cars in each lane real-time', icon: '📷' },
          { id: 'controller', name: 'Microcontroller / Logic Unit', role: 'Computes timer durations based on density', icon: '🧠' },
          { id: 'signals', name: 'LED Traffic Signal Lights', role: 'Displays Red / Yellow / Green to motorists', icon: '🚦' },
          { id: 'emergency', name: 'Emergency Priority Override', role: 'Grants instant green lights to ambulances', icon: '🚑' }
        ]
      },
      patterns: {
        prompt: 'Identify historical traffic patterns:',
        question: 'Which recurring pattern helps optimize the morning signal timer?',
        options: [
          {
            text: 'Traffic surges heavily toward downtown offices between 8:00 AM - 9:30 AM on weekdays.',
            correct: true,
            explanation: 'Correct! Peak traffic patterns allow pre-allocating longer green light windows for main arterial roads during commute hours.'
          },
          {
            text: 'Cars always travel at exactly 60 km/h in all weather conditions.',
            correct: false,
            explanation: 'Incorrect. Speeds vary widely and are not a predictable constant.'
          },
          {
            text: 'Every vehicle contains exactly four passengers.',
            correct: false,
            explanation: 'Incorrect. Passenger occupancy is irrelevant to traffic signal timing.'
          }
        ]
      },
      abstraction: {
        prompt: 'Filter out unnecessary noise and select ONLY the essential variables:',
        items: [
          { label: 'Lane Queue Length (Number of cars waiting)', isEssential: true, reason: 'Essential for computing green light duration.' },
          { label: 'Color and Brand of the cars (e.g. Red SUV vs Blue Sedan)', isEssential: false, reason: 'Noise. Car colors do not affect traffic flow.' },
          { label: 'Waiting Time of the longest-waiting vehicle', isEssential: true, reason: 'Essential to prevent starvation in low-traffic lanes.' },
          { label: 'Music played inside driver car radios', isEssential: false, reason: 'Completely irrelevant noise.' },
          { label: 'Presence of emergency vehicle sirens (Ambulance / Fire)', isEssential: true, reason: 'Essential for emergency override.' }
        ]
      },
      algorithm: {
        prompt: 'Arrange the decision flowchart steps into the correct sequence:',
        steps: [
          '1. Continuously scan all 4 road lanes using camera sensors.',
          '2. Check: Is an emergency vehicle detected in any lane?',
          '3. If YES -> Immediately turn that lane GREEN and others RED.',
          '4. If NO -> Find lane with largest queue: Green Time = min(60, 15 + QueueLength * 2) seconds.',
          '5. Cycle to the next waiting lane and repeat.'
        ],
        correctOrder: [0, 1, 2, 3, 4]
      },
      simulationOutput: `[Smart Traffic Simulator Activated]
Lane North: 18 cars waiting -> Assigned GREEN (51 seconds)
Lane South: 4 cars waiting -> RED
Lane East: 6 cars waiting -> RED
Lane West (Ambulance Siren Detected!): PRIORITY OVERRIDE -> Instant GREEN for West!
Status: Congestion reduced by 42%! Algorithm verified ✅`
    },
    {
      id: 'mars_rover',
      title: 'Mars Rover Autonomous Navigation 🚀',
      category: 'Space Science & Robotics',
      icon: '🚀',
      problemStatement: 'Mars is 225 million km away with a 20-minute communication delay. The rover must independently detect craters, navigate boulder fields, and reach the research site safely.',
      decomposition: {
        prompt: 'Decompose the Autonomous Rover into 4 critical modules:',
        components: [
          { id: 'stereo', name: 'Stereo Vision & LiDAR', role: 'Builds 3D elevation map of Martian terrain ahead', icon: '📡' },
          { id: 'hazard', name: 'Hazard Evaluation Engine', role: 'Classifies obstacles: safe slope vs lethal cliff', icon: '⚠️' },
          { id: 'path', name: 'Path Planning & Waypoint Logic', role: 'Calculates shortest safe route around craters', icon: '🗺️' },
          { id: 'motor', name: '6-Wheel Rocker-Bogie Drive', role: 'Controls wheel speed and steering angles', icon: '⚙️' }
        ]
      },
      patterns: {
        prompt: 'Identify terrain obstacle patterns:',
        question: 'Which geometric pattern indicates an un-climbable hazard?',
        options: [
          {
            text: 'Rocks higher than 25 cm (greater than wheel radius) or terrain slopes > 30 degrees.',
            correct: true,
            explanation: 'Correct! Obstacles taller than wheel radius risk high-centering the chassis.'
          },
          {
            text: 'Any patch of ground that looks slightly reddish in sunlight.',
            correct: false,
            explanation: 'Incorrect. The entire surface of Mars is red iron oxide!'
          }
        ]
      },
      abstraction: {
        prompt: 'Identify the essential parameters for path planning:',
        items: [
          { label: 'Obstacle Height & Distance from Rover', isEssential: true, reason: 'Essential for collision safety.' },
          { label: 'Chemical mineral composition of background rocks', isEssential: false, reason: 'Irrelevant to driving trajectory.' },
          { label: 'Current Battery Level & Solar Panel Angle', isEssential: true, reason: 'Essential to prevent running out of power.' },
          { label: 'Names of constellations visible in nighttime sky', isEssential: false, reason: 'Irrelevant to rover motor steering.' }
        ]
      },
      algorithm: {
        prompt: 'Sequence the Rover Autonomous Obstacle Avoidance Loop:',
        steps: [
          '1. Capture LiDAR 3D point cloud of 5 meters ahead.',
          '2. Check if obstacle height > 25 cm or slope > 30 deg on planned trajectory.',
          '3. If obstacle detected -> Compute alternate detour vector (+30 degrees).',
          '4. Engage drive motors to advance 2 meters along safe vector.',
          '5. Transmit telemetry heartbeat back to Earth station.'
        ],
        correctOrder: [0, 1, 2, 3, 4]
      },
      simulationOutput: `[Mars Rover Autonomous Nav Suite Running]
Telemetry: Sol 412 • Battery 94% • Distance to Target: 48m
Laser Scan: 3.2m ahead -> Boulder detected (Height: 38cm > 25cm limit)
Action: Executed 35° starboard detour!
Path Cleared: Safe passage verified! 🚀`
    }
  ];

  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState<number>(0);
  const [currentStep, setCurrentStep] = useState<'decomp' | 'pattern' | 'abstract' | 'algo' | 'verified'>('decomp');
  const [selectedPatternOpt, setSelectedPatternOpt] = useState<number | null>(null);
  const [abstractionSelections, setAbstractionSelections] = useState<Record<string, boolean>>({});
  const [algoOrder, setAlgoOrder] = useState<number[]>([0, 1, 2, 3, 4]);

  const activeScenario = scenarios[selectedScenarioIdx];

  const handleCompletePlayground = () => {
    setCurrentStep('verified');
    if (onRecordProgress) onRecordProgress('pillars');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 bg-white/20 text-white text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider">
              <Sparkles size={13} className="text-yellow-300" />
              <span>The 4 Pillars Real-World Playground</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Master the 4 Superpowers on Real Challenges! 🏛️
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 max-w-2xl">
              Solve complex engineering and AI challenges step-by-step using 
              <strong className="text-white"> Decomposition</strong>, 
              <strong className="text-white"> Pattern Recognition</strong>, 
              <strong className="text-white"> Abstraction</strong>, and 
              <strong className="text-white"> Algorithm Design</strong>.
            </p>
          </div>

          {onSaveToNotes && (
            <button
              onClick={() => {
                onSaveToNotes(
                  `CT 4 Pillars: ${activeScenario.title}`,
                  `# ${activeScenario.title}\n\n**Problem:** ${activeScenario.problemStatement}\n\n**Algorithm:**\n${activeScenario.algorithm.steps.join('\n')}`,
                  'Computational Thinking'
                );
              }}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 transition active:scale-95"
            >
              <BookOpen size={14} />
              <span>Save Scenario Notes</span>
            </button>
          )}
        </div>

        {/* Scenario Selector Pills */}
        <div className="flex flex-wrap gap-2.5 mt-5 pt-4 border-t border-white/20">
          {scenarios.map((sc, idx) => (
            <button
              key={sc.id}
              onClick={() => {
                setSelectedScenarioIdx(idx);
                setCurrentStep('decomp');
                setSelectedPatternOpt(null);
                setAbstractionSelections({});
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center space-x-2 transition ${
                selectedScenarioIdx === idx
                  ? 'bg-white text-blue-900 shadow-md shadow-black/20 scale-105'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              <span>{sc.icon}</span>
              <span>{sc.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 4 Steps Progress Bar */}
      <div className="grid grid-cols-4 gap-2 sm:gap-4">
        {[
          { id: 'decomp', label: '1. Decomposition', icon: '🧩', color: 'purple' },
          { id: 'pattern', label: '2. Patterns', icon: '🔍', color: 'blue' },
          { id: 'abstract', label: '3. Abstraction', icon: '🎯', color: 'amber' },
          { id: 'algo', label: '4. Algorithm', icon: '⚡', color: 'emerald' }
        ].map((step, idx) => {
          const isActive = currentStep === step.id;
          const isDone = ['verified'].includes(currentStep) || (
            step.id === 'decomp' && currentStep !== 'decomp' ||
            step.id === 'pattern' && ['abstract', 'algo', 'verified'].includes(currentStep) ||
            step.id === 'abstract' && ['algo', 'verified'].includes(currentStep)
          );

          return (
            <button
              key={step.id}
              onClick={() => setCurrentStep(step.id as any)}
              className={`p-3 rounded-2xl border text-left transition flex items-center space-x-2 ${
                isActive
                  ? 'bg-purple-600 text-white border-purple-600 shadow-md'
                  : isDone
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
              }`}
            >
              <span className="text-base">{step.icon}</span>
              <div className="hidden sm:block">
                <div className="text-[10px] uppercase font-bold opacity-70">Pillar {idx + 1}</div>
                <div className="text-xs font-black truncate">{step.label.split('.')[1]}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Step Content Container */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
        {/* Scenario Overview */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-black uppercase text-blue-600 dark:text-blue-400 tracking-wider">
            Active Mission Scenario
          </span>
          <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
            {activeScenario.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
            {activeScenario.problemStatement}
          </p>
        </div>

        {/* 1. DECOMPOSITION */}
        {currentStep === 'decomp' && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center space-x-2 text-purple-600 dark:text-purple-400">
                <span className="text-2xl">🧩</span>
                <h4 className="font-black text-base">Pillar 1: Decomposition (Break Down the System)</h4>
              </div>
              <p className="text-xs text-slate-500 mt-1">{activeScenario.decomposition.prompt}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {activeScenario.decomposition.components.map(comp => (
                <div
                  key={comp.id}
                  className="p-4 bg-purple-50/60 dark:bg-purple-950/30 rounded-2xl border border-purple-200 dark:border-purple-800 flex items-start space-x-3"
                >
                  <span className="text-2xl p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
                    {comp.icon}
                  </span>
                  <div>
                    <h5 className="font-black text-sm text-slate-900 dark:text-white">
                      {comp.name}
                    </h5>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {comp.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setCurrentStep('pattern')}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-purple-600/20 transition active:scale-95"
              >
                <span>Proceed to Pattern Recognition</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* 2. PATTERN RECOGNITION */}
        {currentStep === 'pattern' && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
                <span className="text-2xl">🔍</span>
                <h4 className="font-black text-base">Pillar 2: Pattern Recognition (Spot Recurring Rules)</h4>
              </div>
              <p className="text-xs text-slate-500 mt-1">{activeScenario.patterns.prompt}</p>
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-2xl border border-blue-200 dark:border-blue-800 text-sm font-bold text-slate-900 dark:text-white">
              {activeScenario.patterns.question}
            </div>

            <div className="space-y-2.5">
              {activeScenario.patterns.options.map((opt, idx) => {
                const isSelected = selectedPatternOpt === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedPatternOpt(idx)}
                    className={`w-full p-4 rounded-2xl border text-left text-xs sm:text-sm font-medium transition ${
                      isSelected
                        ? opt.correct
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-400'
                          : 'bg-rose-50 dark:bg-rose-950/40 border-rose-400 text-rose-900 dark:text-rose-200'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <span className="w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt.text}</span>
                    </div>

                    {isSelected && (
                      <div className={`mt-2 pt-2 border-t text-xs font-bold ${
                        opt.correct ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                      }`}>
                        {opt.explanation}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between items-center">
              <button
                onClick={() => setCurrentStep('decomp')}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Back to Decomposition
              </button>
              <button
                onClick={() => setCurrentStep('abstract')}
                disabled={selectedPatternOpt === null || !activeScenario.patterns.options[selectedPatternOpt].correct}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-md transition active:scale-95"
              >
                <span>Proceed to Abstraction</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* 3. ABSTRACTION */}
        {currentStep === 'abstract' && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400">
                <span className="text-2xl">🎯</span>
                <h4 className="font-black text-base">Pillar 3: Abstraction (Filter Noise & Keep Essentials)</h4>
              </div>
              <p className="text-xs text-slate-500 mt-1">{activeScenario.abstraction.prompt}</p>
            </div>

            <div className="space-y-2.5">
              {activeScenario.abstraction.items.map((item, idx) => {
                const isSelected = !!abstractionSelections[item.label];

                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setAbstractionSelections(prev => ({
                        ...prev,
                        [item.label]: !prev[item.label]
                      }));
                    }}
                    className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-4 ${
                      isSelected
                        ? item.isEssential
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                          : 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 text-amber-900 dark:text-amber-200'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-bold">{item.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.reason}
                      </div>
                    </div>

                    <span className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase ${
                      item.isEssential
                        ? 'bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}>
                      {item.isEssential ? 'Essential' : 'Noise'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between items-center">
              <button
                onClick={() => setCurrentStep('pattern')}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Back to Patterns
              </button>
              <button
                onClick={() => setCurrentStep('algo')}
                className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-md transition active:scale-95"
              >
                <span>Proceed to Algorithm Design</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* 4. ALGORITHM DESIGN & VERIFICATION */}
        {currentStep === 'algo' && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400">
                <span className="text-2xl">⚡</span>
                <h4 className="font-black text-base">Pillar 4: Algorithm Design (Step-by-Step Logic Recipe)</h4>
              </div>
              <p className="text-xs text-slate-500 mt-1">{activeScenario.algorithm.prompt}</p>
            </div>

            <div className="space-y-2">
              {activeScenario.algorithm.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-emerald-50/60 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800 font-mono text-xs text-slate-800 dark:text-slate-200 flex items-center space-x-2"
                >
                  <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0" />
                  <span>{step}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center">
              <button
                onClick={() => setCurrentStep('abstract')}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Back to Abstraction
              </button>
              <button
                onClick={handleCompletePlayground}
                className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-bold text-xs flex items-center space-x-2 shadow-lg shadow-emerald-600/30 transition active:scale-95"
              >
                <Play size={14} />
                <span>Run Real-World Simulation!</span>
              </button>
            </div>
          </div>
        )}

        {/* VERIFIED STATE */}
        {currentStep === 'verified' && (
          <div className="space-y-5 text-center">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl shadow-lg">
              🎉
            </div>
            <div>
              <h4 className="text-xl font-black text-slate-900 dark:text-white">
                All 4 Pillars Successfully Applied!
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                You successfully decomposed the system, recognized data patterns, abstracted noise, and verified the decision algorithm!
              </p>
            </div>

            {/* Simulation Terminal Output */}
            <div className="p-4 bg-slate-950 text-emerald-400 font-mono text-xs rounded-2xl text-left border border-emerald-500/30 shadow-inner max-w-lg mx-auto whitespace-pre-wrap">
              {activeScenario.simulationOutput}
            </div>

            <div className="flex justify-center space-x-3">
              <button
                onClick={() => {
                  setSelectedScenarioIdx(prev => (prev + 1) % scenarios.length);
                  setCurrentStep('decomp');
                  setSelectedPatternOpt(null);
                  setAbstractionSelections({});
                }}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs transition active:scale-95"
              >
                Try Next Mission Challenge ➡️
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
