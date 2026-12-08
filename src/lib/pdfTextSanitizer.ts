/**
 * High-Precision Text Sanitizer & Humanizer for PDF Documents
 * Converts raw Markdown, LaTeX math, HTML tags, unicode superscripts/subscripts,
 * and chemical formulas into clean, 100% human-readable student-friendly text.
 * Prevents jsPDF from dumping raw computer code, Markdown artifacts, or broken bytecode.
 */

export function cleanPdfText(text: string | number | undefined | null): string {
  if (text === undefined || text === null) return '';
  let raw = String(text);

  // 1. Strip code blocks and JSON artifacts
  raw = raw.replace(/```[a-zA-Z]*\n?([\s\S]*?)```/g, '$1');
  raw = raw.replace(/`([^`]+)`/g, '$1');

  // 2. Strip HTML tags
  raw = raw.replace(/<\/?[a-zA-Z][^>]*>/g, '');

  // 3. Strip Markdown headings, bold, italics, strikethrough
  raw = raw.replace(/^#{1,6}\s+/gm, '');
  raw = raw.replace(/\*\*([^*]+)\*\*/g, '$1');
  raw = raw.replace(/\*([^*]+)\*/g, '$1');
  raw = raw.replace(/__([^_]+)__/g, '$1');
  raw = raw.replace(/_([^_]+)_/g, '$1');
  raw = raw.replace(/~~([^~]+)~~/g, '$1');

  // 4. Clean LaTeX math formatting and delimiters
  raw = raw.replace(/\\\[([\s\S]*?)\\\]/g, '$1');
  raw = raw.replace(/\\\(([\s\S]*?)\\\)/g, '$1');
  raw = raw.replace(/\$\$([\s\S]*?)\$\$/g, '$1');
  raw = raw.replace(/\$([^$\n]+)\$/g, '$1');
  raw = raw.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)');
  raw = raw.replace(/\\sqrt\[([^}]+)\]\{([^}]+)\}/g, '√($2)');
  raw = raw.replace(/\\sqrt\{([^}]+)\}/g, '√($1)');
  raw = raw.replace(/\\times/g, ' × ');
  raw = raw.replace(/\\div/g, ' ÷ ');
  raw = raw.replace(/\\pm/g, ' ± ');
  raw = raw.replace(/\\mp/g, ' ∓ ');
  raw = raw.replace(/\\cdot/g, ' · ');
  raw = raw.replace(/\\leq?/g, ' ≤ ');
  raw = raw.replace(/\\geq?/g, ' ≥ ');
  raw = raw.replace(/\\neq?/g, ' ≠ ');
  raw = raw.replace(/\\approx/g, ' ≈ ');
  raw = raw.replace(/\\infty/g, '∞');
  raw = raw.replace(/\\rightarrow/g, ' → ');
  raw = raw.replace(/\\longrightarrow/g, ' → ');
  raw = raw.replace(/\\leftarrow/g, ' ← ');
  raw = raw.replace(/\\leftrightarrow/g, ' ↔ ');
  raw = raw.replace(/\\to\b/g, ' → ');
  raw = raw.replace(/\\degree|\\circ/g, '°');
  raw = raw.replace(/\\text\{([^}]+)\}/g, '$1');
  raw = raw.replace(/\\mathbf\{([^}]+)\}/g, '$1');
  raw = raw.replace(/\\mathit\{([^}]+)\}/g, '$1');
  raw = raw.replace(/\\left|\\right/g, '');

  // 5. Convert computer exponents to proper superscripts (x^2 -> x², etc.)
  raw = raw
    .replace(/\^0/g, '⁰')
    .replace(/\^1/g, '¹')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/\^4/g, '⁴')
    .replace(/\^5/g, '⁵')
    .replace(/\^6/g, '⁶')
    .replace(/\^7/g, '⁷')
    .replace(/\^8/g, '⁸')
    .replace(/\^9/g, '⁹')
    .replace(/\^n/g, 'ⁿ')
    .replace(/\^m/g, 'ᵐ')
    .replace(/\^x/g, 'ˣ')
    .replace(/\^y/g, 'ʸ')
    .replace(/\^z/g, 'ᶻ')
    .replace(/\^\+/g, '⁺')
    .replace(/\^-/g, '⁻');

  // 6. Chemical formula subscripts
  raw = raw
    .replace(/\bH2O\b/g, 'H₂O')
    .replace(/\bCO2\b/g, 'CO₂')
    .replace(/\bO2\b/g, 'O₂')
    .replace(/\bN2\b/g, 'N₂')
    .replace(/\bCl2\b/g, 'Cl₂')
    .replace(/\bH2\b/g, 'H₂')
    .replace(/\bSO2\b/g, 'SO₂')
    .replace(/\bCH4\b/g, 'CH₄')
    .replace(/\bNH3\b/g, 'NH₃')
    .replace(/\bCaCO3\b/g, 'CaCO₃')
    .replace(/\bCaO\b/g, 'CaO')
    .replace(/\bCa\(OH\)2\b/g, 'Ca(OH)₂')
    .replace(/\bH2SO4\b/g, 'H₂SO₄')
    .replace(/\bHCl\b/g, 'HCl')
    .replace(/\bHNO3\b/g, 'HNO₃')
    .replace(/\bNaCl\b/g, 'NaCl')
    .replace(/\bNaOH\b/g, 'NaOH')
    .replace(/\bC6H12O6\b/g, 'C₆H₁₂O₆');

  // 7. Clean up quotes, dashes, bullets
  raw = raw
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/^[-*+]\s+/gm, '• ');

  // 8. Clean up whitespace
  return raw.replace(/[ \t]{2,}/g, ' ').trim();
}

