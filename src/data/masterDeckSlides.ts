export interface SlideContent {
  id: number;
  sectionNumber?: number;
  sectionTitle?: string;
  title: string;
  subtitle?: string;
  type: 'title' | 'section-divider' | 'feature-grid' | 'bullet-list' | 'split-info' | 'matrix-table' | 'metric-bar' | 'conclusion';
  category: string;
  items?: {
    icon?: string;
    title?: string;
    description: string;
    highlight?: string;
  }[];
  tableData?: {
    headers: string[];
    rows: { feature: string; infinity: string; others: string }[];
  };
  metrics?: {
    label: string;
    percentage: number;
    color: string;
    description?: string;
  }[];
  heroStat?: {
    value: string;
    label: string;
    sublabel?: string;
  };
  imagePlaceholder?: {
    title: string;
    category: string;
  };
  footerNote?: string;
}

export const MASTER_DECK_SECTIONS = [
  { id: 1, title: 'Platform Genesis & Mission', startSlide: 1, endSlide: 7, color: '#a855f7' },
  { id: 2, title: '"The Table" Virtual Study Room', startSlide: 8, endSlide: 14, color: '#38bdf8' },
  { id: 3, title: 'Core AI Mentorship Suite', startSlide: 15, endSlide: 19, color: '#ec4899' },
  { id: 4, title: '12 AI Warehouse Generators', startSlide: 20, endSlide: 24, color: '#f59e0b' },
  { id: 5, title: '3D Virtual Science Laboratories', startSlide: 25, endSlide: 29, color: '#10b981' },
  { id: 6, title: 'CBSE Computer Science Sandbox', startSlide: 30, endSlide: 34, color: '#6366f1' },
  { id: 7, title: 'Syllabi Coverage (Class 1 to 12)', startSlide: 35, endSlide: 42, color: '#06b6d4' },
  { id: 8, title: 'Platform Comparisons & Efficacy', startSlide: 43, endSlide: 46, color: '#e11d48' },
  { id: 9, title: 'Student Health & Parental Sync', startSlide: 47, endSlide: 50, color: '#8b5cf6' },
];

export const MASTER_DECK_SLIDES: SlideContent[] = [
  // Slide 1
  {
    id: 1,
    title: 'Infinity study . hub',
    subtitle: 'Complete 50-Slide Feature Manual & Exhaustive Platform Documentation (Class 1 to 12)',
    type: 'title',
    category: 'Introduction',
    footerNote: '∞ INFINITY STUDY HUB • 100% Free AI Academic Suite',
  },
  // Slide 2
  {
    id: 2,
    sectionNumber: 1,
    sectionTitle: 'Platform Genesis & Mission',
    title: '1. Platform Genesis & Mission',
    subtitle: "Democratizing 21st-century AI academic mentorship under Saint Kuriakose Elias Chavara's vision of universal education without commercial barriers.",
    type: 'section-divider',
    category: 'Genesis & Mission',
  },
  // Slide 3
  {
    id: 3,
    title: 'Chavara Educational Philosophy',
    subtitle: 'Core principles of ethical and universal academic empowerment',
    type: 'bullet-list',
    category: 'Genesis & Mission',
    items: [
      {
        icon: '🏫',
        title: 'Universal Access to Knowledge',
        description: 'Inspired by Kuriakose Elias Chavara, who mandated free schools open to every village child regardless of income or background.',
      },
      {
        icon: '💡',
        title: 'Eradicating Intellectual Inequality',
        description: 'Ensuring high-end AI tutoring tools, interactive labs, and board exam notes are not restricted to wealthy families.',
      },
      {
        icon: '🙌',
        title: 'Student-Centric Empowerment',
        description: 'Equipping self-directed learners across India with 24/7 academic mentors and zero distraction environments.',
      },
    ],
  },
  // Slide 4
  {
    id: 4,
    title: 'Founder Story: Balasurya S',
    subtitle: 'Architect & Lead Visionary behind the Platform',
    type: 'feature-grid',
    category: 'Genesis & Mission',
    items: [
      {
        icon: '💻',
        title: 'Architect & Lead Builder',
        description: 'Created Infinity study . hub as a 15-year-old CBSE Class 10 student out of frustration with expensive commercial apps that lock solution explanations after 3 basic questions.',
      },
      {
        icon: '⚡',
        title: 'Technical Vision',
        description: 'Designed the full-stack AI logic, client interfaces, 3D science labs, and Python execution sandbox to prove teenagers can build world-class open educational tools.',
      },
    ],
  },
  // Slide 5
  {
    id: 5,
    title: 'Co-Founder Story: Nived Krishna P',
    subtitle: 'Pedagogical Strategist & Welfare Pioneer',
    type: 'feature-grid',
    category: 'Genesis & Mission',
    items: [
      {
        icon: '🤝',
        title: 'Co-Strategist & Community Lead',
        description: 'Fellow Class 10 scholar who co-designed "The Table" virtual study room to solve student isolation, procrastination, and lack of peer accountability during board exams.',
      },
      {
        icon: '🌱',
        title: 'Pedagogical Insights',
        description: 'Pioneered student mental health trackers, screen break reminders, and automated parent email dispatches to promote healthy study habits.',
      },
    ],
  },
  // Slide 6
  {
    id: 6,
    title: 'The Commercial EdTech Crisis',
    subtitle: 'The predatory ecosystem Infinity study . hub is built to dismantle',
    type: 'bullet-list',
    category: 'Genesis & Mission',
    items: [
      {
        icon: '🔒',
        title: 'Aggressive Paywalls',
        description: 'Commercial learning apps frequently restrict underprivileged students by locking textbook solutions behind expensive subscriptions.',
      },
      {
        icon: '📢',
        title: 'Distracting Ad Networks',
        description: 'Free tiers of existing apps flood young students with pop-up banner advertisements and invasive tracking.',
      },
      {
        icon: '⚠️',
        title: 'Shallow Content Tiers',
        description: 'Passive video lectures without interactive 3D labs, practice sandboxes, or verified step-by-step guidance.',
      },
    ],
  },
  // Slide 7
  {
    id: 7,
    title: 'Zero-Cost Ethical Charter',
    subtitle: 'Infinity study . hub guarantees 100% free access forever. Zero hidden charges, zero microtransactions, zero ad banners, and zero selling of student data.',
    type: 'title',
    category: 'Genesis & Mission',
    heroStat: {
      value: '₹0',
      label: 'Free Forever For Every Child',
      sublabel: 'No Ads • No Paywalls • No Trackers',
    },
  },

  // SECTION 2: "The Table" Virtual Study Room (Slides 8–14)
  {
    id: 8,
    sectionNumber: 2,
    sectionTitle: '"The Table" Virtual Study Room',
    title: '2. "The Table" Virtual Study Room',
    subtitle: 'A revolutionary silent virtual reading room designed for peer accountability, group focus, and distraction-free study sessions.',
    type: 'section-divider',
    category: '"The Table" Virtual Room',
  },
  {
    id: 9,
    title: '"The Table" Virtual Reading Room',
    subtitle: 'Core Pillars of Peer Accountability',
    type: 'feature-grid',
    category: '"The Table" Virtual Room',
    items: [
      {
        icon: '👥',
        title: 'Virtual Presence',
        description: 'Students enter virtual library tables alongside peers from across India, creating an instant feeling of shared study motivation.',
      },
      {
        icon: '⏱️',
        title: 'Synchronized Pomodoro',
        description: 'Shared 25-minute focus intervals and 5-minute break timers sync automatically across all table participants.',
      },
      {
        icon: '🛡️',
        title: 'Distraction-Free Environment',
        description: 'Zero audio, zero cameras, and zero social chatter ensure that 100% of student time is dedicated to deep academic focus.',
      },
    ],
  },
  {
    id: 10,
    title: 'Reading Room Atmosphere',
    subtitle: 'Virtual Silent Study Environment',
    type: 'split-info',
    category: '"The Table" Virtual Room',
    items: [
      {
        title: 'Virtual Silent Study Environment',
        description: 'Mimics the comforting atmosphere of a high-end university library silent reading floor directly from home.\n\nStudents select table seats, set daily subject goals, and monitor collective study hours without invasive webcam monitoring.',
      },
    ],
    imagePlaceholder: {
      title: 'High-end University Library Silent Room Atmosphere',
      category: 'Virtual Sanctum',
    },
  },
  {
    id: 11,
    title: 'Silent Room Protocol & Safeguards',
    subtitle: 'Preserving Deep Concentration and Privacy',
    type: 'bullet-list',
    category: '"The Table" Virtual Room',
    items: [
      {
        icon: '🔇',
        title: 'Permanent Mic Disabling',
        description: 'Voice channels are completely disabled to prevent background noise, gaming chatter, or cyberbullying.',
      },
      {
        icon: '📷',
        title: 'Camera-Free Privacy',
        description: 'No video streams are captured or required, protecting young students\' household privacy entirely.',
      },
      {
        icon: '🏷️',
        title: 'Quiet Status Broadcasts',
        description: 'Pre-set status badges such as "Solving Physics PYQs" or "NCERT Math Revision".',
      },
    ],
  },
  {
    id: 12,
    title: 'Custom Avatars & Focus Badges',
    subtitle: 'Academic Identity & Motivation Mechanics',
    type: 'feature-grid',
    category: '"The Table" Virtual Room',
    items: [
      {
        icon: '👤',
        title: 'Academic Avatars',
        description: 'Fun, customizable non-identifiable avatars representing different science, art, and math themes.',
      },
      {
        icon: '🔥',
        title: 'Study Streaks',
        description: 'Visual streak counters highlighting continuous daily study habits and weekly milestone achievements.',
      },
      {
        icon: '🏅',
        title: 'Focus Level Badges',
        description: 'Earn focus ranks based on total productive hours logged in "The Table" silent study modules.',
      },
    ],
  },
  {
    id: 13,
    title: 'Integrated Pomodoro Focus Engine',
    subtitle: 'Scientific Time Management Architecture',
    type: 'bullet-list',
    category: '"The Table" Virtual Room',
    items: [
      {
        icon: '⏱️',
        title: 'Customizable Intervals',
        description: 'Choose standard 25/5 min sessions or 50/10 min deep-work periods aligned with exam duration.',
      },
      {
        icon: '🔕',
        title: 'Notification Blocker',
        description: 'Mutes internal platform alerts during active timer countdowns to preserve deep concentration.',
      },
      {
        icon: '📊',
        title: 'Session Breakdown Analytics',
        description: 'Log time spent on specific subjects (e.g., 2 hours Organic Chem, 1 hour Math).',
      },
    ],
  },
  {
    id: 14,
    title: 'Joint Focus Goals & Shared Logs',
    subtitle: 'Collaborative Goal Setting & Verification',
    type: 'feature-grid',
    category: '"The Table" Virtual Room',
    items: [
      {
        icon: '🎯',
        title: 'Target Chapter Commitments',
        description: 'Table members post their target goals at the start of each session (e.g., "Complete 15 Trigonometry Questions").',
      },
      {
        icon: '✅',
        title: 'End-of-Session Checkpoints',
        description: 'Participants mark completed targets, giving peers a motivating visual confirmation of mutual academic progress.',
      },
    ],
  },

  // SECTION 3: Core AI Mentorship Suite (Slides 15–19)
  {
    id: 15,
    sectionNumber: 3,
    sectionTitle: 'Core AI Mentorship Suite',
    title: '3. Core AI Mentorship Suite',
    subtitle: '24/7 intelligent tutoring powered by Socratic reasoning, visual doubt resolution, and real-time live voice dialogues.',
    type: 'section-divider',
    category: 'Core AI Mentorship',
  },
  {
    id: 16,
    title: 'Multimodal Camera Doubts AI',
    subtitle: 'Visual Question Solving and OCR Parsing',
    type: 'bullet-list',
    category: 'Core AI Mentorship',
    items: [
      {
        icon: '📸',
        title: 'Snap & Solve',
        description: 'Instant camera upload for handwritten math equations, physics circuit diagrams, and chemistry formulas.',
      },
      {
        icon: '📐',
        title: 'Diagram & OCR Parsing',
        description: 'High-precision optical character recognition tuned for CBSE, ICSE, and NCERT typography.',
      },
      {
        icon: '📝',
        title: 'Step-by-Step Breakdown',
        description: 'Explains missing intermediate steps rather than giving a single unexplained answer.',
      },
    ],
  },
  {
    id: 17,
    title: 'Infinity Live Voice Tutor',
    subtitle: 'Hands-Free Conversational Academic Dialogue',
    type: 'feature-grid',
    category: 'Core AI Mentorship',
    items: [
      {
        icon: '🎙️',
        title: 'Bidirectional Speech',
        description: 'Real-time low-latency voice dialogue engine for hands-free verbal learning and dynamic discussions.',
      },
      {
        icon: '💬',
        title: 'Viva Practice Practice',
        description: 'Simulates oral viva exams for practical lab subjects, asking probing questions and evaluating answers.',
      },
      {
        icon: '🗣️',
        title: 'Pronunciation Guide',
        description: 'Assists language learners with English, Hindi, and regional language oral reading assessments.',
      },
    ],
  },
  {
    id: 18,
    title: 'Socratic Guided Tutor Mode',
    subtitle: 'Nurturing True Problem-Solving Logic',
    type: 'bullet-list',
    category: 'Core AI Mentorship',
    items: [
      {
        icon: '🧠',
        title: 'Discovery-Based Learning',
        description: 'Guides students toward discovering answers independently by asking targeted prompting questions.',
      },
      {
        icon: '🛡️',
        title: 'Anti-Cheating Guardrails',
        description: 'Refuses to generate copy-paste answers for homework assignments without student participation.',
      },
      {
        icon: '💡',
        title: 'Conceptual Hints Tiering',
        description: 'Provides progressive hints (Level 1 Formula, Level 2 First Step, Level 3 Full Explanation).',
      },
    ],
  },
  {
    id: 19,
    title: 'Multilingual Support Engine',
    subtitle: 'Inclusivity Across Indian Regional Languages',
    type: 'feature-grid',
    category: 'Core AI Mentorship',
    items: [
      {
        icon: '🌐',
        title: 'Vernacular Understanding',
        description: 'Supports English, Hindi, Malayalam, Tamil, Kannada, Telugu, and Marathi query inputs and audio explanations.',
      },
      {
        icon: '🇮🇳',
        title: 'Hinglish / Manglish Flexibility',
        description: 'Understands mixed conversational inputs, allowing students to explain doubts in their natural everyday dialect.',
      },
    ],
  },

  // SECTION 4: 12 AI Warehouse Content Generators (Slides 20–24)
  {
    id: 20,
    sectionNumber: 4,
    sectionTitle: '12 AI Warehouse Content Generators',
    title: '4. 12 AI Warehouse Content Generators',
    subtitle: 'Automated study material studio generating formula sheets, mind maps, PYQ analyses, and instant mock tests.',
    type: 'section-divider',
    category: 'AI Warehouse Studio',
  },
  {
    id: 21,
    title: 'AI Warehouse: Formulas & Mindmaps',
    subtitle: 'Visual and Synthesized Memory Aids',
    type: 'feature-grid',
    category: 'AI Warehouse Studio',
    items: [
      {
        icon: '√x',
        title: 'Formula Sheet Generator',
        description: 'Compiles instant subject-wise chemical equations, physics laws, and math theorems with SI unit definitions.',
      },
      {
        icon: '🌳',
        title: 'Chapter Mindmap Studio',
        description: 'Renders visual SVG concept maps connecting core chapter topics, definitions, and sub-branches instantly.',
      },
      {
        icon: '📄',
        title: 'Cheat Sheet Summarizer',
        description: 'Condenses 40-page NCERT chapters into 2-page rapid review notes right before board examinations.',
      },
    ],
  },
  {
    id: 22,
    title: 'AI Warehouse: PYQs & Exam Predictor',
    subtitle: 'Board Exam Pattern Intelligence',
    type: 'bullet-list',
    category: 'AI Warehouse Studio',
    items: [
      {
        icon: '📈',
        title: '10-Year PYQ Trend Analyzer',
        description: 'Categorizes past board exam questions by frequency, weightage, and difficulty tier.',
      },
      {
        icon: '🎯',
        title: 'Board Exam Predictor',
        description: 'Generates high-probability mock papers based on official CBSE annual sample paper changes.',
      },
      {
        icon: '✍️',
        title: 'Answer Structuring Guide',
        description: 'Demonstrates how to write step-wise answers to maximize step-marking points in board evaluations.',
      },
    ],
  },
  {
    id: 23,
    title: 'AI Warehouse: Flashcards & Notes',
    subtitle: 'Memory Retention & Textbook Extraction',
    type: 'feature-grid',
    category: 'AI Warehouse Studio',
    items: [
      {
        icon: '📇',
        title: 'Spaced-Repetition Flashcards',
        description: 'Auto-creates digital flashcard decks from NCERT bold terms with automated SM-2 review algorithms.',
      },
      {
        icon: '📑',
        title: 'PDF Textbook Summarizer',
        description: 'Extracts definitions, diagram labels, and key historical dates directly from uploaded state board PDFs.',
      },
    ],
  },
  {
    id: 24,
    title: 'AI Warehouse: Evaluation & Grader',
    subtitle: 'Precision Grading and Diagnostic Testing',
    type: 'bullet-list',
    category: 'AI Warehouse Studio',
    items: [
      {
        icon: '✔️',
        title: 'Automated Answer Grader',
        description: 'Grades student uploaded answer sheet photos against official marking keys.',
      },
      {
        icon: '🔍',
        title: 'Error Diagnosis Engine',
        description: 'Highlights calculation mistakes, missing formula steps, or spelling errors in detailed feedback.',
      },
      {
        icon: '🔄',
        title: 'Adaptive Remediation Test',
        description: 'Automatically generates 5 targeted retry questions focused exclusively on identified weak areas.',
      },
    ],
  },

  // SECTION 5: 3D Virtual Science Laboratories (Slides 25–29)
  {
    id: 25,
    sectionNumber: 5,
    sectionTitle: '3D Virtual Science Laboratories',
    title: '5. 3D Virtual Science Laboratories',
    subtitle: 'Interactive browser-based laboratory simulations bringing chemistry, physics, biology, and geometry to life.',
    type: 'section-divider',
    category: '3D Virtual Labs',
  },
  {
    id: 26,
    title: 'MyChemLab Virtual Chemistry Studio',
    subtitle: 'Safe Hands-On Wet Lab Simulators',
    type: 'feature-grid',
    category: '3D Virtual Labs',
    items: [
      {
        icon: '⚛️',
        title: '118-Element Periodic Table',
        description: 'Interactive 3D atomic structures, electron configurations, ionization energies, and real-world element uses.',
      },
      {
        icon: '🧪',
        title: 'Beaker Reaction Simulator',
        description: 'Mix chemicals virtually to observe color shifts, precipitate formation, gas evolution, and temperature changes safely.',
      },
      {
        icon: '⚖️',
        title: 'Stoichiometry Calculator',
        description: 'Dynamic visual balancing tool for redox reactions, acid-base titrations, and organic synthesis pathways.',
      },
    ],
  },
  {
    id: 27,
    title: 'Interactive Lab Visualizations',
    subtitle: 'Safe & Accessible Science for Every School',
    type: 'split-info',
    category: '3D Virtual Labs',
    items: [
      {
        title: 'Safe & Accessible Science',
        description: 'Allows every school student in rural or urban areas to conduct advanced chemistry experiments without expensive chemical apparatus.\n\nFeatures 20+ core NCERT Class 9-12 practical experiments with full safety explanations and reaction dynamics.',
      },
    ],
    imagePlaceholder: {
      title: 'High Tech Chemistry Laboratory Visualization',
      category: 'Virtual Chemistry Laboratory',
    },
  },
  {
    id: 28,
    title: 'OmniLab 3D: Biology & Physics',
    subtitle: 'Microscopic and Optical Physical Simulations',
    type: 'bullet-list',
    category: '3D Virtual Labs',
    items: [
      {
        icon: '🧬',
        title: '3D Cell & Organelle Inspector',
        description: 'Rotate and dissect plant cells, mitochondria, chloroplasts, and DNA double helix structures.',
      },
      {
        icon: '🔬',
        title: 'Ray Optics & Prism Simulator',
        description: 'Adjust focal lengths, lens curvature, refraction angles, and rainbow dispersion in real-time.',
      },
      {
        icon: '🧲',
        title: 'Electromagnetic Field Viewer',
        description: 'Visualize magnetic field lines around bar magnets, solenoids, and current-carrying coils.',
      },
    ],
  },
  {
    id: 29,
    title: 'Spatial Math Geometry Visualizer',
    subtitle: 'Interactive 3D Surface Area & Calculus Models',
    type: 'split-info',
    category: '3D Virtual Labs',
    items: [
      {
        title: 'Spatial Geometric Geometry',
        description: '3D Solid Rotation: Rotate cones, cylinders, spheres, and frustums to observe cross-sectional slice shapes.\n\nVector Calculus Visualizer: Render 3D coordinate planes, dot products, cross products, and plane equations.\n\nSurface Area Derivation: Unfold 3D shapes into 2D flat nets to understand surface area formulas intuitively.',
      },
    ],
    imagePlaceholder: {
      title: '3D Geometric Volume & Area Poster Formulas',
      category: 'Spatial Geometry',
    },
  },

  // SECTION 6: CBSE Computer Science & Code Sandbox (Slides 30–34)
  {
    id: 30,
    sectionNumber: 6,
    sectionTitle: 'CBSE Computer Science & Code Sandbox',
    title: '6. CBSE Computer Science & Code Sandbox',
    subtitle: 'Built-in in-browser Python compilation, MySQL playgrounds, and algorithmic problem-solving suites.',
    type: 'section-divider',
    category: 'Code Sandbox & CS',
  },
  {
    id: 31,
    title: 'In-Browser Python 3 Compiler',
    subtitle: 'Zero Setup In-Browser Code Execution',
    type: 'feature-grid',
    category: 'Code Sandbox & CS',
    items: [
      {
        icon: '</>',
        title: 'Zero Installation Setup',
        description: 'Runs Python 3 scripts directly inside any browser without installing local Python environments or dependencies.',
      },
      {
        icon: '🐛',
        title: 'Interactive AI Debugger',
        description: 'Explains syntax errors and index errors in plain student-friendly language with code fix suggestions.',
      },
      {
        icon: '📁',
        title: 'File I/O & Data Libraries',
        description: 'Supports Matplotlib, Pandas, CSV files, and Pickle modules required by CBSE Class 12 CS curriculum.',
      },
    ],
  },
  {
    id: 32,
    title: 'Hands-on Coding Environment',
    subtitle: 'Bridging the Digital Divide with Web IDE',
    type: 'split-info',
    category: 'Code Sandbox & CS',
    items: [
      {
        title: 'Bridging the Digital Divide',
        description: 'Enables students studying on basic laptops or tablets to write, test, and debug Python programs seamlessly.\n\nPre-loaded with 100+ CBSE Class 11 & 12 Computer Science practical board exam code templates.',
      },
    ],
    imagePlaceholder: {
      title: 'Students writing Python code on laptop',
      category: 'Computer Science Lab',
    },
  },
  {
    id: 33,
    title: 'MySQL & IP Database Playground',
    subtitle: 'Interactive Relational Database Querying',
    type: 'bullet-list',
    category: 'Code Sandbox & CS',
    items: [
      {
        icon: '🛢️',
        title: 'Interactive Relational DB',
        description: 'Practice SELECT queries, JOIN operations, GROUP BY clauses, and table modifications online.',
      },
      {
        icon: '📊',
        title: 'Visual Table Inspector',
        description: 'Instant visual rendering of SQL query execution tables and schema relationships.',
      },
      {
        icon: '🌐',
        title: 'Informatics Practices Suite',
        description: 'Dedicated modules covering Computer Networks, IP addressing, and Web Ethics.',
      },
    ],
  },
  {
    id: 34,
    title: 'Algorithmic & Logic Modules',
    subtitle: 'NEP 2020 Computational Thinking Workflows',
    type: 'feature-grid',
    category: 'Code Sandbox & CS',
    items: [
      {
        icon: '🔀',
        title: 'Flowcharting & Pseudocode',
        description: 'Visual drag-and-drop flowchart builder for conceptualizing algorithm logic before typing code.',
      },
      {
        icon: '🧩',
        title: 'NEP 2020 Computational Thinking',
        description: 'Interactive puzzles teaching pattern recognition, recursion, sorting algorithms, and binary search concepts.',
      },
    ],
  },

  // SECTION 7: Syllabi Coverage (Class 1 to 12) (Slides 35–42)
  {
    id: 35,
    sectionNumber: 7,
    sectionTitle: 'Syllabi Coverage (Class 1 to 12)',
    title: '7. Syllabi Coverage (Class 1 to 12)',
    subtitle: 'Comprehensive subject coverage tailored for Primary, Middle, Secondary, and Senior Secondary streams.',
    type: 'section-divider',
    category: 'Curriculum Coverage',
  },
  {
    id: 36,
    title: 'Primary Foundation (Class 1 to 3)',
    subtitle: 'Visual and Story-Driven Foundations',
    type: 'feature-grid',
    category: 'Curriculum Coverage',
    items: [
      {
        icon: '🔢',
        title: 'Visual Arithmetic',
        description: 'Gamified counting, basic addition, subtraction, and shape recognition with vibrant interactive visual aids.',
      },
      {
        icon: '🅰️',
        title: 'Phonics & Reading',
        description: 'Audio-supported English and Hindi alphabet sound practice with instant voice feedback for early learners.',
      },
      {
        icon: '🧩',
        title: 'Logic Puzzles',
        description: 'Fun visual memory games and pattern completion exercises designed to stimulate early cognitive development.',
      },
    ],
  },
  {
    id: 37,
    title: 'Upper Primary Stream (Class 4 & 5)',
    subtitle: 'Environmental Studies & Fraction Basics',
    type: 'bullet-list',
    category: 'Curriculum Coverage',
    items: [
      {
        icon: '🍃',
        title: 'Environmental Studies (EVS)',
        description: 'Animated modules on plant life cycles, water conservation, animal habitats, and community helpers.',
      },
      {
        icon: '📐',
        title: 'Foundation Mathematics',
        description: 'Interactive fraction models, long division helpers, and perimeter/area visualizers.',
      },
      {
        icon: '💡',
        title: 'Curiosity Flashcards',
        description: 'Bright daily flashcards expanding general knowledge, vocabulary, and basic science facts.',
      },
    ],
  },
  {
    id: 38,
    title: 'Middle School Stream (Class 6 to 8)',
    subtitle: 'Integrated Sciences and NEP 2020 Thinking',
    type: 'feature-grid',
    category: 'Curriculum Coverage',
    items: [
      {
        icon: '🧪',
        title: 'NCERT Science Foundation',
        description: 'Step-by-step experiment guides for Physics, Chemistry, and Biology fundamentals with interactive quizzes.',
      },
      {
        icon: '🗺️',
        title: 'Social Science Maps',
        description: 'Interactive historical maps and geographic landform diagrams for History, Civics, and Geography mastery.',
      },
      {
        icon: '✍️',
        title: 'Grammar & Writing',
        description: 'Automated grammar feedback, letter writing templates, and vocabulary building tools for English & Hindi.',
      },
    ],
  },
  {
    id: 39,
    title: 'Class 9 CBSE Academic Readiness',
    subtitle: 'Bridge to Rigorous Board Fundamentals',
    type: 'bullet-list',
    category: 'Curriculum Coverage',
    items: [
      {
        icon: '√x',
        title: 'Physics & Math Numericals',
        description: 'Motion equations, gravitation solvers, polynomial factoring, and coordinate geometry tools.',
      },
      {
        icon: '🔬',
        title: 'Matter & Cell Structure',
        description: 'Atomic structure visualizers and cell organelle diagrams matching NCERT Class 9 chapters.',
      },
      {
        icon: '📖',
        title: 'Language Literature Support',
        description: 'Chapter summaries, character sketches, and poetic device guides for Beehive and Moments.',
      },
    ],
  },
  {
    id: 40,
    title: 'Class 10 Board Exam Mastery',
    subtitle: 'CBSE 10th Board Exam Blueprint & Revision',
    type: 'feature-grid',
    category: 'Curriculum Coverage',
    items: [
      {
        icon: '📑',
        title: 'Blueprint & PYQ Mastery',
        description: 'Topic-wise CBSE Class 10 previous year questions with step-by-step marking scheme breakdowns and examiner tips.',
      },
      {
        icon: '⚡',
        title: 'Rapid Revision Bundles',
        description: 'Complete formula kits, chemistry reaction charts, and social science map marking tools engineered for top board scores.',
      },
    ],
  },
  {
    id: 41,
    title: 'Class 11-12 Science Stream (PCMB)',
    subtitle: 'Competitive & Advanced CBSE Foundations',
    type: 'feature-grid',
    category: 'Curriculum Coverage',
    items: [
      {
        icon: '⚛️',
        title: 'Physics & Calculus',
        description: 'Vector calculus solvers, wave optics simulators, electromagnetic induction, and 3D mechanics visualizers.',
      },
      {
        icon: '🧬',
        title: 'Organic Chem & Bio',
        description: '3D organic reaction mechanisms, stereochemistry, Punnett square tools, and NEET foundation quizzes.',
      },
      {
        icon: '📐',
        title: 'Higher Mathematics',
        description: 'Calculus integration step solvers, differential equations, 3D geometry vectors, and probability matrices.',
      },
    ],
  },
  {
    id: 42,
    title: 'Class 11-12 Commerce & Humanities',
    subtitle: 'Financial Ledger & Analytical Humanities Suite',
    type: 'bullet-list',
    category: 'Curriculum Coverage',
    items: [
      {
        icon: '📊',
        title: 'Accountancy Ledger Studio',
        description: 'Interactive balance sheet builders, journal entry practice, and partnership cash-flow solvers.',
      },
      {
        icon: '📈',
        title: 'Economics & Micro/Macro',
        description: 'Demand-supply curve manipulators, national income calculators, and inflation charts.',
      },
      {
        icon: '🏛️',
        title: 'Humanities & Political Science',
        description: 'Constitution analytical notes, modern world history timelines, and psychology concept guides.',
      },
    ],
  },

  // SECTION 8: Platform Comparisons & Efficacy (Slides 43–46)
  {
    id: 43,
    sectionNumber: 8,
    sectionTitle: 'Platform Comparisons & Efficacy',
    title: '8. Platform Comparisons & Efficacy',
    subtitle: 'Quantitative analysis of Infinity Study Hub against commercial alternatives and student retention metrics.',
    type: 'section-divider',
    category: 'Efficacy & Comparison',
  },
  {
    id: 44,
    title: 'Platform Feature Comparison Matrix',
    subtitle: 'Infinity Study Hub vs Typical Commercial EdTech',
    type: 'matrix-table',
    category: 'Efficacy & Comparison',
    tableData: {
      headers: ['Platform Feature / Option', 'Infinity Study Hub', 'Commercial EdTech Apps'],
      rows: [
        { feature: 'Subscription Paywall', infinity: '100% Free Forever', others: 'Locked after 3 basic questions' },
        { feature: 'Virtual Silent Reading Room', infinity: 'Included ("The Table")', others: 'Not Available / Paywalled' },
        { feature: '3D Virtual Science Labs', infinity: 'Included (MyChem & OmniLab)', others: 'Requires Expensive Add-on' },
        { feature: 'Python Code Compiler', infinity: 'Built-in Browser Sandbox', others: 'Not Included' },
        { feature: 'Parental Progress Email Sync', infinity: 'Automated & Free', others: 'Premium Tier Only' },
      ],
    },
  },
  {
    id: 45,
    title: 'Zero Paywall Commitment',
    subtitle: 'Uncompromising Commitment to Educational Equity',
    type: 'title',
    category: 'Efficacy & Comparison',
    heroStat: {
      value: '0',
      label: 'Rupees, Ads, or Hidden Subscriptions',
      sublabel: 'Universal Access Pledge: Infinity study . hub stands as an uncompromised open platform dedicated to ensuring that quality academic tools remain accessible to every child across the nation without financial constraints.',
    },
  },
  {
    id: 46,
    title: 'Learning Retention Impact Analysis',
    subtitle: 'Active Multi-Modal vs Passive Video Lectures',
    type: 'metric-bar',
    category: 'Efficacy & Comparison',
    metrics: [
      { label: '3D Labs & Live AI Tutoring', percentage: 92, color: '#38bdf8', description: 'Active interactive simulation' },
      { label: 'Socratic Guided Hint Solving', percentage: 78, color: '#ec4899', description: 'Step-by-step problem discovery' },
      { label: 'Interactive Spaced Flashcards', percentage: 65, color: '#f59e0b', description: 'Spaced repetition recall' },
      { label: 'Passive Video / Textbook Reading', percentage: 25, color: '#64748b', description: 'Standard commercial passive lectures' },
    ],
    footerNote: 'Active multi-modal learning via 3D labs and Socratic hints produces up to 3.68x higher long-term memory retention than passive video lectures.',
  },

  // SECTION 9: Student Health & Parental Transparency (Slides 47–50)
  {
    id: 47,
    sectionNumber: 9,
    sectionTitle: 'Student Health & Parental Transparency',
    title: '9. Student Health & Parental Transparency',
    subtitle: 'Prioritizing student mental welfare, digital eye safety, and seamless automated parental progress updates.',
    type: 'section-divider',
    category: 'Health & Parents',
  },
  {
    id: 48,
    title: 'Student Welfare & Health Suite',
    subtitle: 'Preventing Burnout and Eye Strain',
    type: 'feature-grid',
    category: 'Health & Parents',
    items: [
      {
        icon: '👁️',
        title: '20-20-20 Eye Care',
        description: 'Automated screen alerts reminding students to rest their eyes every 20 minutes to prevent digital eye strain.',
      },
      {
        icon: '🍎',
        title: 'Exam Nutrition Planner',
        description: 'AI-tailored brain-boosting meal and hydration schedules designed for peak cognitive energy during board exams.',
      },
      {
        icon: '🫁',
        title: 'Stress De-Escalator',
        description: 'Guided 2-minute box breathing exercises and positive mindset audio prompts for acute exam anxiety relief.',
      },
    ],
  },
  {
    id: 49,
    title: 'Parental Transparency & Email Sync',
    subtitle: 'Keeping Parents Informed Without Invasive Surveillance',
    type: 'bullet-list',
    category: 'Health & Parents',
    items: [
      {
        icon: '📧',
        title: 'Automated Email Reports',
        description: 'Sends weekly performance summary dispatches directly to parents\' email inboxes.',
      },
      {
        icon: '⏱️',
        title: 'Focus Hour Verification',
        description: 'Tracks total productive hours logged inside "The Table" reading room without invasive cameras.',
      },
      {
        icon: '🌙',
        title: 'Healthy Bedtime Monitoring',
        description: 'Alerts parents if late-night study sessions exceed healthy sleep thresholds.',
      },
    ],
  },
  {
    id: 50,
    title: 'Start Learning Today',
    subtitle: '100% Free AI Academic Suite for Class 1 to 12 Students\n\nwww.infinitystudyhub.app | Empowering Every Student Worldwide',
    type: 'conclusion',
    category: 'Conclusion',
    heroStat: {
      value: '∞',
      label: 'Infinity Study Hub',
      sublabel: 'Empowering Every Student from Class 1 to 12 Worldwide',
    },
    footerNote: 'Join thousands of students and parents experiencing the future of personalized AI education.',
  },
];
