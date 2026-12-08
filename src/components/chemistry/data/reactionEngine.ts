import { ReactantItem, ReactionResult, ReactionStatus, ElementData, CompoundData } from '../types';

interface ReactionRule {
  id: string;
  reactants: string[]; // required reactant IDs or symbols in canonical set
  minTempK?: number;
  maxTempK?: number;
  minPressureAtm?: number;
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
  colorShift: string;
  gasEvolution?: boolean;
  precipitateFormed?: boolean;
  steamEffect?: boolean;
  isHazard?: boolean;
  hazardWarning?: string;
  status: ReactionStatus;
  statusLabel: string;
  quizQuestion: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const VERIFIED_REACTIONS: ReactionRule[] = [
  // 1. Water Synthesis
  {
    id: 'H2_O2_synthesis',
    reactants: ['H', 'O'],
    minTempK: 290,
    equation: '2H₂ (g) + O₂ (g) ➔ 2H₂O (l)',
    reactantsFormatted: 'Hydrogen Gas + Oxygen Gas',
    productsFormatted: 'Water (Liquid)',
    reactionType: 'Synthesis / Combination',
    deltaH: 'ΔH = -572 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Highly Exothermic (Releases thermal heat & condensation energy)',
    observableChanges: [
      'Violent combustion pop-sound upon activation',
      'Rapid condensation of water vapor droplets on beaker wall',
      'Sudden localized temperature surge in reaction zone'
    ],
    drSamExplanation:
      'Two diatomic hydrogen molecules react with one diatomic oxygen molecule. The high bond-dissociation energy of O=O and H-H is overcome, releasing massive energy as two polar O-H bonds per water molecule form, demonstrating a classic Combination Reaction.',
    colorShift: '#38bdf8',
    gasEvolution: false,
    precipitateFormed: false,
    steamEffect: true,
    status: 'verified',
    statusLabel: 'Verified Synthesis',
    quizQuestion: {
      question: 'What is the stoichiometric ratio of H₂ to O₂ needed for complete combustion to form water?',
      options: ['1 : 1', '2 : 1', '1 : 2', '2 : 3'],
      correctIndex: 1,
      explanation: 'According to the balanced equation 2H₂ + O₂ ➔ 2H₂O, 2 moles of Hydrogen react with 1 mole of Oxygen.'
    }
  },

  // 2. Haber-Bosch Ammonia Synthesis
  {
    id: 'haber_ammonia',
    reactants: ['N', 'H'],
    minTempK: 650,
    minPressureAtm: 120,
    equation: 'N₂ (g) + 3H₂ (g) ⇌ 2NH₃ (g)',
    reactantsFormatted: 'Nitrogen Gas + Hydrogen Gas',
    productsFormatted: 'Ammonia (Gas)',
    reactionType: 'Equilibrium Synthesis',
    deltaH: 'ΔH = -92.4 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Exothermic Industrial Equilibrium (Optimized at 450°C & 200 atm with Fe catalyst)',
    observableChanges: [
      'Colorless gas with pungent, sharp choking odor forms',
      'Volume contraction of the gaseous chamber (4 volumes to 2 volumes)',
      'High pressure shifts equilibrium toward ammonia yield (Le Chatelier\'s principle)'
    ],
    drSamExplanation:
      'The triple covalent bond in N₂ (945 kJ/mol) requires elevated temperature and a promoted iron catalyst to break. Applying 150-200 atm pressure forces the 4 moles of gaseous reactants into 2 moles of NH₃ product according to Le Chatelier\'s Principle.',
    colorShift: '#06b6d4',
    gasEvolution: true,
    precipitateFormed: false,
    steamEffect: false,
    status: 'equilibrium',
    statusLabel: 'Equilibrium Reaction',
    quizQuestion: {
      question: 'Why does increasing pressure favor the forward production of Ammonia in Haber process?',
      options: [
        'It speeds up the catalyst decay',
        'Forward reaction decreases the total number of gas moles from 4 to 2',
        'Nitrogen is a noble gas',
        'It makes the reaction endothermic'
      ],
      correctIndex: 1,
      explanation: 'Increasing pressure shifts the equilibrium to the side with fewer gas moles (4 moles on reactant side vs 2 moles of NH₃ product).'
    }
  },

  // 3. Table Salt Synthesis (Na + Cl)
  {
    id: 'sodium_chlorine_salt',
    reactants: ['Na', 'Cl'],
    minTempK: 290,
    equation: '2Na (s) + Cl₂ (g) ➔ 2NaCl (s)',
    reactantsFormatted: 'Metallic Sodium + Chlorine Gas',
    productsFormatted: 'Sodium Chloride (White Ionic Crystal)',
    reactionType: 'Synthesis / Combination',
    deltaH: 'ΔH = -822 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Extremely Exothermic (Ionic lattice formation)',
    observableChanges: [
      'Intense brilliant yellow flame with yellow-orange sparks',
      'Dense white smoke of sodium chloride micro-crystals filling the chamber',
      'Dangerous toxic chlorine gas is completely consumed into edible salt'
    ],
    drSamExplanation:
      'Sodium transfers its single 3s¹ valence electron to chlorine’s 3p⁵ shell, forming Na⁺ and Cl⁻ ions. The resulting electrostatic attraction creates the face-centered cubic ionic lattice of table salt with huge lattice energy release.',
    colorShift: '#f8fafc',
    gasEvolution: false,
    precipitateFormed: true,
    steamEffect: true,
    isHazard: true,
    hazardWarning: 'Extreme heat generation and bright flash. Wear UV safety goggles.',
    status: 'verified',
    statusLabel: 'Verified Synthesis',
    quizQuestion: {
      question: 'What type of chemical bond holds Na⁺ and Cl⁻ together in the product crystal lattice?',
      options: ['Non-polar Covalent bond', 'Metallic electron sea', 'Ionic Electrostatic bond', 'Hydrogen bond'],
      correctIndex: 2,
      explanation: 'Sodium loses an electron and Chlorine gains an electron, forming an ionic bond through strong electrostatic attraction.'
    }
  },

  // 4. Acid-Base Neutralization: HCl + NaOH
  {
    id: 'hcl_naoh_neutralization',
    reactants: ['HCl', 'NaOH'],
    minTempK: 273,
    equation: 'HCl (aq) + NaOH (aq) ➔ NaCl (aq) + H₂O (l)',
    reactantsFormatted: 'Hydrochloric Acid + Sodium Hydroxide',
    productsFormatted: 'Sodium Chloride + Neutral Water',
    reactionType: 'Neutralization',
    deltaH: 'ΔH = -57.1 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Enthalpy of Neutralization (Standard for strong acid + strong base)',
    observableChanges: [
      'Immediate temperature rise in the aqueous solution (+5°C to +15°C)',
      'Universal indicator changes from Red/Purple to neutral Green (pH = 7.0)',
      'Clear, transparent non-corrosive saline solution formed'
    ],
    drSamExplanation:
      'The net ionic equation is H⁺(aq) + OH⁻(aq) ➔ H₂O(l). The spectator ions Na⁺ and Cl⁻ remain dissolved in solution. Strong acid neutralization consistently produces 57.1 kJ/mol of heat as hydronium and hydroxide combine.',
    colorShift: '#10b981',
    gasEvolution: false,
    precipitateFormed: false,
    steamEffect: false,
    status: 'verified',
    statusLabel: 'Verified Neutralization',
    quizQuestion: {
      question: 'What is the net ionic equation for the neutralization of strong HCl by strong NaOH?',
      options: [
        'Na⁺ + Cl⁻ ➔ NaCl',
        'H⁺ (aq) + OH⁻ (aq) ➔ H₂O (l)',
        'HCl + OH⁻ ➔ H₂O + Cl⁻',
        '2H⁺ + O²⁻ ➔ H₂O'
      ],
      correctIndex: 1,
      explanation: 'In any strong acid-strong base reaction, spectator ions cancel out, leaving H⁺ + OH⁻ ➔ H₂O.'
    }
  },

  // 5. Baking Soda + Vinegar (CH3COOH + NaHCO3)
  {
    id: 'baking_soda_vinegar',
    reactants: ['CH3COOH', 'NaHCO3'],
    minTempK: 273,
    equation: 'CH₃COOH (aq) + NaHCO₃ (s) ➔ CH₃COONa (aq) + H₂O (l) + CO₂ (g) ↑',
    reactantsFormatted: 'Acetic Acid (Vinegar) + Sodium Bicarbonate',
    productsFormatted: 'Sodium Acetate + Water + Carbon Dioxide Gas',
    reactionType: 'Double Displacement / Precipitation',
    deltaH: 'ΔH = +28.3 kJ/mol',
    thermoProfile: 'endothermic',
    energyNote: 'Endothermic (Flask temperature noticeably drops ~3-6°C)',
    observableChanges: [
      'Vigorous bubbling and frothing effervescence of CO₂ gas',
      'Audible fizzing sound in the beaker',
      'The flask feels cold to the touch due to endothermic heat absorption'
    ],
    drSamExplanation:
      'Acetic acid donates a proton to the bicarbonate anion to form carbonic acid (H₂CO₃), which instantly decomposes into liquid water and gaseous CO₂. The bubbling drives the reaction forward rapidly.',
    colorShift: '#e2e8f0',
    gasEvolution: true,
    precipitateFormed: false,
    steamEffect: false,
    status: 'verified',
    statusLabel: 'Verified Effervescence',
    quizQuestion: {
      question: 'Which gas is responsible for the brisk effervescence when vinegar is added to baking soda?',
      options: ['Hydrogen (H₂)', 'Carbon Dioxide (CO₂)', 'Oxygen (O₂)', 'Nitrogen Dioxide (NO₂)'],
      correctIndex: 1,
      explanation: 'Carbonic acid (H₂CO₃) immediately decomposes into water and carbon dioxide gas (CO₂).'
    }
  },

  // 6. Precipitation of Silver Chloride (AgNO3 + NaCl)
  {
    id: 'silver_chloride_precipitation',
    reactants: ['AgNO3', 'NaCl'],
    minTempK: 273,
    equation: 'AgNO₃ (aq) + NaCl (aq) ➔ AgCl (s) ↓ + NaNO₃ (aq)',
    reactantsFormatted: 'Silver Nitrate + Sodium Chloride',
    productsFormatted: 'Silver Chloride (Curdy White Precipitate) + Sodium Nitrate',
    reactionType: 'Double Displacement / Precipitation',
    deltaH: 'ΔH = -65.5 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Instantaneous Precipitation (Extremely low Ksp of AgCl: 1.8 × 10⁻¹⁰)',
    observableChanges: [
      'Immediate formation of opaque, dense curdy-white precipitate',
      'Solution turns cloudy milky instantly',
      'Precipitate slowly turns grey-violet if exposed to bright light (photolysis)'
    ],
    drSamExplanation:
      'When soluble Ag⁺ and Cl⁻ ions encounter each other in aqueous solution, the lattice energy of solid AgCl far exceeds the hydration energies of the individual ions, causing instant precipitation.',
    colorShift: '#f8fafc',
    gasEvolution: false,
    precipitateFormed: true,
    steamEffect: false,
    status: 'verified',
    statusLabel: 'Verified Precipitation',
    quizQuestion: {
      question: 'What color is the precipitate formed when AgNO₃ is mixed with NaCl?',
      options: ['Canary Yellow', 'Curdy White', 'Dark Brown', 'Bright Pink'],
      correctIndex: 1,
      explanation: 'Silver Chloride (AgCl) forms a characteristic curdy white precipitate used to confirm chloride ions in qualitative analysis.'
    }
  },

  // 7. Golden Rain / Lead Iodide (Pb(NO3)2 + KI)
  {
    id: 'lead_iodide_golden_rain',
    reactants: ['Pb_NO3_2', 'KI'],
    minTempK: 273,
    equation: 'Pb(NO₃)₂ (aq) + 2KI (aq) ➔ PbI₂ (s) ↓ + 2KNO₃ (aq)',
    reactantsFormatted: 'Lead(II) Nitrate + Potassium Iodide',
    productsFormatted: 'Lead(II) Iodide (Canary Yellow Precipitate) + Potassium Nitrate',
    reactionType: 'Double Displacement / Precipitation',
    deltaH: 'ΔH = -62.8 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Instantaneous Double Displacement',
    observableChanges: [
      'Striking, instantaneous canary-yellow precipitate formation',
      'Solution turns bright opaque golden yellow',
      'If heated and cooled slowly, shimmering hexagonal golden glitter crystals form (Golden Rain)'
    ],
    drSamExplanation:
      'Pb²⁺ ions bond with I⁻ ions to form insoluble lead(II) iodide. While insoluble in cold water, PbI₂ dissolves in boiling water and recrystallizes on slow cooling into glittering gold-like hexagonal flakes.',
    colorShift: '#facc15',
    gasEvolution: false,
    precipitateFormed: true,
    steamEffect: false,
    isHazard: true,
    hazardWarning: 'Lead compounds are toxic. Handle in a closed digital simulator or certified fume hood.',
    status: 'verified',
    statusLabel: 'Verified Golden Rain',
    quizQuestion: {
      question: 'What is the characteristic visual observation of the Pb(NO₃)₂ + KI reaction?',
      options: [
        'Curdy white precipitate',
        'Bright canary-yellow precipitate',
        'Effervescence of brown gas',
        'Blue solution turning colorless'
      ],
      correctIndex: 1,
      explanation: 'Lead(II) iodide (PbI₂) is famous for its vibrant canary-yellow color and "golden rain" crystallization.'
    }
  },

  // 8. Thermal Decomposition of Limestone (CaCO3 + Heat)
  {
    id: 'limestone_calcination',
    reactants: ['CaCO3'],
    minTempK: 1073, // 800°C
    equation: 'CaCO₃ (s) + Δ ➔ CaO (s) + CO₂ (g) ↑',
    reactantsFormatted: 'Calcium Carbonate (Limestone)',
    productsFormatted: 'Calcium Oxide (Quicklime) + Carbon Dioxide Gas',
    reactionType: 'Thermal Decomposition',
    deltaH: 'ΔH = +178 kJ/mol',
    thermoProfile: 'endothermic',
    energyNote: 'Strongly Endothermic (Requires continuous high furnace temperature ≥ 800°C / 1073 K)',
    observableChanges: [
      'Substantial mass loss in the solid residue as CO₂ gas escapes',
      'Limestone transforms into crumbly white quicklime (CaO)',
      'Quicklime subsequently reacts violently with water with massive heat release'
    ],
    drSamExplanation:
      'At temperatures exceeding 800°C (1073 K), the entropy gain from liberating gaseous CO₂ overcomes the unfavorable positive enthalpy (ΔG = ΔH - TΔS becomes negative), causing limestone to decompose into quicklime.',
    colorShift: '#cbd5e1',
    gasEvolution: true,
    precipitateFormed: false,
    steamEffect: true,
    status: 'verified',
    statusLabel: 'Verified Thermal Decomposition',
    quizQuestion: {
      question: 'Why does limestone only decompose into quicklime and CO₂ at high temperatures (>800°C)?',
      options: [
        'Because the reaction is highly exothermic',
        'Because ΔS is negative',
        'Because it is an endothermic reaction where high temperature makes ΔG negative (-TΔS dominates)',
        'Because nitrogen blocks the reaction at room temperature'
      ],
      correctIndex: 2,
      explanation: 'The reaction is endothermic (ΔH > 0) with an increase in entropy (ΔS > 0 due to gas production). High T makes ΔG = ΔH - TΔS < 0.'
    }
  },

  // 9. Single Displacement: Iron in Copper Sulfate (CuSO4 + Fe)
  {
    id: 'iron_copper_sulfate_displacement',
    reactants: ['CuSO4', 'Fe'],
    minTempK: 273,
    equation: 'CuSO₄ (aq) + Fe (s) ➔ FeSO₄ (aq) + Cu (s) ↓',
    reactantsFormatted: 'Copper(II) Sulfate + Metallic Iron',
    productsFormatted: 'Iron(II) Sulfate + Metallic Copper Deposit',
    reactionType: 'Single Displacement',
    deltaH: 'ΔH = -154 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Exothermic Redox (Driven by the Reactivity Series: Fe is more reactive than Cu)',
    observableChanges: [
      'Deep blue solution gradually turns pale light-green (Fe²⁺ ion formation)',
      'Shiny iron surface gets coated with a reddish-brown deposit of pure metallic copper',
      'Mild temperature rise in the beaker'
    ],
    drSamExplanation:
      'Iron is higher than copper in the standard electrochemical reactivity series (standard reduction potential: Fe²⁺/Fe = -0.44 V vs Cu²⁺/Cu = +0.34 V). Iron oxidizes to Fe²⁺ by transferring 2 electrons to Cu²⁺ ions, displacing copper.',
    colorShift: '#86efac',
    gasEvolution: false,
    precipitateFormed: true,
    steamEffect: false,
    status: 'verified',
    statusLabel: 'Verified Displacement',
    quizQuestion: {
      question: 'What color change is observed in the solution during the iron-copper sulfate displacement reaction?',
      options: [
        'Colorless to Deep Blue',
        'Deep Blue to Light Pale Green',
        'Yellow to Reddish Orange',
        'Green to Milky White'
      ],
      correctIndex: 1,
      explanation: 'The deep blue color of Cu²⁺ ions fades as they are replaced by pale light-green Fe²⁺ ions in solution.'
    }
  },

  // 10. Magnesium Combustion in Air (Mg + O)
  {
    id: 'magnesium_oxygen_combustion',
    reactants: ['Mg', 'O'],
    minTempK: 550,
    equation: '2Mg (s) + O₂ (g) ➔ 2MgO (s)',
    reactantsFormatted: 'Magnesium Ribbon + Oxygen Gas',
    productsFormatted: 'Magnesium Oxide (White Ash)',
    reactionType: 'Redox / Combustion',
    deltaH: 'ΔH = -1204 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Extremely Exothermic with intense UV/visible radiation output',
    observableChanges: [
      'Dazzling, blinding white light emission (pyrotechnic flare effect)',
      'Formation of white powdery ash of Magnesium Oxide (MgO)',
      'Extreme heat generated in the immediate crucible zone'
    ],
    drSamExplanation:
      'Magnesium reacts aggressively with oxygen to form basic MgO. The reaction produces an enormous heat of formation (-602 kJ per mole of MgO), exciting electrons which emit a brilliant continuous white spectrum upon returning to ground state.',
    colorShift: '#f8fafc',
    gasEvolution: false,
    precipitateFormed: true,
    steamEffect: true,
    isHazard: true,
    hazardWarning: 'Produces blinding UV light. Never look directly at burning magnesium without eye protection.',
    status: 'verified',
    statusLabel: 'Verified Combustion',
    quizQuestion: {
      question: 'What is the chemical nature of the ash (MgO) formed when magnesium burns in air?',
      options: ['Acidic oxide', 'Basic oxide', 'Neutral gas', 'Amphoteric salt'],
      correctIndex: 1,
      explanation: 'Magnesium is a metal, and its oxide (MgO) is basic. Dissolving it in water forms alkaline Mg(OH)₂.'
    }
  },

  // 11. Catalytic Decomposition of Hydrogen Peroxide (H2O2 + MnO2)
  {
    id: 'elephant_toothpaste_decomposition',
    reactants: ['H2O2', 'MnO2'],
    minTempK: 273,
    equation: '2H₂O₂ (aq) —[MnO₂]➔ 2H₂O (l) + O₂ (g) ↑',
    reactantsFormatted: 'Hydrogen Peroxide + Manganese Dioxide Catalyst',
    productsFormatted: 'Water + Oxygen Gas (Rapid Effervescence)',
    reactionType: 'Decomposition',
    deltaH: 'ΔH = -196 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Rapid Exothermic Heterogeneous Catalysis',
    observableChanges: [
      'Explosive effervescence and dense white steam plumes',
      'Rapid liberation of oxygen gas that relights a glowing splinter',
      'Beaker becomes piping hot within 2 seconds'
    ],
    drSamExplanation:
      'MnO₂ provides an alternate catalytic reaction pathway with significantly lower activation energy. The peroxide O-O single bond breaks rapidly into water and oxygen gas without consuming the black MnO₂ catalyst.',
    colorShift: '#38bdf8',
    gasEvolution: true,
    precipitateFormed: false,
    steamEffect: true,
    status: 'verified',
    statusLabel: 'Verified Catalytic Decomposition',
    quizQuestion: {
      question: 'What is the role of MnO₂ in the decomposition of hydrogen peroxide?',
      options: [
        'It is consumed as a primary reactant',
        'It acts as a catalyst by lowering activation energy and remains chemically unchanged',
        'It prevents the release of oxygen',
        'It turns the reaction endothermic'
      ],
      correctIndex: 1,
      explanation: 'MnO₂ acts as a heterogeneous catalyst, speeding up the reaction rate without being consumed in the process.'
    }
  },

  // 12. Slaking of Lime (CaO + H2O)
  {
    id: 'lime_slaking',
    reactants: ['CaO', 'H2O'],
    minTempK: 273,
    equation: 'CaO (s) + H₂O (l) ➔ Ca(OH)₂ (aq/s) + Heat',
    reactantsFormatted: 'Calcium Oxide (Quicklime) + Water',
    productsFormatted: 'Calcium Hydroxide (Slaked Lime / Limewater)',
    reactionType: 'Synthesis / Combination',
    deltaH: 'ΔH = -65 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Highly Exothermic (Can boil water in an open cup)',
    observableChanges: [
      'Hissing sounds and vigorous crackling of quicklime chunks',
      'Boiling steam plumes emerge from the suspension',
      'White milky suspension of slaked lime (Ca(OH)₂) forms'
    ],
    drSamExplanation:
      'Quicklime readily absorbs water into its crystal lattice, converting oxide ions into hydroxide ions with a massive release of hydration enthalpy (65 kJ/mol), a textbook combination reaction in Class 10 science.',
    colorShift: '#e2e8f0',
    gasEvolution: false,
    precipitateFormed: true,
    steamEffect: true,
    status: 'verified',
    statusLabel: 'Verified Combination',
    quizQuestion: {
      question: 'What happens when water is added to quicklime (CaO)?',
      options: [
        'It turns freezing cold',
        'It releases huge heat and hissing sound forming slaked lime Ca(OH)₂',
        'It releases toxic chlorine gas',
        'No reaction occurs'
      ],
      correctIndex: 1,
      explanation: 'The slaking of lime is highly exothermic, producing slaked lime [Ca(OH)₂] along with large amounts of heat.'
    }
  },

  // 13. Limewater Carbon Dioxide Test (Ca(OH)2 + CO2)
  {
    id: 'limewater_co2_test',
    reactants: ['Ca_OH_2', 'CO2'],
    minTempK: 273,
    equation: 'Ca(OH)₂ (aq) + CO₂ (g) ➔ CaCO₃ (s) ↓ + H₂O (l)',
    reactantsFormatted: 'Limewater (Clear Calcium Hydroxide) + Carbon Dioxide Gas',
    productsFormatted: 'Calcium Carbonate (Milky White Precipitate) + Water',
    reactionType: 'Double Displacement / Precipitation',
    deltaH: 'ΔH = -113 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Standard NCERT Confirmatory Test for CO₂ Gas',
    observableChanges: [
      'Clear, transparent limewater turns distinctly milky white',
      'Fine suspension of insoluble calcium carbonate particles forms',
      'Clears back up if excess CO₂ is bubbled through (forming soluble Ca(HCO₃)₂)'
    ],
    drSamExplanation:
      'Carbon dioxide reacts with calcium hydroxide in aqueous solution to precipitate insoluble calcium carbonate (CaCO₃), which scatters light and gives the iconic milky appearance used to identify CO₂ in chemistry labs.',
    colorShift: '#f1f5f9',
    gasEvolution: false,
    precipitateFormed: true,
    steamEffect: false,
    status: 'verified',
    statusLabel: 'Verified Limewater Test',
    quizQuestion: {
      question: 'Why does clear limewater turn milky when CO₂ gas is passed through it?',
      options: [
        'Formation of soluble calcium bicarbonate',
        'Formation of insoluble white precipitate of Calcium Carbonate (CaCO₃)',
        'Formation of metallic calcium',
        'Dissolution of lime crystals'
      ],
      correctIndex: 1,
      explanation: 'Carbon dioxide precipitates out insoluble Calcium Carbonate (CaCO₃), making the solution appear milky.'
    }
  },

  // 14. Methane Combustion (CH4 + O)
  {
    id: 'methane_combustion',
    reactants: ['CH4', 'O'],
    minTempK: 350,
    equation: 'CH₄ (g) + 2O₂ (g) ➔ CO₂ (g) + 2H₂O (g)',
    reactantsFormatted: 'Methane (Natural Gas) + Oxygen Gas',
    productsFormatted: 'Carbon Dioxide + Water Vapor',
    reactionType: 'Redox / Combustion',
    deltaH: 'ΔH = -891 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Clean Hydrocarbon Combustion (Calorific value: 55 MJ/kg)',
    observableChanges: [
      'Steady, clean non-luminous blue flame',
      'Rapid heat and steam generation',
      'No black soot or smoke under complete oxygen supply'
    ],
    drSamExplanation:
      'Methane undergoes complete combustion in excess oxygen. Four C-H single bonds and two O=O double bonds break, forming two C=O double bonds in CO₂ and four O-H bonds in H₂O, releasing 891 kJ/mol of useful energy.',
    colorShift: '#38bdf8',
    gasEvolution: true,
    precipitateFormed: false,
    steamEffect: true,
    status: 'verified',
    statusLabel: 'Verified Combustion',
    quizQuestion: {
      question: 'What are the products of the complete combustion of methane (CH₄)?',
      options: [
        'Carbon Monoxide and Hydrogen',
        'Carbon Dioxide and Water (CO₂ + 2H₂O)',
        'Carbon soot and Oxygen',
        'Methanol and Carbon'
      ],
      correctIndex: 1,
      explanation: 'Complete combustion of methane in excess oxygen yields carbon dioxide and water vapor.'
    }
  },

  // 15. Cellular Respiration (C6H12O6 + O)
  {
    id: 'cellular_respiration',
    reactants: ['C6H12O6', 'O'],
    minTempK: 290,
    equation: 'C₆H₁₂O₆ (s) + 6O₂ (g) ➔ 6CO₂ (g) + 6H₂O (l) + 38 ATP',
    reactantsFormatted: 'Glucose + Oxygen Gas',
    productsFormatted: 'Carbon Dioxide + Water + Biological Energy (ATP)',
    reactionType: 'Redox / Combustion',
    deltaH: 'ΔH = -2870 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Cellular Aerobic Catabolism (38 ATP molecules synthesized per glucose)',
    observableChanges: [
      'Controlled biological slow combustion without open flames',
      'Liberation of carbon dioxide gas and metabolic water',
      'Heat production maintaining 37°C mammalian body temperature'
    ],
    drSamExplanation:
      'Through glycolysis, the Krebs cycle, and oxidative phosphorylation in mitochondria, the high chemical potential in glucose is released step-by-step to generate ATP cellular energy.',
    colorShift: '#fef08a',
    gasEvolution: true,
    precipitateFormed: false,
    steamEffect: false,
    status: 'verified',
    statusLabel: 'Verified Biochemical Redox',
    quizQuestion: {
      question: 'How does cellular respiration compare thermodynamically to the combustion of glucose?',
      options: [
        'Respiration is endothermic, combustion is exothermic',
        'Both have the same overall equation and net ΔH (-2870 kJ/mol), but respiration captures energy in ATP steps',
        'Combustion requires no oxygen',
        'Respiration produces nitrogen gas'
      ],
      correctIndex: 1,
      explanation: 'Both share the same overall chemical reaction: C₆H₁₂O₆ + 6O₂ ➔ 6CO₂ + 6H₂O, releasing 2870 kJ/mol.'
    }
  },

  // 16. Potassium Chlorate Decomposition (KClO3 + Heat)
  {
    id: 'kclo3_decomposition',
    reactants: ['KClO3'],
    minTempK: 573, // 300°C
    equation: '2KClO₃ (s) + Δ ➔ 2KCl (s) + 3O₂ (g) ↑',
    reactantsFormatted: 'Potassium Chlorate',
    productsFormatted: 'Potassium Chloride + Oxygen Gas',
    reactionType: 'Thermal Decomposition',
    deltaH: 'ΔH = -78 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Thermal Decomposition & Oxygen Gas Lab Preparation',
    observableChanges: [
      'Molten liquid bubbling with vigorous oxygen liberation',
      'Glowing incense stick or splinter immediately bursts into bright flame',
      'White solid residue of KCl remains in test tube'
    ],
    drSamExplanation:
      'Upon heating above 300°C (or 200°C in the presence of MnO₂ catalyst), potassium chlorate breaks down into potassium chloride and pure oxygen gas, a classic laboratory method for generating O₂.',
    colorShift: '#f8fafc',
    gasEvolution: true,
    precipitateFormed: true,
    steamEffect: false,
    status: 'verified',
    statusLabel: 'Verified Oxygen Lab Prep',
    quizQuestion: {
      question: 'Which gas is evolved during the thermal decomposition of Potassium Chlorate (KClO₃)?',
      options: ['Chlorine (Cl₂)', 'Oxygen (O₂)', 'Carbon Dioxide (CO₂)', 'Hydrogen (H₂)'],
      correctIndex: 1,
      explanation: 'Thermal decomposition of 2KClO₃ yields 2KCl + 3O₂ (Oxygen gas).'
    }
  },

  // 17. Hydrogen + Chlorine (H + Cl)
  {
    id: 'hydrogen_chlorine_synthesis',
    reactants: ['H', 'Cl'],
    minTempK: 290,
    equation: 'H₂ (g) + Cl₂ (g) ➔ 2HCl (g)',
    reactantsFormatted: 'Hydrogen Gas + Chlorine Gas',
    productsFormatted: 'Hydrogen Chloride Gas (Forms Hydrochloric Acid in water)',
    reactionType: 'Synthesis / Combination',
    deltaH: 'ΔH = -184 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Photochemical Free-Radical Chain Reaction (Explodes under direct UV sunlight)',
    observableChanges: [
      'Greenish-yellow chlorine color vanishes rapidly',
      'Dense white fumes form upon contact with moist air',
      'Audible explosive snap when triggered by light or heat'
    ],
    drSamExplanation:
      'Light photons initiate the cleavage of Cl-Cl into free chlorine radicals (Cl•). These propagate through a chain reaction with H₂, rapidly synthesizing hydrogen chloride gas with -92 kJ/mol heat per mole of HCl.',
    colorShift: '#ef4444',
    gasEvolution: true,
    precipitateFormed: false,
    steamEffect: true,
    status: 'verified',
    statusLabel: 'Verified Photochemical Synthesis',
    quizQuestion: {
      question: 'What triggers the rapid chain reaction between H₂ and Cl₂ gas?',
      options: ['Cryogenic cooling', 'Light photons (UV/sunlight) creating free radicals', 'Adding carbon powder', 'Vacuum suction'],
      correctIndex: 1,
      explanation: 'Photons of light break Cl₂ into reactive chlorine radicals, triggering a rapid photochemical chain reaction.'
    }
  },

  // 18. Rusting of Iron (Fe + O)
  {
    id: 'iron_rusting',
    reactants: ['Fe', 'O'],
    minTempK: 273,
    equation: '4Fe (s) + 3O₂ (g) + xH₂O ➔ 2Fe₂O₃·xH₂O (s) [Rust]',
    reactantsFormatted: 'Iron + Oxygen (in presence of moisture)',
    productsFormatted: 'Hydrated Iron(III) Oxide (Reddish-Brown Rust)',
    reactionType: 'Redox / Combustion',
    deltaH: 'ΔH = -1648 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Slow Electrochemical Corrosion Redox',
    observableChanges: [
      'Gradual appearance of flaky reddish-brown powder coating on iron',
      'Structural flaking and loss of metal tensile strength',
      'Slow heat release spread across days in natural environments'
    ],
    drSamExplanation:
      'Rusting is an electrochemical process. Iron acts as the anode ($Fe \\rightarrow Fe^{2+} + 2e^-$), oxygen and moisture act as cathode ($O_2 + 4H^+ + 4e^- \\rightarrow 2H_2O$), producing hydrated iron(III) oxide.',
    colorShift: '#b91c1c',
    gasEvolution: false,
    precipitateFormed: true,
    steamEffect: false,
    status: 'verified',
    statusLabel: 'Verified Electrochemical Corrosion',
    quizQuestion: {
      question: 'What two external agents are simultaneously required for iron to rust?',
      options: ['Nitrogen and Light', 'Oxygen and Moisture/Water', 'Carbon and Salt only', 'Hydrogen and Sulfur'],
      correctIndex: 1,
      explanation: 'Rusting strictly requires the simultaneous presence of both Oxygen and Moisture (Water).'
    }
  },

  // 19. Potassium + Water Hazard (K + H2O)
  {
    id: 'potassium_water_explosion',
    reactants: ['K', 'H2O'],
    minTempK: 273,
    equation: '2K (s) + 2H₂O (l) ➔ 2KOH (aq) + H₂ (g) ↑ + Heat',
    reactantsFormatted: 'Potassium Metal + Liquid Water',
    productsFormatted: 'Potassium Hydroxide Solution + Hydrogen Gas (Lilac Flame)',
    reactionType: 'Single Displacement',
    deltaH: 'ΔH = -392 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Extremely Violent Exothermic Reaction with Lilac Flame Ignition',
    observableChanges: [
      'Potassium metal darts vigorously across water surface as a molten ball',
      'Spontaneous ignition with a characteristic bright lilac / purple flame',
      'Explosive popping sound as hydrogen gas instantly catches fire'
    ],
    drSamExplanation:
      'Potassium has a very low first ionization energy (418 kJ/mol). It rapidly displaces hydrogen from water, producing potassium hydroxide. The intense heat generated instantly ignites the evolved H₂ gas, coloring the flame with the lilac emission of potassium ions.',
    colorShift: '#a855f7',
    gasEvolution: true,
    precipitateFormed: false,
    steamEffect: true,
    isHazard: true,
    hazardWarning: 'DANGER: Highly explosive and violent reaction. Produces caustic KOH and flaming hydrogen.',
    status: 'hazard',
    statusLabel: 'Hazardous Alkali Reaction',
    quizQuestion: {
      question: 'What causes the characteristic lilac-purple flame when potassium reacts with water?',
      options: [
        'Burning sulfur contamination',
        'Thermal electronic excitation of potassium cations (K⁺)',
        'Nitric acid formation',
        'Oxygen ionization'
      ],
      correctIndex: 1,
      explanation: 'The heat of the reaction ignites hydrogen gas, and the flame is colored characteristic lilac by excited potassium electrons.'
    }
  },

  // 20. Sodium + Water Hazard (Na + H2O)
  {
    id: 'sodium_water_reaction',
    reactants: ['Na', 'H2O'],
    minTempK: 273,
    equation: '2Na (s) + 2H₂O (l) ➔ 2NaOH (aq) + H₂ (g) ↑ + Heat',
    reactantsFormatted: 'Metallic Sodium + Liquid Water',
    productsFormatted: 'Sodium Hydroxide (Alkaline solution) + Hydrogen Gas',
    reactionType: 'Single Displacement',
    deltaH: 'ΔH = -368 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'Violent Exothermic Reaction (Golden-Yellow Flame)',
    observableChanges: [
      'Sodium melts into a shiny silvery sphere floating rapidly on water',
      'Hissing sound and vigorous liberation of hydrogen gas',
      'Solution turns strongly basic (pH 14, phenolphthalein turns bright pink)'
    ],
    drSamExplanation:
      'Sodium transfers electrons to water molecules, forming aqueous hydroxide ions and hydrogen gas. The reaction generates sufficient heat to melt the sodium (melting point: 98°C) into a skittering molten sphere.',
    colorShift: '#fb7185',
    gasEvolution: true,
    precipitateFormed: false,
    steamEffect: true,
    isHazard: true,
    hazardWarning: 'Exothermic metal-water hazard. Always handle alkali metals under mineral oil.',
    status: 'hazard',
    statusLabel: 'Hazardous Alkali Reaction',
    quizQuestion: {
      question: 'If phenolphthalein indicator is added to water after reacting with sodium, what color does it turn?',
      options: ['Colorless', 'Deep Pink / Magenta', 'Bright Yellow', 'Dark Blue'],
      correctIndex: 1,
      explanation: 'Phenolphthalein turns bright pink/magenta in the strongly alkaline Sodium Hydroxide (NaOH) solution produced.'
    }
  },

  // 21. Thermite Reaction (Fe2O3 + Al)
  {
    id: 'thermite_reaction',
    reactants: ['Fe2O3', 'Al'],
    minTempK: 1100,
    equation: 'Fe₂O₃ (s) + 2Al (s) ➔ 2Fe (l) + Al₂O₃ (s) + Massive Heat',
    reactantsFormatted: 'Iron(III) Oxide (Rust) + Aluminium Powder',
    productsFormatted: 'Molten Liquid Iron (at ~2500°C) + Aluminium Oxide',
    reactionType: 'Single Displacement',
    deltaH: 'ΔH = -851 kJ/mol',
    thermoProfile: 'exothermic',
    energyNote: 'High-Temperature Industrial Thermite Welding (Reaches 2500°C / 2773 K)',
    observableChanges: [
      'Intense, blinding white-hot molten cascade of liquid elemental iron',
      'Extreme thermal radiance capable of melting thick railroad steel tracks',
      'Molten iron sinks to the bottom as slag Al₂O₃ floats on top'
    ],
    drSamExplanation:
      'Aluminium has an immense thermodynamic affinity for oxygen (forming Al₂O₃ with ΔH_f = -1675 kJ/mol), stripping oxygen from iron oxide. The heat released easily surpasses iron\'s 1538°C melting point, producing pure molten iron used on-site for welding railway rails.',
    colorShift: '#f97316',
    gasEvolution: false,
    precipitateFormed: true,
    steamEffect: true,
    isHazard: true,
    hazardWarning: 'Industrial pyrotechnic hazard. Produces liquid molten iron at 2500°C.',
    status: 'verified',
    statusLabel: 'Verified Thermite Reduction',
    quizQuestion: {
      question: 'Why is the thermite reaction used extensively in railway track welding?',
      options: [
        'It produces cool magnetic glue',
        'It generates pure molten iron at 2500°C in-situ to fuse steel rails together seamlessly',
        'It produces rust-proof paint',
        'It absorbs excess heat from trains'
      ],
      correctIndex: 1,
      explanation: 'The extreme heat of the thermite reaction produces liquid molten iron that pours directly into track gaps to weld them.'
    }
  },
];

/**
 * Normalizes an array of ReactantItems into a canonical array of identifiers.
 */
export function getReactantKeys(items: ReactantItem[]): string[] {
  return items
    .map((item) => {
      if (item.type === 'element') {
        return (item.data as ElementData).symbol;
      } else {
        return (item.data as CompoundData).id;
      }
    })
    .sort();
}

/**
 * Matches user's reactants and conditions against verified chemical laws or synthesizes an AI exploratory prediction.
 */
export function computeChemicalReaction(
  reactants: ReactantItem[],
  tempK: number,
  pressureAtm: number,
  isSandboxMode: boolean
): ReactionResult {
  if (reactants.length === 0) {
    return {
      id: 'empty_beaker',
      status: 'no_reaction',
      statusLabel: 'Empty Vessel',
      equation: 'Empty reaction vessel — no reactants added.',
      reactantsFormatted: 'None',
      productsFormatted: 'None',
      reactionType: 'No Observable Reaction',
      deltaH: 'ΔH = 0 kJ/mol',
      thermoProfile: 'neutral',
      energyNote: 'Add elements or compounds from the left catalog to start experiment.',
      observableChanges: ['The flask is currently empty.'],
      drSamExplanation: 'Welcome to MyChemLab! Select elements or chemical compounds from the left panel to load the reaction flask, adjust temperature and pressure, and click React Now.',
      colorShift: 'rgba(56, 189, 248, 0.1)',
      gasEvolution: false,
      precipitateFormed: false,
      steamEffect: false,
      quizQuestion: {
        question: 'What is the standard temperature and pressure (STP) defined in chemistry?',
        options: ['273.15 K (0°C) and 1 atm (101.3 kPa)', '298 K (25°C) and 5 atm', '100 K and 0.5 atm', '373 K and 2 atm'],
        correctIndex: 0,
        explanation: 'Standard Temperature and Pressure (STP) is standardized as 273.15 K (0°C) and 1 atm (101.325 kPa).'
      }
    };
  }

  const userKeys = getReactantKeys(reactants);

  // Search in verified rules
  for (const rule of VERIFIED_REACTIONS) {
    const ruleKeys = [...rule.reactants].sort();
    const isExactMatch =
      ruleKeys.length === userKeys.length &&
      ruleKeys.every((val, index) => val === userKeys[index]);

    if (isExactMatch) {
      // Check temperature & pressure thresholds
      if (rule.minTempK && tempK < rule.minTempK) {
        return {
          id: `${rule.id}_temp_low`,
          status: 'no_reaction',
          statusLabel: 'Insufficient Activation Energy (Cold)',
          equation: `${rule.reactantsFormatted} ➔ No Reaction (Temperature too low: ${tempK} K < ${rule.minTempK} K required)`,
          reactantsFormatted: rule.reactantsFormatted,
          productsFormatted: 'Unreacted Starting Materials',
          reactionType: 'No Observable Reaction',
          deltaH: 'ΔH = 0 (Unreacted)',
          thermoProfile: 'neutral',
          energyNote: `Reaction requires minimum temperature of ${rule.minTempK} K (${rule.minTempK - 273}°C) to overcome activation energy barrier ($E_a$).`,
          observableChanges: [
            `No observable change at current temperature (${tempK} K).`,
            'Molecules lack sufficient kinetic energy for effective collisions.',
            `Increase the Temperature slider above ${rule.minTempK} K to activate reaction.`
          ],
          drSamExplanation: `According to Arrhenius equation ($k = A e^{-E_a/RT}$), the collision frequency of molecules with energy greater than the activation energy ($E_a$) is currently near zero. Increase thermal energy to initiate bond breaking!`,
          colorShift: '#334155',
          gasEvolution: false,
          precipitateFormed: false,
          steamEffect: false,
          quizQuestion: rule.quizQuestion
        };
      }

      if (rule.minPressureAtm && pressureAtm < rule.minPressureAtm) {
        return {
          id: `${rule.id}_pressure_low`,
          status: 'equilibrium',
          statusLabel: 'Sub-Optimal Equilibrium (Low Pressure)',
          equation: `${rule.equation} (Yield < 5% at ${pressureAtm} atm)`,
          reactantsFormatted: rule.reactantsFormatted,
          productsFormatted: `${rule.productsFormatted} (Trace amounts)`,
          reactionType: 'Equilibrium Synthesis',
          deltaH: rule.deltaH,
          thermoProfile: rule.thermoProfile,
          energyNote: `Low pressure (${pressureAtm} atm) heavily favors reactant side. Increase pressure to ≥ ${rule.minPressureAtm} atm for optimal industrial yield.`,
          observableChanges: [
            `Very slow reaction with trace product formation (< 5% yield).`,
            `Gaseous equilibrium heavily shifted toward reactants at low pressure (${pressureAtm} atm).`,
            `Increase Pressure slider to ≥ ${rule.minPressureAtm} atm to force equilibrium forward (Le Chatelier's Principle).`
          ],
          drSamExplanation: `Le Chatelier's Principle dictates that for reactions with a decrease in gaseous volume, high pressure drives equilibrium toward the product side. At ${pressureAtm} atm, the equilibrium yield is negligible!`,
          colorShift: rule.colorShift,
          gasEvolution: rule.gasEvolution,
          precipitateFormed: rule.precipitateFormed,
          steamEffect: false,
          quizQuestion: rule.quizQuestion
        };
      }

      return {
        id: rule.id,
        status: rule.status,
        statusLabel: rule.statusLabel,
        equation: rule.equation,
        reactantsFormatted: rule.reactantsFormatted,
        productsFormatted: rule.productsFormatted,
        reactionType: rule.reactionType,
        deltaH: rule.deltaH,
        thermoProfile: rule.thermoProfile,
        energyNote: rule.energyNote,
        observableChanges: rule.observableChanges,
        drSamExplanation: rule.drSamExplanation,
        colorShift: rule.colorShift,
        gasEvolution: rule.gasEvolution,
        precipitateFormed: rule.precipitateFormed,
        steamEffect: rule.steamEffect,
        isHazard: rule.isHazard,
        hazardWarning: rule.hazardWarning,
        quizQuestion: rule.quizQuestion
      };
    }
  }

  // Single component stability / heating check
  if (reactants.length === 1) {
    const item = reactants[0];
    const name = item.data.name;
    const formula = item.type === 'element' ? (item.data as ElementData).symbol : (item.data as CompoundData).formula;

    return {
      id: `single_${formula}_stable`,
      status: 'no_reaction',
      statusLabel: 'Pure Substance Stable',
      equation: `${formula} ➔ No Decomposition at ${tempK} K`,
      reactantsFormatted: `${name} (${formula})`,
      productsFormatted: 'Unchanged Pure Substance',
      reactionType: 'No Observable Reaction',
      deltaH: 'ΔH = 0 kJ/mol',
      thermoProfile: 'neutral',
      energyNote: `Stable single component under current conditions (${tempK} K, ${pressureAtm} atm).`,
      observableChanges: [
        `No chemical reaction observed for pure ${name}.`,
        tempK > 500 ? 'Thermal excitation observed, but chemical composition remains intact.' : 'Substance remains chemically unchanged.'
      ],
      drSamExplanation: `A chemical reaction requires either a combination of two or more reactive substances, or a compound capable of thermal decomposition at elevated temperatures. Try adding a complementary reactant (e.g. Acid + Base, or Metal + Oxygen)!`,
      colorShift: '#38bdf8',
      gasEvolution: false,
      precipitateFormed: false,
      steamEffect: false,
      quizQuestion: {
        question: 'What is the key difference between a physical state change and a chemical reaction?',
        options: [
          'Physical change alters molecular chemical bonds; chemical reaction does not',
          'Chemical reaction forms new chemical substances with different bonding; physical change alters only state of matter',
          'Physical change always produces light and heat',
          'Chemical reactions are always reversible at room temperature'
        ],
        correctIndex: 1,
        explanation: 'A chemical reaction involves the breaking and forming of chemical bonds to create new substances, whereas physical changes only alter states without changing chemical identity.'
      }
    };
  }

  // Exploratory Sandbox AI synthesis fallback
  const reactantNames = reactants.map((r) => r.data.name).join(' + ');
  const reactantFormulas = reactants.map((r) => (r.type === 'element' ? (r.data as ElementData).symbol : (r.data as CompoundData).formula)).join(' + ');

  return {
    id: `exploratory_${userKeys.join('_')}`,
    status: isSandboxMode ? 'verified' : 'no_reaction',
    statusLabel: isSandboxMode ? 'AI Exploratory Mixture' : 'Non-Spontaneous Mixture',
    equation: isSandboxMode
      ? `${reactantFormulas} ➔ Complex Coordination / Mixture (${tempK} K, ${pressureAtm} atm)`
      : `${reactantFormulas} ➔ No Standard Textbook Reaction Occurs (ΔG > 0)`,
    reactantsFormatted: reactantNames,
    productsFormatted: isSandboxMode ? 'Mixed Colloidal / Intermolecular Complex' : 'Unreacted Mixture',
    reactionType: isSandboxMode ? 'Synthesis / Combination' : 'No Observable Reaction',
    deltaH: isSandboxMode ? 'ΔH ≈ -15 kJ/mol (Intermolecular)' : 'ΔH = 0 kJ/mol',
    thermoProfile: isSandboxMode ? 'exothermic' : 'neutral',
    energyNote: isSandboxMode
      ? 'Weak van der Waals / dipole-dipole stabilization in solution.'
      : 'Positive Gibbs Free Energy change (ΔG > 0) prevents spontaneous reaction under standard thermodynamics.',
    observableChanges: isSandboxMode
      ? [
          'Substances mix physically without rapid covalent bond cleavage.',
          'Slight refractive index and solution tint shift.',
          'Stable equilibrium mixture reached.'
        ]
      : [
          'No visible bubbling, precipitation, or dramatic temperature spike detected.',
          'Reactants remain largely unreacted in thermodynamic equilibrium.'
        ],
    drSamExplanation: `In chemistry, for two substances to react spontaneously, the overall Gibbs Free Energy change ($\Delta G = \Delta H - T\Delta S$) must be negative, and a favorable thermodynamic pathway must exist. These specific reactants do not form a classic high-yield reaction under standard school curricula. Try pairing acids with bases, halogens with alkali metals, or carbonates with acids!`,
    colorShift: '#6366f1',
    gasEvolution: false,
    precipitateFormed: false,
    steamEffect: false,
    quizQuestion: {
      question: 'What thermodynamic quantity dictates whether a chemical reaction will occur spontaneously at constant temperature and pressure?',
      options: [
        'Activation Energy ($E_a$) only',
        'Gibbs Free Energy change ($\Delta G = \Delta H - T\Delta S < 0$)',
        'Total Mass of the flask',
        'Speed of sound in the liquid'
      ],
      correctIndex: 1,
      explanation: 'A reaction is thermodynamically spontaneous when its change in Gibbs Free Energy (ΔG) is negative.'
    }
  };
}


/** True only when a verified rule exists for exactly this set of reactants (used by MyChemLab to avoid the generic fallback). */
export function hasVerifiedRule(items: ReactantItem[]): boolean {
  const userKeys = getReactantKeys(items);
  return VERIFIED_REACTIONS.some((rule) => {
    const ruleKeys = [...rule.reactants].sort();
    return ruleKeys.length === userKeys.length && ruleKeys.every((v, i) => v === userKeys[i]);
  });
}
