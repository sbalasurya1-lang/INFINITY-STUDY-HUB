import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  FlaskConical,
  Flame,
  Droplets,
  RotateCcw,
  Sparkles,
  ChevronRight,
  Info,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  Layers,
  ArrowRight,
  Maximize2,
  Minimize2,
  X,
  Volume2,
  VolumeX,
  BookOpen,
  Download,
  FileText,
  Thermometer,
  Activity,
  Plus,
  Trash2,
  Check,
  Eye,
  ShieldCheck,
  Zap,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { showToast } from '../lib/emailUtils';

// ============================================================================
// DATA TYPES & INTERFACES
// ============================================================================

export type EquipmentType =
  | 'beaker_100'
  | 'beaker_250'
  | 'flask_250'
  | 'test_tube'
  | 'cylinder_100'
  | 'watch_glass'
  | 'bunsen_burner';

export interface ChemicalReagent {
  id: string;
  name: string;
  formula: string;
  state: 'Liquid' | 'Solid' | 'Solution' | 'Indicator';
  colorHex: string;
  defaultVolumeMl?: number;
  defaultMassG?: number;
  pH: number;
  concentration?: string;
  description: string;
  category: 'Acid' | 'Base' | 'Salt' | 'Metal' | 'Indicator' | 'Solvent' | 'Carbonate';
}

export interface WorkbenchContainer {
  id: string;
  name: string;
  type: EquipmentType;
  capacityMl: number;
  x: number;
  y: number;
  contents: Array<{
    reagentId: string;
    name: string;
    formula: string;
    amount: number; // in mL or g
    state: string;
    colorHex: string;
    pH: number;
  }>;
  totalVolumeMl: number;
  temperatureC: number;
  currentPh: number;
  solutionColor: string;
  precipitate: {
    name: string;
    formula: string;
    color: string;
    amount: number;
  } | null;
  gasEvolution: {
    gasName: string;
    formula: string;
    active: boolean;
    vigor: 'gentle' | 'vigorous' | 'explosive';
  } | null;
  isOnBurner: boolean;
  isBoiling: boolean;
  indicatorActive: string | null;
  observations: string[];
}

export interface PresetExperiment {
  id: string;
  title: string;
  chapter: string;
  badge: string;
  difficulty: 'Class 8-9 Foundation' | 'Class 10 Board Core' | 'Class 11-12 Advanced';
  description: string;
  aim: string;
  setupSummary: string;
  requiredEquipment: EquipmentType[];
  requiredChemicals: string[];
  balancedEquation: string;
  typeOfReaction: string;
  expectedObservations: string[];
  keyConcept: string;
  initialContainers: Array<{
    type: EquipmentType;
    name: string;
    chemicals: Array<{ id: string; amount: number }>;
  }>;
}

// ============================================================================
// CHEMICAL REAGENTS CATALOG (CBSE & NCERT CURRICULUM)
// ============================================================================

export const CHEMICAL_REAGENTS: ChemicalReagent[] = [
  // Solvents & Water
  {
    id: 'H2O',
    name: 'Distilled Water',
    formula: 'H₂O',
    state: 'Liquid',
    colorHex: '#38bdf8',
    defaultVolumeMl: 50,
    pH: 7.0,
    description: 'Pure neutral solvent with dielectric constant = 80.',
    category: 'Solvent',
  },
  // Acids
  {
    id: 'HCl',
    name: 'Hydrochloric Acid (Dilute)',
    formula: 'HCl (aq)',
    state: 'Solution',
    colorHex: '#e2e8f0',
    defaultVolumeMl: 25,
    pH: 1.0,
    concentration: '1.0 M',
    description: 'Strong monoprotic mineral acid. Highly reactive with bases and metals.',
    category: 'Acid',
  },
  {
    id: 'H2SO4',
    name: 'Sulfuric Acid (Dilute)',
    formula: 'H₂SO₄ (aq)',
    state: 'Solution',
    colorHex: '#fef08a',
    defaultVolumeMl: 20,
    pH: 0.8,
    concentration: '0.5 M',
    description: 'Strong diprotic acid with high dehydrating power.',
    category: 'Acid',
  },
  {
    id: 'CH3COOH',
    name: 'Acetic Acid / Ethanoic Acid',
    formula: 'CH₃COOH (aq)',
    state: 'Solution',
    colorHex: '#f1f5f9',
    defaultVolumeMl: 25,
    pH: 3.0,
    concentration: '1.0 M',
    description: 'Weak organic carboxylic acid found in vinegar.',
    category: 'Acid',
  },
  // Bases
  {
    id: 'NaOH',
    name: 'Sodium Hydroxide (Dilute)',
    formula: 'NaOH (aq)',
    state: 'Solution',
    colorHex: '#e0e7ff',
    defaultVolumeMl: 25,
    pH: 13.5,
    concentration: '1.0 M',
    description: 'Strong alkali caustic base. Neutralizes acids and precipitates metal hydroxides.',
    category: 'Base',
  },
  {
    id: 'NH4OH',
    name: 'Ammonium Hydroxide',
    formula: 'NH₄OH (aq)',
    state: 'Solution',
    colorHex: '#ede9fe',
    defaultVolumeMl: 25,
    pH: 11.0,
    concentration: '1.0 M',
    description: 'Weak volatile base used for metal cation detection.',
    category: 'Base',
  },
  {
    id: 'CaOH2',
    name: 'Limewater / Calcium Hydroxide',
    formula: 'Ca(OH)₂ (aq)',
    state: 'Solution',
    colorHex: '#f8fafc',
    defaultVolumeMl: 30,
    pH: 12.0,
    description: 'Clear solution that turns milky in the presence of carbon dioxide gas.',
    category: 'Base',
  },
  // Salts & Solutions
  {
    id: 'CuSO4',
    name: 'Copper(II) Sulfate Solution',
    formula: 'CuSO₄ (aq)',
    state: 'Solution',
    colorHex: '#0284c7', // Bright Sky Blue
    defaultVolumeMl: 30,
    pH: 4.8,
    concentration: '0.5 M',
    description: 'Hydrated Cu²⁺ ions give a distinctive characteristic cyan-blue coloration.',
    category: 'Salt',
  },
  {
    id: 'CuSO4_solid',
    name: 'Hydrated Copper Sulfate Crystals',
    formula: 'CuSO₄·5H₂O (s)',
    state: 'Solid',
    colorHex: '#2563eb', // Deep Blue
    defaultMassG: 5,
    pH: 5.0,
    description: 'Blue vitriol crystals with 5 water of crystallization molecules.',
    category: 'Salt',
  },
  {
    id: 'AgNO3',
    name: 'Silver Nitrate Solution',
    formula: 'AgNO₃ (aq)',
    state: 'Solution',
    colorHex: '#f8fafc',
    defaultVolumeMl: 20,
    pH: 6.0,
    concentration: '0.1 M',
    description: 'Precipitating reagent for chloride halide ions.',
    category: 'Salt',
  },
  {
    id: 'NaCl',
    name: 'Sodium Chloride Solution',
    formula: 'NaCl (aq)',
    state: 'Solution',
    colorHex: '#f1f5f9',
    defaultVolumeMl: 25,
    pH: 7.0,
    concentration: '0.5 M',
    description: 'Neutral aqueous salt of strong acid and strong base.',
    category: 'Salt',
  },
  {
    id: 'CaCO3',
    name: 'Calcium Carbonate (Marble Chips)',
    formula: 'CaCO₃ (s)',
    state: 'Solid',
    colorHex: '#e2e8f0',
    defaultMassG: 5,
    pH: 8.5,
    description: 'Insoluble white carbonate. Reacts vigorously with acids to liberate CO₂ gas.',
    category: 'Carbonate',
  },
  {
    id: 'NaHCO3',
    name: 'Sodium Bicarbonate (Baking Soda)',
    formula: 'NaHCO₃ (s)',
    state: 'Solid',
    colorHex: '#ffffff',
    defaultMassG: 5,
    pH: 8.4,
    description: 'Mild basic salt. Decomposes on heating to release carbon dioxide.',
    category: 'Carbonate',
  },
  // Metals
  {
    id: 'Zn',
    name: 'Zinc Granules',
    formula: 'Zn (s)',
    state: 'Solid',
    colorHex: '#94a3b8',
    defaultMassG: 3,
    pH: 7.0,
    description: 'Silvery-grey reactive metal. Displaces hydrogen from dilute acids.',
    category: 'Metal',
  },
  {
    id: 'Fe',
    name: 'Iron Filings / Clean Iron Nail',
    formula: 'Fe (s)',
    state: 'Solid',
    colorHex: '#475569',
    defaultMassG: 4,
    pH: 7.0,
    description: 'Transition metal more reactive than copper in the reactivity series.',
    category: 'Metal',
  },
  {
    id: 'Mg',
    name: 'Magnesium Ribbon',
    formula: 'Mg (s)',
    state: 'Solid',
    colorHex: '#cbd5e1',
    defaultMassG: 2,
    pH: 7.0,
    description: 'Highly electropositive reactive alkaline earth metal.',
    category: 'Metal',
  },
  // Indicators
  {
    id: 'Phenolphthalein',
    name: 'Phenolphthalein Indicator',
    formula: 'C₂₀H₁₄O₄ (ind)',
    state: 'Indicator',
    colorHex: '#f43f5e',
    defaultVolumeMl: 2,
    pH: 7.0,
    description: 'Acid-base indicator: Colorless below pH 8.2, brilliant magenta/pink above pH 8.2.',
    category: 'Indicator',
  },
  {
    id: 'Universal_Indicator',
    name: 'Universal Indicator Solution',
    formula: 'UI (ind)',
    state: 'Indicator',
    colorHex: '#22c55e',
    defaultVolumeMl: 2,
    pH: 7.0,
    description: 'Wide-spectrum indicator: Red (pH 1-3) -> Yellow (pH 5) -> Green (pH 7) -> Blue/Purple (pH 10-14).',
    category: 'Indicator',
  },
  {
    id: 'Methyl_Orange',
    name: 'Methyl Orange Indicator',
    formula: 'C₁₄H₁₄N₃NaO₃S',
    state: 'Indicator',
    colorHex: '#f97316',
    defaultVolumeMl: 2,
    pH: 7.0,
    description: 'Red in strongly acidic medium (pH < 3.1) and yellow in neutral/basic medium.',
    category: 'Indicator',
  },
];

// ============================================================================
// PRESET CBSE LAB EXPERIMENTS (NCERT BOARD SYLLABUS)
// ============================================================================

export const PRESET_EXPERIMENTS: PresetExperiment[] = [
  {
    id: 'acid_base_titration',
    title: 'Acid-Base Titration & Neutralization',
    chapter: 'Class 10: Acids, Bases and Salts',
    badge: 'Core Board Practical',
    difficulty: 'Class 10 Board Core',
    description: 'Observe exact stoichiometric neutralization of Hydrochloric Acid by Sodium Hydroxide using Phenolphthalein indicator.',
    aim: 'To observe the neutralization reaction between dilute HCl and dilute NaOH with pH tracking and color change.',
    setupSummary: 'Beaker with 25 mL dilute HCl + 2 drops Phenolphthalein (colorless), then titrated by adding 25 mL NaOH.',
    requiredEquipment: ['beaker_250', 'cylinder_100'],
    requiredChemicals: ['HCl', 'NaOH', 'Phenolphthalein'],
    balancedEquation: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l) + Heat (ΔH = -57.3 kJ/mol)',
    typeOfReaction: 'Exothermic Neutralization Reaction',
    expectedObservations: [
      'Solution initially remains completely colorless in acidic HCl.',
      'As NaOH reaches equivalence point (pH > 8.2), solution flashes into a vivid persistent magenta pink.',
      'Digital thermometer registers an exothermic temperature rise of +5°C to +8°C.',
      'pH meter rises smoothly from pH 1.0 to neutral pH 7.0 and past pH 10.0.'
    ],
    keyConcept: 'Neutralization occurs when H⁺(aq) ions from acid combine with OH⁻(aq) ions from base to form unionized H₂O.',
    initialContainers: [
      {
        type: 'beaker_250',
        name: 'Acid Titration Flask',
        chemicals: [
          { id: 'HCl', amount: 25 },
          { id: 'Phenolphthalein', amount: 2 },
        ],
      },
      {
        type: 'cylinder_100',
        name: 'NaOH Dispenser',
        chemicals: [{ id: 'NaOH', amount: 30 }],
      },
    ],
  },
  {
    id: 'single_displacement_fe_cuso4',
    title: 'Single Displacement: Iron & Copper Sulfate',
    chapter: 'Class 10: Chemical Reactions & Equations',
    badge: 'NCERT Activity 1.9',
    difficulty: 'Class 10 Board Core',
    description: 'Dip an Iron nail into blue Copper(II) Sulfate solution to witness single displacement governed by the metal reactivity series.',
    aim: 'To show that a more reactive metal (Iron) displaces a less reactive metal (Copper) from its aqueous salt solution.',
    setupSummary: 'Beaker with 50 mL blue CuSO₄ solution and Iron filings/nail.',
    requiredEquipment: ['beaker_100', 'test_tube'],
    requiredChemicals: ['CuSO4', 'Fe'],
    balancedEquation: 'Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓',
    typeOfReaction: 'Single Metal Displacement & Redox Reaction',
    expectedObservations: [
      'Characteristic deep sky-blue color of CuSO₄ gradually fades and turns pale light-green (due to Fe²⁺ ions).',
      'A reddish-brown shining deposit of elemental metallic Copper coats the iron surface and settles.',
      'Iron is oxidised (Fe → Fe²⁺ + 2e⁻) while copper ions are reduced (Cu²⁺ + 2e⁻ → Cu).'
    ],
    keyConcept: 'Iron is placed above Copper in the electrochemical reactivity series (K > Na > Ca > Mg > Al > Zn > Fe > Pb > [H] > Cu > Ag > Au).',
    initialContainers: [
      {
        type: 'beaker_100',
        name: 'Reaction Beaker',
        chemicals: [
          { id: 'CuSO4', amount: 40 },
          { id: 'Fe', amount: 3 },
        ],
      },
    ],
  },
  {
    id: 'action_acid_metals_zn_hcl',
    title: 'Action of Dilute Acid on Metals (Zn + HCl)',
    chapter: 'Class 10: Acids, Bases & Metals',
    badge: 'NCERT Activity 2.3',
    difficulty: 'Class 10 Board Core',
    description: 'React Zinc granules with dilute Hydrochloric Acid and test the evolved combustible Hydrogen gas.',
    aim: 'To demonstrate the evolution of Hydrogen gas when active metals react with mineral acids.',
    setupSummary: 'Conical Flask containing 5g Zinc granules, add 30 mL dilute HCl.',
    requiredEquipment: ['flask_250', 'test_tube'],
    requiredChemicals: ['Zn', 'HCl'],
    balancedEquation: 'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)↑ + Heat',
    typeOfReaction: 'Single Displacement & Gas Evolution',
    expectedObservations: [
      'Rapid, vigorous effervescence and streaming bubble streams of colorless Hydrogen gas.',
      'The reaction vessel becomes warm to the touch (exothermic temperature jump to 45°C - 55°C).',
      'Hydrogen gas burns with a characteristic "pop" sound when brought near a flame.'
    ],
    keyConcept: 'Metals above Hydrogen in reactivity series liberate H₂ gas upon reacting with non-oxidizing dilute mineral acids.',
    initialContainers: [
      {
        type: 'flask_250',
        name: 'Hydrogen Generator Flask',
        chemicals: [
          { id: 'Zn', amount: 4 },
          { id: 'HCl', amount: 35 },
        ],
      },
    ],
  },
  {
    id: 'precipitation_agcl',
    title: 'Double Displacement & Precipitation (AgCl)',
    chapter: 'Class 10: Types of Chemical Reactions',
    badge: 'NCERT Activity 1.10',
    difficulty: 'Class 10 Board Core',
    description: 'Mix aqueous Silver Nitrate and Sodium Chloride to precipitate insoluble Silver Chloride curds instantaneously.',
    aim: 'To observe double decomposition/displacement resulting in an insoluble precipitate.',
    setupSummary: 'Test Tube A with AgNO₃ (aq) and Test Tube B with NaCl (aq). Pour together to observe instant white precipitate.',
    requiredEquipment: ['test_tube', 'beaker_100'],
    requiredChemicals: ['AgNO3', 'NaCl'],
    balancedEquation: 'AgNO₃(aq) + NaCl(aq) → AgCl(s)↓ (Curdy White Precipitate) + NaNO₃(aq)',
    typeOfReaction: 'Double Displacement Precipitation Reaction',
    expectedObservations: [
      'Immediate formation of dense, curdy milk-white precipitate of Silver Chloride (AgCl).',
      'No significant temperature change (nearly athermic ionic precipitation).',
      'The precipitate slowly settles to the bottom leaving clear aqueous NaNO₃ supernatant.'
    ],
    keyConcept: 'Insoluble ionic lattices precipitate when ion concentration exceeds solubility product Ksp (Ag⁺ + Cl⁻ → AgCl↓).',
    initialContainers: [
      {
        type: 'test_tube',
        name: 'Silver Nitrate Tube',
        chemicals: [{ id: 'AgNO3', amount: 15 }],
      },
      {
        type: 'test_tube',
        name: 'Sodium Chloride Tube',
        chemicals: [{ id: 'NaCl', amount: 15 }],
      },
    ],
  },
  {
    id: 'carbonate_reaction_co2',
    title: 'Action of Acid on Carbonates (CaCO₃ + HCl)',
    chapter: 'Class 10: Acids and Bases',
    badge: 'NCERT Activity 2.5',
    difficulty: 'Class 10 Board Core',
    description: 'React marble chips with dilute hydrochloric acid to produce brisk effervescence of Carbon Dioxide gas.',
    aim: 'To observe the liberation of CO₂ gas and verify it with limewater testing.',
    setupSummary: 'Conical flask with CaCO₃ marble chips and dilute HCl, with a second tube of limewater.',
    requiredEquipment: ['flask_250', 'test_tube'],
    requiredChemicals: ['CaCO3', 'HCl', 'CaOH2'],
    balancedEquation: 'CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)↑',
    typeOfReaction: 'Carbonate Acidolysis & Gas Evolution',
    expectedObservations: [
      'Brisk effervescence with rapid evolution of odorless, colorless CO₂ gas.',
      'Passing CO₂ through clear limewater [Ca(OH)₂] turns it milky white due to CaCO₃ precipitate formation.',
      'Marble chips dissolve gradually as soluble Calcium Chloride (CaCl₂) is formed.'
    ],
    keyConcept: 'Metal Carbonate + Acid → Metal Salt + Carbon Dioxide gas + Water.',
    initialContainers: [
      {
        type: 'flask_250',
        name: 'Carbonate Generator',
        chemicals: [
          { id: 'CaCO3', amount: 5 },
          { id: 'HCl', amount: 30 },
        ],
      },
      {
        type: 'test_tube',
        name: 'Limewater Test Tube',
        chemicals: [{ id: 'CaOH2', amount: 20 }],
      },
    ],
  },
  {
    id: 'thermal_decomposition_cuso4',
    title: 'Thermal Decomposition & Water of Crystallization',
    chapter: 'Class 10: Plaster of Paris & Salts',
    badge: 'NCERT Activity 2.15',
    difficulty: 'Class 10 Board Core',
    description: 'Heat blue crystals of hydrated Copper Sulfate over a Bunsen Burner to evaporate water of crystallization.',
    aim: 'To demonstrate the removal of water of crystallization upon heating hydrated salts.',
    setupSummary: 'Test tube with blue CuSO₄·5H₂O crystals placed directly over the Bunsen Burner.',
    requiredEquipment: ['test_tube', 'bunsen_burner'],
    requiredChemicals: ['CuSO4_solid', 'H2O'],
    balancedEquation: 'CuSO₄·5H₂O(s) [Blue] ──(Heat)──> CuSO₄(s) [Anhydrous White] + 5H₂O(g)↑',
    typeOfReaction: 'Thermal Decomposition & Dehydration',
    expectedObservations: [
      'Vivid blue crystalline copper sulfate turns into fine, chalky white anhydrous powder.',
      'Water droplets condense on the cooler upper inner walls of the test tube.',
      'Adding a few drops of water back restores the brilliant sky-blue color immediately (reversible hydration)!'
    ],
    keyConcept: 'Water of crystallization is the fixed number of water molecules chemically bonded in one formula unit of a salt.',
    initialContainers: [
      {
        type: 'test_tube',
        name: 'Heating Tube',
        chemicals: [{ id: 'CuSO4_solid', amount: 4 }],
      },
    ],
  },
  {
    id: 'ph_universal_indicator_testing',
    title: 'pH Universal Indicator Testing Spectrum',
    chapter: 'Class 10: Importance of pH in Everyday Life',
    badge: 'NCERT Activity 2.2',
    difficulty: 'Class 10 Board Core',
    description: 'Test a variety of acids, neutral water, and strong alkalis with Universal Indicator to observe the 1-14 rainbow spectrum.',
    aim: 'To determine the pH and acidic/basic nature of solutions using universal indicator scale.',
    setupSummary: '3 Test tubes: Acid (HCl), Neutral (H₂O), and Alkali (NaOH), all tested with Universal Indicator.',
    requiredEquipment: ['test_tube', 'beaker_100'],
    requiredChemicals: ['HCl', 'H2O', 'NaOH', 'Universal_Indicator'],
    balancedEquation: 'Universal Indicator Spectrum: pH 1 (Red) ──> pH 7 (Green) ──> pH 14 (Purple/Violet)',
    typeOfReaction: 'Colorimetric pH Estimation',
    expectedObservations: [
      'HCl tube with UI turns intense Cherry Red (pH 1.0 - strong acid).',
      'Distilled water tube with UI turns Bright Grass Green (pH 7.0 - neutral).',
      'NaOH tube with UI turns Deep Royal Violet/Purple (pH 13.5 - strong base).'
    ],
    keyConcept: 'pH = -log₁₀[H⁺]. Acidic solutions have pH < 7, neutral pH = 7, alkaline solutions have pH > 7.',
    initialContainers: [
      {
        type: 'test_tube',
        name: 'Acid Tube (pH 1)',
        chemicals: [
          { id: 'HCl', amount: 20 },
          { id: 'Universal_Indicator', amount: 2 },
        ],
      },
      {
        type: 'test_tube',
        name: 'Neutral Tube (pH 7)',
        chemicals: [
          { id: 'H2O', amount: 20 },
          { id: 'Universal_Indicator', amount: 2 },
        ],
      },
      {
        type: 'test_tube',
        name: 'Base Tube (pH 14)',
        chemicals: [
          { id: 'NaOH', amount: 20 },
          { id: 'Universal_Indicator', amount: 2 },
        ],
      },
    ],
  },
];

// ============================================================================
// MAIN COMPONENT: VirtualChemLab
// ============================================================================

interface VirtualChemLabProps {
  onClose: () => void;
  selectedGrade?: string;
  selectedSubject?: string;
  onSaveToNotes?: (title: string, content: string, subject: string, grade?: string) => void;
}

export const VirtualChemLab: React.FC<VirtualChemLabProps> = ({
  onClose,
  selectedGrade = 'Class 10',
  selectedSubject = 'Chemistry',
  onSaveToNotes,
}) => {
  // State: Containers on Workbench
  const [containers, setContainers] = useState<WorkbenchContainer[]>([]);
  const [selectedContainerId, setSelectedContainerId] = useState<string | null>(null);

  // State: Bunsen Burner
  const [burnerState, setBurnerState] = useState<'off' | 'low' | 'high'>('off');
  const [burnerContainerId, setBurnerContainerId] = useState<string | null>(null);

  // State: Selected active tool / sensor
  const [activeSensor, setActiveSensor] = useState<'none' | 'thermometer' | 'ph_meter' | 'stirrer' | 'pipette'>('none');
  const [activeReagentToAdd, setActiveReagentToAdd] = useState<string | null>(null);
  const [addAmount, setAddAmount] = useState<number>(20);

  // State: Selected Preset Experiment
  const [activePreset, setActivePreset] = useState<PresetExperiment | null>(null);

  // Audio & Safety
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [safetyGogglesOn, setSafetyGogglesOn] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'workbench' | 'presets' | 'observations' | 'theory'>('workbench');

  // Logs and Observation Notebook
  const [observationLogs, setObservationLogs] = useState<Array<{ id: string; time: string; text: string; type: 'info' | 'reaction' | 'warning' | 'temp' }>>([
    {
      id: 'log-0',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: 'Virtual Chemistry Laboratory initialized. Safety protocols verified.',
      type: 'info',
    },
  ]);

  // Audio Synthesis for laboratory sound effects (fizz, bubble, burner, pop)
  const playLabSound = (type: 'bubble' | 'fizz' | 'burn' | 'clink' | 'success') => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      if (type === 'bubble' || type === 'fizz') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type === 'bubble' ? 'sine' : 'sawtooth';
        osc.frequency.setValueAtTime(type === 'bubble' ? 440 : 800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(type === 'bubble' ? 880 : 200, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === 'clink') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.18);
      } else if (type === 'success') {
        confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 } });
      }
    } catch {}
  };

  // Add Log Helper
  const addLog = (text: string, type: 'info' | 'reaction' | 'warning' | 'temp' = 'info') => {
    setObservationLogs((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        text,
        type,
      },
      ...prev.slice(0, 40),
    ]);
  };

  // ============================================================================
  // REACTION ENGINE: Evaluates container contents and computes physical & chemical states
  // ============================================================================

  const evaluateContainer = (c: WorkbenchContainer): WorkbenchContainer => {
    const reagentMap = new Map<string, number>();
    c.contents.forEach((item) => {
      reagentMap.set(item.reagentId, (reagentMap.get(item.reagentId) || 0) + item.amount);
    });

    const updated = { ...c };
    const observations: string[] = [];

    // Calculate total volume
    let totalVol = 0;
    c.contents.forEach((it) => {
      if (it.state !== 'Solid') totalVol += it.amount;
    });
    updated.totalVolumeMl = totalVol;

    // Detect Indicators present
    const hasPhenol = reagentMap.has('Phenolphthalein');
    const hasUI = reagentMap.has('Universal_Indicator');
    const hasMethylOrange = reagentMap.has('Methyl_Orange');

    // Default neutral color & pH
    let calcPh = 7.0;
    let baseColor = '#e0f2fe'; // subtle water tint

    // 1. REACTION: HCl + NaOH (Acid-Base Titration)
    if (reagentMap.has('HCl') && reagentMap.has('NaOH')) {
      const hclAmount = reagentMap.get('HCl')!;
      const naohAmount = reagentMap.get('NaOH')!;

      if (Math.abs(hclAmount - naohAmount) < 2) {
        calcPh = 7.0;
        baseColor = '#f8fafc';
        updated.temperatureC = Math.max(updated.temperatureC, 32);
        observations.push('Neutralization complete! Equivalence point reached (pH = 7.0). Formed NaCl salt solution.');
      } else if (naohAmount > hclAmount) {
        calcPh = 12.5;
        baseColor = '#e0e7ff';
        updated.temperatureC = Math.max(updated.temperatureC, 30);
        observations.push('Basic solution (excess NaOH). Strong alkaline pH > 12.0.');
      } else {
        calcPh = 1.5;
        baseColor = '#fef2f2';
        updated.temperatureC = Math.max(updated.temperatureC, 28);
        observations.push('Acidic solution (excess HCl). Strong mineral acid pH < 2.0.');
      }
    }
    // Pure Acid
    else if (reagentMap.has('HCl') || reagentMap.has('H2SO4')) {
      calcPh = reagentMap.has('H2SO4') ? 0.8 : 1.2;
      baseColor = '#f1f5f9';
    }
    // Pure Base
    else if (reagentMap.has('NaOH') || reagentMap.has('CaOH2') || reagentMap.has('NH4OH')) {
      calcPh = reagentMap.has('NaOH') ? 13.5 : (reagentMap.has('CaOH2') ? 12.0 : 10.8);
      baseColor = '#ede9fe';
    }

    // 2. REACTION: Fe + CuSO4 (Single Displacement)
    if (reagentMap.has('Fe') && reagentMap.has('CuSO4')) {
      baseColor = '#bbf7d0'; // Pale Light Green (FeSO4)
      updated.precipitate = {
        name: 'Metallic Copper Deposit',
        formula: 'Cu (s)',
        color: '#b45309', // Reddish Brown
        amount: 3,
      };
      observations.push('Displacement: Blue CuSO₄ turned pale green (FeSO₄) with reddish-brown copper deposit on iron!');
    } else if (reagentMap.has('CuSO4')) {
      baseColor = '#0284c7'; // Bright Sky Blue
    }

    // 3. REACTION: Zn + HCl (Hydrogen Gas Evolution)
    if (reagentMap.has('Zn') && reagentMap.has('HCl')) {
      updated.gasEvolution = {
        gasName: 'Hydrogen Gas',
        formula: 'H₂ (g)',
        active: true,
        vigor: 'vigorous',
      };
      updated.temperatureC = Math.max(updated.temperatureC, 42);
      observations.push('Rapid vigorous effervescence: H₂ gas evolving violently! Exothermic temperature rise to ~45°C.');
    } else if (reagentMap.has('Mg') && reagentMap.has('HCl')) {
      updated.gasEvolution = {
        gasName: 'Hydrogen Gas',
        formula: 'H₂ (g)',
        active: true,
        vigor: 'explosive',
      };
      updated.temperatureC = Math.max(updated.temperatureC, 56);
      observations.push('Furious effervescence: Magnesium reacting rapidly with acid to liberate H₂ gas!');
    } else if (reagentMap.has('CaCO3') && (reagentMap.has('HCl') || reagentMap.has('H2SO4') || reagentMap.has('CH3COOH'))) {
      // 4. REACTION: Carbonate + Acid (CO2 gas)
      updated.gasEvolution = {
        gasName: 'Carbon Dioxide',
        formula: 'CO₂ (g)',
        active: true,
        vigor: 'vigorous',
      };
      observations.push('Brisk effervescence of CO₂ gas from carbonate acidolysis!');
    } else {
      updated.gasEvolution = null;
    }

    // 5. REACTION: Double Displacement / Precipitation (AgNO3 + NaCl)
    if (reagentMap.has('AgNO3') && reagentMap.has('NaCl')) {
      baseColor = '#f8fafc';
      updated.precipitate = {
        name: 'Silver Chloride Curd Precipitate',
        formula: 'AgCl (s)↓',
        color: '#ffffff',
        amount: 5,
      };
      observations.push('Double Displacement: Instantaneous dense curd-white AgCl precipitate formed!');
    }

    // 6. REACTION: CuSO4 + NaOH -> Cu(OH)2 Blue Precipitate
    if (reagentMap.has('CuSO4') && reagentMap.has('NaOH')) {
      baseColor = '#bae6fd';
      updated.precipitate = {
        name: 'Copper(II) Hydroxide Gelatinous Precipitate',
        formula: 'Cu(OH)₂ (s)↓',
        color: '#0369a1', // Royal Blue ppt
        amount: 4,
      };
      observations.push('Precipitation: Pale blue gelatinous Cu(OH)₂ precipitate formed in alkaline medium.');
    }

    // 7. HEATING & BUNSEN BURNER EFFECTS
    if (updated.isOnBurner && burnerState !== 'off') {
      const heatRate = burnerState === 'high' ? 12 : 6;
      updated.temperatureC = Math.min(120, updated.temperatureC + heatRate);

      if (updated.temperatureC >= 98 && updated.totalVolumeMl > 0) {
        updated.isBoiling = true;
        observations.push('Solution boiling vigorously at 100°C! Water vapor steam evolving.');
      }

      if (reagentMap.has('CuSO4_solid') && updated.temperatureC > 80) {
        baseColor = '#f8fafc'; // White anhydrous CuSO4
        observations.push('Thermal Dehydration: Blue CuSO₄·5H₂O crystals lost water of crystallization, turning chalky white!');
      }
    } else if (!updated.isOnBurner) {
      // Passive cooling towards room temp 25°C
      if (updated.temperatureC > 25) {
        updated.temperatureC = Math.max(25, updated.temperatureC - 2);
      }
      updated.isBoiling = false;
    }

    // INDICATOR COLOR OVERRIDES
    if (hasPhenol) {
      updated.indicatorActive = 'Phenolphthalein';
      if (calcPh > 8.2) {
        baseColor = '#ec4899'; // Bright Magenta Pink in basic medium
      } else {
        baseColor = '#f8fafc'; // Colorless in acidic / neutral
      }
    } else if (hasUI) {
      updated.indicatorActive = 'Universal Indicator';
      if (calcPh < 3) baseColor = '#ef4444'; // Red
      else if (calcPh < 6) baseColor = '#f97316'; // Orange/Yellow
      else if (calcPh < 8) baseColor = '#22c55e'; // Green
      else if (calcPh < 11) baseColor = '#3b82f6'; // Blue
      else baseColor = '#6d89e5'; // Purple / Violet
    } else if (hasMethylOrange) {
      updated.indicatorActive = 'Methyl Orange';
      baseColor = calcPh < 3.5 ? '#ef4444' : '#eab308';
    }

    updated.currentPh = Number(calcPh.toFixed(1));
    updated.solutionColor = baseColor;
    updated.observations = observations;

    return updated;
  };

  // Auto-tick reaction engine timer for heat & physics
  useEffect(() => {
    const timer = setInterval(() => {
      setContainers((prev) =>
        prev.map((c) => {
          return evaluateContainer(c);
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [burnerState]);

  // Load Preset Experiment
  const loadPresetExperiment = (preset: PresetExperiment) => {
    setActivePreset(preset);
    setBurnerState('off');
    setBurnerContainerId(null);

    const newContainers: WorkbenchContainer[] = preset.initialContainers.map((ic, idx) => {
      const equipInfo = getEquipmentInfo(ic.type);
      const builtContents = ic.chemicals.map((chem) => {
        const r = CHEMICAL_REAGENTS.find((reg) => reg.id === chem.id)!;
        return {
          reagentId: r.id,
          name: r.name,
          formula: r.formula,
          amount: chem.amount,
          state: r.state,
          colorHex: r.colorHex,
          pH: r.pH,
        };
      });

      const initialContainer: WorkbenchContainer = {
        id: `cont-${Date.now()}-${idx}`,
        name: ic.name,
        type: ic.type,
        capacityMl: equipInfo.capacity,
        x: 120 + idx * 240,
        y: 180,
        contents: builtContents,
        totalVolumeMl: 0,
        temperatureC: 25,
        currentPh: 7.0,
        solutionColor: '#e0f2fe',
        precipitate: null,
        gasEvolution: null,
        isOnBurner: false,
        isBoiling: false,
        indicatorActive: null,
        observations: [],
      };

      return evaluateContainer(initialContainer);
    });

    setContainers(newContainers);
    setSelectedContainerId(newContainers[0]?.id || null);
    addLog(`Loaded preset experiment: "${preset.title}". Equipment & reagents placed on workbench.`, 'info');
    playLabSound('clink');
    setActiveTab('workbench');
  };

  // Add Equipment to Workbench
  const addEquipmentToWorkbench = (type: EquipmentType) => {
    if (type === 'bunsen_burner') {
      setBurnerState((prev) => (prev === 'off' ? 'high' : 'off'));
      addLog(`Bunsen burner toggled ${burnerState === 'off' ? 'ON (High Flame)' : 'OFF'}.`, 'temp');
      playLabSound('burn');
      return;
    }

    const info = getEquipmentInfo(type);
    const newId = `cont-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
    const newContainer: WorkbenchContainer = {
      id: newId,
      name: `${info.name} ${containers.length + 1}`,
      type,
      capacityMl: info.capacity,
      x: 100 + (containers.length % 4) * 180,
      y: 150,
      contents: [],
      totalVolumeMl: 0,
      temperatureC: 25,
      currentPh: 7.0,
      solutionColor: '#e2e8f0',
      precipitate: null,
      gasEvolution: null,
      isOnBurner: false,
      isBoiling: false,
      indicatorActive: null,
      observations: [],
    };

    setContainers((prev) => [...prev, newContainer]);
    setSelectedContainerId(newId);
    addLog(`Placed ${info.name} on workbench.`, 'info');
    playLabSound('clink');
  };

  // Add Chemical Reagent into Selected Container
  const addReagentToSelected = (reagentId: string, amountOverride?: number) => {
    if (!selectedContainerId) {
      if (containers.length > 0) {
        setSelectedContainerId(containers[0].id);
      } else {
        showToast('Please drag or add a container (Beaker or Test Tube) to the workbench first!', 'info');
        return;
      }
    }

    const targetId = selectedContainerId || containers[0]?.id;
    const r = CHEMICAL_REAGENTS.find((reg) => reg.id === reagentId);
    if (!r) return;

    const amount = amountOverride || addAmount || (r.state === 'Solid' ? 3 : 20);

    setContainers((prev) =>
      prev.map((c) => {
        if (c.id !== targetId) return c;

        const existingIdx = c.contents.findIndex((it) => it.reagentId === r.id);
        let nextContents = [...c.contents];
        if (existingIdx >= 0) {
          nextContents[existingIdx] = {
            ...nextContents[existingIdx],
            amount: nextContents[existingIdx].amount + amount,
          };
        } else {
          nextContents.push({
            reagentId: r.id,
            name: r.name,
            formula: r.formula,
            amount,
            state: r.state,
            colorHex: r.colorHex,
            pH: r.pH,
          });
        }

        const updated = evaluateContainer({
          ...c,
          contents: nextContents,
        });

        return updated;
      })
    );

    addLog(`Added ${amount} ${r.state === 'Solid' ? 'g' : 'mL'} of ${r.name} (${r.formula}) into container.`, 'reaction');
    playLabSound('bubble');
  };

  // Pour from one container into another
  const pourContents = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    const source = containers.find((c) => c.id === sourceId);
    const target = containers.find((c) => c.id === targetId);
    if (!source || !target || source.contents.length === 0) return;

    setContainers((prev) =>
      prev.map((c) => {
        if (c.id === sourceId) {
          return evaluateContainer({
            ...c,
            contents: [],
            totalVolumeMl: 0,
            precipitate: null,
            gasEvolution: null,
            temperatureC: 25,
            currentPh: 7.0,
            solutionColor: '#e2e8f0',
          });
        }
        if (c.id === targetId) {
          const mergedContents = [...c.contents];
          source.contents.forEach((srcItem) => {
            const idx = mergedContents.findIndex((m) => m.reagentId === srcItem.reagentId);
            if (idx >= 0) {
              mergedContents[idx] = {
                ...mergedContents[idx],
                amount: mergedContents[idx].amount + srcItem.amount,
              };
            } else {
              mergedContents.push({ ...srcItem });
            }
          });

          return evaluateContainer({
            ...c,
            contents: mergedContents,
          });
        }
        return c;
      })
    );

    addLog(`Poured all contents from ${source.name} into ${target.name}.`, 'reaction');
    playLabSound('bubble');
  };

  // Toggle container on Bunsen Burner
  const toggleBurnerMount = (containerId: string) => {
    setContainers((prev) =>
      prev.map((c) => {
        if (c.id === containerId) {
          const nextIsOn = !c.isOnBurner;
          if (nextIsOn) {
            setBurnerContainerId(containerId);
            if (burnerState === 'off') setBurnerState('high');
            addLog(`Placed ${c.name} directly over Bunsen Burner flame.`, 'temp');
          } else {
            setBurnerContainerId(null);
            addLog(`Removed ${c.name} from Bunsen Burner.`, 'info');
          }
          return evaluateContainer({ ...c, isOnBurner: nextIsOn });
        } else {
          return { ...c, isOnBurner: false };
        }
      })
    );
    playLabSound('burn');
  };

  // Clean / Empty container
  const emptyContainer = (containerId: string) => {
    setContainers((prev) =>
      prev.map((c) => {
        if (c.id !== containerId) return c;
        return evaluateContainer({
          ...c,
          contents: [],
          totalVolumeMl: 0,
          precipitate: null,
          gasEvolution: null,
          temperatureC: 25,
          currentPh: 7.0,
          solutionColor: '#e2e8f0',
        });
      })
    );
    addLog(`Cleaned and washed container.`, 'info');
    playLabSound('clink');
  };

  // Remove container from workbench
  const removeContainer = (containerId: string) => {
    setContainers((prev) => prev.filter((c) => c.id !== containerId));
    if (selectedContainerId === containerId) {
      setSelectedContainerId(null);
    }
    if (burnerContainerId === containerId) {
      setBurnerContainerId(null);
    }
  };

  // Reset entire Workbench
  const resetWorkbench = () => {
    setContainers([]);
    setSelectedContainerId(null);
    setBurnerState('off');
    setBurnerContainerId(null);
    setActivePreset(null);
    addLog(`Workbench cleared. New fresh apparatus ready.`, 'info');
    playLabSound('clink');
  };

  // Save observation to student notes
  const handleSaveToNotes = () => {
    if (!onSaveToNotes) return;
    const title = activePreset ? `Lab Report: ${activePreset.title}` : 'Virtual Chemistry Lab Experiment Notes';
    const content = `### 🧪 ${title}\n**Subject:** Chemistry (${selectedGrade})\n` +
      `**Date:** ${new Date().toLocaleDateString('en-IN')}\n\n` +
      (activePreset ? `#### 🎯 Aim & Principle:\n${activePreset.aim}\n\n**Balanced Equation:**\n\`${activePreset.balancedEquation}\`\n\n` : '') +
      `#### 🔬 Workbench Observations Log:\n` +
      observationLogs.map((l) => `- [${l.time}] ${l.text}`).join('\n') +
      `\n\n#### 📌 Key Scientific Conclusion:\n` +
      (activePreset ? activePreset.keyConcept : 'Chemical transformations demonstrate conservation of mass and stoichiometric charge balance.');

    onSaveToNotes(title, content, 'Chemistry', selectedGrade);
    playLabSound('success');
    showToast('Lab Report saved directly into your Student Study Notes!', 'success');
  };

  const selectedContainer = containers.find((c) => c.id === selectedContainerId) || containers[0] || null;

  return (
    <div className="fixed inset-0 z-50 bg-[#040712] text-white flex flex-col overflow-hidden select-none font-sans">
      {/* 1. TOP NAVIGATION & LAB HEADER */}
      <header className="bg-gradient-to-r from-[#0a122a] via-[#0f1a3e] to-[#080e22] border-b border-indigo-500/30 px-4 py-2.5 flex items-center justify-between shrink-0 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-pink-500 to-purple-500 p-0.5 shadow-lg flex items-center justify-center">
            <div className="w-full h-full bg-[#080f24] rounded-[10px] flex items-center justify-center">
              <FlaskConical className="text-pink-400 animate-pulse" size={22} />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-pink-300 bg-pink-950/80 px-2 py-0.5 rounded-full border border-pink-500/40">
                Interactive Simulator
              </span>
              <span className="text-[10px] text-indigo-300 font-semibold bg-indigo-950/60 px-2 py-0.5 rounded-full border border-indigo-500/30">
                CBSE {selectedGrade} Chemistry
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center space-x-2">
              <span>MyChemLab Virtual Chemistry Simulator</span>
            </h1>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="hidden md:flex items-center bg-[#060c1f] border border-indigo-500/30 rounded-xl p-1 space-x-1">
          <button
            onClick={() => setActiveTab('workbench')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'workbench' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md' : 'text-indigo-300 hover:text-white'
            }`}
          >
            <FlaskConical size={14} />
            <span>Interactive Workbench</span>
          </button>
          <button
            onClick={() => setActiveTab('presets')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'presets' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md' : 'text-indigo-300 hover:text-white'
            }`}
          >
            <Sparkles size={14} />
            <span>NCERT Board Presets</span>
          </button>
          <button
            onClick={() => setActiveTab('observations')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'observations' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md' : 'text-indigo-300 hover:text-white'
            }`}
          >
            <FileText size={14} />
            <span>Observation Log ({observationLogs.length})</span>
          </button>
        </div>

        {/* Controls Toolbar */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSafetyGogglesOn((prev) => !prev)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold transition flex items-center space-x-1.5 ${
              safetyGogglesOn ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300' : 'bg-rose-950/80 border-rose-500/50 text-rose-300'
            }`}
            title="Toggle Safety Goggles Protocol"
          >
            <ShieldCheck size={14} />
            <span className="hidden sm:inline">{safetyGogglesOn ? 'Goggles ON' : 'Goggles OFF'}</span>
          </button>

          <button
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="p-2 bg-[#101936] hover:bg-indigo-900 border border-indigo-500/40 rounded-xl text-indigo-300 hover:text-white transition"
            title={soundEnabled ? 'Mute Sounds' : 'Enable Lab Sounds'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            onClick={resetWorkbench}
            className="p-2 bg-[#101936] hover:bg-rose-900/60 border border-indigo-500/40 rounded-xl text-indigo-300 hover:text-rose-200 transition"
            title="Reset & Clear Workbench"
          >
            <RotateCcw size={16} />
          </button>

          {onSaveToNotes && (
            <button
              onClick={handleSaveToNotes}
              className="hidden sm:flex bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs px-3 py-2 rounded-xl shadow-lg transition items-center space-x-1.5"
            >
              <BookOpen size={14} />
              <span>Save Report</span>
            </button>
          )}

          <button
            onClick={onClose}
            className="p-2 bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 rounded-xl text-rose-200 hover:text-white transition"
            title="Exit Lab"
          >
            <X size={18} />
          </button>
        </div>
      </header>

      {/* 2. ACTIVE EXPERIMENT BANNER */}
      {activePreset && (
        <div className="bg-gradient-to-r from-[#111c41] via-[#19285c] to-[#0d1634] border-b border-pink-500/40 px-4 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
          <div className="flex items-center space-x-3">
            <span className="bg-pink-600/30 text-pink-300 border border-pink-500/50 text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase">
              {activePreset.badge}
            </span>
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-white">{activePreset.title}</h2>
              <p className="text-[11px] text-indigo-200 truncate max-w-xl font-mono">{activePreset.balancedEquation}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('theory')}
              className="text-xs bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 px-2.5 py-1 rounded-lg border border-indigo-500/40 font-semibold"
            >
              View Theory & NCERT Concept
            </button>
            <button
              onClick={() => setActivePreset(null)}
              className="text-xs text-indigo-400 hover:text-white p-1"
              title="Close preset banner"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* 3. MAIN WORKBENCH LAYOUT */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT PANEL: CHEMICALS SHELF & APPARATUS INVENTORY */}
        <aside className="w-72 sm:w-80 bg-[#070c1b] border-r border-indigo-500/30 flex flex-col shrink-0 overflow-hidden">
          {/* Subheader */}
          <div className="p-3 border-b border-indigo-500/20 bg-[#0b122a]">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-400 block mb-1">
              Laboratory Supply Shelf
            </span>
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => setActiveReagentToAdd(null)}
                className="flex-1 py-1.5 text-xs font-bold rounded-lg bg-indigo-950 border border-indigo-500/40 text-indigo-200 hover:text-white"
              >
                Apparatus
              </button>
              <button
                onClick={() => addEquipmentToWorkbench('beaker_250')}
                className="p-1.5 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-lg text-xs font-bold flex items-center justify-center"
                title="Quick Add 250mL Beaker"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          {/* Scrollable Inventory List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-4">
            {/* Apparatus Section */}
            <div>
              <span className="text-[11px] font-bold text-pink-300 uppercase tracking-wider block mb-2">
                Glassware & Equipment
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => addEquipmentToWorkbench('beaker_250')}
                  className="p-2.5 bg-[#0d1531] hover:bg-indigo-900/60 border border-indigo-500/30 hover:border-pink-500/50 rounded-xl text-left transition flex flex-col justify-between group"
                >
                  <div className="flex items-center justify-between">
                    <FlaskConical size={18} className="text-pink-400 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] text-indigo-300 font-mono">250mL</span>
                  </div>
                  <span className="text-xs font-bold text-white mt-1">Beaker</span>
                </button>

                <button
                  onClick={() => addEquipmentToWorkbench('flask_250')}
                  className="p-2.5 bg-[#0d1531] hover:bg-indigo-900/60 border border-indigo-500/30 hover:border-pink-500/50 rounded-xl text-left transition flex flex-col justify-between group"
                >
                  <div className="flex items-center justify-between">
                    <FlaskConical size={18} className="text-purple-400 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] text-indigo-300 font-mono">250mL</span>
                  </div>
                  <span className="text-xs font-bold text-white mt-1">Conical Flask</span>
                </button>

                <button
                  onClick={() => addEquipmentToWorkbench('test_tube')}
                  className="p-2.5 bg-[#0d1531] hover:bg-indigo-900/60 border border-indigo-500/30 hover:border-pink-500/50 rounded-xl text-left transition flex flex-col justify-between group"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-3.5 h-6 rounded-b-full border-2 border-cyan-400 bg-cyan-950/40" />
                    <span className="text-[10px] text-indigo-300 font-mono">50mL</span>
                  </div>
                  <span className="text-xs font-bold text-white mt-1">Test Tube</span>
                </button>

                <button
                  onClick={() => addEquipmentToWorkbench('bunsen_burner')}
                  className={`p-2.5 border rounded-xl text-left transition flex flex-col justify-between group ${
                    burnerState !== 'off'
                      ? 'bg-amber-950/80 border-amber-500/60 text-amber-200'
                      : 'bg-[#0d1531] hover:bg-indigo-900/60 border-indigo-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Flame size={18} className={burnerState !== 'off' ? 'text-amber-400 animate-bounce' : 'text-indigo-400'} />
                    <span className="text-[10px] font-bold uppercase">{burnerState}</span>
                  </div>
                  <span className="text-xs font-bold text-white mt-1">Bunsen Burner</span>
                </button>
              </div>
            </div>

            {/* Chemical Reagents Shelf */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-pink-300 uppercase tracking-wider">
                  Chemical Reagents Shelf
                </span>
                <span className="text-[10px] text-indigo-400">Click to add</span>
              </div>

              <div className="space-y-1.5">
                {CHEMICAL_REAGENTS.map((reagent) => (
                  <button
                    key={reagent.id}
                    onClick={() => addReagentToSelected(reagent.id)}
                    className="w-full p-2 bg-[#0d1531] hover:bg-[#15224c] border border-indigo-500/20 hover:border-pink-500/40 rounded-xl text-left transition flex items-center justify-between group"
                  >
                    <div className="flex items-center space-x-2.5">
                      <div
                        className="w-3.5 h-3.5 rounded-full border border-white/40 shadow-sm shrink-0"
                        style={{ backgroundColor: reagent.colorHex }}
                      />
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-xs font-bold text-white group-hover:text-pink-300 transition-colors">
                            {reagent.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-indigo-300 font-mono">{reagent.formula}</span>
                      </div>
                    </div>

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#080d20] text-indigo-300 border border-indigo-500/30">
                      {reagent.state}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* CENTER: WORKBENCH CANVAS & STAGE */}
        <main className="flex-1 bg-[#050915] relative flex flex-col overflow-hidden">
          {/* Workbench Grid Surface */}
          <div className="flex-1 relative overflow-auto p-6 flex items-center justify-center custom-scrollbar">
            {/* Subtle Grid Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#311068_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

            {/* Empty Workbench Guidance State */}
            {containers.length === 0 && (
              <div className="text-center space-y-4 max-w-md p-8 bg-[#0a122a]/80 border border-indigo-500/30 rounded-3xl backdrop-blur-md shadow-2xl animate-fadeIn">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-500 to-indigo-600 p-0.5 mx-auto flex items-center justify-center shadow-xl">
                  <div className="w-full h-full bg-[#070d22] rounded-[14px] flex items-center justify-center">
                    <FlaskConical size={32} className="text-pink-400" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Workbench is Clear</h3>
                  <p className="text-xs text-indigo-200 mt-1 leading-relaxed">
                    Select an apparatus from the left shelf or launch a pre-configured CBSE Board Experiment from the Presets tab!
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 justify-center pt-2">
                  <button
                    onClick={() => addEquipmentToWorkbench('beaker_250')}
                    className="px-3.5 py-2 bg-indigo-900/80 hover:bg-indigo-800 border border-indigo-500/40 rounded-xl text-xs font-bold text-white transition flex items-center space-x-1.5"
                  >
                    <Plus size={14} />
                    <span>Add 250mL Beaker</span>
                  </button>
                  <button
                    onClick={() => loadPresetExperiment(PRESET_EXPERIMENTS[0])}
                    className="px-3.5 py-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 rounded-xl text-xs font-bold text-white transition shadow-lg flex items-center space-x-1.5"
                  >
                    <Sparkles size={14} />
                    <span>Load Titration Preset</span>
                  </button>
                </div>
              </div>
            )}

            {/* Containers on Workbench Grid */}
            <div className="flex flex-wrap items-end justify-center gap-8 z-10 py-10 w-full max-w-5xl">
              {containers.map((container) => {
                const isSelected = container.id === selectedContainerId;
                const fillPercent = Math.min(100, Math.max(12, (container.totalVolumeMl / container.capacityMl) * 100));

                return (
                  <div
                    key={container.id}
                    onClick={() => setSelectedContainerId(container.id)}
                    className={`relative cursor-pointer transition-all duration-300 flex flex-col items-center group ${
                      isSelected ? 'scale-105' : 'hover:scale-102 opacity-95'
                    }`}
                  >
                    {/* Container Info Header Card */}
                    <div
                      className={`mb-3 px-3 py-1.5 rounded-xl border backdrop-blur-md text-center transition-all ${
                        isSelected
                          ? 'bg-indigo-950 border-pink-500/60 shadow-lg shadow-pink-500/10'
                          : 'bg-[#0c132b]/90 border-indigo-500/30'
                      }`}
                    >
                      <span className="text-xs font-black text-white block">{container.name}</span>
                      <div className="flex items-center space-x-2 text-[10px] font-mono text-indigo-300 mt-0.5 justify-center">
                        <span>{container.totalVolumeMl} mL</span>
                        <span>•</span>
                        <span className="text-pink-300 font-bold">pH {container.currentPh}</span>
                        <span>•</span>
                        <span className={container.temperatureC > 40 ? 'text-amber-300 font-bold' : ''}>
                          {container.temperatureC}°C
                        </span>
                      </div>
                    </div>

                    {/* Sensor Indicator Probes overlay */}
                    {activeSensor === 'thermometer' && isSelected && (
                      <div className="absolute -top-12 right-0 bg-amber-950/90 border border-amber-500/60 rounded-xl px-2.5 py-1 text-xs font-bold text-amber-200 shadow-xl flex items-center space-x-1.5 animate-bounce">
                        <Thermometer size={14} className="text-amber-400" />
                        <span>{container.temperatureC}°C ({Math.round(container.temperatureC * 1.8 + 32)}°F)</span>
                      </div>
                    )}

                    {activeSensor === 'ph_meter' && isSelected && (
                      <div className="absolute -top-12 left-0 bg-purple-950/90 border border-purple-500/60 rounded-xl px-2.5 py-1 text-xs font-bold text-purple-200 shadow-xl flex items-center space-x-1.5 animate-bounce">
                        <Activity size={14} className="text-purple-400" />
                        <span>Digital pH: {container.currentPh}</span>
                      </div>
                    )}

                    {/* Gas Bubbles Animation */}
                    {container.gasEvolution?.active && (
                      <div className="absolute -top-10 flex flex-col items-center pointer-events-none">
                        <div className="flex space-x-1">
                          <span className="w-2 h-2 rounded-full bg-cyan-300 animate-ping" />
                          <span className="w-3 h-3 rounded-full bg-cyan-200 animate-bounce" />
                          <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                        </div>
                        <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-500/40 mt-1">
                          {container.gasEvolution.formula}↑
                        </span>
                      </div>
                    )}

                    {/* Boiling Steam Animation */}
                    {container.isBoiling && (
                      <div className="absolute -top-12 flex space-x-2 pointer-events-none opacity-80">
                        <span className="w-4 h-8 rounded-full bg-white/30 blur-[2px] animate-pulse" />
                        <span className="w-5 h-10 rounded-full bg-white/40 blur-[3px] animate-bounce" />
                        <span className="w-4 h-7 rounded-full bg-white/30 blur-[2px] animate-pulse" />
                      </div>
                    )}

                    {/* Dynamic Glassware Shape (Beaker / Flask / Test Tube) */}
                    <div
                      className={`relative overflow-hidden border-2 transition-all duration-300 ${
                        container.type === 'test_tube'
                          ? 'w-14 h-44 rounded-b-full border-indigo-400/60 bg-indigo-950/30'
                          : container.type === 'flask_250'
                          ? 'w-36 h-48 [clip-path:polygon(35%_0%,65%_0%,65%_30%,100%_100%,0%_100%,35%_30%)] border-indigo-400/60 bg-indigo-950/40'
                          : 'w-36 h-44 rounded-b-2xl rounded-t-sm border-indigo-400/60 bg-indigo-950/40'
                      } ${isSelected ? 'ring-4 ring-pink-500/30 border-pink-400 shadow-2xl' : ''}`}
                    >
                      {/* Graduated Milliliter Measurement Marks */}
                      <div className="absolute left-1 top-4 bottom-4 flex flex-col justify-between pointer-events-none opacity-60">
                        <span className="w-2 h-0.5 bg-white/60" />
                        <span className="w-3.5 h-0.5 bg-white/80" />
                        <span className="w-2 h-0.5 bg-white/60" />
                        <span className="w-3.5 h-0.5 bg-white/80" />
                        <span className="w-2 h-0.5 bg-white/60" />
                      </div>

                      {/* Liquid / Solution Level */}
                      <div
                        className="absolute bottom-0 left-0 right-0 transition-all duration-700 flex flex-col justify-end"
                        style={{
                          height: `${container.contents.length === 0 ? 0 : fillPercent}%`,
                          backgroundColor: container.solutionColor,
                          opacity: 0.85,
                        }}
                      >
                        {/* Meniscus / Liquid Surface Wave */}
                        <div className="w-full h-2 bg-white/30 rounded-t-full shadow-inner animate-pulse" />

                        {/* Precipitate Solids at bottom */}
                        {container.precipitate && (
                          <div
                            className="w-full h-4 transition-all"
                            style={{ backgroundColor: container.precipitate.color }}
                            title={container.precipitate.name}
                          />
                        )}
                      </div>
                    </div>

                    {/* Bunsen Burner Flame below container if mounted */}
                    {container.isOnBurner && (
                      <div className="mt-2 flex flex-col items-center">
                        <div className="w-10 h-14 relative flex items-center justify-center">
                          <Flame
                            size={36}
                            className={
                              burnerState === 'high'
                                ? 'text-cyan-400 fill-cyan-400 animate-bounce'
                                : 'text-amber-500 fill-amber-500 animate-pulse'
                            }
                          />
                        </div>
                        <div className="w-20 h-4 bg-slate-700 rounded-t-md border-t border-slate-500" />
                      </div>
                    )}

                    {/* Container Actions Toolbar */}
                    <div className="mt-3 flex items-center space-x-1 opacity-90">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBurnerMount(container.id);
                        }}
                        className={`p-1.5 rounded-lg border text-xs font-bold transition ${
                          container.isOnBurner
                            ? 'bg-amber-950 border-amber-500/50 text-amber-300'
                            : 'bg-indigo-950/80 border-indigo-500/30 text-indigo-300 hover:text-white'
                        }`}
                        title={container.isOnBurner ? 'Remove from Burner' : 'Place on Bunsen Burner to Heat'}
                      >
                        <Flame size={13} />
                      </button>

                      {containers.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const other = containers.find((c) => c.id !== container.id);
                            if (other) pourContents(container.id, other.id);
                          }}
                          className="p-1.5 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/30 rounded-lg text-xs text-indigo-300 hover:text-white transition"
                          title="Pour contents into adjacent container"
                        >
                          <Droplets size={13} />
                        </button>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          emptyContainer(container.id);
                        }}
                        className="p-1.5 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/30 rounded-lg text-xs text-indigo-300 hover:text-white transition"
                        title="Empty & Wash container"
                      >
                        <RotateCcw size={13} />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeContainer(container.id);
                        }}
                        className="p-1.5 bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 rounded-lg text-xs text-rose-300 hover:text-white transition"
                        title="Remove container from workbench"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SENSORS & INSTRUMENT PROBE CONTROLS BAR */}
          <div className="bg-[#091027] border-t border-indigo-500/30 p-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-400 hidden sm:inline">
                Sensors & Probes:
              </span>
              <button
                onClick={() => setActiveSensor((prev) => (prev === 'thermometer' ? 'none' : 'thermometer'))}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center space-x-1.5 ${
                  activeSensor === 'thermometer'
                    ? 'bg-amber-950/90 border-amber-500/60 text-amber-200'
                    : 'bg-[#0d1633] border-indigo-500/30 text-indigo-300 hover:text-white'
                }`}
              >
                <Thermometer size={14} className="text-amber-400" />
                <span>Thermometer</span>
              </button>

              <button
                onClick={() => setActiveSensor((prev) => (prev === 'ph_meter' ? 'none' : 'ph_meter'))}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center space-x-1.5 ${
                  activeSensor === 'ph_meter'
                    ? 'bg-purple-950/90 border-purple-500/60 text-purple-200'
                    : 'bg-[#0d1633] border-indigo-500/30 text-indigo-300 hover:text-white'
                }`}
              >
                <Activity size={14} className="text-purple-400" />
                <span>Digital pH Probe</span>
              </button>
            </div>

            {/* Chemical Dispenser Volume Dosage Selector */}
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold text-indigo-300">Dispense Dose:</span>
              {[5, 10, 25, 50].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setAddAmount(amt)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                    addAmount === amt
                      ? 'bg-pink-600 text-white shadow-md'
                      : 'bg-[#0d1633] border border-indigo-500/30 text-indigo-300 hover:text-white'
                  }`}
                >
                  {amt} mL/g
                </button>
              ))}
            </div>
          </div>
        </main>

        {/* RIGHT PANEL: LIVE OBSERVATIONS & CHEMICAL REACTION EQUATION */}
        <aside className="w-80 sm:w-96 bg-[#070d1f] border-l border-indigo-500/30 flex flex-col shrink-0 overflow-hidden">
          {/* Reaction Monitor Header */}
          <div className="p-3 border-b border-indigo-500/20 bg-[#0c142e] flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-pink-400">
              Reaction Monitor & Equations
            </span>
            <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30 font-bold">
              Live Engine
            </span>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-3.5 space-y-4">
            {/* Selected Container Live Metrics Card */}
            {selectedContainer ? (
              <div className="bg-[#0d1635] border border-indigo-500/40 rounded-2xl p-3.5 space-y-3 shadow-lg">
                <div className="flex items-center justify-between border-b border-indigo-900/50 pb-2">
                  <h3 className="text-xs font-black text-white">{selectedContainer.name} Status</h3>
                  <span className="text-[10px] text-pink-300 font-mono font-bold">
                    Capacity: {selectedContainer.capacityMl} mL
                  </span>
                </div>

                {/* pH Scale Visual Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-indigo-300">
                    <span>pH Scale: {selectedContainer.currentPh}</span>
                    <span className={selectedContainer.currentPh < 7 ? 'text-rose-300' : selectedContainer.currentPh > 7 ? 'text-purple-300' : 'text-emerald-300'}>
                      {selectedContainer.currentPh < 7 ? 'Acidic' : selectedContainer.currentPh > 7 ? 'Basic / Alkaline' : 'Neutral'}
                    </span>
                  </div>
                  <div className="h-2 rounded-full w-full bg-gradient-to-r from-red-500 via-yellow-400 via-green-500 to-purple-600 relative">
                    <div
                      className="w-3.5 h-3.5 rounded-full bg-white border-2 border-black absolute -top-0.5 transform -translate-x-1/2 shadow-md transition-all duration-500"
                      style={{ left: `${Math.min(100, Math.max(0, (selectedContainer.currentPh / 14) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* Contents Ingredients List */}
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-indigo-400 block mb-1">
                    Contents in Container:
                  </span>
                  {selectedContainer.contents.length === 0 ? (
                    <span className="text-xs text-indigo-400/70 italic">Container is empty</span>
                  ) : (
                    <div className="space-y-1 max-h-32 overflow-y-auto custom-scrollbar">
                      {selectedContainer.contents.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-1.5 bg-[#070e25] rounded-lg text-xs"
                        >
                          <span className="text-white font-medium truncate max-w-[140px]">{item.name}</span>
                          <span className="text-pink-300 font-mono font-bold">
                            {item.amount} {item.state === 'Solid' ? 'g' : 'mL'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Container Observations */}
                {selectedContainer.observations.length > 0 && (
                  <div className="pt-2 border-t border-indigo-900/50 space-y-1">
                    <span className="text-[10px] font-bold text-amber-300 uppercase">Chemical Observations:</span>
                    {selectedContainer.observations.map((obs, oIdx) => (
                      <p key={oIdx} className="text-xs text-indigo-100 font-sans leading-relaxed bg-[#070e25] p-2 rounded-lg border border-indigo-500/20">
                        {obs}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 text-center text-xs text-indigo-400/80 bg-[#0c142e] rounded-xl border border-indigo-500/20">
                Select a container to inspect active contents and pH
              </div>
            )}

            {/* Live Observation Log Roll */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-pink-300 uppercase tracking-wider">
                  Laboratory Notebook Log
                </span>
                <button
                  onClick={() => setObservationLogs([])}
                  className="text-[10px] text-indigo-400 hover:text-white"
                >
                  Clear
                </button>
              </div>

              <div className="space-y-1.5 max-h-64 overflow-y-auto custom-scrollbar">
                {observationLogs.map((log) => (
                  <div
                    key={log.id}
                    className={`p-2 rounded-xl text-xs space-y-0.5 border ${
                      log.type === 'reaction'
                        ? 'bg-[#131e41] border-pink-500/40 text-pink-100'
                        : log.type === 'temp'
                        ? 'bg-amber-950/60 border-amber-500/40 text-amber-100'
                        : 'bg-[#0b122a] border-indigo-500/20 text-indigo-200'
                    }`}
                  >
                    <div className="flex justify-between text-[10px] text-indigo-400 font-mono">
                      <span>{log.time}</span>
                      <span className="uppercase">{log.type}</span>
                    </div>
                    <p className="font-sans leading-relaxed">{log.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* 4. MODAL / OVERLAY FOR PRESETS AND THEORY TAB */}
      {activeTab === 'presets' && (
        <div className="absolute inset-0 z-40 bg-black/80 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center overflow-y-auto">
          <div className="bg-[#091129] border border-indigo-500/50 rounded-3xl max-w-4xl w-full p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-indigo-800/40 pb-4">
              <div>
                <span className="text-xs font-bold text-pink-400 uppercase tracking-wider">NCERT Practical Syllabus</span>
                <h2 className="text-xl font-black text-white">CBSE Chemistry Board Lab Experiments</h2>
              </div>
              <button
                onClick={() => setActiveTab('workbench')}
                className="p-2 text-indigo-300 hover:text-white rounded-full bg-indigo-950"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PRESET_EXPERIMENTS.map((preset) => (
                <div
                  key={preset.id}
                  className="p-4 bg-[#0e183a] hover:bg-[#15224c] border border-indigo-500/30 hover:border-pink-500/50 rounded-2xl transition space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase bg-pink-950 text-pink-300 px-2 py-0.5 rounded-full border border-pink-500/30">
                        {preset.badge}
                      </span>
                      <span className="text-[10px] text-indigo-300">{preset.chapter}</span>
                    </div>
                    <h3 className="text-sm font-bold text-white">{preset.title}</h3>
                    <p className="text-xs text-indigo-200 leading-relaxed font-sans">{preset.description}</p>
                    <div className="p-2 bg-[#070d22] rounded-xl text-[11px] font-mono text-pink-300 border border-indigo-500/20">
                      {preset.balancedEquation}
                    </div>
                  </div>

                  <button
                    onClick={() => loadPresetExperiment(preset)}
                    className="w-full py-2 bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-lg"
                  >
                    <Play size={13} />
                    <span>Load Onto Workbench</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'theory' && activePreset && (
        <div className="absolute inset-0 z-40 bg-black/80 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center overflow-y-auto">
          <div className="bg-[#091129] border border-indigo-500/50 rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-indigo-800/40 pb-3">
              <div>
                <span className="text-xs font-bold text-pink-400 uppercase">Scientific Theory & NCERT Reference</span>
                <h3 className="text-lg font-black text-white">{activePreset.title}</h3>
              </div>
              <button
                onClick={() => setActiveTab('workbench')}
                className="p-1.5 text-indigo-300 hover:text-white rounded-full bg-indigo-950"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs text-indigo-100 leading-relaxed">
              <div className="p-3.5 bg-[#0e183a] rounded-2xl border border-indigo-500/30 space-y-1">
                <strong className="text-pink-300 block uppercase tracking-wider text-[10px]">Aim of the Experiment:</strong>
                <p>{activePreset.aim}</p>
              </div>

              <div className="p-3.5 bg-[#0e183a] rounded-2xl border border-indigo-500/30 space-y-1">
                <strong className="text-pink-300 block uppercase tracking-wider text-[10px]">Balanced Chemical Equation:</strong>
                <p className="font-mono text-sm text-amber-300">{activePreset.balancedEquation}</p>
                <span className="text-[11px] text-indigo-300 italic">Type: {activePreset.typeOfReaction}</span>
              </div>

              <div className="p-3.5 bg-[#0e183a] rounded-2xl border border-indigo-500/30 space-y-2">
                <strong className="text-pink-300 block uppercase tracking-wider text-[10px]">Expected Experimental Observations:</strong>
                <ul className="space-y-1.5">
                  {activePreset.expectedObservations.map((exp, idx) => (
                    <li key={idx} className="flex items-start space-x-2 text-indigo-200">
                      <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                      <span>{exp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 bg-[#0e183a] rounded-2xl border border-indigo-500/30 space-y-1">
                <strong className="text-pink-300 block uppercase tracking-wider text-[10px]">Key CBSE Concept & Conclusion:</strong>
                <p>{activePreset.keyConcept}</p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('workbench')}
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white rounded-xl text-xs font-bold shadow-lg"
            >
              Return to Active Workbench
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper: Equipment capacity and display metadata
function getEquipmentInfo(type: EquipmentType) {
  switch (type) {
    case 'beaker_100':
      return { name: '100mL Beaker', capacity: 100 };
    case 'beaker_250':
      return { name: '250mL Beaker', capacity: 250 };
    case 'flask_250':
      return { name: '250mL Conical Flask', capacity: 250 };
    case 'test_tube':
      return { name: 'Test Tube', capacity: 50 };
    case 'cylinder_100':
      return { name: '100mL Graduated Cylinder', capacity: 100 };
    case 'watch_glass':
      return { name: 'Watch Glass', capacity: 25 };
    case 'bunsen_burner':
      return { name: 'Bunsen Burner', capacity: 0 };
    default:
      return { name: 'Apparatus', capacity: 250 };
  }
}
