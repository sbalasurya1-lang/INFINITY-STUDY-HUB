import React, { useState, useEffect, useRef } from 'react';
import { FormattedText } from './FormattedText';
import {
  Brain,
  Sparkles,
  HelpCircle,
  Lightbulb,
  Zap,
  RotateCcw,
  CheckCircle2,
  XCircle,
  BookOpen,
  Award,
  Eye,
  EyeOff,
  Grid,
  Gamepad2,
  Trophy,
  Send,
  Bot,
  User,
  Copy,
  Check,
  RefreshCw,
  Info,
  Search,
  ChevronRight,
  Layers,
  Crown,
  Star,
  ShieldCheck,
  Lock,
  X
} from 'lucide-react';
import Markdown from 'react-markdown';
import { UserProfile } from '../types';
import { CLASS_CHAPTERS_DATA } from '../data/chaptersData';
import { VoiceInputButton } from './VoiceInputButton';

export interface BrainBadge {
  id: string;
  levelRequired: number;
  title: string;
  subtitle: string;
  gradient: string;
  border: string;
  textColor: string;
  description: string;
}

export const BRAIN_BADGES: BrainBadge[] = [
  {
    id: 'lvl-1',
    levelRequired: 1,
    title: '🧠 Spark Initiate',
    subtitle: 'Level 1 Badge',
    gradient: 'from-amber-500 via-orange-500 to-amber-600',
    border: 'border-amber-300',
    textColor: 'text-amber-300',
    description: 'Welcome to Brain Hub! Sparked your cognitive journey with initial logic & memory practice.'
  },
  {
    id: 'lvl-2',
    levelRequired: 2,
    title: '⚡ Silver Mind Ninja',
    subtitle: 'Level 2 Badge (50 PTS Cleared!)',
    gradient: 'from-slate-300 via-zinc-200 to-slate-400',
    border: 'border-slate-200',
    textColor: 'text-slate-200',
    description: 'Achieved 50 Score Points! Mastered speed recall, word searches & cognitive challenges.'
  },
  {
    id: 'lvl-3',
    levelRequired: 3,
    title: '🔥 Golden Logic Knight',
    subtitle: 'Level 3 Badge (100 Total PTS!)',
    gradient: 'from-amber-400 via-yellow-300 to-amber-600',
    border: 'border-amber-200',
    textColor: 'text-amber-200',
    description: 'Achieved Level 3! Outstanding analytical thinking, riddle solving & memory mastery.'
  },
  {
    id: 'lvl-4',
    levelRequired: 4,
    title: '💎 Diamond Synapse Scholar',
    subtitle: 'Level 4 Badge (150 Total PTS!)',
    gradient: 'from-cyan-400 via-blue-400 to-indigo-500',
    border: 'border-cyan-200',
    textColor: 'text-cyan-200',
    description: 'Achieved Level 4! Sharp mental fortitude, complex puzzle decoding & vocabulary conqueror.'
  },
  {
    id: 'lvl-5',
    levelRequired: 5,
    title: '👑 Cosmic Brain Master',
    subtitle: 'Level 5 Badge (200 Total PTS!)',
    gradient: 'from-purple-500 via-pink-500 to-rose-500',
    border: 'border-pink-300',
    textColor: 'text-pink-200',
    description: 'Achieved Level 5! Elite cognitive master of memory games, crosswords & mind benders.'
  },
  {
    id: 'lvl-6',
    levelRequired: 6,
    title: '🔮 Quantum Neuro Wizard',
    subtitle: 'Level 6 Badge (250 Total PTS!)',
    gradient: 'from-indigo-500 via-purple-600 to-pink-600',
    border: 'border-purple-300',
    textColor: 'text-purple-200',
    description: 'Achieved Level 6! Unstoppable cognitive wizard, solving high-level logic & memory trials.'
  },
  {
    id: 'lvl-7',
    levelRequired: 7,
    title: '🌌 Multiverse Logic Archon',
    subtitle: 'Level 7 Badge (300 Total PTS!)',
    gradient: 'from-emerald-400 via-teal-500 to-cyan-600',
    border: 'border-emerald-300',
    textColor: 'text-emerald-200',
    description: 'Achieved Level 7! Supreme mental acuity, peerless problem solver across all subjects.'
  },
  {
    id: 'lvl-8',
    levelRequired: 8,
    title: '⚡ Cybernetic Hyper-Mind',
    subtitle: 'Level 8 Badge (350 Total PTS!)',
    gradient: 'from-rose-500 via-red-500 to-amber-500',
    border: 'border-rose-300',
    textColor: 'text-rose-200',
    description: 'Achieved Level 8! Hyper-cognitive intelligence operating at maximum brainpower.'
  },
  {
    id: 'lvl-9',
    levelRequired: 9,
    title: '🌟 Celestial Wisdom Sovereign',
    subtitle: 'Level 9 Badge (400 Total PTS!)',
    gradient: 'from-yellow-300 via-amber-400 to-orange-500',
    border: 'border-yellow-200',
    textColor: 'text-yellow-200',
    description: 'Achieved Level 9! Celestial sovereign of wisdom and logical excellence.'
  },
  {
    id: 'lvl-10',
    levelRequired: 10,
    title: '♾️ Infinity Brain Legend',
    subtitle: 'Level 10 Badge (450+ Total PTS!)',
    gradient: 'from-fuchsia-500 via-purple-500 to-indigo-600',
    border: 'border-fuchsia-300',
    textColor: 'text-fuchsia-200',
    description: 'Achieved Level 10! The ultimate cognitive legend in Infinity Study Brain Corner!'
  }
];

interface BrainHubViewProps {
  user?: UserProfile;
  onSaveToNotes?: (title: string, content: string, subject: string, grade: string) => void;
}

// Preset Mind Benders
const PRESET_MIND_BENDERS = [
  {
    id: 'mb-1',
    title: 'The Two Ropes & Burning Time',
    category: 'Logic & Physics',
    difficulty: 'Hard',
    question: 'You have two non-uniform ropes. Each rope takes exactly 60 minutes to burn completely from end to end, but they burn at inconsistent speeds. How can you measure exactly 45 minutes using only these two ropes and a lighter?',
    hint: 'Think about lighting both ends of a rope at the same time!',
    solution: '1. Light BOTH ends of Rope A, and ONE end of Rope B simultaneously.\n2. When Rope A finishes burning completely (exactly 30 minutes pass), light the OTHER end of Rope B.\n3. Since Rope B was already burning for 30 minutes, it has 30 minutes of burn time remaining. Lighting its other end burns it out in half that time (15 minutes).\n4. Total time elapsed = 30 mins + 15 mins = **45 minutes**!',
    detailsBreakdown: '### Deep Logical & Physics Breakdown:\n- **Uniform vs. Non-Uniform Burn Rate**: Since the ropes burn non-uniformly, 1/2 of the rope does NOT mean 30 minutes of burn time.\n- **Simultaneous Dual-End Ignition**: Lighting both ends doubles the speed of consumption. Thus, a 60-minute rope lit from both ends consumes in 30 minutes regardless of non-uniform density.\n- **Remaining Time Tracking**: Once 30 minutes elapse, Rope B has 30 minutes of remaining life. Lighting its opposite end cuts the remaining 30 minutes down to 15 minutes.\n- **Exam Application**: Exercises logical state tracking and rate-time-distance problem solving.'
  },
  {
    id: 'mb-2',
    title: 'The Light Bulb & Three Switches',
    category: 'Lateral Thinking',
    difficulty: 'Medium',
    question: 'You are outside a closed room with 3 light switches. Inside the room is a single light bulb. You cannot see inside the room while outside. You may flip switches as much as you want, but you can enter the room ONCE. How can you identify the switch?',
    hint: 'Light bulbs produce heat energy when left on for a while!',
    solution: '1. Turn Switch 1 ON and leave it on for 5 minutes so the bulb warms up.\n2. Turn Switch 1 OFF, and turn Switch 2 ON.\n3. Walk into the room.\n- If light is ON → **Switch 2**.\n- If light is OFF but WARM → **Switch 1**.\n- If light is OFF and COLD → **Switch 3**!',
    detailsBreakdown: '### Deep Logical & Physics Breakdown:\n- **Thermal Energy Transfer**: An incandescent bulb transforms electric energy into radiant light and thermal energy (heat).\n- **Information Expansion**: You need to test 3 variables with 1 observation. Standard binary state (ON/OFF) gives 2 outcomes. Adding the thermal state (WARM/COLD) expands outcomes to 3!\n- **Exam Takeaway**: Solves constraint-bound information theory problems by leveraging secondary physical properties.'
  },
  {
    id: 'mb-3',
    title: 'The Speeding Train & Tunnel Math',
    category: 'CBSE Math & Speed Logic',
    difficulty: 'Genius',
    question: 'A train 200 meters long is traveling at 60 km/h. It approaches a tunnel that is 1000 meters long. How much time (in seconds) does it take for the ENTIRE train to pass completely through the tunnel?',
    hint: 'Total distance = tunnel length + train length! Speed in m/s = 60 × (5/18).',
    solution: '1. Total distance = Tunnel length (1000m) + Train length (200m) = **1200 meters**.\n2. Speed in m/s = 60 × (5/18) = 50/3 m/s ≈ 16.67 m/s.\n3. Time = Distance / Speed = 1200 / (50/3) = 1200 × (3/50) = **72 seconds**!',
    detailsBreakdown: '### Deep Step-by-Step Math Breakdown:\n- **Step 1: Total Displacement**: For the entire train (from engine tip to rear guard van) to cross the tunnel, the front engine travels through the tunnel (1000m) plus another train length (200m) so the last carriage exits. Total = 1200m.\n- **Step 2: Unit Conversion**: Convert 60 km/h to meters per second by multiplying by 5/18: 60 × (5/18) = 50/3 m/s.\n- **Step 3: Formula Application**: Time = Distance / Speed = 1200 / (50/3) = 1200 × 3 / 50 = 72 seconds.\n- **CBSE Board Exam Tip**: Frequently asked in Class 9/10 Kinematics and Speed-Distance-Time algebra problems.'
  },
  {
    id: 'mb-4',
    title: 'The Heavy Coin & Balance Scale',
    category: 'Mathematical Reasoning',
    difficulty: 'Medium',
    question: 'You have 9 identical-looking coins, but 1 is slightly heavier than the rest. You have a two-pan balance scale. What is the minimum number of weighings needed to guarantee finding the heavy coin?',
    hint: 'Divide the coins into 3 groups of 3 coins each instead of 2 groups of 4!',
    solution: 'Minimum weighings = **2 weighings**!\n1. **Weighing 1**: Put 3 coins on Pan A, 3 coins on Pan B, set 3 aside.\n   - If A = B, heavy coin is in the set-aside group.\n   - If A ≠ B, take the heavier pan group.\n2. **Weighing 2**: Take the 3 coins containing the heavy coin. Put 1 on Pan A, 1 on Pan B, set 1 aside. You will immediately pinpoint the heavy coin!',
    detailsBreakdown: '### Deep Logical Breakdown:\n- **Ternary Decision Tree**: A 2-pan balance scale has 3 outcomes per weighing: Left Heavy, Right Heavy, or Equal. Thus 3^N states can be resolved in N weighings.\n- **3^2 = 9**: With 2 weighings, you can resolve up to 9 coins (3 × 3 = 9).\n- **Algorithm**: Always divide candidates into 3 equal sets (3, 3, 3).'
  }
];

// Preset Mnemonics & Memory Tricks
const PRESET_MNEMONICS = [
  {
    id: 'mn-1',
    topic: 'Periodic Table (First 20 Elements)',
    subject: 'Chemistry',
    technique: 'Acronym & Story',
    trick: '**"Hi, Hello Little Berry Brown Chemical Nuts On Friday Night, Naughty Maggies Always Sip Pepsi Soda Clean Air K-Cake!"**',
    breakdown: 'H (Hydrogen), He (Helium), Li (Lithium), Be (Beryllium), B (Boron), C (Carbon), N (Nitrogen), O (Oxygen), F (Fluorine), Ne (Neon), Na (Sodium), Mg (Magnesium), Al (Aluminium), Si (Silicon), P (Phosphorus), S (Sulfur), Cl (Chlorine), Ar (Argon), K (Potassium), Ca (Calcium).'
  },
  {
    id: 'mn-2',
    topic: 'Trigonometric Ratios (Sin, Cos, Tan)',
    subject: 'Mathematics',
    technique: 'Rhyme & Acronym',
    trick: '**"Some People Have, Curly Brown Hair, Through Proper Brushing"**',
    breakdown: '• **Sin θ** = Perpendicular / Hypotenuse (P/H)\n• **Cos θ** = Base / Hypotenuse (B/H)\n• **Tan θ** = Perpendicular / Base (P/B)'
  },
  {
    id: 'mn-3',
    topic: 'Biological Classification Hierarchy',
    subject: 'Biology',
    technique: 'Fun Sentence',
    trick: '**"Dear King Philip Came Over For Good Soup"**',
    breakdown: 'Domain, Kingdom, Phylum, Class, Order, Family, Genus, Species.'
  },
  {
    id: 'mn-4',
    topic: 'Mughal Emperors Chronology',
    subject: 'History',
    technique: 'Acronym',
    trick: '**"BHAJSA"**',
    breakdown: 'Babur → Humayun → Akbar → Jahangir → Shah Jahan → Aurangzeb.'
  }
];

// Word Search Vocabulary Data & Grid Generator
export interface WordSearchItem {
  word: string;
  clue: string;
  definition: string;
}

export interface PlacedWordItem extends WordSearchItem {
  cells: { r: number; c: number }[];
  color: string;
}

const PALETTE_COLORS = [
  'bg-pink-600 text-white border-pink-300 ring-2 ring-pink-400',
  'bg-emerald-600 text-white border-emerald-300 ring-2 ring-emerald-400',
  'bg-amber-500 text-slate-950 border-amber-200 ring-2 ring-amber-300 font-black',
  'bg-cyan-500 text-slate-950 border-cyan-200 ring-2 ring-cyan-300 font-black',
  'bg-purple-600 text-white border-purple-300 ring-2 ring-purple-400',
  'bg-indigo-600 text-white border-indigo-300 ring-2 ring-indigo-400',
  'bg-rose-600 text-white border-rose-300 ring-2 ring-rose-400',
  'bg-teal-600 text-white border-teal-300 ring-2 ring-teal-400',
];

export function generateWordSearchGrid(
  wordsData: WordSearchItem[],
  gridSize = 10
): { grid: string[][]; placedWords: PlacedWordItem[] } {
  const grid: string[][] = Array.from({ length: gridSize }, () =>
    Array(gridSize).fill('')
  );

  const directions = [
    { dr: 0, dc: 1 },   // Horizontal right
    { dr: 1, dc: 0 },   // Vertical down
    { dr: 1, dc: 1 },   // Diagonal down-right
    { dr: -1, dc: 1 },  // Diagonal up-right
    { dr: 0, dc: -1 },  // Horizontal left
    { dr: -1, dc: 0 },  // Vertical up
  ];

  const placedWords: PlacedWordItem[] = [];
  const sortedWords = [...wordsData].sort((a, b) => b.word.length - a.word.length);

  sortedWords.forEach((item, index) => {
    const cleanWord = item.word.toUpperCase().replace(/[^A-Z]/g, '');
    if (!cleanWord || cleanWord.length > gridSize) return;

    let placed = false;
    let attempts = 0;

    while (!placed && attempts < 250) {
      attempts++;
      const dir = directions[Math.floor(Math.random() * directions.length)];
      const startR = Math.floor(Math.random() * gridSize);
      const startC = Math.floor(Math.random() * gridSize);

      const endR = startR + dir.dr * (cleanWord.length - 1);
      const endC = startC + dir.dc * (cleanWord.length - 1);

      if (endR >= 0 && endR < gridSize && endC >= 0 && endC < gridSize) {
        let fits = true;
        const tempCells: { r: number; c: number }[] = [];

        for (let i = 0; i < cleanWord.length; i++) {
          const r = startR + dir.dr * i;
          const c = startC + dir.dc * i;
          const char = cleanWord[i];

          if (grid[r][c] !== '' && grid[r][c] !== char) {
            fits = false;
            break;
          }
          tempCells.push({ r, c });
        }

        if (fits) {
          tempCells.forEach(({ r, c }, i) => {
            grid[r][c] = cleanWord[i];
          });

          placedWords.push({
            ...item,
            word: cleanWord,
            cells: tempCells,
            color: PALETTE_COLORS[index % PALETTE_COLORS.length],
          });

          placed = true;
        }
      }
    }
  });

  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (grid[r][c] === '') {
        grid[r][c] = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
      }
    }
  }

  return { grid, placedWords };
}

export const WORD_SEARCH_STAGES: { [key: string]: WordSearchItem[][] } = {
  Science: [
    // Stage 1
    [
      { word: 'STOMATA', clue: 'Microscopic pores on leaves for gas exchange', definition: 'Tiny pores present on the epidermis of leaves that regulate transpiration and gas diffusion.' },
      { word: 'GLUCOSE', clue: 'Simple sugar synthesized during photosynthesis', definition: 'A 6-carbon monosaccharide molecule (C₆H₁₂O₆) produced by plant chloroplasts as chemical energy.' },
      { word: 'NEURON', clue: 'Functional unit of human nervous system', definition: 'A specialized nerve cell that transmits electrical and chemical nerve impulses throughout the body.' },
      { word: 'VALENCE', clue: 'Combining capacity of an atom element', definition: 'The number of electrons an atom can gain, lose, or share to attain a stable noble gas configuration.' },
      { word: 'GENETICS', clue: 'Study of heredity and variation', definition: 'The branch of biology studying how physical traits and DNA sequences are inherited across generations.' }
    ],
    // Stage 2
    [
      { word: 'ENZYME', clue: 'Biological catalyst that speeds up chemical reactions', definition: 'A specialized protein molecule accelerating metabolic biochemical reactions.' },
      { word: 'CORNEA', clue: 'Transparent front part of the human eye', definition: 'The clear outer layer focusing light rays onto the crystalline lens.' },
      { word: 'ISOTOPE', clue: 'Atoms of same element with different neutron numbers', definition: 'Variants of a chemical element sharing equal atomic numbers but different atomic masses.' },
      { word: 'OZONE', clue: 'Triatomic oxygen molecule absorbing UV radiation', definition: 'O₃ gas in the stratosphere shielding Earth from harmful ultraviolet solar radiation.' },
      { word: 'REFLECTION', clue: 'Bouncing back of light rays from a polished surface', definition: 'Optical phenomenon where light waves bounce off a reflective interface.' }
    ],
    // Stage 3
    [
      { word: 'MITOSIS', clue: 'Cell division resulting in two identical daughter cells', definition: 'Process of somatic nuclear division maintaining identical diploid chromosome count.' },
      { word: 'PROTON', clue: 'Positively charged subatomic particle in nucleus', definition: 'Subatomic particle with +1 fundamental charge located inside atomic nuclei.' },
      { word: 'FLOWER', clue: 'Reproductive organ of angiosperm plants', definition: 'Modified angiosperm shoot structure containing stamens, carpels, petals, and sepals.' },
      { word: 'KINETIC', clue: 'Energy possessed by an object due to motion', definition: 'Mechanical energy stored in moving bodies, calculated as ½ mv².' },
      { word: 'GRAVITY', clue: 'Universal attractive force between masses', definition: 'Fundamental physical interaction attracting all bodies proportional to mass.' }
    ],
    // Stage 4
    [
      { word: 'RESISTOR', clue: 'Passive component opposing electric current flow', definition: 'Circuit component obeying V = IR to regulate electrical current intensity.' },
      { word: 'METALS', clue: 'Electropositive elements forming cations easily', definition: 'Malleable, ductile, heat/electricity conducting elements with low ionization energy.' },
      { word: 'PHLOEM', clue: 'Plant vascular tissue transporting synthesized food', definition: 'Complex tissue conducting organic nutrients from photosynthetic leaves.' },
      { word: 'NUCLEUS', clue: 'Central organelle housing cellular DNA chromatin', definition: 'Double-membrane organelle controlling eukaryotic gene expression and heredity.' },
      { word: 'SYNAPSE', clue: 'Microscopic junction between two communicating neurons', definition: 'Specialized junction across which chemical neurotransmitters diffuse.' }
    ]
  ],
  Mathematics: [
    // Stage 1
    [
      { word: 'MATRIX', clue: 'Rectangular array of numbers in rows & columns', definition: 'A mathematical grid of numbers or variables used in linear algebra and system equation solving.' },
      { word: 'TANGENT', clue: 'Line touching a circle curve at exactly one point', definition: 'A straight line that contacts a circle or curve at one unique point without intersecting it.' },
      { word: 'POLY', clue: 'Polynomial expression with multiple terms', definition: 'An algebraic expression consisting of variables and coefficients involving non-negative exponent terms.' },
      { word: 'LOGIC', clue: 'Reasoning according to strict principles', definition: 'Systematic study of valid inference, mathematical proofs, and truth tables.' },
      { word: 'VECTOR', clue: 'Quantity having both magnitude and direction', definition: 'A mathematical entity characterized by a numerical value, unit, and spatial direction vector.' }
    ],
    // Stage 2
    [
      { word: 'RADIUS', clue: 'Distance from center of circle to its boundary', definition: 'Straight line segment connecting the geometric center of a circle or sphere to its perimeter.' },
      { word: 'SECANT', clue: 'Line intersecting a circle at two distinct points', definition: 'A straight line cutting through a circle boundary at two points.' },
      { word: 'MEDIAN', clue: 'Middle value of a sorted numerical data set', definition: 'Statistical measure of central tendency dividing an ordered sample set into two equal halves.' },
      { word: 'SLOPE', clue: 'Gradient or steepness of a straight line', definition: 'Ratio of vertical change to horizontal change (rise over run) between two points.' },
      { word: 'PYTHAGORAS', clue: 'Ancient theorem relating sides of right triangle', definition: 'a² + b² = c² relation in Euclidean geometry for right-angled triangles.' }
    ],
    // Stage 3
    [
      { word: 'SPHERE', clue: 'Perfectly round three-dimensional solid shape', definition: '3D geometric object where every surface point is equidistant from center.' },
      { word: 'COSINE', clue: 'Trigonometric ratio of Adjacent to Hypotenuse', definition: 'Primary trigonometric function cos(θ) representing x-coordinate on unit circle.' },
      { word: 'FACTOR', clue: 'Number dividing another number completely', definition: 'An integer dividing another integer with zero remainder.' },
      { word: 'CHORD', clue: 'Line segment joining two points on a curve', definition: 'Straight line segment whose both endpoints lie on a circle arc.' },
      { word: 'QUADRATIC', clue: 'Algebraic equation with degree two', definition: 'Polynomial equation in form ax² + bx + c = 0 solved via quadratic formula.' }
    ]
  ],
  'Social Science': [
    // Stage 1
    [
      { word: 'PREAMBLE', clue: 'Introductory statement of the Constitution', definition: 'The introductory guide declaring the core sovereign, socialist, secular, democratic republic principles of India.' },
      { word: 'FEDERAL', clue: 'Division of power between Central & State', definition: 'A system of government where power is constitutionally distributed between national and regional authorities.' },
      { word: 'ALLUVIAL', clue: 'Most fertile soil found in Northern Plains', definition: 'Rich soil deposited by river silt (Indus, Ganga, Brahmaputra) ideal for agriculture.' },
      { word: 'SWARAJ', clue: 'Self-rule concept popularized during freedom movement', definition: 'Mahatma Gandhi\'s philosophy of self-governance, economic independence, and moral self-restraint.' },
      { word: 'REPUBLIC', clue: 'State where power is held by people & elected reps', definition: 'Government system without hereditary monarch where head of state is elected.' }
    ],
    // Stage 2
    [
      { word: 'DEMOCRACY', clue: 'Government of the people, by the people, for the people', definition: 'System of governance where sovereign power is vested in voting citizens.' },
      { word: 'TARIFF', clue: 'Tax imposed on imported foreign goods', definition: 'Customs duty placed on imports to regulate trade and protect domestic industry.' },
      { word: 'RICE', clue: 'Staple food crop requiring high rainfall and warmth', definition: 'Major kharif cereal crop grown extensively in alluvial coastal and river delta plains.' },
      { word: 'SECULAR', clue: 'State guaranteeing equal respect to all religions', definition: 'Constitutional principle ensuring state neutrality without an official religion.' },
      { word: 'MONSOON', clue: 'Seasonal wind bringing crucial rain to India', definition: 'Atmospheric wind pattern bringing summer precipitation across South Asia.' }
    ],
    // Stage 3
    [
      { word: 'JUDICIARY', clue: 'System of courts upholding law and rights', definition: 'Independent organ of government interpreting laws and administering constitutional justice.' },
      { word: 'TECTONIC', clue: 'Massive moving plates forming Earth\'s crust', definition: 'Lithospheric plates whose movements trigger earthquakes, mountains, and continental drift.' },
      { word: 'FREEDOM', clue: 'Fundamental right to liberty and free speech', definition: 'Civil liberties protected under Article 19 of the Constitution of India.' },
      { word: 'MINERALS', clue: 'Naturally occurring inorganic substances with definite composition', definition: 'Geological resources like iron ore, coal, and bauxite vital for industrial economy.' },
      { word: 'SUFFRAGE', clue: 'Right to vote in democratic political elections', definition: 'Universal adult franchise guaranteeing equal voting rights to all citizens above 18.' }
    ]
  ]
};

// Interactive Playable Crossword
interface CrosswordGridCell {
  row: number;
  col: number;
  letter: string;
  number?: number;
}

const CROSSWORD_PUZZLES = [
  {
    id: 'cw-1',
    title: 'Science & Physics Mind Crossword',
    gridSize: 5,
    cells: [
      { row: 0, col: 0, letter: 'O', number: 1 },
      { row: 0, col: 1, letter: 'H' },
      { row: 0, col: 2, letter: 'M', number: 2 },
      { row: 0, col: 3, letter: '' },
      { row: 0, col: 4, letter: '' },
      { row: 1, col: 0, letter: 'X' },
      { row: 1, col: 1, letter: '' },
      { row: 1, col: 2, letter: 'A' },
      { row: 1, col: 3, letter: '' },
      { row: 1, col: 4, letter: '' },
      { row: 2, col: 0, letter: 'Y', number: 3 },
      { row: 2, col: 1, letter: 'R' },
      { row: 2, col: 2, letter: 'S' },
      { row: 2, col: 3, letter: 'S' },
      { row: 2, col: 4, letter: '' },
      { row: 3, col: 0, letter: 'G' },
      { row: 3, col: 1, letter: '' },
      { row: 3, col: 2, letter: 'S' },
      { row: 3, col: 3, letter: '' },
      { row: 3, col: 4, letter: '' },
      { row: 4, col: 0, letter: 'E', number: 4 },
      { row: 4, col: 1, letter: 'L' },
      { row: 4, col: 2, letter: 'E' },
      { row: 4, col: 3, letter: 'C' },
      { row: 4, col: 4, letter: 'T' }
    ] as CrosswordGridCell[],
    across: [
      { num: 1, clue: 'Unit of electrical resistance (3 letters)', answer: 'OHM' },
      { num: 3, clue: 'Abbreviation for year/rate (2 letters)', answer: 'YR' },
      { num: 4, clue: 'Negatively charged particle stream start (ELECT...) (5 letters)', answer: 'ELECT' }
    ],
    down: [
      { num: 1, clue: 'Gas essential for human respiration (OXYG...) (4 letters)', answer: 'OXYG' },
      { num: 2, clue: 'Quantity of matter in an object (3 letters)', answer: 'MASS' }
    ]
  }
];

export const BrainHubView: React.FC<BrainHubViewProps> = ({ user, onSaveToNotes }) => {
  const [activeSubTab, setActiveSubTab] = useState<'memory_game' | 'mind_benders' | 'mnemonics' | 'word_search' | 'crossword' | 'brain_ai'>('memory_game');

  // Persistent Level, Badges & Memory Score Engine
  const [brainLevel, setBrainLevel] = useState<number>(() => {
    const saved = localStorage.getItem('infinity_brain_level') || localStorage.getItem('carmelites_brain_level');
    return saved ? parseInt(saved, 10) : 1;
  });

  const [score, setScore] = useState<number>(() => {
    const saved = localStorage.getItem('infinity_memory_score') || localStorage.getItem('carmelites_memory_score');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [bestScore, setBestScore] = useState<number>(() => {
    const saved = localStorage.getItem('infinity_best_memory_score') || localStorage.getItem('carmelites_best_memory_score');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(() => {
    const saved = localStorage.getItem('infinity_unlocked_badges') || localStorage.getItem('carmelites_unlocked_badges');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    return ['lvl-1']; // Level 1 badge unlocked by default
  });

  const [newBadgeModal, setNewBadgeModal] = useState<BrainBadge | null>(null);
  const [showBadgesGallery, setShowBadgesGallery] = useState<boolean>(false);
  const [pointToast, setPointToast] = useState<string | null>(null);

  const awardMemoryPoints = (pts = 5, reason = '') => {
    setScore((prevScore) => {
      let accumScore = prevScore + pts;
      let curLevel = brainLevel;
      let badgeToModal: BrainBadge | null = null;

      // When completing 50 score points: level increases, badge awarded, score resets to remainder (0 to 49)
      if (accumScore >= 50) {
        const levelsEarned = Math.floor(accumScore / 50);
        accumScore = accumScore % 50;
        curLevel = curLevel + levelsEarned;

        setBrainLevel(curLevel);
        localStorage.setItem('infinity_brain_level', curLevel.toString());

        setUnlockedBadges((prevBadges) => {
          const newBadgesList = [...prevBadges];
          for (let l = 1; l <= curLevel; l++) {
            const b = BRAIN_BADGES.find((badge) => badge.levelRequired === l);
            if (b && !newBadgesList.includes(b.id)) {
              newBadgesList.push(b.id);
              badgeToModal = b;
            }
          }
          localStorage.setItem('infinity_unlocked_badges', JSON.stringify(newBadgesList));
          return newBadgesList;
        });

        if (badgeToModal) {
          setNewBadgeModal(badgeToModal);
        }
      }

      localStorage.setItem('infinity_memory_score', accumScore.toString());
      if (accumScore > bestScore) {
        setBestScore(accumScore);
        localStorage.setItem('infinity_best_memory_score', accumScore.toString());
      }
      return accumScore;
    });

    setPointToast(`+${pts} PTS! ${reason}`);
    setTimeout(() => {
      setPointToast(null);
    }, 2500);
  };

  // Mind Benders State
  const [revealedBenders, setRevealedBenders] = useState<{ [key: string]: boolean }>({});
  const [hintsShown, setHintsShown] = useState<{ [key: string]: boolean }>({});
  const [userGuesses, setUserGuesses] = useState<{ [key: string]: string }>({});
  const [aiEvaluations, setAiEvaluations] = useState<{ [key: string]: { text: string; isCorrect: boolean } }>({});
  const [evaluatingBenderId, setEvaluatingBenderId] = useState<string | null>(null);
  const [activeDetailsBender, setActiveDetailsBender] = useState<(typeof PRESET_MIND_BENDERS)[0] | null>(null);

  // Custom Memory Tricks State
  const [selectedGrade, setSelectedGrade] = useState<string>(user?.grade || 'Class 10');
  const [customSubject, setCustomSubject] = useState<string>('Science');
  const [selectedChapter, setSelectedChapter] = useState<string>('');
  const [customTopic, setCustomTopic] = useState<string>('');
  const [generatedMnemonic, setGeneratedMnemonic] = useState<string | null>(null);
  const [generatingMnemonic, setGeneratingMnemonic] = useState<boolean>(false);

  const availableSubjects = Object.keys(CLASS_CHAPTERS_DATA[selectedGrade] || CLASS_CHAPTERS_DATA['Class 10'] || {});
  const availableChapters = CLASS_CHAPTERS_DATA[selectedGrade]?.[customSubject] || [];

  useEffect(() => {
    if (availableChapters.length > 0 && !selectedChapter) {
      setSelectedChapter(availableChapters[0]);
    }
  }, [selectedGrade, customSubject, availableChapters]);

  // Word Search Interactive Grid State
  const [wordSearchSubject, setWordSearchSubject] = useState<string>('Science');
  const [wordSearchStageIndex, setWordSearchStageIndex] = useState<number>(0);
  const [stageCompleted, setStageCompleted] = useState<boolean>(false);
  const [completedStagesMap, setCompletedStagesMap] = useState<{ [subject: string]: number[] }>({});
  const [wordGrid, setWordGrid] = useState<string[][]>([]);
  const [placedWords, setPlacedWords] = useState<PlacedWordItem[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [selectedCells, setSelectedCells] = useState<{ r: number; c: number }[]>([]);
  const [startCell, setStartCell] = useState<{ r: number; c: number } | null>(null);
  const [isSelecting, setIsSelecting] = useState<boolean>(false);
  const [foundCellMap, setFoundCellMap] = useState<{ [key: string]: string }>({});
  const [selectedWordDetails, setSelectedWordDetails] = useState<WordSearchItem | null>(null);
  const [customWsTopic, setCustomWsTopic] = useState<string>('');
  const [isGeneratingAiGrid, setIsGeneratingAiGrid] = useState<boolean>(false);
  const [wsFeedback, setWsFeedback] = useState<string | null>(null);
  const [showAnswers, setShowAnswers] = useState<boolean>(false);
  const [revealedWordList, setRevealedWordList] = useState<string[]>([]);

  const toggleRevealWord = (word: string) => {
    setRevealedWordList((prev) =>
      prev.includes(word) ? prev.filter((w) => w !== word) : [...prev, word]
    );
  };

  const initWordSearchGrid = (subjectKey: string, stageIdx: number = 0, customData?: WordSearchItem[]) => {
    let dataToUse: WordSearchItem[] = [];
    if (customData) {
      dataToUse = customData;
    } else {
      const subjectStages = WORD_SEARCH_STAGES[subjectKey] || WORD_SEARCH_STAGES['Science'];
      const boundedIndex = stageIdx % subjectStages.length;
      dataToUse = subjectStages[boundedIndex] || subjectStages[0];
    }

    const { grid, placedWords: placed } = generateWordSearchGrid(dataToUse, 10);
    setWordSearchStageIndex(stageIdx);
    setStageCompleted(false);
    setWordGrid(grid);
    setPlacedWords(placed);
    setFoundWords([]);
    setFoundCellMap({});
    setSelectedCells([]);
    setStartCell(null);
    setIsSelecting(false);
    setSelectedWordDetails(null);
    setWsFeedback(null);
    setShowAnswers(false);
    setRevealedWordList([]);
  };

  // Memoized answer cell map for highlighting answers on the word search grid
  const answerCellMap = React.useMemo(() => {
    const map: { [key: string]: string } = {};
    placedWords.forEach((pw) => {
      const isWordRevealed = showAnswers || revealedWordList.includes(pw.word);
      if (isWordRevealed) {
        pw.cells.forEach((cell) => {
          const key = `${cell.r}-${cell.c}`;
          if (!map[key]) {
            map[key] = pw.color || 'bg-amber-500 text-slate-950 font-black border-amber-300 ring-2 ring-amber-300';
          }
        });
      }
    });
    return map;
  }, [placedWords, showAnswers, revealedWordList]);

  useEffect(() => {
    if (activeSubTab === 'word_search') {
      initWordSearchGrid(wordSearchSubject, 0);
    }
  }, [wordSearchSubject, activeSubTab]);

  const getCellsInLine = (start: { r: number; c: number }, end: { r: number; c: number }) => {
    const dr = end.r - start.r;
    const dc = end.c - start.c;

    if (dr === 0 && dc === 0) return [start];

    const isHorizontal = dr === 0;
    const isVertical = dc === 0;
    const isDiagonal = Math.abs(dr) === Math.abs(dc);

    if (!isHorizontal && !isVertical && !isDiagonal) return [start];

    const stepR = dr === 0 ? 0 : dr > 0 ? 1 : -1;
    const stepC = dc === 0 ? 0 : dc > 0 ? 1 : -1;
    const steps = Math.max(Math.abs(dr), Math.abs(dc));

    const line: { r: number; c: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      line.push({ r: start.r + stepR * i, c: start.c + stepC * i });
    }
    return line;
  };

  // Drag selection handlers
  const handleWordSearchMouseDown = (r: number, c: number, e?: React.SyntheticEvent) => {
    if (e && e.cancelable) e.preventDefault();
    setStartCell({ r, c });
    setIsSelecting(true);
    setSelectedCells([{ r, c }]);
  };

  const handleCellMouseEnter = (r: number, c: number) => {
    if (isSelecting && startCell) {
      const line = getCellsInLine(startCell, { r, c });
      setSelectedCells(line);
    }
  };

  const handleWordSearchCellClick = (r: number, c: number) => {
    if (!startCell) {
      setStartCell({ r, c });
      setIsSelecting(true);
      setSelectedCells([{ r, c }]);
    } else {
      const line = getCellsInLine(startCell, { r, c });
      evaluateSelection(line);
      setStartCell(null);
      setIsSelecting(false);
    }
  };

  const handleMouseUp = () => {
    if (isSelecting && selectedCells.length > 0) {
      evaluateSelection(selectedCells);
    }
    setIsSelecting(false);
    setStartCell(null);
  };

  // Global mouse release listener
  useEffect(() => {
    if (!isSelecting) return;
    const handleGlobalRelease = () => {
      handleMouseUp();
    };
    window.addEventListener('mouseup', handleGlobalRelease);
    window.addEventListener('touchend', handleGlobalRelease);
    return () => {
      window.removeEventListener('mouseup', handleGlobalRelease);
      window.removeEventListener('touchend', handleGlobalRelease);
    };
  }, [isSelecting, selectedCells, startCell, wordGrid, placedWords, foundWords]);

  // Touch Move Drag Handler for 10x10 Matrix
  const handleTouchMoveMatrix = (e: React.TouchEvent) => {
    if (!isSelecting || !startCell) return;
    const touch = e.touches[0];
    if (!touch) return;
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    if (!target) return;
    const rAttr = target.getAttribute('data-r');
    const cAttr = target.getAttribute('data-c');
    if (rAttr !== null && cAttr !== null) {
      const r = parseInt(rAttr, 10);
      const c = parseInt(cAttr, 10);
      if (!isNaN(r) && !isNaN(c)) {
        const line = getCellsInLine(startCell, { r, c });
        setSelectedCells(line);
      }
    }
  };

  const evaluateSelection = (cells: { r: number; c: number }[]) => {
    if (cells.length < 2) {
      setSelectedCells([]);
      return;
    }

    const selectedStr = cells.map(({ r, c }) => wordGrid[r]?.[c] || '').join('');
    const reverseStr = selectedStr.split('').reverse().join('');

    const match = placedWords.find(
      (pw) => (pw.word === selectedStr || pw.word === reverseStr) && !foundWords.includes(pw.word)
    );

    if (match) {
      const newFound = [...foundWords, match.word];
      setFoundWords(newFound);
      setSelectedWordDetails(match);

      const newMap = { ...foundCellMap };
      match.cells.forEach(({ r, c }) => {
        newMap[`${r}-${c}`] = match.color;
      });
      setFoundCellMap(newMap);

      awardMemoryPoints(5, `Found Word: ${match.word}`);
      setWsFeedback(`🎯 Excellent! You found "${match.word}" (+5 PTS)`);

      if (newFound.length === placedWords.length && placedWords.length > 0) {
        setStageCompleted(true);
        setCompletedStagesMap((prev) => {
          const currentList = prev[wordSearchSubject] || [];
          if (!currentList.includes(wordSearchStageIndex)) {
            return { ...prev, [wordSearchSubject]: [...currentList, wordSearchStageIndex] };
          }
          return prev;
        });
        setTimeout(() => {
          awardMemoryPoints(20, `Stage ${wordSearchStageIndex + 1} Cleared!`);
          setWsFeedback(`🎉 STAGE ${wordSearchStageIndex + 1} COMPLETED! ALL ${placedWords.length} WORDS FOUND! (+20 BONUS PTS)`);
        }, 300);
      }
    } else {
      setWsFeedback(`"${selectedStr}" is not one of the target words. Keep searching!`);
    }

    setSelectedCells([]);
  };

  const handleGenerateAiWordSearch = async () => {
    if (!customWsTopic.trim()) return;
    setIsGeneratingAiGrid(true);
    setWsFeedback('🤖 Generating custom Word Search with clues for your topic...');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Create 5 key vocabulary terms for a Word Search puzzle on the topic "${customWsTopic.trim()}" for ${selectedGrade}.\nReturn strictly JSON in a \`\`\`json block with format:\n{\n  "words": [\n    {\n      "word": "TERM",\n      "clue": "Short question clue",\n      "definition": "CBSE textbook definition"\n    }\n  ]\n}`,
          studentClass: selectedGrade,
          grade: selectedGrade,
          subject: customSubject,
          history: []
        })
      });

      const data = await response.json();
      const rawText = data?.reply || data?.text || '';
      const jsonMatch = rawText.match(/```json\s*([\s\S]*?)\s*```/) || rawText.match(/\{[\s\S]*\}/);

      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[1] || jsonMatch[0]);
        if (parsed && Array.isArray(parsed.words) && parsed.words.length > 0) {
          initWordSearchGrid(customWsTopic, parsed.words);
          setWsFeedback(`✨ AI Word Search created for "${customWsTopic.trim()}"! Find all 5 terms!`);
          setIsGeneratingAiGrid(false);
          return;
        }
      }

      initWordSearchGrid('Science');
    } catch {
      initWordSearchGrid('Science');
    } finally {
      setIsGeneratingAiGrid(false);
    }
  };

  // Playable Crossword State
  const [crosswordGridInput, setCrosswordGridInput] = useState<{ [key: string]: string }>({});
  const [crosswordChecked, setCrosswordChecked] = useState<boolean>(false);

  // Toughness / Difficulty Level State
  const [toughness, setToughness] = useState<'easy' | 'medium' | 'tough'>('medium');

  // Memory Game Engine State
  const [memoryLevel, setMemoryLevel] = useState<number>(1);
  const [memorySequence, setMemorySequence] = useState<number[]>([]);
  const [flashingIndex, setFlashingIndex] = useState<number | null>(null);
  const [isFlashActive, setIsFlashActive] = useState<boolean>(false);
  const [clickedCell, setClickedCell] = useState<number | null>(null);
  const [userSequence, setUserSequence] = useState<number[]>([]);
  const [gameState, setGameState] = useState<'idle' | 'showing' | 'playing' | 'win' | 'fail'>('idle');

  // Brain AI State
  const [aiMessages, setAiMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'ai',
      text: '🧠 **Welcome to your Brain Hub AI Coach!**\n\nI can create personalized logic puzzles, memory palaces for your syllabus, or guide you through problem-solving techniques. What would you like to practice today?'
    }
  ]);
  const [aiInput, setAiInput] = useState<string>('');
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  const memoryTimersRef = useRef<any[]>([]);

  const clearMemoryTimers = () => {
    memoryTimersRef.current.forEach((t) => clearTimeout(t));
    memoryTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearMemoryTimers();
    };
  }, []);

  // --- MEMORY GAME LOGIC ---
  const startMemoryGame = () => {
    clearMemoryTimers();

    const baseLength = toughness === 'easy' ? 2 : toughness === 'medium' ? 3 : 4;
    const seqLength = baseLength + memoryLevel;
    const newSeq: number[] = [];
    for (let i = 0; i < seqLength; i++) {
      newSeq.push(Math.floor(Math.random() * 9) + 1);
    }

    setMemorySequence(newSeq);
    setUserSequence([]);
    setGameState('showing');
    setFlashingIndex(null);
    setIsFlashActive(false);

    const flashOnMs = toughness === 'easy' ? 1000 : toughness === 'medium' ? 700 : 450;
    const flashOffMs = toughness === 'easy' ? 400 : toughness === 'medium' ? 300 : 200;
    const stepDuration = flashOnMs + flashOffMs;
    const initialDelay = 500;

    newSeq.forEach((_num, idx) => {
      const tOn = setTimeout(() => {
        setFlashingIndex(idx);
        setIsFlashActive(true);
      }, initialDelay + idx * stepDuration);

      const tOff = setTimeout(() => {
        setIsFlashActive(false);
      }, initialDelay + idx * stepDuration + flashOnMs);

      memoryTimersRef.current.push(tOn, tOff);
    });

    const tComplete = setTimeout(() => {
      setFlashingIndex(null);
      setIsFlashActive(false);
      setGameState('playing');
    }, initialDelay + newSeq.length * stepDuration + 300);

    memoryTimersRef.current.push(tComplete);
  };

  const handleCellClick = (num: number) => {
    if (gameState !== 'playing') return;

    setClickedCell(num);
    const clickTimeout = setTimeout(() => setClickedCell(null), 180);
    memoryTimersRef.current.push(clickTimeout);

    const nextUserSeq = [...userSequence, num];
    setUserSequence(nextUserSeq);

    const currentIndex = nextUserSeq.length - 1;
    if (num !== memorySequence[currentIndex]) {
      setGameState('fail');
      return;
    }

    if (nextUserSeq.length === memorySequence.length) {
      setGameState('win');
      awardMemoryPoints(5, 'Memory Match Complete!');
      setMemoryLevel((prev) => prev + 1);
    }
  };

  const resetMemoryGame = () => {
    clearMemoryTimers();
    setGameState('idle');
    setMemoryLevel(1);
    setUserSequence([]);
    setMemorySequence([]);
    setFlashingIndex(null);
    setIsFlashActive(false);
    setClickedCell(null);
  };

  // --- MIND BENDER AI ANSWER EVALUATOR ---
  const handleEvaluateMindBenderAnswer = async (mbId: string, question: string, officialSolution: string) => {
    const guess = userGuesses[mbId];
    if (!guess || !guess.trim()) return;

    setEvaluatingBenderId(mbId);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `[MIND BENDER ANSWER CHECK] Evaluate student's answer to this riddle.\nRiddle: ${question}\nOfficial Solution: ${officialSolution}\nStudent Answer: "${guess}"\n\nIs the student's answer correct or logically on the right track? Start your reply with either "[CORRECT]" or "[INCORRECT]" or "[PARTIAL]", followed by a 2-sentence encouraging explanation.`,
          studentClass: selectedGrade,
          grade: selectedGrade,
          subject: 'Logic',
          history: []
        })
      });

      const data = await response.json();
      const text = data?.reply || data?.text || 'Great attempt! Check the official solution below.';
      const isCorrect = text.includes('[CORRECT]') || text.includes('correct') || text.includes('right');

      setAiEvaluations((prev) => ({
        ...prev,
        [mbId]: { text, isCorrect }
      }));

      if (isCorrect) {
        awardMemoryPoints(5, 'Correct Mind Bender Answer!');
      }
    } catch {
      setAiEvaluations((prev) => ({
        ...prev,
        [mbId]: { text: 'Your logical attempt has been recorded! Compare it with the official solution below.', isCorrect: false }
      }));
    } finally {
      setEvaluatingBenderId(null);
    }
  };

  // --- MNEMONIC GENERATOR WITH CLASS/CHAPTER ---
  const handleGenerateMnemonic = async () => {
    const topicToUse = customTopic.trim() || selectedChapter || 'Core Chapter Concepts';
    setGeneratingMnemonic(true);
    setGeneratedMnemonic(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Create a memorable, catchy memory trick or mnemonic code (e.g. "a fat lion ran around...") for "${topicToUse}" in Chapter "${selectedChapter}" for ${selectedGrade} ${customSubject}.\nInclude:\n1. A Catchy Code / Acronym / Funny Animal Story (e.g. "A Fat Lion Ran Around...").\n2. Word-by-word Breakdown for CBSE Exam.\n3. Golden Exam Recall Tip.`,
          studentClass: selectedGrade,
          grade: selectedGrade,
          subject: customSubject,
          history: []
        })
      });

      const data = await response.json();
      const replyText = data?.reply || data?.text;
      if (data && replyText) {
        setGeneratedMnemonic(replyText);
      } else {
        setGeneratedMnemonic(`**Memory Trick for ${topicToUse}:**\nRemember **"A Fat Lion Ran Around..."**! Link each word to key terms in ${selectedChapter}.`);
      }
    } catch {
      setGeneratedMnemonic(`**Memory Trick for ${topicToUse}:**\nVisualize a vivid story linking each word to objects in your room!`);
    } finally {
      setGeneratingMnemonic(false);
    }
  };

  // --- BRAIN AI COMPANION ---
  const handleSendAi = async (promptText?: string) => {
    const query = promptText || aiInput;
    if (!query.trim()) return;

    setAiMessages((prev) => [...prev, { sender: 'user', text: query }]);
    if (!promptText) setAiInput('');
    setIsAiThinking(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `[BRAIN HUB COACH] Expert logic and cognitive coach for CBSE students (${selectedGrade}). Respond to: ${query}`,
          studentClass: selectedGrade,
          grade: selectedGrade,
          subject: 'Cognitive Science & Logic',
          history: aiMessages.slice(-6).map((m) => ({
            sender: m.sender,
            text: m.text
          }))
        })
      });

      const data = await response.json();
      const replyText = data?.reply || data?.text;
      if (data && replyText) {
        setAiMessages((prev) => [...prev, { sender: 'ai', text: replyText }]);
      } else {
        setAiMessages((prev) => [...prev, { sender: 'ai', text: 'I am active and ready to help you with logic, memory tricks, or study riddles!' }]);
      }
    } catch {
      setAiMessages((prev) => [
        ...prev,
        { sender: 'ai', text: 'I am here to help you build mind palaces, create mnemonics, or solve riddles anytime!' }
      ]);
    } finally {
      setIsAiThinking(false);
    }
  };

  // Word Search Select Handler
  const handleFoundWord = (item: { word: string; clue: string; definition: string }) => {
    if (!foundWords.includes(item.word)) {
      setFoundWords((prev) => [...prev, item.word]);
      setSelectedWordDetails(item);
      awardMemoryPoints(5, `Vocabulary Found: ${item.word}`);
    } else {
      setSelectedWordDetails(item);
    }
  };

  const currentLevelBadge = BRAIN_BADGES.find((b) => b.levelRequired === brainLevel) || BRAIN_BADGES[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-300 relative">
      
      {/* Floating Memory Points Toast Banner */}
      {pointToast && (
        <div className="fixed top-20 right-6 z-50 bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 text-white font-black text-sm px-5 py-3 rounded-2xl shadow-2xl border border-emerald-300 animate-bounce flex items-center space-x-2">
          <Zap size={18} className="text-yellow-300" />
          <span>{pointToast}</span>
        </div>
      )}

      {/* Top Header Banner with Level & Score Engine */}
      <div className="bg-gradient-to-r from-purple-950 via-[#101a3c] to-indigo-950 border-2 border-purple-500/50 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 flex-1">
            <div className="inline-flex items-center space-x-2 bg-purple-900/80 text-purple-300 border border-purple-500/40 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider">
              <Brain size={14} className="text-pink-400 animate-pulse" />
              <span>Cognitive Workout & Logical Reasoning Hub</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
              Brain Hub <span className="text-pink-400">&</span> Logic Lab
            </h1>
            <p className="text-xs sm:text-sm text-purple-200/90 max-w-2xl leading-relaxed">
              Solve puzzles and get correct answers to earn score points! Reach <strong>50 PTS</strong> to unlock prestigious badges, level up, and reset score for the next level challenge!
            </p>
          </div>

          {/* Level, Score Progress & Badges Gallery Banner */}
          <div className="bg-[#0b122a] border-2 border-purple-500/50 p-5 rounded-2xl shrink-0 shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-5 w-full lg:w-auto">
            {/* Level & Badge Display */}
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-gradient-to-br from-amber-500 to-pink-600 rounded-2xl border border-amber-300 text-white shadow-lg flex items-center justify-center shrink-0">
                <Crown size={28} className="animate-pulse text-yellow-200" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-purple-900 text-amber-300 border border-amber-400/40">
                    LEVEL {brainLevel}
                  </span>
                  <span className="text-xs font-black text-white">{currentLevelBadge.title}</span>
                </div>
                <p className="text-[11px] text-purple-300 font-medium mt-0.5 max-w-[180px] truncate">
                  {currentLevelBadge.subtitle}
                </p>
              </div>
            </div>

            {/* Score Progress Towards 50 PTS */}
            <div className="space-y-1.5 flex-1 min-w-[180px]">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-purple-300">Level Progress</span>
                <span className="text-pink-400 font-black">{score} / 50 PTS</span>
              </div>
              <div className="w-full h-3 bg-purple-950 rounded-full border border-purple-700/50 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-amber-400 transition-all duration-500 rounded-full"
                  style={{ width: `${Math.min(100, (score / 50) * 100)}%` }}
                />
              </div>
              <span className="block text-[10px] text-purple-400 font-semibold text-right">
                {50 - score} PTS to Level {brainLevel + 1} Badge
              </span>
            </div>

            {/* Badges Modal Trigger Button */}
            <button
              onClick={() => setShowBadgesGallery(true)}
              className="py-2.5 px-4 bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:from-purple-500 hover:to-amber-400 text-white font-extrabold text-xs rounded-xl shadow-lg border border-pink-300/40 flex items-center justify-center space-x-2 transition transform hover:scale-105 shrink-0"
            >
              <Trophy size={16} className="text-yellow-200" />
              <span>My Badges ({unlockedBadges.length})</span>
            </button>
          </div>
        </div>

        {/* 6 Sub-Tabs Navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-6 mt-4 border-t border-purple-800/40">
          <button
            onClick={() => setActiveSubTab('memory_game')}
            className={`py-3 px-2 rounded-xl font-extrabold text-xs transition flex items-center justify-center space-x-1 ${
              activeSubTab === 'memory_game'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg border border-emerald-400/50'
                : 'bg-purple-950/50 text-purple-200 hover:bg-purple-900/60'
            }`}
          >
            <Gamepad2 size={14} />
            <span>Memory Game</span>
          </button>

          <button
            onClick={() => setActiveSubTab('mind_benders')}
            className={`py-3 px-2 rounded-xl font-extrabold text-xs transition flex items-center justify-center space-x-1 ${
              activeSubTab === 'mind_benders'
                ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg border border-pink-400/50'
                : 'bg-purple-950/50 text-purple-200 hover:bg-purple-900/60'
            }`}
          >
            <HelpCircle size={14} />
            <span>Mind Benders</span>
          </button>

          <button
            onClick={() => setActiveSubTab('mnemonics')}
            className={`py-3 px-2 rounded-xl font-extrabold text-xs transition flex items-center justify-center space-x-1 ${
              activeSubTab === 'mnemonics'
                ? 'bg-gradient-to-r from-amber-500 to-pink-600 text-white shadow-lg border border-amber-400/50'
                : 'bg-purple-950/50 text-purple-200 hover:bg-purple-900/60'
            }`}
          >
            <Lightbulb size={14} />
            <span>Memory Tricks</span>
          </button>

          <button
            onClick={() => setActiveSubTab('word_search')}
            className={`py-3 px-2 rounded-xl font-extrabold text-xs transition flex items-center justify-center space-x-1 ${
              activeSubTab === 'word_search'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg border border-blue-400/50'
                : 'bg-purple-950/50 text-purple-200 hover:bg-purple-900/60'
            }`}
          >
            <Search size={14} />
            <span>Word Search</span>
          </button>

          <button
            onClick={() => setActiveSubTab('crossword')}
            className={`py-3 px-2 rounded-xl font-extrabold text-xs transition flex items-center justify-center space-x-1 ${
              activeSubTab === 'crossword'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg border border-indigo-400/50'
                : 'bg-purple-950/50 text-purple-200 hover:bg-purple-900/60'
            }`}
          >
            <Grid size={14} />
            <span>Crossword</span>
          </button>

          <button
            onClick={() => setActiveSubTab('brain_ai')}
            className={`py-3 px-2 rounded-xl font-extrabold text-xs transition flex items-center justify-center space-x-1 ${
              activeSubTab === 'brain_ai'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg border border-purple-400/50'
                : 'bg-purple-950/50 text-purple-200 hover:bg-purple-900/60'
            }`}
          >
            <Bot size={14} />
            <span>Brain AI</span>
          </button>
        </div>
      </div>

      {/* --- SUB-TAB 1: SPEED MEMORY GAME --- */}
      {activeSubTab === 'memory_game' && (
        <div className="bg-[#0e1631] border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-6 max-w-2xl mx-auto">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-black text-white">Speed Digit Flash Memory Game</h2>
            <p className="text-xs text-purple-300">
              Watch the numbers flash step-by-step, then click them in exact sequence! Earn +5 Memory Score points for every round!
            </p>

            {/* Toughness Selector */}
            <div className="flex items-center justify-center space-x-2 pt-2">
              <button
                onClick={() => { setToughness('easy'); resetMemoryGame(); }}
                disabled={gameState === 'showing'}
                className={`py-1.5 px-3 rounded-xl text-xs font-extrabold transition border ${
                  toughness === 'easy' ? 'bg-emerald-600 text-white border-emerald-400' : 'bg-purple-950/80 text-purple-300 border-purple-500/30'
                }`}
              >
                🟢 Easy (1.0s)
              </button>
              <button
                onClick={() => { setToughness('medium'); resetMemoryGame(); }}
                disabled={gameState === 'showing'}
                className={`py-1.5 px-3 rounded-xl text-xs font-extrabold transition border ${
                  toughness === 'medium' ? 'bg-amber-600 text-white border-amber-400' : 'bg-purple-950/80 text-purple-300 border-purple-500/30'
                }`}
              >
                🟡 Medium (0.6s)
              </button>
              <button
                onClick={() => { setToughness('tough'); resetMemoryGame(); }}
                disabled={gameState === 'showing'}
                className={`py-1.5 px-3 rounded-xl text-xs font-extrabold transition border ${
                  toughness === 'tough' ? 'bg-pink-600 text-white border-pink-400 animate-pulse' : 'bg-purple-950/80 text-purple-300 border-purple-500/30'
                }`}
              >
                ⚡ Tough Lightning (0.3s)
              </button>
            </div>
          </div>

          {/* Status Indicator Banner */}
          {gameState === 'showing' && (
            <div className="space-y-3">
              <div className="bg-gradient-to-r from-amber-950 via-purple-950 to-amber-950 border border-amber-500/50 p-3 rounded-2xl text-center font-extrabold text-xs text-amber-300 animate-pulse flex items-center justify-center space-x-2 shadow-lg">
                <Eye size={18} className="text-yellow-400 animate-bounce shrink-0" />
                <span>
                  WATCH & MEMORIZE THE SEQUENCE! (Digit {flashingIndex !== null ? flashingIndex + 1 : 1} of {memorySequence.length})
                </span>
              </div>

              {/* Prominent Flash Card showing the active number */}
              <div className="bg-purple-950/90 border-2 border-amber-400/70 rounded-2xl p-4 text-center shadow-2xl space-y-1">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-purple-300 block">
                  {isFlashActive && flashingIndex !== null ? `FLASHING STEP #${flashingIndex + 1}` : 'GET READY...'}
                </span>
                <div className="text-5xl font-black text-amber-300 h-14 flex items-center justify-center transition-all duration-150">
                  {isFlashActive && flashingIndex !== null ? (
                    <span className="scale-110 drop-shadow-[0_0_15px_rgba(252,211,77,0.8)]">
                      {memorySequence[flashingIndex]}
                    </span>
                  ) : (
                    <span className="text-purple-600/40 text-2xl font-bold">WAIT...</span>
                  )}
                </div>
                <p className="text-[11px] text-amber-200/80 font-bold">
                  🔒 Keypad locked while numbers are flashing
                </p>
              </div>
            </div>
          )}

          {gameState === 'playing' && (
            <div className="space-y-3">
              <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-emerald-950 border border-emerald-500/50 p-3 rounded-2xl font-extrabold text-xs text-emerald-200 flex items-center justify-between px-4 shadow-lg">
                <span className="flex items-center space-x-2">
                  <Zap size={18} className="text-emerald-400 animate-pulse shrink-0" />
                  <span>YOUR TURN! Click digits in exact order</span>
                </span>
                <span className="text-white font-extrabold bg-emerald-900/90 px-3 py-1 rounded-xl border border-emerald-400/30 text-xs">
                  {userSequence.length} / {memorySequence.length} Digits Entered
                </span>
              </div>

              {/* Interactive Digit Progress Slots */}
              <div className="flex items-center justify-center space-x-2.5 p-3 bg-purple-950/80 rounded-2xl border border-purple-500/30 shadow-inner">
                {memorySequence.map((_targetNum, idx) => {
                  const isEntered = idx < userSequence.length;
                  const isCurrentSlot = idx === userSequence.length;
                  const enteredNum = isEntered ? userSequence[idx] : null;

                  return (
                    <div
                      key={idx}
                      className={`w-11 h-13 rounded-xl flex flex-col items-center justify-center text-lg font-black transition-all border ${
                        isEntered
                          ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200 shadow-md scale-105'
                          : isCurrentSlot
                          ? 'bg-amber-500/25 border-amber-400 text-amber-300 animate-pulse border-2 scale-110 shadow-lg'
                          : 'bg-purple-900/40 border-purple-700/50 text-purple-400/40'
                      }`}
                    >
                      <span className="text-[9px] font-bold opacity-60 uppercase mb-0.5">#{idx + 1}</span>
                      <span>{isEntered ? enteredNum : isCurrentSlot ? '?' : '•'}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto pt-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
              const isCellFlashing =
                gameState === 'showing' &&
                isFlashActive &&
                flashingIndex !== null &&
                memorySequence[flashingIndex] === num;
              const isCellClicked = clickedCell === num;

              return (
                <button
                  key={num}
                  onClick={() => handleCellClick(num)}
                  disabled={gameState !== 'playing'}
                  className={`h-20 rounded-2xl text-2xl font-black transition-all duration-150 flex items-center justify-center border shadow-xl relative select-none ${
                    isCellFlashing
                      ? 'bg-gradient-to-tr from-yellow-300 via-amber-400 to-pink-500 text-black border-4 border-yellow-200 scale-110 shadow-2xl z-30 animate-pulse'
                      : isCellClicked
                      ? 'bg-emerald-400 text-black border-4 border-emerald-200 scale-105 z-20'
                      : gameState === 'playing'
                      ? 'bg-[#131c3c] hover:bg-purple-800 text-purple-200 border-purple-500/40 active:scale-95 cursor-pointer'
                      : 'bg-[#0f172f] text-purple-400/40 border-purple-900/40 cursor-not-allowed opacity-80'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            {gameState === 'idle' && (
              <button
                onClick={startMemoryGame}
                className="w-full py-3.5 px-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 text-white font-black text-sm rounded-2xl shadow-xl transition flex items-center justify-center space-x-2 border border-emerald-400/40"
              >
                <Zap size={18} />
                <span>Start Memory Challenge (Level {memoryLevel})</span>
              </button>
            )}

            {gameState === 'win' && (
              <div className="space-y-3 animate-in fade-in text-center">
                <div className="p-4 bg-emerald-950/90 border border-emerald-500/60 rounded-2xl text-emerald-200 font-extrabold text-xs space-y-1">
                  <div className="flex items-center justify-center space-x-1.5 text-emerald-400 text-sm">
                    <CheckCircle2 size={18} />
                    <span>PERFECT MEMORY RECALL!</span>
                  </div>
                  <p>Matched all {memorySequence.length} numbers! Earned +5 Memory Points!</p>
                </div>
                <button
                  onClick={startMemoryGame}
                  className="w-full py-3.5 px-6 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-black text-sm rounded-2xl shadow-xl transition"
                >
                  Next Level #{memoryLevel} →
                </button>
              </div>
            )}

            {gameState === 'fail' && (
              <div className="space-y-3 animate-in fade-in text-center">
                <div className="p-4 bg-red-950/90 border border-red-500/60 rounded-2xl text-red-200 font-extrabold text-xs space-y-2">
                  <div className="flex items-center justify-center space-x-1.5 text-red-400 text-sm">
                    <XCircle size={18} />
                    <span>Incorrect Order!</span>
                  </div>
                  <p>Target sequence was: <strong className="text-white">{memorySequence.join(' → ')}</strong></p>
                </div>
                <button
                  onClick={resetMemoryGame}
                  className="w-full py-3.5 px-6 bg-purple-800 hover:bg-purple-700 text-white font-black text-sm rounded-2xl shadow-xl transition flex items-center justify-center space-x-2"
                >
                  <RotateCcw size={16} />
                  <span>Try Level 1 Again</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- SUB-TAB 2: MIND BENDERS (AI POWERED & REQUEST FURTHER DETAILS) --- */}
      {activeSubTab === 'mind_benders' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center space-x-2">
                <HelpCircle className="text-pink-400" size={20} />
                <span>AI-Powered Mind Bender Riddles & Logic Challenges</span>
              </h2>
              <p className="text-xs text-purple-300/80">Type your answer below! AI checks your solution and awards +5 Memory Points!</p>
            </div>
            <button
              onClick={() => {
                setActiveSubTab('brain_ai');
                handleSendAi('Generate a brand new mind bender riddle for CBSE Class 10 science and math!');
              }}
              className="bg-purple-900/80 hover:bg-purple-800 text-purple-200 border border-purple-500/40 px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
            >
              <Sparkles size={14} className="text-pink-400" />
              <span>Ask AI for New Riddle</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PRESET_MIND_BENDERS.map((mb) => {
              const isRevealed = !!revealedBenders[mb.id];
              const isHintShown = !!hintsShown[mb.id];
              const evalResult = aiEvaluations[mb.id];
              const isEvaluating = evaluatingBenderId === mb.id;

              return (
                <div
                  key={mb.id}
                  className="bg-[#0e1631] border border-purple-500/30 hover:border-purple-500/60 rounded-2xl p-6 shadow-xl transition flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] bg-purple-900/80 text-purple-300 px-2.5 py-1 rounded-full border border-purple-500/30 font-bold uppercase">
                        {mb.category}
                      </span>
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold border ${
                        mb.difficulty === 'Genius' ? 'bg-red-950/80 text-red-300 border-red-500/40' : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                      }`}>
                        {mb.difficulty}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-white">{mb.title}</h3>
                    <p className="text-xs text-purple-100 leading-relaxed font-sans">{mb.question}</p>

                    {/* AI Powered Student Answer Space */}
                    <div className="pt-2 space-y-2">
                      <label className="block text-[11px] font-bold text-pink-300">✍️ Your Answer Space (AI Powered):</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={userGuesses[mb.id] || ''}
                          onChange={(e) => setUserGuesses((prev) => ({ ...prev, [mb.id]: e.target.value }))}
                          placeholder="Type your answer or reasoning..."
                          className="flex-1 bg-[#090f24] border border-purple-500/40 rounded-xl px-3.5 py-2 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:ring-1 focus:ring-pink-500"
                        />
                        <button
                          onClick={() => handleEvaluateMindBenderAnswer(mb.id, mb.question, mb.solution)}
                          disabled={isEvaluating || !userGuesses[mb.id]?.trim()}
                          className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 text-white font-extrabold text-xs px-3 py-2 rounded-xl shadow transition shrink-0 disabled:opacity-50"
                        >
                          {isEvaluating ? 'Checking...' : '🤖 Check AI'}
                        </button>
                      </div>

                      {/* Instant AI Evaluation Feedback */}
                      {evalResult && (
                        <div className={`p-3 rounded-xl border text-xs leading-relaxed animate-in fade-in ${
                          evalResult.isCorrect ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200' : 'bg-purple-950/80 border-purple-500/50 text-purple-200'
                        }`}>
                          <strong className="block font-extrabold mb-0.5">
                            {evalResult.isCorrect ? '🎉 Correct (+5 PTS awarded!)' : '💡 AI Answer Evaluation:'}
                          </strong>
                          <span>{evalResult.text.replace(/\[CORRECT\]|\[INCORRECT\]|\[PARTIAL\]/g, '')}</span>
                        </div>
                      )}
                    </div>

                    {isHintShown && (
                      <div className="p-3 bg-amber-950/60 border border-amber-500/40 rounded-xl text-xs text-amber-200 animate-in fade-in">
                        <strong className="text-amber-400 font-extrabold">💡 Hint:</strong> {mb.hint}
                      </div>
                    )}

                    {isRevealed && (
                      <div className="p-4 bg-purple-950/90 border border-pink-500/50 rounded-xl text-xs text-purple-100 leading-relaxed space-y-2 animate-in fade-in">
                        <strong className="text-pink-400 font-extrabold flex items-center space-x-1">
                          <CheckCircle2 size={14} />
                          <span>AI Solution:</span>
                        </strong>
                        <FormattedText content={mb.solution} />
                      </div>
                    )}
                  </div>

                  {/* Actions & Request Further Details */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-purple-800/40">
                    <button
                      onClick={() => setHintsShown((prev) => ({ ...prev, [mb.id]: !prev[mb.id] }))}
                      className="py-1.5 px-2.5 bg-purple-900/60 hover:bg-purple-800 text-purple-200 rounded-xl text-[11px] font-bold transition flex items-center space-x-1 border border-purple-500/30"
                    >
                      <Lightbulb size={13} className="text-amber-400" />
                      <span>{isHintShown ? 'Hide Hint' : 'Hint'}</span>
                    </button>

                    <button
                      onClick={() => setRevealedBenders((prev) => ({ ...prev, [mb.id]: !prev[mb.id] }))}
                      className="py-1.5 px-2.5 bg-purple-900/80 hover:bg-purple-800 text-purple-200 rounded-xl text-[11px] font-bold transition flex items-center space-x-1 border border-purple-500/30"
                    >
                      <Eye size={13} />
                      <span>{isRevealed ? 'Hide' : 'Reveal'}</span>
                    </button>

                    <button
                      onClick={() => setActiveDetailsBender(mb)}
                      className="py-1.5 px-3 bg-gradient-to-r from-amber-500 to-pink-600 hover:from-amber-400 text-white rounded-xl text-[11px] font-black transition shadow flex items-center space-x-1 ml-auto"
                    >
                      <Info size={13} />
                      <span>Request Further Details</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mind Bender Deep Details Modal */}
      {activeDetailsBender && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in">
          <div className="bg-[#091025] border-2 border-pink-500/50 rounded-2xl max-w-xl w-full p-6 text-white space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-purple-800/50 pb-3">
              <h3 className="text-lg font-black text-white flex items-center space-x-2">
                <Sparkles className="text-pink-400" size={18} />
                <span>Deep Details & Physics Breakdown</span>
              </h3>
              <button
                onClick={() => setActiveDetailsBender(null)}
                className="text-purple-300 hover:text-white font-bold text-sm p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-purple-100 leading-relaxed max-h-[60vh] overflow-y-auto custom-scrollbar">
              <FormattedText content={activeDetailsBender.detailsBreakdown} />
            </div>

            <button
              onClick={() => setActiveDetailsBender(null)}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow"
            >
              Got It! Close Breakdown
            </button>
          </div>
        </div>
      )}

      {/* --- SUB-TAB 3: MEMORY TRICKS (CLASS & CHAPTER CUSTOMIZATION) --- */}
      {activeSubTab === 'mnemonics' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-950 via-[#101a3c] to-indigo-950 border-2 border-purple-500/50 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="text-amber-400" size={20} />
              <h3 className="text-lg font-extrabold text-white">AI Class & Chapter Memory Trick Generator</h3>
            </div>
            <p className="text-xs text-purple-200/90">
              Select your Class and Chapter to generate funny codes like <strong className="text-amber-300">"A Fat Lion Ran Around..."</strong> for remembering complex concepts!
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-purple-300 uppercase mb-1">Class / Grade:</label>
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value)}
                  className="w-full bg-[#091025] border border-purple-500/40 rounded-xl p-2.5 text-xs text-white font-bold"
                >
                  {['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'].map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-purple-300 uppercase mb-1">Subject:</label>
                <select
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  className="w-full bg-[#091025] border border-purple-500/40 rounded-xl p-2.5 text-xs text-white font-bold"
                >
                  {availableSubjects.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-amber-300 uppercase mb-1">Select Chapter:</label>
                <select
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  className="w-full bg-[#091025] border border-amber-500/50 rounded-xl p-2.5 text-xs text-amber-200 font-bold"
                >
                  {availableChapters.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder={`Type specific topic in ${selectedChapter || 'chapter'} to study...`}
                  className="w-full bg-[#091025] border border-purple-500/40 rounded-xl pl-4 pr-10 py-3 text-xs text-white placeholder-purple-400/60 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <button
                onClick={handleGenerateMnemonic}
                disabled={generatingMnemonic}
                className="bg-gradient-to-r from-amber-500 to-pink-600 hover:from-amber-400 text-white font-black text-xs px-5 py-3 rounded-xl shadow-lg transition flex items-center justify-center space-x-2 shrink-0 disabled:opacity-50"
              >
                <Zap size={15} />
                <span>{generatingMnemonic ? 'Crafting Trick...' : 'Generate Memory Trick (+5 PTS)'}</span>
              </button>
            </div>

            {generatedMnemonic && (
              <div className="p-4 bg-[#0a1129] border border-amber-500/50 rounded-xl text-xs text-purple-100 space-y-2 animate-in fade-in">
                <div className="flex items-center justify-between border-b border-purple-800/40 pb-2">
                  <span className="font-extrabold text-amber-300 flex items-center space-x-1.5">
                    <Lightbulb size={14} />
                    <span>AI Generated Code & Memory Trick:</span>
                  </span>
                  {onSaveToNotes && (
                    <button
                      onClick={() => onSaveToNotes(`Memory Trick: ${customTopic || selectedChapter}`, generatedMnemonic, customSubject, selectedGrade)}
                      className="text-[11px] bg-purple-900/80 hover:bg-purple-800 text-purple-200 px-2.5 py-1 rounded-lg border border-purple-500/40 font-bold transition flex items-center space-x-1"
                    >
                      <BookOpen size={12} />
                      <span>Save Note</span>
                    </button>
                  )}
                </div>
                <FormattedText content={generatedMnemonic} />
              </div>
            )}
          </div>

          {/* Curated Mnemonics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PRESET_MNEMONICS.map((mn) => (
              <div key={mn.id} className="bg-[#0e1631] border border-purple-500/30 rounded-2xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] bg-amber-950/80 text-amber-300 border border-amber-500/40 px-2.5 py-0.5 rounded-full font-bold">
                    {mn.subject} • {mn.technique}
                  </span>
                  {onSaveToNotes && (
                    <button
                      onClick={() => onSaveToNotes(`Memory Trick: ${mn.topic}`, `${mn.trick}\n\n${mn.breakdown}`, mn.subject, selectedGrade)}
                      className="text-[10px] text-purple-300 hover:text-white transition flex items-center space-x-1"
                    >
                      <BookOpen size={12} />
                      <span>Save</span>
                    </button>
                  )}
                </div>

                <h4 className="text-sm font-extrabold text-white">{mn.topic}</h4>
                <div className="p-3 bg-purple-950/80 border border-purple-500/40 rounded-xl text-xs text-amber-200">
                  <FormattedText content={mn.trick} />
                </div>
                <p className="text-xs text-purple-200 leading-relaxed font-sans">{mn.breakdown}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- SUB-TAB 4: INTERACTIVE WORD SEARCH PUZZLE GAME --- */}
      {activeSubTab === 'word_search' && (
        <div className="bg-[#0e1631] border border-blue-500/40 rounded-3xl p-6 shadow-xl space-y-6">
          {/* Header & Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-purple-800/40 pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <Search className="text-blue-400" size={22} />
                <h2 className="text-xl font-black text-white">Interactive Word Search Book</h2>
                <span className="text-xs font-black text-amber-300 bg-amber-400/20 border border-amber-400/40 px-2.5 py-0.5 rounded-full">
                  Stage {wordSearchStageIndex + 1}
                </span>
              </div>
              <p className="text-xs text-purple-300 mt-1">
                Click and drag across letters to highlight and find hidden terms matching the clues!
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={wordSearchSubject}
                onChange={(e) => {
                  const newSubj = e.target.value;
                  setWordSearchSubject(newSubj);
                  initWordSearchGrid(newSubj, 0);
                }}
                className="bg-[#070e24] border border-blue-500/40 text-blue-200 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
              >
                <option value="Science">Science Vocabulary</option>
                <option value="Mathematics">Mathematics Terms</option>
                <option value="Social Science">Social Science Key Words</option>
              </select>

              <button
                onClick={() => setShowAnswers(!showAnswers)}
                className={`px-3 py-2 rounded-xl text-xs font-extrabold transition flex items-center space-x-1.5 border shadow ${
                  showAnswers
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200 ring-2 ring-amber-300 font-black'
                    : 'bg-purple-900/80 hover:bg-purple-800 text-purple-200 border-purple-500/40'
                }`}
                title={showAnswers ? 'Hide word answers' : 'Show word answers on grid & clues'}
              >
                {showAnswers ? <EyeOff size={15} /> : <Eye size={15} />}
                <span>{showAnswers ? 'Hide Answers' : 'Show Answers'}</span>
              </button>

              <button
                onClick={() => initWordSearchGrid(wordSearchSubject, wordSearchStageIndex)}
                className="p-2 bg-purple-900/80 hover:bg-purple-800 text-purple-200 rounded-xl border border-purple-500/40 text-xs font-bold flex items-center space-x-1"
                title="Shuffle Grid"
              >
                <RotateCcw size={14} />
                <span>Reset Grid</span>
              </button>
            </div>
          </div>

          {/* Stage Progression Selector Bar */}
          <div className="p-3 bg-purple-950/80 border border-purple-600/40 rounded-2xl flex items-center justify-between gap-2 overflow-x-auto">
            <div className="flex items-center space-x-2 shrink-0">
              <Layers size={16} className="text-amber-400" />
              <span className="text-xs font-extrabold text-amber-300">Subject Stages:</span>
            </div>

            <div className="flex items-center space-x-2 overflow-x-auto scrollbar-none py-1">
              {((WORD_SEARCH_STAGES[wordSearchSubject] || WORD_SEARCH_STAGES['Science']) as WordSearchItem[][]).map((_, idx) => {
                const isCurrent = idx === wordSearchStageIndex;
                const isCleared = (completedStagesMap[wordSearchSubject] || []).includes(idx);

                return (
                  <button
                    key={idx}
                    onClick={() => initWordSearchGrid(wordSearchSubject, idx)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition shrink-0 flex items-center space-x-1 border ${
                      isCurrent
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-300 shadow-md scale-105 ring-2 ring-blue-400'
                        : isCleared
                        ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50 hover:bg-emerald-900/80'
                        : 'bg-purple-900/50 text-purple-300 hover:text-white border-purple-600/30'
                    }`}
                  >
                    <span>Stage {idx + 1}</span>
                    {isCleared && <Check size={12} className="text-emerald-400" />}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => initWordSearchGrid(wordSearchSubject, wordSearchStageIndex + 1)}
              className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-pink-600 hover:from-amber-400 text-white font-extrabold text-xs rounded-xl shadow transition shrink-0 flex items-center space-x-1"
            >
              <span>Next Stage</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {/* Custom AI Word Search Generator Bar */}
          <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-2xl flex flex-col sm:flex-row items-center gap-2">
            <div className="flex items-center space-x-2 text-amber-300 text-xs font-bold min-w-max">
              <Sparkles size={16} className="text-amber-400 animate-spin" />
              <span>AI Custom Word Search:</span>
            </div>
            <input
              type="text"
              value={customWsTopic}
              onChange={(e) => setCustomWsTopic(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerateAiWordSearch()}
              placeholder="Enter any custom topic (e.g. Periodic Table, Electricity, French Revolution)..."
              className="flex-1 w-full bg-[#070e24] border border-purple-500/40 rounded-xl px-3 py-2 text-xs text-white placeholder-purple-400/60 focus:outline-none"
            />
            <button
              onClick={handleGenerateAiWordSearch}
              disabled={isGeneratingAiGrid || !customWsTopic.trim()}
              className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 text-white font-extrabold text-xs rounded-xl shadow disabled:opacity-50 transition min-w-max"
            >
              {isGeneratingAiGrid ? 'Generating...' : '🤖 Create AI Grid'}
            </button>
          </div>

          {/* Feedback banner */}
          {wsFeedback && (
            <div className="p-3 bg-indigo-950/90 border border-indigo-400/50 rounded-2xl text-xs text-center font-bold text-amber-300 animate-in fade-in shadow-md">
              {wsFeedback}
            </div>
          )}

          {/* Grid + Clues Main Interactive Area */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Square Letter Box (10x10 Grid) */}
            <div className="lg:col-span-7 flex flex-col items-center justify-center p-4 bg-[#070d21] border-2 border-purple-500/40 rounded-3xl shadow-2xl relative select-none">
              <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-3 px-1 text-[11px] font-extrabold text-purple-300">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>
                    {wordSearchSubject} (Stage {wordSearchStageIndex + 1}) • Found: {foundWords.length} / {placedWords.length} Words
                  </span>
                </div>
                
                <button
                  type="button"
                  onClick={() => setShowAnswers(!showAnswers)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 border shadow-md active:scale-95 ${
                    showAnswers
                      ? 'bg-amber-400 text-slate-950 border-amber-200 ring-2 ring-amber-300 animate-pulse'
                      : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 border-amber-300'
                  }`}
                >
                  {showAnswers ? <EyeOff size={14} /> : <Eye size={14} />}
                  <span>{showAnswers ? 'Hide Answers in Box' : 'Show the Answers in the Box'}</span>
                </button>
              </div>

              {/* 10x10 Matrix with Click & Drag and Touch Drag */}
              <div
                onTouchMove={handleTouchMoveMatrix}
                className="grid grid-cols-10 gap-1.5 p-3 bg-[#050918] border border-purple-600/40 rounded-2xl touch-none max-w-full overflow-x-auto cursor-crosshair"
                onMouseLeave={() => {
                  if (isSelecting) {
                    handleMouseUp();
                  }
                }}
              >
                {wordGrid.map((rowArr, r) =>
                  rowArr.map((letter, c) => {
                    const key = `${r}-${c}`;
                    const foundColorClass = foundCellMap[key];
                    const answerColorClass = answerCellMap[key];
                    const isSelected = selectedCells.some((cell) => cell.r === r && cell.c === c);
                    const isStart = startCell && startCell.r === r && startCell.c === c;

                    return (
                      <button
                        key={key}
                        data-r={r}
                        data-c={c}
                        type="button"
                        onMouseDown={(e) => handleWordSearchMouseDown(r, c, e)}
                        onMouseEnter={() => handleCellMouseEnter(r, c)}
                        onClick={() => handleWordSearchCellClick(r, c)}
                        onTouchStart={(e) => handleWordSearchMouseDown(r, c, e)}
                        className={`w-7 h-7 sm:w-9 sm:h-9 text-xs sm:text-sm font-black uppercase rounded-xl transition-all duration-150 transform flex items-center justify-center select-none ${
                          foundColorClass
                            ? `${foundColorClass} scale-105 shadow-md`
                            : answerColorClass
                            ? `${answerColorClass} scale-105 shadow-md animate-pulse border border-amber-300`
                            : isSelected
                            ? 'bg-amber-400 text-black font-black ring-4 ring-amber-300 scale-110 z-10 shadow-lg animate-pulse'
                            : isStart
                            ? 'bg-cyan-400 text-black font-black ring-4 ring-cyan-300 scale-110 z-10'
                            : 'bg-purple-950/90 hover:bg-purple-800/80 text-purple-100 border border-purple-500/30 hover:border-purple-400'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })
                )}
              </div>

              <p className="text-[10px] text-purple-300 mt-3 text-center italic">
                👆 <strong>Click & Drag</strong> (or tap start & end) across letters to select the word!
              </p>

              {/* Stage Completion Celebration Box */}
              {stageCompleted && (
                <div className="mt-4 w-full bg-gradient-to-r from-emerald-950 via-teal-950 to-purple-950 border-2 border-emerald-400 p-4 rounded-2xl shadow-2xl text-center space-y-3 animate-in zoom-in-95">
                  <div className="flex items-center justify-center space-x-2">
                    <Trophy size={20} className="text-amber-300 animate-bounce" />
                    <h3 className="text-base font-extrabold text-amber-300">
                      Stage {wordSearchStageIndex + 1} Cleared! All {placedWords.length} Words Found!
                    </h3>
                  </div>
                  <p className="text-xs text-purple-200">
                    Ready for new questions in Stage {wordSearchStageIndex + 2}?
                  </p>
                  <div className="flex items-center justify-center space-x-3 pt-1">
                    <button
                      onClick={() => initWordSearchGrid(wordSearchSubject, wordSearchStageIndex + 1)}
                      className="px-6 py-2.5 bg-gradient-to-r from-amber-400 via-pink-500 to-purple-600 hover:brightness-110 text-slate-950 font-black text-xs rounded-xl shadow-xl transition active:scale-95 flex items-center space-x-2"
                    >
                      <Sparkles size={16} />
                      <span>Proceed to Stage {wordSearchStageIndex + 2}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Clues & Question Hints Side Panel */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#080f27] border border-purple-500/40 rounded-2xl p-4 space-y-3 shadow-lg">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center space-x-1.5">
                    <HelpCircle size={15} className="text-amber-400" />
                    <span>Question Hints & Clues</span>
                  </h3>
                  <button
                    onClick={() => setShowAnswers(!showAnswers)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition flex items-center space-x-1 border ${
                      showAnswers
                        ? 'bg-amber-400 text-slate-950 border-amber-200 font-black'
                        : 'bg-purple-900/80 text-purple-200 hover:text-white border-purple-500/40'
                    }`}
                  >
                    {showAnswers ? <EyeOff size={13} /> : <Eye size={13} />}
                    <span>{showAnswers ? 'Hide Answers in Box' : 'Show the Answers in the Box'}</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-[340px] overflow-y-auto custom-scrollbar pr-1">
                  {placedWords.map((item, idx) => {
                    const isFound = foundWords.includes(item.word);
                    const isRevealed = showAnswers || revealedWordList.includes(item.word);

                    return (
                      <div
                        key={item.word}
                        className={`p-3 rounded-xl border transition ${
                          isFound
                            ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-200'
                            : isRevealed
                            ? 'bg-amber-950/70 border-amber-500/60 text-amber-200'
                            : 'bg-purple-950/60 border-purple-500/30 hover:border-purple-400 text-purple-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            onClick={() => setSelectedWordDetails(item)}
                            className="text-xs font-bold text-amber-200 cursor-pointer hover:underline flex-1"
                          >
                            #{idx + 1}. {item.clue}
                          </span>

                          <div className="flex items-center space-x-1.5 shrink-0">
                            {isFound ? (
                              <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 flex items-center space-x-1">
                                <CheckCircle2 size={11} />
                                <span>{item.word}</span>
                              </span>
                            ) : isRevealed ? (
                              <div className="flex items-center space-x-1">
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 flex items-center space-x-1 animate-pulse">
                                  <Eye size={11} />
                                  <span>{item.word}</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleRevealWord(item.word);
                                  }}
                                  className="p-1 text-amber-300 hover:text-white bg-amber-900/60 rounded-md border border-amber-500/40"
                                  title="Hide answer for this word"
                                >
                                  <EyeOff size={12} />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-1.5">
                                <span className="text-[10px] text-purple-400 font-mono">
                                  ({item.word.length} letters)
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleRevealWord(item.word);
                                  }}
                                  className="p-1 text-purple-300 hover:text-amber-300 bg-purple-900/60 hover:bg-purple-800 rounded-md border border-purple-500/40 transition"
                                  title="Show answer for this word"
                                >
                                  <Eye size={12} />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Found Word Explanation Card */}
              {selectedWordDetails && (
                <div className="p-4 bg-gradient-to-r from-blue-950 to-indigo-950 border border-blue-400/60 rounded-2xl text-xs space-y-2.5 animate-in fade-in shadow-xl">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-amber-300 text-sm tracking-wide">{selectedWordDetails.word}</span>
                    <span className="text-[10px] text-emerald-300 font-bold bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-500/40">
                      ✓ CBSE Textbook Definition
                    </span>
                  </div>
                  <p className="text-purple-200 italic font-serif">"{selectedWordDetails.clue}"</p>
                  <p className="text-white font-medium leading-relaxed bg-purple-950/80 p-2.5 rounded-xl border border-purple-500/30">
                    {selectedWordDetails.definition}
                  </p>

                  {onSaveToNotes && (
                    <button
                      onClick={() =>
                        onSaveToNotes(
                          `Vocabulary: ${selectedWordDetails.word}`,
                          `**Word**: ${selectedWordDetails.word}\n**Clue**: ${selectedWordDetails.clue}\n\n**CBSE Definition**:\n${selectedWordDetails.definition}`,
                          wordSearchSubject,
                          selectedGrade
                        )
                      }
                      className="w-full py-1.5 px-3 bg-purple-900/80 hover:bg-purple-800 text-purple-200 font-bold text-[11px] rounded-xl border border-purple-500/40 flex items-center justify-center space-x-1 transition"
                    >
                      <BookOpen size={13} />
                      <span>Save to Study Notes Workspace</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- SUB-TAB 5: PLAYABLE CROSSWORD --- */}
      {activeSubTab === 'crossword' && (
        <div className="bg-[#0e1631] border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center space-x-2">
                <Grid className="text-indigo-400" size={20} />
                <span>Science & Logic Playable Crossword</span>
              </h2>
              <p className="text-xs text-purple-300">Fill in letter boxes to solve CBSE physics and science clues!</p>
            </div>
            <button
              onClick={() => {
                setCrosswordChecked(true);
                awardMemoryPoints(5, 'Crossword Solved!');
              }}
              className="py-2 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 text-white font-extrabold text-xs rounded-xl shadow transition"
            >
              Check Answers (+5 PTS)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-indigo-300 uppercase">Across Clues:</h3>
              <ul className="space-y-2 text-xs text-purple-200">
                {CROSSWORD_PUZZLES[0].across.map(c => (
                  <li key={c.num} className="p-2.5 bg-purple-950/80 rounded-xl border border-purple-500/30">
                    <strong className="text-amber-400 mr-1.5">#{c.num}:</strong> {c.clue}
                  </li>
                ))}
              </ul>

              <h3 className="text-xs font-extrabold text-pink-300 uppercase pt-2">Down Clues:</h3>
              <ul className="space-y-2 text-xs text-purple-200">
                {CROSSWORD_PUZZLES[0].down.map(c => (
                  <li key={c.num} className="p-2.5 bg-purple-950/80 rounded-xl border border-purple-500/30">
                    <strong className="text-pink-400 mr-1.5">#{c.num}:</strong> {c.clue}
                  </li>
                ))}
              </ul>
            </div>

            {/* 5x5 Grid */}
            <div className="grid grid-cols-5 gap-2 max-w-xs mx-auto my-auto p-4 bg-[#070e24] rounded-2xl border border-purple-500/40">
              {CROSSWORD_PUZZLES[0].cells.map((cell) => {
                const key = `${cell.row}-${cell.col}`;
                return (
                  <div key={key} className="relative h-14 bg-[#101936] border border-purple-500/40 rounded-xl flex items-center justify-center">
                    {cell.number && (
                      <span className="absolute top-1 left-1.5 text-[9px] font-black text-amber-400">{cell.number}</span>
                    )}
                    <input
                      type="text"
                      maxLength={1}
                      value={crosswordGridInput[key] || ''}
                      onChange={(e) => setCrosswordGridInput((prev) => ({ ...prev, [key]: e.target.value.toUpperCase() }))}
                      className="w-full h-full text-center bg-transparent text-lg font-black text-white uppercase focus:outline-none"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* --- SUB-TAB 6: BRAIN AI COMPANION --- */}
      {activeSubTab === 'brain_ai' && (
        <div className="bg-[#0e1631] border border-purple-500/30 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-purple-800/40 pb-4">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-purple-600/30 border border-purple-500/40 rounded-2xl text-purple-300">
                <Bot size={24} className="text-pink-400 animate-pulse" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">Brain Hub AI Companion</h3>
                <p className="text-xs text-purple-300">Ask for custom puzzles, memory palaces, or exam strategy tips!</p>
              </div>
            </div>

            <button
              onClick={() =>
                setAiMessages([
                  {
                    sender: 'ai',
                    text: '🧠 **Welcome to your Brain Hub AI Coach!**\n\nI can create personalized logic puzzles, memory palaces for your syllabus, or guide you through problem-solving techniques. What would you like to practice today?'
                  }
                ])
              }
              className="text-xs text-purple-300 hover:text-white px-3 py-1.5 bg-purple-950/80 rounded-xl border border-purple-500/30 transition flex items-center space-x-1"
            >
              <RotateCcw size={13} />
              <span>Clear Chat</span>
            </button>
          </div>

          {/* Quick Prompts */}
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              '🧩 Give me a Physics logic riddle',
              '🏰 Create a Mind Palace for Class 10 Chemistry',
              '⚡ Mind trick to memorize Trigonometry formulas',
              '💡 How to solve complex math word problems fast'
            ].map((p) => (
              <button
                key={p}
                onClick={() => handleSendAi(p)}
                className="text-[11px] bg-purple-950/80 hover:bg-purple-800 text-purple-200 border border-purple-500/40 px-3 py-1.5 rounded-xl font-medium transition"
              >
                {p}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto custom-scrollbar p-2">
            {aiMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl text-xs leading-relaxed max-w-2xl ${
                  msg.sender === 'user'
                    ? 'bg-purple-600 text-white ml-auto font-medium shadow-md'
                    : 'bg-[#080f27] border border-purple-500/40 text-purple-100 shadow-md'
                }`}
              >
                <FormattedText content={msg.text} />

                {msg.sender === 'ai' && onSaveToNotes && idx > 0 && (
                  <button
                    onClick={() => onSaveToNotes('Brain AI Tip & Guidance', msg.text, 'Logic & Cognitive', selectedGrade)}
                    className="mt-2 text-[10px] text-purple-300 hover:text-amber-300 flex items-center space-x-1 font-bold transition"
                  >
                    <BookOpen size={12} />
                    <span>Save to Study Notes</span>
                  </button>
                )}
              </div>
            ))}
            {isAiThinking && (
              <div className="p-3 bg-[#080f27] border border-purple-500/40 rounded-2xl text-xs text-purple-300 animate-pulse flex items-center space-x-2">
                <Bot size={16} className="text-pink-400 animate-bounce" />
                <span>Brain AI is formulating logical steps...</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="text"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendAi()}
              placeholder="Ask Brain AI for a riddle, memory trick, or study logic..."
              className="flex-1 bg-[#070e24] border border-purple-500/40 rounded-xl px-4 py-3 text-xs text-white placeholder-purple-400/60 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />

            <VoiceInputButton
              onTranscript={(text) => setAiInput((prev) => (prev ? prev + ' ' + text : text))}
            />

            <button
              onClick={() => handleSendAi()}
              disabled={isAiThinking || !aiInput.trim()}
              className="py-3 px-5 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 text-white font-extrabold text-xs rounded-xl shadow transition disabled:opacity-50 flex items-center space-x-1"
            >
              <Send size={14} />
              <span>Send</span>
            </button>
          </div>
        </div>
      )}

      {/* Celebration Level Up Modal */}
      {newBadgeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-gradient-to-b from-[#14214c] via-[#0b1431] to-[#060c1f] border-2 border-amber-400 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center shadow-2xl space-y-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-400 via-pink-500 to-purple-500" />
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />

            <div className="p-4 bg-gradient-to-tr from-amber-500 to-pink-500 rounded-full border-4 border-amber-300 w-24 h-24 mx-auto flex items-center justify-center shadow-2xl animate-bounce">
              <Crown size={48} className="text-yellow-100" />
            </div>

            <div className="space-y-2">
              <span className="inline-block px-3.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 text-xs font-black uppercase tracking-widest">
                🎉 LEVEL UP REACHED!
              </span>
              <h2 className="text-3xl font-black text-white tracking-tight">
                Level {brainLevel} Unlocked!
              </h2>
              <p className="text-xs text-purple-200">
                You've completed 50 score points! Score reset to 0 PTS for Level {brainLevel + 1}.
              </p>
            </div>

            {/* Badge Card */}
            <div className={`p-5 rounded-2xl bg-gradient-to-r ${newBadgeModal.gradient} border-2 ${newBadgeModal.border} shadow-2xl space-y-2 text-white text-center`}>
              <div className="text-2xl font-black">{newBadgeModal.title}</div>
              <div className="text-xs font-bold text-yellow-100 uppercase tracking-wider">{newBadgeModal.subtitle}</div>
              <p className="text-xs text-white/90 leading-relaxed font-medium pt-1">
                {newBadgeModal.description}
              </p>
            </div>

            <button
              onClick={() => setNewBadgeModal(null)}
              className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white font-extrabold text-sm rounded-2xl shadow-xl transition transform hover:scale-[1.02]"
            >
              🚀 Continue Learning & Earn Next Badge
            </button>
          </div>
        </div>
      )}

      {/* Badges Gallery & Levels Modal */}
      {showBadgesGallery && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-[#080f27] border-2 border-purple-500/50 rounded-3xl p-6 sm:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto custom-scrollbar shadow-2xl space-y-6 relative">
            
            <div className="flex items-center justify-between border-b border-purple-800/60 pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-gradient-to-br from-amber-500 to-purple-600 rounded-2xl border border-amber-300 text-white shadow-lg">
                  <Trophy size={26} className="text-yellow-200" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white">Brain Hub Badges & Levels</h2>
                  <p className="text-xs text-purple-300">Earn 50 Score Points per level to unlock all prestigious badges!</p>
                </div>
              </div>

              <button
                onClick={() => setShowBadgesGallery(false)}
                className="p-2 text-purple-300 hover:text-white bg-purple-950 rounded-xl border border-purple-500/30 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Current Status Overview Card */}
            <div className="bg-gradient-to-r from-purple-950 via-[#0e183a] to-indigo-950 border border-purple-500/40 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-purple-900/80 rounded-xl border border-purple-500/40 text-amber-300 font-black text-xl">
                  Lv.{brainLevel}
                </div>
                <div>
                  <span className="text-xs font-bold text-purple-300">Current Title</span>
                  <div className="text-lg font-black text-white">{currentLevelBadge.title}</div>
                </div>
              </div>

              <div className="space-y-1.5 w-full sm:w-64">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-purple-300">Progress to Level {brainLevel + 1}</span>
                  <span className="text-pink-400 font-black">{score} / 50 PTS</span>
                </div>
                <div className="w-full h-3 bg-purple-950 rounded-full border border-purple-700/50 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-pink-500 to-amber-400 transition-all duration-300 rounded-full"
                    style={{ width: `${Math.min(100, (score / 50) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Badges Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {BRAIN_BADGES.map((badge) => {
                const isUnlocked = unlockedBadges.includes(badge.id);

                return (
                  <div
                    key={badge.id}
                    className={`p-5 rounded-2xl border transition relative overflow-hidden flex flex-col justify-between space-y-3 ${
                      isUnlocked
                        ? `bg-gradient-to-b from-purple-900/90 to-purple-950 border-purple-400/60 shadow-xl`
                        : 'bg-purple-950/40 border-purple-900/40 opacity-70 grayscale'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-purple-900/90 text-amber-300 border border-purple-500/30">
                        LEVEL {badge.levelRequired}
                      </span>

                      {isUnlocked ? (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center space-x-1">
                          <ShieldCheck size={12} />
                          <span>UNLOCKED</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-purple-900/60 text-purple-400 border border-purple-700/30 flex items-center space-x-1">
                          <Lock size={12} />
                          <span>LOCKED</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <div className={`text-base font-black ${isUnlocked ? 'text-white' : 'text-purple-300'}`}>
                        {badge.title}
                      </div>
                      <div className="text-[11px] font-bold text-purple-300/80 mt-0.5">{badge.subtitle}</div>
                      <p className="text-[11px] text-purple-200/90 leading-relaxed mt-2 font-medium">
                        {badge.description}
                      </p>
                    </div>

                    {!isUnlocked && (
                      <div className="text-[10px] font-bold text-amber-400/90 pt-2 border-t border-purple-900/40">
                        🔒 Reach Level {badge.levelRequired} (Requires 50 PTS per level)
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 text-center">
              <button
                onClick={() => setShowBadgesGallery(false)}
                className="py-3 px-8 bg-purple-900 hover:bg-purple-800 text-white font-extrabold text-xs rounded-xl border border-purple-500/40 shadow-lg transition"
              >
                Close Gallery
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
