import { ElementData, ElementCategory } from '../types';

export const CATEGORY_COLORS: Record<ElementCategory, { bg: string; text: string; border: string; label: string }> = {
  'reactive-nonmetal': { bg: 'bg-emerald-950/60', text: 'text-emerald-300', border: 'border-emerald-500/40', label: 'Reactive Non-metal' },
  'noble-gas': { bg: 'bg-cyan-950/60', text: 'text-cyan-300', border: 'border-cyan-500/40', label: 'Noble Gas' },
  'alkali-metal': { bg: 'bg-rose-950/60', text: 'text-rose-300', border: 'border-rose-500/40', label: 'Alkali Metal' },
  'alkaline-earth': { bg: 'bg-amber-950/60', text: 'text-amber-300', border: 'border-amber-500/40', label: 'Alkaline Earth' },
  'metalloid': { bg: 'bg-teal-950/60', text: 'text-teal-300', border: 'border-teal-500/40', label: 'Metalloid' },
  'halogen': { bg: 'bg-yellow-950/60', text: 'text-yellow-300', border: 'border-yellow-500/40', label: 'Halogen' },
  'transition-metal': { bg: 'bg-indigo-950/60', text: 'text-indigo-300', border: 'border-indigo-500/40', label: 'Transition Metal' },
  'post-transition-metal': { bg: 'bg-blue-950/60', text: 'text-blue-300', border: 'border-blue-500/40', label: 'Post-Transition' },
  'lanthanide': { bg: 'bg-fuchsia-950/60', text: 'text-fuchsia-300', border: 'border-fuchsia-500/40', label: 'Lanthanide' },
  'actinide': { bg: 'bg-purple-950/60', text: 'text-purple-300', border: 'border-purple-500/40', label: 'Actinide' },
  'unknown': { bg: 'bg-slate-900/60', text: 'text-slate-300', border: 'border-slate-600/40', label: 'Superheavy Synthetic' },
};

export const ELEMENTS_118: ElementData[] = [
  // Period 1
  {
    atomicNumber: 1, symbol: 'H', name: 'Hydrogen', atomicMass: 1.008, category: 'reactive-nonmetal', group: 1, period: 1, block: 's', stateAtStp: 'Gas',
    electronConfiguration: '1s¹', electronegativity: 2.20, oxidationStates: '+1, -1', meltingPointK: 14.01, boilingPointK: 20.28, discoveryYear: 1766,
    applications: ['Clean rocket fuel', 'Haber ammonia synthesis', 'Fuel cells & clean energy'],
    summary: 'The lightest and most abundant chemical element in the universe, powering stars through nuclear fusion.',
    color: '#34d399'
  },
  {
    atomicNumber: 2, symbol: 'He', name: 'Helium', atomicMass: 4.0026, category: 'noble-gas', group: 18, period: 1, block: 's', stateAtStp: 'Gas',
    electronConfiguration: '1s²', electronegativity: undefined, oxidationStates: '0', meltingPointK: 0.95, boilingPointK: 4.22, discoveryYear: 1868,
    applications: ['Cryogenic MRI cooling', 'Deep-sea breathing mixtures', 'Scientific research balloons'],
    summary: 'An inert, colorless noble gas with the lowest boiling point of all elements.',
    color: '#38bdf8'
  },
  // Period 2
  {
    atomicNumber: 3, symbol: 'Li', name: 'Lithium', atomicMass: 6.94, category: 'alkali-metal', group: 1, period: 2, block: 's', stateAtStp: 'Solid',
    electronConfiguration: '[He] 2s¹', electronegativity: 0.98, oxidationStates: '+1', meltingPointK: 453.65, boilingPointK: 1603, discoveryYear: 1817,
    applications: ['Lithium-ion EV batteries', 'Mood stabilizer pharmaceuticals', 'Heat-resistant ceramics'],
    summary: 'The lightest solid metal, highly reactive with water, foundational for the global clean energy transition.',
    color: '#fb7185'
  },
  {
    atomicNumber: 4, symbol: 'Be', name: 'Beryllium', atomicMass: 9.0122, category: 'alkaline-earth', group: 2, period: 2, block: 's', stateAtStp: 'Solid',
    electronConfiguration: '[He] 2s²', electronegativity: 1.57, oxidationStates: '+2', meltingPointK: 1560, boilingPointK: 2742, discoveryYear: 1798,
    applications: ['James Webb Space Telescope mirrors', 'Aerospace alloys', 'X-ray tube windows'],
    summary: 'A rare, lightweight metal known for extreme stiffness, high melting point, and X-ray transparency.',
    color: '#fbbf24'
  },
  {
    atomicNumber: 5, symbol: 'B', name: 'Boron', atomicMass: 10.81, category: 'metalloid', group: 13, period: 2, block: 'p', stateAtStp: 'Solid',
    electronConfiguration: '[He] 2s² 2p¹', electronegativity: 2.04, oxidationStates: '+3', meltingPointK: 2349, boilingPointK: 4200, discoveryYear: 1808,
    applications: ['Pyrex heat-resistant glass', 'Semiconductor doping', 'Neodymium supermagnets'],
    summary: 'A low-abundance metalloid crucial for tough borosilicate glassware and plant cell-wall health.',
    color: '#2dd4bf'
  },
  {
    atomicNumber: 6, symbol: 'C', name: 'Carbon', atomicMass: 12.011, category: 'reactive-nonmetal', group: 14, period: 2, block: 'p', stateAtStp: 'Solid',
    electronConfiguration: '[He] 2s² 2p²', electronegativity: 2.55, oxidationStates: '+4, +2, -4', meltingPointK: 3823, boilingPointK: 4098, discoveryYear: 'Ancient',
    applications: ['Organic chemistry & life backbone', 'Diamond tooling', 'Carbon nanotubes & graphene'],
    summary: 'The tetravalent backbone of all organic life, forming millions of stable compounds through catenation.',
    color: '#34d399'
  },
  {
    atomicNumber: 7, symbol: 'N', name: 'Nitrogen', atomicMass: 14.007, category: 'reactive-nonmetal', group: 15, period: 2, block: 'p', stateAtStp: 'Gas',
    electronConfiguration: '[He] 2s² 2p³', electronegativity: 3.04, oxidationStates: '+5, +3, -3', meltingPointK: 63.15, boilingPointK: 77.36, discoveryYear: 1772,
    applications: ['Atmospheric buffer (78%)', 'Fertilizers (Urea/Ammonium)', 'Liquid nitrogen cryopreservation'],
    summary: 'A diatomic gas bonded by a triple covalent bond ($N \\equiv N$), constituting the majority of Earth’s atmosphere.',
    color: '#34d399'
  },
  {
    atomicNumber: 8, symbol: 'O', name: 'Oxygen', atomicMass: 15.999, category: 'reactive-nonmetal', group: 16, period: 2, block: 'p', stateAtStp: 'Gas',
    electronConfiguration: '[He] 2s² 2p⁴', electronegativity: 3.44, oxidationStates: '-2', meltingPointK: 54.36, boilingPointK: 90.20, discoveryYear: 1774,
    applications: ['Cellular aerobic respiration', 'Steel manufacturing oxidizer', 'Ozone layer UV shield ($O_3$)'],
    summary: 'The primary oxidizer supporting terrestrial aerobic life and rapid combustion reactions.',
    color: '#34d399'
  },
  {
    atomicNumber: 9, symbol: 'F', name: 'Fluorine', atomicMass: 18.998, category: 'halogen', group: 17, period: 2, block: 'p', stateAtStp: 'Gas',
    electronConfiguration: '[He] 2s² 2p⁵', electronegativity: 3.98, oxidationStates: '-1', meltingPointK: 53.53, boilingPointK: 85.03, discoveryYear: 1886,
    applications: ['Teflon non-stick coatings', 'Toothpaste enamel strengthener', 'Refrigerants'],
    summary: 'The most electronegative and chemically reactive of all elements in the periodic table.',
    color: '#facc15'
  },
  {
    atomicNumber: 10, symbol: 'Ne', name: 'Neon', atomicMass: 20.180, category: 'noble-gas', group: 18, period: 2, block: 'p', stateAtStp: 'Gas',
    electronConfiguration: '[He] 2s² 2p⁶', electronegativity: undefined, oxidationStates: '0', meltingPointK: 24.56, boilingPointK: 27.07, discoveryYear: 1898,
    applications: ['High-voltage neon signs', 'Helium-neon laser optics', 'High-voltage indicators'],
    summary: 'Emits a brilliant reddish-orange glow in high-voltage electrical discharge tubes.',
    color: '#38bdf8'
  },
  // Period 3
  {
    atomicNumber: 11, symbol: 'Na', name: 'Sodium', atomicMass: 22.990, category: 'alkali-metal', group: 1, period: 3, block: 's', stateAtStp: 'Solid',
    electronConfiguration: '[Ne] 3s¹', electronegativity: 0.93, oxidationStates: '+1', meltingPointK: 370.87, boilingPointK: 1156, discoveryYear: 1807,
    applications: ['Table salt ($NaCl$)', 'Biological nerve impulse transmission', 'Sodium vapor street lamps'],
    summary: 'A soft, silvery alkali metal that reacts vigorously with water producing hydrogen gas and heat.',
    color: '#fb7185'
  },
  {
    atomicNumber: 12, symbol: 'Mg', name: 'Magnesium', atomicMass: 24.305, category: 'alkaline-earth', group: 2, period: 3, block: 's', stateAtStp: 'Solid',
    electronConfiguration: '[Ne] 3s²', electronegativity: 1.31, oxidationStates: '+2', meltingPointK: 923, boilingPointK: 1363, discoveryYear: 1755,
    applications: ['Chlorophyll core in photosynthesis', 'Lightweight aircraft alloys', 'Dazzling white fireworks'],
    summary: 'Burns in air with an intense, dazzling white flame, forming basic magnesium oxide.',
    color: '#fbbf24'
  },
  {
    atomicNumber: 13, symbol: 'Al', name: 'Aluminium', atomicMass: 26.982, category: 'post-transition-metal', group: 13, period: 3, block: 'p', stateAtStp: 'Solid',
    electronConfiguration: '[Ne] 3s² 3p¹', electronegativity: 1.61, oxidationStates: '+3', meltingPointK: 933.47, boilingPointK: 2792, discoveryYear: 1825,
    applications: ['Aviation fuselages', 'High-voltage power transmission', 'Recyclable beverage cans'],
    summary: 'The most abundant metal in Earth’s crust, protected by a self-healing passivating oxide layer ($Al_2O_3$).',
    color: '#60a5fa'
  },
  {
    atomicNumber: 14, symbol: 'Si', name: 'Silicon', atomicMass: 28.085, category: 'metalloid', group: 14, period: 3, block: 'p', stateAtStp: 'Solid',
    electronConfiguration: '[Ne] 3s² 3p²', electronegativity: 1.90, oxidationStates: '+4, -4', meltingPointK: 1687, boilingPointK: 3538, discoveryYear: 1824,
    applications: ['Microprocessor CPU silicon chips', 'Solar photovoltaic panels', 'Silicone polymers'],
    summary: 'The foundational semiconductor powering modern computing, artificial intelligence, and photovoltaics.',
    color: '#2dd4bf'
  },
  {
    atomicNumber: 15, symbol: 'P', name: 'Phosphorus', atomicMass: 30.974, category: 'reactive-nonmetal', group: 15, period: 3, block: 'p', stateAtStp: 'Solid',
    electronConfiguration: '[Ne] 3s² 3p³', electronegativity: 2.19, oxidationStates: '+5, +3, -3', meltingPointK: 317.30, boilingPointK: 553.65, discoveryYear: 1669,
    applications: ['DNA & RNA sugar-phosphate backbone', 'ATP cellular energy currency', 'Agricultural NPK fertilizers'],
    summary: 'Essential to all cellular life, forming the energetic ATP phosphate bonds driving biochemical work.',
    color: '#34d399'
  },
  {
    atomicNumber: 16, symbol: 'S', name: 'Sulfur', atomicMass: 32.06, category: 'reactive-nonmetal', group: 16, period: 3, block: 'p', stateAtStp: 'Solid',
    electronConfiguration: '[Ne] 3s² 3p⁴', electronegativity: 2.58, oxidationStates: '+6, +4, -2', meltingPointK: 388.36, boilingPointK: 717.87, discoveryYear: 'Ancient',
    applications: ['Sulfuric acid industrial king ($H_2SO_4$)', 'Rubber vulcanization', 'Amino acids (Cysteine/Methionine)'],
    summary: 'A bright yellow crystalline solid forming crown-shaped $S_8$ rings, central to industrial acid synthesis.',
    color: '#34d399'
  },
  {
    atomicNumber: 17, symbol: 'Cl', name: 'Chlorine', atomicMass: 35.45, category: 'halogen', group: 17, period: 3, block: 'p', stateAtStp: 'Gas',
    electronConfiguration: '[Ne] 3s² 3p⁵', electronegativity: 3.16, oxidationStates: '+7, +5, +3, +1, -1', meltingPointK: 171.6, boilingPointK: 239.11, discoveryYear: 1774,
    applications: ['Municipal drinking water purification', 'PVC piping synthesis', 'Bleaching disinfectant agents'],
    summary: 'A pungent, greenish-yellow halogen gas with powerful disinfecting and oxidizing properties.',
    color: '#facc15'
  },
  {
    atomicNumber: 18, symbol: 'Ar', name: 'Argon', atomicMass: 39.948, category: 'noble-gas', group: 18, period: 3, block: 'p', stateAtStp: 'Gas',
    electronConfiguration: '[Ne] 3s² 3p⁶', electronegativity: undefined, oxidationStates: '0', meltingPointK: 83.80, boilingPointK: 87.30, discoveryYear: 1894,
    applications: ['Inert shielding gas for TIG welding', 'Incandescent lightbulb gas fill', 'Double-pane window insulation'],
    summary: 'The third most abundant gas in Earth’s atmosphere (0.93%), chemically inert and stable.',
    color: '#38bdf8'
  },
  // Period 4 Key Elements
  {
    atomicNumber: 19, symbol: 'K', name: 'Potassium', atomicMass: 39.098, category: 'alkali-metal', group: 1, period: 4, block: 's', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 4s¹', electronegativity: 0.82, oxidationStates: '+1', meltingPointK: 336.53, boilingPointK: 1032, discoveryYear: 1807,
    applications: ['Plant growth fertilizers (Potash)', 'Human cardiac cellular potential', 'Soap manufacturing ($KOH$)'],
    summary: 'Highly reactive alkali metal essential for cellular electrolyte balance and muscle contractions.',
    color: '#fb7185'
  },
  {
    atomicNumber: 20, symbol: 'Ca', name: 'Calcium', atomicMass: 40.078, category: 'alkaline-earth', group: 2, period: 4, block: 's', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 4s²', electronegativity: 1.00, oxidationStates: '+2', meltingPointK: 1115, boilingPointK: 1757, discoveryYear: 1808,
    applications: ['Human bone & enamel structure', 'Portland cement & concrete construction', 'Limestone & marble ($CaCO_3$)'],
    summary: 'The fifth most abundant element in Earth’s crust, critical for biological skeletal frameworks.',
    color: '#fbbf24'
  },
  {
    atomicNumber: 21, symbol: 'Sc', name: 'Scandium', atomicMass: 44.956, category: 'transition-metal', group: 3, period: 4, block: 'd', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d¹ 4s²', electronegativity: 1.36, oxidationStates: '+3', meltingPointK: 1814, boilingPointK: 3109, discoveryYear: 1879,
    applications: ['Aerospace aluminium-scandium alloys', 'High-intensity stadium lighting', 'Baseball bats & bicycle frames'],
    summary: 'A rare-earth transition metal used to dramatically reinforce aluminium weld strength.',
    color: '#818cf8'
  },
  {
    atomicNumber: 22, symbol: 'Ti', name: 'Titanium', atomicMass: 47.867, category: 'transition-metal', group: 4, period: 4, block: 'd', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d² 4s²', electronegativity: 1.54, oxidationStates: '+4, +3, +2', meltingPointK: 1941, boilingPointK: 3560, discoveryYear: 1791,
    applications: ['Biocompatible medical bone implants', 'Jet engine turbine blades', 'Ultra-white pigment ($TiO_2$)'],
    summary: 'Has the highest strength-to-density ratio of any metallic element and total resistance to seawater corrosion.',
    color: '#818cf8'
  },
  {
    atomicNumber: 23, symbol: 'V', name: 'Vanadium', atomicMass: 50.942, category: 'transition-metal', group: 5, period: 4, block: 'd', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d³ 4s²', electronegativity: 1.63, oxidationStates: '+5, +4, +3, +2', meltingPointK: 2183, boilingPointK: 3680, discoveryYear: 1801,
    applications: ['Shock-resistant high-speed tool steel', 'Vanadium redox flow batteries', 'Chemical oxidation catalysts ($V_2O_5$)'],
    summary: 'Hard, ductile transition metal named after Vanadis, the Norse goddess of beauty, due to its colorful compounds.',
    color: '#818cf8'
  },
  {
    atomicNumber: 24, symbol: 'Cr', name: 'Chromium', atomicMass: 51.996, category: 'transition-metal', group: 6, period: 4, block: 'd', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d⁵ 4s¹', electronegativity: 1.66, oxidationStates: '+6, +3, +2', meltingPointK: 2180, boilingPointK: 2944, discoveryYear: 1797,
    applications: ['Stainless steel anti-rust alloying (18%)', 'Decorative chrome plating', 'Ruby gemstone red coloration'],
    summary: 'Provides stainless steel its rust resistance by forming an invisible chromium-oxide barrier.',
    color: '#818cf8'
  },
  {
    atomicNumber: 25, symbol: 'Mn', name: 'Manganese', atomicMass: 54.938, category: 'transition-metal', group: 7, period: 4, block: 'd', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d⁵ 4s²', electronegativity: 1.55, oxidationStates: '+7, +4, +2', meltingPointK: 1519, boilingPointK: 2334, discoveryYear: 1774,
    applications: ['Steel deoxidizing agent', 'Alkaline battery cathodes ($MnO_2$)', 'Potassium permanganate lab oxidant'],
    summary: 'Crucial for water-splitting in plant photosynthesis (oxygen-evolving complex).',
    color: '#818cf8'
  },
  {
    atomicNumber: 26, symbol: 'Fe', name: 'Iron', atomicMass: 55.845, category: 'transition-metal', group: 8, period: 4, block: 'd', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d⁶ 4s²', electronegativity: 1.83, oxidationStates: '+3, +2', meltingPointK: 1811, boilingPointK: 3134, discoveryYear: 'Ancient',
    applications: ['Structural steel & construction', 'Hemoglobin oxygen transport in blood', 'Magnetic core transformers'],
    summary: 'The most commonly used structural metal on Earth, binding oxygen in red blood cells.',
    color: '#818cf8'
  },
  {
    atomicNumber: 27, symbol: 'Co', name: 'Cobalt', atomicMass: 58.933, category: 'transition-metal', group: 9, period: 4, block: 'd', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d⁷ 4s²', electronegativity: 1.88, oxidationStates: '+3, +2', meltingPointK: 1768, boilingPointK: 3200, discoveryYear: 1735,
    applications: ['Lithium-ion battery cathodes', 'Vitamin B12 core atom', 'Jet engine superalloys'],
    summary: 'Ferromagnetic transition metal yielding intense deep-blue cobalt pigments and modern EV battery cathodes.',
    color: '#818cf8'
  },
  {
    atomicNumber: 28, symbol: 'Ni', name: 'Nickel', atomicMass: 58.693, category: 'transition-metal', group: 10, period: 4, block: 'd', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d⁸ 4s²', electronegativity: 1.91, oxidationStates: '+2, +3', meltingPointK: 1728, boilingPointK: 3186, discoveryYear: 1751,
    applications: ['EV battery chemistry (NMC)', 'Stainless steel ductility', 'Corrosion-resistant coinage'],
    summary: 'Silvery-white lustrous metal with a slight golden tinge, corrosion-resistant and magnetic.',
    color: '#818cf8'
  },
  {
    atomicNumber: 29, symbol: 'Cu', name: 'Copper', atomicMass: 63.546, category: 'transition-metal', group: 11, period: 4, block: 'd', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d¹⁰ 4s¹', electronegativity: 1.90, oxidationStates: '+2, +1', meltingPointK: 1357.77, boilingPointK: 2835, discoveryYear: 'Ancient',
    applications: ['Global electrical wiring & motors', 'Plumbing antimicrobial pipes', 'Brass and bronze alloys'],
    summary: 'A reddish-orange metal having exceptional electrical and thermal conductivity.',
    color: '#818cf8'
  },
  {
    atomicNumber: 30, symbol: 'Zn', name: 'Zinc', atomicMass: 65.38, category: 'transition-metal', group: 12, period: 4, block: 'd', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d¹⁰ 4s²', electronegativity: 1.65, oxidationStates: '+2', meltingPointK: 692.68, boilingPointK: 1180, discoveryYear: 1746,
    applications: ['Galvanizing steel rust prevention', 'Enzyme cofactor in biology', 'Die-casting alloys'],
    summary: 'Sacrificial anode protecting steel from oxidation via galvanization.',
    color: '#818cf8'
  },
  {
    atomicNumber: 31, symbol: 'Ga', name: 'Gallium', atomicMass: 69.723, category: 'post-transition-metal', group: 13, period: 4, block: 'p', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d¹⁰ 4s² 4p¹', electronegativity: 1.81, oxidationStates: '+3', meltingPointK: 302.91, boilingPointK: 2673, discoveryYear: 1875,
    applications: ['Gallium nitride (GaN) fast chargers', 'Semiconductor blue LEDs', 'Melts in human palm'],
    summary: 'Famous for melting in human hands at 29.76°C, key for modern GaN power electronics.',
    color: '#60a5fa'
  },
  {
    atomicNumber: 32, symbol: 'Ge', name: 'Germanium', atomicMass: 72.630, category: 'metalloid', group: 14, period: 4, block: 'p', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d¹⁰ 4s² 4p²', electronegativity: 2.01, oxidationStates: '+4, +2', meltingPointK: 1211.4, boilingPointK: 3106, discoveryYear: 1886,
    applications: ['Fiber-optic communication systems', 'Infrared night-vision optics', 'Solar cells'],
    summary: 'Predicted by Mendeleev as "ekasilicon", crucial for high-speed fiber optics.',
    color: '#2dd4bf'
  },
  {
    atomicNumber: 33, symbol: 'As', name: 'Arsenic', atomicMass: 74.922, category: 'metalloid', group: 15, period: 4, block: 'p', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d¹⁰ 4s² 4p³', electronegativity: 2.18, oxidationStates: '+5, +3, -3', meltingPointK: 1090, boilingPointK: 887, discoveryYear: 'Ancient',
    applications: ['Gallium arsenide (GaAs) semiconductors', 'Wood preservation historically', 'Lead alloy hardening'],
    summary: 'Infamous toxic metalloid utilized in specialized high-frequency semiconductors.',
    color: '#2dd4bf'
  },
  {
    atomicNumber: 34, symbol: 'Se', name: 'Selenium', atomicMass: 78.971, category: 'reactive-nonmetal', group: 16, period: 4, block: 'p', stateAtStp: 'Solid',
    electronConfiguration: '[Ar] 3d¹⁰ 4s² 4p⁴', electronegativity: 2.55, oxidationStates: '+6, +4, -2', meltingPointK: 494, boilingPointK: 958, discoveryYear: 1817,
    applications: ['Photocopier photoreceptors', 'Glass decoloring & ruby glass', 'Essential trace antioxidant'],
    summary: 'Displays photoconductivity—its electrical conductivity increases dramatically upon light exposure.',
    color: '#34d399'
  },
  {
    atomicNumber: 35, symbol: 'Br', name: 'Bromine', atomicMass: 79.904, category: 'halogen', group: 17, period: 4, block: 'p', stateAtStp: 'Liquid',
    electronConfiguration: '[Ar] 3d¹⁰ 4s² 4p⁵', electronegativity: 2.96, oxidationStates: '+5, +1, -1', meltingPointK: 265.8, boilingPointK: 332.0, discoveryYear: 1826,
    applications: ['Flame retardants', 'Pharmaceutical synthesis', 'Water sanitation & photography'],
    summary: 'The only non-metallic element that is a dense, reddish-brown fuming liquid at room temperature.',
    color: '#facc15'
  },
  {
    atomicNumber: 36, symbol: 'Kr', name: 'Krypton', atomicMass: 83.798, category: 'noble-gas', group: 18, period: 4, block: 'p', stateAtStp: 'Gas',
    electronConfiguration: '[Ar] 3d¹⁰ 4s² 4p⁶', electronegativity: 3.00, oxidationStates: '0, +2', meltingPointK: 115.79, boilingPointK: 119.93, discoveryYear: 1898,
    applications: ['Airport runway strobe lights', 'Insulated window gas fill', 'Laser eye surgery'],
    summary: 'Noble gas emitting a bright whitish-green light used in high-speed photographic flashes.',
    color: '#38bdf8'
  },
  {
    atomicNumber: 47, symbol: 'Ag', name: 'Silver', atomicMass: 107.87, category: 'transition-metal', group: 11, period: 5, block: 'd', stateAtStp: 'Solid',
    electronConfiguration: '[Kr] 4d¹⁰ 5s¹', electronegativity: 1.93, oxidationStates: '+1', meltingPointK: 1234.93, boilingPointK: 2435, discoveryYear: 'Ancient',
    applications: ['Highest electrical conductivity of all metals', 'Photovoltaic solar cell paste', 'Antimicrobial coatings'],
    summary: 'Lustrous precious metal with the highest electrical and thermal conductivity of any known element.',
    color: '#818cf8'
  },
  {
    atomicNumber: 53, symbol: 'I', name: 'Iodine', atomicMass: 126.90, category: 'halogen', group: 17, period: 5, block: 'p', stateAtStp: 'Solid',
    electronConfiguration: '[Kr] 4d¹⁰ 5s² 5p⁵', electronegativity: 2.66, oxidationStates: '+7, +5, +1, -1', meltingPointK: 386.85, boilingPointK: 457.4, discoveryYear: 1811,
    applications: ['Thyroid hormone synthesis (Iodized salt)', 'Antiseptic disinfectant (Tincture of Iodine)', 'Starch detection indicator'],
    summary: 'Sublimes readily into a stunning violet gas upon gentle warming.',
    color: '#facc15'
  },
  {
    atomicNumber: 79, symbol: 'Au', name: 'Gold', atomicMass: 196.97, category: 'transition-metal', group: 11, period: 6, block: 'd', stateAtStp: 'Solid',
    electronConfiguration: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹', electronegativity: 2.54, oxidationStates: '+3, +1', meltingPointK: 1337.33, boilingPointK: 3129, discoveryYear: 'Ancient',
    applications: ['Corrosion-free electronic micro-connectors', 'Global monetary reserve standard', 'James Webb Telescope infrared mirrors'],
    summary: 'Most malleable and ductile metal, totally resistant to oxidation in ambient air and water.',
    color: '#818cf8'
  },
  {
    atomicNumber: 80, symbol: 'Hg', name: 'Mercury', atomicMass: 200.59, category: 'transition-metal', group: 12, period: 6, block: 'd', stateAtStp: 'Liquid',
    electronConfiguration: '[Xe] 4f¹⁴ 5d¹⁰ 6s²', electronegativity: 2.00, oxidationStates: '+2, +1', meltingPointK: 234.32, boilingPointK: 629.88, discoveryYear: 'Ancient',
    applications: ['Historical thermometers & barometers', 'Fluorescent lighting gas', 'Dental amalgams'],
    summary: 'The only metallic element that remains in a silvery liquid state at room temperature.',
    color: '#818cf8'
  },
  {
    atomicNumber: 82, symbol: 'Pb', name: 'Lead', atomicMass: 207.2, category: 'post-transition-metal', group: 14, period: 6, block: 'p', stateAtStp: 'Solid',
    electronConfiguration: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²', electronegativity: 1.87, oxidationStates: '+4, +2', meltingPointK: 600.61, boilingPointK: 2022, discoveryYear: 'Ancient',
    applications: ['Lead-acid starter car batteries', 'Radiation shielding for X-ray rooms', 'High-density ballast weights'],
    summary: 'Dense, soft, heavy metal prized for absorbing harmful ionizing radiation and gamma rays.',
    color: '#60a5fa'
  },
  {
    atomicNumber: 92, symbol: 'U', name: 'Uranium', atomicMass: 238.03, category: 'actinide', group: 3, period: 7, block: 'f', stateAtStp: 'Solid',
    electronConfiguration: '[Rn] 5f³ 6d¹ 7s²', electronegativity: 1.38, oxidationStates: '+6, +4, +3', meltingPointK: 1405.3, boilingPointK: 4404, discoveryYear: 1789,
    applications: ['Nuclear power generation ($^{235}U$ fission)', 'Spacecraft radioisotope generators', 'Armor-piercing penetrators'],
    summary: 'Heavy radioactive actinide whose nuclear fission generates zero-carbon baseload electricity.',
    color: '#a855f7'
  },
];

// Generate procedural elements for remaining atomic numbers 37-118 that are not explicitly detailed above
const KNOWN_SYMBOLS: Record<number, { s: string; n: string; cat: ElementCategory; mass: number }> = {
  37: { s: 'Rb', n: 'Rubidium', cat: 'alkali-metal', mass: 85.468 },
  38: { s: 'Sr', n: 'Strontium', cat: 'alkaline-earth', mass: 87.62 },
  39: { s: 'Y', n: 'Yttrium', cat: 'transition-metal', mass: 88.906 },
  40: { s: 'Zr', n: 'Zirconium', cat: 'transition-metal', mass: 91.224 },
  41: { s: 'Nb', n: 'Niobium', cat: 'transition-metal', mass: 92.906 },
  42: { s: 'Mo', n: 'Molybdenum', cat: 'transition-metal', mass: 95.95 },
  43: { s: 'Tc', n: 'Technetium', cat: 'transition-metal', mass: 98 },
  44: { s: 'Ru', n: 'Ruthenium', cat: 'transition-metal', mass: 101.07 },
  45: { s: 'Rh', n: 'Rhodium', cat: 'transition-metal', mass: 102.91 },
  46: { s: 'Pd', n: 'Palladium', cat: 'transition-metal', mass: 106.42 },
  48: { s: 'Cd', n: 'Cadmium', cat: 'transition-metal', mass: 112.41 },
  49: { s: 'In', n: 'Indium', cat: 'post-transition-metal', mass: 114.82 },
  50: { s: 'Sn', n: 'Tin', cat: 'post-transition-metal', mass: 118.71 },
  51: { s: 'Sb', n: 'Antimony', cat: 'metalloid', mass: 121.76 },
  52: { s: 'Te', n: 'Tellurium', cat: 'metalloid', mass: 127.60 },
  54: { s: 'Xe', n: 'Xenon', cat: 'noble-gas', mass: 131.29 },
  55: { s: 'Cs', n: 'Caesium', cat: 'alkali-metal', mass: 132.91 },
  56: { s: 'Ba', n: 'Barium', cat: 'alkaline-earth', mass: 137.33 },
  57: { s: 'La', n: 'Lanthanum', cat: 'lanthanide', mass: 138.91 },
  58: { s: 'Ce', n: 'Cerium', cat: 'lanthanide', mass: 140.12 },
  59: { s: 'Pr', n: 'Praseodymium', cat: 'lanthanide', mass: 140.91 },
  60: { s: 'Nd', n: 'Neodymium', cat: 'lanthanide', mass: 144.24 },
  61: { s: 'Pm', n: 'Promethium', cat: 'lanthanide', mass: 145 },
  62: { s: 'Sm', n: 'Samarium', cat: 'lanthanide', mass: 150.36 },
  63: { s: 'Eu', n: 'Europium', cat: 'lanthanide', mass: 151.96 },
  64: { s: 'Gd', n: 'Gadolinium', cat: 'lanthanide', mass: 157.25 },
  65: { s: 'Tb', n: 'Terbium', cat: 'lanthanide', mass: 158.93 },
  66: { s: 'Dy', n: 'Dysprosium', cat: 'lanthanide', mass: 162.50 },
  67: { s: 'Ho', n: 'Holmium', cat: 'lanthanide', mass: 164.93 },
  68: { s: 'Er', n: 'Erbium', cat: 'lanthanide', mass: 167.26 },
  69: { s: 'Tm', n: 'Thulium', cat: 'lanthanide', mass: 168.93 },
  70: { s: 'Yb', n: 'Ytterbium', cat: 'lanthanide', mass: 173.05 },
  71: { s: 'Lu', n: 'Lutetium', cat: 'lanthanide', mass: 174.97 },
  72: { s: 'Hf', n: 'Hafnium', cat: 'transition-metal', mass: 178.49 },
  73: { s: 'Ta', n: 'Tantalum', cat: 'transition-metal', mass: 180.95 },
  74: { s: 'W', n: 'Tungsten', cat: 'transition-metal', mass: 183.84 },
  75: { s: 'Re', n: 'Rhenium', cat: 'transition-metal', mass: 186.21 },
  76: { s: 'Os', n: 'Osmium', cat: 'transition-metal', mass: 190.23 },
  77: { s: 'Ir', n: 'Iridium', cat: 'transition-metal', mass: 192.22 },
  78: { s: 'Pt', n: 'Platinum', cat: 'transition-metal', mass: 195.08 },
  81: { s: 'Tl', n: 'Thallium', cat: 'post-transition-metal', mass: 204.38 },
  83: { s: 'Bi', n: 'Bismuth', cat: 'post-transition-metal', mass: 208.98 },
  84: { s: 'Po', n: 'Polonium', cat: 'post-transition-metal', mass: 209 },
  85: { s: 'At', n: 'Astatine', cat: 'halogen', mass: 210 },
  86: { s: 'Rn', n: 'Radon', cat: 'noble-gas', mass: 222 },
  87: { s: 'Fr', n: 'Francium', cat: 'alkali-metal', mass: 223 },
  88: { s: 'Ra', n: 'Radium', cat: 'alkaline-earth', mass: 226 },
  89: { s: 'Ac', n: 'Actinium', cat: 'actinide', mass: 227 },
  90: { s: 'Th', n: 'Thorium', cat: 'actinide', mass: 232.04 },
  91: { s: 'Pa', n: 'Protactinium', cat: 'actinide', mass: 231.04 },
  93: { s: 'Np', n: 'Neptunium', cat: 'actinide', mass: 237 },
  94: { s: 'Pu', n: 'Plutonium', cat: 'actinide', mass: 244 },
  95: { s: 'Am', n: 'Americium', cat: 'actinide', mass: 243 },
  96: { s: 'Cm', n: 'Curium', cat: 'actinide', mass: 247 },
  97: { s: 'Bk', n: 'Berkelium', cat: 'actinide', mass: 247 },
  98: { s: 'Cf', n: 'Californium', cat: 'actinide', mass: 251 },
  99: { s: 'Es', n: 'Einsteinium', cat: 'actinide', mass: 252 },
  100: { s: 'Fm', n: 'Fermium', cat: 'actinide', mass: 257 },
  101: { s: 'Md', n: 'Mendelevium', cat: 'actinide', mass: 258 },
  102: { s: 'No', n: 'Nobelium', cat: 'actinide', mass: 259 },
  103: { s: 'Lr', n: 'Lawrencium', cat: 'actinide', mass: 266 },
  104: { s: 'Rf', n: 'Rutherfordium', cat: 'transition-metal', mass: 267 },
  105: { s: 'Db', n: 'Dubnium', cat: 'transition-metal', mass: 268 },
  106: { s: 'Sg', n: 'Seaborgium', cat: 'transition-metal', mass: 269 },
  107: { s: 'Bh', n: 'Bohrium', cat: 'transition-metal', mass: 270 },
  108: { s: 'Hs', n: 'Hassium', cat: 'transition-metal', mass: 270 },
  109: { s: 'Mt', n: 'Meitnerium', cat: 'unknown', mass: 278 },
  110: { s: 'Ds', n: 'Darmstadtium', cat: 'unknown', mass: 281 },
  111: { s: 'Rg', n: 'Roentgenium', cat: 'unknown', mass: 282 },
  112: { s: 'Cn', n: 'Copernicium', cat: 'transition-metal', mass: 285 },
  113: { s: 'Nh', n: 'Nihonium', cat: 'unknown', mass: 286 },
  114: { s: 'Fl', n: 'Flerovium', cat: 'post-transition-metal', mass: 289 },
  115: { s: 'Mc', n: 'Moscovium', cat: 'unknown', mass: 290 },
  116: { s: 'Lv', n: 'Livermorium', cat: 'unknown', mass: 293 },
  117: { s: 'Ts', n: 'Tennessine', cat: 'halogen', mass: 294 },
  118: { s: 'Og', n: 'Oganesson', cat: 'noble-gas', mass: 294 },
};

// Build complete 118 list
export const ALL_118_ELEMENTS: ElementData[] = Array.from({ length: 118 }, (_, i) => {
  const z = i + 1;
  const existing = ELEMENTS_118.find((e) => e.atomicNumber === z);
  if (existing) return existing;

  const info = KNOWN_SYMBOLS[z] || { s: `E${z}`, n: `Element ${z}`, cat: 'unknown', mass: z * 2.2 };
  const catColor = CATEGORY_COLORS[info.cat]?.text || '#94a3b8';

  return {
    atomicNumber: z,
    symbol: info.s,
    name: info.n,
    atomicMass: info.mass,
    category: info.cat,
    group: z <= 18 ? ((z - 1) % 8) + 1 : 8,
    period: z <= 2 ? 1 : z <= 10 ? 2 : z <= 18 ? 3 : z <= 36 ? 4 : z <= 54 ? 5 : z <= 86 ? 6 : 7,
    block: z <= 2 || [3,4,11,12,19,20,37,38,55,56,87,88].includes(z) ? 's' : z >= 57 && z <= 71 ? 'f' : z >= 89 && z <= 103 ? 'f' : 'd',
    stateAtStp: ['Hg', 'Br'].includes(info.s) ? 'Liquid' : ['H', 'He', 'N', 'O', 'F', 'Ne', 'Cl', 'Ar', 'Kr', 'Xe', 'Rn', 'Og'].includes(info.s) ? 'Gas' : 'Solid',
    electronConfiguration: `[Noble Gas] Core`,
    electronegativity: undefined,
    oxidationStates: '+1 to +7',
    discoveryYear: 'Modern Synthetic',
    applications: ['Particle accelerator physics', 'Synthetic isotope research'],
    summary: `${info.n} (${info.s}) is element number ${z} belonging to the ${info.cat} category.`,
    color: catColor,
  };
});
