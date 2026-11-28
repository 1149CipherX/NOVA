// NOVA HSSC-II ICS Sciences Booster (Computer Science, Physics, Mathematics).
// Original FBISE exam-oriented practice items and numerical conceptual checks.
import type { Mcq } from './study';
import type { BankEntry } from '../banks/studyBankA';

const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

// Core ICS Science Boosters merged cleanly into CS, Physics, and Mathematics (+24 MCQs, +12 shortQ, +9 longQ)
export const SCIENCE_EXTRA_BANK: Record<string, BankEntry> = {
  cs: {
    mcqs: [
      m('In symmetric vs asymmetric cryptography, which pair of keys does TLS/HTTPS use during the initial handshake vs bulk session transfer?', ['Symmetric only from start to finish', 'Asymmetric public/private keys for key exchange & authentication, then fast symmetric session keys', 'Hash digests to decrypt bulk packets', 'Subnet masks to encrypt payloads'], 1, 'Asymmetric cryptography solves key distribution and identity verification cleanly, then hands off to fast symmetric AES/ChaCha20 for data.'),
      m('What is the primary time-complexity advantage of a hash table lookup compared to searching an unsorted array?', ['O(n²) vs O(n)', 'Average O(1) vs O(n)', 'O(2ⁿ) vs O(log n)', 'O(n log n) vs O(1)'], 1, 'A good hash function maps keys directly to bucket indices in average constant time O(1).'),
      m('In object-oriented design, what does encapsulation primarily achieve?', ['Forces every class to share global arrays', 'Bundles data attributes with methods and restricts direct external access via access modifiers', 'Replaces all loops with recursion', 'Eliminates primary keys from SQL tables'], 1, 'Encapsulation hides internal state behind controlled public interfaces (getters/setters/methods) to preserve invariants.'),
      m('Which Python structure stores unique, unordered elements and supports mathematical intersection (&) and union (|)?', ['list', 'tuple', 'set', 'str'], 2, 'Python sets deduplicate items automatically and perform fast O(1) membership checks plus union/intersection operations.'),
      m('Why does an operating system use virtual memory paging?', ['To replace CPU registers permanently', 'To give each process an isolated address space and swap inactive pages to disk when RAM fills', 'To turn Ethernet into Wi-Fi', 'To disable secondary storage'], 1, 'Virtual memory isolates process address spaces and extends usable memory smoothly across physical RAM frames and page files.'),
      m('In Entity–Relationship modelling, how is a many-to-many (M:N) relationship between Student and Course resolved into 3NF tables?', ['Delete the primary keys', 'Introduce an associative junction table (e.g. Enrolment) containing foreign keys to both tables', 'Store comma-separated course IDs inside one Student column', 'Merge all attributes into an unkeyed flat file'], 1, 'Junction tables eliminate repeating attributes and split M:N links into two clean 1:M relationships.'),
      m('Which logic gate produces output 1 ONLY when its two binary inputs are DIFFERENT?', ['AND', 'NOR', 'XOR', 'XNOR'], 2, 'Exclusive-OR (A ⊕ B = ĀB + A B̄) outputs 1 precisely when A ≠ B, which makes it central to half-adders.'),
      m('In SQL aggregate queries, which clause filters grouped summary results AFTER GROUP BY executes?', ['ORDER BY', 'HAVING', 'DISTINCT', 'LIMIT'], 1, 'WHERE filters individual rows before grouping, whereas HAVING filters aggregated groups produced by GROUP BY.'),
    ],
    shortQ: [
      'Compare stack (LIFO) and queue (FIFO) data structures with one real computing application of each.',
      'Why does normalisation avoid update, insertion, and deletion anomalies? Give a brief database example.',
      'Write the truth table and logic symbol identity for XOR (A ⊕ B).',
      'Explain the difference between compiler and interpreter execution with one trade-off each.',
    ],
    longQ: [
      'Compare TCP and UDP across connection setup, reliability, ordering, overhead, and suitable real-world applications (HTTP, DNS, video streaming).',
      'Trace binary search vs linear search on a sorted 8-element array using trace tables, and state their worst-case Big-O complexities.',
      'Design a complete 3NF database schema for an E-Commerce Order system (Customer, Order, OrderItem, Product), specifying PKs, FKs, and two SQL JOIN queries.',
    ],
  },
  physics: {
    mcqs: [
      m('Two point charges +2 μC and −2 μC are 0.20 m apart in vacuum. At the midpoint, what are the electric potential V and field E?', ['Both V and E are zero', 'V = 0 V, while E points toward the negative charge and is non-zero', 'E = 0 N/C, while V is positive', 'Both V and E point perpendicular to the line'], 1, 'Scalar potentials k(+q)/r + k(−q)/r cancel to V = 0, while vector fields from + and − both point toward −q and add up!'),
      m('According to Lenz’s law, an induced EMF always opposes the change in magnetic flux producing it because of:', ['Conservation of electric charge', 'Conservation of energy', 'Newton’s law of universal gravitation', 'Coulomb repulsion of stationary protons'], 1, 'If induced currents aided flux change, electrical energy would amplify endlessly from nothing; opposing the change requires mechanical work.'),
      m('When light passes through a diffraction grating with slit spacing d, which wavelength diffracts through the LARGEST angle θ in first order (m = 1)?', ['Violet (400 nm)', 'Blue (470 nm)', 'Green (530 nm)', 'Red (680 nm)'], 3, 'From d sinθ = mλ, larger wavelength λ gives larger sinθ, so red light bends farthest from the central maximum.'),
      m('In nuclear binding energy curves, why do light nuclei release energy during fusion while very heavy nuclei release energy during fission?', ['Both processes move nucleons toward higher binding energy per nucleon near Fe-56', 'Total mass increases after both reactions', 'Neutrons vanish into electrons completely', 'Strong nuclear force becomes repulsive for light nuclei'], 0, 'Both fusion of H/He and fission of U-235 yield daughter nuclei more tightly bound (lower mass per nucleon), releasing Δmc².'),
      m('If an AC generator rotates twice as fast (angular speed ω → 2ω), how does peak induced EMF ε₀ = N B A ω change?', ['Halves', 'Stays identical', 'Doubles (2ε₀)', 'Quadruples (4ε₀)'], 2, 'Peak EMF ε₀ = N B A ω is directly proportional to ω, so doubling rotation speed doubles both peak EMF and frequency.'),
      m('Which imaging modality uses non-ionising high-frequency mechanical sound reflections rather than electromagnetic radiation?', ['Computed Tomography (CT)', 'Ultrasound (Sonography)', 'X-ray radiography', 'PET gamma scan'], 1, 'Ultrasound uses 1–15 MHz acoustic pulses and echoes at tissue boundaries, avoiding ionising radiation hazards.'),
      m('What is the de Broglie wavelength comparison between an electron and a proton accelerated to the same momentum p?', ['Both have the same de Broglie wavelength', 'The proton has longer wavelength', 'The electron has zero wavelength', 'Wavelength depends only on charge'], 0, 'Because λ = h/p depends solely on Planck’s constant h and momentum p, equal momentum yields identical λ.'),
      m('In a mass-spring SHM oscillator, where are kinetic energy and restoring acceleration respectively maximum?', ['Kinetic energy at equilibrium; acceleration at extreme displacement', 'Both maximum at equilibrium', 'Both maximum at extreme ends', 'Kinetic energy at extreme displacement; acceleration at equilibrium'], 0, 'Speed and KE peak at equilibrium (x = 0), while F = −kx and a = −ω²x peak at x = ±x₀.'),
    ],
    shortQ: [
      'A 10 μF capacitor is charged to 200 V. Calculate both the stored charge Q and stored electrostatic energy U.',
      'Distinguish between binding energy and mass defect, explaining why fusion produces more energy per kilogram than fission.',
      'Why can an ordinary glass lens focus visible light easily whereas X-rays pass nearly straight through?',
      'Compute the resonant frequency f₀ of a series RLC circuit containing L = 1.0 mH and C = 10 μF (approx formula f₀ = 1/(2π√(LC))).',
    ],
    longQ: [
      'Derive the relation for equivalent capacitance in series and parallel combinations, and compare their energy storage when connected across a fixed battery voltage V.',
      'Explain Young’s double-slit experiment with fringe-spacing derivation Δy = λL/d and explain what happens when white light replaces monochromatic laser light.',
      'Explain Einstein’s photoelectric effect (threshold frequency, stopping potential, Kmax = hf − φ), why classical wave theory failed, and sketch Kmax vs frequency.',
    ],
  },
  math: {
    mcqs: [
      m('Evaluate lim(x→0) [ (1 − cos x) / x² ]:', ['0', '1', '1/2', '2'], 2, 'Using 1 − cos x = 2sin²(x/2) gives 2·sin²(x/2)/x² = 2·(1/4) = 1/2.'),
      m('What is the general solution of the separable differential equation dy/dx = 2xy with y > 0?', ['y = C e^(x²)', 'y = x² + C', 'y = C e^(2x)', 'y = ln(x) + C'], 0, 'Separating variables gives (1/y) dy = 2x dx ⇒ ln y = x² + k ⇒ y = C e^(x²).'),
      m('For what eccentricity e is a conic section an ellipse?', ['0 ≤ e < 1', 'e = 1', 'e > 1', 'e < 0'], 0, 'Ellipses satisfy 0 < e < 1 (with e = 0 as the limiting circle); parabolas have e = 1 and hyperbolas e > 1.'),
      m('What is the derivative of f(x) = e^(3x) · sin(x)?', ['3e^(3x) cos(x)', 'e^(3x)(3sin x + cos x)', 'e^(3x)(sin x − 3cos x)', '3e^(3x) sin(x)'], 1, 'By the product rule u′v + uv′: 3e^(3x) sin x + e^(3x) cos x = e^(3x)(3 sin x + cos x).'),
      m('Find the scalar projection of vector a = 3i + 4j onto b = 5i (along the x-axis):', ['3', '4', '5', '15'], 0, 'Projection = (a · b)/|b| = (3×5 + 4×0)/5 = 3.'),
      m('In Newton–Raphson root approximation xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ), when does an iteration fail immediately?', ['When f(xₙ) > 0', 'When f′(xₙ) = 0 (horizontal tangent)', 'When xₙ is negative', 'When f is a cubic polynomial'], 1, 'A horizontal tangent f′(xₙ) = 0 never crosses the x-axis and causes division by zero.'),
      m('What is the principal value of sin⁻¹(−1/2) in radians?', ['−π/6', '5π/6', '−π/3', '7π/6'], 0, 'Principal range of sin⁻¹x is [−π/2, π/2], so sin(−π/6) = −1/2 gives −π/6.'),
      m('What is the focus coordinate of the standard parabola x² = 16y?', ['(4, 0)', '(0, 4)', '(0, 16)', '(−4, 0)'], 1, 'Comparing x² = 4ay with x² = 16y gives a = 4, so the upward-opening parabola has focus (0, 4).'),
    ],
    shortQ: [
      'Evaluate ∫ (2x + 1)/(x² + x + 3) dx using substitution.',
      'Find the focus, directrix, and latus rectum length of the parabola y² = 12x.',
      'Use one iteration of Newton–Raphson starting at x₀ = 1 to approximate a root of x³ + x − 1 = 0.',
      'Find the value of k if the line y = kx + 5 is perpendicular to 2x − 3y + 6 = 0.',
    ],
    longQ: [
      'Find the area bounded between the parabola y = x² and the line y = 2x + 3 by locating intersection points and integrating with respect to x.',
      'Derive the equation of a circle passing through (1, 0), (0, 1), and (3, 4), stating its centre and radius.',
      'Solve the initial value problem (1 + x²) dy/dx + y = tan⁻¹x using an integrating factor or separation check on standard linear ODE forms.',
    ],
  },
};
