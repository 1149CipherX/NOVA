import { X_FORMULAS } from '../expansions/expansion';
import { X2_FORMULAS } from '../expansions/expansion2';
import { X5_FORMULAS } from '../expansions/contentPack5';
import { SCALE25_FORMULAS } from '../expansions/expansion25Sci';
import { X7_FORMULAS } from '../expansions/expansionAllSections2';
import { X8_FORMULAS } from '../expansions/expansionAllSections3';
import { X9_FORMULAS } from '../expansions/expansionAllSections4';
import { X10_FORMULAS } from '../expansions/expansionAllSections5';
import { X11_FORMULAS } from '../expansions/expansionAllSections6';
import { X12_FORMULAS } from '../expansions/expansionAllSections7';
import { X13_FORMULAS } from '../expansions/expansionAllSections8';
import { X14_FORMULAS } from '../expansions/expansionAllSections9';
// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · FORMULA VAULT DATA
// ═════════════════════════════════════════════════════════════════════════════
// WHERE THIS APPEARS
//   • Formula Vault module → Browse (grouped by `s · t`) + all 3 arena modes
//   • Subjects module → Formulas tab (Math/Physics/CS vaults via FORMULA_MAP)
//   • Every count label ("N formulas") reads FORMULAS.length — never edit counts.
//
// ── ADD A FORMULA ───────────────────────────────────────────────────────────
// Append one line inside FORMULAS (group it near its topic for tidy browsing):
//   { s: 'Physics', t: 'Thermo', n: 'Ideal gas law', e: 'PV = nRT' },
//   s = subject bucket: 'Math' | 'Physics' | 'CS'
//       (to add a bucket, widen this union AND the filter row in
//        src/modules/StudyExtra.tsx → FormulaVault, plus FORMULA_MAP if you
//        want it inside a Subject vault)
//   t = topic label — new topics create new browse sections automatically
//   n = name/prompt shown in Recall mode
//   e = the formula text; if it contains '=', Apply mode hides the right side
//
// ARENA BEHAVIOUR (no extra work needed): wrong options are sampled from the
// SAME subject, so keep at least 4 formulas per subject for good distractors.
// Use Unicode (², ₀, θ, √, ≈) — it renders everywhere, no LaTeX pipeline.
// ═════════════════════════════════════════════════════════════════════════════

export interface Formula { s: 'Math' | 'Physics' | 'CS'; t: string; n: string; e: string }

// Core formula list across Mathematics, Physics and Computer Science;
// expansion files and the supplementary vault entries are merged below.
export const FORMULAS: Formula[] = [
  // ---- Math · Algebra ----
  { s: 'Math', t: 'Algebra', n: 'Quadratic roots', e: 'x = (−b ± √(b² − 4ac)) / 2a' },
  { s: 'Math', t: 'Algebra', n: 'Discriminant', e: 'D = b² − 4ac' },
  { s: 'Math', t: 'Algebra', n: 'Sum of roots', e: 'α + β = −b/a' },
  { s: 'Math', t: 'Algebra', n: 'Product of roots', e: 'αβ = c/a' },
  { s: 'Math', t: 'Algebra', n: '(a + b)²', e: 'a² + 2ab + b²' },
  { s: 'Math', t: 'Algebra', n: '(a − b)²', e: 'a² − 2ab + b²' },
  { s: 'Math', t: 'Algebra', n: 'a² − b²', e: '(a + b)(a − b)' },
  { s: 'Math', t: 'Algebra', n: '(a + b)³', e: 'a³ + 3a²b + 3ab² + b³' },
  { s: 'Math', t: 'Algebra', n: 'a³ + b³', e: '(a + b)(a² − ab + b²)' },
  { s: 'Math', t: 'Algebra', n: 'a³ − b³', e: '(a − b)(a² + ab + b²)' },
  { s: 'Math', t: 'Algebra', n: 'Arithmetic sequence', e: 'aₙ = a₁ + (n − 1)d' },
  { s: 'Math', t: 'Algebra', n: 'Arithmetic series', e: 'Sₙ = n/2 · (2a₁ + (n − 1)d)' },
  { s: 'Math', t: 'Algebra', n: 'Geometric sequence', e: 'aₙ = a₁ · rⁿ⁻¹' },
  { s: 'Math', t: 'Algebra', n: 'Geometric series', e: 'Sₙ = a₁(1 − rⁿ)/(1 − r)' },
  { s: 'Math', t: 'Algebra', n: 'Infinite geometric sum', e: 'S = a₁/(1 − r), |r| < 1' },
  { s: 'Math', t: 'Algebra', n: 'Arithmetic mean', e: 'AM = (a + b)/2' },
  { s: 'Math', t: 'Algebra', n: 'Geometric mean', e: 'GM = √(ab)' },
  { s: 'Math', t: 'Algebra', n: 'Harmonic mean', e: 'HM = 2ab/(a + b)' },
  { s: 'Math', t: 'Algebra', n: 'AM–GM inequality', e: 'AM ≥ GM ≥ HM' },
  { s: 'Math', t: 'Algebra', n: 'Binomial theorem', e: '(a + b)ⁿ = Σ C(n,r) aⁿ⁻ʳ bʳ' },
  { s: 'Math', t: 'Algebra', n: 'Combinations', e: 'C(n,r) = n! / (r!(n − r)!)' },
  { s: 'Math', t: 'Algebra', n: 'Permutations', e: 'P(n,r) = n!/(n − r)!' },
  { s: 'Math', t: 'Algebra', n: 'Log product rule', e: 'log(ab) = log a + log b' },
  { s: 'Math', t: 'Algebra', n: 'Log quotient rule', e: 'log(a/b) = log a − log b' },
  { s: 'Math', t: 'Algebra', n: 'Log power rule', e: 'log aⁿ = n log a' },
  { s: 'Math', t: 'Algebra', n: 'Change of base', e: 'logₐ b = ln b / ln a' },
  { s: 'Math', t: 'Algebra', n: 'Exponent product', e: 'aᵐ · aⁿ = aᵐ⁺ⁿ' },
  { s: 'Math', t: 'Algebra', n: 'Exponent power', e: '(aᵐ)ⁿ = aᵐⁿ' },
  { s: 'Math', t: 'Algebra', n: 'Negative exponent', e: 'a⁻ⁿ = 1/aⁿ' },
  { s: 'Math', t: 'Algebra', n: 'Fractional exponent', e: 'a^(m/n) = ⁿ√(aᵐ)' },
  // ---- Math · Trigonometry ----
  { s: 'Math', t: 'Trig', n: 'Pythagorean identity', e: 'sin²θ + cos²θ = 1' },
  { s: 'Math', t: 'Trig', n: 'Secant identity', e: '1 + tan²θ = sec²θ' },
  { s: 'Math', t: 'Trig', n: 'Cosecant identity', e: '1 + cot²θ = csc²θ' },
  { s: 'Math', t: 'Trig', n: 'sin(A + B)', e: 'sinA cosB + cosA sinB' },
  { s: 'Math', t: 'Trig', n: 'sin(A − B)', e: 'sinA cosB − cosA sinB' },
  { s: 'Math', t: 'Trig', n: 'cos(A + B)', e: 'cosA cosB − sinA sinB' },
  { s: 'Math', t: 'Trig', n: 'cos(A − B)', e: 'cosA cosB + sinA sinB' },
  { s: 'Math', t: 'Trig', n: 'tan(A + B)', e: '(tanA + tanB)/(1 − tanA tanB)' },
  { s: 'Math', t: 'Trig', n: 'sin 2θ', e: '2 sinθ cosθ' },
  { s: 'Math', t: 'Trig', n: 'cos 2θ', e: 'cos²θ − sin²θ' },
  { s: 'Math', t: 'Trig', n: 'cos 2θ (cos form)', e: '2cos²θ − 1' },
  { s: 'Math', t: 'Trig', n: 'cos 2θ (sin form)', e: '1 − 2sin²θ' },
  { s: 'Math', t: 'Trig', n: 'tan 2θ', e: '2tanθ/(1 − tan²θ)' },
  { s: 'Math', t: 'Trig', n: 'sin 3θ', e: '3sinθ − 4sin³θ' },
  { s: 'Math', t: 'Trig', n: 'cos 3θ', e: '4cos³θ − 3cosθ' },
  { s: 'Math', t: 'Trig', n: 'Half-angle sin', e: 'sin(θ/2) = ±√((1 − cosθ)/2)' },
  { s: 'Math', t: 'Trig', n: 'Half-angle cos', e: 'cos(θ/2) = ±√((1 + cosθ)/2)' },
  { s: 'Math', t: 'Trig', n: '2sinA cosB', e: 'sin(A + B) + sin(A − B)' },
  { s: 'Math', t: 'Trig', n: '2cosA cosB', e: 'cos(A + B) + cos(A − B)' },
  { s: 'Math', t: 'Trig', n: '2sinA sinB', e: 'cos(A − B) − cos(A + B)' },
  { s: 'Math', t: 'Trig', n: 'sinC + sinD', e: '2sin((C+D)/2)cos((C−D)/2)' },
  { s: 'Math', t: 'Trig', n: 'cosC + cosD', e: '2cos((C+D)/2)cos((C−D)/2)' },
  { s: 'Math', t: 'Trig', n: 'Law of sines', e: 'a/sinA = b/sinB = c/sinC' },
  { s: 'Math', t: 'Trig', n: 'Law of cosines', e: 'c² = a² + b² − 2ab cosC' },
  { s: 'Math', t: 'Trig', n: 'Triangle area (trig)', e: 'A = ½ab sinC' },
  { s: 'Math', t: 'Trig', n: 'Heron’s formula', e: 'A = √(s(s−a)(s−b)(s−c))' },
  { s: 'Math', t: 'Trig', n: 'Semi-perimeter', e: 's = (a + b + c)/2' },
  { s: 'Math', t: 'Trig', n: 'Arc length', e: 'l = rθ (radians)' },
  { s: 'Math', t: 'Trig', n: 'Sector area', e: 'A = ½r²θ' },
  { s: 'Math', t: 'Trig', n: 'Degrees → radians', e: 'rad = deg × π/180' },
  // ---- Math · Calculus ----
  { s: 'Math', t: 'Calculus', n: 'Power rule', e: 'd/dx xⁿ = n xⁿ⁻¹' },
  { s: 'Math', t: 'Calculus', n: 'd/dx sin x', e: 'cos x' },
  { s: 'Math', t: 'Calculus', n: 'd/dx cos x', e: '−sin x' },
  { s: 'Math', t: 'Calculus', n: 'd/dx tan x', e: 'sec²x' },
  { s: 'Math', t: 'Calculus', n: 'd/dx sec x', e: 'sec x tan x' },
  { s: 'Math', t: 'Calculus', n: 'd/dx cot x', e: '−csc²x' },
  { s: 'Math', t: 'Calculus', n: 'd/dx csc x', e: '−csc x cot x' },
  { s: 'Math', t: 'Calculus', n: 'd/dx eˣ', e: 'eˣ' },
  { s: 'Math', t: 'Calculus', n: 'd/dx aˣ', e: 'aˣ ln a' },
  { s: 'Math', t: 'Calculus', n: 'd/dx ln x', e: '1/x' },
  { s: 'Math', t: 'Calculus', n: 'd/dx arcsin x', e: '1/√(1 − x²)' },
  { s: 'Math', t: 'Calculus', n: 'd/dx arctan x', e: '1/(1 + x²)' },
  { s: 'Math', t: 'Calculus', n: 'Product rule', e: '(uv)′ = u′v + uv′' },
  { s: 'Math', t: 'Calculus', n: 'Quotient rule', e: '(u/v)′ = (u′v − uv′)/v²' },
  { s: 'Math', t: 'Calculus', n: 'Chain rule', e: 'dy/dx = (dy/du)(du/dx)' },
  { s: 'Math', t: 'Calculus', n: '∫ xⁿ dx', e: 'xⁿ⁺¹/(n + 1) + C' },
  { s: 'Math', t: 'Calculus', n: '∫ 1/x dx', e: 'ln|x| + C' },
  { s: 'Math', t: 'Calculus', n: '∫ eˣ dx', e: 'eˣ + C' },
  { s: 'Math', t: 'Calculus', n: '∫ sin x dx', e: '−cos x + C' },
  { s: 'Math', t: 'Calculus', n: '∫ cos x dx', e: 'sin x + C' },
  { s: 'Math', t: 'Calculus', n: '∫ sec²x dx', e: 'tan x + C' },
  { s: 'Math', t: 'Calculus', n: '∫ tan x dx', e: 'ln|sec x| + C' },
  { s: 'Math', t: 'Calculus', n: 'Integration by parts', e: '∫u dv = uv − ∫v du' },
  { s: 'Math', t: 'Calculus', n: '∫ dx/(1+x²)', e: 'arctan x + C' },
  { s: 'Math', t: 'Calculus', n: 'Fundamental theorem', e: '∫ₐᵇ f′(x)dx = f(b) − f(a)' },
  { s: 'Math', t: 'Calculus', n: 'Limit definition', e: 'f′(x) = lim h→0 (f(x+h) − f(x))/h' },
  { s: 'Math', t: 'Calculus', n: 'Famous limit', e: 'lim x→0 sin x/x = 1' },
  { s: 'Math', t: 'Calculus', n: 'e limit', e: 'lim x→0 (1 + x)^(1/x) = e' },
  { s: 'Math', t: 'Calculus', n: 'Trapezoidal rule', e: '∫ ≈ h/2 [y₀ + 2(y₁+…+yₙ₋₁) + yₙ]' },
  { s: 'Math', t: 'Calculus', n: 'Simpson’s rule', e: '∫ ≈ h/3 [y₀ + 4Σodd + 2Σeven + yₙ]' },
  // ---- Math · Analytic geometry ----
  { s: 'Math', t: 'Analytic', n: 'Distance formula', e: 'd = √((x₂−x₁)² + (y₂−y₁)²)' },
  { s: 'Math', t: 'Analytic', n: 'Midpoint', e: 'M = ((x₁+x₂)/2, (y₁+y₂)/2)' },
  { s: 'Math', t: 'Analytic', n: 'Slope', e: 'm = (y₂ − y₁)/(x₂ − x₁)' },
  { s: 'Math', t: 'Analytic', n: 'Slope-intercept line', e: 'y = mx + c' },
  { s: 'Math', t: 'Analytic', n: 'Point-slope line', e: 'y − y₁ = m(x − x₁)' },
  { s: 'Math', t: 'Analytic', n: 'Two-point line', e: '(y−y₁)/(y₂−y₁) = (x−x₁)/(x₂−x₁)' },
  { s: 'Math', t: 'Analytic', n: 'Parallel condition', e: 'm₁ = m₂' },
  { s: 'Math', t: 'Analytic', n: 'Perpendicular condition', e: 'm₁ · m₂ = −1' },
  { s: 'Math', t: 'Analytic', n: 'Point–line distance', e: 'd = |ax₁ + by₁ + c|/√(a² + b²)' },
  { s: 'Math', t: 'Analytic', n: 'Circle (centre h,k)', e: '(x−h)² + (y−k)² = r²' },
  { s: 'Math', t: 'Analytic', n: 'General circle', e: 'x² + y² + 2gx + 2fy + c = 0' },
  { s: 'Math', t: 'Analytic', n: 'Parabola (standard)', e: 'y² = 4ax, focus (a,0)' },
  { s: 'Math', t: 'Analytic', n: 'Ellipse (standard)', e: 'x²/a² + y²/b² = 1' },
  { s: 'Math', t: 'Analytic', n: 'Ellipse focal relation', e: 'c² = a² − b²' },
  { s: 'Math', t: 'Analytic', n: 'Hyperbola (standard)', e: 'x²/a² − y²/b² = 1' },
  { s: 'Math', t: 'Analytic', n: 'Hyperbola focal relation', e: 'c² = a² + b²' },
  { s: 'Math', t: 'Analytic', n: 'Eccentricity', e: 'e = c/a' },
  // ---- Math · Vectors ----
  { s: 'Math', t: 'Vectors', n: 'Magnitude', e: '|a| = √(a₁² + a₂² + a₃²)' },
  { s: 'Math', t: 'Vectors', n: 'Dot product', e: 'a·b = a₁b₁ + a₂b₂ + a₃b₃' },
  { s: 'Math', t: 'Vectors', n: 'Dot (geometric)', e: 'a·b = |a||b|cosθ' },
  { s: 'Math', t: 'Vectors', n: 'Angle between vectors', e: 'cosθ = (a·b)/(|a||b|)' },
  { s: 'Math', t: 'Vectors', n: 'Cross magnitude', e: '|a×b| = |a||b|sinθ' },
  { s: 'Math', t: 'Vectors', n: 'Unit vector', e: 'â = a/|a|' },
  { s: 'Math', t: 'Vectors', n: 'Scalar projection', e: 'comp = (a·b)/|b|' },
  { s: 'Math', t: 'Vectors', n: 'i × j', e: 'k (cyclic)' },
  { s: 'Math', t: 'Vectors', n: 'Parallelogram area', e: 'A = |a × b|' },
  { s: 'Math', t: 'Vectors', n: 'Scalar triple product', e: 'V = |a·(b × c)|' },
  // ---- Math · Mensuration ----
  { s: 'Math', t: 'Mensuration', n: 'Circle area', e: 'A = πr²' },
  { s: 'Math', t: 'Mensuration', n: 'Circumference', e: 'C = 2πr' },
  { s: 'Math', t: 'Mensuration', n: 'Sphere volume', e: 'V = (4/3)πr³' },
  { s: 'Math', t: 'Mensuration', n: 'Sphere surface', e: 'A = 4πr²' },
  { s: 'Math', t: 'Mensuration', n: 'Cylinder volume', e: 'V = πr²h' },
  { s: 'Math', t: 'Mensuration', n: 'Cylinder curved area', e: 'A = 2πrh' },
  { s: 'Math', t: 'Mensuration', n: 'Cone volume', e: 'V = (1/3)πr²h' },
  { s: 'Math', t: 'Mensuration', n: 'Cone slant', e: 'l = √(r² + h²)' },
  { s: 'Math', t: 'Mensuration', n: 'Cone curved area', e: 'A = πrl' },
  { s: 'Math', t: 'Mensuration', n: 'Trapezium area', e: 'A = ½(a + b)h' },
  // ---- Physics · Electrostatics ----
  { s: 'Physics', t: 'Electrostatics', n: 'Coulomb’s law', e: 'F = kq₁q₂/r²' },
  { s: 'Physics', t: 'Electrostatics', n: 'Coulomb constant', e: 'k = 1/(4πε₀) ≈ 9×10⁹' },
  { s: 'Physics', t: 'Electrostatics', n: 'Electric field', e: 'E = F/q' },
  { s: 'Physics', t: 'Electrostatics', n: 'Point-charge field', e: 'E = kq/r²' },
  { s: 'Physics', t: 'Electrostatics', n: 'Potential', e: 'V = W/q' },
  { s: 'Physics', t: 'Electrostatics', n: 'Point-charge potential', e: 'V = kq/r' },
  { s: 'Physics', t: 'Electrostatics', n: 'Uniform field', e: 'E = V/d' },
  { s: 'Physics', t: 'Electrostatics', n: 'Capacitance', e: 'C = Q/V' },
  { s: 'Physics', t: 'Electrostatics', n: 'Parallel-plate C', e: 'C = ε₀εᵣA/d' },
  { s: 'Physics', t: 'Electrostatics', n: 'Capacitors in series', e: '1/C = 1/C₁ + 1/C₂ + …' },
  { s: 'Physics', t: 'Electrostatics', n: 'Capacitors in parallel', e: 'C = C₁ + C₂ + …' },
  { s: 'Physics', t: 'Electrostatics', n: 'Energy in capacitor', e: 'U = ½CV² = Q²/2C' },
  // ---- Physics · Current ----
  { s: 'Physics', t: 'Current', n: 'Ohm’s law', e: 'V = IR' },
  { s: 'Physics', t: 'Current', n: 'Current', e: 'I = Q/t' },
  { s: 'Physics', t: 'Current', n: 'Resistance (resistivity)', e: 'R = ρL/A' },
  { s: 'Physics', t: 'Current', n: 'Series resistance', e: 'R = R₁ + R₂ + …' },
  { s: 'Physics', t: 'Current', n: 'Parallel resistance', e: '1/R = 1/R₁ + 1/R₂ + …' },
  { s: 'Physics', t: 'Current', n: 'Electric power', e: 'P = VI = I²R = V²/R' },
  { s: 'Physics', t: 'Current', n: 'Joule heating', e: 'H = I²Rt' },
  { s: 'Physics', t: 'Current', n: 'Terminal voltage', e: 'V = E − Ir' },
  { s: 'Physics', t: 'Current', n: 'Wheatstone balance', e: 'R₁/R₂ = R₃/R₄' },
  { s: 'Physics', t: 'Current', n: 'Temperature coefficient', e: 'Rₜ = R₀(1 + αΔT)' },
  { s: 'Physics', t: 'Current', n: 'Drift current', e: 'I = nAve' },
  // ---- Physics · Magnetism & EMI ----
  { s: 'Physics', t: 'Magnetism', n: 'Force on charge', e: 'F = qvB sinθ' },
  { s: 'Physics', t: 'Magnetism', n: 'Force on wire', e: 'F = BIL sinθ' },
  { s: 'Physics', t: 'Magnetism', n: 'Torque on coil', e: 'τ = NIAB sinθ' },
  { s: 'Physics', t: 'Magnetism', n: 'Solenoid field', e: 'B = μ₀nI' },
  { s: 'Physics', t: 'Magnetism', n: 'Circular orbit radius', e: 'r = mv/(qB)' },
  { s: 'Physics', t: 'Magnetism', n: 'e/m (Thomson)', e: 'e/m = E/(B²r)' },
  { s: 'Physics', t: 'EMI', n: 'Magnetic flux', e: 'Φ = BA cosθ' },
  { s: 'Physics', t: 'EMI', n: 'Faraday’s law', e: 'emf = −N ΔΦ/Δt' },
  { s: 'Physics', t: 'EMI', n: 'Motional emf', e: 'emf = Bℓv' },
  { s: 'Physics', t: 'EMI', n: 'Self induction', e: 'emf = −L ΔI/Δt' },
  { s: 'Physics', t: 'EMI', n: 'Inductor energy', e: 'U = ½LI²' },
  { s: 'Physics', t: 'EMI', n: 'Mutual induction', e: 'emf₂ = −M ΔI₁/Δt' },
  { s: 'Physics', t: 'EMI', n: 'Transformer ratio', e: 'Vs/Vp = Ns/Np' },
  { s: 'Physics', t: 'EMI', n: 'Ideal transformer power', e: 'VpIp = VsIs' },
  // ---- Physics · AC & waves ----
  { s: 'Physics', t: 'AC', n: 'RMS voltage', e: 'Vrms = V₀/√2' },
  { s: 'Physics', t: 'AC', n: 'RMS current', e: 'Irms = I₀/√2' },
  { s: 'Physics', t: 'AC', n: 'Capacitive reactance', e: 'Xc = 1/(2πfC)' },
  { s: 'Physics', t: 'AC', n: 'Inductive reactance', e: 'XL = 2πfL' },
  { s: 'Physics', t: 'AC', n: 'Impedance (RLC)', e: 'Z = √(R² + (XL − Xc)²)' },
  { s: 'Physics', t: 'AC', n: 'Resonant frequency', e: 'f = 1/(2π√(LC))' },
  { s: 'Physics', t: 'AC', n: 'Average AC power', e: 'P = Vrms·Irms·cosφ' },
  { s: 'Physics', t: 'Waves', n: 'Wave speed', e: 'v = fλ' },
  { s: 'Physics', t: 'Waves', n: 'Period', e: 'T = 1/f' },
  { s: 'Physics', t: 'Waves', n: 'EM wave speed', e: 'c = 1/√(μ₀ε₀) = 3×10⁸ m/s' },
  { s: 'Physics', t: 'Waves', n: 'Double-slit fringes', e: 'y = mλL/d' },
  { s: 'Physics', t: 'Waves', n: 'Diffraction grating', e: 'd sinθ = mλ' },
  { s: 'Physics', t: 'Waves', n: 'Bragg’s law', e: '2d sinθ = mλ' },
  { s: 'Physics', t: 'Waves', n: 'Malus’s law', e: 'I = I₀cos²θ' },
  { s: 'Physics', t: 'Waves', n: 'Brewster angle', e: 'tanθp = n' },
  { s: 'Physics', t: 'Waves', n: 'Michelson shift', e: 'd = mλ/2' },
  // ---- Physics · Modern ----
  { s: 'Physics', t: 'Modern', n: 'Photon energy', e: 'E = hf = hc/λ' },
  { s: 'Physics', t: 'Modern', n: 'Photoelectric equation', e: 'hf = φ + KEmax' },
  { s: 'Physics', t: 'Modern', n: 'Threshold frequency', e: 'f₀ = φ/h' },
  { s: 'Physics', t: 'Modern', n: 'Stopping potential', e: 'eV₀ = KEmax' },
  { s: 'Physics', t: 'Modern', n: 'Compton shift', e: 'Δλ = (h/m₀c)(1 − cosθ)' },
  { s: 'Physics', t: 'Modern', n: 'de Broglie wavelength', e: 'λ = h/p' },
  { s: 'Physics', t: 'Modern', n: 'Mass–energy', e: 'E = mc²' },
  { s: 'Physics', t: 'Modern', n: 'Mass defect energy', e: 'E = Δm × 931.5 MeV/u' },
  { s: 'Physics', t: 'Modern', n: 'Radioactive decay', e: 'N = N₀e^(−λt)' },
  { s: 'Physics', t: 'Modern', n: 'Half-life', e: 'T½ = ln2/λ ≈ 0.693/λ' },
  { s: 'Physics', t: 'Modern', n: 'Activity', e: 'A = λN' },
  { s: 'Physics', t: 'Modern', n: 'Hydrogen levels', e: 'Eₙ = −13.6/n² eV' },
  { s: 'Physics', t: 'Modern', n: 'Bohr radius (nth)', e: 'rₙ = 0.529n² Å' },
  { s: 'Physics', t: 'Modern', n: 'Pair production minimum', e: 'E ≥ 1.02 MeV' },
  { s: 'Physics', t: 'Modern', n: 'X-ray minimum λ', e: 'λmin = hc/(eV)' },
  { s: 'Physics', t: 'Modern', n: 'Time dilation', e: 't = t₀/√(1 − v²/c²)' },
  { s: 'Physics', t: 'Modern', n: 'Length contraction', e: 'L = L₀√(1 − v²/c²)' },
  // ---- Physics · SHM & misc ----
  { s: 'Physics', t: 'SHM', n: 'SHM acceleration', e: 'a = −ω²x' },
  { s: 'Physics', t: 'SHM', n: 'Mass–spring period', e: 'T = 2π√(m/k)' },
  { s: 'Physics', t: 'SHM', n: 'Pendulum period', e: 'T = 2π√(l/g)' },
  { s: 'Physics', t: 'SHM', n: 'SHM velocity', e: 'v = ω√(A² − x²)' },
  { s: 'Physics', t: 'SHM', n: 'Doppler (sound)', e: 'f′ = f(v ± v₀)/(v ∓ vs)' },
  { s: 'Physics', t: 'SHM', n: 'Intensity level', e: 'β = 10 log(I/I₀) dB' },
  // ---- CS ----
  { s: 'CS', t: 'Number systems', n: 'Binary place values', e: '… 2³ 2² 2¹ 2⁰' },
  { s: 'CS', t: 'Number systems', n: 'Bits in n values', e: 'bits = ⌈log₂ n⌉' },
  { s: 'CS', t: 'Number systems', n: '1 KiB', e: '1024 bytes = 2¹⁰' },
  { s: 'CS', t: 'Number systems', n: '1 MiB', e: '2²⁰ bytes' },
  { s: 'CS', t: 'Number systems', n: 'Two’s complement', e: 'invert bits, then add 1' },
  { s: 'CS', t: 'Number systems', n: 'Hex digit', e: '4 bits per hex digit' },
  { s: 'CS', t: 'Logic', n: 'De Morgan (AND)', e: 'NOT(A·B) = Ā + B̄' },
  { s: 'CS', t: 'Logic', n: 'De Morgan (OR)', e: 'NOT(A+B) = Ā·B' },
  { s: 'CS', t: 'Logic', n: 'XOR', e: 'A⊕B = A·B̄ + Ā·B' },
  { s: 'CS', t: 'Logic', n: 'Distributive', e: 'A·(B+C) = A·B + A·C' },
  { s: 'CS', t: 'Logic', n: 'Absorption', e: 'A + A·B = A' },
  { s: 'CS', t: 'Logic', n: 'Complement', e: 'A + Ā = 1, A·Ā = 0' },
  { s: 'CS', t: 'Logic', n: 'Half adder sum', e: 'S = A ⊕ B' },
  { s: 'CS', t: 'Logic', n: 'Half adder carry', e: 'C = A · B' },
  { s: 'CS', t: 'Databases', n: 'Degree of relation', e: 'number of attributes' },
  { s: 'CS', t: 'Databases', n: 'Cardinality', e: 'number of tuples' },
  { s: 'CS', t: 'Databases', n: 'Selection', e: 'σ condition (R)' },
  { s: 'CS', t: 'Databases', n: 'Projection', e: 'π attributes (R)' },
  { s: 'CS', t: 'Databases', n: 'Cartesian size', e: '|R × S| = |R| · |S|' },
  { s: 'CS', t: 'Networks', n: 'Hosts per subnet', e: '2^(32−prefix) − 2' },
  { s: 'CS', t: 'Networks', n: 'Nyquist rate', e: 'C = 2B log₂ L' },
  { s: 'CS', t: 'Networks', n: 'Shannon capacity', e: 'C = B log₂(1 + S/N)' },
  { s: 'CS', t: 'Networks', n: 'Propagation delay', e: 'd/v' },
  { s: 'CS', t: 'Networks', n: 'Transmission time', e: 'message size / bandwidth' },
  { s: 'CS', t: 'Networks', n: 'Simplex vs duplex', e: 'one-way vs both ways' },
  { s: 'CS', t: 'Complexity', n: 'Binary search', e: 'O(log n)' },
  { s: 'CS', t: 'Complexity', n: 'Bubble sort (worst)', e: 'O(n²)' },
  { s: 'CS', t: 'Complexity', n: 'Merge sort', e: 'O(n log n)' },
  { s: 'CS', t: 'Complexity', n: 'Linear search', e: 'O(n)' },
  { s: 'CS', t: 'Complexity', n: 'Hash lookup (average)', e: 'O(1)' },
];
FORMULAS.push(...X_FORMULAS.filter(x => !FORMULAS.some(y => y.n.toLowerCase() === x.n.toLowerCase() || y.e === x.e)));

FORMULAS.push(...X2_FORMULAS.filter(x => !FORMULAS.some(y => y.n.toLowerCase() === x.n.toLowerCase() || y.e === x.e)));


// Supplementary formula entries added for broader revision. Verify the exact
// notation and syllabus relevance against the prescribed textbook.
const VAULT_EXTRA: Formula[] = [
  { s: 'Math', t: 'Probability & Statistics', n: 'Complement probability', e: 'P(Aᶜ) = 1 − P(A)' },
  { s: 'Math', t: 'Probability & Statistics', n: 'Addition rule (disjoint)', e: 'P(A ∪ B) = P(A) + P(B)' },
  { s: 'Math', t: 'Probability & Statistics', n: 'Conditional probability', e: 'P(A|B) = P(A ∩ B)/P(B)' },
  { s: 'Math', t: 'Probability & Statistics', n: 'Mean of grouped data', e: 'x̄ = Σfx/Σf' },
  { s: 'Math', t: 'Probability & Statistics', n: 'Population variance', e: 'σ² = Σ(x − μ)²/N' },
  { s: 'Math', t: 'Probability & Statistics', n: 'Population standard deviation', e: 'σ = √(Σ(x − μ)²/N)' },
  { s: 'Math', t: 'Probability & Statistics', n: 'Coefficient of variation', e: 'CV = (σ/μ) × 100%' },
  { s: 'Math', t: 'Probability & Statistics', n: 'Bayes theorem', e: 'P(A|B) = P(B|A)P(A)/P(B)' },
  { s: 'Physics', t: 'Mechanics', n: 'Momentum', e: 'p = mv' },
  { s: 'Physics', t: 'Mechanics', n: 'Impulse', e: 'J = FΔt = Δp' },
  { s: 'Physics', t: 'Mechanics', n: 'Kinetic energy', e: 'KE = ½mv²' },
  { s: 'Physics', t: 'Mechanics', n: 'Gravitational potential energy', e: 'U = mgh' },
  { s: 'Physics', t: 'Mechanics', n: 'Work by constant force', e: 'W = Fs cosθ' },
  { s: 'Physics', t: 'Thermal', n: 'Heat energy', e: 'Q = mcΔT' },
  { s: 'Physics', t: 'Thermal', n: 'Latent heat', e: 'Q = mL' },
  { s: 'CS', t: 'Data representation', n: 'Unsigned n-bit range', e: '0 to 2ⁿ − 1' },
  { s: 'CS', t: 'Data representation', n: 'Signed two’s-complement range', e: '−2ⁿ⁻¹ to 2ⁿ⁻¹ − 1' },
  { s: 'CS', t: 'Data representation', n: 'Decimal to binary place value', e: 'N = Σ bᵢ2ⁱ' },
  { s: 'CS', t: 'Networks', n: 'Data transfer time', e: 't = data size / data rate' },
  { s: 'CS', t: 'Networks', n: 'Bandwidth-delay product', e: 'BDP = bandwidth × RTT' },
];
const pushFormulasUnique = (batch: Formula[]) => {
  for (const x of batch) {
    const nl = x.n.toLowerCase().trim();
    const el = x.e.replace(/\s+/g, '').toLowerCase();
    if (!FORMULAS.some(y => y.n.toLowerCase().trim() === nl || y.e.replace(/\s+/g, '').toLowerCase() === el)) {
      FORMULAS.push(x);
    }
  }
};
pushFormulasUnique(VAULT_EXTRA);
pushFormulasUnique(X5_FORMULAS);
pushFormulasUnique([...SCALE25_FORMULAS, ...X7_FORMULAS, ...X8_FORMULAS, ...X9_FORMULAS, ...X10_FORMULAS, ...X11_FORMULAS, ...X12_FORMULAS, ...X13_FORMULAS, ...X14_FORMULAS]);

export interface PhysicalConstant {
  name: string;
  symbol: string;
  value: string;
}

export const PHYSICS_CONSTANTS: PhysicalConstant[] = [
  { name: 'Acceleration due to gravity', symbol: 'g', value: '9.8 m/s²' },
  { name: 'Universal gravitational constant', symbol: 'G', value: '6.67 × 10⁻¹¹ N·m²/kg²' },
  { name: 'Speed of light in vacuum', symbol: 'c', value: '3 × 10⁸ m/s' },
  { name: 'Planck’s constant', symbol: 'h', value: '6.63 × 10⁻³⁴ J·s' },
  { name: 'Elementary charge', symbol: 'e', value: '1.6 × 10⁻¹⁹ C' },
  { name: 'Electron mass', symbol: 'm_e', value: '9.11 × 10⁻³¹ kg' },
  { name: 'Proton mass', symbol: 'm_p', value: '1.67 × 10⁻²⁷ kg' },
  { name: 'Coulomb’s constant', symbol: 'k', value: '9 × 10⁹ N·m²/C²' },
  { name: 'Permittivity of free space', symbol: 'ε₀', value: '8.85 × 10⁻¹² F/m' },
  { name: 'Permeability of free space', symbol: 'μ₀', value: '4π × 10⁻⁷ T·m/A' },
  { name: 'Universal gas constant', symbol: 'R', value: '8.31 J/(mol·K)' },
  { name: 'Avogadro’s number', symbol: 'N_A', value: '6.02 × 10²³ /mol' },
  { name: 'Boltzmann constant', symbol: 'k_B', value: '1.38 × 10⁻²³ J/K' },
  { name: 'Stefan–Boltzmann constant', symbol: 'σ', value: '5.67 × 10⁻⁸ W/(m²·K⁴)' },
];

// Complete FBISE HSSC-II chapter additions (More.txt Physics Units 15–25 + Solids/Electronics/Cosmology/Climate + Math Ch 1–7)
const MORE_TXT_FORMULAS: Formula[] = [
  // Physics Unit 15–19 additions
  { s: 'Physics', t: 'Gravitation', n: 'Gravity at height h (h≪R)', e: 'g_h = g(1 − 2h/R)' },
  { s: 'Physics', t: 'Gravitation', n: 'Gravity at depth d', e: 'g_d = g(1 − d/R)' },
  { s: 'Physics', t: 'Gravitation', n: 'Kepler’s third law', e: 'T² = (4π²/GM) r³' },
  { s: 'Physics', t: 'Thermo', n: 'Isothermal gas work', e: 'W = nRT ln(V₂/V₁)' },
  { s: 'Physics', t: 'Thermo', n: 'Adiabatic curve', e: 'PV^γ = constant' },
  { s: 'Physics', t: 'Thermo', n: 'Carnot efficiency', e: 'η = 1 − T_C/T_H' },
  { s: 'Physics', t: 'Thermo', n: 'Linear thermal expansion', e: 'α = ΔL / (L ΔT)' },
  { s: 'Physics', t: 'Waves', n: 'String wave speed', e: 'v = √(T/m)' },
  { s: 'Physics', t: 'Waves', n: 'Closed pipe harmonics (odd n)', e: 'f_n = nv / (4L)' },
  { s: 'Physics', t: 'Waves', n: 'Open pipe / string harmonics', e: 'f_n = nv / (2L)' },
  { s: 'Physics', t: 'Optics', n: 'Mirror formula', e: '1/f = 1/v + 1/u' },
  { s: 'Physics', t: 'Optics', n: 'Lens maker’s formula', e: '1/f = (n − 1)(1/R₁ − 1/R₂)' },
  { s: 'Physics', t: 'Optics', n: 'Optical lens power (D)', e: 'P = 1/f (m)' },
  { s: 'Physics', t: 'Optics', n: 'Critical angle', e: 'sin θ_c = 1/n' },
  { s: 'Physics', t: 'Optics', n: 'Single-slit minima', e: 'a sin θ = nλ' },
  // Physics Unit 20–25 additions
  { s: 'Physics', t: 'Electrostatics', n: 'Gauss’s flux law', e: 'Φ = EA cosθ = q/ε₀' },
  { s: 'Physics', t: 'Electrostatics', n: 'Conductor surface field', e: 'E = σ/ε₀' },
  { s: 'Physics', t: 'Current', n: 'Kirchhoff’s junction rule', e: 'ΣI_in = ΣI_out' },
  { s: 'Physics', t: 'Current', n: 'Kirchhoff’s loop rule', e: 'Σε = ΣIR' },
  { s: 'Physics', t: 'Magnetism', n: 'Straight-wire magnetic field', e: 'B = μ₀I/(2πr)' },
  { s: 'Physics', t: 'Magnetism', n: 'Circular-loop centre field', e: 'B = μ₀NI/(2r)' },
  { s: 'Physics', t: 'EMI', n: 'AC generator peak emf', e: 'ε₀ = NBAω' },
  { s: 'Physics', t: 'AC', n: 'RLC phase angle', e: 'tanφ = (XL − Xc)/R' },
  { s: 'Physics', t: 'Modern', n: 'Rydberg spectral formula', e: '1/λ = R(1/n₁² − 1/n₂²)' },
  { s: 'Physics', t: 'Modern', n: 'Nuclear radius', e: 'R = R₀ A^(1/3)' },
  // New NBF 2026–27 Physics Units: Physics of Solids, Electronics, Cosmology, Earth's Climate
  { s: 'Physics', t: 'Physics of Solids', n: 'Tensile stress', e: 'σ = F/A' },
  { s: 'Physics', t: 'Physics of Solids', n: 'Tensile strain', e: 'ε = ΔL/L₀' },
  { s: 'Physics', t: 'Physics of Solids', n: 'Young’s modulus', e: 'Y = FL/(A ΔL)' },
  { s: 'Physics', t: 'Physics of Solids', n: 'Bulk modulus', e: 'K = −P/(ΔV/V)' },
  { s: 'Physics', t: 'Physics of Solids', n: 'Poisson’s ratio', e: 'ν = −ε_lat / ε_long' },
  { s: 'Physics', t: 'Physics of Solids', n: 'Volumetric strain (uniaxial)', e: 'εᵥ = ε(1 − 2ν)' },
  { s: 'Physics', t: 'Physics of Solids', n: 'Strain energy density', e: 'u = ½σε' },
  { s: 'Physics', t: 'Physics of Solids', n: 'Material rod spring stiffness', e: 'k = YA/L' },
  { s: 'Physics', t: 'Electronics', n: 'BJT emitter current law', e: 'I_E = I_B + I_C' },
  { s: 'Physics', t: 'Electronics', n: 'Transistor DC gain (beta)', e: 'β = I_C / I_B' },
  { s: 'Physics', t: 'Electronics', n: 'Transistor alpha ratio', e: 'α = I_C / I_E = β/(β + 1)' },
  { s: 'Physics', t: 'Electronics', n: 'Potential divider output', e: 'V_out = [R₂/(R₁+R₂)] V_in' },
  { s: 'Physics', t: 'Electronics', n: 'Inverting op-amp gain', e: 'V_out = −(R_f/R_in) V_in' },
  { s: 'Physics', t: 'Cosmology', n: 'Hubble’s expansion law', e: 'v_rec = H₀ d' },
  { s: 'Physics', t: 'Cosmology', n: 'Critical density of universe', e: 'ρ_c = 3H²/(8πG)' },
  { s: 'Physics', t: 'Cosmology', n: 'Cosmological redshift', e: '1 + z = R(t_obs)/R(t_em)' },
  { s: 'Physics', t: 'Cosmology', n: 'Luminosity distance flux', e: 'F = L/(4π d_L²)' },
  { s: 'Physics', t: 'Earth’s Climate', n: 'Planetary solar absorption', e: 'Energy_in = (1 − α) S πR²' },
  { s: 'Physics', t: 'Earth’s Climate', n: 'Planetary thermal emission', e: 'Energy_out = 4πR² σ T⁴' },
  { s: 'Physics', t: 'Earth’s Climate', n: 'Surface heat balance', e: 'R_n = LE + H + G' },
  { s: 'Physics', t: 'Earth’s Climate', n: 'Coriolis deflection force', e: 'F_c = 2m ω v sinφ' },
  // Math Ch 1–7 completeness additions
  { s: 'Math', t: 'Calculus', n: 'Power limit theorem', e: 'lim x→a (xⁿ − aⁿ)/(x − a) = n aⁿ⁻¹' },
  { s: 'Math', t: 'Calculus', n: 'Cosine zero limit', e: 'lim x→0 (1 − cos x)/x = 0' },
  { s: 'Math', t: 'Calculus', n: 'Exponential zero limit', e: 'lim x→0 (eˣ − 1)/x = 1' },
  { s: 'Math', t: 'Calculus', n: 'General exponential limit', e: 'lim x→0 (aˣ − 1)/x = ln a' },
  { s: 'Math', t: 'Calculus', n: 'Logarithmic zero limit', e: 'lim x→0 ln(1 + x)/x = 1' },
  { s: 'Math', t: 'Calculus', n: 'd/dx arccos x', e: '−1/√(1 − x²)' },
  { s: 'Math', t: 'Calculus', n: '∫ aˣ dx', e: 'aˣ/ln a + C' },
  { s: 'Math', t: 'Calculus', n: '∫ csc²x dx', e: '−cot x + C' },
  { s: 'Math', t: 'Calculus', n: '∫ sec x tan x dx', e: 'sec x + C' },
  { s: 'Math', t: 'Calculus', n: '∫ cot x dx', e: 'ln|sin x| + C' },
  { s: 'Math', t: 'Calculus', n: '∫ dx/√(1 − x²)', e: 'sin⁻¹x + C' },
  { s: 'Math', t: 'Analytic', n: 'Latus rectum (Parabola)', e: '4a' },
  { s: 'Math', t: 'Analytic', n: 'Latus rectum (Ellipse / Hyperbola)', e: '2b² / a' },
  { s: 'Math', t: 'Algebra', n: 'Linear programming objective', e: 'Optimize Z = ax + by at corner vertices' },
  { s: 'Math', t: 'Vectors', n: 'Vector projection', e: 'Proj_B A = ((A·B)/|B|²) B' },
  { s: 'Math', t: 'Probability & Statistics', n: 'General probability addition', e: 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)' },
];
pushFormulasUnique(MORE_TXT_FORMULAS);
import { X16_FORMULAS } from '../expansions/expansionV1151RichData';
import { X18_FORMULAS } from '../expansions/expansionV1153RichData';
pushFormulasUnique([...X16_FORMULAS, ...X18_FORMULAS]);

// Enforce strict Class 12 ICS (HSSC-II NBF New Syllabus) formula scope:
// removes Class 6–11 mensuration/vectors/probability/mechanics and old-course optics/solids/electronics.
{
  const DROP_FORMULA_TOPICS: Record<string, RegExp> = {
    Math: /^(Mensuration|Vectors|Vectors & Matrices|Probability|Probability & Statistics|Algebra)$/i,
    Physics: /^(Mechanics|Thermal|Optics|Current|Magnetism|Physics of Solids|Electronics|Magnetic Induction|Electromagnetism|Relativity)$/i,
    CS: /^(Graphics)$/i,
  };
  const DROP_FORMULA_TEXT: Record<string, RegExp> = {
    Math: /\b(vector|dot product|cross product|scalar triple|matrix|matrices|determinant|cramer|probability|bayes|binomial|permutation|combination|arithmetic sequence|arithmetic series|geometric sequence|geometric series|harmonic mean|quadratic|discriminant|log product|log quotient|exponent product|sphere volume|cone volume|cylinder volume|trapezium|linear programming)\b/i,
    Physics: /\b(ohm|wheatstone|kirchhoff|resistor|resistivity|solenoid|toroid|mirror|lens maker|critical angle|young.?s modulus|bulk modulus|poisson|transistor|op-amp|op amp|potential divider|bohr|rydberg|time dilation|length contraction|kinetic energy|momentum|impulse|latent heat)\b/i,
    CS: /\b(color depth|colour depth|pixel|turbo c|ms access)\b/i,
  };
  for (let i = FORMULAS.length - 1; i >= 0; i--) {
    const f = FORMULAS[i];
    if (DROP_FORMULA_TOPICS[f.s]?.test(f.t) || DROP_FORMULA_TEXT[f.s]?.test(`${f.n} ${f.e}`)) {
      FORMULAS.splice(i, 1);
    }
  }
}

// Wave 19 formula additions are appended after the legacy-class filter so the
// HSSC-II electromagnetism and calculus entries are retained deliberately.
import { X19_FORMULAS } from '../expansions/expansionV1154Nexus';
pushFormulasUnique(X19_FORMULAS);
import { X20_FORMULAS } from '../expansions/expansionV1160Atlas';
pushFormulasUnique(X20_FORMULAS);
import { X21_FORMULAS } from '../expansions/expansionV1161StudyPack';
pushFormulasUnique(X21_FORMULAS);
