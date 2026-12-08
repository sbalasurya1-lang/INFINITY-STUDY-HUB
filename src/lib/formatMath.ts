/**
 * Enhanced LaTeX and Mathematical Expression Formatter
 * Converts raw LaTeX/computer syntax into crystal-clear, beautifully formatted mathematical and scientific typography.
 * Strips raw '$', '$$', '\frac', etc., converting to clean unicode notation for CBSE students.
 */

const SUPERSCRIPT_MAP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  'n': 'ⁿ', 'i': 'ⁱ', 'x': 'ˣ', 'y': 'ʸ'
};

const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
  'a': 'ₐ', 'e': 'ₑ', 'o': 'ₒ', 'x': 'ₓ', 'h': 'ₕ', 'k': 'ₖ', 'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'p': 'ₚ', 's': 'ₛ', 't': 'ₜ'
};

function toSuperscript(str: string): string {
  return str.split('').map(char => SUPERSCRIPT_MAP[char] || char).join('');
}

function toSubscript(str: string): string {
  return str.split('').map(char => SUBSCRIPT_MAP[char] || char).join('');
}

export function formatMathToHumanReadable(text: string): string {
  if (!text) return '';

  let formatted = text;

  // Replace block math $$...$$
  formatted = formatted.replace(/\$\$([\s\S]*?)\$\$/g, (_match, math) => {
    return `\n${cleanMathExpression(math.trim())}\n`;
  });

  // Replace inline math $...$
  formatted = formatted.replace(/\$([^$\n]+?)\$/g, (_match, math) => {
    return cleanMathExpression(math);
  });

  // Clean remaining unparsed LaTeX commands in general text
  formatted = cleanMathExpression(formatted);

  return formatted;
}

export function cleanMathExpression(expr: string): string {
  if (!expr) return '';

  let cleaned = expr;

  // Fractions: \frac{a}{b} -> (a / b) or a / b
  cleaned = cleaned.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)');
  cleaned = cleaned.replace(/\\cfrac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)');

  // Square roots & n-th roots: \sqrt[n]{x} -> ⁿ√(x), \sqrt{x} -> √(x)
  cleaned = cleaned.replace(/\\sqrt\[([^\]]+)\]\{([^}]+)\}/g, (_m, n, x) => `${toSuperscript(n)}√(${x})`);
  cleaned = cleaned.replace(/\\sqrt\{([^}]+)\}/g, '√($1)');
  cleaned = cleaned.replace(/\\sqrt/g, '√');

  // Exponents with braces: x^{2} -> x²
  cleaned = cleaned.replace(/\^{([^}]+)\}/g, (_m, exp) => toSuperscript(exp));
  // Single char exponents: x^2 -> x²
  cleaned = cleaned.replace(/\^([0-9a-zA-Z+-])/g, (_m, exp) => toSuperscript(exp));

  // Subscripts with braces: x_{1} -> x₁
  cleaned = cleaned.replace(/_{([^}]+)\}/g, (_m, sub) => toSubscript(sub));
  // Single char subscripts: x_1 -> x₁
  cleaned = cleaned.replace(/_([0-9a-zA-Z+-])/g, (_m, sub) => toSubscript(sub));

  // Common LaTeX symbols to clean unicode
  cleaned = cleaned
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\mp/g, '∓')
    .replace(/\\cdot/g, '·')
    .replace(/\\ast/g, '*')
    .replace(/\\star/g, '★')
    .replace(/\\circ/g, '°')
    .replace(/\\degree/g, '°')
    .replace(/\\neq/g, '≠')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\approx/g, '≈')
    .replace(/\\equiv/g, '≡')
    .replace(/\\sim/g, '∼')
    .replace(/\\propto/g, '∝')
    .replace(/\\infty/g, '∞')
    .replace(/\\forall/g, '∀')
    .replace(/\\exists/g, '∃')
    .replace(/\\in/g, '∈')
    .replace(/\\notin/g, '∉')
    .replace(/\\subset/g, '⊂')
    .replace(/\\subseteq/g, '⊆')
    .replace(/\\cup/g, '∪')
    .replace(/\\cap/g, '∩')
    .replace(/\\rightarrow/g, '→')
    .replace(/\\leftarrow/g, '←')
    .replace(/\\Rightarrow/g, '⇒')
    .replace(/\\Leftarrow/g, '⇐')
    .replace(/\\leftrightarrow/g, '↔')
    .replace(/\\Leftrightarrow/g, '⇔')
    .replace(/\\to/g, '→')
    .replace(/\\sum/g, '∑')
    .replace(/\\prod/g, '∏')
    .replace(/\\int/g, '∫')
    .replace(/\\partial/g, '∂')
    .replace(/\\nabla/g, '∇')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\delta/g, 'δ')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\omega/g, 'ω')
    .replace(/\\Theta/g, 'Θ')
    .replace(/\\theta/g, 'θ')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\\lambda/g, 'λ')
    .replace(/\\mu/g, 'μ')
    .replace(/\\pi/g, 'π')
    .replace(/\\phi/g, 'φ')
    .replace(/\\psi/g, 'ψ')
    .replace(/\\sigma/g, 'σ')
    .replace(/\\tau/g, 'τ')
    .replace(/\\rho/g, 'ρ');

  // Clean formatting wrappers: \text{...}, \mathbf{...}, \mathrm{...}, \bm{...}
  cleaned = cleaned
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\mathrm\{([^}]+)\}/g, '$1')
    .replace(/\\mathbf\{([^}]+)\}/g, '$1')
    .replace(/\\bm\{([^}]+)\}/g, '$1')
    .replace(/\\mathit\{([^}]+)\}/g, '$1')
    .replace(/\\underline\{([^}]+)\}/g, '$1')
    .replace(/\\overline\{([^}]+)\}/g, '$1')
    .replace(/\\left/g, '')
    .replace(/\\right/g, '')
    .replace(/\\,/g, ' ')
    .replace(/\\;/g, ' ')
    .replace(/\\!/g, '')
    .replace(/\\quad/g, '   ')
    .replace(/\\qquad/g, '      ');

  // Strip dangling backslashes and standalone dollar signs
  cleaned = cleaned.replace(/\$/g, '');

  return cleaned;
}
