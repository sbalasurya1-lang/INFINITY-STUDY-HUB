export interface OutsideSyllabusTopic {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  defaultQuestion: string;
}

export const OUTSIDE_SYLLABUS_TOPICS: OutsideSyllabusTopic[] = [
  {
    id: 'robotics',
    name: '🤖 Robotics & Autonomous Machines',
    category: 'Engineering & Tech',
    description: 'Sensors, actuators, path planning, and obstacle avoidance algorithms.',
    icon: '🤖',
    defaultQuestion: 'How does a robot vacuum cleaner or rover navigate a room without bumping into walls using computational thinking?'
  },
  {
    id: 'astronomy',
    name: '🌌 Astronomy & Space Physics',
    category: 'Space & Science',
    description: 'Orbit calculations, gravity assist manoeuvres, and telescope imaging logic.',
    icon: '🌌',
    defaultQuestion: 'How do astronomers calculate the exact launch window and trajectory for a spacecraft to reach Mars?'
  },
  {
    id: 'game_ai',
    name: '🎮 Video Game Logic & Physics Engines',
    category: 'Gaming & Coding',
    description: 'NPC movement, collision detection, game loops, and score tracking.',
    icon: '🎮',
    defaultQuestion: 'How does a video game detect when a character jumps onto a platform or hits an enemy obstacle?'
  },
  {
    id: 'cybersecurity',
    name: '🔐 Cyber Security & Cryptography',
    category: 'Digital Safety',
    description: 'Secret codes, Caesar ciphers, hashing algorithms, and firewall logic.',
    icon: '🔐',
    defaultQuestion: 'How do secret ciphers and passwords protect messages on WhatsApp and websites using logic algorithms?'
  },
  {
    id: 'animation',
    name: '🎨 3D Animation & Computer Graphics',
    category: 'Creative Tech',
    description: 'Vector rendering, frame rates, 3D coordinates, and lighting shaders.',
    icon: '🎨',
    defaultQuestion: 'How do computer graphics turn 3D math coordinates into animated movie characters like Pixar films?'
  },
  {
    id: 'ai_neural',
    name: '🧠 Artificial Intelligence & Neural Networks',
    category: 'Future Tech',
    description: 'Pattern recognition in photos, speech analysis, and AI model training.',
    icon: '🧠',
    defaultQuestion: 'How does an AI model recognize if a photo contains a cat or a dog using pattern recognition?'
  },
  {
    id: 'music_tech',
    name: '🎵 Music Technology & Sound Physics',
    category: 'Audio & Math',
    description: 'Sound frequencies, digital audio sampling, beat sequencing, and autotune.',
    icon: '🎵',
    defaultQuestion: 'How does digital music software record sound waves and arrange beats into songs using math frequencies?'
  },
  {
    id: 'puzzles_detective',
    name: '🔍 Detective Logic & Mystery Solving',
    category: 'Everyday Logic',
    description: 'Deductive reasoning, elimination matrices, truth-teller puzzles, and evidence graphs.',
    icon: '🔍',
    defaultQuestion: 'How do detectives use deduction and pattern matching to solve mysteries step-by-step?'
  }
];

// Mapping of Chapter Name -> Core Topics
export const CHAPTER_CORE_TOPICS_MAP: Record<string, string[]> = {
  // Class 8 Science
  'Microorganisms: Friend and Foe': [
    'Types of Microorganisms (Bacteria, Fungi, Protozoa, Algae, Viruses)',
    'Commercial & Medicinal Uses (Fermentation & Antibiotics)',
    'Harmful Microbes & Pathogen Transmission Vectors',
    'Food Preservation Techniques (Salting, Pasteurisation, Chemical)',
    'Nitrogen Cycle & Atmospheric Fixation Steps'
  ],
  'Crop Production and Management': [
    'Preparation of Soil & Tilling Tools',
    'Selection of Seeds & Sowing Techniques',
    'Adding Manure and Fertilisers (NPK Ratios)',
    'Modern Irrigation Methods (Drip & Sprinkler)',
    'Weed Protection, Harvesting & Cold Storage'
  ],
  'Coal and Petroleum': [
    'Exhaustible vs Inexhaustible Natural Resources',
    'Formation of Coal & Carbonisation Process',
    'Fractional Distillation of Petroleum Products',
    'Petrochemicals, CNG & Natural Gas Uses',
    'Conservation & Environmental Impact'
  ],
  'Force and Pressure': [
    'Types of Forces (Contact vs Non-Contact)',
    'Calculating Pressure (Pressure = Force / Area)',
    'Liquid Pressure & Depth Relationship',
    'Atmospheric Pressure & Real-World Examples'
  ],
  // Class 8 Math
  'Rational Numbers': [
    'Closure, Commutative & Associative Properties',
    'Role of Zero (0) and One (1) as Inverses',
    'Distributivity of Multiplication over Addition',
    'Plotting Rational Numbers on Number Line',
    'Finding N Rational Numbers Between Two Numbers'
  ],
  'Linear Equations in One Variable': [
    'Translating Word Problems into Algebraic Equations',
    'Solving Equations with Variables on Both Sides',
    'Transposition and Cross-Multiplication Rules',
    'Applications to Age, Currency & Geometry Problems'
  ],
  'Understanding Quadrilaterals': [
    'Polygons & Angle Sum Property (n - 2) × 180°',
    'Exterior Angles Sum Property (Always 360°)',
    'Properties of Parallelograms (Opposite Sides & Angles)',
    'Special Quadrilaterals (Rhombus, Rectangle, Square, Kite)'
  ],
  // Class 10 Science
  'Chapter 1: Chemical Reactions and Equations': [
    'Chemical Equation Balancing Step-by-Step',
    'Combination and Decomposition Reactions',
    'Displacement and Double Displacement Reactions',
    'Oxidation, Reduction & Redox Reaction Identification',
    'Corrosion of Metals & Food Rancidity Prevention'
  ],
  'Chapter 5: Life Processes': [
    'Autotrophic vs Heterotrophic Nutrition Steps',
    'Photosynthesis Light & Dark Reaction Equations',
    'Human Digestive System & Enzyme Action',
    'Human Heart & Double Circulation System',
    'Nephron Structure & Excretion Mechanism'
  ],
  'Chapter 9: Light - Reflection and Refraction': [
    'Laws of Reflection & Mirror Formula (1/f = 1/v + 1/u)',
    'Ray Diagrams for Concave & Convex Mirrors',
    'Refractive Index & Snell\'s Law (sin i / sin r)',
    'Lens Formula & Magnification Calculations'
  ],
  'Chapter 11: Electricity': [
    'Ohm\'s Law (V = IR) and Resistance Dependence',
    'Resistors in Series vs Parallel Combination',
    'Joule\'s Heating Effect (H = I²Rt) & Electric Fuse',
    'Electric Power (P = VI = I²R = V²/R) Calculations'
  ]
};

export const getCoreTopicsForChapter = (chapterName: string): string[] => {
  if (CHAPTER_CORE_TOPICS_MAP[chapterName]) {
    return CHAPTER_CORE_TOPICS_MAP[chapterName];
  }

  // Dynamic clean topic generator
  const cleanTitle = chapterName.replace(/^(Chapter \d+:|History Ch \d+:|Geography Ch \d+:|Civics Ch \d+:|Economics Ch \d+:)\s*/i, '');
  return [
    `Core Definitions & Basic Concepts in ${cleanTitle}`,
    `Governing Laws, Rules & Essential Formulas`,
    `Step-by-Step Worked Problem Example`,
    `CBSE Board Exam Marking Rules & Key Keywords`,
    `Computational Thinking (CT) Application & Real-World Use`
  ];
};
