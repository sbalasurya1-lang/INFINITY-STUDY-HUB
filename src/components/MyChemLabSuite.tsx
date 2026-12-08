import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  FlaskConical,
  Atom,
  Search,
  Trophy,
  BookOpen,
  History as HistoryIcon,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Plus,
  Minus,
  Trash2,
  Flame,
  Gauge,
  Clock,
  Send,
  HelpCircle,
  Bot,
  Zap,
  X,
  ChevronRight,
  Download,
  FileText,
  Check,
  Info,
  Layers,
  ExternalLink,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SmartFeatureGuide } from './SmartFeatureGuide';
import { ALL_118_ELEMENTS, CATEGORY_COLORS } from './chemistry/data/elementsData';
import { ElementData, ElementCategory } from './chemistry/types';
import { CHEMISTRY_QUESTS } from './chemistry/data/questsData';
import { useGamification } from '../context/GamificationContext';
import { callGeminiApi } from '../lib/geminiApiHandler';
import { AdvancedChemLabBeta } from './AdvancedChemLabBeta';
import { computeChemicalReaction, hasVerifiedRule } from './chemistry/data/reactionEngine';

// ============================================================================
// STRICT 20 COMPOUNDS DATA DICTIONARY (EXACT AS SPECIFIED)
// ============================================================================
export interface StrictCompound {
  id: string;
  name: string;
  formula: string;
  state: 'Liquid' | 'Gas' | 'Solid' | 'Aqueous';
  description: string;
  colorHex?: string;
  molarMass?: number;
  category?: string;
}

export const STRICT_20_COMPOUNDS: StrictCompound[] = [
  {
    id: 'H2O',
    name: 'Water',
    formula: 'H₂O',
    state: 'Liquid',
    description: "Essential for all known forms of life. It covers 71% of the Earth's surface.",
    colorHex: '#38bdf8',
    molarMass: 18.015,
    category: 'Solvent / Oxide',
  },
  {
    id: 'CO2',
    name: 'Carbon Dioxide',
    formula: 'CO₂',
    state: 'Gas',
    description: "Present in the Earth's atmosphere. Used by plants during photosynthesis.",
    colorHex: '#94a3b8',
    molarMass: 44.01,
    category: 'Oxide / Gas',
  },
  {
    id: 'NaCl',
    name: 'Sodium Chloride',
    formula: 'NaCl',
    state: 'Solid',
    description: 'Table salt. Essential for animal life in small quantities.',
    colorHex: '#f8fafc',
    molarMass: 58.44,
    category: 'Neutral Salt',
  },
  {
    id: 'NH3',
    name: 'Ammonia',
    formula: 'NH₃',
    state: 'Gas',
    description: 'Used in the production of fertilizers, plastics, explosives, and cleaning agents.',
    colorHex: '#818cf8',
    molarMass: 17.031,
    category: 'Weak Base / Hydride',
  },
  {
    id: 'H2SO4',
    name: 'Sulfuric Acid',
    formula: 'H₂SO₄',
    state: 'Liquid',
    description: 'Used in car batteries and mineral processing. Highly corrosive.',
    colorHex: '#eab308',
    molarMass: 98.079,
    category: 'Strong Mineral Acid',
  },
  {
    id: 'CH4',
    name: 'Methane',
    formula: 'CH₄',
    state: 'Gas',
    description: 'Simplest alkane and main component of natural gas.',
    colorHex: '#22c55e',
    molarMass: 16.043,
    category: 'Hydrocarbon / Alkane',
  },
  {
    id: 'HCl',
    name: 'Hydrochloric Acid',
    formula: 'HCl',
    state: 'Aqueous',
    description: 'Strong acid used in industrial processes and lab settings.',
    colorHex: '#ef4444',
    molarMass: 36.46,
    category: 'Strong Acid',
  },
  {
    id: 'NaOH',
    name: 'Sodium Hydroxide',
    formula: 'NaOH',
    state: 'Solid',
    description: 'Strong base used in soap making and drain cleaners.',
    colorHex: '#3b82f6',
    molarMass: 39.997,
    category: 'Strong Base',
  },
  {
    id: 'C2H5OH',
    name: 'Ethanol',
    formula: 'C₂H₅OH',
    state: 'Liquid',
    description: 'Alcohol found in beverages and used as a fuel additive.',
    colorHex: '#06b6d4',
    molarMass: 46.069,
    category: 'Alcohol / Biofuel',
  },
  {
    id: 'CaCO3',
    name: 'Calcium Carbonate',
    formula: 'CaCO₃',
    state: 'Solid',
    description: 'Main component of limestone and marine shells.',
    colorHex: '#cbd5e1',
    molarMass: 100.086,
    category: 'Insoluble Carbonate Salt',
  },
  {
    id: 'HNO3',
    name: 'Nitric Acid',
    formula: 'HNO₃',
    state: 'Liquid',
    description: 'Corrosive mineral acid used in fertilizer production.',
    colorHex: '#f97316',
    molarMass: 63.013,
    category: 'Oxidizing Strong Acid',
  },
  {
    id: 'C6H12O6',
    name: 'Glucose',
    formula: 'C₆H₁₂O₆',
    state: 'Solid',
    description: 'Simple sugar and important energy source in living organisms.',
    colorHex: '#fbbf24',
    molarMass: 180.156,
    category: 'Carbohydrate / Hexose',
  },
  {
    id: 'Al2O3',
    name: 'Aluminum Oxide',
    formula: 'Al₂O₃',
    state: 'Solid',
    description: 'Occurs naturally as corundum and used in abrasives.',
    colorHex: '#e2e8f0',
    molarMass: 101.96,
    category: 'Amphoteric Oxide',
  },
  {
    id: 'Fe2O3',
    name: 'Iron Oxide',
    formula: 'Fe₂O₃',
    state: 'Solid',
    description: 'Rust. Product of iron oxidation in moisture.',
    colorHex: '#b91c1c',
    molarMass: 159.69,
    category: 'Transition Metal Oxide',
  },
  {
    id: 'O3',
    name: 'Ozone',
    formula: 'O₃',
    state: 'Gas',
    description: 'Protective layer in the stratosphere that absorbs UV radiation.',
    colorHex: '#60a5fa',
    molarMass: 47.998,
    category: 'Allotrope / Reactive Gas',
  },
  {
    id: 'CH3COOH',
    name: 'Acetic Acid',
    formula: 'CH₃COOH',
    state: 'Liquid',
    description: 'Main component of vinegar and used as a solvent.',
    colorHex: '#6784e5',
    molarMass: 60.052,
    category: 'Weak Carboxylic Acid',
  },
  {
    id: 'NaHCO3',
    name: 'Sodium Bicarbonate',
    formula: 'NaHCO₃',
    state: 'Solid',
    description: 'Baking soda. Used in cooking, cleaning, and antacids.',
    colorHex: '#f1f5f9',
    molarMass: 84.007,
    category: 'Amphoteric Salt',
  },
  {
    id: 'KNO3',
    name: 'Potassium Nitrate',
    formula: 'KNO₃',
    state: 'Solid',
    description: 'Saltpeter. Used in fertilizers and gunpowder.',
    colorHex: '#e0e7ff',
    molarMass: 101.103,
    category: 'Nitrate Oxidizer',
  },
  {
    id: 'AgNO3',
    name: 'Silver Nitrate',
    formula: 'AgNO₃',
    state: 'Solid',
    description: 'Used in photography, silver plating, and cauterization.',
    colorHex: '#f3f4f6',
    molarMass: 169.873,
    category: 'Precipitation Reagent',
  },
  {
    id: 'H2O2',
    name: 'Hydrogen Peroxide',
    formula: 'H₂O₂',
    state: 'Liquid',
    description: 'Disinfectant, bleaching agent, and oxidizer.',
    colorHex: '#bae6fd',
    molarMass: 34.015,
    category: 'Oxidizing Agent / Peroxide',
  },
];

// Reactant in Chamber Item
export interface ChamberItem {
  id: string;
  type: 'element' | 'compound';
  symbol: string;
  name: string;
  formula: string;
  quantity: number;
  data: ElementData | StrictCompound;
}

// Reaction evaluation result
export interface LabReactionResult {
  id: string;
  isVerified: boolean; // True for standard verified sandbox reactions
  title: string;
  equation: string;
  reactantsFormatted: string;
  productsFormatted: string;
  deltaH: string;
  reactionType: string;
  statusLabel: 'Verified Sandbox' | 'Unverified exploratory mix';
  cautionLevel: 'Safe' | 'Use caution' | 'Exothermic Danger';
  description: string;
  observableChanges: string[];
  drSamExplanation: string;
  quizQuestion?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface MyChemLabHistoryEntry {
  id: string;
  timestamp: string;
  reactants: string[];
  tempK: number;
  pressureAtm: number;
  reactionTime: string;
  result: LabReactionResult;
}

interface MyChemLabSuiteProps {
  onSaveToNotes?: (title: string, content: string, subject: string) => void;
  selectedGrade?: string;
  selectedSubject?: string;
  isStandaloneTab?: boolean;
  onClose?: () => void;
}

export const MyChemLabSuite: React.FC<MyChemLabSuiteProps> = ({
  onSaveToNotes,
  selectedGrade = 'Class 10',
  selectedSubject = 'Science',
  isStandaloneTab = true,
  onClose,
}) => {
  const { addLabScenarioXp, playCelebrationSound } = useGamification();

  // Top Nav Tab State: 'quests' | 'lab' | 'explorer' | 'guide' | 'advanced_beta'
  const [activeMainTab, setActiveMainTab] = useState<'quests' | 'lab' | 'explorer' | 'guide' | 'advanced_beta'>('lab');

  // Left column sub-tab: 'elements' | 'compounds'
  const [inventoryTab, setInventoryTab] = useState<'elements' | 'compounds'>('elements');
  const [inventorySearch, setInventorySearch] = useState('');

  // Middle Column: Reaction Chamber Active Reactants
  const [chamberItems, setChamberItems] = useState<ChamberItem[]>([]);
  const [reactionResult, setReactionResult] = useState<LabReactionResult | null>(null);
  const [isReactingAnim, setIsReactingAnim] = useState(false);

  // Right Column: Lab Controls
  const [tempK, setTempK] = useState<number>(300); // Default 300 K
  const [pressureAtm, setPressureAtm] = useState<number>(1); // Default 1 atm
  const [reactionTime, setReactionTime] = useState<'0s' | '1 min' | '1hr' | '1day'>('0s');

  // History state & drawer
  const [history, setHistory] = useState<MyChemLabHistoryEntry[]>([]);
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);

  // Dr. Sam AI Chat State
  const [drSamMessages, setDrSamMessages] = useState<Array<{ sender: 'user' | 'sam'; text: string; time: string }>>([
    {
      sender: 'sam',
      text: "Hello, Alchemist! I'm Dr. Sam, your AI Chemistry Mentor. Add elements or compounds to the Reaction Chamber, tune your temperature and pressure, and click 'AI Service - React' to explore!",
      time: 'Ready',
    },
  ]);
  const [drSamInput, setDrSamInput] = useState('');
  const [isSamTyping, setIsSamTyping] = useState(false);
  const drSamChatEndRef = useRef<HTMLDivElement>(null);

  // Explorer modal/view state
  const [explorerSearch, setExplorerSearch] = useState('');
  const [explorerTab, setExplorerTab] = useState<'table' | 'compounds'>('table');
  const [selectedElementModal, setSelectedElementModal] = useState<ElementData | null>(null);

  // Quests state
  const [completedQuestIds, setCompletedQuestIds] = useState<string[]>([]);
  const [selectedQuestTier, setSelectedQuestTier] = useState<string>('All');

  // Saved notes feedback toast
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // Auto scroll Dr. Sam chat
  useEffect(() => {
    if (drSamChatEndRef.current) {
      drSamChatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [drSamMessages, isSamTyping]);

  // Toast auto-hide
  useEffect(() => {
    if (savedToast) {
      const t = setTimeout(() => setSavedToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [savedToast]);

  // ============================================================================
  // INVENTORY FILTERING
  // ============================================================================
  const filteredElements = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    if (!q) return ALL_118_ELEMENTS;
    return ALL_118_ELEMENTS.filter(
      (el) =>
        el.name.toLowerCase().includes(q) ||
        el.symbol.toLowerCase().includes(q) ||
        el.atomicNumber.toString() === q
    );
  }, [inventorySearch]);

  const filteredCompounds = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    if (!q) return STRICT_20_COMPOUNDS;
    return STRICT_20_COMPOUNDS.filter(
      (cp) =>
        cp.name.toLowerCase().includes(q) ||
        cp.formula.toLowerCase().includes(q) ||
        cp.id.toLowerCase().includes(q) ||
        cp.state.toLowerCase().includes(q)
    );
  }, [inventorySearch]);

  // ============================================================================
  // CHAMBER ADD / REMOVE / QUANTITY ACTIONS
  // ============================================================================
  const handleAddElement = (el: ElementData) => {
    const existingIndex = chamberItems.findIndex(
      (item) => item.type === 'element' && item.symbol === el.symbol
    );
    if (existingIndex >= 0) {
      setChamberItems((prev) =>
        prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      const newItem: ChamberItem = {
        id: `el_${el.symbol}_${Date.now()}`,
        type: 'element',
        symbol: el.symbol,
        name: el.name,
        formula: el.symbol,
        quantity: 1,
        data: el,
      };
      setChamberItems((prev) => [...prev, newItem]);
    }
    setReactionResult(null);
  };

  const handleAddCompound = (cp: StrictCompound) => {
    const existingIndex = chamberItems.findIndex(
      (item) => item.type === 'compound' && item.symbol === cp.id
    );
    if (existingIndex >= 0) {
      setChamberItems((prev) =>
        prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      const newItem: ChamberItem = {
        id: `cp_${cp.id}_${Date.now()}`,
        type: 'compound',
        symbol: cp.id,
        name: cp.name,
        formula: cp.formula,
        quantity: 1,
        data: cp,
      };
      setChamberItems((prev) => [...prev, newItem]);
    }
    setReactionResult(null);
  };

  const handleRemoveChamberItem = (id: string) => {
    setChamberItems((prev) => prev.filter((item) => item.id !== id));
    setReactionResult(null);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setChamberItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = Math.max(1, item.quantity + delta);
            return { ...item, quantity: nextQty };
          }
          return item;
        })
    );
    setReactionResult(null);
  };

  const handleClearChamber = () => {
    setChamberItems([]);
    setReactionResult(null);
  };

  // ============================================================================
  // REACTION ENGINE (PHASE 6: STANDARD VS UNVERIFIED EVALUATION)
  // ============================================================================
  // Formula -> verified-engine id (the engine keys compounds by id, elements by symbol)
  const ENGINE_KEY: Record<string, string> = {
    'H2O': 'H2O', 'NaCl': 'NaCl', 'HCl': 'HCl', 'NaOH': 'NaOH', 'CO2': 'CO2', 'CH4': 'CH4', 'CaCO3': 'CaCO3', 'CaO': 'CaO',
    'Ca(OH)2': 'Ca_OH_2', 'CuSO4': 'CuSO4', 'AgNO3': 'AgNO3', 'Fe2O3': 'Fe2O3', 'KClO3': 'KClO3', 'MnO2': 'MnO2',
    'H2O2': 'H2O2', 'KI': 'KI', 'Pb(NO3)2': 'Pb_NO3_2', 'NaHCO3': 'NaHCO3', 'CH3COOH': 'CH3COOH', 'C6H12O6': 'C6H12O6',
  };
  const SUB: Record<string, string> = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  const toEngineItems = (items: ChamberItem[]): any[] | null => {
    const out: any[] = [];
    for (const i of items) {
      if (i.type === 'element') { out.push({ type: 'element', data: { symbol: i.symbol }, quantity: i.quantity }); continue; }
      const f = (i.formula || i.symbol || '').replace(/[₀-₉]/g, (c) => SUB[c]);
      const id = ENGINE_KEY[f] || (i.data as any)?.id;
      if (!id) return null;
      out.push({ type: 'compound', data: { id }, quantity: i.quantity });
    }
    return out;
  };

  // Order: the lab's own detailed rules first, then the larger verified engine, then "unverified" (AI predicts it).
  const evaluateReaction = (items: ChamberItem[], temperature: number, pressure: number): LabReactionResult => {
    const local = evaluateLocalRules(items, temperature, pressure);
    if (local.isVerified || items.length === 0) return local;
    try {
      const eng = toEngineItems(items);
      if (eng && hasVerifiedRule(eng as any)) {
        const r = computeChemicalReaction(eng as any, temperature, pressure, false);
        const noRx = r.status === 'no_reaction';
        return {
          id: 'eng_' + r.id,
          isVerified: true,
          title: r.statusLabel || r.reactionType,
          equation: r.equation,
          reactantsFormatted: r.reactantsFormatted,
          productsFormatted: r.productsFormatted,
          deltaH: r.deltaH,
          reactionType: r.reactionType,
          statusLabel: 'Verified Sandbox',
          cautionLevel: r.isHazard || r.thermoProfile === 'exothermic' && /explos|violent|thermite/i.test(r.energyNote + r.equation) ? 'Exothermic Danger' : r.isHazard ? 'Use caution' : 'Safe',
          description: [r.energyNote, r.hazardWarning].filter(Boolean).join(' '),
          observableChanges: r.observableChanges,
          drSamExplanation: r.drSamExplanation,
          quizQuestion: r.quizQuestion,
        } as LabReactionResult;
      }
    } catch (e) {
      console.warn('[MyChemLab] engine lookup failed, using local result', e);
    }
    return local;
  };

  const evaluateLocalRules = (
    items: ChamberItem[],
    temperature: number,
    pressure: number
  ): LabReactionResult => {
    if (items.length === 0) {
      return {
        id: 'rx_empty',
        isVerified: false,
        title: 'Empty Reaction Chamber',
        equation: 'No reagents present',
        reactantsFormatted: 'None',
        productsFormatted: 'None',
        deltaH: '0 kJ/mol',
        reactionType: 'Null',
        statusLabel: 'Unverified exploratory mix',
        cautionLevel: 'Safe',
        description: 'Please add elements or compounds from the inventory.',
        observableChanges: ['No observable change.'],
        drSamExplanation: 'Add at least one reagent into the flask to initiate a reaction calculation.',
      };
    }

    // Extract sorted keys for pattern matching
    const keys = items.map((i) => i.symbol).sort();
    const joined = keys.join('+');

    // 1. Sodium + Chlorine -> NaCl (Synthesis)
    if ((keys.includes('Na') && keys.includes('Cl')) || joined === 'Cl+Na') {
      return {
        id: 'rx_nacl_synth',
        isVerified: true,
        title: 'Synthesis of Table Salt (Sodium Chloride)',
        equation: '2Na(s) + Cl₂(g) ➔ 2NaCl(s)',
        reactantsFormatted: '2 Na + Cl₂',
        productsFormatted: '2 NaCl',
        deltaH: '-822.2 kJ/mol (Exothermic)',
        reactionType: 'Redox / Direct Combination',
        statusLabel: 'Verified Sandbox',
        cautionLevel: 'Exothermic Danger',
        description:
          'Violent, vigorous exothermic synthesis! Sodium metal burns vigorously with a brilliant yellow-orange flame in poisonous greenish-yellow chlorine gas, depositing crystalline white table salt (NaCl).',
        observableChanges: [
          'Vigorous bright yellow-orange flame burst',
          'Dense white fumes of sodium chloride aerosol',
          'Disappearance of chlorine gas yellowish tint',
          'Deposition of white cubic NaCl crystals on glassware',
        ],
        drSamExplanation:
          'Sodium transfers its single valence 3s¹ electron to chlorine (3s² 3p⁵), forming Na⁺ and Cl⁻ ions that collapse into a face-centered cubic ionic crystal lattice with extreme lattice energy (-787 kJ/mol).',
        quizQuestion: {
          question: 'What type of chemical bond forms between Sodium and Chlorine in NaCl?',
          options: ['Covalent bond', 'Ionic (electrovalent) bond', 'Metallic bond', 'Hydrogen bond'],
          correctIndex: 1,
          explanation: 'Sodium transfers an electron to chlorine, forming an electrovalent/ionic bond.',
        },
      };
    }

    // 2. Hydrogen + Oxygen -> Water (Synthesis Combustion)
    if ((keys.includes('H') && keys.includes('O')) || joined === 'H+O') {
      return {
        id: 'rx_water_synth',
        isVerified: true,
        title: 'Combustion Synthesis of Water',
        equation: '2H₂(g) + O₂(g) ➔ 2H₂O(l)',
        reactantsFormatted: '2 H₂ + O₂',
        productsFormatted: '2 H₂O',
        deltaH: '-571.6 kJ/mol (Highly Exothermic)',
        reactionType: 'Combustion Synthesis',
        statusLabel: 'Verified Sandbox',
        cautionLevel: 'Exothermic Danger',
        description:
          'Explosive pop and rapid combustion! Hydrogen gas reacts with oxygen to synthesize pure liquid water vapor, condensing rapidly as droplets on the cooler glassware walls.',
        observableChanges: [
          'Sharp audible detonation / pop flame burst',
          'Rapid thermal pressure wave',
          'Fine mist and liquid condensation forming on glassware',
        ],
        drSamExplanation:
          'The high bond dissociation energy of O=O (498 kJ/mol) and H-H (436 kJ/mol) is overcome, releasing massive energy as four extremely stable polar covalent O-H bonds (463 kJ/mol each) form in water.',
        quizQuestion: {
          question: 'What is the characteristic sound test for Hydrogen gas ignition?',
          options: ['Hissing sound', 'Sharp "pop" sound', 'Milky bubbling', 'Cracking sound'],
          correctIndex: 1,
          explanation: 'Hydrogen combusts with oxygen producing a distinct sharp "pop" sound.',
        },
      };
    }

    // 3. Hydrochloric Acid + Sodium Hydroxide -> NaCl + H2O (Neutralization)
    if ((keys.includes('HCl') && keys.includes('NaOH')) || (keys.includes('NaOH') && keys.includes('HCl'))) {
      return {
        id: 'rx_neutralization_hcl_naoh',
        isVerified: true,
        title: 'Strong Acid-Strong Base Neutralization',
        equation: 'HCl(aq) + NaOH(aq) ➔ NaCl(aq) + H₂O(l)',
        reactantsFormatted: 'HCl + NaOH',
        productsFormatted: 'NaCl + H₂O',
        deltaH: '-57.3 kJ/mol (Exothermic)',
        reactionType: 'Neutralization / Double Displacement',
        statusLabel: 'Verified Sandbox',
        cautionLevel: 'Use caution',
        description:
          'Classic acid-base neutralization! Hydrogen ions (H⁺) and hydroxide ions (OH⁻) rapidly combine to form neutral water and dissolved sodium chloride. The beaker warms up noticeably.',
        observableChanges: [
          'Immediate temperature rise (exothermic heat of neutralization ~57.3 kJ)',
          'Solution pH shifts smoothly from extreme acid (pH 1) to neutral (pH 7)',
          'Clear transparent liquid remains',
        ],
        drSamExplanation:
          'The net ionic equation is simply H⁺(aq) + OH⁻(aq) ➔ H₂O(l). The enthalpy of neutralization for any strong monoprotic acid and strong base is universally -57.3 kJ/mol due to identical net chemistry.',
        quizQuestion: {
          question: 'What is the pH of the resulting solution at exact stoichiometric equivalence?',
          options: ['pH 1.0', 'pH 7.0', 'pH 14.0', 'pH 4.5'],
          correctIndex: 1,
          explanation: 'Neutralization of strong acid with strong base forms neutral salt solution at pH 7.0.',
        },
      };
    }

    // 4. Methane + Oxygen -> CO2 + H2O (Hydrocarbon Combustion)
    if (keys.includes('CH4') && (keys.includes('O') || keys.includes('O3'))) {
      return {
        id: 'rx_methane_combustion',
        isVerified: true,
        title: 'Complete Combustion of Methane Natural Gas',
        equation: 'CH₄(g) + 2O₂(g) ➔ CO₂(g) + 2H₂O(g)',
        reactantsFormatted: 'CH₄ + 2 O₂',
        productsFormatted: 'CO₂ + 2 H₂O',
        deltaH: '-890.8 kJ/mol (High Enthalpy Release)',
        reactionType: 'Exothermic Combustion',
        statusLabel: 'Verified Sandbox',
        cautionLevel: 'Use caution',
        description:
          'Clean blue flame combustion! Methane fuel undergoes complete oxidation in excess oxygen, producing carbon dioxide gas and steam.',
        observableChanges: [
          'Luminous steady blue flame',
          'Intense thermal infrared emission',
          'Vigorous gas discharge of CO₂ and steam',
        ],
        drSamExplanation:
          'Complete combustion cleanly breaks all four C-H covalent bonds in methane, replacing them with two very strong C=O double bonds in CO₂ and two O-H bonds in H₂O.',
      };
    }

    // 5. Calcium Carbonate + Heat -> CaO + CO2 (Thermal Decomposition)
    if (keys.includes('CaCO3') && temperature >= 800) {
      return {
        id: 'rx_caco3_thermal_decomp',
        isVerified: true,
        title: 'Thermal Calcination of Limestone',
        equation: 'CaCO₃(s) + Heat (800K+) ➔ CaO(s) + CO₂(g)↑',
        reactantsFormatted: 'CaCO₃(s)',
        productsFormatted: 'CaO(s) + CO₂(g)',
        deltaH: '+178 kJ/mol (Endothermic)',
        reactionType: 'Thermal Decomposition',
        statusLabel: 'Verified Sandbox',
        cautionLevel: 'Use caution',
        description:
          'High-temperature calcination! White calcium carbonate decomposes into powdery quicklime (calcium oxide) and effervescing carbon dioxide gas.',
        observableChanges: [
          'Effervescence / steady evolution of carbon dioxide gas',
          'Limestone lump turns into crumbly white quicklime (CaO)',
          'Requires sustained furnace heating above 800 K',
        ],
        drSamExplanation:
          'At high temperatures (T > ΔH/ΔS ≈ 1100 K), the T·ΔS entropy term overcomes the endothermic enthalpy barrier, making Gibbs free energy ΔG negative and driving forward decomposition.',
      };
    }

    // 6. Silver Nitrate + Sodium Chloride -> AgCl + NaNO3 (Precipitation)
    if (
      (keys.includes('AgNO3') && keys.includes('NaCl')) ||
      (keys.includes('Ag') && keys.includes('Cl') && keys.includes('HNO3'))
    ) {
      return {
        id: 'rx_agcl_precip',
        isVerified: true,
        title: 'Curdy White Precipitation of Silver Chloride',
        equation: 'AgNO₃(aq) + NaCl(aq) ➔ AgCl(s)↓ + NaNO₃(aq)',
        reactantsFormatted: 'AgNO₃ + NaCl',
        productsFormatted: 'AgCl(s) + NaNO₃',
        deltaH: '-65.7 kJ/mol',
        reactionType: 'Precipitation / Double Displacement',
        statusLabel: 'Verified Sandbox',
        cautionLevel: 'Safe',
        description:
          'Instant white precipitate! Mixing transparent silver nitrate with clear table salt instantly yields a heavy, curdy white precipitate of insoluble silver chloride (AgCl).',
        observableChanges: [
          'Instant formation of thick, milk-white curdy precipitate',
          'Suspension settles quickly to the bottom of the beaker',
          'Precipitate turns purplish-grey under bright UV/light exposure (photolysis)',
        ],
        drSamExplanation:
          'Due to the extremely low solubility product (Ksp = 1.8 × 10⁻¹⁰), Ag⁺ and Cl⁻ ions immediately precipitate out of aqueous solution, leaving spectator ions Na⁺ and NO₃⁻ dissolved.',
      };
    }

    // 7. Hydrogen Peroxide Decomposition (2H2O2 -> 2H2O + O2)
    if (keys.includes('H2O2')) {
      return {
        id: 'rx_h2o2_decomp',
        isVerified: true,
        title: 'Disproportionation Decomposition of Hydrogen Peroxide',
        equation: '2H₂O₂(l) ➔ 2H₂O(l) + O₂(g)↑',
        reactantsFormatted: '2 H₂O₂',
        productsFormatted: '2 H₂O + O₂',
        deltaH: '-196 kJ/mol (Exothermic)',
        reactionType: 'Redox Disproportionation',
        statusLabel: 'Verified Sandbox',
        cautionLevel: 'Use caution',
        description:
          'Spontaneous effervescent breakdown! Unstable peroxide oxygen (-1 oxidation state) self-oxidizes and self-reduces into neutral oxygen gas and liquid water.',
        observableChanges: [
          'Vigorous bubbling and foaming with evolution of oxygen gas',
          'Mild heating of the solution',
          'A glowing wooden splint held over the mouth will reignite into flame',
        ],
        drSamExplanation:
          'This is a classic disproportionation reaction: oxygen in H₂O₂ is at oxidation state -1. In H₂O it reduces to -2, while in O₂ it oxidizes to 0.',
      };
    }

    // 8. Iron + Oxygen -> Rust (Fe2O3)
    if ((keys.includes('Fe') && keys.includes('O')) || keys.includes('Fe2O3')) {
      return {
        id: 'rx_iron_oxidation',
        isVerified: true,
        title: 'Oxidation of Iron Metal (Corrosion / Synthesis)',
        equation: '4Fe(s) + 3O₂(g) ➔ 2Fe₂O₃(s)',
        reactantsFormatted: '4 Fe + 3 O₂',
        productsFormatted: '2 Fe₂O₃',
        deltaH: '-1648.4 kJ/mol',
        reactionType: 'Redox Synthesis / Oxidation',
        statusLabel: 'Verified Sandbox',
        cautionLevel: 'Safe',
        description:
          'Slow oxidation of lustrous grey iron into reddish-brown iron(III) oxide (rust powder). Rapidly accelerated at elevated temperatures.',
        observableChanges: [
          'Lustrous silver-grey iron develops a reddish-brown crust',
          'Gradual loss of metallic electrical conductivity on surface',
        ],
        drSamExplanation:
          'Iron acts as a reducing agent (Fe ➔ Fe³⁺ + 3e⁻), while molecular oxygen acts as the oxidizing agent (O₂ + 4e⁻ ➔ 2O²⁻), forming an ionic metal oxide network.',
      };
    }

    // 9. Sulfuric Acid + Sodium Hydroxide
    if (keys.includes('H2SO4') && keys.includes('NaOH')) {
      return {
        id: 'rx_h2so4_naoh',
        isVerified: true,
        title: 'Diprotic Neutralization of Sulfuric Acid',
        equation: 'H₂SO₄(aq) + 2NaOH(aq) ➔ Na₂SO₄(aq) + 2H₂O(l)',
        reactantsFormatted: 'H₂SO₄ + 2 NaOH',
        productsFormatted: 'Na₂SO₄ + 2 H₂O',
        deltaH: '-114.6 kJ/mol (Exothermic)',
        reactionType: 'Polyprotic Neutralization',
        statusLabel: 'Verified Sandbox',
        cautionLevel: 'Use caution',
        description:
          'Exothermic neutralization of a strong diprotic acid with caustic soda, releasing sodium sulfate salt and steam/heat.',
        observableChanges: [
          'Substantial thermal temperature surge',
          'Vigorous mixing convection currents in liquid',
        ],
        drSamExplanation:
          'Because sulfuric acid is diprotic (supplying two protons H⁺ per mole), two moles of base are neutralized per mole of acid, producing double the standard neutralization heat.',
      };
    }

    // 10. Sodium Bicarbonate + Acetic Acid (Baking Soda & Vinegar)
    if (keys.includes('NaHCO3') && (keys.includes('CH3COOH') || keys.includes('HCl'))) {
      return {
        id: 'rx_baking_soda_vinegar',
        isVerified: true,
        title: 'Carbonate Effervescence Acid-Base Reaction',
        equation: 'NaHCO₃(s) + CH₃COOH(aq) ➔ CH₃COONa(aq) + H₂O(l) + CO₂(g)↑',
        reactantsFormatted: 'NaHCO₃ + CH₃COOH',
        productsFormatted: 'CH₃COONa + H₂O + CO₂',
        deltaH: '+28 kJ/mol (Endothermic Fizzing)',
        reactionType: 'Gas Evolution / Carbonate Dissolution',
        statusLabel: 'Verified Sandbox',
        cautionLevel: 'Safe',
        description:
          'Dramatic fizzing and foaming! Baking soda reacts vigorously with vinegar, releasing thousands of tiny carbon dioxide bubbles while cooling the flask slightly.',
        observableChanges: [
          'Rapid effervescence and white froth/foam expansion',
          'Flask feels cold to touch (endothermic reaction)',
          'Carbon dioxide extinguishes lit candle flame immediately',
        ],
        drSamExplanation:
          'Protonation of the bicarbonate anion HCO₃⁻ generates unstable carbonic acid H₂CO₃, which immediately decomposes into water and carbon dioxide gas (H₂CO₃ ➔ H₂O + CO₂↑).',
      };
    }

    // 11. Nitrogen + Hydrogen -> Ammonia (Haber-Bosch Process)
    if ((keys.includes('N') && keys.includes('H')) || keys.includes('NH3')) {
      const isHighPressure = pressure >= 100;
      const isOptimizedTemp = temperature >= 650 && temperature <= 800;
      return {
        id: 'rx_haber_bosch',
        isVerified: true,
        title: 'Haber-Bosch Synthesis of Ammonia',
        equation: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)',
        reactantsFormatted: 'N₂ + 3 H₂',
        productsFormatted: '2 NH₃',
        deltaH: '-92.4 kJ/mol (Exothermic Equilibrium)',
        reactionType: 'Industrial Catalytic Synthesis',
        statusLabel: 'Verified Sandbox',
        cautionLevel: 'Use caution',
        description:
          isHighPressure && isOptimizedTemp
            ? 'Optimal Haber-Bosch conditions achieved (~700 K, 200 atm)! Le Chatelier principle shifts the equilibrium toward high ammonia yield (15-20%).'
            : 'Reversible gas phase equilibrium. At lower pressure or standard room temp, kinetic rate is sluggish due to the inert N≡N triple bond (945 kJ/mol).',
        observableChanges: [
          'Compression of gas volume (4 moles gas contract to 2 moles gas)',
          'Pungent, choking ammonia odor detectable',
          'Moist red litmus paper turns blue when exposed to vapors',
        ],
        drSamExplanation:
          'Because the forward reaction is exothermic (ΔH < 0) and results in fewer gas molecules (Δn = -2), high pressure favors product formation according to Le Chatelier principle.',
      };
    }

    // ========================================================================
    // UNVERIFIED EXPLORATORY MIX STATE (PHASE 6 MANDATE)
    // ========================================================================
    const itemNames = items.map((i) => `${i.quantity > 1 ? i.quantity : ''}${i.name}`).join(' + ');
    const itemFormulas = items.map((i) => `${i.quantity > 1 ? i.quantity : ''}${i.formula}`).join(' + ');

    return {
      id: `rx_exploratory_${keys.join('_')}`,
      isVerified: false,
      title: `Exploratory Chemical Mixture (${itemFormulas})`,
      equation: `${itemFormulas} ➔ [Exploratory AI Simulation @ ${temperature} K, ${pressure} atm]`,
      reactantsFormatted: itemFormulas,
      productsFormatted: 'Novel AI-Predicted Complex',
      deltaH: 'ΔH ~ Variable Thermodynamic Profile',
      reactionType: 'Exploratory Complex / Mixture',
      statusLabel: 'Unverified exploratory mix',
      cautionLevel: 'Use caution',
      description:
        'The app can ask AI to explore this mixture, but the local verifier does not have a confirmed reaction rule for it yet. Dr. Sam AI can evaluate molecular orbitals and potential transition states.',
      observableChanges: [
        `Reagents (${itemNames}) in physical contact inside chamber`,
        `Temperature set to ${temperature} K (${Math.round(temperature - 273.15)}°C) at ${pressure} atm`,
        'No classical NCERT verified reaction rule matched for this combination',
      ],
      drSamExplanation: `You have combined ${itemNames}. While this exact mixture does not match a verified textbook rule in our local engine, quantum chemical principles dictate that bond rearrangements depend heavily on available activation energy (Ea = ${temperature} K) and collision frequency at ${pressure} atm. Ask me in the chat below to explore deeper!`,
    };
  };

  // ============================================================================
  // HANDLE REACT ACTION (PHASE 6)
  // ============================================================================
  const handleReact = () => {
    if (chamberItems.length === 0) return;

    setIsReactingAnim(true);

    setTimeout(() => {
      const result = evaluateReaction(chamberItems, tempK, pressureAtm);
      setReactionResult(result);
      setIsReactingAnim(false);

      // Add to reaction history
      const newHistoryEntry: MyChemLabHistoryEntry = {
        id: `hist_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        reactants: chamberItems.map((i) => `${i.quantity}× ${i.formula}`),
        tempK,
        pressureAtm,
        reactionTime,
        result,
      };
      setHistory((prev) => [newHistoryEntry, ...prev]);

      // XP only for reactions the engine could actually verify - random mixing no longer pays.
      if (result.isVerified) {
        addLabScenarioXp('mychemlab_' + result.id, result.title);
      }
      if (result.isVerified) {
        playCelebrationSound();
        try {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#6784e5', '#38bdf8', '#22c55e', '#fbbf24'],
          });
        } catch {
          // ignore in sandboxed environments
        }
      }

      // Check quests completion
      const chamberKeys = chamberItems.map((i) => i.symbol).sort();
      CHEMISTRY_QUESTS.forEach((quest) => {
        if (!completedQuestIds.includes(quest.id)) {
          const questKeys = [...quest.requiredReactantSymbols].sort();
          const match =
            chamberKeys.length === questKeys.length &&
            chamberKeys.every((v, i) => v === questKeys[i]);
          if (match) {
            setCompletedQuestIds((prev) => [...prev, quest.id]);
            addLabScenarioXp('quest_' + quest.id, quest.title);
          }
        }
      });

      // Update Dr. Sam with automated insight
      const autoPrompt = result.isVerified
        ? `I have simulated ${result.equation}. Notice the enthalpy change of ${result.deltaH}. Feel free to ask me anything about the molecular mechanism, orbital hybridization, or real-world industrial uses!`
        : `I've analyzed your exploratory mix of ${result.reactantsFormatted}. The local engine marked this as an 'Unverified exploratory mix'. Ask me any question to model the reaction pathway!`;

      setDrSamMessages((prev) => [
        ...prev,
        {
          sender: 'sam',
          text: autoPrompt,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      // Unknown mixture: don't leave the student with a dead end - ask Dr. Sam to predict it right away.
      if (!result.isVerified) {
        const names = chamberItems.map((i) => `${i.quantity}x ${i.name} (${i.formula})`).join(' + ');
        setTimeout(() => {
          handleSendDrSam(
            `Predict what happens when I mix ${names} at ${tempK} K and ${pressureAtm} atm. Give the likely balanced equation, what I would observe, and any safety risk. If nothing reacts, say so.`
          );
        }, 250);
      }
    }, 600);
  };

  // ============================================================================
  // DR. SAM CHAT HANDLER (REAL AI BACKEND INTEGRATION)
  // ============================================================================
  const handleSendDrSam = async (customText?: string) => {
    const textToSend = (customText || drSamInput).trim();
    if (!textToSend || isSamTyping) return;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setDrSamMessages((prev) => [...prev, { sender: 'user', text: textToSend, time }]);
    if (!customText) setDrSamInput('');
    setIsSamTyping(true);

    try {
      // Build dynamic context from active laboratory state
      const currentReactantsContext = chamberItems.length > 0
        ? `Active Reagents in Reaction Chamber: ${chamberItems.map((c) => `${c.quantity}x ${c.name} (${c.formula})`).join(', ')}.`
        : 'Chamber is currently empty.';
      const conditionsContext = `Current Experimental Conditions: Temperature = ${tempK} K (${tempK - 273}°C), Pressure = ${pressureAtm} atm.`;
      const reactionContext = reactionResult
        ? `Latest Reaction Result: ${reactionResult.title} | Balanced Equation: ${reactionResult.equation} | Reaction Type: ${reactionResult.reactionType} | Heat: ${reactionResult.deltaH}.`
        : '';

      const response = await callGeminiApi('/api/chem-assistant', {
        message: textToSend,
        reactants: currentReactantsContext,
        conditions: conditionsContext,
        reactionContext: reactionContext || undefined,
        studentClass: selectedGrade || 'Class 10',
      });

      if (!response.success && !response.reply && !response.text) {
        throw new Error(response.error || 'Chemistry AI service could not process request.');
      }

      const reply =
        response.reply ||
        (response.data && typeof response.data === 'object' && 'reply' in response.data ? (response.data as any).reply : '') ||
        response.text;

      if (!reply) {
        throw new Error('Chemistry AI returned no text.');
      }

      setDrSamMessages((prev) => [
        ...prev,
        {
          sender: 'sam',
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (error: any) {
      console.error('Dr. Sam Chemistry AI Error:', error);
      setDrSamMessages((prev) => [
        ...prev,
        {
          sender: 'sam',
          text: `⚠️ Chemistry AI is temporarily offline (${error?.message || 'Connection error'}). Please check your network or try asking your question again with the Retry option.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsSamTyping(false);
    }
  };

  // Helper to load a quest into the lab
  const handleLoadQuest = (requiredSymbols: string[]) => {
    const loaded: ChamberItem[] = [];

    requiredSymbols.forEach((sym) => {
      const foundCp = STRICT_20_COMPOUNDS.find((c) => c.id === sym);
      if (foundCp) {
        loaded.push({
          id: `cp_${foundCp.id}_${Date.now()}_${Math.random()}`,
          type: 'compound',
          symbol: foundCp.id,
          name: foundCp.name,
          formula: foundCp.formula,
          quantity: 1,
          data: foundCp,
        });
        return;
      }
      const foundEl = ALL_118_ELEMENTS.find((e) => e.symbol === sym);
      if (foundEl) {
        loaded.push({
          id: `el_${foundEl.symbol}_${Date.now()}_${Math.random()}`,
          type: 'element',
          symbol: foundEl.symbol,
          name: foundEl.name,
          formula: foundEl.symbol,
          quantity: 1,
          data: foundEl,
        });
      }
    });

    setChamberItems(loaded);
    setReactionResult(null);
    setActiveMainTab('lab');
  };

  // Save current reaction to notes
  const handleSaveCurrentReactionToNotes = () => {
    if (!reactionResult || !onSaveToNotes) return;
    const title = `MyChemLab: ${reactionResult.title}`;
    const content = `### ${reactionResult.title}
**Balanced Chemical Equation:** \`${reactionResult.equation}\`
**Thermodynamic Profile:** ${reactionResult.deltaH} | Status: ${reactionResult.statusLabel}
**Conditions:** Temperature = ${tempK} K (${Math.round(tempK - 273.15)}°C) | Pressure = ${pressureAtm} atm | Reaction Time = ${reactionTime}

#### Physical & Observable Changes:
${reactionResult.observableChanges.map((c) => `- ${c}`).join('\n')}

#### Dr. Sam AI Chemistry Mentor Notes:
${reactionResult.drSamExplanation}
`;
    onSaveToNotes(title, content, 'Science');
    setSavedToast('Reaction analysis saved to your Study Notes!');
  };

  // ============================================================================
  // RENDER MAIN COMPONENT
  // ============================================================================
  return (
    <div className="w-full min-h-[calc(100vh-140px)] flex flex-col bg-[#040712]/95 text-slate-100 rounded-3xl border border-purple-900/40 shadow-2xl overflow-hidden backdrop-blur-xl">
      {/* Toast Notification */}
      {savedToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-950 border border-emerald-500 text-emerald-200 px-4 py-2.5 rounded-xl shadow-2xl flex items-center space-x-2 text-xs font-bold animate-bounce">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{savedToast}</span>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 1. TOP HEADER & NAVIGATION                                           */}
      {/* ==================================================================== */}
      <header className="px-5 py-3.5 bg-[#080d1c]/90 border-b border-purple-900/40 flex flex-wrap items-center justify-between gap-3 shrink-0">
        {/* Main Title: "MyChemLab" */}
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-gradient-to-tr from-purple-600 via-pink-600 to-cyan-500 rounded-2xl text-white shadow-lg shadow-purple-900/40 ring-1 ring-white/20">
            <FlaskConical size={20} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg sm:text-xl font-black tracking-tight bg-gradient-to-r from-white via-purple-100 to-pink-300 bg-clip-text text-transparent">
                MyChemLab
              </h1>
              <span className="text-[10px] bg-gradient-to-r from-pink-500 to-purple-600 text-white font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                AI WORKSPACE
              </span>
            </div>
            <p className="text-xs text-purple-300/80 font-medium hidden md:block">
              Mix reactants, run AI-assisted simulations, and verify reaction safety before exploring results.
            </p>
          </div>
        </div>

        {/* Top Navigation Tabs (Horizontally aligned) */}
        <div className="flex items-center space-x-1.5 bg-[#0e152b] p-1 rounded-2xl border border-purple-800/40 shadow-inner">
          <button
            onClick={() => setActiveMainTab('quests')}
            className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeMainTab === 'quests'
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md shadow-amber-900/50'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
            }`}
          >
            <Trophy size={14} className={activeMainTab === 'quests' ? 'text-white' : 'text-amber-400'} />
            <span>Chemistry Quests</span>
            {completedQuestIds.length > 0 && (
              <span className="bg-amber-400 text-slate-950 text-[9px] font-black px-1.5 py-0.2 rounded-full">
                {completedQuestIds.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveMainTab('lab')}
            className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeMainTab === 'lab'
                ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 text-white shadow-md shadow-purple-900/50 font-black ring-1 ring-pink-400/40'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
            }`}
          >
            <FlaskConical size={14} className={activeMainTab === 'lab' ? 'text-white' : 'text-pink-400'} />
            <span>Lab</span>
            <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-ping" />
          </button>

          <button
            onClick={() => setActiveMainTab('explorer')}
            className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeMainTab === 'explorer'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-900/50'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
            }`}
          >
            <Atom size={14} className={activeMainTab === 'explorer' ? 'text-white' : 'text-cyan-400'} />
            <span>Compound Explorer</span>
          </button>

          <button
            onClick={() => setActiveMainTab('guide')}
            className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeMainTab === 'guide'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-900/50'
                : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
            }`}
          >
            <BookOpen size={14} className={activeMainTab === 'guide' ? 'text-white' : 'text-emerald-400'} />
            <span>User Guide</span>
          </button>

          <button
            onClick={() => setActiveMainTab('advanced_beta')}
            className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeMainTab === 'advanced_beta'
                ? 'bg-gradient-to-r from-cyan-500 via-indigo-600 to-pink-600 text-white shadow-lg shadow-cyan-900/50 font-black ring-1 ring-cyan-300/50 animate-pulse'
                : 'bg-cyan-950/40 text-cyan-300 hover:text-white hover:bg-cyan-900/50 border border-cyan-500/30'
            }`}
          >
            <Sparkles size={14} className="text-cyan-400 animate-spin" />
            <span>Advanced Lab Beta</span>
            <span className="bg-cyan-400 text-slate-950 text-[9px] font-black px-1.5 py-0.2 rounded-full">
              NEW
            </span>
          </button>
        </div>

        {/* Top Right: Clean [History] Button & Smart Feature Guide */}
        <div className="flex items-center space-x-2">
          <SmartFeatureGuide
            title="Master Guide: MyChemLab AI Virtual Laboratory 🧪"
            description="Your safe digital chemistry workstation! Mix from 118 periodic elements and 20+ core curriculum compounds to explore chemical reactions, stoichiometry, and molecular structures."
            steps={[
              {
                stepNumber: 1,
                title: "Step 1 (Add Reactants)",
                text: "Browse the Left Inventory. Click elements (e.g., Na, Cl) or compounds (e.g., HCl, NaOH) to load them into the 250ml digital flask."
              },
              {
                stepNumber: 2,
                title: "Step 2 (Set Thermodynamics)",
                text: "Use the Right Panel sliders to set Temperature (0 K to 1000 K) and Pressure (0.1 atm to 500 atm)."
              },
              {
                stepNumber: 3,
                title: "Step 3 (Trigger Reaction)",
                text: "Click 'AI Service - React' to execute synthesis. Watch the flask animate with bubbles, precipitates, or color shifts."
              },
              {
                stepNumber: 4,
                title: "Step 4 (Review Reaction Intelligence)",
                text: "Examine the balanced chemical equation, ΔH enthalpy profile, and ask Dr. Sam AI Tutor any follow-up questions."
              }
            ]}
            proTips={[
              "Check the 'Chemistry Quests' tab to solve guided curriculum challenges step-by-step.",
              "Use the 'Clear Flask 🧹' button whenever you want to reset your bench for a new experiment.",
              "Use the Compound Explorer tab to review hazard symbols and molecular mass before mixing."
            ]}
            xpDetails="🏆 Earn +5 XP for every verified chemical synthesis or quest completed!"
            icon={FlaskConical}
            buttonLabel="Lab Guide"
            compact
          />

          <button
            onClick={() => setIsHistoryDrawerOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-purple-950/90 hover:bg-purple-900 text-purple-200 hover:text-white border border-purple-700/60 text-xs font-bold transition flex items-center space-x-1.5 shadow-sm active:scale-95 cursor-pointer shrink-0"
            title="View Past Reaction History & Lab Journal"
          >
            <HistoryIcon size={14} className="text-pink-400" />
            <span>History</span>
            {history.length > 0 && (
              <span className="bg-pink-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full">
                {history.length}
              </span>
            )}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-purple-950/80 hover:bg-rose-950 text-purple-300 hover:text-rose-200 border border-purple-700/50 hover:border-rose-500/50 transition cursor-pointer"
              title="Close MyChemLab Suite"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </header>

      {/* Subtitle Bar under Header for Mobile / Tablet */}
      <div className="px-5 py-2 bg-[#050915] border-b border-purple-900/30 text-xs text-purple-300/90 font-medium block md:hidden">
        Mix reactants, run AI-assisted simulations, and verify reaction safety before exploring results.
      </div>

      {/* ==================================================================== */}
      {/* MAIN VIEW SWITCHER                                                  */}
      {/* ==================================================================== */}
      <div className="flex-1 flex flex-col p-4 sm:p-5 overflow-hidden">
        {/* ================================================================== */}
        {/* 2. 3-COLUMN WORKSPACE LAYOUT ("Lab" TAB)                           */}
        {/* ================================================================== */}
        {activeMainTab === 'lab' && (
          <div className="flex-1 flex flex-col lg:flex-row gap-4 sm:gap-5 h-full items-start overflow-y-auto lg:overflow-visible">
            {/* -------------------------------------------------------------- */}
            {/* LEFT COLUMN: INVENTORY & SEARCH (Width: 30%)                    */}
            {/* -------------------------------------------------------------- */}
            <div id="chem-lab-compounds-drawer" className="w-full lg:w-[30%] shrink-0 flex flex-col bg-[#0a0f21]/90 border border-purple-900/50 rounded-2xl p-3.5 shadow-xl overflow-hidden h-full max-h-[780px]">
              {/* Sub-tabs: "Elements" and "Compounds" */}
              <div className="flex items-center space-x-1 bg-[#101833] p-1 rounded-xl border border-purple-800/40 mb-3 shrink-0">
                <button
                  onClick={() => {
                    setInventoryTab('elements');
                    setInventorySearch('');
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                    inventoryTab === 'elements'
                      ? 'bg-purple-600 text-white shadow-md font-black'
                      : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
                  }`}
                >
                  <Atom size={13} />
                  <span>Elements</span>
                </button>
                <button
                  onClick={() => {
                    setInventoryTab('compounds');
                    setInventorySearch('');
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                    inventoryTab === 'compounds'
                      ? 'bg-pink-600 text-white shadow-md font-black'
                      : 'text-purple-300 hover:text-white hover:bg-purple-900/30'
                  }`}
                >
                  <FlaskConical size={13} />
                  <span>Compounds</span>
                </button>
              </div>

              {/* Search Input: "Search elements..." or "Search compounds..." */}
              <div className="relative mb-3 shrink-0">
                <Search size={14} className="absolute left-3 top-2.5 text-purple-400" />
                <input
                  type="text"
                  value={inventorySearch}
                  onChange={(e) => setInventorySearch(e.target.value)}
                  placeholder={inventoryTab === 'elements' ? 'Search elements...' : 'Search compounds...'}
                  className="w-full bg-[#0f1731] border border-purple-800/60 rounded-xl pl-9 pr-8 py-1.5 text-xs text-white placeholder-purple-400/60 focus:outline-none focus:border-pink-500 transition"
                />
                {inventorySearch && (
                  <button
                    onClick={() => setInventorySearch('')}
                    className="absolute right-2.5 top-2 text-purple-400 hover:text-white"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Elements Grid (1 to 118) / Compounds Library (Exact 20) */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-2 no-scrollbar">
                {/* 1. ELEMENTS GRID (1 to 118) */}
                {inventoryTab === 'elements' && (
                  <div className="grid grid-cols-3 gap-2">
                    {filteredElements.map((el) => {
                      const inChamber = chamberItems.some(
                        (item) => item.type === 'element' && item.symbol === el.symbol
                      );
                      return (
                        <button
                          key={el.atomicNumber}
                          onClick={() => handleAddElement(el)}
                          className={`relative p-2.5 rounded-xl border text-left transition-all duration-150 group cursor-pointer flex flex-col justify-between min-h-[76px] ${
                            inChamber
                              ? 'bg-purple-900/70 border-pink-500 ring-2 ring-pink-500/40 shadow-lg shadow-purple-950'
                              : 'bg-[#0f162e] hover:bg-[#162144] border-purple-800/40 hover:border-purple-600'
                          }`}
                          title={`Click to add ${el.name} (${el.symbol}) - Atomic #${el.atomicNumber}`}
                        >
                          {/* Atomic Number top left */}
                          <div className="flex items-center justify-between w-full text-[10px] text-purple-300/80 font-mono">
                            <span className="font-bold">{el.atomicNumber}</span>
                            <Plus size={11} className="opacity-0 group-hover:opacity-100 text-pink-400 transition" />
                          </div>

                          {/* Element Symbol (Bold) */}
                          <div className="text-center my-0.5">
                            <span className="text-lg font-black text-white group-hover:text-pink-300 transition">
                              {el.symbol}
                            </span>
                          </div>

                          {/* Full Name */}
                          <div className="text-[10px] text-purple-200/90 truncate text-center font-medium">
                            {el.name}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 2. COMPOUNDS LIBRARY (Exact 20 Core Compounds) */}
                {inventoryTab === 'compounds' && (
                  <div className="space-y-2">
                    {filteredCompounds.map((cp) => {
                      const inChamber = chamberItems.some(
                        (item) => item.type === 'compound' && item.symbol === cp.id
                      );
                      return (
                        <button
                          key={cp.id}
                          onClick={() => handleAddCompound(cp)}
                          className={`w-full p-2.5 rounded-xl border text-left transition-all duration-150 group cursor-pointer ${
                            inChamber
                              ? 'bg-purple-900/70 border-pink-500 ring-2 ring-pink-500/40 shadow-md'
                              : 'bg-[#0f162e] hover:bg-[#162144] border-purple-800/40 hover:border-purple-600'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-black text-white group-hover:text-pink-300 transition">
                                {cp.name}
                              </span>
                              <span className="text-xs font-mono font-bold text-pink-400 bg-pink-950/60 px-1.5 py-0.2 rounded border border-pink-800/40">
                                {cp.formula}
                              </span>
                            </div>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-950 text-purple-300 font-semibold border border-purple-800/50">
                              {cp.state}
                            </span>
                          </div>
                          <p className="text-[11px] text-purple-300/80 leading-relaxed line-clamp-2">
                            {cp.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* -------------------------------------------------------------- */}
            {/* CENTER COLUMN: REACTION CHAMBER & RESULTS (Width: 42%)          */}
            {/* -------------------------------------------------------------- */}
            <div id="chem-lab-workbench" className="w-full lg:w-[42%] flex-1 flex flex-col space-y-4 overflow-y-auto pr-1 no-scrollbar max-h-[780px]">
              {/* Section Header & Subtext */}
              <div className="bg-[#0a0f21]/90 border border-purple-900/50 rounded-2xl p-4 shadow-xl">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-sm sm:text-base font-black text-white flex items-center space-x-2">
                    <FlaskConical size={16} className="text-pink-400" />
                    <span>Reaction Chamber & Controls</span>
                  </h2>
                  {chamberItems.length > 0 && (
                    <button
                      onClick={handleClearChamber}
                      className="text-xs text-rose-300 hover:text-white flex items-center space-x-1 hover:underline cursor-pointer"
                    >
                      <Trash2 size={12} />
                      <span>Clear All</span>
                    </button>
                  )}
                </div>
                <p className="text-xs text-purple-300/80">
                  Drag elements and compounds here, adjust conditions, and react.
                </p>
              </div>

              {/* Digital Flask */}
              <div className="bg-[#0a0f21]/90 border border-purple-900/50 rounded-2xl p-5 shadow-xl flex flex-col items-center justify-center relative overflow-hidden min-h-[250px]">
                {/* Ambient Glow */}
                <div
                  className={`absolute inset-0 transition-opacity duration-700 pointer-events-none ${
                    isReactingAnim
                      ? 'bg-gradient-to-t from-pink-600/30 via-purple-600/20 to-transparent opacity-100'
                      : reactionResult?.isVerified
                      ? 'bg-gradient-to-t from-emerald-600/20 via-transparent to-transparent opacity-70'
                      : 'opacity-0'
                  }`}
                />

                {/* Beaker Container with Graduated Markings */}
                <div className="relative w-40 h-48 border-b-4 border-l-4 border-r-4 border-cyan-400/60 rounded-b-3xl bg-cyan-950/20 backdrop-blur-md shadow-2xl flex flex-col justify-end p-2 overflow-hidden">
                  {/* Beaker Lip */}
                  <div className="absolute -top-1 -left-2 -right-2 h-2 border-t-2 border-l-2 border-r-2 border-cyan-400/70 rounded-t-sm" />

                  {/* Graduated markings displaying "100 ml" and "200 ml" */}
                  <div className="absolute top-10 left-2 flex items-center space-x-1.5 pointer-events-none">
                    <div className="w-4 h-0.5 bg-cyan-400/70" />
                    <span className="text-[9px] font-mono text-cyan-300 font-bold">200 ml</span>
                  </div>
                  <div className="absolute top-24 left-2 flex items-center space-x-1.5 pointer-events-none">
                    <div className="w-4 h-0.5 bg-cyan-400/70" />
                    <span className="text-[9px] font-mono text-cyan-300 font-bold">100 ml</span>
                  </div>

                  {/* Liquid Fill Level */}
                  <div
                    className={`w-full rounded-b-2xl transition-all duration-700 relative overflow-hidden ${
                      chamberItems.length === 0
                        ? 'h-0 opacity-0'
                        : isReactingAnim
                        ? 'h-32 bg-gradient-to-t from-pink-600 to-purple-500 animate-pulse'
                        : reactionResult?.isVerified
                        ? 'h-28 bg-gradient-to-t from-emerald-600/80 via-teal-500/70 to-cyan-400/60 shadow-lg shadow-emerald-500/30'
                        : 'h-24 bg-gradient-to-t from-purple-700/80 via-indigo-600/70 to-cyan-500/50'
                    }`}
                  >
                    {/* Animated Liquid Wave / Bubbles */}
                    {chamberItems.length > 0 && (
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="w-2 h-2 rounded-full bg-white/70 absolute bottom-2 left-4 animate-ping" />
                        <div className="w-1.5 h-1.5 rounded-full bg-white/60 absolute bottom-6 right-6 animate-bounce" />
                        <div className="w-2 h-2 rounded-full bg-white/50 absolute bottom-10 left-10 animate-pulse" />
                      </div>
                    )}
                  </div>
                </div>

                {/* State Caption below flask */}
                <div className="mt-3 text-center">
                  <span className="text-xs font-mono font-semibold text-purple-300">
                    {chamberItems.length === 0
                      ? 'Empty Vessel'
                      : isReactingAnim
                      ? '⚡ Calculating Molecular Collision...'
                      : `${chamberItems.length} Reagents Loaded`}
                  </span>
                </div>
              </div>

              {/* Active Reactant Tags */}
              <div className="bg-[#0a0f21]/90 border border-purple-900/50 rounded-2xl p-4 shadow-xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-extrabold text-purple-200 uppercase tracking-wider">
                    Active Chamber Reactants:
                  </h3>
                  <span className="text-[11px] text-purple-400 font-mono">
                    Total: {chamberItems.reduce((acc, i) => acc + i.quantity, 0)} moles
                  </span>
                </div>

                {chamberItems.length === 0 ? (
                  <div className="p-4 rounded-xl border border-dashed border-purple-800/60 text-center bg-[#0d142a]/60">
                    <p className="text-xs text-purple-300 font-medium">No compounds selected</p>
                    <p className="text-[11px] text-purple-400/70 mt-1">
                      Click any element or compound from the left column to add here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {chamberItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2 rounded-xl bg-[#0f1835] border border-purple-700/50"
                      >
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-black text-pink-400 bg-pink-950/70 px-1.5 py-0.5 rounded border border-pink-800/40">
                            {item.formula}
                          </span>
                          <span className="text-xs text-white font-medium">{item.name}</span>
                          <span className="text-[10px] text-purple-300">({item.type})</span>
                        </div>

                        {/* Stoichiometry Quantity Stepper */}
                        <div className="flex items-center space-x-1.5">
                          <button
                            onClick={() => handleUpdateQuantity(item.id, -1)}
                            className="p-1 rounded-md bg-purple-950 hover:bg-purple-900 text-purple-300 hover:text-white"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="text-xs font-mono font-bold text-white px-1">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleUpdateQuantity(item.id, 1)}
                            className="p-1 rounded-md bg-purple-950 hover:bg-purple-900 text-purple-300 hover:text-white"
                          >
                            <Plus size={11} />
                          </button>
                          <button
                            onClick={() => handleRemoveChamberItem(item.id)}
                            className="p-1 rounded-md bg-rose-950 hover:bg-rose-900 text-rose-300 hover:text-white ml-1"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Results Panel */}
              <div className="bg-[#0a0f21]/90 border border-purple-900/50 rounded-2xl p-4 shadow-xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-extrabold text-purple-200 uppercase tracking-wider flex items-center space-x-1.5">
                    <Sparkles size={13} className="text-pink-400" />
                    <span>Reaction Analysis & Results</span>
                  </h3>
                  {reactionResult && onSaveToNotes && (
                    <button
                      onClick={handleSaveCurrentReactionToNotes}
                      className="text-xs text-pink-300 hover:text-white font-bold flex items-center space-x-1 bg-pink-950/60 hover:bg-pink-900 px-2 py-1 rounded-lg border border-pink-700/50 cursor-pointer"
                    >
                      <FileText size={12} />
                      <span>Save to Notes</span>
                    </button>
                  )}
                </div>

                {!reactionResult ? (
                  <div className="p-4 rounded-xl border border-dashed border-purple-800/60 text-center bg-[#0d142a]/60">
                    <p className="text-xs text-purple-300 font-medium">
                      Click the 'React' button to see the reaction results.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Status Badges */}
                    <div className="flex items-center justify-between">
                      <div
                        className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-extrabold shadow-sm ${
                          reactionResult.isVerified
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500'
                            : 'bg-amber-950 text-amber-300 border border-amber-500'
                        }`}
                      >
                        {reactionResult.isVerified ? (
                          <CheckCircle2 size={13} className="text-emerald-400" />
                        ) : (
                          <AlertTriangle size={13} className="text-amber-400" />
                        )}
                        <span>{reactionResult.statusLabel}</span>
                      </div>

                      <span className="text-xs font-bold text-pink-400 bg-pink-950/60 px-2 py-0.5 rounded border border-pink-800/40">
                        {reactionResult.cautionLevel}
                      </span>
                    </div>

                    {/* Title & Balanced Equation */}
                    <div className="p-3 rounded-xl bg-[#0d152e] border border-purple-700/60">
                      <h4 className="text-sm font-black text-white mb-1">{reactionResult.title}</h4>
                      <div className="text-xs font-mono font-bold text-pink-300 bg-[#050915] p-2 rounded-lg border border-purple-900/80 select-all">
                        {reactionResult.equation}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-purple-300/90 mt-2">
                        <span>ΔH: {reactionResult.deltaH}</span>
                        <span>Type: {reactionResult.reactionType}</span>
                      </div>
                    </div>

                    {/* Observable Physical Changes */}
                    <div className="p-3 rounded-xl bg-[#0d152e] border border-purple-700/60 text-xs">
                      <span className="font-bold text-purple-200 block mb-1.5">
                        Observable Physical Changes:
                      </span>
                      <ul className="space-y-1 text-purple-300/90 list-disc list-inside">
                        {reactionResult.observableChanges.map((change, idx) => (
                          <li key={idx}>{change}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-purple-200/90 leading-relaxed bg-[#0d152e] p-3 rounded-xl border border-purple-700/60">
                      {reactionResult.description}
                    </p>
                  </div>
                )}
              </div>

              {/* "Chat with Dr. Sam" Interactive Section */}
              <div id="chem-lab-dr-sam-panel" className="bg-[#0a0f21]/90 border border-purple-900/50 rounded-2xl p-4 shadow-xl flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="p-1.5 bg-gradient-to-tr from-purple-600 to-pink-600 rounded-lg text-white">
                      <Bot size={15} />
                    </div>
                    <div>
                      <h3 className="text-xs font-black text-white">Chat with Dr. Sam</h3>
                      <span className="text-[10px] text-purple-400 font-medium">AI Chemistry Mentor</span>
                    </div>
                  </div>
                  <span className="text-[10px] bg-purple-900/60 text-purple-300 px-2 py-0.5 rounded-full border border-purple-700/50">
                    Online
                  </span>
                </div>

                {/* Pre-filled Question Chips */}
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleSendDrSam(
                        'Which missing condition would most affect this reaction: heat, solvent, catalyst, or concentration?'
                      )
                    }
                    disabled={isSamTyping}
                    className="text-[11px] text-left p-2 rounded-xl bg-purple-950/80 hover:bg-purple-900 text-purple-200 hover:text-white border border-purple-700/60 transition flex items-center space-x-1.5 group cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles size={12} className="text-pink-400 group-hover:scale-110 transition shrink-0" />
                    <span>Which condition affects this reaction?</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleSendDrSam(
                        'What are the key lab safety protocols and hazards for these chemicals?'
                      )
                    }
                    disabled={isSamTyping}
                    className="text-[11px] text-left p-2 rounded-xl bg-purple-950/80 hover:bg-purple-900 text-purple-200 hover:text-white border border-purple-700/60 transition flex items-center space-x-1.5 group cursor-pointer disabled:opacity-50"
                  >
                    <ShieldAlert size={12} className="text-amber-400 group-hover:scale-110 transition shrink-0" />
                    <span>Lab Safety & Hazards</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleSendDrSam(
                        'Can you write out the complete balanced chemical equation with state symbols and enthalpy ΔH?'
                      )
                    }
                    disabled={isSamTyping}
                    className="text-[11px] text-left p-2 rounded-xl bg-purple-950/80 hover:bg-purple-900 text-purple-200 hover:text-white border border-purple-700/60 transition flex items-center space-x-1.5 group cursor-pointer disabled:opacity-50"
                  >
                    <Atom size={12} className="text-cyan-400 group-hover:scale-110 transition shrink-0" />
                    <span>Balance & Thermodynamic ΔH</span>
                  </button>
                </div>

                {/* Chat Message Stream */}
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1 bg-[#050915] p-2.5 rounded-xl border border-purple-900/60 text-xs custom-scrollbar">
                  {drSamMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-xl max-w-[90%] shadow-sm ${
                        msg.sender === 'user'
                          ? 'ml-auto bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
                          : 'mr-auto bg-[#0f1835] text-purple-100 border border-purple-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[9px] text-purple-300/70 mb-1">
                        <span className="font-bold">{msg.sender === 'user' ? '👤 You' : '🧪 Dr. Sam'}</span>
                        <span>{msg.time}</span>
                      </div>
                      <p className="leading-relaxed whitespace-pre-line text-[11px]">{msg.text}</p>
                    </div>
                  ))}
                  {isSamTyping && (
                    <div className="p-2.5 rounded-xl max-w-[85%] mr-auto bg-[#0f1835] text-pink-300 border border-purple-800/60 text-xs flex items-center space-x-2 animate-pulse shadow-md">
                      <div className="w-3.5 h-3.5 border-2 border-pink-400 border-t-transparent rounded-full animate-spin shrink-0" />
                      <span className="text-[11px] font-medium">Dr. Sam is formulating chemical insight...</span>
                    </div>
                  )}
                  <div ref={drSamChatEndRef} />
                </div>

                {/* Chat Input */}
                <div className="flex items-center space-x-1.5">
                  <input
                    type="text"
                    value={drSamInput}
                    onChange={(e) => setDrSamInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && drSamInput.trim() && !isSamTyping) {
                        handleSendDrSam();
                      }
                    }}
                    placeholder="Ask Dr. Sam about mechanisms, bonds, or safety..."
                    className="flex-1 bg-[#0f1731] border border-purple-800/60 rounded-xl px-3 py-1.5 text-xs text-white placeholder-purple-400/60 focus:outline-none focus:border-pink-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendDrSam()}
                    disabled={!drSamInput.trim() || isSamTyping}
                    className="p-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white disabled:opacity-40 transition shadow-md cursor-pointer flex items-center justify-center shrink-0"
                    title="Send to Dr. Sam"
                  >
                    <Send size={13} />
                  </button>
                </div>
              </div>
            </div>

            {/* -------------------------------------------------------------- */}
            {/* RIGHT COLUMN: LAB CONTROLS (Width: 28%)                         */}
            {/* -------------------------------------------------------------- */}
            <div id="chem-lab-controls-panel" className="w-full lg:w-[28%] shrink-0 flex flex-col space-y-4 bg-[#0a0f21]/90 border border-purple-900/50 rounded-2xl p-4 shadow-xl overflow-y-auto no-scrollbar max-h-[780px]">
              {/* Section Title */}
              <div className="flex items-center justify-between border-b border-purple-900/50 pb-2.5">
                <h2 className="text-sm font-black text-white flex items-center space-x-2">
                  <Gauge size={16} className="text-pink-400" />
                  <span>Lab Controls</span>
                </h2>
                <span className="text-[10px] text-purple-300 bg-purple-950 px-2 py-0.5 rounded-full border border-purple-800/50">
                  Real-time STP
                </span>
              </div>

              {/* Temperature Slider (0 K to 1000 K, Default: 300 K) */}
              <div className="space-y-2 p-3 rounded-xl bg-[#0d152e] border border-purple-800/50">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-purple-200 flex items-center space-x-1.5">
                    <Flame size={13} className="text-amber-400" />
                    <span>Temperature</span>
                  </span>
                  <span className="text-pink-300 font-mono">
                    {tempK} K ({Math.round(tempK - 273.15)}°C)
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="1000"
                  step="5"
                  value={tempK}
                  onChange={(e) => {
                    setTempK(Number(e.target.value));
                    setReactionResult(null);
                  }}
                  className="w-full accent-pink-500 bg-purple-950 h-2 rounded-lg cursor-pointer"
                />

                {/* Quick Preset Buttons: "0 K", "Room (300 K)", "1000 K" */}
                <div className="flex items-center justify-between gap-1.5 pt-1">
                  <button
                    onClick={() => {
                      setTempK(0);
                      setReactionResult(null);
                    }}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition border cursor-pointer ${
                      tempK === 0
                        ? 'bg-pink-600 text-white border-pink-400'
                        : 'bg-[#0f1835] text-purple-300 hover:text-white border-purple-800/60'
                    }`}
                  >
                    0 K
                  </button>
                  <button
                    onClick={() => {
                      setTempK(300);
                      setReactionResult(null);
                    }}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition border cursor-pointer ${
                      tempK === 300
                        ? 'bg-pink-600 text-white border-pink-400'
                        : 'bg-[#0f1835] text-purple-300 hover:text-white border-purple-800/60'
                    }`}
                  >
                    Room (300 K)
                  </button>
                  <button
                    onClick={() => {
                      setTempK(1000);
                      setReactionResult(null);
                    }}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition border cursor-pointer ${
                      tempK === 1000
                        ? 'bg-pink-600 text-white border-pink-400'
                        : 'bg-[#0f1835] text-purple-300 hover:text-white border-purple-800/60'
                    }`}
                  >
                    1000 K
                  </button>
                </div>
              </div>

              {/* Pressure Slider (0.1 to 500 atm, Default: 1 atm / Std) */}
              <div className="space-y-2 p-3 rounded-xl bg-[#0d152e] border border-purple-800/50">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-purple-200 flex items-center space-x-1.5">
                    <Gauge size={13} className="text-cyan-400" />
                    <span>Pressure</span>
                  </span>
                  <span className="text-cyan-300 font-mono">{pressureAtm} atm</span>
                </div>

                <input
                  type="range"
                  min="0.1"
                  max="500"
                  step="0.5"
                  value={pressureAtm}
                  onChange={(e) => {
                    setPressureAtm(Number(e.target.value));
                    setReactionResult(null);
                  }}
                  className="w-full accent-cyan-400 bg-purple-950 h-2 rounded-lg cursor-pointer"
                />

                {/* Quick Preset Buttons: "0.1", "Std (1)", "500" */}
                <div className="flex items-center justify-between gap-1.5 pt-1">
                  <button
                    onClick={() => {
                      setPressureAtm(0.1);
                      setReactionResult(null);
                    }}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition border cursor-pointer ${
                      pressureAtm === 0.1
                        ? 'bg-cyan-600 text-white border-cyan-400'
                        : 'bg-[#0f1835] text-purple-300 hover:text-white border-purple-800/60'
                    }`}
                  >
                    0.1
                  </button>
                  <button
                    onClick={() => {
                      setPressureAtm(1);
                      setReactionResult(null);
                    }}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition border cursor-pointer ${
                      pressureAtm === 1
                        ? 'bg-cyan-600 text-white border-cyan-400'
                        : 'bg-[#0f1835] text-purple-300 hover:text-white border-purple-800/60'
                    }`}
                  >
                    Std (1)
                  </button>
                  <button
                    onClick={() => {
                      setPressureAtm(500);
                      setReactionResult(null);
                    }}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition border cursor-pointer ${
                      pressureAtm === 500
                        ? 'bg-cyan-600 text-white border-cyan-400'
                        : 'bg-[#0f1835] text-purple-300 hover:text-white border-purple-800/60'
                    }`}
                  >
                    500
                  </button>
                </div>
              </div>

              {/* Reaction Time ("0s", "1 min", "1hr", "1day") */}
              <div className="space-y-2 p-3 rounded-xl bg-[#0d152e] border border-purple-800/50">
                <div className="flex items-center justify-between text-xs font-bold text-purple-200">
                  <span className="flex items-center space-x-1.5">
                    <Clock size={13} className="text-amber-400" />
                    <span>Reaction Time</span>
                  </span>
                  <span className="text-amber-300 font-mono font-bold">{reactionTime}</span>
                </div>

                <div className="grid grid-cols-4 gap-1 pt-1">
                  {(['0s', '1 min', '1hr', '1day'] as const).map((time) => (
                    <button
                      key={time}
                      onClick={() => setReactionTime(time)}
                      className={`py-1 rounded-lg text-[10px] font-bold transition border text-center cursor-pointer ${
                        reactionTime === time
                          ? 'bg-amber-600 text-white border-amber-400 shadow-sm'
                          : 'bg-[#0f1835] text-purple-300 hover:text-white border-purple-800/60'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Button: "AI Service - React" */}
              <div className="pt-2">
                <button
                  onClick={handleReact}
                  disabled={chamberItems.length === 0 || isReactingAnim}
                  className={`w-full py-4 px-5 rounded-2xl font-black text-sm uppercase tracking-wider transition-all duration-200 shadow-xl flex items-center justify-center space-x-2.5 cursor-pointer ${
                    chamberItems.length === 0
                      ? 'bg-purple-950/60 text-purple-500 border border-purple-900/60 cursor-not-allowed opacity-60'
                      : isReactingAnim
                      ? 'bg-pink-700 text-white animate-pulse shadow-pink-900/80'
                      : 'bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white shadow-pink-900/60 hover:shadow-pink-600/40 ring-2 ring-pink-400/50 active:scale-98'
                  }`}
                >
                  <Sparkles size={18} className={isReactingAnim ? 'animate-spin' : 'animate-bounce'} />
                  <span>{isReactingAnim ? 'Synthesizing...' : 'AI Service - React'}</span>
                  <Zap size={18} className="text-amber-300" />
                </button>
              </div>

              {/* Quick Guide Card */}
              <div className="p-3 rounded-xl bg-[#0d152e]/70 border border-purple-800/40 text-[11px] text-purple-300/80 space-y-1.5">
                <div className="font-bold text-white flex items-center space-x-1">
                  <Info size={12} className="text-cyan-400" />
                  <span>Pro Tip for NCERT Chemists:</span>
                </div>
                <p>
                  Try mixing <span className="text-pink-300 font-bold">Na + Cl</span> for salt synthesis,{' '}
                  <span className="text-pink-300 font-bold">HCl + NaOH</span> for neutralization, or{' '}
                  <span className="text-pink-300 font-bold">CaCO₃</span> above 800 K for calcination!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 2: CHEMISTRY QUESTS VIEW                                       */}
        {/* ================================================================== */}
        {activeMainTab === 'quests' && (
          <div className="flex-1 flex flex-col space-y-4 overflow-y-auto no-scrollbar">
            {/* Quests Header */}
            <div className="bg-[#0a0f21]/90 border border-purple-900/50 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-black text-white flex items-center space-x-2">
                  <Trophy size={20} className="text-amber-400" />
                  <span>NCERT Chemistry Mastery Quests</span>
                </h2>
                <p className="text-xs text-purple-300/80 mt-0.5">
                  Complete simulated lab challenges to earn Gamification XP, badges, and laboratory mastery.
                </p>
              </div>

              {/* Progress */}
              <div className="flex items-center space-x-3 bg-[#0f1731] px-4 py-2 rounded-xl border border-purple-800/50">
                <div className="text-right">
                  <span className="text-xs text-purple-300 font-bold block">Progress</span>
                  <span className="text-sm font-black text-amber-300">
                    {completedQuestIds.length} / {CHEMISTRY_QUESTS.length} Completed
                  </span>
                </div>
                <div className="w-16 bg-purple-950 h-3 rounded-full overflow-hidden border border-purple-800">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500"
                    style={{
                      width: `${(completedQuestIds.length / CHEMISTRY_QUESTS.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Quests Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CHEMISTRY_QUESTS.map((quest) => {
                const isCompleted = completedQuestIds.includes(quest.id);
                return (
                  <div
                    key={quest.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                      isCompleted
                        ? 'bg-emerald-950/30 border-emerald-500/60 shadow-lg shadow-emerald-950/40'
                        : 'bg-[#0a0f21]/90 border-purple-900/50 hover:border-purple-600'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800">
                          {quest.tier}
                        </span>
                        <div className="flex items-center space-x-1 text-amber-300 text-xs font-bold">
                          <Zap size={12} />
                          <span>+{quest.rewardXp} XP</span>
                        </div>
                      </div>

                      <h3 className="text-sm font-black text-white mb-1">{quest.title}</h3>
                      <p className="text-xs text-purple-300/80 mb-3 leading-relaxed">
                        {quest.goal}
                      </p>

                      <div className="p-2.5 rounded-xl bg-[#0d152e] border border-purple-800/40 text-xs space-y-1 mb-3">
                        <div className="text-purple-200 font-semibold flex items-center space-x-1">
                          <FlaskConical size={12} className="text-pink-400" />
                          <span>Required Reagents:</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {quest.requiredReactantSymbols.map((sym, i) => (
                            <span
                              key={i}
                              className="font-mono font-bold text-pink-300 bg-[#050915] px-1.5 py-0.5 rounded border border-purple-900 text-[11px]"
                            >
                              {sym}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleLoadQuest(quest.requiredReactantSymbols)}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 border border-emerald-600/50'
                          : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-md'
                      }`}
                    >
                      <FlaskConical size={13} />
                      <span>{isCompleted ? 'Completed • Re-simulate' : 'Load Reagents into Lab'}</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 3: COMPOUND & PERIODIC EXPLORER                                */}
        {/* ================================================================== */}
        {activeMainTab === 'explorer' && (
          <div className="flex-1 flex flex-col space-y-4 overflow-y-auto no-scrollbar">
            {/* Explorer Header */}
            <div className="bg-[#0a0f21]/90 border border-purple-900/50 rounded-2xl p-4 shadow-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-cyan-600/20 text-cyan-300 rounded-xl">
                  <Atom size={18} />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-black text-white">
                    118 Elements & Compound Directory
                  </h2>
                  <p className="text-xs text-purple-300/80">
                    Comprehensive interactive periodic table and 20 essential chemical compounds.
                  </p>
                </div>
              </div>

              {/* Sub-tab toggle */}
              <div className="flex items-center space-x-1 bg-[#0d152e] p-1 rounded-xl border border-purple-800/40">
                <button
                  onClick={() => setExplorerTab('table')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    explorerTab === 'table'
                      ? 'bg-cyan-600 text-white shadow-md'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  118 Periodic Table
                </button>
                <button
                  onClick={() => setExplorerTab('compounds')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    explorerTab === 'compounds'
                      ? 'bg-pink-600 text-white shadow-md'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  20 Compounds Dictionary
                </button>
              </div>
            </div>

            {/* Sub-view 1: 118 Periodic Table Grid */}
            {explorerTab === 'table' && (
              <div className="bg-[#0a0f21]/90 border border-purple-900/50 rounded-2xl p-4 shadow-xl overflow-x-auto">
                <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-2 min-w-[700px]">
                  {ALL_118_ELEMENTS.map((el) => (
                    <button
                      key={el.atomicNumber}
                      onClick={() => setSelectedElementModal(el)}
                      className="p-2 rounded-xl bg-[#0d152e] hover:bg-[#162144] border border-purple-800/40 hover:border-cyan-400 text-left transition flex flex-col justify-between min-h-[64px] group cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[9px] text-purple-400 font-mono">
                        <span>{el.atomicNumber}</span>
                        <span className="text-[8px] text-cyan-300">{el.stateAtStp}</span>
                      </div>
                      <div className="text-center font-black text-sm text-white group-hover:text-cyan-300 transition">
                        {el.symbol}
                      </div>
                      <div className="text-[9px] text-purple-300/80 truncate text-center font-medium">
                        {el.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-view 2: 20 Compounds Cards */}
            {explorerTab === 'compounds' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {STRICT_20_COMPOUNDS.map((cp) => (
                  <div
                    key={cp.id}
                    className="p-4 rounded-2xl bg-[#0a0f21]/90 border border-purple-900/50 hover:border-pink-500/60 transition shadow-lg flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black text-white">{cp.name}</span>
                        <span className="text-xs font-mono font-bold text-pink-400 bg-pink-950/70 px-2 py-0.5 rounded border border-pink-800/50">
                          {cp.formula}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 font-semibold border border-purple-800 mb-2 inline-block">
                        State: {cp.state}
                      </span>
                      <p className="text-xs text-purple-300/80 leading-relaxed mb-3">
                        {cp.description}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        handleAddCompound(cp);
                        setActiveMainTab('lab');
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-purple-950/80 hover:bg-purple-900 text-pink-300 hover:text-white border border-purple-700/50 text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <Plus size={13} />
                      <span>Add to Chamber</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 4: USER GUIDE & LAB SAFETY                                    */}
        {/* ================================================================== */}
        {activeMainTab === 'guide' && (
          <div className="flex-1 flex flex-col space-y-4 overflow-y-auto no-scrollbar">
            {/* Guide Cards */}
            <div className="bg-[#0a0f21]/90 border border-purple-900/50 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-black text-white flex items-center space-x-2.5">
                  <BookOpen size={20} className="text-emerald-400" />
                  <span>Master Guide: MyChemLab AI Virtual Laboratory 🧪</span>
                </h2>
                <span className="text-[10px] font-black uppercase text-amber-300 bg-amber-950/80 px-2.5 py-1 rounded-full border border-amber-800/50">
                  🏆 +5 XP Per Synthesis / Quest
                </span>
              </div>
              <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
                Your safe digital chemistry workstation! Mix from 118 periodic elements and 20+ core curriculum compounds to explore chemical reactions, stoichiometry, and molecular structures without messy cleanups or hazardous fumes.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-xl bg-[#0d152e] border border-purple-800/60 hover:border-pink-500/50 transition space-y-1.5">
                  <div className="text-xs font-black text-pink-400 flex items-center space-x-2">
                    <span className="w-5 h-5 rounded-full bg-pink-500/20 flex items-center justify-center text-[11px]">1</span>
                    <span>Step 1 (Add Reactants)</span>
                  </div>
                  <p className="text-xs text-purple-200/80 leading-relaxed">
                    Browse the Left Inventory. Click elements (e.g., Na, Cl) or compounds (e.g., HCl, NaOH) to load them into the 250ml digital flask.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0d152e] border border-purple-800/60 hover:border-cyan-500/50 transition space-y-1.5">
                  <div className="text-xs font-black text-cyan-400 flex items-center space-x-2">
                    <span className="w-5 h-5 rounded-full bg-cyan-500/20 flex items-center justify-center text-[11px]">2</span>
                    <span>Step 2 (Set Thermodynamics)</span>
                  </div>
                  <p className="text-xs text-purple-200/80 leading-relaxed">
                    Use the Right Panel sliders to set Temperature (0 K to 1000 K) and Pressure (0.1 atm to 500 atm).
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0d152e] border border-purple-800/60 hover:border-amber-500/50 transition space-y-1.5">
                  <div className="text-xs font-black text-amber-400 flex items-center space-x-2">
                    <span className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center text-[11px]">3</span>
                    <span>Step 3 (Trigger Reaction)</span>
                  </div>
                  <p className="text-xs text-purple-200/80 leading-relaxed">
                    Click 'AI Service - React' to execute synthesis. Watch the flask animate with bubbles, precipitates, or color shifts.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0d152e] border border-purple-800/60 hover:border-emerald-500/50 transition space-y-1.5">
                  <div className="text-xs font-black text-emerald-400 flex items-center space-x-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-[11px]">4</span>
                    <span>Step 4 (Review Reaction Intelligence)</span>
                  </div>
                  <p className="text-xs text-purple-200/80 leading-relaxed">
                    Examine the balanced chemical equation, ΔH enthalpy profile, and ask Dr. Sam AI Tutor any follow-up questions.
                  </p>
                </div>
              </div>

              {/* Pro Tips */}
              <div className="p-4 rounded-xl bg-[#050915] border border-amber-500/40 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-black text-amber-300 uppercase tracking-wider">
                  <Sparkles size={14} className="text-amber-400" />
                  <span>Pro Tips for Maximum Mastery</span>
                </div>
                <ul className="space-y-1.5 text-xs text-amber-100/90 list-disc list-inside">
                  <li>Check the 'Chemistry Quests' tab to solve guided curriculum challenges step-by-step.</li>
                  <li>Use the 'Clear Flask 🧹' button whenever you want to reset your bench for a new experiment.</li>
                  <li>Use the Compound Explorer tab to review hazard symbols and molecular mass before mixing.</li>
                </ul>
              </div>
            </div>

            {/* Universal Lab Safety Rules */}
            <div className="bg-[#0a0f21]/90 border border-purple-900/50 rounded-2xl p-5 shadow-xl">
              <h3 className="text-sm font-black text-white mb-2 flex items-center space-x-2">
                <ShieldAlert size={16} className="text-rose-400" />
                <span>Laboratory Safety Protocol & Rules</span>
              </h3>
              <ul className="space-y-2 text-xs text-purple-300/80 list-disc list-inside">
                <li><strong className="text-white">Acid Dilution:</strong> Always add concentrated acid to water slowly with constant stirring. Never add water to acid.</li>
                <li><strong className="text-white">Flammable Volatiles:</strong> Never heat volatile organic solvents (e.g., Ethanol, Ether) over an open naked flame; always use a warm water bath or heating mantle.</li>
                <li><strong className="text-white">Gas Effervescence:</strong> Test toxic or pungent gases (Chlorine, Ammonia, SO₂) strictly under an operational fume hood.</li>
                <li><strong className="text-white">Alkali Metals:</strong> Store pure Sodium and Potassium under liquid paraffin oil to prevent spontaneous air oxidation and moisture explosion.</li>
              </ul>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* 5. ADVANCED LAB BETA SUITE                                         */}
        {/* ================================================================== */}
        {activeMainTab === 'advanced_beta' && (
          <div className="flex-1 w-full h-full overflow-y-auto">
            <AdvancedChemLabBeta onClose={() => setActiveMainTab('lab')} />
          </div>
        )}
      </div>

      {/* ==================================================================== */}
      {/* HISTORY DRAWER MODAL                                                */}
      {/* ==================================================================== */}
      {isHistoryDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-[#050915] border-l border-purple-800/50 h-full p-5 flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-purple-900/60 mb-4">
              <div className="flex items-center space-x-2">
                <HistoryIcon size={18} className="text-pink-400" />
                <h3 className="text-base font-black text-white">Lab Reaction History</h3>
              </div>
              <button
                onClick={() => setIsHistoryDrawerOpen(false)}
                className="p-1 text-purple-400 hover:text-white rounded-lg hover:bg-purple-900/50 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* History List */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {history.length === 0 ? (
                <div className="text-center py-12 text-purple-400/70 text-xs">
                  <FlaskConical size={32} className="mx-auto mb-2 opacity-40 text-pink-400" />
                  <p>No reaction history recorded yet.</p>
                  <p className="text-[10px] text-purple-500 mt-1">
                    Simulate reactions in the Lab tab to build your research log!
                  </p>
                </div>
              ) : (
                history.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-3 rounded-xl bg-[#0d152e] border border-purple-800/50 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-purple-400">{entry.timestamp}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          entry.result.isVerified
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-600/40'
                            : 'bg-amber-950 text-amber-300 border border-amber-600/40'
                        }`}
                      >
                        {entry.result.statusLabel}
                      </span>
                    </div>

                    <div className="font-black text-white text-xs">{entry.result.title}</div>
                    <div className="font-mono text-pink-300 text-[11px] bg-[#050915] p-1.5 rounded border border-purple-900">
                      {entry.result.equation}
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-purple-300/80">
                      <span>Temp: {entry.tempK} K</span>
                      <span>Pressure: {entry.pressureAtm} atm</span>
                      <span>Time: {entry.reactionTime}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {history.length > 0 && (
              <div className="pt-3 border-t border-purple-900/60 flex items-center justify-between">
                <button
                  onClick={() => setHistory([])}
                  className="text-xs text-rose-400 hover:text-white flex items-center space-x-1 cursor-pointer"
                >
                  <Trash2 size={13} />
                  <span>Clear History</span>
                </button>
                <span className="text-[11px] text-purple-400">
                  {history.length} reactions logged
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Element Detail Modal in Explorer */}
      {selectedElementModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1125] border border-purple-800/80 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-xl font-black text-pink-400 font-mono">
                  #{selectedElementModal.atomicNumber}
                </span>
                <h3 className="text-lg font-black text-white">{selectedElementModal.name}</h3>
              </div>
              <button
                onClick={() => setSelectedElementModal(null)}
                className="p-1 text-purple-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#0f1835] border border-purple-700/50 flex items-center justify-around text-center">
              <div>
                <span className="text-2xl font-black text-cyan-300">{selectedElementModal.symbol}</span>
                <span className="text-[10px] text-purple-400 block">Symbol</span>
              </div>
              <div className="h-8 w-px bg-purple-800" />
              <div>
                <span className="text-sm font-bold text-white">{selectedElementModal.atomicMass}</span>
                <span className="text-[10px] text-purple-400 block">Atomic Mass (u)</span>
              </div>
              <div className="h-8 w-px bg-purple-800" />
              <div>
                <span className="text-sm font-bold text-amber-300">{selectedElementModal.stateAtStp}</span>
                <span className="text-[10px] text-purple-400 block">State (STP)</span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-purple-900/60">
                <span className="text-purple-400">Category:</span>
                <span className="font-bold text-white">{selectedElementModal.category}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-purple-900/60">
                <span className="text-purple-400">Electron Configuration:</span>
                <span className="font-mono text-cyan-300 font-bold">{selectedElementModal.electronConfiguration}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-purple-900/60">
                <span className="text-purple-400">Electronegativity:</span>
                <span className="font-bold text-white">{selectedElementModal.electronegativity ?? 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-purple-400">Group / Period:</span>
                <span className="font-bold text-white">Group {selectedElementModal.group}, Period {selectedElementModal.period}</span>
              </div>
            </div>

            <button
              onClick={() => {
                handleAddElement(selectedElementModal);
                setSelectedElementModal(null);
                setActiveMainTab('lab');
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-xs shadow-lg cursor-pointer"
            >
              Add {selectedElementModal.name} to Lab Chamber
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
