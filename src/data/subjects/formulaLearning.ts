export interface FormulaDetail {
  variables: { symbol: string; meaning: string; unit?: string }[];
  conditions?: string;
  derivation?: string[];
  example?: { question: string; working: string[]; answer: string };
}

// Focused learning notes for commonly used Mathematics, Physics and ICS formulas.
// Formula statements remain in formulas.ts; this file adds explanations and examples.
export const FORMULA_DETAILS: Record<string, FormulaDetail> = {
  'Quadratic roots': {
    variables: [
      { symbol: 'a', meaning: 'coefficient of x²', unit: 'dimensionless in pure algebra' },
      { symbol: 'b', meaning: 'coefficient of x', unit: 'depends on the equation' },
      { symbol: 'c', meaning: 'constant term', unit: 'depends on the equation' },
      { symbol: 'D', meaning: 'discriminant b² − 4ac' },
      { symbol: 'x', meaning: 'a root of the quadratic equation' },
    ],
    conditions: 'Use after writing the equation in standard form ax² + bx + c = 0, where a ≠ 0.',
    derivation: ['Start with ax² + bx + c = 0.', 'Divide by a and move c/a to the right.', 'Complete the square: (x + b/2a)² = (b² − 4ac)/(4a²).', 'Take square roots and isolate x.'],
    example: { question: 'Solve x² − 5x + 6 = 0.', working: ['a = 1, b = −5, c = 6.', 'D = (−5)² − 4(1)(6) = 1.', 'x = (5 ± 1)/2.'], answer: 'x = 3 or x = 2.' },
  },
  'Discriminant': {
    variables: [{ symbol: 'D', meaning: 'discriminant' }, { symbol: 'a, b, c', meaning: 'coefficients in ax² + bx + c = 0' }],
    conditions: 'D > 0: two distinct real roots; D = 0: equal real roots; D < 0: a complex-conjugate pair.',
    example: { question: 'Classify the roots of x² + 2x + 5 = 0.', working: ['D = 2² − 4(1)(5).', 'D = 4 − 20 = −16.'], answer: 'Two non-real complex-conjugate roots.' },
  },
  'Distance formula': {
    variables: [{ symbol: 'x₁, y₁', meaning: 'coordinates of the first point' }, { symbol: 'x₂, y₂', meaning: 'coordinates of the second point' }, { symbol: 'd', meaning: 'distance between the points', unit: 'coordinate units' }],
    derivation: ['Horizontal change is Δx = x₂ − x₁.', 'Vertical change is Δy = y₂ − y₁.', 'Apply Pythagoras: d² = (Δx)² + (Δy)².', 'Take the non-negative square root.'],
    example: { question: 'Find the distance between (1, 2) and (4, 6).', working: ['Δx = 4 − 1 = 3; Δy = 6 − 2 = 4.', 'd = √(3² + 4²) = √25.'], answer: 'd = 5 units.' },
  },
  'Slope': {
    variables: [{ symbol: 'm', meaning: 'gradient or slope of a straight line' }, { symbol: 'x₁, y₁', meaning: 'coordinates of point 1' }, { symbol: 'x₂, y₂', meaning: 'coordinates of point 2' }],
    conditions: 'Requires x₂ ≠ x₁. A vertical line has undefined slope.',
    example: { question: 'Find the slope through (2, 3) and (6, 11).', working: ['m = (11 − 3)/(6 − 2).', 'm = 8/4.'], answer: 'm = 2.' },
  },
  'Power rule': {
    variables: [{ symbol: 'n', meaning: 'constant exponent' }, { symbol: 'x', meaning: 'independent variable' }, { symbol: 'd/dx', meaning: 'differentiate with respect to x' }],
    conditions: 'For a real constant n, on intervals where the power function is defined and differentiable.',
    derivation: ['Bring the exponent down as a multiplier.', 'Reduce the exponent by one.'],
    example: { question: 'Differentiate y = 5x⁴ − 3x² + 7.', working: ['d(5x⁴)/dx = 20x³.', 'd(−3x²)/dx = −6x.', 'The derivative of a constant is zero.'], answer: 'dy/dx = 20x³ − 6x.' },
  },
  'Product rule': {
    variables: [{ symbol: 'u, v', meaning: 'differentiable functions of x' }, { symbol: 'u′, v′', meaning: 'their derivatives' }],
    conditions: 'Use when the expression is a product of two differentiable functions.',
    example: { question: 'Differentiate y = x² sin x.', working: ['Let u = x² and v = sin x.', 'u′ = 2x and v′ = cos x.', 'y′ = u′v + uv′.'], answer: 'dy/dx = 2x sin x + x² cos x.' },
  },
  'Chain rule': {
    variables: [{ symbol: 'y', meaning: 'outer composite function' }, { symbol: 'u', meaning: 'inner function of x' }, { symbol: 'dy/du', meaning: 'derivative of outer function with respect to u' }, { symbol: 'du/dx', meaning: 'derivative of inner function' }],
    conditions: 'Use for a composite function, such as y = (3x + 1)⁵.',
    example: { question: 'Differentiate y = (3x + 1)⁵.', working: ['Let u = 3x + 1, so y = u⁵.', 'dy/du = 5u⁴ and du/dx = 3.', 'Multiply the derivatives.'], answer: 'dy/dx = 15(3x + 1)⁴.' },
  },
  'Fundamental theorem': {
    variables: [{ symbol: 'f′(x)', meaning: 'derivative of f' }, { symbol: 'a, b', meaning: 'lower and upper integration limits' }],
    conditions: 'If f is an antiderivative of the integrand and the required continuity conditions hold.',
    example: { question: 'Evaluate ∫₀² 3x² dx.', working: ['An antiderivative of 3x² is x³.', 'Substitute the limits: [x³]₀² = 2³ − 0³.'], answer: '8.' },
  },
  'Coulomb’s law': {
    variables: [{ symbol: 'F', meaning: 'electrostatic force', unit: 'newton (N)' }, { symbol: 'k', meaning: 'Coulomb constant, approximately 8.99 × 10⁹', unit: 'N·m²/C²' }, { symbol: 'q₁, q₂', meaning: 'point charges', unit: 'coulomb (C)' }, { symbol: 'r', meaning: 'separation between charge centres', unit: 'metre (m)' }],
    conditions: 'Magnitude for point charges in vacuum or approximately in air. Direction is along the line joining the charges; like charges repel and unlike charges attract.',
    example: { question: 'Find the force magnitude for 2 μC and 3 μC separated by 0.30 m in vacuum.', working: ['Convert charges: 2 × 10⁻⁶ C and 3 × 10⁻⁶ C.', 'F = (8.99 × 10⁹)(2 × 10⁻⁶)(3 × 10⁻⁶)/(0.30)².', 'Evaluate the magnitude.'], answer: 'F ≈ 0.599 N.' },
  },
  'Electric field': {
    variables: [{ symbol: 'E', meaning: 'electric field strength', unit: 'N/C or V/m' }, { symbol: 'F', meaning: 'force on the test charge', unit: 'N' }, { symbol: 'q', meaning: 'positive test charge', unit: 'C' }],
    conditions: 'The field direction is the direction of force on a positive test charge.',
    example: { question: 'A 4 μC test charge experiences 0.020 N force. Find E.', working: ['q = 4 × 10⁻⁶ C.', 'E = F/q = 0.020/(4 × 10⁻⁶).'], answer: 'E = 5.0 × 10³ N/C.' },
  },
  'Capacitance': {
    variables: [{ symbol: 'C', meaning: 'capacitance', unit: 'farad (F)' }, { symbol: 'Q', meaning: 'magnitude of charge on either plate', unit: 'coulomb (C)' }, { symbol: 'V', meaning: 'potential difference', unit: 'volt (V)' }],
    conditions: 'For a linear capacitor, Q is proportional to V; use consistent SI units.',
    example: { question: 'A capacitor stores 60 μC at 12 V. Find C.', working: ['C = Q/V.', 'C = 60 × 10⁻⁶ / 12.'], answer: 'C = 5 μF.' },
  },
  'Ohm’s law': {
    variables: [{ symbol: 'V', meaning: 'potential difference', unit: 'volt (V)' }, { symbol: 'I', meaning: 'current', unit: 'ampere (A)' }, { symbol: 'R', meaning: 'resistance', unit: 'ohm (Ω)' }],
    conditions: 'For an ohmic conductor, temperature and other physical conditions remain constant.',
    example: { question: 'A 6 Ω resistor carries 2 A. Find the voltage.', working: ['V = IR.', 'V = 2 × 6.'], answer: 'V = 12 V.' },
  },
  'Electric power': {
    variables: [{ symbol: 'P', meaning: 'electric power', unit: 'watt (W)' }, { symbol: 'V', meaning: 'potential difference', unit: 'volt (V)' }, { symbol: 'I', meaning: 'current', unit: 'ampere (A)' }, { symbol: 'R', meaning: 'resistance', unit: 'ohm (Ω)' }],
    conditions: 'For a resistive component, use the equivalent form that matches the known quantities.',
    example: { question: 'A device operates at 12 V and draws 0.5 A.', working: ['P = VI.', 'P = 12 × 0.5.'], answer: 'P = 6 W.' },
  },
  'Magnetic flux': {
    variables: [{ symbol: 'Φ', meaning: 'magnetic flux', unit: 'weber (Wb)' }, { symbol: 'B', meaning: 'magnetic flux density', unit: 'tesla (T)' }, { symbol: 'A', meaning: 'area', unit: 'm²' }, { symbol: 'θ', meaning: 'angle between B and the area normal', unit: 'degree or radian' }],
    conditions: 'For a uniform magnetic field through a flat surface.',
    example: { question: 'B = 0.20 T, A = 0.05 m², θ = 0°. Find flux.', working: ['Φ = BA cosθ.', 'Φ = 0.20 × 0.05 × 1.'], answer: 'Φ = 0.010 Wb.' },
  },
  'Faraday’s law': {
    variables: [{ symbol: 'emf', meaning: 'induced electromotive force', unit: 'volt (V)' }, { symbol: 'N', meaning: 'number of turns in the coil' }, { symbol: 'ΔΦ', meaning: 'change in magnetic flux per turn', unit: 'weber (Wb)' }, { symbol: 'Δt', meaning: 'time interval', unit: 'second (s)' }],
    conditions: 'The negative sign expresses Lenz’s law: the induced emf opposes the change in flux that produces it.',
    example: { question: 'A 100-turn coil has flux change 0.02 Wb in 0.1 s. Find average emf magnitude.', working: ['|emf| = N|ΔΦ|/Δt.', '|emf| = 100 × 0.02 / 0.1.'], answer: '20 V.' },
  },
  'Wave speed': {
    variables: [{ symbol: 'v', meaning: 'wave speed', unit: 'm/s' }, { symbol: 'f', meaning: 'frequency', unit: 'hertz (Hz)' }, { symbol: 'λ', meaning: 'wavelength', unit: 'metre (m)' }],
    conditions: 'Frequency and wavelength must describe the same wave in the same medium.',
    example: { question: 'A wave has frequency 50 Hz and wavelength 0.40 m.', working: ['v = fλ.', 'v = 50 × 0.40.'], answer: 'v = 20 m/s.' },
  },
  'Photon energy': {
    variables: [{ symbol: 'E', meaning: 'energy of one photon', unit: 'joule (J)' }, { symbol: 'h', meaning: 'Planck constant, 6.626 × 10⁻³⁴', unit: 'J·s' }, { symbol: 'f', meaning: 'frequency', unit: 'Hz' }, { symbol: 'c', meaning: 'speed of light in vacuum', unit: 'm/s' }, { symbol: 'λ', meaning: 'wavelength', unit: 'm' }],
    conditions: 'Use E = hf or E = hc/λ for electromagnetic radiation in vacuum.',
    example: { question: 'Find the energy of a photon of frequency 6.0 × 10¹⁴ Hz.', working: ['E = hf.', 'E = (6.626 × 10⁻³⁴)(6.0 × 10¹⁴).'], answer: 'E ≈ 3.98 × 10⁻¹⁹ J.' },
  },
  'Half-life': {
    variables: [{ symbol: 'T½', meaning: 'time for half the radioactive nuclei to decay', unit: 'second or other time unit' }, { symbol: 'λ', meaning: 'decay constant', unit: 's⁻¹ if time is seconds' }],
    conditions: 'Radioactive decay is statistical; the relation describes the activity of a large sample.',
    example: { question: 'A sample has half-life 6 hours. What fraction remains after 18 hours?', working: ['Number of half-lives = 18/6 = 3.', 'Remaining fraction = (1/2)³.'], answer: '1/8 (12.5%) remains.' },
  },
  'Binary search': {
    variables: [{ symbol: 'n', meaning: 'number of elements in the sorted collection' }, { symbol: 'O(log n)', meaning: 'logarithmic growth in comparisons' }],
    conditions: 'The data must be sorted and support efficient access to the middle element.',
    example: { question: 'How does binary search narrow 64 sorted items in the worst case?', working: ['Each comparison halves the remaining range.', 'After 6 halvings, 64 → 32 → 16 → 8 → 4 → 2 → 1.'], answer: 'About 6 halvings (plus the final comparison), so the growth is logarithmic.' },
  },
  'Hosts per subnet': {
    variables: [{ symbol: 'prefix', meaning: 'number of network bits in an IPv4 CIDR prefix', unit: 'bits' }, { symbol: '32 − prefix', meaning: 'host bits' }],
    conditions: 'The familiar 2ʰ − 2 count applies to ordinary IPv4 subnets, excluding network and broadcast addresses; special cases such as /31 and /32 differ.',
    example: { question: 'How many conventional usable host addresses are in a /26 subnet?', working: ['Host bits = 32 − 26 = 6.', 'Usable hosts = 2⁶ − 2 = 64 − 2.'], answer: '62 usable host addresses.' },
  },
  'Young’s modulus': {
    variables: [
      { symbol: 'Y', meaning: 'Young’s modulus (tensile stiffness)', unit: 'N/m² or Pa' },
      { symbol: 'F', meaning: 'stretching force', unit: 'N' },
      { symbol: 'L', meaning: 'original length', unit: 'm' },
      { symbol: 'A', meaning: 'cross-sectional area', unit: 'm²' },
      { symbol: 'ΔL', meaning: 'extension in length', unit: 'm' },
    ],
    conditions: 'Valid within the proportional elastic limit where Hooke’s law holds (stress ∝ strain).',
    example: { question: 'A wire of length 2 m and area 1×10⁻⁶ m² stretches by 1 mm under 100 N. Find Y.', working: ['ΔL = 10⁻³ m.', 'Y = (100 × 2)/(1×10⁻⁶ × 10⁻³).'], answer: 'Y = 2 × 10¹¹ Pa.' },
  },
  'Transistor DC gain (beta)': {
    variables: [{ symbol: 'β', meaning: 'common-emitter DC current gain (dimensionless)' }, { symbol: 'I_C', meaning: 'collector current', unit: 'mA / A' }, { symbol: 'I_B', meaning: 'base current', unit: 'μA / A' }],
    conditions: 'Active forward-bias mode. Emitter current splits as I_E = I_B + I_C.',
    example: { question: 'If I_B = 40 μA and I_C = 4 mA, find β and I_E.', working: ['β = 4×10⁻³ / 40×10⁻⁶ = 100.', 'I_E = 4 + 0.04 = 4.04 mA.'], answer: 'β = 100, I_E = 4.04 mA.' },
  },
  'Hubble’s expansion law': {
    variables: [{ symbol: 'v_rec', meaning: 'galaxy recession speed', unit: 'km/s' }, { symbol: 'H₀', meaning: 'Hubble constant (~70)', unit: 'km/(s·Mpc)' }, { symbol: 'd', meaning: 'distance to galaxy', unit: 'Mpc' }],
    example: { question: 'Find recession speed for a galaxy at 200 Mpc (H₀ = 70 km/s/Mpc).', working: ['v_rec = 70 × 200.'], answer: '14,000 km/s.' },
  },
  'Planetary solar absorption': {
    variables: [{ symbol: 'α', meaning: 'planetary albedo (Earth ≈ 0.30)' }, { symbol: 'S', meaning: 'solar constant (~1361)', unit: 'W/m²' }, { symbol: 'R', meaning: 'planetary radius', unit: 'm' }],
    conditions: 'Cross-section πR² intercepts sunlight while full sphere area 4πR² radiates thermal infrared (4πR²σT⁴).',
    example: { question: 'At radiative equilibrium Energy_in = Energy_out, why does πR² appear on the left and 4πR² on the right?', working: ['Sunlight hits the flat projected disk πR², while the whole globe 4πR² radiates heat outward.'], answer: '(1 − α)S/4 = σT⁴.' },
  },
};

export interface FormulaVariableQuestion {
  prompt: string;
  formula: string;
  options: string[];
  answer: number;
  explanation: string;
}

export const FORMULA_VARIABLE_QUIZ: FormulaVariableQuestion[] = [
  { prompt: 'In V = IR, what does R represent?', formula: 'V = IR', options: ['Resistance', 'Power', 'Charge', 'Frequency'], answer: 0, explanation: 'R is resistance, measured in ohms (Ω).' },
  { prompt: 'In v = fλ, what does λ represent?', formula: 'v = fλ', options: ['Amplitude', 'Wavelength', 'Time period', 'Speed'], answer: 1, explanation: 'λ (lambda) is wavelength, measured in metres.' },
  { prompt: 'In F = kq₁q₂/r², what is r?', formula: 'F = kq₁q₂/r²', options: ['Radius of a wire', 'Resistance', 'Separation of the charges', 'Electric field'], answer: 2, explanation: 'r is the distance between the centres of the two point charges.' },
  { prompt: 'In C = Q/V, what is the SI unit of C?', formula: 'C = Q/V', options: ['Farad', 'Coulomb', 'Volt', 'Ohm'], answer: 0, explanation: 'Capacitance is measured in farads (F), equivalent to coulomb per volt.' },
  { prompt: 'In E = hf, what does h stand for?', formula: 'E = hf', options: ['Height', 'Planck constant', 'Magnetic field', 'Half-life'], answer: 1, explanation: 'h is Planck’s constant, approximately 6.626 × 10⁻³⁴ J·s.' },
  { prompt: 'In m = (y₂ − y₁)/(x₂ − x₁), what does m mean?', formula: 'm = Δy/Δx', options: ['Midpoint', 'Magnitude', 'Slope', 'Mean'], answer: 2, explanation: 'm represents the gradient or slope of the straight line.' },
  { prompt: 'In x = (−b ± √D)/(2a), what is D?', formula: 'D = b² − 4ac', options: ['Discriminant', 'Distance', 'Derivative', 'Denominator'], answer: 0, explanation: 'D is the discriminant; its sign determines the nature of the roots.' },
  { prompt: 'In I = Q/t, what is the unit of Q?', formula: 'I = Q/t', options: ['Ampere', 'Coulomb', 'Second', 'Watt'], answer: 1, explanation: 'Q is electric charge, measured in coulombs (C).' },
  { prompt: 'In the binary-search complexity O(log n), what does n represent?', formula: 'O(log n)', options: ['Number of items', 'Number of bits in one byte', 'Number of processors', 'Memory address'], answer: 0, explanation: 'n is the number of elements in the sorted collection.' },
  { prompt: 'In d = √((x₂−x₁)² + (y₂−y₁)²), what is d?', formula: 'Distance formula', options: ['Slope', 'Distance between two points', 'Determinant', 'Diameter only'], answer: 1, explanation: 'd is the straight-line distance between the two coordinate points.' },
];


export interface FormulaTechnique {
  id: string;
  subject: 'Math' | 'Physics' | 'CS' | 'Universal';
  title: string;
  pattern: string;
  howItWorks: string;
  formulas: string[];
  watchOut: string;
}

export const FORMULA_MEMORY_HOOKS: Record<string, string> = {
  'Quadratic roots': 'Story: “Negative boy (−b) wasn’t sure (±) to go to a radical party (√), missed out on b² − 4 awesome chicks (4ac), all over at 2am (2a).”',
  'Sum of roots': 'S for “Switch sign”: α + β = −b/a (Product αβ = +c/a stays positive).',
  'Product of roots': 'P for “Preserve sign”: αβ = +c/a (Sum switches sign to −b/a).',
  'sin(A + B)': 'Sine is Sociable & Same-sign: mixes sin·cos + cos·sin and keeps + as +.',
  'sin(A − B)': 'Sine stays Same-sign: + inside brackets stays +, − stays −.',
  'cos(A + B)': 'Cosine is Selfish & Switches sign: cos·cos first, then flips + to − sin·sin.',
  'cos(A − B)': 'Cosine is Selfish & Switches sign: flips − inside brackets into + between terms.',
  'Cos 2θ': 'Start from cos(θ+θ) = cos²θ − sin²θ, then swap sin² or cos² using 1.',
  'Quotient rule': 'Chant: “Low D-High minus High D-Low, draw a line and square below” → (vu′ − uv′)/v².',
  'Integration by parts': 'Pick u by ILATE (Inverse, Log, Algebraic, Trig, Exp); remember “UltraViolet − ∫Voodoo” (uv − ∫v du).',
  'd/dx sin x': 'Cycle step 1: sin and its derivative cos are both “non-co minus-free”. Visualise the sine hump rising where cos x is above the axis.',
  'd/dx tan x': 'Non-co rule → positive; tan upgrades to its squared partner sec²x (slope of tan is always ≥ 1, so squaring fits).',
  'd/dx sec x': 'Non-co rule → positive; sec keeps itself and multiplies the partner: sec x tan x.',
  'd/dx cos x': 'Derivative Co-rule: every trig function starting with “co-” (cos, cot, csc) gets a minus (−) sign when differentiated.',
  'd/dx cot x': 'Co-rule: “co” function → negative sign (−csc²x), matching tan → +sec²x.',
  'd/dx csc x': 'Co-rule: mirrors sec x → sec x tan x, but with minus and co-functions (−csc x cot x).',
  '∫ sin x dx': 'Integral flips the derivative Co-rule: the answer (−cos x) starts with “co-”, so it keeps a minus sign.',
  '∫ cos x dx': 'Answer (+sin x) does not start with “co-”, so its integral is positive (+sin x + C).',
  'Ellipse focal relation': 'Ellipse equation has + (x²/a² + y²/b² = 1), so focal relation flips to −: c² = a² − b² (e < 1).',
  'Hyperbola focal relation': 'Hyperbola equation has − (x²/a² − y²/b² = 1), so focal relation flips to +: c² = a² + b² (e > 1).',
  'Coulomb’s law': '2×2 Electrostatics grid: Force & Field keep r² downstairs (F = kq₁q₂/r², E = kq/r²).',
  'Point-charge field': 'Drop one q from Coulomb’s law (F/q) → kq/r² (still r² downstairs).',
  'Point-charge potential': 'Multiply E by r (drop one r from downstairs): V = kq/r (potential/energy always use r¹).',
  'Energy in capacitor': 'Triangle area under V–Q graph is ½QV; plug Q = CV to get ½CV² or Q²/(2C) immediately.',
  'Ohm’s law': 'Mnemonic “Very Important Resistor” → V = I·R (cover what you want in the V / I·R triangle).',
  'Electric power': 'Start from “PIE / PIV”: P = IV, then swap V = IR for I²R or I = V/R for V²/R.',
  'Force on wire': 'Mnemonic “Magnetic BILL”: F = B·I·L·sinθ.',
  'Force on charge': 'Replace wire’s I·L = (q/t)·L = q·v inside BIL → F = q·v·B·sinθ.',
  'Magnetic flux': 'Flux = Flow through Area; perpendicular normal matches θ = 0°, so Φ = B·A·cosθ (cos 0° = 1).',
  'Faraday’s law': 'Rate of flux change times coil turns N; minus sign is Lenz’s push-back against change.',
  'Inductive reactance': 'ELI (voltage leads current): at f = 0 Hz (DC), inductor acts like a short wire → XL = 2πfL = 0.',
  'Capacitive reactance': 'ICE (current leads voltage): at f = 0 Hz (DC), open gap blocks current → XC = 1/(2πfC) → ∞.',
  'Resonant frequency': 'Just set XL = XC (2πfL = 1/(2πfC)) and solve for f instead of memorising separately.',
  'Transformer ratio': 'V, E and N scale together (Vs/Vp = Ns/Np); I flips upside-down (Ip/Is) so power matches.',
  'Pendulum period': 'T = 2π√(Inertia / Restoring pull): Length L resists swing, gravity g restores it → 2π√(L/g).',
  'Mass–spring period': 'T = 2π√(Inertia / Restoring pull): Mass m carries inertia, spring stiffness k restores → 2π√(m/k).',
  'Photoelectric equation': 'Photon Energy Budget: Input photon hf pays Work-Function tax φ first; leftover becomes Kmax.',
  'Half-life': 'Half of e = ln 2 ≈ 0.693 divided by decay rate λ: T½ = 0.693/λ.',
  'Time dilation': 'Moving clocks run slow → measured time stretches (dilates), so multiply proper time t₀ by γ ≥ 1.',
  'Length contraction': 'Moving rulers shrink along motion → divide proper length L₀ by γ ≥ 1.',
  'De Morgan (AND)': 'Break the bar, change the sign: NOT(A·B) = Ā + B̄.',
  'De Morgan (OR)': 'Break the bar, change the sign: NOT(A+B) = Ā·B̄.',
  'Two’s complement': 'Fast binary trick: scan right-to-left, keep bits up to & including the first 1, flip everything left.',
  'Hosts per subnet': 'IPv4 has 32 bits; remaining (32 − prefix) are host bits → subtract 2 for Network + Broadcast.',
  'Thin lens equation': 'Real Is Positive rule: 1/f = 1/p + 1/q — converging f is +, real image q is +, virtual image q is −.',
  'Linear momentum': 'Mass × Velocity (p = mv); Newton’s 2nd law is simply how fast momentum changes: F = Δp/Δt.',
  'Kinetic energy': 'Think work W = F·s = (ma)(v²/2a) = ½mv², or relate directly to momentum: KE = p²/(2m).',
  'Escape velocity': 'Needs just √2 times circular low-orbit speed: v_esc = √(2GM/R) = √2 · v_orb ≈ 11.2 km/s from Earth.',
  'Orbital speed': 'Set gravity equal to centripetal force (GMm/r² = mv²/r) → v = √(GM/r), independent of satellite mass!',
  'De Broglie wavelength': 'Wave–particle bridge: switch photon p = h/λ sideways → matter λ = h/p = h/(mv).',
  'Radioactive decay law': 'Exponential survival: N(t) = N₀ e^(−λt) drops by factor ½ after each half-life T½ = 0.693/λ.',
  'Magnification': 'Size ratio = Image/Object = q/p in magnitude (HI by VU: h₂/h₁ = v/u; inverted real images take minus).',
  'Time of flight': 'Mnemonic “Two U Sins Gone” → T = (2 u sinθ) / g.',
  'Maximum height': '“U Squared Sin Squared Over 2G” → H = u² sin²θ / (2g).',
  'Horizontal range': 'R = u² sin(2θ) / g — maximum at θ = 45° because sin(90°) = 1.',
  'Young’s modulus': 'FL / (A ΔL): Force×Length upstairs (stiff needs big force), Area×Stretch downstairs.',
  'Transistor DC gain (beta)': 'Collector/Base ratio (huge ~100); alpha is Collector/Emitter (<1): α = β/(β+1).',
  'Hubble’s expansion law': 'Faster recession farther away: v_rec = H₀ d (~70 km/s/Mpc).',
  'Planetary solar absorption': 'Flat disk (πR²) catches (1−α)S; whole sphere (4πR²) radiates σT⁴ → divide by 4.',
  'Coriolis deflection force': '2 m ω v sinφ — zero at equator (sin 0° = 0), max at poles (sin 90° = 1).',
  'Kepler’s third law': 'T² ∝ r³: Time SQUARED balances radius CUBED.',
  'Carnot efficiency': '1 − T_cold / T_hot — temperatures MUST be converted into Kelvin first!',
  'Rydberg spectral formula': 'Smaller orbit denominator n₁² minus larger n₂² keeps 1/λ positive.',
  'Vector projection': 'Scalar proj divides by |B| once; vector Proj_B A divides by |B|² so B/|B| gives unit direction.',
};

export const FORMULA_TECHNIQUES: FormulaTechnique[] = [
  {
    id: 'tech-math-hand', subject: 'Math',
    title: 'Exact Trig Values Left-Hand Finger Trick',
    pattern: 'sin θ = √(fingers below) / 2   ·   cos θ = √(fingers above) / 2   ·   tan θ = √(below / above)',
    howItWorks: 'Hold up your left hand with angles labelled 0° (pinky), 30°, 45°, 60°, 90° (thumb). Fold down the finger for your target angle. Count fingers below for sine and above for cosine, take the square root, and divide by 2.',
    formulas: ['sin 30° = √1/2 = ½', 'cos 30° = √3/2', 'sin 45° = √2/2', 'tan 60° = √3/1 = √3'],
    watchOut: 'Always keep numerator inside √ and denominator strictly as plain 2 (not √2).',
  },
  {
    id: 'tech-math-astc', subject: 'Math',
    title: 'ASTC Sign Quadrants (“All Students Take Coffee”)',
    pattern: 'Q1 (All +) · Q2 (Sin/Csc +) · Q3 (Tan/Cot +) · Q4 (Cos/Sec +)',
    howItWorks: 'Starting from Quadrant I (0°–90°) and moving anticlockwise II → III → IV, spell “Add Sugar To Coffee” (All, Sin, Tan, Cos) to know instantaneously which ratios stay positive.',
    formulas: ['sin(180°−θ) = +sinθ (Q2)', 'cos(180°−θ) = −cosθ (Q2)', 'tan(180°+θ) = +tanθ (Q3)', 'cos(−θ) = +cosθ (Q4)'],
    watchOut: 'When transforming with 90° ± θ or 270° ± θ, remember the ratio ALSO swaps to its co-function (sin ↔ cos, tan ↔ cot).',
  },
  {
    id: 'tech-math-hexagon', subject: 'Math',
    title: 'The Magic Trig Hexagon (Reciprocal, Quotient, Product & Pythagorean)',
    pattern: 'Top: sin — cos  |  Mid: tan — 1 — cot  |  Bottom: sec — csc',
    howItWorks: 'Place sin θ (top-left), cos θ (top-right), tan θ (left), cot θ (right), sec θ (bottom-left), and csc θ (bottom-right) around center 1. Follow four spatial paths: (1) Reciprocal — opposites across 1 multiply to 1; (2) Quotient — moving along the rim, any node = next ÷ the one after; (3) Product — any node = left neighbour × right neighbour; (4) Pythagorean — in each downward triangle, top² + top² = bottom².',
    formulas: ['sin²θ + cos²θ = 1', 'tan²θ + 1 = sec²θ', '1 + cot²θ = csc²θ', 'tan θ = sin θ / cos θ'],
    watchOut: 'Watch domain zeros where cos θ, sin θ, tan θ, or cot θ hit zero; confirm tricky signs via the unit circle (x² + y² = 1).',
  },
  {
    id: 'tech-math-addition', subject: 'Math',
    title: 'Sociable Sine vs Selfish Cosine Addition Formulas',
    pattern: 'sin(A ± B) = sinA cosB ± cosA sinB   vs   cos(A ± B) = cosA cosB ∓ sinA sinB',
    howItWorks: 'Sine is “sociable & cooperative” — it mixes sin and cos and preserves the sign (+ stays +, − stays −). Cosine is “selfish & contrary” — it keeps cos·cos together first, pushes sin·sin behind, and flips the middle sign!',
    formulas: ['sin 2A = 2sinA cosA (set B = A)', 'cos 2A = cos²A − sin²A (set B = A)', 'cos(A − B) = cosA cosB + sinA sinB'],
    watchOut: 'Once you know cos 2A = cos²A − sin²A, immediately derive 2cos²A − 1 and 1 − 2sin²A using sin²A + cos²A = 1 — never memorise them blind.',
  },
  {
    id: 'tech-math-deriv-co', subject: 'Math',
    title: 'Derivative & Integral “Co-Function Negative” Rule',
    pattern: 'd/dx [co-trig] = −(…)   |   ∫ [result is co-trig] = −(co-trig)',
    howItWorks: 'For ALL six trig derivatives, the three starting with “co-” (cos, cot, csc) always get a minus sign; sin, tan, sec stay positive. When integrating backwards, attach the minus sign whenever the ANSWER starts with “co-”!',
    formulas: ['d/dx(cos x) = −sin x', 'd/dx(cot x) = −csc²x', 'd/dx(csc x) = −csc x cot x', '∫ sin x dx = −cos x + C'],
    watchOut: 'Never attach a minus to ∫ cos x dx because its answer (+sin x) does not begin with “co-”.',
  },
  {
    id: 'tech-math-ilate', subject: 'Math',
    title: 'ILATE Priority + Quotient Mantra',
    pattern: 'ILATE: Inverse → Log → Algebraic → Trig → Exp   |   Quotient: (Lo·dHi − Hi·dLo) / Lo²',
    howItWorks: 'In Integration by Parts ∫ u dv = uv − ∫ v du, scan your integrand left-to-right across I-L-A-T-E: the first category present becomes u (easier when differentiated) and the rest becomes dv. For Quotient rule, always write denominator² first so “Low d-High minus High d-Low” never reverses.',
    formulas: ['∫ x eˣ dx → u = x (A before E)', '∫ x² ln x dx → u = ln x (L before A)', '(u/v)′ = (v u′ − u v′)/v²'],
    watchOut: 'Reversing Quotient rule numerator flips the sign of the entire derivative.',
  },
  {
    id: 'tech-math-conics', subject: 'Math',
    title: 'Conics Eccentricity & Opposite Focal-Sign Rule',
    pattern: 'Ellipse (+ in eq → c² = a² − b², e < 1)   |   Hyperbola (− in eq → c² = a² + b², e > 1)',
    howItWorks: 'Notice the middle operator in the focal relation c² is ALWAYS the opposite of the standard conic equation! An ellipse has a plus between x²/a² and y²/b², so c² = a² − b² (c < a, e = c/a < 1). A hyperbola has a minus, so c² = a² + b² (c > a, e = c/a > 1).',
    formulas: ['Circle: e = 0', 'Ellipse: 0 < e < 1, c² = a² − b²', 'Parabola: e = 1', 'Hyperbola: e > 1, c² = a² + b²'],
    watchOut: 'In an ellipse, a² always denotes the larger denominator under whichever axis is major.',
  },
  {
    id: 'tech-math-vieta', subject: 'Math',
    title: 'Quadratic Story & Vieta Sum/Product Signs',
    pattern: 'x = (−b ± √(b² − 4ac)) / 2a   |   Sum α+β = −b/a   ·   Product αβ = +c/a',
    howItWorks: 'Remember “Sum = Sign-flip (−b/a), Product = Positive (+c/a)”, alphabetical b then c, both over a. Notice completing the square automatically creates −b/(2a) as the parabola vertex / axis of symmetry.',
    formulas: ['x² − (Sum)x + (Product) = 0', 'α + β = −b/a', 'αβ = c/a'],
    watchOut: 'Always rewrite equations into standard form ax² + bx + c = 0 (with right side = 0) before reading b and c.',
  },
  {
    id: 'tech-phy-elecgrid', subject: 'Physics',
    title: 'The 2×2 Electrostatics Power Grid (r² vs r)',
    pattern: 'Force F = kq₁q₂/r²  →  Field E = kq/r²   |   Energy U = kq₁q₂/r  →  Potential V = kq/r',
    howItWorks: 'All four core electrostatics formulas live on a 2×2 grid: move left-to-right (F→E, U→V) by dividing out one test charge q; move top-to-bottom (Force→Energy, Field→Potential) by multiplying by r (removing one power of r downstairs).',
    formulas: ['F = qE', 'U = qV', 'E ≈ ΔV/Δr', 'Same grid works for Gravity (G, M, m)!'],
    watchOut: 'Vector quantities (F, E) depend on 1/r² and add as vectors; scalar quantities (U, V) depend on 1/r and add algebraically with ± charge signs.',
  },
  {
    id: 'tech-phy-cap-energy', subject: 'Physics',
    title: 'Capacitor Energy Trio from One V–Q Triangle',
    pattern: 'Q = CV   +   U = ½ Q V   ⇒   ½ C V²   =   Q² / (2C)',
    howItWorks: 'Charging a capacitor stretches voltage linearly from 0 to V as charge rises from 0 to Q. The area of that triangle is simply ½ × base × height = ½QV. Swap Q = CV when V is fixed (parallel), or V = Q/C when Q is fixed (isolated/disconnected)!',
    formulas: ['U = ½QV', 'U = ½CV² (constant V)', 'U = Q²/(2C) (isolated fixed Q)'],
    watchOut: 'If dielectric is inserted AFTER disconnecting the battery, Q is constant (use Q²/2C, U decreases); if kept connected, V is constant (use ½CV², U increases).',
  },
  {
    id: 'tech-phy-power-ohm', subject: 'Physics',
    title: 'Ohm & Power Wheel (“VIR + PIV”)',
    pattern: 'V = IR   +   P = IV   ⇒   I²R   =   V²/R',
    howItWorks: 'Instead of memorising 12 variations, know just V = IR (“Very Important Resistor”) and P = IV (“Power Is Vital”). Substitute V = IR to get P = I²R (best for series circuits where I matches) or I = V/R to get P = V²/R (best for parallel mains appliances where V matches).',
    formulas: ['Series comparison: P = I²R (P ∝ R)', 'Parallel comparison: P = V²/R (P ∝ 1/R)', 'H = I²Rt'],
    watchOut: 'Higher-resistance bulbs glow dimmer in parallel (fixed V) but brighter in series (fixed I) — picking the right P formula prevents backwards answers.',
  },
  {
    id: 'tech-phy-mag-bil', subject: 'Physics',
    title: 'Bridge Magnetic Force F = BIL ↔ F = qvB',
    pattern: 'I · L  =  (q / t) · L  =  q · (L / t)  =  q · v',
    howItWorks: 'Remember “Magnetic BILL” (F = B I L sinθ) for a current-carrying wire. To recover the single moving-charge force, replace current I with q/t and notice (L/t) is simply speed v — instantly turning B I L into q v B!',
    formulas: ['Wire: F = BIL sinθ', 'Charge: F = qvB sinθ', 'Radius: qvB = mv²/r ⇒ r = mv/(qB)'],
    watchOut: 'Centripetal force comes only from perpendicular velocity (sin 90° = 1); magnetic force does zero work on a moving charge because F ⊥ v.',
  },
  {
    id: 'tech-phy-eli-ice', subject: 'Physics',
    title: '“ELI the ICE man” (AC Phase & Reactances)',
    pattern: 'Inductor L: XL = 2πfL (E leads I)   ·   Capacitor C: XC = 1/(2πfC) (I leads E)',
    howItWorks: 'In ELI, voltage (E) leads current (I) in an inductor (L); at DC (f = 0), a coil is just wire so XL = 0. In ICE, current (I) leads voltage (E) in a capacitor (C); at DC (f = 0), the insulating gap blocks steady current so XC → ∞! Setting XL = XC immediately yields f = 1/(2π√(LC)).',
    formulas: ['XL = ωL = 2πfL', 'XC = 1/(ωC) = 1/(2πfC)', 'f_res = 1/(2π√(LC))', 'Z = √(R² + (XL − XC)²)'],
    watchOut: 'XL and XC act 180° out of phase vertically, so subtract them first before Pythagoras with horizontal R.',
  },
  {
    id: 'tech-phy-shm-ratio', subject: 'Physics',
    title: 'All SHM Time Periods = 2π√(Inertia / Restoring)',
    pattern: 'Spring: T = 2π √(m / k)   ·   Pendulum: T = 2π √(L / g)',
    howItWorks: 'Every harmonic oscillator balances two competing roles: numerator resists motion (mass m or pendulum length L — bigger makes it slower, larger T), denominator pulls back toward equilibrium (spring stiffness k or gravity g — stronger makes it faster, smaller T).',
    formulas: ['Spring: T = 2π√(m/k)', 'Pendulum: T = 2π√(L/g)', 'ω = 2π/T = √(k/m) or √(g/L)'],
    watchOut: 'A simple pendulum’s time period is completely independent of bob mass.',
  },
  {
    id: 'tech-phy-transformer', subject: 'Physics',
    title: 'Transformer Voltage–Turns vs Current Flip',
    pattern: 'Vs / Vp  =  Ns / Np  =  Ip / Is',
    howItWorks: 'Secondary voltage scales proportionally with secondary turns (more turns = more induced emf). Because energy is conserved (Pin ≈ Pout ⇒ VpIp = VsIs), stepping voltage UP forces current DOWN — so I turns upside-down on the right.',
    formulas: ['Step-up: Ns > Np ⇒ Vs > Vp & Is < Ip', 'Efficiency = (VsIs / VpIp) × 100%'],
    watchOut: 'Transformers only work on alternating or changing current — steady DC produces zero changing flux (ΔΦ/Δt = 0).',
  },
  {
    id: 'tech-phy-modern', subject: 'Physics',
    title: 'Photon Energy Budget & Relativity γ Direction',
    pattern: 'hf = φ + Kmax   |   hc ≈ 1240 eV·nm   |   t = γ t₀  vs  L = L₀ / γ',
    howItWorks: 'Think of hf = φ + Kmax as paying a cover fee: photon brings cash hf, pays escape fee φ to leave the metal, and keeps change Kmax. For relativity (where γ = 1/√(1−v²/c²) > 1), “Time Dilates (grows × γ), Length Contracts (shrinks ÷ γ)”.',
    formulas: ['E(eV) ≈ 1240 / λ(nm)', 'λ = h / p', 't = t₀ / √(1 − v²/c²)', 'L = L₀ √(1 − v²/c²)'],
    watchOut: 'In photoelectric questions using stopping potential V₀, Kmax in electron-volts equals V₀ directly (e.g. V₀ = 1.8 V ⇒ Kmax = 1.8 eV).',
  },
  {
    id: 'tech-phy-sanity', subject: 'Universal',
    title: 'Dimensional & Limit Check (Exam Mistake Filter)',
    pattern: 'Check SI units [L, M, T, A] + test extreme angles θ = 0° / 90°',
    howItWorks: 'If you hesitate between two recalled forms (like T = 2π√(g/L) vs 2π√(L/g)), check units: √(m / (m/s²)) = √(s²) = s! Next test θ = 0°: magnetic flux through flat area facing the field is maximum, which picks cos 0° = 1 rather than sin 0° = 0.',
    formulas: ['Check √(L/g) → s vs √(g/L) → s⁻¹', 'Flux Φ → BA cosθ (max at θ = 0° normal)', 'Torque/Force on wire → sinθ (zero along field)'],
    watchOut: 'Angle θ in magnetic flux is measured from the surface NORMAL, whereas θ in F = BIL sinθ is between wire and B.',
  },
  {
    id: 'tech-cs-demorgan', subject: 'CS',
    title: 'De Morgan’s “Break the Bar, Flip the Sign”',
    pattern: 'NOT(A · B) = Ā + B̄   ·   NOT(A + B) = Ā · B̄',
    howItWorks: 'Whenever a NOT bar stretches across an entire expression, snap the bar in half over each variable and flip AND (·) ↔ OR (+). Repeat recursively for multi-term expressions.',
    formulas: ['NAND = Ā + B̄', 'NOR = Ā · B̄', 'Two bars cancel: NOT(NOT A) = A'],
    watchOut: 'Don’t forget to flip the operator at the exact same moment you split the NOT bar.',
  },
  {
    id: 'tech-cs-twos', subject: 'CS',
    title: 'Two’s Complement “Keep up to First 1” Shortcut',
    pattern: 'Scan right → left: copy zeros + first 1 unchanged, invert all bits to the left',
    howItWorks: 'Instead of inverting every bit and doing binary addition +1 with carries, simply copy bits from the right until you pass the very first “1”, then invert every remaining bit to the left.',
    formulas: ['+12 = 0000 1100 → keep “100”, flip rest → 1111 0100 (−12)', '+8 = 0000 1000 → 1111 1000 (−8)'],
    watchOut: 'Works only for fixed bit-width (keep leading zeros before converting, e.g. 8 bits)!',
  },
  {
    id: 'tech-cs-bits', subject: 'CS',
    title: 'Bit-Budget Limits (Subnet & Signed Integers)',
    pattern: 'Hosts = 2^(32 − prefix) − 2   ·   Signed n-bit = [−2^(n−1), +2^(n−1) − 1]',
    howItWorks: 'Every extra bit doubles possible patterns (2ⁿ). In IPv4 CIDR, reserve 2 bookend addresses (first = Network ID, last = Broadcast). In signed integers, half go negative and zero uses one positive slot, leaving max positive at 2^(n−1) − 1.',
    formulas: ['/24 → 2⁸ − 2 = 254 hosts', '8-bit unsigned: 0..255', '8-bit signed: −128..+127'],
    watchOut: 'Remember the asymmetric −128 vs +127 bound in signed 8-bit two’s complement.',
  },
  {
    id: 'tech-phy-lenz-palm', subject: 'Physics',
    title: 'EMI & Fleming Right-Hand Generator Anchor',
    pattern: 'ε = −N (ΔΦ / Δt)   ·   Motional EMF ε = v B L sinθ',
    howItWorks: 'Think of Lenz’s minus sign as inertia for magnetic flux: whatever change ΔΦ occurs (pushing a North pole in or pulling out), induced current creates a field opposing that motion. Use Fleming’s Right-Hand rule for generators (Motion → Thumb, Field → First finger, Induced Current → Middle).',
    formulas: ['Φ = B A cosθ', 'ε = −N ΔΦ/Δt', 'ε = v B L sinθ'],
    watchOut: 'Generators use the RIGHT-hand rule (producing current), whereas electric motors use the LEFT-hand rule (producing force).',
  },
  {
    id: 'tech-math-kinematics-split', subject: 'Math',
    title: 'Calculus Chain, Integration Limits & SUVAT Quick Check',
    pattern: '∫ f′(g(x)) g′(x) dx = f(g(x)) + C   ·   s = ut + ½at²',
    howItWorks: 'Before integrating any quotient or composite function, test mentally if the numerator matches the derivative of the denominator (→ ln|denom| + C). For straight-line SUVAT kinematics, always spot which one of the 5 variables (s, u, v, a, t) is missing to pick the single right equation.',
    formulas: ['∫ g′(x)/g(x) dx = ln|g(x)| + C', 'v = u + at (no s)', 'v² − u² = 2as (no t)'],
    watchOut: 'Never forget the inside derivative multiplier g′(x) in Chain Rule and + C in indefinite integrals.',
  },
  {
    id: 'tech-uni-cover-triangle', subject: 'Universal',
    title: 'Cover-Up Pyramid for 3-Variable Laws (V=IR, v=fλ, Q=CV, p=mv)',
    pattern: 'Top = Left × Right   ·   Left = Top ÷ Right   ·   Right = Top ÷ Left',
    howItWorks: 'Write the product quantity at the top of a triangle (V, v, Q, E, p, s) and the two multiplied factors in the bottom corners. Cover whichever variable you need to solve with your finger: adjacent bottom letters multiply; top over bottom divides cleanly.',
    formulas: ['V = I × R → I = V/R', 'v = f × λ → λ = v/f', 'Q = C × V → C = Q/V', 'p = m × v → v = p/m'],
    watchOut: 'Only works cleanly for 3-quantity proportional equations (A = B × C) — check units afterward to stay 100% sure.',
  },
  {
    id: 'tech-phy-metric-stair', subject: 'Physics',
    title: 'Prefix Power-of-3 Engineering Ladder (n → µ → m → Base → k → M → G)',
    pattern: 'Each engineering step = 10³   |   n(10⁻⁹) · µ(10⁻⁶) · m(10⁻³) · k(10³) · M(10⁶) · G(10⁹)',
    howItWorks: 'Instead of memorising random powers, walk steps of 3 from the base unit: milli (m, −3), micro (µ, −6), nano (n, −9), pico (p, −12) go downward; kilo (+3), mega (+6), giga (+9) go upward. Converting squared or cubed units (cm² → m²) multiplies the exponent by 2 or 3 (10⁻² → 10⁻⁴ or 10⁻⁶)!',
    formulas: ['1 µC = 10⁻⁶ C', '1 cm² = (10⁻² m)² = 10⁻⁴ m²', '1 MeV = 10⁶ eV = 1.6 × 10⁻¹³ J'],
    watchOut: 'Squared areas (cm² → m²) need 10⁻⁴, NOT 10⁻², and eV must be converted to Joules before solving speed or mass!',
  },
  {
    id: 'tech-phy-lens-sign', subject: 'Physics',
    title: 'Thin Lens & Mirror “Real Is Positive” Sign Rule',
    pattern: '1/f = 1/p + 1/q   |   M = −q / p   |   Power P (D) = 1 / f(m)',
    howItWorks: 'Anchor one convention: REAL focal points and REAL distances (convex lens, concave mirror, real screen images) stay positive (+); VIRTUAL diverging focal lengths (concave lens, convex mirror) and virtual upright images take negative (−).',
    formulas: ['Convex lens: f > 0', 'Concave lens: f < 0', 'Virtual image q < 0 ⇒ M > 0 (upright)'],
    watchOut: 'Always convert focal length f into METRES before computing lens power P = 1/f in dioptres (D).',
  },
  {
    id: 'tech-phy-suvat-picker', subject: 'Physics',
    title: 'Kinematics Missing-Variable Picker (Pick SUVAT in 2 Seconds)',
    pattern: 'v = u + at (no s) · s = ½(u+v)t (no a) · s = ut + ½at² (no v) · v² = u² + 2as (no t)',
    howItWorks: 'Write down S, U, V, A, T beside every Physics motion problem. Three values are given and one is asked — one single letter is completely untouched! Choose the equation missing that untouched letter immediately instead of trying formulas at random.',
    formulas: ['No distance s → v = u + at', 'No time t → v² − u² = 2as', 'No final v → s = ut + ½at²'],
    watchOut: 'Gravity acceleration g acts strictly downward (−9.8 m/s² if upward is positive) even at the peak where v_y = 0.',
  },
  {
    id: 'tech-math-trig-double', subject: 'Math',
    title: 'One-Root Tree: Derive Double-Angle & Half-Angle from cos(A + B)',
    pattern: 'cos 2θ = cos²θ − sin²θ = 2cos²θ − 1 = 1 − 2sin²θ',
    howItWorks: 'Keep cos(A+B) = cosA cosB − sinA sinB as your root. Put B = A to get cos 2θ = cos²θ − sin²θ. Replace sin²θ with (1−cos²θ) to isolate cos²θ = ½(1 + cos 2θ), or replace cos²θ to isolate sin²θ = ½(1 − cos 2θ) — powering every trig integral instantly!',
    formulas: ['sin²θ = (1 − cos 2θ)/2', 'cos²θ = (1 + cos 2θ)/2', 'tan 2θ = 2tan θ / (1 − tan²θ)'],
    watchOut: 'Notice sin²θ takes a MINUS before cos 2θ whereas cos²θ takes a PLUS — verify by testing θ = 0° (cos 0° = 1)!',
  },
  {
    id: 'tech-math-graph-inside-outside', subject: 'Math',
    title: 'Inside-Outside Function Transformations & Discriminant B²−4AC',
    pattern: 'Outside (y): f(x) ± c, c·f(x), −f(x)   |   Inside (x inverse): f(x + c) ← left, f(cx) shrink 1/c',
    howItWorks: 'Changes OUTSIDE f(…) move/stretch vertically just as written (+ shifts up). Changes INSIDE f(…) transform X OPPOSITELY (+c shifts left; c·x compresses horizontally by 1/c). For general conics Ax² + Bxy + Cy² + Dx + Ey + F = 0, compute B² − 4AC to identify Circle/Ellipse (<0), Parabola (=0), or Hyperbola (>0).',
    formulas: ['f(x + 2) → shifts 2 left', 'f(2x) → horizontal shrink ×½', 'B²−4AC = 0 ⇒ Parabola', 'sin⁻¹(x) = Angle-Hunter ≠ csc(x)'],
    watchOut: 'Never swap sin⁻¹(x) (inverse angle-hunter) with csc(x) = 1/sin(x) (reciprocal flipper).',
  },
  {
    id: 'tech-math-trig-derivatives', subject: 'Math',
    title: 'Trig Derivatives: 4-Step Cycle & “co-” = Minus',
    pattern: 'd/dx: sin x → cos x → −sin x → −cos x → sin x   |   co-functions (cos, cot, csc) → minus sign',
    howItWorks: 'Plot y = sin x with its derivative y′ = cos x on [0, 2π]: where cos x > 0 (0→π/2 and 3π/2→2π) the sine curve rises; where cos x < 0 (π/2→3π/2) it falls. Differentiate sin four times to loop sin → cos → −sin → −cos → sin, and remember that every “co-” function (cos, cot, csc) carries a minus sign: cos x → −sin x, cot x → −csc²x, csc x → −csc x cot x. The non-co rules stay positive: sin x → cos x, tan x → sec²x, sec x → sec x tan x.',
    formulas: ['d/dx sin x = cos x', 'd/dx cos x = −sin x', 'd/dx tan x = sec²x', 'd/dx cot x = −csc²x', 'd/dx sec x = sec x tan x', 'd/dx csc x = −csc x cot x', 'Chain rule: d/dx sin(u) = u′ cos(u)'],
    watchOut: 'cos x gives −sin x (not +sin x), and sec x gives sec x tan x (not sec x cot x). With a chain rule, never forget the inner derivative u′: d/dx tan(x²) = 2x sec²(x²).',
  },
  {
    id: 'tech-phy-projectile-linearise', subject: 'Physics',
    title: 'Projectile “Two U Sins Gone” & Practical “Linearise It” Rule',
    pattern: 'T = 2u sinθ / g  ·  H = u² sin²θ / (2g)  ·  R = u² sin2θ / g   |   y ∝ xⁿ ⇒ plot y vs xⁿ',
    howItWorks: 'Recall projectile Time via “Two U Sins Gone” (2u sinθ / g); at 45°, sin(2θ) = sin 90° = 1 maximizes range. In practical labs, linearise curved laws so a straight line passes through (0,0): plot T² vs L (slope = 4π²/g), V vs I (slope = R), or F vs 1/r² (slope = Gm₁m₂).',
    formulas: ['g = 4π² / slope(T² vs L)', '72 km/h ÷ 3.6 = 20 m/s', 'Mirror: 1/f = 1/v + 1/u', 'Lens: 1/f = 1/v − 1/u'],
    watchOut: 'Use “Mirror Adds, Lens Loses” when comparing Cartesian mirror/lens sign forms.',
  },
];

import { X6_FORMULA_HOOKS, X6_FORMULA_TECHNIQUES } from '../expansions/expansionAllSections';
import { X7_FORMULA_HOOKS, X7_FORMULA_TECHNIQUES } from '../expansions/expansionAllSections2';
import { X8_FORMULA_HOOKS, X8_FORMULA_TECHNIQUES } from '../expansions/expansionAllSections3';
import { X9_FORMULA_HOOKS, X9_FORMULA_TECHNIQUES } from '../expansions/expansionAllSections4';
import { X10_FORMULA_HOOKS, X10_FORMULA_TECHNIQUES } from '../expansions/expansionAllSections5';
import { X11_FORMULA_HOOKS, X11_FORMULA_TECHNIQUES } from '../expansions/expansionAllSections6';
import { X12_FORMULA_HOOKS, X12_FORMULA_TECHNIQUES } from '../expansions/expansionAllSections7';
import { X13_FORMULA_HOOKS, X13_FORMULA_TECHNIQUES } from '../expansions/expansionAllSections8';
import { X14_FORMULA_HOOKS, X14_FORMULA_TECHNIQUES } from '../expansions/expansionAllSections9';
Object.assign(FORMULA_MEMORY_HOOKS, X6_FORMULA_HOOKS, X7_FORMULA_HOOKS, X8_FORMULA_HOOKS, X9_FORMULA_HOOKS, X10_FORMULA_HOOKS, X11_FORMULA_HOOKS, X12_FORMULA_HOOKS, X13_FORMULA_HOOKS, X14_FORMULA_HOOKS);
FORMULA_TECHNIQUES.push(...[...X6_FORMULA_TECHNIQUES, ...X7_FORMULA_TECHNIQUES, ...X8_FORMULA_TECHNIQUES, ...X9_FORMULA_TECHNIQUES, ...X10_FORMULA_TECHNIQUES, ...X11_FORMULA_TECHNIQUES, ...X12_FORMULA_TECHNIQUES, ...X13_FORMULA_TECHNIQUES, ...X14_FORMULA_TECHNIQUES].filter(x => !FORMULA_TECHNIQUES.some(y => y.id === x.id)));
import { X20_HOOKS, X20_TECHNIQUES } from '../expansions/expansionV1160Atlas';
Object.assign(FORMULA_MEMORY_HOOKS, X20_HOOKS);
FORMULA_TECHNIQUES.push(...X20_TECHNIQUES.filter(x => !FORMULA_TECHNIQUES.some(y => y.id === x.id)));
import { X21_HOOKS, X21_TECHNIQUES } from '../expansions/expansionV1161StudyPack';
Object.assign(FORMULA_MEMORY_HOOKS, X21_HOOKS);
FORMULA_TECHNIQUES.push(...X21_TECHNIQUES.filter(x => !FORMULA_TECHNIQUES.some(y => y.id === x.id)));
