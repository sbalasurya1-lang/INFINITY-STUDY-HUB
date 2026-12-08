import { ChemistryQuest } from '../types';

export const CHEMISTRY_QUESTS: ChemistryQuest[] = [
  // Tier 1: Novice Alchemist
  {
    id: 'quest_water_synthesis',
    title: 'The Spark of Life: Water Synthesis',
    tier: 'Novice Alchemist',
    goal: 'Synthesize liquid water (H₂O) by reacting elemental Hydrogen and Oxygen gases.',
    requiredReactantSymbols: ['H', 'O'],
    targetProductFormula: 'H₂O',
    minTempK: 290,
    rewardXp: 2,
    badge: '💧 Hydromaster',
    hint: 'Add Hydrogen (H) and Oxygen (O) from the Elements tab into the flask, keep temperature at Room Temp (~298 K), and click React Now.'
  },
  {
    id: 'quest_table_salt',
    title: 'From Fire to Table: Salt Synthesis',
    tier: 'Novice Alchemist',
    goal: 'Create edible table salt (NaCl) by combining metallic Sodium and toxic Chlorine gas.',
    requiredReactantSymbols: ['Na', 'Cl'],
    targetProductFormula: 'NaCl',
    minTempK: 290,
    rewardXp: 2,
    badge: '🧂 Halite Forger',
    hint: 'Select Sodium (Na) and Chlorine (Cl) from Elements tab. Watch the yellow flame and white smoke crystal lattice form!'
  },
  {
    id: 'quest_magnesium_flare',
    title: 'Blinding White Flare: Magnesium Combustion',
    tier: 'Novice Alchemist',
    goal: 'Burn magnesium ribbon in oxygen at ignition temperature (≥ 550 K) to produce basic white ash (MgO).',
    requiredReactantSymbols: ['Mg', 'O'],
    targetProductFormula: 'MgO',
    minTempK: 550,
    rewardXp: 2,
    badge: '✨ Luminary Flare',
    hint: 'Add Magnesium (Mg) and Oxygen (O). Slide Temperature to at least 550 K to achieve ignition energy!'
  },
  {
    id: 'quest_lime_slaking',
    title: 'The Great Heat Release: Lime Slaking',
    tier: 'Novice Alchemist',
    goal: 'Combine Calcium Oxide (Quicklime) with Water to observe an intense exothermic reaction forming Slaked Lime.',
    requiredReactantSymbols: ['CaO', 'H2O'],
    targetProductFormula: 'Ca(OH)₂',
    minTempK: 273,
    rewardXp: 2,
    badge: '🧱 Master Builder',
    hint: 'Switch to Compounds tab, add Quicklime (CaO) and Water (H₂O), and trigger reaction.'
  },

  // Tier 2: Acid-Base Master
  {
    id: 'quest_classic_neutralization',
    title: 'The Perfect Neutrality: HCl + NaOH',
    tier: 'Acid-Base Master',
    goal: 'Neutralize strong Hydrochloric Acid with strong Sodium Hydroxide to reach pH 7.0 saline water.',
    requiredReactantSymbols: ['HCl', 'NaOH'],
    targetProductFormula: 'NaCl + H₂O',
    minTempK: 273,
    rewardXp: 2,
    badge: '⚖️ Equilibrium Sage',
    hint: 'In Compounds tab, pick Hydrochloric Acid (HCl) and Sodium Hydroxide (NaOH). Watch the temperature rise.'
  },
  {
    id: 'quest_baking_soda_volcano',
    title: 'Volcanic Effervescence: Acetic Acid + Bicarbonate',
    tier: 'Acid-Base Master',
    goal: 'Generate vigorous bubbling CO₂ gas and an endothermic temperature drop using Vinegar and Baking Soda.',
    requiredReactantSymbols: ['CH3COOH', 'NaHCO3'],
    targetProductFormula: 'CO₂ + H₂O + CH₃COONa',
    minTempK: 273,
    rewardXp: 2,
    badge: '🌋 Volcano Chemist',
    hint: 'Add Acetic Acid (CH₃COOH) and Sodium Bicarbonate (NaHCO₃) from Compounds tab.'
  },

  // Tier 3: Precipitation & Salt Analysis
  {
    id: 'quest_silver_halide_test',
    title: 'Curdy White Silver: Halide Confirmation',
    tier: 'Precipitation & Salt Analysis',
    goal: 'Perform the classic analytical chemistry chloride test by mixing Silver Nitrate and Sodium Chloride.',
    requiredReactantSymbols: ['AgNO3', 'NaCl'],
    targetProductFormula: 'AgCl ↓',
    minTempK: 273,
    rewardXp: 2,
    badge: '🧪 Analytical Detective',
    hint: 'Add Silver Nitrate (AgNO₃) and Sodium Chloride (NaCl) from Compounds. Notice the dense curdy white precipitate AgCl!'
  },
  {
    id: 'quest_golden_rain',
    title: 'The Golden Rain: Lead Iodide Precipitation',
    tier: 'Precipitation & Salt Analysis',
    goal: 'Synthesize brilliant canary-yellow Lead(II) Iodide by reacting Lead Nitrate with Potassium Iodide.',
    requiredReactantSymbols: ['Pb_NO3_2', 'KI'],
    targetProductFormula: 'PbI₂ ↓',
    minTempK: 273,
    rewardXp: 2,
    badge: '👑 Golden Alchemist',
    hint: 'Select Lead(II) Nitrate [Pb(NO₃)₂] and Potassium Iodide (KI) from Compounds.'
  },
  {
    id: 'quest_iron_displacement',
    title: 'Reactivity Hierarchy: Iron in Copper Sulfate',
    tier: 'Precipitation & Salt Analysis',
    goal: 'Demonstrate single displacement by placing metallic Iron into deep blue Copper Sulfate solution.',
    requiredReactantSymbols: ['CuSO4', 'Fe'],
    targetProductFormula: 'FeSO₄ + Cu ↓',
    minTempK: 273,
    rewardXp: 2,
    badge: '⚔️ Redox Champion',
    hint: 'Add Copper(II) Sulfate (CuSO₄) from Compounds and Iron (Fe) from Elements. Watch the solution turn pale green!'
  },

  // Tier 4: Thermal Decomposition & Industrial Synthesis
  {
    id: 'quest_limestone_calcination',
    title: 'Kiln of the Earth: Limestone Calcination',
    tier: 'Thermal Decomposition',
    goal: 'Decompose Calcium Carbonate (CaCO₃) into Quicklime and CO₂ by heating above 800°C (≥ 1073 K).',
    requiredReactantSymbols: ['CaCO3'],
    targetProductFormula: 'CaO + CO₂ ↑',
    minTempK: 1073,
    rewardXp: 2,
    badge: '🔥 Thermal Master',
    hint: 'Add Calcium Carbonate (CaCO₃). Crank the Temperature slider to at least 1073 K (Furnace Heat) to drive endothermic decomposition!'
  },
  {
    id: 'quest_haber_bosch',
    title: 'Feeding the Planet: Haber-Bosch Synthesis',
    tier: 'Thermal Decomposition',
    goal: 'Synthesize Ammonia gas (NH₃) at high temperature (≥ 650 K) and industrial pressure (≥ 120 atm).',
    requiredReactantSymbols: ['N', 'H'],
    targetProductFormula: 'NH₃',
    minTempK: 650,
    minPressureAtm: 120,
    rewardXp: 2,
    badge: '🏭 Industrial Titan',
    hint: 'Add Nitrogen (N) and Hydrogen (H). Set Temperature to ≥ 650 K AND slide Pressure to ≥ 120 atm to optimize ammonia yield!'
  },
  {
    id: 'quest_thermite_welding',
    title: 'Molten Dragon: Thermite Reduction',
    tier: 'Thermal Decomposition',
    goal: 'Ignite Rust (Fe₂O₃) and Aluminium (Al) at high temperature (≥ 1100 K) to produce molten liquid iron for railway welding.',
    requiredReactantSymbols: ['Fe2O3', 'Al'],
    targetProductFormula: 'Fe (l) + Al₂O₃',
    minTempK: 1100,
    rewardXp: 2,
    badge: '🚀 Thermite Welder',
    hint: 'Add Iron(III) Oxide (Fe₂O₃) and Aluminium (Al). Slide Temperature to ≥ 1100 K to trigger the molten iron cascade!'
  },
];
