import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  FlaskConical,
  Atom,
  Flame,
  Activity,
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
  Scale,
  Maximize2,
  TrendingUp,
  X,
  Volume2,
  BookOpen
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useGamification } from '../context/GamificationContext';

type AdvancedTab = 'balancer' | 'beakers' | 'molecules' | 'titration' | 'thermo';

interface Molecule3DDef {
  id: string;
  name: string;
  formula: string;
  geometry: string;
  bondAngle: string;
  hybridization: string;
  dipoleMoment: string;
  atoms: Array<{ x: number; y: number; z: number; color: string; size: number; symbol: string }>;
  bonds: Array<[number, number]>;
  description: string;
}

const PRESET_MOLECULES: Molecule3DDef[] = [
  {
    id: 'h2o',
    name: 'Water',
    formula: 'H₂O',
    geometry: 'Bent (V-Shaped)',
    bondAngle: '104.5°',
    hybridization: 'sp³ (2 lone pairs)',
    dipoleMoment: '1.85 D (Polar)',
    description: 'Polar solvent with high dielectric constant and strong hydrogen bonding capacity.',
    atoms: [
      { x: 0, y: 0, z: 0, color: '#ef4444', size: 24, symbol: 'O' },
      { x: -48, y: 38, z: 0, color: '#e0e7ff', size: 14, symbol: 'H' },
      { x: 48, y: 38, z: 0, color: '#e0e7ff', size: 14, symbol: 'H' },
    ],
    bonds: [[0, 1], [0, 2]],
  },
  {
    id: 'ch4',
    name: 'Methane',
    formula: 'CH₄',
    geometry: 'Tetrahedral',
    bondAngle: '109.5°',
    hybridization: 'sp³',
    dipoleMoment: '0.0 D (Non-polar)',
    description: 'Simplest hydrocarbon alkane; primary constituent of natural gas.',
    atoms: [
      { x: 0, y: 0, z: 0, color: '#475569', size: 22, symbol: 'C' },
      { x: 0, y: -52, z: 0, color: '#e0e7ff', size: 14, symbol: 'H' },
      { x: -50, y: 22, z: -25, color: '#e0e7ff', size: 14, symbol: 'H' },
      { x: 50, y: 22, z: -25, color: '#e0e7ff', size: 14, symbol: 'H' },
      { x: 0, y: 24, z: 52, color: '#e0e7ff', size: 14, symbol: 'H' },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  {
    id: 'co2',
    name: 'Carbon Dioxide',
    formula: 'CO₂',
    geometry: 'Linear',
    bondAngle: '180.0°',
    hybridization: 'sp',
    dipoleMoment: '0.0 D (Symmetric Dipoles cancel)',
    description: 'Greenhouse gas with two symmetric polar double bonds (C=O).',
    atoms: [
      { x: 0, y: 0, z: 0, color: '#475569', size: 22, symbol: 'C' },
      { x: -65, y: 0, z: 0, color: '#ef4444', size: 20, symbol: 'O' },
      { x: 65, y: 0, z: 0, color: '#ef4444', size: 20, symbol: 'O' },
    ],
    bonds: [[0, 1], [0, 2]],
  },
  {
    id: 'nh3',
    name: 'Ammonia',
    formula: 'NH₃',
    geometry: 'Trigonal Pyramidal',
    bondAngle: '107.8°',
    hybridization: 'sp³ (1 lone pair)',
    dipoleMoment: '1.47 D (Polar)',
    description: 'Weak base with sharp pungent odor; crucial in Haber-Bosch synthesis.',
    atoms: [
      { x: 0, y: -10, z: 0, color: '#3b82f6', size: 22, symbol: 'N' },
      { x: -44, y: 28, z: -24, color: '#e0e7ff', size: 14, symbol: 'H' },
      { x: 44, y: 28, z: -24, color: '#e0e7ff', size: 14, symbol: 'H' },
      { x: 0, y: 28, z: 46, color: '#e0e7ff', size: 14, symbol: 'H' },
    ],
    bonds: [[0, 1], [0, 2], [0, 3]],
  },
  {
    id: 'sf6',
    name: 'Sulfur Hexafluoride',
    formula: 'SF₆',
    geometry: 'Octahedral',
    bondAngle: '90.0° / 180.0°',
    hybridization: 'sp³d²',
    dipoleMoment: '0.0 D (Highly Symmetric)',
    description: 'Extremely dense insulating dielectric gas used in high-voltage circuit breakers.',
    atoms: [
      { x: 0, y: 0, z: 0, color: '#eab308', size: 24, symbol: 'S' },
      { x: 0, y: -55, z: 0, color: '#10b981', size: 16, symbol: 'F' },
      { x: 0, y: 55, z: 0, color: '#10b981', size: 16, symbol: 'F' },
      { x: -55, y: 0, z: 0, color: '#10b981', size: 16, symbol: 'F' },
      { x: 55, y: 0, z: 0, color: '#10b981', size: 16, symbol: 'F' },
      { x: 0, y: 0, z: -55, color: '#10b981', size: 16, symbol: 'F' },
      { x: 0, y: 0, z: 55, color: '#10b981', size: 16, symbol: 'F' },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6]],
  },
  {
    id: 'benzene',
    name: 'Benzene Ring',
    formula: 'C₆H₆',
    geometry: 'Planar Hexagonal (Aromatic)',
    bondAngle: '120.0°',
    hybridization: 'sp² (Delocalized π-cloud)',
    dipoleMoment: '0.0 D (Non-polar)',
    description: 'Prototypical aromatic ring with delocalized pi-electrons fulfilling Hückel’s 4n+2 rule.',
    atoms: [
      { x: -35, y: -20, z: 0, color: '#475569', size: 18, symbol: 'C' },
      { x: 0, y: -40, z: 0, color: '#475569', size: 18, symbol: 'C' },
      { x: 35, y: -20, z: 0, color: '#475569', size: 18, symbol: 'C' },
      { x: 35, y: 20, z: 0, color: '#475569', size: 18, symbol: 'C' },
      { x: 0, y: 40, z: 0, color: '#475569', size: 18, symbol: 'C' },
      { x: -35, y: 20, z: 0, color: '#475569', size: 18, symbol: 'C' },
      // Hydrogens
      { x: -65, y: -38, z: 0, color: '#e0e7ff', size: 12, symbol: 'H' },
      { x: 0, y: -72, z: 0, color: '#e0e7ff', size: 12, symbol: 'H' },
      { x: 65, y: -38, z: 0, color: '#e0e7ff', size: 12, symbol: 'H' },
      { x: 65, y: 38, z: 0, color: '#e0e7ff', size: 12, symbol: 'H' },
      { x: 0, y: 72, z: 0, color: '#e0e7ff', size: 12, symbol: 'H' },
      { x: -65, y: 38, z: 0, color: '#e0e7ff', size: 12, symbol: 'H' },
    ],
    bonds: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
      [0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]
    ],
  }
];

interface EquationItem {
  id: string;
  name: string;
  reactants: Array<{ formula: string; defaultCoeff: number; targetCoeff: number; elements: Record<string, number> }>;
  products: Array<{ formula: string; defaultCoeff: number; targetCoeff: number; elements: Record<string, number> }>;
  type: string;
  explanation: string;
}

const PRESET_EQUATIONS: EquationItem[] = [
  {
    id: 'propane_combustion',
    name: 'Combustion of Propane',
    type: 'Hydrocarbon Combustion',
    explanation: 'Propane reacts with oxygen gas exothermically to produce carbon dioxide and water vapor.',
    reactants: [
      { formula: 'C₃H₈', defaultCoeff: 1, targetCoeff: 1, elements: { C: 3, H: 8 } },
      { formula: 'O₂', defaultCoeff: 1, targetCoeff: 5, elements: { O: 2 } },
    ],
    products: [
      { formula: 'CO₂', defaultCoeff: 1, targetCoeff: 3, elements: { C: 1, O: 2 } },
      { formula: 'H₂O', defaultCoeff: 1, targetCoeff: 4, elements: { H: 2, O: 1 } },
    ],
  },
  {
    id: 'iron_rusting',
    name: 'Oxidation of Iron (Rusting)',
    type: 'Redox Synthesis',
    explanation: 'Iron metal reacts with steam/water to form ferrosoferric oxide and hydrogen gas.',
    reactants: [
      { formula: 'Fe', defaultCoeff: 1, targetCoeff: 3, elements: { Fe: 1 } },
      { formula: 'H₂O', defaultCoeff: 1, targetCoeff: 4, elements: { H: 2, O: 1 } },
    ],
    products: [
      { formula: 'Fe₃O₄', defaultCoeff: 1, targetCoeff: 1, elements: { Fe: 3, O: 4 } },
      { formula: 'H₂', defaultCoeff: 1, targetCoeff: 4, elements: { H: 2 } },
    ],
  },
  {
    id: 'aluminum_thermite',
    name: 'Thermite Reaction',
    type: 'Single Displacement (Exothermic)',
    explanation: 'Aluminum powder reduces iron(III) oxide at extreme temperature to produce molten iron.',
    reactants: [
      { formula: 'Al', defaultCoeff: 1, targetCoeff: 2, elements: { Al: 1 } },
      { formula: 'Fe₂O₃', defaultCoeff: 1, targetCoeff: 1, elements: { Fe: 2, O: 3 } },
    ],
    products: [
      { formula: 'Al₂O₃', defaultCoeff: 1, targetCoeff: 1, elements: { Al: 2, O: 3 } },
      { formula: 'Fe', defaultCoeff: 1, targetCoeff: 2, elements: { Fe: 1 } },
    ],
  },
  {
    id: 'haber_ammonia',
    name: 'Haber-Bosch Ammonia Synthesis',
    type: 'Equilibrium Gas Synthesis',
    explanation: 'Nitrogen gas and hydrogen gas combine under high pressure (200 atm) to yield ammonia.',
    reactants: [
      { formula: 'N₂', defaultCoeff: 1, targetCoeff: 1, elements: { N: 2 } },
      { formula: 'H₂', defaultCoeff: 1, targetCoeff: 3, elements: { H: 2 } },
    ],
    products: [
      { formula: 'NH₃', defaultCoeff: 1, targetCoeff: 2, elements: { N: 1, H: 3 } },
    ],
  }
];

export const AdvancedChemLabBeta: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { addLabScenarioXp, playCelebrationSound } = useGamification();
  const [activeTab, setActiveTab] = useState<AdvancedTab>('balancer');

  // --- 1. EQUATION BALANCER STATE ---
  const [selectedEqIndex, setSelectedEqIndex] = useState<number>(0);
  const currentEq = PRESET_EQUATIONS[selectedEqIndex];
  const [userReactantCoeffs, setUserReactantCoeffs] = useState<number[]>([1, 1]);
  const [userProductCoeffs, setUserProductCoeffs] = useState<number[]>([1, 1]);
  const [hasSolvedEq, setHasSolvedEq] = useState<boolean>(false);

  useEffect(() => {
    setUserReactantCoeffs(currentEq.reactants.map(() => 1));
    setUserProductCoeffs(currentEq.products.map(() => 1));
    setHasSolvedEq(false);
  }, [selectedEqIndex]);

  // Compute element tallies
  const elementTallies = useMemo(() => {
    const leftCount: Record<string, number> = {};
    const rightCount: Record<string, number> = {};

    currentEq.reactants.forEach((r, idx) => {
      const c = userReactantCoeffs[idx] || 1;
      Object.entries(r.elements).forEach(([elem, count]) => {
        leftCount[elem] = (leftCount[elem] || 0) + count * c;
      });
    });

    currentEq.products.forEach((p, idx) => {
      const c = userProductCoeffs[idx] || 1;
      Object.entries(p.elements).forEach(([elem, count]) => {
        rightCount[elem] = (rightCount[elem] || 0) + count * c;
      });
    });

    const allElements = Array.from(new Set([...Object.keys(leftCount), ...Object.keys(rightCount)]));
    const isBalanced = allElements.every((el) => leftCount[el] === rightCount[el]);

    return { leftCount, rightCount, allElements, isBalanced };
  }, [currentEq, userReactantCoeffs, userProductCoeffs]);

  const handleCheckBalanced = () => {
    if (elementTallies.isBalanced && !hasSolvedEq) {
      setHasSolvedEq(true);
      addLabScenarioXp('chem_beta_balancer_' + currentEq.id, `Equation Balanced: ${currentEq.name}`);
      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#00f5ff', '#ec4899', '#10b981', '#f59e0b'],
        });
      } catch {}
      playCelebrationSound();
    }
  };

  // --- 2. VIRTUAL BEAKERS STATE ---
  const [beakerA_solute, setBeakerA_solute] = useState<string>('CuSO4');
  const [beakerA_volume, setBeakerA_volume] = useState<number>(100);
  const [beakerB_solute, setBeakerB_solute] = useState<string>('NaOH');
  const [beakerB_volume, setBeakerB_volume] = useState<number>(100);
  const [beakerCombined, setBeakerCombined] = useState<boolean>(false);
  const [isStirring, setIsStirring] = useState<boolean>(false);
  const [beakerTemp, setBeakerTemp] = useState<number>(25);

  const getBeakerColor = (solute: string, isMix = false) => {
    if (isMix) {
      if ((beakerA_solute === 'CuSO4' && beakerB_solute === 'NaOH') || (beakerB_solute === 'CuSO4' && beakerA_solute === 'NaOH')) {
        return 'rgba(56, 189, 248, 0.95)'; // Pale blue precipitate Cu(OH)2
      }
      if ((beakerA_solute === 'AgNO3' && beakerB_solute === 'NaCl') || (beakerB_solute === 'AgNO3' && beakerA_solute === 'NaCl')) {
        return 'rgba(255, 255, 255, 0.95)'; // White precipitate AgCl
      }
      if ((beakerA_solute === 'Pb(NO3)2' && beakerB_solute === 'KI') || (beakerB_solute === 'Pb(NO3)2' && beakerA_solute === 'KI')) {
        return 'rgba(234, 179, 8, 0.95)'; // Bright yellow precipitate PbI2
      }
      return 'rgba(71, 104, 214, 0.6)';
    }

    switch (solute) {
      case 'CuSO4': return 'rgba(14, 165, 233, 0.7)'; // Vibrant Cyan/Blue
      case 'KMnO4': return 'rgba(89, 119, 220, 0.8)'; // Deep Purple
      case 'FeCl3': return 'rgba(245, 158, 11, 0.75)'; // Orange/Amber
      case 'NiSO4': return 'rgba(34, 197, 94, 0.75)'; // Emerald Green
      case 'AgNO3': return 'rgba(226, 232, 240, 0.4)'; // Clear/Translucent
      case 'KI': return 'rgba(241, 245, 249, 0.3)'; // Clear
      case 'Pb(NO3)2': return 'rgba(248, 250, 252, 0.35)'; // Clear
      case 'NaOH': return 'rgba(240, 253, 250, 0.3)'; // Clear
      case 'HCl': return 'rgba(254, 242, 242, 0.3)'; // Clear
      default: return 'rgba(56, 189, 248, 0.4)';
    }
  };

  const handlePourCombine = () => {
    setBeakerCombined(true);
    setIsStirring(true);
    setTimeout(() => setIsStirring(false), 3000);
    addLabScenarioXp('chem_beta_beaker_mix', `Precipitation Lab: ${beakerA_solute} + ${beakerB_solute}`);
    playCelebrationSound();
  };

  // --- 3. 3D MOLECULE CANVAS STATE ---
  const [selectedMoleculeId, setSelectedMoleculeId] = useState<string>('h2o');
  const activeMol = PRESET_MOLECULES.find((m) => m.id === selectedMoleculeId) || PRESET_MOLECULES[0];
  const [rotX, setRotX] = useState<number>(20);
  const [rotY, setRotY] = useState<number>(35);
  const [isAutoRotateMol, setIsAutoRotateMol] = useState<boolean>(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDraggingMol = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!isAutoRotateMol) return;
    const interval = setInterval(() => {
      setRotY((prev) => (prev + 1.2) % 360);
    }, 30);
    return () => clearInterval(interval);
  }, [isAutoRotateMol]);

  // Render 3D Molecule onto Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const radX = (rotX * Math.PI) / 180;
    const radY = (rotY * Math.PI) / 180;
    const centerX = width / 2;
    const centerY = height / 2;

    // Project 3D coordinate to 2D
    const projectedAtoms = activeMol.atoms.map((atom) => {
      // Rotation Y
      const x1 = atom.x * Math.cos(radY) + atom.z * Math.sin(radY);
      const z1 = -atom.x * Math.sin(radY) + atom.z * Math.cos(radY);

      // Rotation X
      const y2 = atom.y * Math.cos(radX) - z1 * Math.sin(radX);
      const z2 = atom.y * Math.sin(radX) + z1 * Math.cos(radX);

      // Perspective Scale
      const scale = 320 / (320 + z2);
      const px = centerX + x1 * scale * 1.5;
      const py = centerY + y2 * scale * 1.5;

      return { ...atom, px, py, pz: z2, pSize: Math.max(6, atom.size * scale * 1.3) };
    });

    // Draw Bonds
    activeMol.bonds.forEach(([idxA, idxB]) => {
      const a = projectedAtoms[idxA];
      const b = projectedAtoms[idxB];
      if (!a || !b) return;

      const grad = ctx.createLinearGradient(a.px, a.py, b.px, b.py);
      grad.addColorStop(0, a.color);
      grad.addColorStop(1, b.color);

      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(b.px, b.py);
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#1e293b';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(b.px, b.py);
      ctx.lineWidth = 4;
      ctx.strokeStyle = grad;
      ctx.stroke();
    });

    // Sort atoms by Z-depth for correct occlusion
    const sortedAtoms = [...projectedAtoms].sort((a, b) => a.pz - b.pz);

    // Draw Atoms with 3D Spherical Shading
    sortedAtoms.forEach((a) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(a.px, a.py, a.pSize, 0, Math.PI * 2);

      const radialGrad = ctx.createRadialGradient(
        a.px - a.pSize * 0.35,
        a.py - a.pSize * 0.35,
        a.pSize * 0.1,
        a.px,
        a.py,
        a.pSize
      );
      radialGrad.addColorStop(0, '#ffffff');
      radialGrad.addColorStop(0.3, a.color);
      radialGrad.addColorStop(1, '#020617');

      ctx.fillStyle = radialGrad;
      ctx.shadowColor = a.color;
      ctx.shadowBlur = 12;
      ctx.fill();

      // Label symbol
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(10, Math.round(a.pSize * 0.85))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur = 4;
      ctx.shadowColor = '#000000';
      ctx.fillText(a.symbol, a.px, a.py);
      ctx.restore();
    });
  }, [activeMol, rotX, rotY]);

  // --- 4. pH TITRATION STATE ---
  const [titrantVol, setTitrantVol] = useState<number>(0); // 0 to 50 mL
  const [isTitratingAuto, setIsTitratingAuto] = useState<boolean>(false);
  const [acidType, setAcidType] = useState<'strong' | 'weak'>('strong'); // Strong (HCl) vs Weak (CH3COOH)
  const [indicator, setIndicator] = useState<'phenolphthalein' | 'methyl_orange' | 'universal'>('phenolphthalein');

  // Titration auto-drop interval
  useEffect(() => {
    if (!isTitratingAuto) return;
    const timer = setInterval(() => {
      setTitrantVol((prev) => {
        if (prev >= 50) {
          setIsTitratingAuto(false);
          return 50;
        }
        return Math.min(50, +(prev + 0.5).toFixed(1));
      });
    }, 150);
    return () => clearInterval(timer);
  }, [isTitratingAuto]);

  // Compute pH as function of titrant added
  const currentPh = useMemo(() => {
    const v = titrantVol;
    const vEq = 25.0; // Equivalence point at 25.0 mL

    if (acidType === 'strong') {
      if (v < vEq) {
        // Strong acid excess
        const fraction = (vEq - v) / (25 + v);
        const concH = 0.1 * fraction;
        return Math.max(1.0, Math.min(6.5, -Math.log10(Math.max(1e-6, concH))));
      } else if (Math.abs(v - vEq) < 0.1) {
        return 7.0;
      } else {
        // Strong base excess
        const fraction = (v - vEq) / (25 + v);
        const concOH = 0.1 * fraction;
        const pOH = -Math.log10(Math.max(1e-6, concOH));
        return Math.min(13.5, Math.max(7.5, 14 - pOH));
      }
    } else {
      // Weak acid (CH3COOH, pKa = 4.76)
      if (v === 0) return 2.87;
      if (v < vEq) {
        // Henderson-Hasselbalch
        const ratio = v / (vEq - v);
        return Math.min(7.5, 4.76 + Math.log10(Math.max(0.01, ratio)));
      } else if (Math.abs(v - vEq) < 0.1) {
        return 8.72; // Salt hydrolysis pH at equivalence
      } else {
        const fraction = (v - vEq) / (25 + v);
        const concOH = 0.1 * fraction;
        const pOH = -Math.log10(Math.max(1e-6, concOH));
        return Math.min(13.2, Math.max(8.8, 14 - pOH));
      }
    }
  }, [titrantVol, acidType]);

  const getIndicatorColor = (ph: number) => {
    if (indicator === 'phenolphthalein') {
      if (ph < 8.2) return 'rgba(255, 255, 255, 0.2)'; // Clear colorless
      if (ph <= 10.0) return 'rgba(236, 72, 153, 0.7)'; // Vibrant Pink
      return 'rgba(219, 39, 119, 0.9)'; // Deep Magenta
    }
    if (indicator === 'methyl_orange') {
      if (ph < 3.1) return 'rgba(239, 68, 68, 0.85)'; // Red
      if (ph <= 4.4) return 'rgba(249, 115, 22, 0.85)'; // Orange
      return 'rgba(234, 179, 8, 0.85)'; // Yellow
    }
    // Universal
    if (ph < 3) return 'rgba(239, 68, 68, 0.85)';
    if (ph < 6) return 'rgba(249, 115, 22, 0.85)';
    if (ph < 8) return 'rgba(34, 197, 94, 0.85)';
    if (ph < 11) return 'rgba(59, 130, 246, 0.85)';
    return 'rgba(71, 104, 214, 0.85)';
  };

  // --- 5. THERMODYNAMICS & ARRHENIUS KINETICS STATE ---
  const [deltaH, setDeltaH] = useState<number>(-92.4); // kJ/mol (Exothermic Haber)
  const [deltaS, setDeltaS] = useState<number>(-198.2); // J/(mol*K)
  const [thermoTemp, setThermoTemp] = useState<number>(450); // Kelvin
  const [activationEnergy, setActivationEnergy] = useState<number>(65); // kJ/mol
  const [hasCatalyst, setHasCatalyst] = useState<boolean>(false);

  const effectiveEa = hasCatalyst ? Math.max(15, activationEnergy - 25) : activationEnergy;
  const deltaG = (deltaH - (thermoTemp * deltaS) / 1000).toFixed(1);
  const isSpontaneous = parseFloat(deltaG) < 0;
  // Arrhenius rate constant ratio
  const rateK = Math.exp(-effectiveEa * 1000 / (8.314 * thermoTemp)) * 1e8;

  return (
    <div className="w-full h-full min-h-[600px] flex flex-col bg-[#040814] border border-cyan-500/40 rounded-3xl overflow-hidden shadow-[0_0_60px_rgba(6,182,212,0.25)] text-white animate-in fade-in duration-300">
      {/* Top Beta Header */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-[#0b122b] via-[#080e22] to-[#040814] border-b border-cyan-500/30 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-600 p-0.5 shadow-lg shadow-cyan-500/30 shrink-0">
            <div className="w-full h-full bg-[#080e22] rounded-[14px] flex items-center justify-center text-cyan-300">
              <FlaskConical size={20} />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
                Advanced Chemistry Laboratory
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-400/60 text-cyan-300 text-[10px] font-black tracking-wider uppercase shadow-inner">
                Beta Engine v2.4
              </span>
            </div>
            <p className="text-xs text-purple-300/80 font-medium">
              Stoichiometry balancer, multi-beaker solutions, 3D ball-and-stick molecules, acid-base pH titrations, & thermodynamics kinetics.
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition border border-white/10 cursor-pointer active:scale-95"
            title="Return to standard lab"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Beta Module Nav Tabs */}
      <div className="px-4 sm:px-6 py-2.5 bg-[#070d1f] border-b border-purple-900/50 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
        {[
          { id: 'balancer', label: 'Equation Balancer', icon: Scale, color: 'from-amber-500 to-orange-500' },
          { id: 'beakers', label: 'Virtual Beakers', icon: Droplets, color: 'from-cyan-500 to-blue-600' },
          { id: 'molecules', label: '3D Molecules', icon: Atom, color: 'from-purple-500 to-indigo-600' },
          { id: 'titration', label: 'pH Titration Curve', icon: Activity, color: 'from-pink-500 to-rose-600' },
          { id: 'thermo', label: 'Thermodynamics & Kinetics', icon: Flame, color: 'from-emerald-500 to-teal-600' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AdvancedTab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 cursor-pointer ${
                isActive
                  ? `bg-gradient-to-r ${tab.color} text-white shadow-md shadow-purple-950/80 ring-1 ring-white/30 scale-[1.02]`
                  : 'text-purple-300/80 hover:text-white hover:bg-purple-900/30'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Workspace Area */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto bg-[#030712]">
        {/* TAB 1: EQUATION BALANCER */}
        {activeTab === 'balancer' && (
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Presets & Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#091028]/80 border border-purple-800/40 p-4 rounded-2xl">
              <div>
                <span className="text-[11px] text-amber-400 font-bold uppercase tracking-wider block mb-0.5">
                  Select Chemical Reaction Challenge
                </span>
                <div className="flex flex-wrap gap-2">
                  {PRESET_EQUATIONS.map((eq, i) => (
                    <button
                      key={eq.id}
                      onClick={() => setSelectedEqIndex(i)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        selectedEqIndex === i
                          ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-900/40'
                          : 'bg-purple-950/60 border border-purple-800/40 text-purple-200 hover:text-white hover:bg-purple-900/50'
                      }`}
                    >
                      {eq.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setUserReactantCoeffs(currentEq.reactants.map(() => 1));
                    setUserProductCoeffs(currentEq.products.map(() => 1));
                    setHasSolvedEq(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-purple-300 hover:text-white border border-white/10 transition flex items-center space-x-1 cursor-pointer"
                >
                  <RotateCcw size={12} />
                  <span>Reset Coefficients</span>
                </button>
              </div>
            </div>

            {/* Interactive Equation Card */}
            <div className="bg-gradient-to-b from-[#0b1431] to-[#070d20] border-2 border-purple-600/50 rounded-3xl p-6 sm:p-8 shadow-2xl text-center">
              <span className="inline-block px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/50 text-purple-300 text-xs font-bold mb-4">
                {currentEq.type}
              </span>

              {/* Formula with Interactive Steppers */}
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 my-4 text-xl sm:text-3xl font-black font-mono">
                {/* Reactants */}
                {currentEq.reactants.map((r, idx) => (
                  <div key={idx} className="flex items-center space-x-2 bg-purple-950/80 border border-cyan-400/40 px-3 py-2 rounded-2xl shadow-inner">
                    <div className="flex flex-col space-y-1">
                      <button
                        onClick={() =>
                          setUserReactantCoeffs((prev) => {
                            const next = [...prev];
                            next[idx] = Math.min(12, next[idx] + 1);
                            return next;
                          })
                        }
                        className="w-5 h-4 bg-cyan-900/80 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 rounded text-xs flex items-center justify-center transition cursor-pointer"
                      >
                        ▲
                      </button>
                      <span className="text-cyan-300 text-lg font-black text-center">
                        {userReactantCoeffs[idx]}
                      </span>
                      <button
                        onClick={() =>
                          setUserReactantCoeffs((prev) => {
                            const next = [...prev];
                            next[idx] = Math.max(1, next[idx] - 1);
                            return next;
                          })
                        }
                        className="w-5 h-4 bg-cyan-900/80 hover:bg-cyan-500 text-cyan-200 hover:text-slate-950 rounded text-xs flex items-center justify-center transition cursor-pointer"
                      >
                        ▼
                      </button>
                    </div>
                    <span className="text-white tracking-wide">{r.formula}</span>
                    {idx < currentEq.reactants.length - 1 && (
                      <span className="text-purple-400 font-sans text-xl ml-2">+</span>
                    )}
                  </div>
                ))}

                {/* Reaction Arrow */}
                <div className="px-2 text-pink-400 flex items-center">
                  <ArrowRight size={32} />
                </div>

                {/* Products */}
                {currentEq.products.map((p, idx) => (
                  <div key={idx} className="flex items-center space-x-2 bg-purple-950/80 border border-pink-400/40 px-3 py-2 rounded-2xl shadow-inner">
                    <div className="flex flex-col space-y-1">
                      <button
                        onClick={() =>
                          setUserProductCoeffs((prev) => {
                            const next = [...prev];
                            next[idx] = Math.min(12, next[idx] + 1);
                            return next;
                          })
                        }
                        className="w-5 h-4 bg-pink-900/80 hover:bg-pink-500 text-pink-200 hover:text-slate-950 rounded text-xs flex items-center justify-center transition cursor-pointer"
                      >
                        ▲
                      </button>
                      <span className="text-pink-300 text-lg font-black text-center">
                        {userProductCoeffs[idx]}
                      </span>
                      <button
                        onClick={() =>
                          setUserProductCoeffs((prev) => {
                            const next = [...prev];
                            next[idx] = Math.max(1, next[idx] - 1);
                            return next;
                          })
                        }
                        className="w-5 h-4 bg-pink-900/80 hover:bg-pink-500 text-pink-200 hover:text-slate-950 rounded text-xs flex items-center justify-center transition cursor-pointer"
                      >
                        ▼
                      </button>
                    </div>
                    <span className="text-white tracking-wide">{p.formula}</span>
                    {idx < currentEq.products.length - 1 && (
                      <span className="text-purple-400 font-sans text-xl ml-2">+</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Status Banner */}
              <div className="mt-6">
                {elementTallies.isBalanced ? (
                  <div className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-emerald-950/90 border-2 border-emerald-400 text-emerald-200 font-black shadow-lg shadow-emerald-950/80 animate-bounce">
                    <CheckCircle2 size={20} className="text-emerald-400" />
                    <span>PERFECTLY BALANCED! Law of Conservation of Mass Satisfied!</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs font-semibold">
                    <AlertTriangle size={16} className="text-amber-400" />
                    <span>Equation is currently unbalanced. Adjust the stoichiometric multipliers.</span>
                  </div>
                )}
              </div>

              {elementTallies.isBalanced && !hasSolvedEq && (
                <div className="mt-4">
                  <button
                    onClick={handleCheckBalanced}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-900/50 hover:brightness-110 active:scale-95 cursor-pointer transition"
                  >
                    Claim 20 XP Mastery Award 🎯
                  </button>
                </div>
              )}
            </div>

            {/* Atomic Balance Ledger Matrix */}
            <div className="bg-[#091028] border border-purple-800/40 rounded-2xl p-5">
              <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider mb-4 flex items-center space-x-2">
                <Scale size={14} className="text-amber-400" />
                <span>Element Conservation Matrix (Reactant Atoms vs Product Atoms)</span>
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {elementTallies.allElements.map((elem) => {
                  const left = elementTallies.leftCount[elem] || 0;
                  const right = elementTallies.rightCount[elem] || 0;
                  const match = left === right;

                  return (
                    <div
                      key={elem}
                      className={`p-3 rounded-xl border flex items-center justify-between ${
                        match
                          ? 'bg-emerald-950/40 border-emerald-500/40'
                          : 'bg-rose-950/40 border-rose-500/40'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <span className="w-8 h-8 rounded-lg bg-purple-900/60 flex items-center justify-center font-bold font-mono text-cyan-300">
                          {elem}
                        </span>
                        <div className="text-[11px]">
                          <span className="block text-gray-400">Element:</span>
                          <span className="font-bold text-white">{elem}</span>
                        </div>
                      </div>

                      <div className="text-right font-mono text-xs">
                        <div className="flex items-center space-x-1.5 justify-end">
                          <span className={match ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                            {left}
                          </span>
                          <span className="text-gray-500">vs</span>
                          <span className={match ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                            {right}
                          </span>
                        </div>
                        <span className={`text-[10px] font-bold ${match ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {match ? '✓ Matched' : '✗ Unmatched'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: VIRTUAL BEAKERS (PRECIPITATION & SOLUTIONS) */}
        {activeTab === 'beakers' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Beaker A Config */}
              <div className="bg-[#091028] border border-cyan-500/40 rounded-2xl p-5">
                <div className="flex items-center space-x-2 mb-3">
                  <Droplets size={16} className="text-cyan-400" />
                  <h3 className="text-sm font-black text-white">Beaker A (Aqueous Reagent)</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-purple-300 font-bold block mb-1.5">Solute:</label>
                    <select
                      value={beakerA_solute}
                      onChange={(e) => {
                        setBeakerA_solute(e.target.value);
                        setBeakerCombined(false);
                      }}
                      className="w-full bg-[#040814] border border-purple-800/60 rounded-xl px-3 py-2 text-xs font-bold text-cyan-300 focus:outline-none focus:border-cyan-400"
                    >
                      <option value="CuSO4">CuSO₄ (Copper(II) Sulfate - Blue)</option>
                      <option value="AgNO3">AgNO₃ (Silver Nitrate - Colorless)</option>
                      <option value="Pb(NO3)2">Pb(NO₃)₂ (Lead(II) Nitrate - Colorless)</option>
                      <option value="FeCl3">FeCl₃ (Iron(III) Chloride - Orange)</option>
                      <option value="KMnO4">KMnO₄ (Potassium Permanganate - Violet)</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-purple-300 font-semibold mb-1">
                      <span>Volume:</span>
                      <span className="text-cyan-300 font-mono font-bold">{beakerA_volume} mL</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={250}
                      step={10}
                      value={beakerA_volume}
                      onChange={(e) => setBeakerA_volume(+e.target.value)}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Beaker B Config */}
              <div className="bg-[#091028] border border-pink-500/40 rounded-2xl p-5">
                <div className="flex items-center space-x-2 mb-3">
                  <Droplets size={16} className="text-pink-400" />
                  <h3 className="text-sm font-black text-white">Beaker B (Reactant Salt / Base)</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-purple-300 font-bold block mb-1.5">Solute:</label>
                    <select
                      value={beakerB_solute}
                      onChange={(e) => {
                        setBeakerB_solute(e.target.value);
                        setBeakerCombined(false);
                      }}
                      className="w-full bg-[#040814] border border-purple-800/60 rounded-xl px-3 py-2 text-xs font-bold text-pink-300 focus:outline-none focus:border-pink-400"
                    >
                      <option value="NaOH">NaOH (Sodium Hydroxide - Colorless)</option>
                      <option value="NaCl">NaCl (Sodium Chloride - Colorless)</option>
                      <option value="KI">KI (Potassium Iodide - Colorless)</option>
                      <option value="HCl">HCl (Hydrochloric Acid - Colorless)</option>
                      <option value="NiSO4">NiSO₄ (Nickel Sulfate - Green)</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-purple-300 font-semibold mb-1">
                      <span>Volume:</span>
                      <span className="text-pink-300 font-mono font-bold">{beakerB_volume} mL</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={250}
                      step={10}
                      value={beakerB_volume}
                      onChange={(e) => setBeakerB_volume(+e.target.value)}
                      className="w-full accent-pink-400 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Reaction Action Control */}
              <div className="bg-[#091028] border border-purple-800/40 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-black text-white mb-2">Workbench Controls</h3>
                  <p className="text-xs text-purple-300/80 mb-4">
                    Pour Beaker A into Beaker B to trigger double-displacement and witness real-time precipitation reactions.
                  </p>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={handlePourCombine}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-pink-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-purple-950/80 transition cursor-pointer active:scale-95 flex items-center justify-center space-x-2"
                  >
                    <FlaskConical size={16} />
                    <span>Pour A into B & React</span>
                  </button>

                  <button
                    onClick={() => setBeakerCombined(false)}
                    className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-purple-300 hover:text-white border border-white/10 transition cursor-pointer"
                  >
                    Separate Glassware
                  </button>
                </div>
              </div>
            </div>

            {/* Visual Glassware Simulation Display */}
            <div className="bg-gradient-to-b from-[#0c142e] to-[#030714] border border-purple-800/50 rounded-3xl p-6 sm:p-10 flex flex-wrap items-end justify-center gap-8 sm:gap-16 min-h-[300px] relative overflow-hidden">
              {/* Glassware A */}
              {!beakerCombined && (
                <div className="flex flex-col items-center animate-in zoom-in-95">
                  <span className="text-xs font-black text-cyan-400 mb-2">Beaker A (250mL)</span>
                  <div className="relative w-28 sm:w-36 h-48 border-4 border-t-0 border-cyan-400/50 rounded-b-3xl bg-slate-950/50 backdrop-blur-md overflow-hidden shadow-2xl">
                    <div
                      className="absolute bottom-0 w-full transition-all duration-700"
                      style={{
                        height: `${(beakerA_volume / 250) * 100}%`,
                        backgroundColor: getBeakerColor(beakerA_solute),
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center font-mono font-bold text-white text-xs drop-shadow">
                      {beakerA_solute}
                    </div>
                  </div>
                </div>
              )}

              {/* Glassware B (or Combined Mixture) */}
              <div className="flex flex-col items-center">
                <span className="text-xs font-black text-pink-400 mb-2">
                  {beakerCombined ? 'Reaction Mixture Chamber (500mL)' : 'Beaker B (250mL)'}
                </span>
                <div
                  className={`relative ${
                    beakerCombined ? 'w-44 sm:w-56 h-60 border-purple-400' : 'w-28 sm:w-36 h-48 border-pink-400/50'
                  } border-4 border-t-0 rounded-b-3xl bg-slate-950/50 backdrop-blur-md overflow-hidden shadow-2xl transition-all duration-500`}
                >
                  <div
                    className="absolute bottom-0 w-full transition-all duration-700"
                    style={{
                      height: beakerCombined
                        ? `${Math.min(95, ((beakerA_volume + beakerB_volume) / 500) * 100)}%`
                        : `${(beakerB_volume / 250) * 100}%`,
                      backgroundColor: getBeakerColor(beakerB_solute, beakerCombined),
                    }}
                  >
                    {beakerCombined && isStirring && (
                      <div className="w-full h-full flex items-center justify-center animate-spin opacity-40">
                        🌀
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center font-mono font-bold text-white text-xs drop-shadow text-center p-2">
                    {beakerCombined ? (
                      <>
                        <span className="text-amber-300 font-black">{beakerA_solute} + {beakerB_solute}</span>
                        <span className="text-[10px] text-purple-200 mt-1 font-sans">
                          {beakerA_solute === 'CuSO4' && beakerB_solute === 'NaOH' && 'Precipitate: Cu(OH)₂ ↓ (Pale Blue Solid)'}
                          {beakerA_solute === 'AgNO3' && beakerB_solute === 'NaCl' && 'Precipitate: AgCl ↓ (Curdy White Solid)'}
                          {beakerA_solute === 'Pb(NO3)2' && beakerB_solute === 'KI' && 'Precipitate: PbI₂ ↓ (Golden Yellow Crystals)'}
                        </span>
                      </>
                    ) : (
                      beakerB_solute
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: 3D MOLECULES */}
        {activeTab === 'molecules' && (
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Molecule Selector Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#091028] border border-purple-800/40 p-4 rounded-2xl">
              <div className="flex items-center space-x-2 overflow-x-auto scrollbar-none py-1">
                {PRESET_MOLECULES.map((mol) => (
                  <button
                    key={mol.id}
                    onClick={() => setSelectedMoleculeId(mol.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer ${
                      selectedMoleculeId === mol.id
                        ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md shadow-purple-900/50'
                        : 'bg-purple-950/50 border border-purple-800/40 text-purple-300 hover:text-white'
                    }`}
                  >
                    {mol.name} ({mol.formula})
                  </button>
                ))}
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsAutoRotateMol(!isAutoRotateMol)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center space-x-1.5 cursor-pointer ${
                    isAutoRotateMol
                      ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  {isAutoRotateMol ? <Pause size={12} /> : <Play size={12} />}
                  <span>{isAutoRotateMol ? 'Pause Spin' : 'Auto Spin'}</span>
                </button>
              </div>
            </div>

            {/* 3D Canvas & Spectral Intelligence Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 3D Interactive Canvas */}
              <div
                className="lg:col-span-2 bg-[#050a19] border-2 border-purple-700/50 rounded-3xl p-4 flex flex-col items-center justify-center relative min-h-[380px] shadow-2xl cursor-grab active:cursor-grabbing select-none"
                onMouseDown={(e) => {
                  isDraggingMol.current = true;
                  lastMousePos.current = { x: e.clientX, y: e.clientY };
                }}
                onMouseMove={(e) => {
                  if (!isDraggingMol.current) return;
                  const dx = e.clientX - lastMousePos.current.x;
                  const dy = e.clientY - lastMousePos.current.y;
                  lastMousePos.current = { x: e.clientX, y: e.clientY };
                  setRotY((prev) => (prev + dx * 0.8) % 360);
                  setRotX((prev) => Math.max(-80, Math.min(80, prev - dy * 0.8)));
                }}
                onMouseUp={() => (isDraggingMol.current = false)}
                onMouseLeave={() => (isDraggingMol.current = false)}
              >
                <div className="absolute top-4 left-4 z-10 flex items-center space-x-2">
                  <span className="px-2.5 py-1 rounded-lg bg-black/60 border border-purple-500/40 text-[11px] font-mono text-cyan-300">
                    RotX: {Math.round(rotX)}° | RotY: {Math.round(rotY)}°
                  </span>
                </div>

                <canvas
                  ref={canvasRef}
                  width={520}
                  height={340}
                  className="w-full max-w-[520px] h-[340px] touch-none"
                />

                <span className="text-[11px] text-purple-400/80 mt-2">
                  💡 Click & drag canvas to rotate molecular geometry in 3D space
                </span>
              </div>

              {/* Molecular Architecture Specs */}
              <div className="bg-[#091028] border border-purple-800/40 rounded-3xl p-5 space-y-4 flex flex-col justify-between">
                <div>
                  <div className="border-b border-purple-800/50 pb-3 mb-4">
                    <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">
                      VSEPR Geometry & Quantum Bonding
                    </span>
                    <h3 className="text-xl font-black text-white flex items-center space-x-2">
                      <span>{activeMol.name}</span>
                      <span className="text-sm font-mono text-amber-300">({activeMol.formula})</span>
                    </h3>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="p-2.5 rounded-xl bg-purple-950/60 border border-purple-800/40 flex justify-between items-center">
                      <span className="text-purple-300 font-bold">VSEPR Geometry:</span>
                      <span className="text-white font-black">{activeMol.geometry}</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-purple-950/60 border border-purple-800/40 flex justify-between items-center">
                      <span className="text-purple-300 font-bold">Bond Angle:</span>
                      <span className="text-amber-300 font-mono font-black">{activeMol.bondAngle}</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-purple-950/60 border border-purple-800/40 flex justify-between items-center">
                      <span className="text-purple-300 font-bold">Hybridization:</span>
                      <span className="text-cyan-300 font-mono font-black">{activeMol.hybridization}</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-purple-950/60 border border-purple-800/40 flex justify-between items-center">
                      <span className="text-purple-300 font-bold">Dipole Moment (μ):</span>
                      <span className="text-pink-300 font-mono font-black">{activeMol.dipoleMoment}</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-purple-950/80 border border-purple-600/40 text-xs text-purple-200 leading-relaxed">
                  <span className="text-amber-400 font-bold block mb-1">Theoretical Insight:</span>
                  {activeMol.description}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: pH TITRATION */}
        {activeTab === 'titration' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Titration Configuration */}
              <div className="bg-[#091028] border border-rose-500/40 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-black text-white flex items-center space-x-2">
                  <Activity size={16} className="text-rose-400" />
                  <span>Volumetric Titration Setup</span>
                </h3>

                <div>
                  <label className="text-xs text-purple-300 font-bold block mb-1">Analyte (Flask):</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        setAcidType('strong');
                        setTitrantVol(0);
                      }}
                      className={`p-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                        acidType === 'strong'
                          ? 'bg-rose-600 text-white shadow-md'
                          : 'bg-purple-950/60 text-purple-300 border border-purple-800/40'
                      }`}
                    >
                      Strong Acid (HCl)
                    </button>
                    <button
                      onClick={() => {
                        setAcidType('weak');
                        setTitrantVol(0);
                      }}
                      className={`p-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                        acidType === 'weak'
                          ? 'bg-rose-600 text-white shadow-md'
                          : 'bg-purple-950/60 text-purple-300 border border-purple-800/40'
                      }`}
                    >
                      Weak Acid (CH₃COOH)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-purple-300 font-bold block mb-1">Titrant (Burette):</label>
                  <div className="p-2.5 rounded-xl bg-purple-950/80 border border-purple-800/40 text-xs font-mono text-cyan-300 font-bold">
                    0.10 M Sodium Hydroxide (NaOH)
                  </div>
                </div>

                <div>
                  <label className="text-xs text-purple-300 font-bold block mb-1">Color Indicator:</label>
                  <select
                    value={indicator}
                    onChange={(e) => setIndicator(e.target.value as any)}
                    className="w-full bg-[#040814] border border-purple-800/60 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                  >
                    <option value="phenolphthalein">Phenolphthalein (pH 8.2 - 10.0 Pink)</option>
                    <option value="methyl_orange">Methyl Orange (pH 3.1 - 4.4 Orange/Yellow)</option>
                    <option value="universal">Universal Full Range Indicator</option>
                  </select>
                </div>

                {/* Titrant Drop Slider */}
                <div className="pt-2 border-t border-purple-800/50">
                  <div className="flex justify-between text-xs text-purple-300 font-semibold mb-1">
                    <span>NaOH Added:</span>
                    <span className="text-rose-400 font-mono font-black">{titrantVol.toFixed(1)} mL / 50 mL</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    step={0.2}
                    value={titrantVol}
                    onChange={(e) => setTitrantVol(+e.target.value)}
                    className="w-full accent-rose-500 cursor-pointer"
                  />

                  <div className="flex items-center space-x-2 mt-3">
                    <button
                      onClick={() => setIsTitratingAuto(!isTitratingAuto)}
                      className={`w-full py-2 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                        isTitratingAuto
                          ? 'bg-rose-950 border border-rose-400 text-rose-300'
                          : 'bg-rose-600 hover:bg-rose-500 text-white'
                      }`}
                    >
                      {isTitratingAuto ? <Pause size={12} /> : <Play size={12} />}
                      <span>{isTitratingAuto ? 'Pause Dropping' : 'Auto Dropwise Titration'}</span>
                    </button>

                    <button
                      onClick={() => setTitrantVol(0)}
                      className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-purple-300 hover:text-white text-xs font-semibold border border-white/10"
                    >
                      <RotateCcw size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Titration Visual Simulation & Live Graph */}
              <div className="lg:col-span-2 bg-[#080f24] border border-purple-800/40 rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-purple-800/50 pb-3 mb-4">
                  <div>
                    <span className="text-[10px] text-rose-400 font-bold uppercase tracking-wider block">
                      Real-Time Potentiometric Curve
                    </span>
                    <h4 className="text-base font-black text-white">
                      pH Titration Profile: {acidType === 'strong' ? 'Strong Acid (HCl)' : 'Weak Acid (CH₃COOH)'} + NaOH
                    </h4>
                  </div>

                  {/* Digital pH Meter Display */}
                  <div className="px-4 py-2 rounded-2xl bg-black/80 border-2 border-rose-500 shadow-lg text-center">
                    <span className="text-[10px] text-gray-400 font-mono block">DIGITAL pH</span>
                    <span className="text-2xl font-black font-mono text-rose-400">
                      {currentPh.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* SVG Live Titration Curve */}
                <div className="relative w-full h-52 bg-slate-950/80 border border-purple-900/60 rounded-2xl p-3 flex items-center justify-center">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 400 160">
                    {/* Grid lines */}
                    <line x1="40" y1="20" x2="380" y2="20" stroke="#334155" strokeDasharray="3,3" />
                    <line x1="40" y1="80" x2="380" y2="80" stroke="#475569" strokeDasharray="2,2" />
                    <line x1="40" y1="140" x2="380" y2="140" stroke="#334155" strokeDasharray="3,3" />
                    <line x1="210" y1="10" x2="210" y2="150" stroke="#ec4899" strokeDasharray="4,4" opacity="0.6" />

                    {/* Labels */}
                    <text x="15" y="24" fill="#94a3b8" fontSize="9" fontFamily="monospace">pH 14</text>
                    <text x="15" y="84" fill="#38bdf8" fontSize="9" fontFamily="monospace">pH 7</text>
                    <text x="15" y="144" fill="#f43f5e" fontSize="9" fontFamily="monospace">pH 0</text>
                    <text x="210" y="158" fill="#ec4899" fontSize="8" textAnchor="middle" fontFamily="sans-serif">Eq. (25 mL)</text>

                    {/* Background Reference Curve */}
                    <path
                      d={
                        acidType === 'strong'
                          ? 'M 40 145 C 160 140, 200 135, 210 80 C 220 25, 260 22, 380 20'
                          : 'M 40 120 C 120 105, 190 95, 210 65 C 225 25, 260 22, 380 20'
                      }
                      fill="none"
                      stroke="#2a4088"
                      strokeWidth="3"
                    />

                    {/* Active Plot Line up to titrantVol */}
                    <circle
                      cx={40 + (titrantVol / 50) * 340}
                      cy={150 - (currentPh / 14) * 130}
                      r="6"
                      fill="#ec4899"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </svg>
                </div>

                {/* Conical Flask Indicator Color Preview */}
                <div className="mt-4 p-3 rounded-xl bg-purple-950/60 border border-purple-800/40 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-10 h-10 rounded-full border-2 border-white/40 shadow-inner transition-colors duration-300"
                      style={{ backgroundColor: getIndicatorColor(currentPh) }}
                    />
                    <div>
                      <span className="text-xs font-bold text-white block">Flask Indicator Appearance</span>
                      <span className="text-[11px] text-purple-300">
                        {indicator === 'phenolphthalein' && (currentPh >= 8.2 ? 'Equivalence Reached: Sharp Pink Coloration' : 'Acidic / Neutral: Completely Colorless')}
                        {indicator === 'methyl_orange' && (currentPh < 3.1 ? 'Red Acid Form' : currentPh <= 4.4 ? 'Orange Transition' : 'Yellow Basic Form')}
                        {indicator === 'universal' && `Universal Spectrum Color for pH ${currentPh.toFixed(1)}`}
                      </span>
                    </div>
                  </div>

                  {Math.abs(titrantVol - 25.0) < 0.8 && (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-950 border border-emerald-400 text-emerald-300 font-bold text-xs animate-pulse">
                      🎯 Equivalence Point Reached!
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: THERMODYNAMICS & ARRHENIUS KINETICS */}
        {activeTab === 'thermo' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Sliders & Parameters */}
              <div className="bg-[#091028] border border-emerald-500/40 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-black text-white flex items-center space-x-2">
                  <Flame size={16} className="text-emerald-400" />
                  <span>Thermodynamics & Reaction Kinetics</span>
                </h3>

                <div>
                  <div className="flex justify-between text-xs text-purple-300 font-semibold mb-1">
                    <span>Enthalpy (ΔH):</span>
                    <span className="text-amber-300 font-mono font-bold">{deltaH} kJ/mol</span>
                  </div>
                  <input
                    type="range"
                    min={-200}
                    max={200}
                    step={5}
                    value={deltaH}
                    onChange={(e) => setDeltaH(+e.target.value)}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                  <span className="text-[10px] text-gray-400">
                    {deltaH < 0 ? 'Exothermic (Releases Heat)' : 'Endothermic (Absorbs Heat)'}
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-purple-300 font-semibold mb-1">
                    <span>Temperature (T):</span>
                    <span className="text-cyan-300 font-mono font-bold">{thermoTemp} K ({thermoTemp - 273}°C)</span>
                  </div>
                  <input
                    type="range"
                    min={200}
                    max={1200}
                    step={25}
                    value={thermoTemp}
                    onChange={(e) => setThermoTemp(+e.target.value)}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-purple-300 font-semibold mb-1">
                    <span>Activation Energy (Ea):</span>
                    <span className="text-rose-400 font-mono font-bold">{activationEnergy} kJ/mol</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={120}
                    step={5}
                    value={activationEnergy}
                    onChange={(e) => setActivationEnergy(+e.target.value)}
                    className="w-full accent-rose-500 cursor-pointer"
                  />
                </div>

                {/* Catalyst Toggle */}
                <div className="pt-3 border-t border-purple-800/50 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-white block">Heterogeneous Catalyst</span>
                    <span className="text-[10px] text-purple-300">Lowers Ea barrier by 25 kJ/mol</span>
                  </div>
                  <button
                    onClick={() => setHasCatalyst(!hasCatalyst)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      hasCatalyst
                        ? 'bg-emerald-500 text-slate-950 font-black shadow-md'
                        : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {hasCatalyst ? 'Catalyzed ✓' : 'Add Catalyst'}
                  </button>
                </div>
              </div>

              {/* Energy Diagram & Gibbs Free Energy Output */}
              <div className="lg:col-span-2 bg-[#080f24] border border-purple-800/40 rounded-2xl p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-purple-950/80 border border-purple-800/40 text-center">
                    <span className="text-[10px] text-purple-300 uppercase font-bold block mb-1">
                      Gibbs Free Energy (ΔG = ΔH - TΔS)
                    </span>
                    <span className={`text-xl font-black font-mono ${isSpontaneous ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {deltaG} kJ/mol
                    </span>
                    <span className="text-[10px] block mt-0.5 font-bold text-gray-300">
                      {isSpontaneous ? '✓ Spontaneous & Feasible' : '✗ Non-Spontaneous (Requires Work)'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-purple-950/80 border border-purple-800/40 text-center">
                    <span className="text-[10px] text-purple-300 uppercase font-bold block mb-1">
                      Effective Activation Energy Barrier
                    </span>
                    <span className="text-xl font-black font-mono text-cyan-300">
                      {effectiveEa} kJ/mol
                    </span>
                    <span className="text-[10px] block mt-0.5 text-gray-300">
                      {hasCatalyst ? '🚀 Activated with Catalyst' : 'Standard Uncatalyzed Barrier'}
                    </span>
                  </div>
                </div>

                {/* Energy Coordinate Profile Diagram */}
                <div className="relative w-full h-48 bg-slate-950/80 border border-purple-900/60 rounded-2xl p-4 flex flex-col justify-between">
                  <div className="flex justify-between text-[11px] text-gray-400 font-mono">
                    <span>Reactants Level</span>
                    <span className="text-rose-400">Transition State (Ea = {effectiveEa} kJ)</span>
                    <span className="text-amber-300">Products (ΔH = {deltaH} kJ)</span>
                  </div>

                  <svg className="w-full h-32 overflow-visible" viewBox="0 0 400 120">
                    {/* Reactant baseline */}
                    <line x1="20" y1="70" x2="80" y2="70" stroke="#38bdf8" strokeWidth="3" />
                    <text x="25" y="62" fill="#38bdf8" fontSize="9" fontWeight="bold">Reactants</text>

                    {/* Curve */}
                    <path
                      d={`M 80 70 C 140 ${Math.max(10, 70 - effectiveEa * 0.7)}, 180 ${Math.max(10, 70 - effectiveEa * 0.7)}, 240 ${Math.max(20, Math.min(105, 70 - deltaH * 0.25))} L 360 ${Math.max(20, Math.min(105, 70 - deltaH * 0.25))}`}
                      fill="none"
                      stroke={hasCatalyst ? '#10b981' : '#f43f5e'}
                      strokeWidth="3"
                    />

                    {/* Product baseline */}
                    <text
                      x="280"
                      y={Math.max(20, Math.min(105, 70 - deltaH * 0.25)) - 8}
                      fill="#f59e0b"
                      fontSize="9"
                      fontWeight="bold"
                    >
                      Products
                    </text>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
