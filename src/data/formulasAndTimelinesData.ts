export interface FormulaItem {
  id: string;
  title: string;
  equation: string;
  latex?: string;
  variablesNote?: string;
  mnemonic?: string;
  isBonusShortcut?: boolean;
}

export interface ChapterFormulas {
  chapterName: string;
  textbookFormulas: FormulaItem[];
  bonusShortcuts: FormulaItem[];
}

export interface HistoryEventItem {
  id: string;
  year: string;
  eventTitle: string;
  details: string;
  mnemonic: string; // Catchy phrase / rhyme to memorize the date easily
  category?: string;
}

export interface HistoryEra {
  eraTitle: string;
  events: HistoryEventItem[];
}

// =========================================================
// 1. COMPREHENSIVE MATH FORMULAS DATABASE (CLASS 1 - 12)
// =========================================================

export const MATH_FORMULAS_BY_CLASS: Record<string, ChapterFormulas[]> = {
  'Class 12': [
    {
      chapterName: 'Chapter 1 & 2: Relations, Functions & Inverse Trigonometry',
      textbookFormulas: [
        {
          id: 'm12-1-1',
          title: 'Inverse Sine Domain & Principal Value Branch',
          equation: 'y = sin⁻¹(x)  ⇒  Domain: [-1, 1], Range: [-π/2, π/2]',
          latex: 'y = \\sin^{-1}(x) \\iff x = \\sin(y), \\quad x \\in [-1, 1], \\; y \\in \\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]',
          variablesNote: 'Principal value branch for arcsin.',
          mnemonic: 'Sine inverse stays inside the right hemisphere [-π/2, π/2]!'
        },
        {
          id: 'm12-1-2',
          title: 'Inverse Cosine & Tangent Principal Branches',
          equation: 'cos⁻¹(x) Range: [0, π] ;  tan⁻¹(x) Range: (-π/2, π/2)',
          latex: '\\cos^{-1}(x) \\in [0, \\pi], \\quad \\tan^{-1}(x) \\in \\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)',
          variablesNote: 'cos⁻¹(-x) = π - cos⁻¹(x); tan⁻¹(-x) = -tan⁻¹(x)',
          mnemonic: 'Cosine inverse rises from 0 to π above the horizon!'
        },
        {
          id: 'm12-1-3',
          title: 'Inverse Trig Sum Identity',
          equation: 'tan⁻¹(x) + tan⁻¹(y) = tan⁻¹((x + y)/(1 - xy))  [xy < 1]',
          latex: '\\tan^{-1}(x) + \\tan^{-1}(y) = \\tan^{-1}\\left(\\frac{x + y}{1 - xy}\\right) \\quad (xy < 1)',
          variablesNote: 'Standard identity for combining inverse tangent terms.',
          mnemonic: 'Tan sum: Top adds, bottom subtracts the product!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm12-1-s1',
          title: 'Trig Identity Complementary Sums',
          equation: 'sin⁻¹(x) + cos⁻¹(x) = π/2 ; tan⁻¹(x) + cot⁻¹(x) = π/2 ; sec⁻¹(x) + cosec⁻¹(x) = π/2',
          latex: '\\sin^{-1}(x) + \\cos^{-1}(x) = \\frac{\\pi}{2}, \\quad \\tan^{-1}(x) + \\cot^{-1}(x) = \\frac{\\pi}{2}',
          variablesNote: 'True for all x in their respective domains.',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 3 & 4: Matrices and Determinants',
      textbookFormulas: [
        {
          id: 'm12-2-1',
          title: 'Matrix Inverse by Adjugate Formula',
          equation: 'A⁻¹ = (1 / |A|) × adj(A)  [where |A| ≠ 0]',
          latex: 'A^{-1} = \\frac{1}{|A|} \\operatorname{adj}(A) \\quad (|A| \\neq 0)',
          variablesNote: '|A| is determinant; adj(A) is transpose of cofactor matrix.',
          mnemonic: 'Inverse is Adjoint divided by the Determinant!'
        },
        {
          id: 'm12-2-2',
          title: "Determinant & Area of Triangle",
          equation: 'Area = (1/2) |x₁(y₂ - y₃) + x₂(y₃ - y₁) + x₃(y₁ - y₂)|',
          latex: '\\text{Area} = \\frac{1}{2} \\begin{vmatrix} x_1 & y_1 & 1 \\\\ x_2 & y_2 & 1 \\\\ x_3 & y_3 & 1 \\end{vmatrix}',
          variablesNote: 'Points (x₁, y₁), (x₂, y₂), (x₃, y₃) are collinear if Determinant = 0.',
          mnemonic: 'Three rows with 1s in the third column gives double the triangle area!'
        },
        {
          id: 'm12-2-3',
          title: 'Determinant Property of Scalar Multiple',
          equation: '|k · A| = kⁿ · |A|  (where n is the order of square matrix A)',
          latex: '|k A| = k^n |A| \\quad (A \\in M_{n \\times n})',
          variablesNote: 'k pulls out to power n from an n×n determinant.',
          mnemonic: 'Scalar k scales every row, so it raises to power n!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm12-2-s1',
          title: 'Determinant of Adjoint Shortcut',
          equation: '|adj(A)| = |A|ⁿ⁻¹  and  |adj(adj(A))| = |A|⁽ⁿ⁻¹⁾²',
          latex: '|\\operatorname{adj}(A)| = |A|^{n-1}, \\quad |\\operatorname{adj}(\\operatorname{adj}(A))| = |A|^{(n-1)^2}',
          variablesNote: 'Extremely high-frequency CBSE Board MCQ question!',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 5 & 6: Continuity, Differentiability & Derivatives',
      textbookFormulas: [
        {
          id: 'm12-3-1',
          title: 'Chain Rule & Product/Quotient Rules',
          equation: 'd/dx [u/v] = (v u\' - u v\') / v²  ;  d/dx [f(g(x))] = f\'(g(x)) · g\'(x)',
          latex: '\\frac{d}{dx}\\left(\\frac{u}{v}\\right) = \\frac{v \\frac{du}{dx} - u \\frac{dv}{dx}}{v^2}, \\quad \\frac{d}{dx}[f(g(x))] = f\'(g(x)) g\'(x)',
          variablesNote: 'Standard differentiation identities for composite & rational functions.',
          mnemonic: 'Low D-High minus High D-Low, over the square of what is below!'
        },
        {
          id: 'm12-3-2',
          title: 'Standard Logarithmic & Exponential Derivatives',
          equation: 'd/dx [aˣ] = aˣ ln(a)  ;  d/dx [logₐ(x)] = 1 / (x ln(a))',
          latex: '\\frac{d}{dx}(a^x) = a^x \\ln(a), \\quad \\frac{d}{dx}(\\ln x) = \\frac{1}{x}, \\quad \\frac{d}{dx}(e^x) = e^x',
          variablesNote: 'Base e exponential function derivative is unchanged.',
          mnemonic: 'e to the x is its own shadow!'
        },
        {
          id: 'm12-3-3',
          title: 'First & Second Derivative Test for Extrema',
          equation: "f'(c) = 0 & f''(c) < 0 ⇒ Local Maximum ; f''(c) > 0 ⇒ Local Minimum",
          latex: "f'(c) = 0 \\land f''(c) < 0 \\implies \\text{Max}, \\quad f''(c) > 0 \\implies \\text{Min}",
          variablesNote: 'Critical points found where first derivative vanishes.',
          mnemonic: 'Negative curvature points down like a mountain peak (Max)!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm12-3-s1',
          title: 'Logarithmic Differentiation for y = f(x)^g(x)',
          equation: "dy/dx = f(x)^g(x) [ g'(x) ln(f(x)) + (g(x) f'(x)) / f(x) ]",
          latex: "\\frac{d}{dx}[u^v] = u^v \\left( v' \\ln u + \\frac{v u'}{u} \\right)",
          variablesNote: 'Instant 1-step derivative for variable-raised-to-variable functions.',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 7 & 8: Indefinite & Definite Integrals and Applications',
      textbookFormulas: [
        {
          id: 'm12-4-1',
          title: 'Integration by Parts (ILATE Rule)',
          equation: '∫ u v dx = u ∫ v dx - ∫ [ u\' (∫ v dx) ] dx',
          latex: '\\int u v \\, dx = u \\int v \\, dx - \\int \\left( \\frac{du}{dx} \\int v \\, dx \\right) dx',
          variablesNote: 'Priority Order for u: Inverse, Logarithmic, Algebraic, Trigonometric, Exponential.',
          mnemonic: 'ILATE chooses First Function u!'
        },
        {
          id: 'm12-4-2',
          title: 'King\'s Property of Definite Integrals',
          equation: '∫ₐᵇ f(x) dx = ∫ₐᵇ f(a + b - x) dx  ;  ∫₀ᵃ f(x) dx = ∫₀ᵃ f(a - x) dx',
          latex: '\\int_{a}^{b} f(x) \\, dx = \\int_{a}^{b} f(a + b - x) \\, dx, \\quad \\int_{0}^{a} f(x) \\, dx = \\int_{0}^{a} f(a - x) \\, dx',
          variablesNote: 'Solves 90% of Board definite integral problems when added to original I.',
          mnemonic: 'King property: Flip x to (Sum of Limits - x) and add 2I!'
        },
        {
          id: 'm12-4-3',
          title: 'Special Standard Integrals',
          equation: '∫ 1/(x² + a²) dx = (1/a) tan⁻¹(x/a) + C  ;  ∫ 1/√(a² - x²) dx = sin⁻¹(x/a) + C',
          latex: '\\int \\frac{dx}{x^2 + a^2} = \\frac{1}{a} \\tan^{-1}\\left(\\frac{x}{a}\\right) + C, \\quad \\int \\frac{dx}{\\sqrt{a^2 - x^2}} = \\sin^{-1}\\left(\\frac{x}{a}\\right) + C',
          variablesNote: 'Direct substitution formulas for rational and irrational quadratic forms.',
          mnemonic: 'Square root with minus is arcsin; plus without root is arctan with 1/a!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm12-4-s1',
          title: 'Euler Exponential Integral Shortcut',
          equation: '∫ eˣ [ f(x) + f\'(x) ] dx = eˣ · f(x) + C',
          latex: '\\int e^x \\left[ f(x) + f\'(x) \\right] dx = e^x f(x) + C',
          variablesNote: 'Instant 1-second answer whenever function and its derivative appear together with e^x.',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 9, 10 & 11: Differential Equations, Vectors & 3D Geometry',
      textbookFormulas: [
        {
          id: 'm12-5-1',
          title: 'Linear Differential Equation & Integrating Factor',
          equation: 'dy/dx + P(x) y = Q(x)  ⇒  I.F. = e^(∫ P dx)  ⇒  y · (I.F.) = ∫ Q · (I.F.) dx + C',
          latex: '\\frac{dy}{dx} + P y = Q \\implies \\text{I.F.} = e^{\\int P \\, dx} \\implies y \\cdot \\text{I.F.} = \\int Q \\cdot \\text{I.F.} \\, dx + C',
          variablesNote: 'First order linear ordinary differential equation solution format.',
          mnemonic: 'Multiply by IF to turn left side into product derivative!'
        },
        {
          id: 'm12-5-2',
          title: 'Vector Dot Product & Cross Product',
          equation: 'a · b = |a||b| cos θ  ;  |a × b| = |a||b| sin θ  (Area of Parallelogram)',
          latex: '\\vec{a} \\cdot \\vec{b} = |\\vec{a}||\\vec{b}| \\cos \\theta, \\quad |\\vec{a} \\times \\vec{b}| = |\\vec{a}||\\vec{b}| \\sin \\theta',
          variablesNote: 'Dot product is 0 for perpendicular vectors; Cross product is 0 for parallel vectors.',
          mnemonic: 'Dot gives a scalar, Cross gives a perpendicular vector!'
        },
        {
          id: 'm12-5-3',
          title: 'Shortest Distance Between Two Skew Lines',
          equation: 'd = | (b₁ × b₂) · (a₂ - a₁) | / |b₁ × b₂|',
          latex: 'd = \\left| \\frac{(\\vec{b}_1 \\times \\vec{b}_2) \\cdot (\\vec{a}_2 - \\vec{a}_1)}{|\\vec{b}_1 \\times \\vec{b}_2|} \\right|',
          variablesNote: 'Lines r = a₁ + λ b₁ and r = a₂ + μ b₂. Guaranteed 5-mark Board question.',
          mnemonic: 'Cross the direction vectors, dot with position difference, divide by magnitude!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm12-5-s1',
          title: 'Bayes Theorem for Conditional Probability',
          equation: 'P(Eᵢ|A) = [ P(Eᵢ) P(A|Eᵢ) ] / [ ∑ P(Eⱼ) P(A|Eⱼ) ]',
          latex: 'P(E_i|A) = \\frac{P(E_i) P(A|E_i)}{\\sum_{j=1}^n P(E_j) P(A|E_j)}',
          variablesNote: 'Finds posterior probability given observed evidence event A.',
          isBonusShortcut: true
        }
      ]
    }
  ],
  'Class 11': [
    {
      chapterName: 'Chapter 1, 2 & 3: Sets, Relations & Trigonometric Functions',
      textbookFormulas: [
        {
          id: 'm11-1-1',
          title: 'Compound Angle Formulas for Sine and Cosine',
          equation: 'sin(A ± B) = sin A cos B ± cos A sin B  ;  cos(A ± B) = cos A cos B ∓ sin A sin B',
          latex: '\\sin(A \\pm B) = \\sin A \\cos B \\pm \\cos A \\sin B, \\quad \\cos(A \\pm B) = \\cos A \\cos B \\mp \\sin A \\sin B',
          variablesNote: 'Fundamental trigonometric identities for sum and difference of angles.',
          mnemonic: 'Sine is friendly (mixes sin and cos); Cosine is selfish (cos together, opposite sign)!'
        },
        {
          id: 'm11-1-2',
          title: 'Double Angle & Half Angle Formulas',
          equation: 'sin 2A = 2 sin A cos A  ;  cos 2A = cos² A - sin² A = 2cos² A - 1 = 1 - 2sin² A',
          latex: '\\sin 2A = 2 \\sin A \\cos A, \\quad \\cos 2A = 1 - 2\\sin^2 A = 2\\cos^2 A - 1 = \\frac{1 - \\tan^2 A}{1 + \\tan^2 A}',
          variablesNote: 'Enables reducing powers of sine and cosine in calculus and algebra.',
          mnemonic: 'Cos 2A has four disguises!'
        },
        {
          id: 'm11-1-3',
          title: 'Trig Product to Sum & Sum to Product (CD Formulas)',
          equation: 'sin C + sin D = 2 sin((C+D)/2) cos((C-D)/2) ; cos C + cos D = 2 cos((C+D)/2) cos((C-D)/2)',
          latex: '\\sin C + \\sin D = 2 \\sin\\left(\\frac{C+D}{2}\\right) \\cos\\left(\\frac{C-D}{2}\\right), \\quad \\cos C - \\cos D = -2 \\sin\\left(\\frac{C+D}{2}\\right) \\sin\\left(\\frac{C-D}{2}\\right)',
          variablesNote: 'Transforms sums/differences of trig functions into products for factoring.',
          mnemonic: 'Sin+Sin=2SinCos, Sin-Sin=2CosSin, Cos+Cos=2CosCos, Cos-Cos=-2SinSin!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm11-1-s1',
          title: 'Trigonometric General Solutions',
          equation: 'sin θ = 0 ⇒ θ = nπ ; cos θ = 0 ⇒ θ = (2n+1)π/2 ; tan θ = tan α ⇒ θ = nπ + α',
          latex: '\\sin \\theta = \\sin \\alpha \\implies \\theta = n\\pi + (-1)^n \\alpha, \\quad \\cos \\theta = \\cos \\alpha \\implies \\theta = 2n\\pi \\pm \\alpha',
          variablesNote: 'where n is any integer (n ∈ ℤ).',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 5, 7 & 8: Complex Numbers, Combinatorics & Binomial Theorem',
      textbookFormulas: [
        {
          id: 'm11-2-1',
          title: 'Modulus, Conjugate & Polar Form of Complex Number',
          equation: 'z = x + iy ⇒ |z| = √(x² + y²),  z̄ = x - iy,  z = r(cos θ + i sin θ)',
          latex: 'z = x + iy \\implies |z| = \\sqrt{x^2 + y^2}, \\quad z = r(\\cos \\theta + i \\sin \\theta) = r e^{i\\theta}',
          variablesNote: 'r = modulus, θ = argument (tan θ = y/x).',
          mnemonic: 'Modulus is distance from origin on Argand plane!'
        },
        {
          id: 'm11-2-2',
          title: 'Permutations & Combinations Fundamental Formulas',
          equation: 'ⁿPᵣ = n! / (n - r)!  ;  ⁿCᵣ = n! / [ r! (n - r)! ]  ;  ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ',
          latex: '^nP_r = \\frac{n!}{(n-r)!}, \\quad ^nC_r = \\frac{n!}{r!(n-r)!}, \\quad ^nC_r + ^nC_{r-1} = ^{n+1}C_r',
          variablesNote: 'P counts ordered arrangements; C counts unordered selections.',
          mnemonic: 'Pascal\'s rule: Adding adjacent combinations increases top by 1!'
        },
        {
          id: 'm11-2-3',
          title: 'Binomial Theorem General Term Formula',
          equation: 'Tᵣ₊₁ = ⁿCᵣ · aⁿ⁻ʳ · bʳ  in the expansion of (a + b)ⁿ',
          latex: '(a + b)^n = \\sum_{r=0}^n {^nC_r} a^{n-r} b^r, \\quad T_{r+1} = {^nC_r} a^{n-r} b^r',
          variablesNote: 'Total terms in expansion is n + 1.',
          mnemonic: 'The (r+1)th term has lower index r on the binomial coefficient!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm11-2-s1',
          title: 'Sum of Binomial Coefficients Shortcut',
          equation: 'ⁿC₀ + ⁿC₁ + ⁿC₂ + ... + ⁿCₙ = 2ⁿ  ;  ⁿC₀ + ⁿC₂ + ⁿC₄ + ... = 2ⁿ⁻¹',
          latex: '\\sum_{r=0}^n {^nC_r} = 2^n, \\quad \\sum_{r \\text{ even}} {^nC_r} = 2^{n-1}',
          variablesNote: 'Obtained directly by setting a=1, b=1 in binomial theorem.',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 9, 10, 11 & 12: Sequences, Conic Sections & Limits',
      textbookFormulas: [
        {
          id: 'm11-3-1',
          title: 'Geometric Progression (GP) Terms & Sum to Infinity',
          equation: 'aₙ = a·rⁿ⁻¹ ; Sₙ = a(1 - rⁿ)/(1 - r) ; S_∞ = a / (1 - r)  [|r| < 1]',
          latex: 'a_n = a r^{n-1}, \\quad S_n = \\frac{a(r^n - 1)}{r - 1}, \\quad S_\\infty = \\frac{a}{1 - r} \\quad (|r| < 1)',
          variablesNote: 'a = first term, r = common ratio.',
          mnemonic: 'Infinite GP converges to a over (1 - r) when ratio is a fraction!'
        },
        {
          id: 'm11-3-2',
          title: 'Standard Conic Section Equations',
          equation: 'Circle: x²+y²=r² ; Parabola: y²=4ax ; Ellipse: x²/a²+y²/b²=1 ; Hyperbola: x²/a²-y²/b²=1',
          latex: '\\text{Parabola: } y^2 = 4ax, \\quad \\text{Ellipse: } \\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1 \\; (e < 1), \\quad \\text{Hyperbola: } \\frac{x^2}{a^2} - \\frac{y^2}{b^2} = 1 \\; (e > 1)',
          variablesNote: 'e is eccentricity. Parabola (e=1), Ellipse (e<1), Hyperbola (e>1).',
          mnemonic: 'Minus in middle gives Hyperbola; Plus gives Ellipse!'
        },
        {
          id: 'm11-3-3',
          title: 'Standard Trigonometric Limit & Derivative First Principle',
          equation: 'lim(x→0) [sin x / x] = 1  ;  f\'(x) = lim(h→0) [ (f(x+h) - f(x)) / h ]',
          latex: '\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1, \\quad \\lim_{x \\to 0} \\frac{e^x - 1}{x} = 1, \\quad f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}',
          variablesNote: 'x must be measured in radians for trig limits.',
          mnemonic: 'Sin x over x equals 1 at zero limit!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm11-3-s1',
          title: 'Distance of Point (x₁, y₁) from Line Ax + By + C = 0',
          equation: 'd = | A x₁ + B y₁ + C | / √(A² + B²)',
          latex: 'd = \\frac{|A x_1 + B y_1 + C|}{\\sqrt{A^2 + B^2}}',
          variablesNote: 'Perpendicular distance formula from point to line in coordinate geometry.',
          isBonusShortcut: true
        }
      ]
    }
  ],
  'Class 10': [
    {
      chapterName: 'Chapter 1: Real Numbers',
      textbookFormulas: [
        {
          id: 'm10-1-1',
          title: "Euclid's Division Lemma",
          equation: 'a = bq + r  (where 0 ≤ r < b)',
          latex: 'a = bq + r \\quad (0 \\le r < b)',
          variablesNote: 'a = dividend, b = divisor, q = quotient, r = remainder',
          mnemonic: 'A Boy Quotient plus Remainder gives the Dividend!'
        },
        {
          id: 'm10-1-2',
          title: 'Fundamental Theorem of Arithmetic',
          equation: 'Composite Number = p₁ᵃ¹ × p₂ᵃ² × p₃ᵃ³ ... × pₙᵃⁿ',
          latex: 'N = p_1^{a_1} \\cdot p_2^{a_2} \\cdots p_n^{a_n}',
          variablesNote: 'Every composite number can be uniquely expressed as a product of prime powers.',
          mnemonic: 'Primes build every number like unique LEGO bricks!'
        },
        {
          id: 'm10-1-3',
          title: 'HCF & LCM Fundamental Product Property',
          equation: 'HCF(a, b) × LCM(a, b) = a × b',
          latex: '\\text{HCF}(a, b) \\times \\text{LCM}(a, b) = a \\times b',
          variablesNote: 'Valid strictly for TWO positive integers a and b.',
          mnemonic: 'Product of Extremes = Product of HCF & LCM!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm10-1-s1',
          title: 'Decimal Terminating Criterion Shortcut',
          equation: 'p/q terminates if and only if q = 2ᵐ × 5ⁿ (m, n ≥ 0)',
          latex: '\\frac{p}{q} \\text{ terminates} \\iff q = 2^m \\times 5^n \\quad (m, n \\in \\mathbb{Z}_{\\ge 0})',
          variablesNote: 'Denominator has only prime factors 2 and/or 5 in reduced form.',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 2 & 3: Polynomials & Pair of Linear Equations',
      textbookFormulas: [
        {
          id: 'm10-2-1',
          title: 'Relationship Between Zeroes & Coefficients (Quadratic)',
          equation: 'Sum (α + β) = -b/a  |  Product (αβ) = c/a',
          latex: '\\alpha + \\beta = -\\frac{b}{a}, \\quad \\alpha \\beta = \\frac{c}{a}',
          variablesNote: 'For polynomial P(x) = ax² + bx + c (a ≠ 0)',
          mnemonic: 'Sum is negative b over a; Product is c over a!'
        },
        {
          id: 'm10-2-2',
          title: 'Forming Quadratic Polynomial from Zeroes',
          equation: 'k [ x² - (α + β)x + (αβ) ]',
          latex: 'P(x) = k \\left[ x^2 - (\\alpha + \\beta)x + \\alpha\\beta \\right] \\quad (k \\neq 0)',
          variablesNote: 'k is any real non-zero constant.',
          mnemonic: 'x squared minus (Sum)x plus (Product)!'
        },
        {
          id: 'm10-3-1',
          title: 'Consistency & Ratio Conditions for Linear Equations',
          equation: 'Intersecting: a₁/a₂ ≠ b₁/b₂ | Parallel: a₁/a₂ = b₁/b₂ ≠ c₁/c₂ | Coincident: a₁/a₂ = b₁/b₂ = c₁/c₂',
          latex: '\\text{Unique: } \\frac{a_1}{a_2} \\neq \\frac{b_1}{b_2}, \\; \\text{No sol: } \\frac{a_1}{a_2} = \\frac{b_1}{b_2} \\neq \\frac{c_1}{c_2}, \\; \\text{Inf sol: } \\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2}',
          variablesNote: 'For lines a₁x + b₁y + c₁ = 0 and a₂x + b₂y + c₂ = 0',
          mnemonic: 'All equal = infinite lines on top; Third unequal = never meet parallel tracks!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm10-3-s1',
          title: 'Cross-Multiplication Formula Pattern (2312 Rule)',
          equation: 'x / (b₁c₂ - b₂c₁) = y / (c₁a₂ - c₂a₁) = 1 / (a₁b₂ - a₂b₁)',
          latex: '\\frac{x}{b_1 c_2 - b_2 c_1} = \\frac{y}{c_1 a_2 - c_2 a_1} = \\frac{1}{a_1 b_2 - a_2 b_1}',
          variablesNote: 'Write column headers 2, 3, 1, 2 for rapid mental calculation.',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 4 & 5: Quadratic Equations & Arithmetic Progressions',
      textbookFormulas: [
        {
          id: 'm10-4-1',
          title: 'Shreedharacharya Quadratic Formula',
          equation: 'x = [-b ± √(b² - 4ac)] / 2a',
          latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
          variablesNote: 'Discriminant D = b² - 4ac determines nature of roots (D > 0 distinct real, D = 0 equal real, D < 0 imaginary).',
          mnemonic: 'A negative boy couldn\'t decide (±) to go to a party, or be square (b²) and lose 4 awesome chicks (4ac), all over 2 apples (2a)!'
        },
        {
          id: 'm10-5-1',
          title: 'Arithmetic Progression: nth Term (General Term)',
          equation: 'aₙ = a + (n - 1)d',
          latex: 'a_n = a + (n - 1)d',
          variablesNote: 'a = first term, n = term rank/number, d = common difference (aₖ₊₁ - aₖ)',
          mnemonic: 'First term plus (one less step) of common difference!'
        },
        {
          id: 'm10-5-2',
          title: 'Arithmetic Progression: Sum of First n Terms',
          equation: 'Sₙ = n/2 [2a + (n - 1)d]  OR  Sₙ = n/2 [a + l]',
          latex: 'S_n = \\frac{n}{2}\\left[2a + (n - 1)d\\right] = \\frac{n}{2}(a + l)',
          variablesNote: 'l = aₙ is the last term.',
          mnemonic: 'Half the count multiplied by sum of first and last!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm10-5-s1',
          title: 'Sum of First n Natural Numbers Shortcut',
          equation: '∑ n = [ n(n + 1) ] / 2',
          latex: '\\sum_{k=1}^n k = \\frac{n(n + 1)}{2}',
          variablesNote: 'Instant answer for sums 1 + 2 + 3 + ... + n.',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 7 & 8: Coordinate Geometry & Trigonometry',
      textbookFormulas: [
        {
          id: 'm10-7-1',
          title: 'Distance Formula between Two Points',
          equation: 'd = √[(x₂ - x₁)² + (y₂ - y₁)²]',
          latex: 'd = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}',
          variablesNote: 'Distance from origin (0,0) is simply √(x² + y²)',
          mnemonic: 'Pythagoras in the coordinate grid: Δx² + Δy² under the square root!'
        },
        {
          id: 'm10-7-2',
          title: 'Section Formula (Internal Division)',
          equation: 'P(x, y) = [ (m₁x₂ + m₂x₁)/(m₁ + m₂), (m₁y₂ + m₂y₁)/(m₁ + m₂) ]',
          latex: 'P(x, y) = \\left( \\frac{m_1 x_2 + m_2 x_1}{m_1 + m_2}, \\; \\frac{m_1 y_2 + m_2 y_1}{m_1 + m_2} \\right)',
          variablesNote: 'Midpoint formula when m₁ : m₂ = 1 : 1 is ((x₁ + x₂)/2, (y₁ + y₂)/2)',
          mnemonic: 'Opposite weights multiply opposite coordinates!'
        },
        {
          id: 'm10-8-1',
          title: 'Fundamental Trigonometric Identities',
          equation: 'sin² θ + cos² θ = 1 | 1 + tan² θ = sec² θ | 1 + cot² θ = cosec² θ',
          latex: '\\sin^2\\theta + \\cos^2\\theta = 1, \\quad 1 + \\tan^2\\theta = \\sec^2\\theta, \\quad 1 + \\cot^2\\theta = \\operatorname{cosec}^2\\theta',
          variablesNote: 'Valid for angles 0° ≤ θ ≤ 90°',
          mnemonic: 'Pandit Badri Prasad / Har Har Bole: P/H=sin, B/H=cos, P/B=tan!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm10-8-s1',
          title: 'Special Trigonometric Values Memory Trick',
          equation: 'sin(0°, 30°, 45°, 60°, 90°) = √(0/4), √(1/4), √(2/4), √(3/4), √(4/4)',
          latex: '\\sin\\theta = \\sqrt{\\frac{k}{4}} \\quad \\text{for } k = 0, 1, 2, 3, 4',
          variablesNote: 'Yields exact textbook values: 0, 1/2, 1/√2, √3/2, 1 instantaneously.',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 12, 13 & 14: Surface Areas, Volumes, Statistics & Probability',
      textbookFormulas: [
        {
          id: 'm10-12-1',
          title: 'Surface Areas & Volumes of 3D Solids',
          equation: 'Cylinder: CSA=2πrh, Vol=πr²h | Cone: CSA=πrl, Vol=(1/3)πr²h | Sphere: Area=4πr², Vol=(4/3)πr³',
          latex: '\\text{Cone CSA} = \\pi r l, \\; l = \\sqrt{r^2 + h^2}; \\; \\text{Sphere Vol} = \\frac{4}{3}\\pi r^3; \\; \\text{Hemisphere CSA} = 2\\pi r^2',
          variablesNote: 'r = radius, h = height, l = slant height.',
          mnemonic: 'Cone volume is exactly one-third of the cylinder of equal base and height!'
        },
        {
          id: 'm10-13-1',
          title: 'Empirical Relationship Between Measures of Central Tendency',
          equation: '3 × Median = Mode + 2 × Mean',
          latex: '3 \\times \\text{Median} = \\text{Mode} + 2 \\times \\text{Mean}',
          variablesNote: 'Karl Pearson\'s empirical formula connecting mean, median, and mode.',
          mnemonic: '3 Medians = 1 Mode + 2 Means (3M = Mode + 2M)!'
        },
        {
          id: 'm10-14-1',
          title: 'Theoretical Probability of Event E',
          equation: 'P(E) = Number of favourable outcomes / Total possible outcomes ; P(E) + P(not E) = 1',
          latex: 'P(E) = \\frac{n(E)}{n(S)}, \\quad 0 \\le P(E) \\le 1, \\quad P(E) + P(\\bar{E}) = 1',
          variablesNote: 'Probability is always bounded between 0 (impossible) and 1 (certain).',
          mnemonic: 'Favourable over Total gives the Probability!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm10-13-s1',
          title: 'Assumed Mean Formula for Grouped Mean',
          equation: 'x̄ = a + [ ∑(fᵢ dᵢ) / ∑ fᵢ ]  (where dᵢ = xᵢ - a)',
          latex: '\\bar{x} = a + \\frac{\\sum f_i d_i}{\\sum f_i}',
          variablesNote: 'Saves 70% calculation time compared to direct method in 5-mark board problems.',
          isBonusShortcut: true
        }
      ]
    }
  ],
  'Class 9': [
    {
      chapterName: 'Chapter 1 & 2: Number Systems & Polynomials',
      textbookFormulas: [
        {
          id: 'm9-1-1',
          title: 'Laws of Real Exponents',
          equation: 'aᵐ × aⁿ = aᵐ⁺ⁿ | (aᵐ)ⁿ = aᵐⁿ | aᵐ / aⁿ = aᵐ⁻ⁿ | a⁰ = 1 | a⁻ⁿ = 1/aⁿ',
          latex: 'a^m \\cdot a^n = a^{m+n}, \\quad (a^m)^n = a^{mn}, \\quad \\frac{a^m}{a^n} = a^{m-n}, \\quad a^0 = 1',
          variablesNote: 'For any positive real number a and rational exponents m, n.',
          mnemonic: 'Base same & multiplying = add powers; Base same & dividing = subtract powers!'
        },
        {
          id: 'm9-2-1',
          title: 'Standard Algebraic Identities',
          equation: '(a + b)³ = a³ + b³ + 3ab(a + b)  |  a³ + b³ = (a + b)(a² - ab + b²)',
          latex: '(a + b)^3 = a^3 + b^3 + 3ab(a+b), \\quad a^3 + b^3 = (a + b)(a^2 - ab + b^2)',
          variablesNote: 'Identity (a+b+c)² = a² + b² + c² + 2ab + 2bc + 2ca is mandatory for Class 9.',
          mnemonic: 'Cube sum has minus in the middle of trinomial: (a+b)(a² - ab + b²)!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm9-2-s1',
          title: 'Special Conditional Identity for a + b + c = 0',
          equation: 'If a + b + c = 0, then a³ + b³ + c³ = 3abc',
          latex: '\\text{If } a + b + c = 0 \\implies a^3 + b^3 + c^3 = 3abc',
          variablesNote: 'Instant answer for computing (28)³ + (-15)³ + (-13)³ without cubing.',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 6, 7 & 8: Lines, Angles, Triangles & Quadrilaterals',
      textbookFormulas: [
        {
          id: 'm9-6-1',
          title: 'Parallel Lines & Transversal Angle Properties',
          equation: 'Alternate Interior Angles are EQUAL | Consecutive Interior Angles Sum = 180°',
          latex: '\\angle 1 = \\angle 2 \\text{ (Alt Int)}, \\quad \\angle 2 + \\angle 3 = 180^\\circ \\text{ (Co-Interior)}',
          variablesNote: 'Valid when two parallel lines are intersected by a transversal.',
          mnemonic: 'Z shape gives alternate angles; C shape adds to 180° supplementary!'
        },
        {
          id: 'm9-7-1',
          title: 'Triangle Congruence Criteria',
          equation: 'SAS, ASA, AAS, SSS, and RHS (Right-angle Hypotenuse Side)',
          latex: '\\triangle ABC \\cong \\triangle DEF \\iff \\text{SAS / ASA / AAS / SSS / RHS}',
          variablesNote: 'AAA and SSA are NOT valid congruence criteria in Euclidean geometry.',
          mnemonic: 'RHS is dedicated strictly to Right-angled triangles!'
        },
        {
          id: 'm9-8-1',
          title: 'Mid-Point Theorem of Quadrilaterals & Triangles',
          equation: 'Line segment joining midpoints of two sides of triangle is parallel to third side & half its length (DE = 1/2 BC, DE || BC)',
          latex: 'D, E \\text{ midpoints of } AB, AC \\implies DE \\parallel BC \\land DE = \\frac{1}{2}BC',
          variablesNote: 'Converse also holds: line through midpoint of one side parallel to second bisects third.',
          mnemonic: 'Midpoint bridge connects at half the bottom width!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm9-8-s1',
          title: 'Sum of Interior Angles of n-sided Polygon',
          equation: 'Sum = (n - 2) × 180°  ;  Each angle of regular polygon = [ (n - 2) × 180° ] / n',
          latex: '\\text{Sum} = (n - 2) \\times 180^\\circ',
          variablesNote: 'n is the number of sides.',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 10, 11 & 12: Circles, Heron\'s Formula & Surface Areas',
      textbookFormulas: [
        {
          id: 'm9-10-1',
          title: 'Heron\'s Formula for Triangle Area',
          equation: 'Area = √[ s(s - a)(s - b)(s - c) ]  where s = (a + b + c) / 2',
          latex: '\\text{Area} = \\sqrt{s(s - a)(s - b)(s - c)}, \\quad s = \\frac{a + b + c}{2}',
          variablesNote: 's is the semi-perimeter; a, b, c are side lengths.',
          mnemonic: 'Semi-perimeter s times each difference under the root!'
        },
        {
          id: 'm9-10-2',
          title: 'Circle Angle Subtended at Center Theorem',
          equation: 'Angle subtended by arc at center is double the angle subtended by it at any point on remaining circle (∠AOB = 2 ∠ACB)',
          latex: '\\angle AOB = 2 \\angle ACB',
          variablesNote: 'Angle in a semicircle is always a right angle (90°).',
          mnemonic: 'Center sees double what the perimeter sees!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm9-10-s1',
          title: 'Area of Equilateral Triangle Shortcut',
          equation: 'Area = (√3 / 4) × a²',
          latex: '\\text{Area} = \\frac{\\sqrt{3}}{4} a^2',
          variablesNote: 'a is the side length of the equilateral triangle.',
          isBonusShortcut: true
        }
      ]
    }
  ],
  'Class 8': [
    {
      chapterName: 'Chapter 1 & 2: Rational Numbers & Linear Equations in One Variable',
      textbookFormulas: [
        {
          id: 'm8-1-1',
          title: 'Properties of Rational Numbers',
          equation: 'Closure, Commutativity: a + b = b + a | Associativity: (a + b) + c = a + (b + c) | Distributivity: a(b + c) = ab + ac',
          latex: 'a(b + c) = ab + ac, \\quad a + b = b + a, \\quad a \\times b = b \\times a',
          variablesNote: 'Additive Identity = 0; Multiplicative Identity = 1; Additive Inverse of a/b = -a/b; Reciprocal = b/a',
          mnemonic: 'Additive identity zero leaves unchanged; Multiplicative identity one protects the number!'
        },
        {
          id: 'm8-2-1',
          title: 'Linear Equation Standard Form & Transposition Rule',
          equation: 'ax + b = c  ⇒  x = (c - b) / a  (where a ≠ 0)',
          latex: 'ax + b = c \\implies x = \\frac{c - b}{a} \\quad (a \\neq 0)',
          variablesNote: 'Positive changes to negative on transposition across equal sign; multiplication changes to division.',
          mnemonic: 'Cross the equal bridge, flip the operational sign!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm8-1-s1',
          title: 'Rational Number Insertion Between a and b',
          equation: 'Rational Midpoint = (a + b) / 2',
          latex: 'x = \\frac{a + b}{2}',
          variablesNote: 'Always yields a rational number strictly strictly between a and b.',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 5, 6 & 7: Squares, Cubes & Comparing Quantities',
      textbookFormulas: [
        {
          id: 'm8-5-1',
          title: 'Pythagorean Triplet Formula',
          equation: 'For any natural number m > 1: (2m)², (m² - 1)², (m² + 1)² form a Pythagorean Triplet',
          latex: '(2m)^2 + (m^2 - 1)^2 = (m^2 + 1)^2 \\quad (m > 1)',
          variablesNote: 'Generate triplets like (6, 8, 10), (8, 15, 17), (12, 35, 37).',
          mnemonic: '2m is the leg, m² - 1 is other leg, m² + 1 is hypotenuse!'
        },
        {
          id: 'm8-7-1',
          title: 'Compound Interest Formula',
          equation: 'Amount A = P [ 1 + R / (100 × n) ]^(n × t) ; CI = A - P',
          latex: 'A = P\\left(1 + \\frac{R}{100}\\right)^t, \\quad \\text{CI} = A - P',
          variablesNote: 'P = Principal, R = Annual Rate %, t = time in years. If compounded half-yearly, Rate = R/2, Time = 2t.',
          mnemonic: 'Compound Interest earns interest on interest!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm8-7-s1',
          title: 'Discount Percentage Shortcut',
          equation: 'Discount % = [ (Marked Price - Selling Price) / Marked Price ] × 100',
          latex: '\\text{Discount \\%} = \\frac{\\text{MP} - \\text{SP}}{\\text{MP}} \\times 100',
          variablesNote: 'Discount is always calculated on Marked Price (MP).',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 8, 9 & 10: Algebraic Identities, Mensuration & Exponents',
      textbookFormulas: [
        {
          id: 'm8-8-1',
          title: 'Standard Algebraic Identities',
          equation: '(a + b)² = a² + 2ab + b² | (a - b)² = a² - 2ab + b² | (a + b)(a - b) = a² - b²',
          latex: '(a + b)^2 = a^2 + 2ab + b^2, \\quad (a - b)^2 = a^2 - 2ab + b^2, \\quad (a + b)(a - b) = a^2 - b^2',
          variablesNote: 'Essential for factoring polynomials and mental calculations.',
          mnemonic: 'Square the first, square the last, double the middle product fast!'
        },
        {
          id: 'm8-9-1',
          title: 'Mensuration: 2D & 3D Figures',
          equation: 'Trapezium Area = (1/2)(a + b)h | Cuboid TSA = 2(lb + bh + hl) | Cylinder TSA = 2πr(r + h), Vol = πr²h',
          latex: '\\text{Trapezium Area} = \\frac{1}{2}(a + b)h, \\quad \\text{Cylinder Volume} = \\pi r^2 h',
          variablesNote: 'a, b are parallel sides of trapezium; h is perpendicular distance.',
          mnemonic: 'Average of parallel bases times height gives Trapezium area!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm8-10-s1',
          title: 'Scientific Standard Form for Very Small/Large Numbers',
          equation: 'N = k × 10ⁿ  (where 1.0 ≤ k < 10.0 and n is an integer)',
          latex: 'N = k \\times 10^n \\quad (1 \\le k < 10)',
          variablesNote: 'Decimal moves right = negative power of 10; Decimal moves left = positive power.',
          isBonusShortcut: true
        }
      ]
    }
  ],
  'Class 7': [
    {
      chapterName: 'Chapter 1, 2 & 4: Integers, Fractions & Simple Equations',
      textbookFormulas: [
        {
          id: 'm7-1-1',
          title: 'Multiplication & Division Rules for Integers',
          equation: '(+) × (+) = (+) | (-) × (-) = (+) | (+) × (-) = (-) | (-) ÷ (-) = (+)',
          latex: '(-a) \\times (-b) = ab, \\quad (-a) \\times b = -(ab), \\quad (-a) \\div (-b) = \\frac{a}{b}',
          variablesNote: 'Same signs give Positive (+); Opposite signs give Negative (-).',
          mnemonic: 'Friends of friends are friends; enemies of enemies are friends!'
        },
        {
          id: 'm7-2-1',
          title: 'Multiplication & Division of Fractions',
          equation: '(a/b) × (c/d) = (a×c)/(b×d) | (a/b) ÷ (c/d) = (a/b) × (d/c)',
          latex: '\\frac{a}{b} \\times \\frac{c}{d} = \\frac{ac}{bd}, \\quad \\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}',
          variablesNote: 'Reciprocal of c/d is d/c. Change division sign to multiplication and flip!',
          mnemonic: 'Keep, Change, Flip for dividing fractions!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm7-4-s1',
          title: 'Simple Interest Formula',
          equation: 'SI = (P × R × T) / 100 ; Total Amount A = P + SI',
          latex: '\\text{SI} = \\frac{P \\times R \\times T}{100}, \\quad A = P + \\text{SI}',
          variablesNote: 'P = Principal, R = Rate of interest per annum, T = Time in years.',
          isBonusShortcut: true
        }
      ]
    },
    {
      chapterName: 'Chapter 5, 6 & 9: Lines, Triangles, Perimeter & Area',
      textbookFormulas: [
        {
          id: 'm7-5-1',
          title: 'Angle Pairs: Complementary, Supplementary & Vertically Opposite',
          equation: 'Complementary: Sum = 90° | Supplementary: Sum = 180° | Vertically Opposite: ∠1 = ∠2',
          latex: '\\angle A + \\angle B = 90^\\circ \\text{ (Comp)}, \\quad \\angle C + \\angle D = 180^\\circ \\text{ (Supp)}',
          variablesNote: 'Linear pair angles are supplementary.',
          mnemonic: 'C for Corner (90°); S for Straight line (180°)!'
        },
        {
          id: 'm7-6-1',
          title: 'Angle Sum & Pythagoras Theorem in Triangles',
          equation: 'Angle Sum = 180° | Exterior Angle = Sum of 2 Interior Opposite Angles | Hypotenuse² = Base² + Altitude²',
          latex: '\\angle A + \\angle B + \\angle C = 180^\\circ, \\quad a^2 + b^2 = c^2 \\quad (\\angle C = 90^\\circ)',
          variablesNote: 'In any right-angled triangle, square of longest side equals sum of squares of other two sides.',
          mnemonic: 'a² + b² = c² unlocks any right-angled mystery!'
        },
        {
          id: 'm7-9-1',
          title: 'Perimeter and Area of 2D Figures',
          equation: 'Parallelogram Area = b × h | Triangle Area = (1/2) × b × h | Circle Circumference = 2πr, Area = πr²',
          latex: '\\text{Area}_{\\text{triangle}} = \\frac{1}{2} b h, \\quad \\text{Circumference} = 2\\pi r, \\quad \\text{Area}_{\\text{circle}} = \\pi r^2',
          variablesNote: 'π ≈ 22/7 or 3.14; r is radius of the circle.',
          mnemonic: 'Twinkle twinkle little star, circumference is 2πr; πr² sounds like area to me!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm7-9-s1',
          title: 'Area of Circular Ring Pathway',
          equation: 'Area = π(R² - r²) = π(R + r)(R - r)',
          latex: '\\text{Area} = \\pi (R^2 - r^2) = \\pi (R + r)(R - r)',
          variablesNote: 'R is outer radius, r is inner radius.',
          isBonusShortcut: true
        }
      ]
    }
  ],
  'Class 6': [
    {
      chapterName: 'Chapter 1, 2, 3 & 6: Numbers, Whole Numbers, Integers, Factors & Multiples',
      textbookFormulas: [
        {
          id: 'm6-1-1',
          title: 'HCF and LCM Relationship',
          equation: 'Product of two numbers = HCF × LCM',
          latex: '\\text{Number}_1 \\times \\text{Number}_2 = \\text{HCF} \\times \\text{LCM}',
          variablesNote: 'HCF is highest common divisor; LCM is lowest common multiple.',
          mnemonic: 'HCF cuts down, LCM builds up!'
        },
        {
          id: 'm6-2-1',
          title: 'Divisibility Tests',
          equation: 'By 2: Even ending | By 3: Sum of digits divisible by 3 | By 5: Ends in 0 or 5 | By 9: Sum of digits divisible by 9',
          latex: '\\text{Divisible by 3} \\iff \\sum \\text{digits} \\in 3\\mathbb{Z}',
          variablesNote: 'Divisibility by 6 requires being divisible by BOTH 2 and 3.',
          mnemonic: 'Sum digits for 3 and 9; check last digit for 2, 5, and 10!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm6-1-s1',
          title: 'Roman Numerals Value Rules',
          equation: 'I=1, V=5, X=10, L=50, C=100, D=500, M=1000',
          latex: '\\text{I}=1, \\; \\text{V}=5, \\; \\text{X}=10, \\; \\text{L}=50, \\; \\text{C}=100, \\; \\text{D}=500, \\; \\text{M}=1000',
          variablesNote: 'Smaller before larger subtracts (IV=4, IX=9, XL=40, XC=90, CD=400, CM=900).',
          mnemonic: 'My Dear Cat Loves eXtra Vitamins Intensively!'
        }
      ]
    },
    {
      chapterName: 'Chapter 10 & 12: Mensuration, Ratio & Proportion',
      textbookFormulas: [
        {
          id: 'm6-10-1',
          title: 'Perimeter and Area Formulas',
          equation: 'Rectangle Perimeter = 2(l + b), Area = l × b | Square Perimeter = 4s, Area = s²',
          latex: 'P_{\\text{rect}} = 2(l + b), \\quad A_{\\text{rect}} = l \\times b, \\quad P_{\\text{sq}} = 4s, \\quad A_{\\text{sq}} = s^2',
          variablesNote: 'Perimeter is outer boundary length; Area is interior space enclosed.',
          mnemonic: 'Perimeter is the fence around; Area is the grass inside!'
        },
        {
          id: 'm6-12-1',
          title: 'Ratio & Proportion Unitary Method',
          equation: 'If a : b = c : d ⇒ Product of Extremes (a × d) = Product of Means (b × c)',
          latex: 'a : b :: c : d \\implies a \\times d = b \\times c',
          variablesNote: 'In unitary method: Find value of 1 unit first, then multiply for desired quantity.',
          mnemonic: 'Outside pair times inside pair must match in proportion!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm6-10-s1',
          title: 'Unit Conversions for Length & Area',
          equation: '1 km = 1000 m | 1 m = 100 cm | 1 cm = 10 mm | 1 m² = 10,000 cm²',
          latex: '1\\text{ m}^2 = 10000\\text{ cm}^2, \\quad 1\\text{ hectare} = 10000\\text{ m}^2',
          variablesNote: 'When squaring units, conversion factor is squared!',
          isBonusShortcut: true
        }
      ]
    }
  ],
  'Class 5': [
    {
      chapterName: 'Class 5 Mathematics: Geometry, Fractions, Decimals, Perimeter & Area',
      textbookFormulas: [
        {
          id: 'm5-1-1',
          title: 'Perimeter and Area by Grid & Dimensions',
          equation: 'Rectangle Perimeter = 2 × (Length + Breadth) | Rectangle Area = Length × Breadth',
          latex: 'P = 2(l + b), \\quad A = l \\times b, \\quad P_{\\text{square}} = 4 \\times s',
          variablesNote: 'Measured in cm/m for perimeter, and cm²/m² for area.',
          mnemonic: 'Add length and breadth, then double for perimeter!'
        },
        {
          id: 'm5-1-2',
          title: 'Fractions to Decimals Conversion',
          equation: '1/2 = 0.5 | 1/4 = 0.25 | 3/4 = 0.75 | 1/10 = 0.1 | 1/100 = 0.01',
          latex: '\\frac{1}{2} = 0.5, \\quad \\frac{1}{4} = 0.25, \\quad \\frac{3}{4} = 0.75, \\quad \\frac{1}{10} = 0.1',
          variablesNote: 'Denominator power of 10 decides number of decimal places.',
          mnemonic: 'Half is point five; quarter is point two five!'
        },
        {
          id: 'm5-1-3',
          title: 'Speed, Distance and Time Relationship',
          equation: 'Speed = Distance / Time | Distance = Speed × Time | Time = Distance / Speed',
          latex: '\\text{Speed} = \\frac{\\text{Distance}}{\\text{Time}}, \\quad \\text{Distance} = \\text{Speed} \\times \\text{Time}',
          variablesNote: 'Standard unit: km/h or m/s.',
          mnemonic: 'DST Triangle: Distance sits on top over Speed and Time!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm5-1-s1',
          title: 'Volume of Cubes and Rectangular Boxes',
          equation: 'Volume = Length × Breadth × Height',
          latex: 'V = l \\times b \\times h, \\quad V_{\\text{cube}} = s^3',
          variablesNote: 'Measured in cubic centimeters (cm³) or cubic meters (m³).',
          isBonusShortcut: true
        }
      ]
    }
  ],
  'Class 4': [
    {
      chapterName: 'Class 4 Mathematics: Foundations of Arithmetic, Shapes, Time & Measurement',
      textbookFormulas: [
        {
          id: 'm4-1-1',
          title: 'Metric Measurement Conversions',
          equation: '1 Kilometer = 1000 Meters | 1 Meter = 100 Centimeters | 1 Kilogram = 1000 Grams | 1 Liter = 1000 Milliliters',
          latex: '1\\text{ km} = 1000\\text{ m}, \\quad 1\\text{ m} = 100\\text{ cm}, \\quad 1\\text{ kg} = 1000\\text{ g}, \\quad 1\\text{ L} = 1000\\text{ mL}',
          variablesNote: 'Kilo means 1000; Centi means 1/100; Milli means 1/1000.',
          mnemonic: 'King Henry Died Unusually Drinking Chocolate Milk!'
        },
        {
          id: 'm4-1-2',
          title: 'Time & Calendar Facts',
          equation: '1 Hour = 60 Minutes | 1 Minute = 60 Seconds | 1 Day = 24 Hours | 1 Normal Year = 365 Days | Leap Year = 366 Days',
          latex: '1\\text{ hr} = 60\\text{ min}, \\quad 1\\text{ min} = 60\\text{ sec}, \\quad 1\\text{ day} = 24\\text{ hrs}',
          variablesNote: 'Leap years occur every 4 years (February has 29 days).',
          mnemonic: 'Knuckle trick: Knuckles have 31 days, valleys have 30 (except Feb)!'
        },
        {
          id: 'm4-1-3',
          title: 'Perimeter of Any Closed Shape (Fence Length)',
          equation: 'Perimeter = Sum of lengths of all boundary sides',
          latex: '\\text{Perimeter} = \\text{Side}_1 + \\text{Side}_2 + \\text{Side}_3 + \\dots',
          variablesNote: 'Walk completely around the outer border and add up every step.',
          mnemonic: 'Walk the whole boundary fence!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm4-1-s1',
          title: 'Fraction Visuals (Halves and Quarters)',
          equation: '1/2 (Half) = 2/4 = 50% | 1/4 (Quarter) = 25% | 3/4 (Three-quarters) = 75%',
          latex: '\\frac{1}{2} = \\frac{2}{4} = 50\\%, \\quad \\frac{1}{4} = 25\\%',
          variablesNote: 'Two quarters make one half; four quarters make one whole.',
          isBonusShortcut: true
        }
      ]
    }
  ],
  'Class 3': [
    {
      chapterName: 'Class 3 Mathematics: 3-Digit Numbers, Addition, Multiplication & Shapes',
      textbookFormulas: [
        {
          id: 'm3-1-1',
          title: 'Multiplication as Repeated Addition',
          equation: '4 × 3 = 3 + 3 + 3 + 3 = 12',
          latex: 'a \\times b = \\underbrace{b + b + \\dots + b}_{a \\text{ times}}',
          variablesNote: 'Multiplication is counting equal groups quickly.',
          mnemonic: 'Groups of items add up fast!'
        },
        {
          id: 'm3-1-2',
          title: 'Place Value Breakdown up to 1000',
          equation: 'Hundreds + Tens + Ones (e.g., 456 = 400 + 50 + 6)',
          latex: '456 = 4 \\times 100 + 5 \\times 10 + 6 \\times 1',
          variablesNote: 'Place value depends on the position of the digit in the number.',
          mnemonic: 'Hundreds, Tens, and Ones make numbers proud!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm3-1-s1',
          title: 'Currency: Rupees and Paise',
          equation: '1 Rupee (₹1) = 100 Paise',
          latex: '₹1 = 100\\text{ paise}',
          variablesNote: 'To convert Rupees to Paise, multiply by 100.',
          isBonusShortcut: true
        }
      ]
    }
  ],
  'Class 2': [
    {
      chapterName: 'Class 2 Mathematics: Counting in Tens, Basic Shapes & Addition/Subtraction',
      textbookFormulas: [
        {
          id: 'm2-1-1',
          title: 'Tens and Ones Breakdown up to 100',
          equation: '1 Ten = 10 Ones | 54 = 5 Tens + 4 Ones',
          latex: '54 = 5 \\times 10 + 4',
          variablesNote: 'Bundles of 10 sticks make learning double-digit counting fun.',
          mnemonic: 'Group by tens for super fast counting!'
        },
        {
          id: 'm2-1-2',
          title: 'Basic 2D Shapes and Properties',
          equation: 'Triangle = 3 Sides & 3 Corners | Square = 4 Equal Sides & 4 Corners | Circle = 0 Corners (Round)',
          latex: '\\text{Triangle} = 3\\text{ sides}, \\quad \\text{Square} = 4\\text{ equal sides}, \\quad \\text{Circle} = 0\\text{ corners}',
          variablesNote: '2D shapes are flat; 3D shapes (cubes, spheres) have height.',
          mnemonic: 'Tri means 3, Quad means 4, Circle rolls on the floor!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm2-1-s1',
          title: 'Days of the Week Sequence',
          equation: 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday (7 Days in a Week)',
          latex: '1\\text{ week} = 7\\text{ days}',
          variablesNote: 'Sunday is a holiday!',
          isBonusShortcut: true
        }
      ]
    }
  ],
  'Class 1': [
    {
      chapterName: 'Class 1 Mathematics: Numbers 1-100, Addition, Subtraction & Shapes',
      textbookFormulas: [
        {
          id: 'm1-1-1',
          title: 'Addition and Subtraction Symbols & Rules',
          equation: 'Addition (+) = Putting Together | Subtraction (-) = Taking Away',
          latex: 'a + b = c, \\quad c - b = a',
          variablesNote: 'Adding 0 to any number leaves it the same (5 + 0 = 5).',
          mnemonic: 'Plus puts together, minus takes away!'
        },
        {
          id: 'm1-1-2',
          title: 'Shapes in Space',
          equation: 'Inside/Outside | Bigger/Smaller | Taller/Shorter | Top/Bottom | Near/Far',
          latex: '\\text{Shapes: Circle } \\bigcirc, \\; \\text{Square } \\square, \\; \\text{Triangle } \\triangle',
          variablesNote: 'Recognizing spatial relationships and primary shapes in daily life.',
          mnemonic: 'Look around and spot the shapes everywhere!'
        }
      ],
      bonusShortcuts: [
        {
          id: 'm1-1-s1',
          title: 'Skip Counting by 2s, 5s and 10s',
          equation: '2, 4, 6, 8, 10... | 5, 10, 15, 20... | 10, 20, 30, 40, 50, 60, 70, 80, 90, 100',
          latex: '2, 4, 6, 8, 10, \\dots, 100',
          variablesNote: 'Skip counting builds the foundation for multiplication tables.',
          isBonusShortcut: true
        }
      ]
    }
  ]
};

// =========================================================
// 2. COMPLETE SOCIAL SCIENCE / HISTORY TIMELINE (CBSE CLASS 9 & 10)
// =========================================================

export const HISTORY_TIMELINES: HistoryEra[] = [
  {
    eraTitle: 'Nationalism in India (1914 – 1947) — Official CBSE Class 10 Syllabus',
    events: [
      {
        id: 'he-ind-1',
        year: '1915 (January)',
        eventTitle: 'Mahatma Gandhi Returns to India',
        details: 'Mahatma Gandhi returns to India from South Africa where he had successfully pioneered the novel method of mass agitation called Satyagraha.',
        mnemonic: '🎵 "Fifteen — Gandhi returns to the Indian scene!"'
      },
      {
        id: 'he-ind-2',
        year: '1917',
        eventTitle: 'Champaran Satyagraha (Bihar)',
        details: 'First Satyagraha movement in India to inspire peasants to struggle against the oppressive indigo plantation system.',
        mnemonic: '🎵 "Seventeen — Champaran Indigo green!"'
      },
      {
        id: 'he-ind-3',
        year: '1918 (Early)',
        eventTitle: 'Kheda Satyagraha (Gujarat)',
        details: 'Organized to support peasants of Kheda district affected by crop failure and plague epidemic demanding relaxation of revenue collection.',
        mnemonic: '🎵 "Eighteen — Kheda Revenue fight serene!"'
      },
      {
        id: 'he-ind-4',
        year: '1918 (Mid)',
        eventTitle: 'Ahmedabad Mill Workers Satyagraha',
        details: 'Organized a Satyagraha movement amongst cotton mill workers demanding a 35% wage hike.',
        mnemonic: '🎵 "Eighteen Mill — Ahmedabad workers standing still!"'
      },
      {
        id: 'he-ind-5',
        year: '1919 (April 6)',
        eventTitle: 'Nationwide Hartal Against Rowlatt Act',
        details: 'Nationwide strike launched against the Rowlatt Act which gave British government enormous powers to detain political prisoners without trial for 2 years.',
        mnemonic: '🎵 "Nineteen Black Act — Rowlatt protested in fact!"'
      },
      {
        id: 'he-ind-6',
        year: '1919 (April 13)',
        eventTitle: 'Jallianwala Bagh Massacre (Amritsar)',
        details: 'General Dyer opens fire on a peaceful crowd gathered at Jallianwala Bagh on Baisakhi day, killing hundreds of unarmed men, women, and children.',
        mnemonic: '🎵 "April Thirteen — Dyer\'s cruel Amritsar scene!"'
      },
      {
        id: 'he-ind-7',
        year: '1920 (December)',
        eventTitle: 'Nagpur Congress Session Adopts Non-Cooperation',
        details: 'Non-Cooperation Movement program was formally adopted after compromise reached at the Nagpur Session of Congress.',
        mnemonic: '🎵 "Twenty December — Nagpur Non-Cooperation remember!"'
      },
      {
        id: 'he-ind-8',
        year: '1921 (January)',
        eventTitle: 'Non-Cooperation-Khilafat Movement Launched',
        details: 'Movement begins under combined banner of Non-Cooperation and Khilafat with boycott of foreign cloth, titles, government schools, and courts.',
        mnemonic: '🎵 "Twenty-One — Boycott foreign goods begun!"'
      },
      {
        id: 'he-ind-9',
        year: '1922 (February 4)',
        eventTitle: 'Chauri Chaura Incident & Withdrawal of NCM',
        details: 'A violent clash at Chauri Chaura (Gorakhpur, UP) leads to burning of a police station killing 22 policemen. Mahatma Gandhi halts the Non-Cooperation Movement.',
        mnemonic: '🎵 "Twenty-Two — Chauri Chaura police station through, NCM withdrew!"'
      },
      {
        id: 'he-ind-10',
        year: '1928',
        eventTitle: 'Simon Commission Arrives in India',
        details: 'Statutory Commission under Sir John Simon arrives; greeted with black flags and slogans "Simon Go Back" because it had no Indian members.',
        mnemonic: '🎵 "Twenty-Eight — Simon Go Back at the gate!"'
      },
      {
        id: 'he-ind-11',
        year: '1929 (December)',
        eventTitle: 'Lahore Congress Session — Purna Swaraj',
        details: 'Under presidency of Jawaharlal Nehru, Congress formalizes demand for \'Purna Swaraj\' (Complete Independence) and declares Jan 26, 1930 as Independence Day.',
        mnemonic: '🎵 "Twenty-Nine — Purna Swaraj on the Ravi line!"'
      },
      {
        id: 'he-ind-12',
        year: '1930 (March 12 – April 6)',
        eventTitle: 'Dandi Salt March & Civil Disobedience Movement (CDM)',
        details: 'Mahatma Gandhi walks 240 miles from Sabarmati to Dandi with 78 volunteers in 24 days. Breaks salt law by boiling sea water on April 6, inaugurating CDM.',
        mnemonic: '🎵 "Thirty Salt March — Sabarmati to Dandi arch!"'
      },
      {
        id: 'he-ind-13',
        year: '1931 (March 5)',
        eventTitle: 'Gandhi-Irwin Pact',
        details: 'Gandhiji consents to participate in Second Round Table Conference in London and government agrees to release political prisoners.',
        mnemonic: '🎵 "Thirty-One Pact — Gandhi-Irwin agreement exact!"'
      },
      {
        id: 'he-ind-14',
        year: '1932 (September)',
        eventTitle: 'Poona Pact',
        details: 'Pact signed between Dr. B.R. Ambedkar and Mahatma Gandhi giving Depressed Classes reserved seats in provincial and central legislative councils within general electorate.',
        mnemonic: '🎵 "Thirty-Two — Poona Pact reserved seats true!"'
      },
      {
        id: 'he-ind-15',
        year: '1942 (August)',
        eventTitle: 'Quit India Movement (Bharat Chhodo Andolan)',
        details: 'All-India Congress Committee meeting at Wardha/Bombay passes historic Quit India resolution with Gandhiji giving the call \'Do or Die\' (Karo ya Maro).',
        mnemonic: '🎵 "Forty-Two — Quit India Do or Die through!"'
      }
    ]
  },
  {
    eraTitle: 'The Rise of Nationalism in Europe & World Revolutions (1789 – 1917)',
    events: [
      {
        id: 'he-fr-1',
        year: '1789 (July 14)',
        eventTitle: 'French Revolution Begins — Storming of Bastille',
        details: 'The fortress-prison Bastille stormed in Paris, symbolising the end of autocratic despotic monarchy and birth of popular sovereignty.',
        mnemonic: '🎵 "Seventeen Eighty-Nine — Liberty Equality Fraternity shine!"'
      },
      {
        id: 'he-fr-2',
        year: '1804',
        eventTitle: 'Napoleonic Code (Civil Code of 1804)',
        details: 'Napoleon abolishes all privileges based on birth, establishes equality before the law, secures right to property, and simplifies administrative divisions.',
        mnemonic: '🎵 "Eighteen Hundred Four — Napoleonic Code at the door!"'
      },
      {
        id: 'he-fr-3',
        year: '1815',
        eventTitle: 'Battle of Waterloo & Treaty of Vienna',
        details: 'Napoleon defeated at Waterloo by Britain, Russia, Prussia, and Austria. European powers host Congress of Vienna hosted by Austrian Chancellor Duke Metternich.',
        mnemonic: '🎵 "Eighteen Fifteen — Waterloo & Vienna conservative screen!"'
      },
      {
        id: 'he-fr-4',
        year: '1821 – 1832',
        eventTitle: 'Greek War of Independence & Treaty of Constantinople',
        details: 'Greeks struggle against Ottoman Empire; Treaty of Constantinople of 1832 recognizes Greece as an independent nation.',
        mnemonic: '🎵 "Thirty-Two — Independent Greece anew!"'
      },
      {
        id: 'he-fr-5',
        year: '1848',
        eventTitle: 'Revolution of the Liberals & Frankfurt Parliament',
        details: '831 elected representatives march in festive procession to take their places in the Frankfurt Parliament convened in Church of St. Paul.',
        mnemonic: '🎵 "Forty-Eight — Frankfurt Parliament debate!"'
      },
      {
        id: 'he-fr-6',
        year: '1861',
        eventTitle: 'Unification of Italy — Victor Emmanuel II Proclaimed King',
        details: 'Through diplomacy of Cavour and armed expeditions of Garibaldi and the Red Shirts, unified Italy is established.',
        mnemonic: '🎵 "Sixty-One — Italian Unification won!"'
      },
      {
        id: 'he-fr-7',
        year: '1871 (January 18)',
        eventTitle: 'Unification of Germany — Kaiser William I Proclaimed',
        details: 'Otto von Bismarck orchestrates 3 wars over 7 years against Denmark, Austria, and France. Prussian King William I proclaimed German Emperor at Hall of Mirrors, Versailles.',
        mnemonic: '🎵 "Seventy-One — German Empire Versailles sun!"'
      }
    ]
  }
];

export const HISTORY_TIMELINE_DATA = HISTORY_TIMELINES;
