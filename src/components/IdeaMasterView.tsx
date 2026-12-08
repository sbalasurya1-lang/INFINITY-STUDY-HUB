import React, { useState } from 'react';
import {
  Lightbulb,
  Rocket,
  Compass,
  Sparkles,
  BookOpen,
  Layers,
  CheckCircle2,
  Download,
  Printer,
  Copy,
  Check,
  FileText,
  Cpu,
  Leaf,
  Shield,
  Wrench,
  HelpCircle,
  Save,
  Target,
  Heart,
  Award,
  RefreshCw,
  Search,
  UserCheck,
  MessageSquare,
  Send,
  Trash2
} from 'lucide-react';
import { UserProfile, Note } from '../types';

interface IdeaMasterViewProps {
  user: UserProfile;
  selectedGrade: string;
  onSaveNote?: (title: string, content: string, subject: string, grade: string) => void;
  onOpenAuth?: () => void;
}

export interface InventionBlueprint {
  id?: string;
  title: string;
  category: string;
  difficulty: 'Easy' | 'Intermediate' | 'Advanced';
  estimatedCost: string;
  problemStatement: string;
  inventionSummary: string;
  whyItFitsYourInterest?: string;
  requiredMaterials: string[];
  stepByStepGuide: string[];
  scientificPrinciple: string;
  innovationHighlight: string;
  scienceFairJudgeQandA: { q: string; a: string }[];
  futureScope: string;
  imageUrl?: string;
}

export interface StudentInterestAnalysisResult {
  studentProfileAnalysis: string;
  recommendedIdeas: InventionBlueprint[];
}

const PRESET_IDEAS: InventionBlueprint[] = [
  {
    id: 'idea-1',
    title: 'Eco-Friendly Bio-Plastic from Agricultural Banana & Potato Waste',
    category: 'Green Chemistry & Environment',
    difficulty: 'Easy',
    estimatedCost: '$5 - $10 (Low Cost)',
    problemStatement: 'Single-use petroleum plastics take up to 500 years to decompose, choking marine ecosystems and soil fertility.',
    inventionSummary: 'Synthesizes 100% biodegradable, water-resistant bioplastic films using starch extracted from discarded banana peels, potato peels, glycerol, and vinegar.',
    requiredMaterials: [
      'Discarded banana & potato peels',
      'Food-grade Glycerol (plasticizer)',
      'Dilute Vinegar (acetic acid)',
      'Cornstarch or potato starch',
      'Heat-resistant glass beaker & blender',
      'Drying tray or silicone mat'
    ],
    stepByStepGuide: [
      'Step 1: Boil banana peels for 30 minutes, blend into a smooth paste, and filter out solid fibers.',
      'Step 2: Mix 25g starch, 150ml water, 5ml vinegar, and 5ml glycerol in a beaker.',
      'Step 3: Heat the mixture on low flame while stirring continuously until a thick gelatinous gel forms.',
      'Step 4: Spread evenly onto silicone drying mats and bake at 60°C or sun-dry for 24 hours.',
      'Step 5: Test tensile strength, water degradation rate, and soil composting efficiency.'
    ],
    scientificPrinciple: 'Polymer chemistry & gelatinization. Starch amylose chains cross-link with glycerol as a plasticizer to create flexible organic polymer chains.',
    innovationHighlight: 'Completely biodegrades in soil within 21 days with zero microplastic runoff.',
    scienceFairJudgeQandA: [
      {
        q: 'Why is glycerol added to the mixture?',
        a: 'Glycerol acts as a plasticizer. It embeds between starch polymer chains, increasing flexibility and preventing the bioplastic from becoming brittle.'
      },
      {
        q: 'How does vinegar improve the bioplastic texture?',
        a: 'Acetic acid breaks down branched amylopectin molecules, allowing straight-chain amylose to align better for increased strength.'
      }
    ],
    futureScope: 'Can be scaled for eco-friendly cutlery, nursery seed bags, and grocery packaging.',
    imageUrl: 'https://picsum.photos/seed/bioplastic-idea/800/400'
  },
  {
    id: 'idea-2',
    title: 'AI-Powered Haptic Braille Reader & Object Finder for Visually Impaired',
    category: 'AI, Robotics & Assistive Tech',
    difficulty: 'Intermediate',
    estimatedCost: '$25 - $40 (Budget Hardware)',
    problemStatement: 'Traditional Refreshable Braille displays cost over $2,000, making them inaccessible for 90% of visually impaired students in developing nations.',
    inventionSummary: 'Combines an ESP32 camera / smartphone with a solenoid-driven 6-dot haptic Braille motor array that translates printed text into physical tactile Braille pulses in real-time.',
    requiredMaterials: [
      'ESP32-CAM module or Raspberry Pi Pico',
      '6 Micro-push solenoids or vibration motors',
      'ULN2003 transistor motor driver board',
      'Rechargeable LiPo battery (3.7V)',
      '3D-printed ergonomic finger ring housing'
    ],
    stepByStepGuide: [
      'Step 1: Mount the ESP32-CAM module on a 3D-printed finger ring aimed at text pages.',
      'Step 2: Stream image frames to lightweight OCR (Tesseract / MobileNet) to extract text characters.',
      'Step 3: Convert ASCII characters into 6-bit binary Braille code matrices (e.g., A = 100000).',
      'Step 4: Actuate corresponding solenoids/vibration motors on finger pads for tactile readout.'
    ],
    scientificPrinciple: 'Optoelectronic text recognition, binary matrix encoding, and haptic sensory feedback.',
    innovationHighlight: 'Reduces cost of refreshable Braille technology by 95% using open-source hardware.',
    scienceFairJudgeQandA: [
      {
        q: 'How fast can a student read using this device?',
        a: 'The current prototype processes 30 words per minute with an OCR latency under 120 milliseconds.'
      }
    ],
    futureScope: 'Can incorporate voice navigation and obstacle detection using ultrasonic radar sensors.',
    imageUrl: 'https://picsum.photos/seed/braille-idea/800/400'
  },
  {
    id: 'idea-3',
    title: 'Piezoelectric Energy Harvesting Floor Mat for High-Footfall School Corridors',
    category: 'Clean Energy & Physics',
    difficulty: 'Intermediate',
    estimatedCost: '$15 - $25',
    problemStatement: 'Massive amounts of mechanical kinetic energy generated by thousands of daily footsteps in schools and stations go completely wasted.',
    inventionSummary: 'Embeds an array of PZT piezoelectric transducer discs inside a rubber floor mat. Mechanical pressure converts mechanical strain directly into electrical current to charge emergency hallway LED lights.',
    requiredMaterials: [
      '12x Piezoelectric ceramic elements (PZT 27mm)',
      'Full-wave bridge rectifier diodes (1N4007)',
      '1000uF electrolytic capacitor array',
      '5V Voltage Regulator (LM7805) & rechargeable battery',
      'High-density recycled EVA foam mat casing'
    ],
    stepByStepGuide: [
      'Step 1: Wire 12 piezoelectric discs in series-parallel arrays to maximize both voltage and current output.',
      'Step 2: Connect AC output from piezos to full-wave bridge rectifiers to convert mechanical pulses to smooth DC.',
      'Step 3: Store accumulated charge in a capacitor bank and regulate output to 5V DC.',
      'Step 4: Embed assembly inside EVA foam mat and measure milliwatt output per footstep step.'
    ],
    scientificPrinciple: 'Piezoelectric Effect. Mechanical stress deforms non-centrosymmetric crystal lattices (PZT), inducing dipole alignment and electric potential difference.',
    innovationHighlight: 'Harvests 3.2 Volts per footstep without external fuel, batteries, or solar dependence.',
    scienceFairJudgeQandA: [
      {
        q: 'Why are bridge rectifiers needed for piezoelectric harvesters?',
        a: 'Piezoelectric discs produce alternating polarity pulses when pressed and released; rectifiers convert all pulses into usable direct current (DC).'
      }
    ],
    futureScope: 'Scalable for metro station walkways, sports stadiums, and smart highway toll plazas.',
    imageUrl: 'https://picsum.photos/seed/piezo-idea/800/400'
  },
  {
    id: 'idea-4',
    title: 'Smart Automated Soil Moisture & Weather-Predictive Irrigation Robot',
    category: 'AgriTech & Embedded Systems',
    difficulty: 'Intermediate',
    estimatedCost: '$20 - $35',
    problemStatement: 'Over-watering in agriculture wastes 60% of freshwater supplies and leads to soil nutrient leaching.',
    inventionSummary: 'An automated solar-powered irrigation system that measures volumetric soil water content and uses local weather forecast data to optimize drip irrigation schedules.',
    requiredMaterials: [
      'Arduino UNO / ESP8266 Wi-Fi board',
      'Capacitive soil moisture sensors (corrosion resistant)',
      '12V Solenoid water valve or mini submersible pump',
      'Relay driver module',
      '5V Solar panel and power bank'
    ],
    stepByStepGuide: [
      'Step 1: Calibrate capacitive soil moisture sensor in dry soil (0%) and water-saturated soil (100%).',
      'Step 2: Program microcontroller to check soil hydration levels every 30 minutes.',
      'Step 3: If moisture drops below 35% AND no rain is forecast, trigger the relay valve for 5 minutes.',
      'Step 4: Monitor plant root growth and water savings compared to traditional flood irrigation.'
    ],
    scientificPrinciple: 'Capacitive dielectric permittivity measurement and closed-loop control feedback systems.',
    innovationHighlight: 'Capacitive sensors prevent metallic corrosion in soil while saving up to 65% water.',
    scienceFairJudgeQandA: [
      {
        q: 'Why use capacitive soil sensors instead of cheap resistive probes?',
        a: 'Resistive probes undergo electrolysis and corrode quickly in damp soil; capacitive sensors measure dielectric permittivity without direct metal contact.'
      }
    ],
    futureScope: 'Can integrate multispectral drone cameras to detect crop nitrogen deficiencies early.',
    imageUrl: 'https://picsum.photos/seed/agritech-idea/800/400'
  },
  {
    id: 'idea-5',
    title: 'Low-Frequency Acoustic Sound Wave Fire Extinguisher',
    category: 'Physics & Fire Safety',
    difficulty: 'Advanced',
    estimatedCost: '$30 - $50',
    problemStatement: 'Chemical fire extinguishers leave toxic residue, damage electrical hardware, and cannot be refilled quickly in disaster zones.',
    inventionSummary: 'Utilizes focused low-frequency sound waves (30Hz - 60Hz) from a subwoofer amplifier tube to disrupt oxygen boundaries around flames, extinguishing fire instantly without chemicals.',
    requiredMaterials: [
      'Heavy-duty 50W Subwoofer speaker unit',
      'Class-D Digital Audio Amplifier board',
      'Collimator acoustic sound tube / cone',
      'Tone generator circuit or smartphone app (30-60Hz)',
      'Safety shield and flame testing enclosure'
    ],
    stepByStepGuide: [
      'Step 1: Attach a conical sound collimator to narrow the subwoofer acoustic pressure wave.',
      'Step 2: Connect Class-D amplifier to tone generator set at 40Hz sine wave frequency.',
      'Step 3: Aim acoustic nozzle at small controlled candle / liquid alcohol flame.',
      'Step 4: Increase sound volume (decibels) and record extinction time in milliseconds.'
    ],
    scientificPrinciple: 'Acoustic extinction & pressure disruption. Sound waves create rapid air pressure drops and velocity fluctuations that separate burning gas from fuel and oxygen source.',
    innovationHighlight: 'Leaves ZERO chemical residue, ideal for server rooms, museum archives, and spacecraft cabins.',
    scienceFairJudgeQandA: [
      {
        q: 'Why do 30Hz–60Hz frequencies work best for acoustic fire suppression?',
        a: 'Low frequencies have long wavelengths and high air displacement amplitude, effectively disturbing the thin velocity boundary layer around the flame.'
      }
    ],
    futureScope: 'Can be installed overhead in drone swarms for forest fire suppression.',
    imageUrl: 'https://picsum.photos/seed/acousticfire-idea/800/400'
  },
  {
    id: 'idea-6',
    title: 'Fractal Geometry & Urban Traffic Light Optimization Algorithm',
    category: 'Mathematics & Computer Science',
    difficulty: 'Intermediate',
    estimatedCost: '$0 (Software / Simulation)',
    problemStatement: 'Fixed-timer traffic signals cause severe traffic jams, fuel wastage, and high vehicle carbon emissions in congested urban junctions.',
    inventionSummary: 'Develops a mathematical simulation model using fractal dimension analysis and queueing theory to dynamically balance green light durations based on live vehicle density.',
    requiredMaterials: [
      'Python 3 / JavaScript canvas visualizer',
      'Pygame or SUMO (Simulation of Urban MObility)',
      'Sample urban traffic density datasets',
      'Standard computer / laptop'
    ],
    stepByStepGuide: [
      'Step 1: Model city road network as a self-similar fractal graph matrix.',
      'Step 2: Simulate vehicle arrival rates using Poisson distribution mathematical equations.',
      'Step 3: Implement dynamic timing algorithm: Green time = Base + (Vehicle Count * Multiplier).',
      'Step 4: Measure reduction in average vehicle wait time, fuel burn, and idle emissions.'
    ],
    scientificPrinciple: 'Queuing theory (M/M/1 models), Graph Theory, and Poisson stochastic processes.',
    innovationHighlight: 'Reduces urban commuter wait times by 42% without installing expensive physical infrastructure.',
    scienceFairJudgeQandA: [
      {
        q: 'How does your mathematical algorithm handle emergency vehicles?',
        a: 'It assigns priority weight infinity to emergency lanes, immediately shifting signal phases to green.'
      }
    ],
    futureScope: 'Can be integrated into city smart grid management systems via traffic camera APIs.',
    imageUrl: 'https://picsum.photos/seed/trafficmath-idea/800/400'
  }
];

export const IdeaMasterView: React.FC<IdeaMasterViewProps> = ({
  user,
  selectedGrade,
  onSaveNote,
  onOpenAuth,
}) => {
  // Navigation mode: 'interest' (Student Interest AI Analyzer) | 'advice' (AI Advice Typing Space) | 'generator' (Custom Topic) | 'gallery' (Featured Blueprints)
  const [activeTab, setActiveTab] = useState<'interest' | 'advice' | 'generator' | 'gallery'>('interest');

  // Student Interest Analyzer AI State
  const [studentHobbies, setStudentHobbies] = useState('Basketball, gaming, drawing, coding');
  const [studentFavoriteSubjects, setStudentFavoriteSubjects] = useState('Physics, Computer Science, Biology');
  const [studentPassions, setStudentPassions] = useState('Clean energy, sports tech, helping elderly people');
  const [isAnalyzingInterests, setIsAnalyzingInterests] = useState(false);
  const [interestAnalysisResult, setInterestAnalysisResult] = useState<StudentInterestAnalysisResult | null>(null);

  // AI Advice Typing Space State
  const [studentAdviceQuery, setStudentAdviceQuery] = useState('');
  const [isGettingAdvice, setIsGettingAdvice] = useState(false);
  const [adviceResult, setAdviceResult] = useState<{
    adviceSummary: string;
    keyTakeaways: string[];
    recommendedBlueprint: InventionBlueprint;
  } | null>(null);

  // Custom AI Generator state
  const [customDomain, setCustomDomain] = useState<string>('Science & Robotics');
  const [customTopic, setCustomTopic] = useState<string>('');
  const [projectType, setProjectType] = useState<string>('Working Prototype');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Active Blueprint Selected
  const [selectedBlueprint, setSelectedBlueprint] = useState<InventionBlueprint>(PRESET_IDEAS[0]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = [
    'All',
    'Green Chemistry & Environment',
    'AI, Robotics & Assistive Tech',
    'Clean Energy & Physics',
    'AgriTech & Embedded Systems',
    'Physics & Fire Safety',
    'Mathematics & Computer Science'
  ];

  const filteredIdeas = selectedCategory === 'All'
    ? PRESET_IDEAS
    : PRESET_IDEAS.filter((item) => item.category === selectedCategory);

  // Student Interest Analyzer Submission
  const handleAnalyzeStudentInterests = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!studentHobbies.trim() && !studentFavoriteSubjects.trim()) {
      setErrorMsg('Please enter your hobbies or favorite subjects!');
      return;
    }

    setErrorMsg(null);
    setIsAnalyzingInterests(true);

    try {
      const res = await fetch('/api/student-interest-analyzer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hobbies: studentHobbies,
          favoriteSubjects: studentFavoriteSubjects,
          interests: studentPassions,
          grade: selectedGrade || 'Class 10',
        }),
      });

      if (!res.ok) throw new Error('Server returned error response');
      const data: StudentInterestAnalysisResult = await res.json();

      // Ensure fallback images
      if (data.recommendedIdeas && data.recommendedIdeas.length > 0) {
        data.recommendedIdeas = data.recommendedIdeas.map((item, idx) => ({
          ...item,
          id: item.id || `interest-${idx}-${Date.now()}`,
          imageUrl: item.imageUrl || `https://picsum.photos/seed/interest-${idx}-${Date.now()}/800/400`,
        }));
        setSelectedBlueprint(data.recommendedIdeas[0]);
      }

      setInterestAnalysisResult(data);
    } catch (err) {
      console.error('Student interest analyzer error:', err);
      setErrorMsg('Failed to analyze interests. Showing default student innovation blueprint.');
    } finally {
      setIsAnalyzingInterests(false);
    }
  };

  // AI Advice Typing Space Handler
  const handleGetAIAdvice = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const queryToUse = customPrompt !== undefined ? customPrompt : studentAdviceQuery;
    if (!queryToUse.trim()) {
      setErrorMsg('Please type your question or thought in the typing space!');
      return;
    }

    setErrorMsg(null);
    setIsGettingAdvice(true);

    try {
      const res = await fetch('/api/idea-master-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentQuery: queryToUse,
          grade: selectedGrade || 'Class 10',
        }),
      });

      if (!res.ok) throw new Error('Server returned error response');
      const data = await res.json();
      if (data && data.recommendedBlueprint) {
        data.recommendedBlueprint.id = data.recommendedBlueprint.id || `advice-${Date.now()}`;
        data.recommendedBlueprint.imageUrl = data.recommendedBlueprint.imageUrl || `https://picsum.photos/seed/${data.recommendedBlueprint.id}/800/400`;
        setSelectedBlueprint(data.recommendedBlueprint);
      }
      setAdviceResult(data);
      if (customPrompt) setStudentAdviceQuery(customPrompt);
    } catch (err) {
      console.error('AI Advice error:', err);
      setErrorMsg('Failed to get AI advice. Please try again.');
    } finally {
      setIsGettingAdvice(false);
    }
  };

  // Custom Topic Generator
  const handleGenerateCustomIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTopic.trim()) {
      setErrorMsg('Please enter a topic or problem idea (e.g. "air pollution in classrooms" or "solar car")!');
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);

    try {
      const res = await fetch('/api/idea-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: customDomain,
          grade: selectedGrade || 'Class 10',
          topic: customTopic,
          projectType: projectType,
        }),
      });

      if (!res.ok) throw new Error('Server returned error response');
      const data: InventionBlueprint = await res.json();
      data.id = `custom-${Date.now()}`;
      data.imageUrl = `https://picsum.photos/seed/${data.id}/800/400`;

      setSelectedBlueprint(data);
      setCustomTopic('');
    } catch (err) {
      console.error('Idea generator error:', err);
      setErrorMsg('Failed to generate custom idea. Showing a recommended model blueprint below.');
    } finally {
      setIsGenerating(false);
    }
  };

  // PDF blueprint (shared PDF engine)
  const handleDownloadPDF = async (blueprint: InventionBlueprint) => {
    try {
      const { downloadPdf } = await import('../lib/pdfKit');
      const blocks: any[] = [];
      if (blueprint.whyItFitsYourInterest) blocks.push({ t: 'callout', kind: 'tip', title: 'Why this suits you', text: blueprint.whyItFitsYourInterest });
      blocks.push({ t: 'h1', text: '1. The problem' }, { t: 'p', text: blueprint.problemStatement });
      blocks.push({ t: 'h1', text: '2. The invention and how it works' }, { t: 'p', text: blueprint.inventionSummary });
      blocks.push({ t: 'h1', text: `3. Materials (about ${blueprint.estimatedCost})` }, { t: 'bullets', items: blueprint.requiredMaterials || [] });
      blocks.push({ t: 'h1', text: '4. Build it step by step' }, { t: 'bullets', items: blueprint.stepByStepGuide || [], numbered: true });
      blocks.push({ t: 'h1', text: '5. The science behind it' }, { t: 'p', text: blueprint.scientificPrinciple });
      blocks.push({ t: 'h1', text: '6. What makes it special' }, { t: 'callout', kind: 'fact', title: 'Science fair edge', text: blueprint.innovationHighlight });
      if (blueprint.scienceFairJudgeQandA?.length) {
        blocks.push({ t: 'h1', text: '7. Questions judges may ask' });
        blueprint.scienceFairJudgeQandA.forEach((qa) => blocks.push({ t: 'qa', q: qa.q, a: qa.a }));
      }
      await downloadPdf(
        {
          title: blueprint.title,
          subtitle: 'Student innovation blueprint',
          kicker: 'Innovation Blueprint',
          meta: [`${blueprint.category} · ${selectedGrade}`, `Difficulty: ${blueprint.difficulty}`, `Estimated cost: ${blueprint.estimatedCost}`],
          blocks,
        },
        `${blueprint.title} Blueprint`
      );
    } catch (err) {
      console.error('PDF failed:', err);
      alert('Could not create the PDF. Please try again.');
    }
  };

  const handleSaveToNotesWorkspace = (blueprint: InventionBlueprint) => {
    if (!onSaveNote) return;
    if (!user.email) {
      if (onOpenAuth) onOpenAuth();
      return;
    }

    const noteContent = `
INVENTION BLUEPRINT: ${blueprint.title}
Category: ${blueprint.category}
Difficulty: ${blueprint.difficulty} | Est. Cost: ${blueprint.estimatedCost}

1. PROBLEM STATEMENT:
${blueprint.problemStatement}

2. PROPOSED INVENTION:
${blueprint.inventionSummary}

3. BILL OF MATERIALS:
${blueprint.requiredMaterials.map(m => `- ${m}`).join('\n')}

4. STEP-BY-STEP ASSEMBLY:
${blueprint.stepByStepGuide.join('\n')}

5. SCIENTIFIC PRINCIPLE:
${blueprint.scientificPrinciple}

6. INNOVATION HIGHLIGHT:
${blueprint.innovationHighlight}
    `.trim();

    onSaveNote(
      `Blueprint: ${blueprint.title}`,
      noteContent,
      'Science & Innovation',
      selectedGrade
    );

    setCopiedId(`saved-${blueprint.id}`);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#111d46] via-[#1a2a5d] to-[#0e1737] rounded-2xl p-5 sm:p-7 border-2 border-amber-400/40 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-2 bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full border border-amber-400/30 text-xs font-bold uppercase tracking-wider">
              <Sparkles size={14} className="text-amber-400" />
              <span>Infinity study . hub ♾️ Idea Master & Innovation Lab</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
              <span>💡 Idea Master</span>
              <span className="text-xs bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-bold px-2.5 py-0.5 rounded-full uppercase border border-purple-300/40">
                Inventions & Research
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-purple-200 max-w-2xl leading-relaxed">
              Discover and create award-winning science fair models tailored to your personal hobbies, favorite school subjects, and passions.
              Get step-by-step blueprints, bill of materials, judge Q&A, and downloadable PDFs!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs text-amber-300 font-bold bg-[#0b122a] px-3 py-1.5 rounded-xl border border-purple-700/50 flex items-center space-x-1.5">
              <Compass size={14} className="text-amber-400" />
              <span>Target: {selectedGrade} STEM Standards</span>
            </span>
          </div>
        </div>
      </div>

      {/* Mode Selector Navigation Tabs */}
      <div className="bg-[#0d152e] border-2 border-purple-600/40 rounded-2xl p-2 flex flex-wrap items-center justify-between gap-2 shadow-xl">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('interest')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center space-x-2 ${
              activeTab === 'interest'
                ? 'bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 text-white shadow-lg'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <Target size={16} className="text-amber-300" />
            <span>🎯 Student Interest AI Counselor</span>
          </button>

          <button
            onClick={() => setActiveTab('advice')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center space-x-2 ${
              activeTab === 'advice'
                ? 'bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 text-white shadow-lg'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <MessageSquare size={16} className="text-amber-300" />
            <span>💬 AI Advice Typing Space</span>
          </button>

          <button
            onClick={() => setActiveTab('generator')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center space-x-2 ${
              activeTab === 'generator'
                ? 'bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 text-white shadow-lg'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <Rocket size={16} className="text-amber-300" />
            <span>🚀 Instant Custom Generator</span>
          </button>

          <button
            onClick={() => setActiveTab('gallery')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center space-x-2 ${
              activeTab === 'gallery'
                ? 'bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 text-white shadow-lg'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/40'
            }`}
          >
            <BookOpen size={16} className="text-amber-300" />
            <span>🏆 Featured Models Gallery</span>
          </button>
        </div>

        {selectedBlueprint && (
          <button
            onClick={() => handleDownloadPDF(selectedBlueprint)}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-purple-950 font-black text-xs rounded-xl shadow-md transition flex items-center space-x-1.5 active:scale-95"
          >
            <Download size={14} />
            <span>PDF Blueprint</span>
          </button>
        )}
      </div>

      {/* ================= TAB 1: STUDENT INTEREST AI COUNSELOR ================= */}
      {activeTab === 'interest' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-[#101936] via-[#131f47] to-[#091028] border-2 border-amber-400/50 rounded-2xl p-5 sm:p-7 shadow-2xl space-y-5">
            <div className="flex items-center space-x-3 border-b border-purple-800/50 pb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 flex items-center justify-center border border-amber-400/30 shrink-0">
                <Target className="text-amber-300" size={22} />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-amber-300">
                  Dedicated AI Student Interest & Hobby Analyzer
                </h3>
                <p className="text-xs text-purple-200">
                  Tell Infinity Study AI your hobbies, favorite subjects, and real-world interests. Get custom-tailored, award-worthy invention ideas with full blueprints!
                </p>
              </div>
            </div>

            <form onSubmit={handleAnalyzeStudentInterests} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-amber-300 uppercase tracking-wider mb-1 flex items-center space-x-1">
                  <Heart size={13} />
                  <span>My Hobbies & Passions</span>
                </label>
                <input
                  type="text"
                  value={studentHobbies}
                  onChange={(e) => setStudentHobbies(e.target.value)}
                  placeholder="e.g. Basketball, drawing, video games, gardening, music..."
                  className="w-full bg-[#0b122a] border border-purple-700/60 rounded-xl px-3 py-2.5 text-xs text-purple-100 placeholder-purple-400/60 focus:outline-none focus:border-amber-400 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-amber-300 uppercase tracking-wider mb-1 flex items-center space-x-1">
                  <BookOpen size={13} />
                  <span>Favorite School Subjects</span>
                </label>
                <input
                  type="text"
                  value={studentFavoriteSubjects}
                  onChange={(e) => setStudentFavoriteSubjects(e.target.value)}
                  placeholder="e.g. Physics, Biology, Math, Computer Science, Art..."
                  className="w-full bg-[#0b122a] border border-purple-700/60 rounded-xl px-3 py-2.5 text-xs text-purple-100 placeholder-purple-400/60 focus:outline-none focus:border-amber-400 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-amber-300 uppercase tracking-wider mb-1 flex items-center space-x-1">
                  <Lightbulb size={13} />
                  <span>Problems You Care About</span>
                </label>
                <input
                  type="text"
                  value={studentPassions}
                  onChange={(e) => setStudentPassions(e.target.value)}
                  placeholder="e.g. Clean energy, helping disabled people, pollution..."
                  className="w-full bg-[#0b122a] border border-purple-700/60 rounded-xl px-3 py-2.5 text-xs text-purple-100 placeholder-purple-400/60 focus:outline-none focus:border-amber-400 font-semibold"
                />
              </div>

              <div className="md:col-span-3 pt-2">
                <button
                  type="submit"
                  disabled={isAnalyzingInterests}
                  className="w-full py-3 bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white font-black text-xs sm:text-sm rounded-xl shadow-xl shadow-amber-900/30 transition active:scale-95 flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {isAnalyzingInterests ? (
                    <>
                      <RefreshCw size={16} className="animate-spin text-amber-200" />
                      <span>AI Analyzing Your Passions & Inventing Models...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} className="text-amber-300" />
                      <span>Analyze My Interests & Generate Tailored Blueprints</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {errorMsg && (
              <p className="text-xs font-bold text-rose-300 bg-rose-950/60 p-2.5 rounded-xl border border-rose-800/50">
                ⚠️ {errorMsg}
              </p>
            )}
          </div>

          {/* AI Interest Analysis Insights & Recommended Cards */}
          {interestAnalysisResult && (
            <div className="space-y-4">
              {/* Profile Analysis Banner */}
              <div className="bg-[#0e1737] border-2 border-purple-500/50 rounded-2xl p-4 sm:p-5 shadow-xl space-y-2">
                <div className="flex items-center space-x-2 text-amber-300 font-extrabold text-sm">
                  <UserCheck size={18} />
                  <span>AI Student Profile Analysis & Genius Edge:</span>
                </div>
                <p className="text-xs sm:text-sm text-purple-100 leading-relaxed font-medium">
                  {interestAnalysisResult.studentProfileAnalysis}
                </p>
              </div>

              {/* Recommended Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {interestAnalysisResult.recommendedIdeas.map((idea) => {
                  const isSelected = selectedBlueprint.id === idea.id;
                  return (
                    <div
                      key={idea.id}
                      onClick={() => setSelectedBlueprint(idea)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition duration-200 flex flex-col justify-between space-y-3 ${
                        isSelected
                          ? 'bg-gradient-to-br from-[#162452] to-[#0e183a] border-amber-400 shadow-2xl scale-[1.01]'
                          : 'bg-[#0b122b] border-purple-800/50 hover:border-amber-400/60'
                      }`}
                    >
                      <div className="space-y-3">
                        {/* Header Image Thumbnail */}
                        <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-purple-700/40 bg-black">
                          <img
                            src={idea.imageUrl || `https://picsum.photos/seed/${idea.id}/800/400`}
                            alt={idea.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 left-2 bg-black/80 backdrop-blur-md px-2.5 py-0.5 rounded-lg border border-white/20 text-[10px] font-bold text-amber-300">
                            {idea.category}
                          </div>
                          <div className="absolute top-2 right-2 bg-amber-500 text-purple-950 px-2 py-0.5 rounded-lg font-black text-[10px]">
                            {idea.difficulty}
                          </div>
                        </div>

                        {/* Title & Problem */}
                        <div className="space-y-1">
                          <h4 className="text-sm font-extrabold text-white leading-snug">
                            {idea.title}
                          </h4>
                          <p className="text-xs text-purple-200/90 line-clamp-2 leading-relaxed">
                            {idea.problemStatement}
                          </p>
                        </div>

                        {/* Why It Fits Interest Box */}
                        {idea.whyItFitsYourInterest && (
                          <div className="bg-[#080d20] p-2.5 rounded-xl border border-amber-400/30 text-[11px] text-amber-200 leading-relaxed">
                            <span className="font-bold text-amber-300 block mb-0.5">💡 Tailored for You:</span>
                            {idea.whyItFitsYourInterest}
                          </div>
                        )}
                      </div>

                      {/* Select & View Blueprint Button */}
                      <div className="pt-2 border-t border-purple-800/40 flex items-center justify-between">
                        <span className="text-[11px] font-bold text-emerald-300">💰 {idea.estimatedCost}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBlueprint(idea);
                          }}
                          className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-pink-600 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center space-x-1"
                        >
                          <Sparkles size={13} />
                          <span>View Blueprint & PDF</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: AI ADVICE TYPING SPACE ================= */}
      {activeTab === 'advice' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-[#101936] via-[#131f47] to-[#091028] border-2 border-amber-400/50 rounded-2xl p-5 sm:p-7 shadow-2xl space-y-5">
            <div className="flex items-center space-x-3 border-b border-purple-800/50 pb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 flex items-center justify-center border border-amber-400/30 shrink-0">
                <MessageSquare className="text-amber-300" size={22} />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-amber-300">
                  Infinity study . hub ♾️ Interactive AI Advice Typing Space
                </h3>
                <p className="text-xs text-purple-200">
                  Type any question, project idea, doubt, or science fair goal in the typing space below to get tailored scientific advice and custom invention blueprints!
                </p>
              </div>
            </div>

            <form onSubmit={handleGetAIAdvice} className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center space-x-1.5">
                    <Sparkles size={14} className="text-amber-400" />
                    <span>Your Questions & Ideas Typing Space ({selectedGrade}):</span>
                  </label>
                  {studentAdviceQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setStudentAdviceQuery('');
                        setAdviceResult(null);
                      }}
                      className="text-xs text-rose-300 hover:text-rose-100 flex items-center space-x-1 transition"
                    >
                      <Trash2 size={12} />
                      <span>Clear Space</span>
                    </button>
                  )}
                </div>

                <div className="relative">
                  <textarea
                    rows={4}
                    value={studentAdviceQuery}
                    onChange={(e) => setStudentAdviceQuery(e.target.value)}
                    onPaste={(e) => {
                      const text = e.clipboardData.getData('text');
                      if (text) {
                        setStudentAdviceQuery(text);
                      }
                    }}
                    placeholder="Type your question or idea here (e.g. 'I love playing basketball and physics, what can I invent for under $20?', 'How do I present my project to science fair judges?', 'How to make a bioplastic model water resistant?')..."
                    className="w-full bg-[#090f22] text-white p-4 rounded-xl border-2 border-purple-600/60 focus:border-amber-400 focus:outline-none text-xs sm:text-sm font-medium placeholder-purple-400/60 leading-relaxed shadow-inner select-text cursor-text resize-y"
                  />
                  <div className="absolute bottom-3 right-3 text-[10px] text-purple-400 font-mono">
                    {studentAdviceQuery.length} chars
                  </div>
                </div>
              </div>

              {/* Sample Quick Prompt Chips */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-purple-300 uppercase tracking-wider">
                  💡 Popular Student Advice Topics (Click to Type):
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    "I love sports & physics, what can I invent for under $20?",
                    "How do I present my model to science fair judges confidently?",
                    "How to make bioplastic models completely water resistant?",
                    "Suggest a top robotics or AI project for Class 10 science fair",
                    "How do I choose an award-winning topic with low budget materials?"
                  ].map((promptText, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleGetAIAdvice(undefined, promptText)}
                      className="text-xs bg-purple-900/50 hover:bg-amber-400/20 text-purple-200 hover:text-amber-300 border border-purple-700/60 hover:border-amber-400/50 px-3 py-1.5 rounded-xl transition text-left"
                    >
                      ✨ "{promptText}"
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isGettingAdvice || !studentAdviceQuery.trim()}
                className="w-full py-3.5 px-6 rounded-xl font-black text-xs sm:text-sm bg-gradient-to-r from-amber-400 via-pink-500 to-purple-600 hover:from-amber-300 hover:to-purple-500 text-purple-950 shadow-xl transition transform active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isGettingAdvice ? (
                  <>
                    <RefreshCw className="animate-spin text-purple-950" size={18} />
                    <span>Analyzing Your Query & Formulating AI Advice...</span>
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    <span>Get AI Counselor Advice & Blueprint</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* AI Advice Output Display */}
          {adviceResult && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
              {/* AI Advice Summary Box */}
              <div className="bg-gradient-to-r from-[#101937] via-[#172553] to-[#0d152e] border-2 border-amber-400/60 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="flex items-center space-x-2 border-b border-purple-700/50 pb-3">
                  <Sparkles className="text-amber-400" size={20} />
                  <h4 className="text-sm sm:text-base font-extrabold text-amber-300">
                    🧠 Infinity Study AI Senior Counselor Advice ♾️
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-purple-100 leading-relaxed bg-[#080e22] p-4 rounded-xl border border-purple-700/40">
                  {adviceResult.adviceSummary}
                </p>

                {adviceResult.keyTakeaways && adviceResult.keyTakeaways.length > 0 && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-extrabold text-amber-300 uppercase tracking-wider flex items-center space-x-1.5">
                      <CheckCircle2 size={14} className="text-emerald-400" />
                      <span>Key Action Steps & Recommendations:</span>
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {adviceResult.keyTakeaways.map((takeaway, idx) => (
                        <div
                          key={idx}
                          className="bg-[#0c1531] border border-purple-600/40 p-3 rounded-xl text-xs text-purple-200 leading-snug flex items-start space-x-2"
                        >
                          <span className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span>{takeaway}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Recommended Invention Blueprint for this query */}
              {adviceResult.recommendedBlueprint && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-extrabold text-amber-300 flex items-center space-x-2">
                      <Award className="text-amber-400" size={18} />
                      <span>Tailored Invention Blueprint for Your Typing Query:</span>
                    </h4>
                    <button
                      onClick={() => handleDownloadPDF(adviceResult.recommendedBlueprint)}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-purple-950 font-black text-xs rounded-xl shadow-md transition flex items-center space-x-1"
                    >
                      <Download size={13} />
                      <span>Download PDF</span>
                    </button>
                  </div>

                  <div className="bg-[#0e1737] border-2 border-purple-600/60 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-purple-800/50 pb-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-900/80 text-amber-300 px-2.5 py-1 rounded-full border border-purple-600/50">
                          {adviceResult.recommendedBlueprint.category}
                        </span>
                        <h3 className="text-lg sm:text-xl font-extrabold text-white mt-1.5">
                          {adviceResult.recommendedBlueprint.title}
                        </h3>
                      </div>
                      <div className="flex items-center space-x-2 text-xs font-bold">
                        <span className="bg-emerald-900/60 text-emerald-300 px-2.5 py-1 rounded-lg border border-emerald-600/40">
                          {adviceResult.recommendedBlueprint.difficulty}
                        </span>
                        <span className="bg-amber-900/60 text-amber-300 px-2.5 py-1 rounded-lg border border-amber-600/40">
                          Cost: {adviceResult.recommendedBlueprint.estimatedCost}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="bg-[#091025] p-3.5 rounded-xl border border-purple-800/40 space-y-1">
                        <span className="font-bold text-amber-300">Problem Statement:</span>
                        <p className="text-purple-200 leading-relaxed">{adviceResult.recommendedBlueprint.problemStatement}</p>
                      </div>
                      <div className="bg-[#091025] p-3.5 rounded-xl border border-purple-800/40 space-y-1">
                        <span className="font-bold text-amber-300">Working Mechanism:</span>
                        <p className="text-purple-200 leading-relaxed">{adviceResult.recommendedBlueprint.inventionSummary}</p>
                      </div>
                    </div>

                    <div className="bg-[#091025] p-3.5 rounded-xl border border-purple-800/40 space-y-2">
                      <span className="font-bold text-amber-300 text-xs uppercase tracking-wider block">Required Materials (Bill of Materials):</span>
                      <div className="flex flex-wrap gap-2">
                        {adviceResult.recommendedBlueprint.requiredMaterials.map((mat, i) => (
                          <span key={i} className="text-[11px] bg-purple-900/60 text-purple-200 px-2.5 py-1 rounded-lg border border-purple-700/40">
                            • {mat}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        onClick={() => handleSaveToNotesWorkspace(adviceResult.recommendedBlueprint)}
                        className="px-4 py-2 bg-purple-800 hover:bg-purple-700 text-white font-bold text-xs rounded-xl transition flex items-center space-x-1.5 border border-purple-600/50"
                      >
                        <Save size={14} />
                        <span>{copiedId === `saved-${adviceResult.recommendedBlueprint.id}` ? 'Saved to Workspace!' : 'Save Blueprint to Notes'}</span>
                      </button>
                      <button
                        onClick={() => handleDownloadPDF(adviceResult.recommendedBlueprint)}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-purple-950 font-black text-xs rounded-xl transition flex items-center space-x-1.5"
                      >
                        <Download size={14} />
                        <span>Download Complete PDF Guide</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: INSTANT CUSTOM GENERATOR ================= */}
      {activeTab === 'generator' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-[#101936] to-[#091028] border-2 border-purple-600/40 rounded-2xl p-5 sm:p-7 shadow-xl space-y-4">
            <div className="flex items-center space-x-2 border-b border-purple-800/40 pb-3">
              <Rocket className="text-amber-400 shrink-0" size={20} />
              <h3 className="text-base sm:text-lg font-extrabold text-amber-300">
                Generate Custom AI Invention Blueprint by Topic
              </h3>
            </div>

            <form onSubmit={handleGenerateCustomIdea} className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold text-purple-300 uppercase tracking-wider mb-1">
                  Innovation Domain
                </label>
                <select
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  className="w-full bg-[#0b122a] border border-purple-700/60 rounded-xl px-3 py-2 text-xs text-purple-100 font-semibold focus:outline-none focus:border-amber-400"
                >
                  <option value="Science & Robotics">🤖 Science & Robotics</option>
                  <option value="Green Tech & Environment">🌿 Green Tech & Environment</option>
                  <option value="Biomedical & Health">🩺 Biomedical & Health</option>
                  <option value="Clean Energy & Physics">☀️ Clean Energy & Physics</option>
                  <option value="Mathematics & AI">📐 Mathematics & AI Algorithms</option>
                  <option value="Social & Assistive Innovation">💡 Social & Assistive Tech</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold text-purple-300 uppercase tracking-wider mb-1">
                  Project Type
                </label>
                <select
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full bg-[#0b122a] border border-purple-700/60 rounded-xl px-3 py-2 text-xs text-purple-100 font-semibold focus:outline-none focus:border-amber-400"
                >
                  <option value="Working Prototype">🛠️ Working Prototype Model</option>
                  <option value="Science Fair Exhibition">🏆 Science Fair Exhibition</option>
                  <option value="Research Paper & Simulation">📊 Research Paper / Simulation</option>
                  <option value="Patentable Proposal">📜 Patentable Invention Proposal</option>
                </select>
              </div>

              <div className="md:col-span-4">
                <label className="block text-[11px] font-bold text-purple-300 uppercase tracking-wider mb-1">
                  Invention Topic / Problem Idea
                </label>
                <input
                  type="text"
                  placeholder="e.g. Smart solar cooker, automated waste sorter, braille reader..."
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  className="w-full bg-[#0b122a] border border-purple-700/60 rounded-xl px-3 py-2 text-xs text-purple-100 placeholder-purple-400/60 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="md:col-span-2 flex items-end">
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="w-full py-2 px-4 bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition active:scale-95 flex items-center justify-center space-x-1.5 disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Inventing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} className="text-amber-300" />
                      <span>Generate Blueprint</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {errorMsg && (
              <p className="text-xs font-bold text-rose-300 bg-rose-950/60 p-2.5 rounded-xl border border-rose-800/50">
                ⚠️ {errorMsg}
              </p>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 3: FEATURED BLUEPRINTS GALLERY ================= */}
      {activeTab === 'gallery' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-purple-200 uppercase tracking-wider flex items-center space-x-2">
              <BookOpen size={16} className="text-amber-400" />
              <span>Award-Winning Student Invention Blueprints Library</span>
            </h3>

            <span className="text-xs text-purple-300 font-semibold">
              Showing {filteredIdeas.length} Models
            </span>
          </div>

          {/* Category Pills */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-amber-400 text-purple-950 shadow-md'
                    : 'bg-[#0e1733] text-purple-300 hover:text-white border border-purple-800/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Preset Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredIdeas.map((idea) => {
              const isSelected = selectedBlueprint.id === idea.id;
              return (
                <div
                  key={idea.id}
                  onClick={() => setSelectedBlueprint(idea)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition duration-200 flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? 'bg-gradient-to-br from-[#15224b] to-[#0e1737] border-amber-400 shadow-xl scale-[1.01]'
                      : 'bg-[#0b122a] border-purple-800/40 hover:border-purple-600'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/20">
                        {idea.category}
                      </span>

                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                        idea.difficulty === 'Easy'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                          : idea.difficulty === 'Intermediate'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-400/30'
                          : 'bg-rose-500/20 text-rose-300 border-rose-400/30'
                      }`}>
                        {idea.difficulty}
                      </span>
                    </div>

                    <h4 className="text-sm font-extrabold text-white leading-snug line-clamp-2">
                      {idea.title}
                    </h4>

                    <p className="text-xs text-purple-200/90 line-clamp-2 leading-relaxed">
                      {idea.problemStatement}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-purple-800/40 flex items-center justify-between text-[11px] text-purple-300 font-semibold">
                    <span>💰 {idea.estimatedCost}</span>
                    <span className="text-amber-300 font-bold hover:underline flex items-center space-x-1">
                      <span>View Blueprint</span>
                      <span>→</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= FULL-FLEDGED BLUEPRINT DETAIL & PDF VIEW ================= */}
      {selectedBlueprint && (
        <div className="bg-gradient-to-br from-[#101a3c] via-[#0c142f] to-[#080e22] border-2 border-amber-400/60 rounded-2xl p-5 sm:p-7 shadow-2xl space-y-6 animate-in fade-in duration-200">
          {/* Header Action Bar */}
          <div className="flex flex-wrap items-center justify-between border-b border-purple-800/50 pb-4 gap-3">
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider bg-amber-400/10 px-2.5 py-0.5 rounded-md border border-amber-400/30">
                  {selectedBlueprint.category}
                </span>
                <span className="text-xs text-purple-300 font-bold">
                  Grade: {selectedGrade}
                </span>
              </div>
              <h3 className="text-lg sm:text-2xl font-extrabold text-white">
                {selectedBlueprint.title}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleDownloadPDF(selectedBlueprint)}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center space-x-1.5 active:scale-95"
              >
                <Download size={15} />
                <span>Download PDF Blueprint</span>
              </button>

              <button
                onClick={() => handleSaveToNotesWorkspace(selectedBlueprint)}
                className="px-3.5 py-2 bg-purple-900/60 hover:bg-purple-800 text-purple-200 font-bold text-xs rounded-xl border border-purple-700/50 transition flex items-center space-x-1.5 active:scale-95"
              >
                {copiedId === `saved-${selectedBlueprint.id}` ? (
                  <>
                    <Check size={15} className="text-emerald-400" />
                    <span className="text-emerald-300 font-bold">Saved in Notes</span>
                  </>
                ) : (
                  <>
                    <Save size={15} />
                    <span>Save to Notes</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Banner Graphic Illustration & Photo */}
          <div className="relative rounded-2xl overflow-hidden border border-purple-500/40 shadow-xl bg-black">
            <img
              src={selectedBlueprint.imageUrl || `https://picsum.photos/seed/${selectedBlueprint.id || 'idea'}/800/400`}
              alt={selectedBlueprint.title}
              className="w-full h-48 sm:h-64 object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://picsum.photos/seed/blueprint-${Date.now()}/800/400`;
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091028] via-transparent to-transparent flex items-end p-4">
              <div className="bg-[#091028]/90 p-3 rounded-xl border border-purple-500/40 backdrop-blur-md space-y-1 max-w-2xl">
                <span className="text-[10px] font-bold uppercase text-amber-300 tracking-wider flex items-center space-x-1">
                  <Sparkles size={12} className="text-amber-400" />
                  <span>3D Conceptual Prototyping & Assembly Diagram</span>
                </span>
                <p className="text-xs text-purple-100 font-semibold">
                  {selectedBlueprint.title} — {selectedBlueprint.difficulty} Model
                </p>
              </div>
            </div>
          </div>

          {/* Why It Fits Interest Banner (If Available) */}
          {selectedBlueprint.whyItFitsYourInterest && (
            <div className="bg-gradient-to-r from-amber-500/20 via-pink-500/10 to-purple-500/20 border-2 border-amber-400/50 rounded-xl p-4 text-xs text-purple-100 space-y-1">
              <div className="flex items-center space-x-1.5 text-amber-300 font-extrabold text-xs">
                <Target size={16} />
                <span>Why Infinity Study AI Designed This For Your Specific Interests:</span>
              </div>
              <p className="leading-relaxed font-medium">
                {selectedBlueprint.whyItFitsYourInterest}
              </p>
            </div>
          )}

          {/* Grid Layout of Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Problem Statement */}
            <div className="bg-[#0b122a] p-4 rounded-xl border border-rose-800/40 space-y-2">
              <h4 className="text-xs font-bold text-rose-300 uppercase tracking-wider flex items-center space-x-1.5">
                <Shield size={16} className="text-rose-400" />
                <span>1. Problem Statement & Need</span>
              </h4>
              <p className="text-xs text-purple-100 leading-relaxed">
                {selectedBlueprint.problemStatement}
              </p>
            </div>

            {/* 2. Invention Summary */}
            <div className="bg-[#0b122a] p-4 rounded-xl border border-purple-800/40 space-y-2">
              <h4 className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center space-x-1.5">
                <Cpu size={16} className="text-purple-400" />
                <span>2. Proposed Solution & Working Model</span>
              </h4>
              <p className="text-xs text-purple-100 leading-relaxed">
                {selectedBlueprint.inventionSummary}
              </p>
            </div>
          </div>

          {/* 3. Required Materials (Bill of Materials) */}
          <div className="bg-[#0b122a] p-4 rounded-xl border border-emerald-800/40 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center space-x-1.5">
                <Wrench size={16} className="text-emerald-400" />
                <span>3. Required Bill of Materials & Components</span>
              </h4>
              <span className="text-xs text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-400/20">
                Cost: {selectedBlueprint.estimatedCost}
              </span>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-purple-100">
              {selectedBlueprint.requiredMaterials.map((mat, idx) => (
                <li key={idx} className="bg-[#101a3a] p-2 rounded-lg border border-purple-800/30 flex items-center space-x-2">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  <span>{mat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. Step-by-Step Construction Guide */}
          <div className="bg-[#0b122a] p-4 rounded-xl border border-purple-800/40 space-y-3">
            <h4 className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center space-x-1.5">
              <Layers size={16} className="text-purple-400" />
              <span>4. Step-by-Step Prototyping & Building Instructions</span>
            </h4>

            <div className="space-y-2 text-xs">
              {selectedBlueprint.stepByStepGuide.map((step, idx) => (
                <div key={idx} className="bg-[#101a3a] p-3 rounded-xl border border-purple-800/40 flex items-start space-x-3">
                  <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 font-extrabold flex items-center justify-center shrink-0 border border-amber-400/30 text-[11px]">
                    {idx + 1}
                  </span>
                  <p className="text-purple-100 leading-relaxed pt-0.5">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Scientific Principle & Innovation Edge */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#0b122a] p-4 rounded-xl border border-amber-500/40 space-y-2">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center space-x-1.5">
                <Sparkles size={16} className="text-amber-400" />
                <span>5. Scientific Principle & Math Concepts</span>
              </h4>
              <p className="text-xs text-purple-100 leading-relaxed">
                {selectedBlueprint.scientificPrinciple}
              </p>
            </div>

            <div className="bg-[#0b122a] p-4 rounded-xl border border-cyan-500/40 space-y-2">
              <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center space-x-1.5">
                <Rocket size={16} className="text-cyan-400" />
                <span>6. Innovation Highlight (Science Fair Edge)</span>
              </h4>
              <p className="text-xs text-purple-100 leading-relaxed">
                {selectedBlueprint.innovationHighlight}
              </p>
            </div>
          </div>

          {/* 7. Expected Science Fair Judge Q&A */}
          {selectedBlueprint.scienceFairJudgeQandA && selectedBlueprint.scienceFairJudgeQandA.length > 0 && (
            <div className="bg-[#0b122a] p-4 rounded-xl border border-purple-700/50 space-y-3">
              <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center space-x-1.5">
                <HelpCircle size={16} className="text-emerald-400" />
                <span>7. Expected Science Fair Judge Questions & Model Answers</span>
              </h4>

              <div className="space-y-2.5 text-xs">
                {selectedBlueprint.scienceFairJudgeQandA.map((qa, idx) => (
                  <div key={idx} className="bg-[#0e1737] p-3 rounded-xl border border-purple-800/40 space-y-1">
                    <p className="font-extrabold text-amber-300">Q: {qa.q}</p>
                    <p className="text-purple-100 leading-relaxed pt-0.5">A: {qa.a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
