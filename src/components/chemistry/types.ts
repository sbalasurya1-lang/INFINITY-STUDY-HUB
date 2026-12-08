export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition-metal'
  | 'metalloid'
  | 'reactive-nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide'
  | 'unknown';

export interface ElementData {
  atomicNumber: number;
  symbol: string;
  name: string;
  atomicMass: number;
  category: ElementCategory;
  group: number;
  period: number;
  block: 's' | 'p' | 'd' | 'f';
  stateAtStp: 'Gas' | 'Liquid' | 'Solid';
  electronConfiguration: string;
  electronegativity?: number;
  oxidationStates?: string;
  meltingPointK?: number;
  boilingPointK?: number;
  discoveryYear?: string | number;
  applications: string[];
  summary: string;
  color: string;
}

export type GhsHazard = 'Flammable' | 'Corrosive' | 'Toxic' | 'Oxidizer' | 'Explosive' | 'Irritant' | 'Health Hazard';

export interface CompoundData {
  id: string;
  formula: string;
  name: string;
  iupacName?: string;
  state: 'Solid' | 'Liquid' | 'Gas' | 'Aqueous';
  molarMass: number; // g/mol
  description: string;
  category: 'Acid' | 'Base' | 'Salt' | 'Oxide' | 'Organic' | 'Inorganic Gas' | 'Hydrocarbon' | 'Biomolecule';
  ghsHazards: GhsHazard[];
  industrialApplications: string[];
  colorHex?: string;
  solubilityInWater?: string;
  phApprox?: number;
}

export interface ReactantItem {
  id: string;
  type: 'element' | 'compound';
  data: ElementData | CompoundData;
  quantity: number; // stoichiometric coefficient multiplier (1, 2, 3, etc.)
}

export type ReactionStatus = 'verified' | 'equilibrium' | 'no_reaction' | 'hazard';

export interface ReactionQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ReactionResult {
  id: string;
  status: ReactionStatus;
  statusLabel: string;
  equation: string;
  reactantsFormatted: string;
  productsFormatted: string;
  reactionType:
    | 'Synthesis / Combination'
    | 'Decomposition'
    | 'Single Displacement'
    | 'Double Displacement / Precipitation'
    | 'Neutralization'
    | 'Redox / Combustion'
    | 'Equilibrium Synthesis'
    | 'Thermal Decomposition'
    | 'No Observable Reaction';
  deltaH: string;
  thermoProfile: 'exothermic' | 'endothermic' | 'neutral';
  energyNote: string;
  observableChanges: string[];
  drSamExplanation: string;
  quizQuestion: ReactionQuizQuestion;
  colorShift?: string; // CSS color for flask liquid
  gasEvolution?: boolean;
  precipitateFormed?: boolean;
  steamEffect?: boolean;
  isHazard?: boolean;
  hazardWarning?: string;
}

export type QuestTier =
  | 'Novice Alchemist'
  | 'Acid-Base Master'
  | 'Precipitation & Salt Analysis'
  | 'Thermal Decomposition';

export interface ChemistryQuest {
  id: string;
  title: string;
  tier: QuestTier;
  goal: string;
  requiredReactantSymbols: string[]; // e.g. ['H', 'O'] or ['HCl', 'NaOH']
  targetProductFormula: string;
  minTempK?: number;
  maxTempK?: number;
  minPressureAtm?: number;
  rewardXp: number;
  badge: string;
  hint: string;
  isCompleted?: boolean;
}

export interface ReactionHistoryEntry {
  id: string;
  timestamp: string;
  reactants: string[];
  conditions: {
    tempK: number;
    pressureAtm: number;
    timeLabel: string;
  };
  result: ReactionResult;
}

export type ChemTab = 'reaction_lab' | 'quests' | 'compound_explorer' | 'docs_safety';
