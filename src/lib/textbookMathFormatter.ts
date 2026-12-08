/**
 * Utility to format mathematical exponents, chemical formulas, and scientific notations
 * into clean, authentic textbook typography with proper superscripts, subscripts, and symbols.
 */

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '=': '⁼',
  '(': '⁽',
  ')': '⁾',
  'n': 'ⁿ',
  'm': 'ᵐ',
  'x': 'ˣ',
  'y': 'ʸ',
  'z': 'ᶻ',
  'i': 'ⁱ',
  'j': 'ʲ',
  'k': 'ᵏ',
  't': 'ᵗ',
  'a': 'ᵃ',
  'b': 'ᵇ',
  'c': 'ᶜ',
  'd': 'ᵈ',
  'e': 'ᵉ',
  'f': 'ᶠ',
  'g': 'ᵍ',
  'h': 'ʰ',
  'p': 'ᵖ',
  'r': 'ʳ',
  's': 'ˢ',
  'u': 'ᵘ',
  'v': 'ᵛ',
  'w': 'ʷ',
};

const SUBSCRIPTS: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
  '+': '₊',
  '-': '₋',
  '=': '₌',
  '(': '₍',
  ')': '₎',
  'a': 'ₐ',
  'e': 'ₑ',
  'h': 'ₕ',
  'i': 'ᵢ',
  'j': 'ⱼ',
  'k': 'ₖ',
  'l': 'ₗ',
  'm': 'ₘ',
  'n': 'ₙ',
  'o': 'ₒ',
  'p': 'ₚ',
  'r': 'ᵣ',
  's': 'ₛ',
  't': 'ₜ',
  'u': 'ᵤ',
  'v': 'ᵥ',
  'x': 'ₓ',
};

export function toSuperscript(str: string): string {
  return str
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] || ch)
    .join('');
}

export function toSubscript(str: string): string {
  return str
    .split('')
    .map((ch) => SUBSCRIPTS[ch] || ch)
    .join('');
}

/**
 * Transforms rough computer notation (e.g. x^2, 10^5, a_n, H2O, * for multiply, sqrt(x))
 * into standard textbook typography.
 */
export function formatTextbookMath(text: string): string {
  if (!text) return '';

  let res = text;

  // 1. Convert caret exponents like x^2, 10^5, a^(n-1), 10^-3, 2^n, (a+b)^2, v^2 - u^2
  // Parenthesized powers: ^(2), ^(n-1), ^(-3), ^(1/2)
  res = res.replace(/\^\(([^)]+)\)/g, (_, match) => toSuperscript(match));
  // Standard powers: ^2, ^3, ^10, ^n, ^-1, ^+2, ^x, ^y
  res = res.replace(/\^([0-9a-zA-Z\+\-]+)/g, (_, match) => toSuperscript(match));
  // Catch any lingering standalone carets followed by single character
  res = res.replace(/\^(\d+)/g, (_, match) => toSuperscript(match));
  res = res.replace(/\^([a-zA-Z])/g, (_, match) => toSuperscript(match));

  // 2. Convert common subscript notation like a_n, S_n, x_1, y_2, m_1, m_2, R_eq, R_1, f_i, x_i
  res = res.replace(/_\(([^)]+)\)/g, (_, match) => toSubscript(match));
  res = res.replace(/_([0-9a-zA-Z\+\-]+)/g, (_, match) => toSubscript(match));

  // 3. Convert chemical formulas and common scientific compounds
  const chemicalPatterns: [RegExp, string][] = [
    [/\bH2O\b/g, 'H₂O'],
    [/\bCO2\b/g, 'CO₂'],
    [/\bO2\b/g, 'O₂'],
    [/\bO3\b/g, 'O₃'],
    [/\bN2\b/g, 'N₂'],
    [/\bCl2\b/g, 'Cl₂'],
    [/\bH2\b/g, 'H₂'],
    [/\bSO2\b/g, 'SO₂'],
    [/\bSO3\b/g, 'SO₃'],
    [/\bNO2\b/g, 'NO₂'],
    [/\bN2O\b/g, 'N₂O'],
    [/\bCH4\b/g, 'CH₄'],
    [/\bNH3\b/g, 'NH₃'],
    [/\bNH4\+\b/g, 'NH₄⁺'],
    [/\bNH4Cl\b/g, 'NH₄Cl'],
    [/\bC6H12O6\b/g, 'C₆H₁₂O₆'],
    [/\bC12H22O11\b/g, 'C₁₂H₂₂O₁₁'],
    [/\bCaCO3\b/g, 'CaCO₃'],
    [/\bCaO\b/g, 'CaO'],
    [/\bCa\(OH\)2\b/g, 'Ca(OH)₂'],
    [/\bCuSO4\b/g, 'CuSO₄'],
    [/\bCuSO4·5H2O\b/g, 'CuSO₄·5H₂O'],
    [/\bFeSO4\b/g, 'FeSO₄'],
    [/\bFeSO4·7H2O\b/g, 'FeSO₄·7H₂O'],
    [/\bFe2O3\b/g, 'Fe₂O₃'],
    [/\bFe3O4\b/g, 'Fe₃O₄'],
    [/\bAl2O3\b/g, 'Al₂O₃'],
    [/\bAl2\(SO4\)3\b/g, 'Al₂(SO₄)₃'],
    [/\bZnSO4\b/g, 'ZnSO₄'],
    [/\bZnO\b/g, 'ZnO'],
    [/\bNa2CO3\b/g, 'Na₂CO₃'],
    [/\bNa2CO3·10H2O\b/g, 'Na₂CO₃·10H₂O'],
    [/\bNaHCO3\b/g, 'NaHCO₃'],
    [/\bNaCl\b/g, 'NaCl'],
    [/\bNaOH\b/g, 'NaOH'],
    [/\bKOH\b/g, 'KOH'],
    [/\bHCl\b/g, 'HCl'],
    [/\bHNO3\b/g, 'HNO₃'],
    [/\bH2SO4\b/g, 'H₂SO₄'],
    [/\bH2CO3\b/g, 'H₂CO₃'],
    [/\bH3PO4\b/g, 'H₃PO₄'],
    [/\bCaSO4\b/g, 'CaSO₄'],
    [/\bCaSO4·2H2O\b/g, 'CaSO₄·2H₂O'],
    [/\bCaSO4·1\/2H2O\b/g, 'CaSO₄·½H₂O'],
    [/\bMgO\b/g, 'MgO'],
    [/\bMg\(OH\)2\b/g, 'Mg(OH)₂'],
    [/\bMgCl2\b/g, 'MgCl₂'],
    [/\bPb\(NO3\)2\b/g, 'Pb(NO₃)₂'],
    [/\bPbO\b/g, 'PbO'],
    [/\bPbI2\b/g, 'PbI₂'],
    [/\bBaCl2\b/g, 'BaCl₂'],
    [/\bBaSO4\b/g, 'BaSO₄'],
    [/\bAgCl\b/g, 'AgCl'],
    [/\bAgBr\b/g, 'AgBr'],
    [/\bAgNO3\b/g, 'AgNO₃'],
    [/\bKMnO4\b/g, 'KMnO₄'],
    [/\bK2Cr2O7\b/g, 'K₂Cr₂O₇'],
    [/\bCnH2n\+2\b/g, 'CₙH₂ₙ₊₂'],
    [/\bCnH2n-2\b/g, 'CₙH₂ₙ₋₂'],
    [/\bCnH2n\b/g, 'CₙH₂ₙ'],
    [/\bCH3COOH\b/g, 'CH₃COOH'],
    [/\bC2H5OH\b/g, 'C₂H₅OH'],
    [/\bCH3COOC2H5\b/g, 'CH₃COOC₂H₅'],
    [/\bCH3CHO\b/g, 'CH₃CHO'],
    [/\bCH3COCH3\b/g, 'CH₃COCH₃'],
  ];

  for (const [pattern, replacement] of chemicalPatterns) {
    res = res.replace(pattern, replacement);
  }

  // 4. Mathematical Operators & Symbols
  // Convert standalone * used as multiplication in arithmetic contexts (preserving markdown **)
  res = res.replace(/(\d+)\s*\*\s*(\d+)/g, '$1 × $2');
  res = res.replace(/(\w|\))\s*\*\s*(\w|\()/g, '$1 × $2');
  res = res.replace(/(?<=\s)\*(?=\s)/g, '×');

  // Convert sqrt(x) or sqrt
  res = res.replace(/\bsqrt\(([^)]+)\)/gi, '√($1)');
  res = res.replace(/\bsqrt\b/gi, '√');

  // Plus minus
  res = res.replace(/\+\/-/g, '±');
  res = res.replace(/\+\-/g, '±');

  // Greek letters & symbols
  res = res.replace(/\bpi\b/gi, 'π');
  res = res.replace(/\btheta\b/gi, 'θ');
  res = res.replace(/\balpha\b/gi, 'α');
  res = res.replace(/\bbeta\b/gi, 'β');
  res = res.replace(/\bgamma\b/gi, 'γ');
  res = res.replace(/\blambda\b/gi, 'λ');
  res = res.replace(/\bDelta\b/g, 'Δ');
  res = res.replace(/\bdelta\b/g, 'δ');
  res = res.replace(/\bsigma\b/gi, 'σ');
  res = res.replace(/\bSigma\b/g, 'Σ');
  res = res.replace(/\bomega\b/gi, 'ω');
  res = res.replace(/\bmu\b/gi, 'μ');
  res = res.replace(/\bphi\b/gi, 'φ');
  res = res.replace(/\brho\b/gi, 'ρ');
  res = res.replace(/\bepsilon\b/gi, 'ε');

  // Relations & arrows
  res = res.replace(/<=\s*/g, '≤ ');
  res = res.replace(/>=\s*/g, '≥ ');
  res = res.replace(/!=\s*/g, '≠ ');
  res = res.replace(/~=\s*/g, '≈ ');
  res = res.replace(/-->|->/g, '→');
  res = res.replace(/<->|<=>/g, '⇌');

  // Degrees
  res = res.replace(/(\d+)\s*(degrees|deg)\b/gi, '$1°');

  return res;
}

