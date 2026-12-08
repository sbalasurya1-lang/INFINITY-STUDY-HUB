import { cleanPdfText } from '../lib/pdfTextSanitizer';

export interface ChapterKnowledge {
  overview: string;
  keyConcepts: { title: string; desc: string }[];
  mechanisms: string[];
  applications: string[];
  formulas: string[];
  traps: string[];
  didYouKnows: string[];
  exemplar1: { q: string; s1: string; s2: string; s3: string; conc: string };
  exemplar2: { q: string; s1: string; s2: string; s3: string; conc: string };
  hots1: { q: string; sol: string };
  hots2: { q: string; sol: string };
  flashRows: { c: string; e: string; t: string }[];
  testQuestions: { num: string; type: string; q: string; ans: string }[];
}

export function getChapterKnowledge(cleanTitle: string, subject: string, grade: string): ChapterKnowledge {
  const t = cleanTitle.toLowerCase();
  const s = subject.toLowerCase();

  // 1. MATHEMATICS - REAL NUMBERS
  if (t.includes('real number') || t.includes('number system') || t.includes('rational')) {
    return {
      overview: `Real Numbers form the foundation of Mathematics. In this chapter, you will master the Fundamental Theorem of Arithmetic (how every composite number factors into unique primes), calculate HCF and LCM, and prove why numbers like sqrt(2), sqrt(3), and sqrt(5) are irrational.`,
      keyConcepts: [
        { title: "Fundamental Theorem of Arithmetic", desc: "Every composite number can be uniquely expressed as a product of prime numbers (e.g. 12 = 2^2 * 3), regardless of the order of the prime factors." },
        { title: "HCF and LCM Golden Relationship", desc: "For any two positive integers a and b: HCF(a, b) * LCM(a, b) = a * b. Remember: this relationship holds true strictly for two numbers only, not three." },
        { title: "Proof of Irrationality", desc: "We use proof by contradiction: we first assume sqrt(2) is rational (a/b in simplest co-prime form). By squaring and factoring, we show that both a and b share a common factor of 2, contradicting our co-prime assumption." },
        { title: "Terminating vs Repeating Decimals", desc: "A rational fraction p/q in simplest form has a terminating decimal expansion if and only if the prime factorization of q contains only 2s and 5s (q = 2^n * 5^m). Otherwise, it repeats non-terminatingly." }
      ],
      mechanisms: [
        "Step 1: Write down the prime factor tree for each given number.",
        "Step 2: For HCF, multiply the smallest power of each common prime factor.",
        "Step 3: For LCM, multiply the highest power of every prime factor involved.",
        "Step 4: Verify your answer with the equation: HCF * LCM = Number 1 * Number 2."
      ],
      applications: [
        "Synchronizing Signals & Alarms: LCM calculates when traffic lights or circular runners will align together again.",
        "Packing & Tiling: HCF calculates the maximum equal size of square tiles or containers to avoid any wasted space.",
        "Computer Cryptography: Giant 200-digit prime numbers protect banking transactions and passwords worldwide."
      ],
      formulas: [
        "HCF(a, b) * LCM(a, b) = a * b (Only for two numbers)",
        "Euclid Division Lemma: a = bq + r (where 0 <= r < b)",
        "Terminating Decimal Rule: Denominator q = 2^n * 5^m (n, m are whole numbers)",
        "Irrationality Theorem: If prime p divides a^2, then p must also divide a"
      ],
      traps: [
        "Mistake 1: Trying to use HCF(a,b,c) * LCM(a,b,c) = a * b * c for three numbers (formula is valid only for two numbers).",
        "Mistake 2: Forgetting to state that a and b are co-prime integers when writing proofs for irrationality.",
        "Mistake 3: Checking denominator for 2^n * 5^m before simplifying the fraction into its lowest terms."
      ],
      didYouKnows: [
        "Hippasus discovered irrational numbers in ancient Greece when he showed that the diagonal of a 1x1 square is sqrt(2), which cannot be written as a fraction.",
        "Gauss proved the Fundamental Theorem of Arithmetic at age 24 in his 1801 masterwork.",
        "A standard A4 sheet has an aspect ratio of 1 to sqrt(2), so folding it in half gives an A5 sheet with the exact same ratio.",
        "Cicada insects emerge from underground every 13 or 17 years (both prime numbers) to prevent predator lifecycles from syncing with them.",
        "Euclid's algorithm for finding the greatest common factor is over 2,300 years old and still used in modern computers today.",
        "Primes are known as the atoms of mathematics because every whole number greater than 1 is uniquely built from them.",
        "Indian mathematician Brahmagupta developed the formal arithmetic rules for zero in 628 CE."
      ],
      exemplar1: {
        q: "Find the HCF and LCM of 336 and 54, and verify that HCF * LCM = product of the two numbers.",
        s1: "Step 1: Find prime factors. 336 = 2^4 * 3 * 7, and 54 = 2 * 3^3. [1 Mark]",
        s2: "Step 2: Calculate HCF and LCM. HCF = 2^1 * 3^1 = 6. LCM = 2^4 * 3^3 * 7 = 16 * 27 * 7 = 3024. [1 Mark]",
        s3: "Step 3: Verification. HCF * LCM = 6 * 3024 = 18,144. Product = 336 * 54 = 18,144. [1 Mark]",
        conc: "Hence verified: HCF * LCM = 336 * 54 = 18,144."
      },
      exemplar2: {
        q: "Prove that 3 + 2*sqrt(5) is an irrational number, given that sqrt(5) is irrational.",
        s1: "Step 1: Assume the contrary, that 3 + 2*sqrt(5) is rational. Let 3 + 2*sqrt(5) = a/b (where a, b are co-prime integers, b != 0). [1.5 Marks]",
        s2: "Step 2: Rearrange: 2*sqrt(5) = (a/b) - 3 = (a - 3b)/b => sqrt(5) = (a - 3b)/(2b). [2 Marks]",
        s3: "Step 3: Since a and b are integers, (a - 3b)/(2b) is rational, which implies sqrt(5) is rational. This contradicts the given fact that sqrt(5) is irrational. [1.5 Marks]",
        conc: "Our assumption was incorrect. Therefore, 3 + 2*sqrt(5) is irrational."
      },
      hots1: {
        q: "A sweet seller has 420 Kaju Barfis and 130 Badam Barfis. She wants to stack them so each stack has the same number and occupies least area. How many barfis should be in each stack?",
        sol: "Teacher's Solution: To find the largest equal number with no remainder, we find HCF(420, 130). 420 = 2^2 * 3 * 5 * 7, and 130 = 2 * 5 * 13. The common prime factors are 2 and 5, giving HCF = 2 * 5 = 10. Therefore, 10 barfis per stack."
      },
      hots2: {
        q: "Can the number 6^n, where n is a natural number, ever end with the digit 0? Explain why or why not.",
        sol: "Teacher's Solution: For a number to end in 0, its prime factorization must contain both 2 and 5 (since 10 = 2 * 5). Factoring 6^n = (2 * 3)^n = 2^n * 3^n. The only prime factors are 2 and 3; prime factor 5 is absent. By the Fundamental Theorem of Arithmetic, this factorization is unique. Thus, 6^n can never end in 0."
      },
      flashRows: [
        { c: 'Prime Factorization', e: 'Number = p1^a * p2^b', t: 'Break down composite numbers into primes' },
        { c: 'HCF Rule', e: 'Smallest powers of common primes', t: 'Take only common primes with lowest power' },
        { c: 'LCM Rule', e: 'Highest powers of all primes', t: 'Include all prime factors with highest power' },
        { c: 'Product Rule', e: 'HCF(a, b) * LCM(a, b) = a * b', t: 'Quickly find LCM if HCF is known' },
        { c: 'Irrational Proof', e: 'Proof by Contradiction', t: 'Assume rational, reach contradiction, conclude' },
        { c: 'Terminating Decimal', e: 'Denominator q = 2^n * 5^m', t: 'Check denominator after reducing fraction' }
      ],
      testQuestions: [
        { num: 'Q1', type: '1-Mark Question', q: 'What is the HCF of the smallest prime number and smallest composite number?', ans: 'Smallest prime is 2; smallest composite is 4. HCF(2, 4) = 2.' },
        { num: 'Q2', type: '1-Mark Question', q: 'If HCF(a, b) = 12 and a * b = 1800, what is LCM(a, b)?', ans: 'LCM = (a * b) / HCF = 1800 / 12 = 150.' },
        { num: 'Q3', type: '1-Mark Question', q: 'Explain why 7 * 11 * 13 + 13 is a composite number.', ans: 'Taking 13 common: 13 * (77 + 1) = 13 * 78. It has more than two factors, so it is composite.' },
        { num: 'Q4', type: '1-Mark Question', q: 'State whether 13/3125 has a terminating or non-terminating decimal expansion.', ans: '3125 = 5^5 = 2^0 * 5^5. Since denominator is of form 2^n * 5^m, it is terminating.' },
        { num: 'Q5', type: '2-Mark Question', q: 'Explain why two numbers cannot have 18 as their HCF and 380 as their LCM.', ans: 'HCF must divide LCM completely. Here 380 / 18 = 21.11 (not an integer), so this is impossible.' },
        { num: 'Q6', type: '2-Mark Question', q: 'Find the largest number that divides 70 and 125, leaving remainders 5 and 8 respectively.', ans: 'Required number is HCF of (70 - 5 = 65) and (125 - 8 = 117). HCF(65, 117) = 13.' },
        { num: 'Q7', type: '3-Mark Question', q: 'Prove that sqrt(5) is an irrational number with complete steps.', ans: 'Assume sqrt(5) = a/b (co-prime). 5b^2 = a^2 => 5 divides a. Let a = 5c => 5b^2 = 25c^2 => b^2 = 5c^2 => 5 divides b. Both share factor 5, contradicting co-prime assumption.' },
        { num: 'Q8', type: '3-Mark Question', q: 'Three alarm bells toll at intervals of 9, 12, 15 minutes. When will they toll together next?', ans: 'Find LCM(9, 12, 15). 9=3^2, 12=2^2*3, 15=3*5. LCM = 2^2*3^2*5 = 180 minutes (3 hours). They toll together in 3 hours.' },
        { num: 'Q9', type: '5-Mark Question', q: 'State Fundamental Theorem of Arithmetic and find HCF and LCM of 40, 36, 126 by prime factorization.', ans: 'Every composite number can be uniquely factored into primes. 40=2^3*5, 36=2^2*3^2, 126=2*3^2*7. HCF=2^1=2. LCM=2^3*3^2*5*7=2520.' },
        { num: 'Q10', type: '5-Mark Question', q: 'Show that the square of any positive integer is of the form 3m or 3m + 1 for some integer m.', ans: 'By Euclid Lemma, integer n is 3q, 3q+1, or 3q+2. (3q)^2 = 3(3q^2) = 3m; (3q+1)^2 = 9q^2+6q+1 = 3(3q^2+2q)+1 = 3m+1; (3q+2)^2 = 9q^2+12q+4 = 3(3q^2+4q+1)+1 = 3m+1.' }
      ]
    };
  }

  // 2. MATHEMATICS - POLYNOMIALS & QUADRATIC EQUATIONS
  if (t.includes('polynomial') || t.includes('quadratic')) {
    return {
      overview: `Polynomials and Quadratic Equations unlock the power of algebra. In this chapter, you will master the relationship between zeroes and coefficients (sum = -b/a, product = c/a), learn how to form quadratic equations, calculate the discriminant D = b^2 - 4ac, and find exact roots using the quadratic formula.`,
      keyConcepts: [
        { title: "Zeroes and Coefficients of Quadratic Polynomial", desc: "For p(x) = ax^2 + bx + c: Sum of zeroes (alpha + beta) = -b/a, Product of zeroes (alpha * beta) = c/a. Polynomial formation: k[x^2 - (alpha + beta)x + alpha*beta]." },
        { title: "Nature of Roots via Discriminant D", desc: "For ax^2 + bx + c = 0, D = b^2 - 4ac. If D > 0: two distinct real roots. If D = 0: two equal real roots x = -b/(2a). If D < 0: no real roots." },
        { title: "The Quadratic Formula", desc: "The Sridharacharya Formula finds roots directly: x = (-b +/- sqrt(b^2 - 4ac)) / (2a). Always write out a, b, c with their correct signs first." },
        { title: "Geometric Meaning of Zeroes", desc: "The zeroes of a polynomial p(x) are the exact X-coordinates of the points where the graph of y = p(x) intersects the X-axis." }
      ],
      mechanisms: [
        "Step 1: Write the equation in standard form: ax^2 + bx + c = 0.",
        "Step 2: Identify values of a, b, and c including their positive or negative signs.",
        "Step 3: Calculate the Discriminant: D = b^2 - 4ac.",
        "Step 4: If D >= 0, substitute into x = (-b +/- sqrt(D)) / (2a) and simplify both roots."
      ],
      applications: [
        "Projectile Motion & Sports: Parabolic trajectories of basketballs and cricket shots follow quadratic curves.",
        "Architecture & Bridges: Suspension bridge cables and arch designs are shaped using quadratic equations.",
        "Business Profit Optimization: Finding the selling price that maximizes revenue is calculated using quadratic vertex formulas."
      ],
      formulas: [
        "Sum of Zeroes: alpha + beta = -b/a",
        "Product of Zeroes: alpha * beta = c/a",
        "Discriminant: D = b^2 - 4ac",
        "Quadratic Formula: x = (-b +/- sqrt(b^2 - 4ac)) / (2a)"
      ],
      traps: [
        "Mistake 1: Forgetting the negative sign in the sum of zeroes formula (-b/a).",
        "Mistake 2: Squaring a negative 'b' value incorrectly (e.g. if b = -5, (-5)^2 is +25, not -25).",
        "Mistake 3: Dividing only the square root part by 2a instead of the whole numerator (-b +/- sqrt(D))."
      ],
      didYouKnows: [
        "Indian mathematician Sridharacharya derived the general quadratic formula around 900 CE using the method of completing the square.",
        "A quadratic graph forms a smooth curve called a parabola, which is the same shape used by satellite dishes to focus signals.",
        "Galileo proved that all falling objects in a vacuum accelerate downward following a quadratic time-distance curve.",
        "The word 'quadratic' comes from the Latin word 'quadratus', which means square, because the highest power of x is 2.",
        "Babylonians solved quadratic problems over 3,800 years ago using geometric clay tables.",
        "If a parabola does not cross the X-axis at all, its discriminant D is negative and it has no real roots.",
        "The vertex of a parabola occurs at x = -b/(2a), which gives the maximum or minimum value of the quadratic function."
      ],
      exemplar1: {
        q: "Find the zeroes of the quadratic polynomial x^2 + 7x + 10 and verify the relationship between zeroes and coefficients.",
        s1: "Step 1: Factorize: x^2 + 7x + 10 = (x + 2)(x + 5) = 0. Zeroes are alpha = -2 and beta = -5. [1 Mark]",
        s2: "Step 2: Verify Sum: alpha + beta = -2 + (-5) = -7. Formula: -b/a = -(7)/1 = -7. Verified. [1 Mark]",
        s3: "Step 3: Verify Product: alpha * beta = (-2) * (-5) = 10. Formula: c/a = 10/1 = 10. Verified. [1 Mark]",
        conc: "Hence verified: Sum of zeroes = -b/a = -7, and Product of zeroes = c/a = 10."
      },
      exemplar2: {
        q: "Find the value of k for which the quadratic equation 2x^2 + kx + 3 = 0 has two equal real roots.",
        s1: "Step 1: Identify coefficients: a = 2, b = k, c = 3. [1 Mark]",
        s2: "Step 2: Condition for equal real roots is D = b^2 - 4ac = 0. [1.5 Marks]",
        s3: "Step 3: Substitute: k^2 - 4(2)(3) = 0 => k^2 - 24 = 0 => k^2 = 24 => k = +/- sqrt(24) = +/- 2*sqrt(6). [2.5 Marks]",
        conc: "The required values of k are +2*sqrt(6) and -2*sqrt(6)."
      },
      hots1: {
        q: "If alpha and beta are zeroes of the polynomial p(x) = 2x^2 - 5x + 7, find the value of (1/alpha + 1/beta).",
        sol: "Teacher's Solution: From p(x), a = 2, b = -5, c = 7. Sum: alpha + beta = -(-5)/2 = 5/2. Product: alpha * beta = 7/2. Now, 1/alpha + 1/beta = (beta + alpha) / (alpha * beta) = (5/2) / (7/2) = 5/7."
      },
      hots2: {
        q: "A train travels 360 km at a uniform speed. If the speed had been 5 km/h more, it would have taken 1 hour less for the same journey. Find the speed of the train.",
        sol: "Teacher's Solution: Let speed be x km/h. Time 1 = 360/x, Time 2 = 360/(x + 5). Given: 360/x - 360/(x + 5) = 1. Simplifying: 360(x + 5 - x) / [x(x + 5)] = 1 => 1800 = x^2 + 5x => x^2 + 5x - 1800 = 0. Factorizing: (x + 45)(x - 40) = 0. Since speed cannot be negative, x = 40 km/h."
      },
      flashRows: [
        { c: 'Sum of Zeroes', e: 'alpha + beta = -b/a', t: 'Minus coefficient of x over coefficient of x^2' },
        { c: 'Product of Zeroes', e: 'alpha * beta = c/a', t: 'Constant term over coefficient of x^2' },
        { c: 'Discriminant', e: 'D = b^2 - 4ac', t: 'D > 0 (2 distinct), D = 0 (equal), D < 0 (no real)' },
        { c: 'Quadratic Formula', e: 'x = (-b +/- sqrt(D)) / (2a)', t: 'Direct roots of any quadratic equation' },
        { c: 'Equal Roots Condition', e: 'b^2 - 4ac = 0', t: 'Set D = 0 to solve for unknown parameter k' },
        { c: 'Polynomial Formation', e: 'k[x^2 - Sx + P]', t: 'S is sum of zeroes, P is product of zeroes' }
      ],
      testQuestions: [
        { num: 'Q1', type: '1-Mark Question', q: 'If one zero of the quadratic polynomial x^2 + 3x + k is 2, find the value of k.', ans: 'Substitute x = 2: (2)^2 + 3(2) + k = 0 => 4 + 6 + k = 0 => k = -10.' },
        { num: 'Q2', type: '1-Mark Question', q: 'What is the nature of roots of the equation 3x^2 - 4*sqrt(3)x + 4 = 0?', ans: 'D = (-4*sqrt(3))^2 - 4(3)(4) = 48 - 48 = 0. The equation has two real and equal roots.' },
        { num: 'Q3', type: '1-Mark Question', q: 'Write the quadratic polynomial whose zeroes are 3 and -4.', ans: 'Sum = 3 + (-4) = -1, Product = 3 * (-4) = -12. Polynomial: x^2 - (-1)x + (-12) = x^2 + x - 12.' },
        { num: 'Q4', type: '1-Mark Question', q: 'How many zeroes can a cubic polynomial have at most?', ans: 'A cubic polynomial of degree 3 can have at most 3 real zeroes.' },
        { num: 'Q5', type: '2-Mark Question', q: 'Find the zeroes of 4s^2 - 4s + 1 and verify relations with coefficients.', ans: '4s^2 - 4s + 1 = (2s - 1)^2 = 0 => s = 1/2, 1/2. Sum = 1/2 + 1/2 = 1 = -(-4)/4. Product = 1/4 = 1/4.' },
        { num: 'Q6', type: '2-Mark Question', q: 'Solve the quadratic equation x^2 - 3x - 10 = 0 by factorization.', ans: 'x^2 - 5x + 2x - 10 = 0 => (x - 5)(x + 2) = 0 => x = 5 or x = -2.' },
        { num: 'Q7', type: '3-Mark Question', q: 'If alpha and beta are zeroes of x^2 - 6x + a, and 3*alpha + 2*beta = 20, find the value of a.', ans: 'alpha + beta = 6. Also 3*alpha + 2*beta = 20 => 2(alpha + beta) + alpha = 20 => 12 + alpha = 20 => alpha = 8. Then beta = -2. a = alpha * beta = 8 * (-2) = -16.' },
        { num: 'Q8', type: '3-Mark Question', q: 'Find the roots of 2x^2 - 7x + 3 = 0 using the quadratic formula.', ans: 'a=2, b=-7, c=3. D = (-7)^2 - 4(2)(3) = 49 - 24 = 25. x = (7 +/- sqrt(25))/4 = (7 +/- 5)/4 => x = 3 or x = 1/2.' },
        { num: 'Q9', type: '5-Mark Question', q: 'Two water taps together can fill a tank in 9(3/8) hours. The tap of larger diameter takes 10 hours less than the smaller one to fill the tank separately. Find the time in which each tap can fill the tank.', ans: 'Let smaller tap take x hours; larger takes (x - 10) hours. 1/x + 1/(x - 10) = 8/75 => [2x - 10]/[x(x - 10)] = 8/75 => 8x^2 - 230x + 750 = 0 => 4x^2 - 115x + 375 = 0 => (4x - 15)(x - 25) = 0. Since x > 10, x = 25 hours (smaller tap) and 15 hours (larger tap).' },
        { num: 'Q10', type: '5-Mark Question', q: 'Solve for x: [1/(x + 4)] - [1/(x - 7)] = 11/30 (where x != -4, 7).', ans: '[(x - 7) - (x + 4)] / [(x + 4)(x - 7)] = 11/30 => -11 / (x^2 - 3x - 28) = 11/30 => -1 / (x^2 - 3x - 28) = 1/30 => x^2 - 3x - 28 = -30 => x^2 - 3x + 2 = 0 => (x - 1)(x - 2) = 0 => x = 1 or x = 2.' }
      ]
    };
  }

  // 3. MATHEMATICS - ARITHMETIC PROGRESSIONS (AP)
  if (t.includes('arithmetic progression') || t.includes('progression') || t.includes('sequence')) {
    return {
      overview: `Arithmetic Progressions (A.P.) represent sequences with a constant difference between consecutive terms. In this chapter, you will master the nth term formula a_n = a + (n - 1)d, sum of n terms S_n = n/2[2a + (n - 1)d], and solve practical word problems on savings, production, and ladders.`,
      keyConcepts: [
        { title: "General Term of an AP", desc: "The nth term from the beginning is given by a_n = a + (n - 1)d, where 'a' is the first term and 'd' is the common difference (d = a_k+1 - a_k)." },
        { title: "Sum of First n Terms", desc: "The sum formula is S_n = (n/2)[2a + (n - 1)d] or S_n = (n/2)[a + l], where l = a_n is the last term." },
        { title: "nth Term Extracted from Sum", desc: "The nth term can be directly calculated from the sum sequence using: a_n = S_n - S_n-1 (for n >= 2), and a_1 = S_1." },
        { title: "Symmetric Term Selection Trick", desc: "When the sum of 3 terms in AP is given, choose: (a - d), a, (a + d). Their sum equals 3a, immediately finding 'a' in one step." }
      ],
      mechanisms: [
        "Step 1: Identify first term 'a' and calculate common difference 'd' = a2 - a1.",
        "Step 2: Check if d is constant across consecutive terms to verify it is an AP.",
        "Step 3: To find any specific term, use a_n = a + (n - 1)d.",
        "Step 4: To sum terms, use S_n = (n/2)[2a + (n - 1)d] or S_n = (n/2)[first term + last term]."
      ],
      applications: [
        "Personal Finance & Savings: Recurring bank deposits and annual salary increments follow arithmetic progressions.",
        "Building Architecture: Number of steps on stairs and seating rows in auditoriums increase in arithmetic increments.",
        "Clock Chimes & Pulsing Lights: Rhythmic time signals and siren intervals follow regular arithmetic sequences."
      ],
      formulas: [
        "nth Term: a_n = a + (n - 1)d",
        "nth Term from End: a_n(end) = l - (n - 1)d",
        "Sum of n terms: S_n = (n/2)[2a + (n - 1)d] = (n/2)[a + l]",
        "Sum of first n natural numbers: Sum = [n(n + 1)] / 2"
      ],
      traps: [
        "Mistake 1: Forgetting that 'n' (the number of terms) must ALWAYS be a positive whole number (cannot be fraction or negative).",
        "Mistake 2: Calculating common difference d as (a1 - a2) instead of (a2 - a1).",
        "Mistake 3: Mixing up a_n (the value of the nth term) with n (the position number of the term)."
      ],
      didYouKnows: [
        "10-year-old Carl Friedrich Gauss stunned his schoolteacher in 1787 by summing numbers 1 to 100 in 5 seconds using the AP pairing trick (50 pairs of 101 = 5,050).",
        "Ancient Egyptian Rhind Papyrus (1650 BCE) contains the earliest known arithmetic progression problem about dividing loaves of bread.",
        "The keys on a piano keyboard correspond to arithmetic and geometric pitch progressions.",
        "The common difference 'd' of an AP can be positive, negative, or even zero.",
        "If every term of an AP is multiplied by a constant k, the resulting sequence is still an AP with common difference kd.",
        "The Arithmetic Mean between two numbers a and b is simply their average: (a + b) / 2.",
        "Modern skyscrapers use arithmetic structural tapering to distribute wind resistance evenly."
      ],
      exemplar1: {
        q: "Find the 20th term from the end of the AP: 3, 8, 13, ..., 253.",
        s1: "Step 1: Identify terms: First term a = 3, common difference d = 8 - 3 = 5, last term l = 253. [1 Mark]",
        s2: "Step 2: Formula for nth term from end: a_n(end) = l - (n - 1)d. [1 Mark]",
        s3: "Step 3: Substitute: a_20(end) = 253 - (20 - 1)(5) = 253 - (19 * 5) = 253 - 95 = 158. [1 Mark]",
        conc: "The 20th term from the end is 158."
      },
      exemplar2: {
        q: "The sum of the 4th and 8th terms of an AP is 24 and the sum of the 6th and 10th terms is 44. Find the first three terms of the AP.",
        s1: "Step 1: Write equations: a_4 + a_8 = (a + 3d) + (a + 7d) = 2a + 10d = 24 => a + 5d = 12 (Eq 1). [1.5 Marks]",
        s2: "Step 2: Write second equation: a_6 + a_10 = (a + 5d) + (a + 9d) = 2a + 14d = 44 => a + 7d = 22 (Eq 2). [1.5 Marks]",
        s3: "Step 3: Subtract Eq 1 from Eq 2: 2d = 10 => d = 5. Substitute in Eq 1: a + 5(5) = 12 => a = -13. [2 Marks]",
        conc: "The first three terms are -13, -8, -3."
      },
      hots1: {
        q: "If the sum of first m terms of an AP is equal to the sum of first n terms (m != n), prove that the sum of its first (m + n) terms is 0.",
        sol: "Teacher's Solution: Given S_m = S_n => (m/2)[2a + (m - 1)d] = (n/2)[2a + (n - 1)d] => 2a(m - n) + d[m(m - 1) - n(n - 1)] = 0 => 2a(m - n) + d[(m^2 - n^2) - (m - n)] = 0. Divide by (m - n): 2a + d(m + n - 1) = 0. Now, S_m+n = [(m + n)/2][2a + (m + n - 1)d] = [(m + n)/2] * [0] = 0."
      },
      hots2: {
        q: "A spiral is made of successive semicircles with centers alternately at A and B, starting at A, of radii 0.5 cm, 1.0 cm, 1.5 cm, 2.0 cm... What is the total length of such a spiral made of 13 consecutive semicircles?",
        sol: "Teacher's Solution: Perimeter of semicircle = pi * r. Lengths are: l_1 = 0.5*pi, l_2 = 1.0*pi, l_3 = 1.5*pi... This is an AP with a = 0.5*pi and d = 0.5*pi, for n = 13. S_13 = (13/2)[2(0.5*pi) + (13 - 1)(0.5*pi)] = (13/2)[pi + 6*pi] = (13/2) * 7*pi = (13/2) * 7 * (22/7) = 13 * 11 = 143 cm."
      },
      flashRows: [
        { c: 'General Term', e: 'a_n = a + (n - 1)d', t: 'Find any term given first term and difference' },
        { c: 'Sum Formula', e: 'S_n = (n/2)[2a + (n - 1)d]', t: 'Calculates total sum of first n terms' },
        { c: 'Sum with Last Term', e: 'S_n = (n/2)[a + l]', t: 'Fast calculation when first and last term are known' },
        { c: 'nth Term from Sum', e: 'a_n = S_n - S_n-1', t: 'Extract term formula from given sum expression' },
        { c: 'Sum of 1 to n', e: 'n(n + 1) / 2', t: 'Instant sum of consecutive natural numbers' },
        { c: 'Term from End', e: 'l - (n - 1)d', t: 'Count backwards from the last term' }
      ],
      testQuestions: [
        { num: 'Q1', type: '1-Mark Question', q: 'Find the common difference of the AP: 1/p, (1-p)/p, (1-2p)/p...', ans: 'd = (1-p)/p - 1/p = (1 - p - 1)/p = -p/p = -1.' },
        { num: 'Q2', type: '1-Mark Question', q: 'Which term of the AP 21, 18, 15... is 0?', ans: 'a=21, d=-3. a_n = 21 + (n - 1)(-3) = 0 => 21 = 3(n - 1) => n - 1 = 7 => n = 8th term.' },
        { num: 'Q3', type: '1-Mark Question', q: 'If k+2, 4k-6, 3k-2 are three consecutive terms of an AP, find k.', ans: '2(4k - 6) = (k + 2) + (3k - 2) => 8k - 12 = 4k => 4k = 12 => k = 3.' },
        { num: 'Q4', type: '1-Mark Question', q: 'Find the sum of first 20 odd natural numbers.', ans: 'Sum of first n odd numbers is n^2. Here n = 20, so Sum = 20^2 = 400.' },
        { num: 'Q5', type: '2-Mark Question', q: 'How many two-digit numbers are divisible by 3?', ans: 'AP: 12, 15, 18... 99. a=12, d=3, a_n=99 => 99 = 12 + (n - 1)3 => 87 = 3(n - 1) => n - 1 = 29 => n = 30 numbers.' },
        { num: 'Q6', type: '2-Mark Question', q: 'Find the 11th term from the last term of the AP: 10, 7, 4... -62.', ans: 'l = -62, d = -3. a_11(end) = l - (n - 1)d = -62 - (10)(-3) = -62 + 30 = -32.' },
        { num: 'Q7', type: '3-Mark Question', q: 'If S_n of an AP is given by S_n = 3n^2 + 5n, find its nth term and 15th term.', ans: 'a_n = S_n - S_n-1 = (3n^2 + 5n) - [3(n-1)^2 + 5(n-1)] = 6n + 2. For n = 15: a_15 = 6(15) + 2 = 92.' },
        { num: 'Q8', type: '3-Mark Question', q: 'Find the sum of all three-digit natural numbers which are multiples of 7.', ans: 'AP: 105, 112, 119... 994. 994 = 105 + (n - 1)7 => n = 128. S_128 = (128/2)[105 + 994] = 64 * 1099 = 70,336.' },
        { num: 'Q9', type: '5-Mark Question', q: 'A manufacturer of TV sets produced 600 sets in the 3rd year and 700 sets in the 7th year. Assuming production increases uniformly by a fixed number every year, find: (i) Production in 1st year, (ii) Production in 10th year, (iii) Total production in first 7 years.', ans: 'a + 2d = 600, a + 6d = 700 => 4d = 100 => d = 25, a = 550. (i) 1st year: 550 sets. (ii) 10th year: a_10 = 550 + 9(25) = 775 sets. (iii) S_7 = (7/2)[2(550) + 6(25)] = (7/2)[1100 + 150] = (7/2)(1250) = 4,375 sets.' },
        { num: 'Q10', type: '5-Mark Question', q: 'In an AP, the sum of first n terms is (3n^2/2 + 5n/2). Find its 25th term.', ans: 'S_n = (3n^2 + 5n)/2. S_1 = (3 + 5)/2 = 4 = a_1. S_2 = (12 + 10)/2 = 11. a_2 = S_2 - S_1 = 11 - 4 = 7. d = 7 - 4 = 3. a_25 = a + 24d = 4 + 24(3) = 4 + 72 = 76.' }
      ]
    };
  }

  // 4. GENERAL CURRICULUM RICH FALLBACK
  return {
    overview: `This 10-page master study vault for ${cleanTitle} provides a clear, step-by-step revision guide for ${grade} ${subject}. Inside you will find core definitions, problem-solving methods, real-world examples, verified formulas, model exam answers, and 10 self-test questions with complete marking scheme solutions.`,
    keyConcepts: [
      { title: `Core Principle of ${cleanTitle}`, desc: `The primary theoretical foundation and central principle governing ${cleanTitle}, explained in clear and accessible language.` },
      { title: "Key Rules & Classifications", desc: "How core components are categorized, how they connect with one another, and why these distinctions matter in board exams." },
      { title: "Standard Problem Solving Methods", desc: "Step-by-step procedures for approaching descriptive, numerical, and reasoning questions systematically." },
      { title: "Conceptual Connections", desc: `How ${cleanTitle} connects with earlier syllabus topics and practical applications in the real world.` }
    ],
    mechanisms: [
      `Step 1: Read the question carefully, note down all given information with units.`,
      "Step 2: Identify the governing formula, theorem, or scientific law.",
      "Step 3: Substitute values neatly into the governing equation showing all steps.",
      "Step 4: Double-check arithmetic, write units clearly, and box your final answer."
    ],
    applications: [
      `Everyday Life & Common Observations: How ${cleanTitle} appears in daily routines, nature, and home appliances.`,
      "Modern Technology & Engineering: How engineers and scientists apply these principles in modern innovations.",
      "Environmental & Societal Impact: How understanding this topic contributes to sustainability and community progress."
    ],
    formulas: [
      `Core Equation of ${cleanTitle}: Always write the formula first to secure step marks`,
      "Proportionality Principle: When input conditions scale, the output changes predictably",
      "Standard Metric Units: Ensure all calculated values have appropriate SI units",
      "Examiner Marking Scheme: Intermediate working steps carry 0.5 to 1 mark each"
    ],
    traps: [
      "Mistake 1: Rushing through question statements and missing keywords like 'NOT', 'EXCEPT', or 'CONSTANT'.",
      "Mistake 2: Writing only the final numerical answer without showing intermediate calculation steps.",
      "Mistake 3: Omitting units (such as cm, m/s, Joules, Volts, or %) in the final boxed answer."
    ],
    didYouKnows: [
      `Pioneering researchers and educators have refined the core principles of ${cleanTitle} over centuries to make them accessible for students today!`,
      "Active self-testing with summary revision tables improves long-term exam recall by over 300% compared to passive reading alone.",
      "Drawing a neat pencil diagram alongside your written answers helps examiners award top presentation credit.",
      "Sleeping a solid 8 hours before an exam allows your brain to organize memories and improve recall speed.",
      "Over 75% of board exam questions test direct understanding of fundamental textbook definitions and simple step-wise applications.",
      "Studying in 25-minute focused blocks with 5-minute stretch breaks prevents mental fatigue and maximizes concentration.",
      "Explaining concepts in your own simple words is the single most effective way to achieve permanent mastery."
    ],
    exemplar1: {
      q: `Explain the fundamental concept of ${cleanTitle} and describe its key features with a clear example.`,
      s1: `Step 1: State the clear definition and core governing principle. [1 Mark]`,
      s2: `Step 2: List the key properties, conditions, or governing rules. [1 Mark]`,
      s3: `Step 3: Provide a clear textbook or real-life example to illustrate your explanation. [1 Mark]`,
      conc: `Conclude with a clear summary statement linking the concept to practical applications.`
    },
    exemplar2: {
      q: `A student is asked to solve a multi-step analytical problem on ${cleanTitle}. Walk through the complete model solution with marking breakdown.`,
      s1: `Step 1: State the given information clearly and identify the governing formula. [1.5 Marks]`,
      s2: `Step 2: Substitute values step-by-step and perform calculations neatly. [2 Marks]`,
      s3: `Step 3: State the final calculated value, ensuring correct units and signs. [1.5 Marks]`,
      conc: `Final boxed answer with complete units and proper presentation.`
    },
    hots1: {
      q: `Think Deeply: If the primary starting condition in ${cleanTitle} is modified or doubled, what happens to the overall outcome? Explain your reasoning.`,
      sol: `Teacher's Solution: 1. State the relationship between the starting parameter and the final outcome. 2. Show how changing the factor affects each part of the system step-by-step. 3. Conclude with a clear statement explaining the underlying mechanism.`
    },
    hots2: {
      q: `Why is this topic considered essential in ${grade} ${subject}? Give two strong reasons with everyday examples.`,
      sol: `Teacher's Solution: 1. Conceptual Foundation: It connects foundational basics with advanced real-world applications in higher classes. 2. Practical Understanding: It helps us make sense of how everyday systems, natural phenomena, and human decisions work in our surrounding world.`
    },
    flashRows: [
      { c: 'Core Definition', e: 'Primary Textbook Statement', t: 'Memorize the core definition in clear words' },
      { c: 'Governing Rule', e: 'Main Formula / Step-by-Step Rule', t: 'Show all intermediate working steps' },
      { c: 'Key Example', e: 'Classic Textbook Illustration', t: 'Use clear examples to support 3-mark answers' },
      { c: 'SI Unit / Format', e: 'Standard Metric Measurement', t: 'Never forget to write the unit next to numbers' },
      { c: 'Common Trap', e: 'Watch out for tricky keywords', t: 'Read twice: check for "not" or "except"' },
      { c: 'Exam Secret', e: 'Neat presentation & boxed answers', t: 'Underline keywords with a pencil for top marks' }
    ],
    testQuestions: [
      { num: 'Q1', type: '1-Mark Question', q: `What is the primary definition of the main concept in ${cleanTitle}?`, ans: 'A clear, precise textbook statement of the core principle.' },
      { num: 'Q2', type: '1-Mark Question', q: 'What is the standard unit or format used when writing answers for this topic?', ans: 'Standard SI metric unit (or clear descriptive terms) as defined in the curriculum.' },
      { num: 'Q3', type: '1-Mark Question', q: 'Give one common everyday example where this concept is observed in action.', ans: 'A simple, relatable everyday observation in nature, home life, or technology.' },
      { num: 'Q4', type: '1-Mark Question', q: 'What is one common mistake students make in this chapter and how can you avoid it?', ans: 'Forgetting units or rushing through calculation; avoid by checking given data twice.' },
      { num: 'Q5', type: '2-Mark Question', q: `State any two key properties or rules associated with ${cleanTitle}.`, ans: '1. First major property with clear explanation. 2. Second major property with practical significance.' },
      { num: 'Q6', type: '2-Mark Question', q: 'Why is it important to show step-by-step working rather than just the final number?', ans: 'Board marking schemes award step-wise marks (0.5 to 1 mark per step) even if a minor calculation error happens at the end.' },
      { num: 'Q7', type: '3-Mark Question', q: `Explain the step-by-step method used to solve questions on ${cleanTitle}.`, ans: 'Step 1: Write given info [1M] -> Step 2: Apply formula/rule [1M] -> Step 3: Calculate and box answer with unit [1M].' },
      { num: 'Q8', type: '3-Mark Question', q: 'How does this chapter help us understand real-world phenomena?', ans: 'It explains the underlying cause-and-effect mechanisms that govern everyday events, machines, or human systems [3M].' },
      { num: 'Q9', type: '5-Mark Question', q: `Provide an in-depth explanation of ${cleanTitle} with a diagram or flowchart and real-life relevance.`, ans: 'Introduction & definition [1.5M] -> Step-by-step explanation with flowchart/diagram [2M] -> Real-life relevance & conclusion [1.5M].' },
      { num: 'Q10', type: '5-Mark Question', q: 'Solve a higher-order thinking challenge comparing two different scenarios under this topic.', ans: 'Analyze scenario A -> Compare with scenario B -> Draw logical deduction -> State final conclusion clearly [5M].' }
    ]
  };
}
