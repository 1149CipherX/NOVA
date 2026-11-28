// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · STUDY BANK A — extra MCQs / short / long questions / revision points
// for Computer Science, Physics and Mathematics (HSSC-II).
//
// HOW IT IS USED: src/data/study.ts merges each entry into the subject with the
// same `id` at load time (mcqs/shortQ/longQ are appended; `extraPoints[i]` is
// appended to the points of unit number i). Nothing here replaces existing data.
//
// HOW TO ADD MORE: append inside the right subject's arrays.
//   m("Question?", ["A", "B", "C", "D"], 2, "Optional why")   // 2 = zero-based answer
// These are original practice items written as study aids — always check the
// current FBISE/NBF book, SLOs and model paper for the exact examinable scope.
// ═════════════════════════════════════════════════════════════════════════════
import type { Mcq } from '../subjects/study';

export interface BankEntry { mcqs: Mcq[]; shortQ: string[]; longQ: string[]; extraPoints?: Record<number, string[]> }
export const m = (q: string, o: string[], a: number, why?: string): Mcq => ({ q, o, a, why });

export const BANK_A: Record<string, BankEntry> = {
  // ───────────────────────────────── COMPUTER SCIENCE ─────────────────────────
  cs: {
    mcqs: [
      m("Which component holds the data and programs currently in use and loses them when power is switched off?", ["ROM", "RAM", "Hard disk", "SSD"], 1, "RAM is volatile main memory; secondary storage keeps data without power."),
      m("Breaking a large problem into smaller, manageable parts is called:", ["Abstraction", "Decomposition", "Pattern recognition", "Debugging"], 1, "Decomposition is the first step of computational thinking."),
      m("Hiding unnecessary detail so that only the relevant information remains is:", ["Abstraction", "Encryption", "Iteration", "Compilation"], 0, "Abstraction keeps only essential features visible while hiding underlying implementation detail."),
      m("In a flowchart, a decision (yes/no question) is drawn as a:", ["Rectangle", "Parallelogram", "Diamond", "Oval"], 2, "Oval = start/stop, rectangle = process, parallelogram = input/output, diamond = decision."),
      m("Which of these is NOT a property of a good algorithm?", ["Finite number of steps", "Unambiguous steps", "Produces a result", "May repeat forever without ending"], 3, "A valid algorithm must satisfy finiteness and terminate after a finite number of steps."),
      m("Test data at the very edge of the allowed range (e.g. 0 and 100 for marks) is called:", ["Normal data", "Boundary data", "Invalid data", "Random data"], 1, "Boundary data tests exact edge limits where off-by-one defects commonly appear."),
      m("A variable is best described as:", ["A fixed value that never changes", "A named storage location whose value can change", "A type of loop", "A syntax error"], 1, "A variable labels a memory location whose stored value can update during program execution."),
      m("Which control structure repeats a block of statements while a condition holds?", ["Sequence", "Selection", "Iteration", "Declaration"], 2, "Iteration uses loops such as for and while to repeat instructions conditionally."),
      m("In Python, the value 3.14 has the data type:", ["int", "str", "float", "bool"], 2, "Numeric literals with a decimal point are stored as floating-point (float) values."),
      m("The decimal number 13 in binary is:", ["1011", "1101", "1110", "1001"], 1, "13 = 8 + 4 + 1 = 1101."),
      m("One byte is equal to:", ["4 bits", "8 bits", "16 bits", "10 bits"], 1, "Computer memory addresses data in bytes, each consisting of 8 bits."),
      m("The Internet of Things (IoT) refers to:", ["A programming language", "Physical devices with sensors that collect and exchange data over a network", "A social-media site", "A type of printer"], 1, "IoT links physical objects with embedded sensors and connectivity for telemetry and control."),
      m("Cloud computing is best described as:", ["Storing data only on a pen drive", "On-demand delivery of computing services over the Internet", "A weather-forecasting program", "A type of antivirus"], 1, "Cloud computing provides scalable servers, storage, and software on demand over networks."),
      m("Machine learning is a field in which:", ["Every rule is typed by hand", "Models learn patterns from data to make predictions", "Computers are repaired", "Files are compressed"], 1, "ML algorithms extract statistical patterns from training data rather than relying on hand-coded rules."),
      m("Phishing is:", ["A hardware fault", "A method of speeding up Wi-Fi", "A deceptive message designed to steal sensitive information", "A backup technique"], 2, "Phishing spoofs trusted senders via email or messages to steal passwords or financial details."),
      m("Two-factor authentication requires:", ["Two passwords of the same kind", "Two different kinds of proof, e.g. password + one-time code", "Two usernames", "Two antivirus programs"], 1, "2FA pairs independent factors (e.g., something you know plus something you have)."),
      m("A Minimum Viable Product (MVP) is:", ["The final polished product", "The smallest useful version used to test an idea with real users", "A marketing slogan", "A type of server"], 1, "An MVP tests core hypotheses with real users early using minimal development effort."),
      m("Which step is part of data cleaning?", ["Removing duplicate or incorrect records", "Buying more RAM", "Changing the keyboard layout", "Printing the data"], 0, "Data cleaning fixes missing values, duplicate entries, and formatting errors prior to analysis."),
      m("Which of these is an output device?", ["Keyboard", "Scanner", "Monitor", "Microphone"], 2, "Monitors display processed results to the user; the other three are input devices."),
      m("Accessibility in interface design means:", ["Making the screen brighter", "Designing so people with different abilities can use the system", "Using only English text", "Hiding all menus"], 1, "Accessible UI supports assistive technologies, keyboard navigation, contrast, and readable text."),
      m("Pseudocode is:", ["Machine code", "An informal, language-independent description of an algorithm", "A virus", "A database table"], 1, "Pseudocode communicates step-by-step logic clearly without compiler-specific syntax."),
      m("A trace table is used to:", ["Draw network cables", "Record variable values step by step while dry-running an algorithm", "Store passwords", "Compress images"], 1, "Tracing each instruction in a table exposes off-by-one and logic errors before coding."),
      m("In a condition, `A AND B` is true only when:", ["A is true", "B is true", "Both A and B are true", "Neither is true"], 2, "Logical conjunction (AND) evaluates to True exclusively when all operands are True."),
    ],
    shortQ: [
      "Define an algorithm and state two of its characteristics.",
      "Differentiate between RAM and secondary storage.",
      "What is decomposition? Give a daily-life example.",
      "Differentiate between a syntax error and a logic error.",
      "Define the Internet of Things and give one example.",
      "State two advantages of cloud computing.",
      "What is a Minimum Viable Product (MVP)?",
      "Define cybersecurity and name two protective controls.",
      "Differentiate between selection and iteration with an example of each.",
      "What is digital literacy? Why is it important for students?",
      "What is data cleaning? Give two examples of problems it fixes.",
      "Name three types of test data and give one example of each.",
    ],
    longQ: [
      "Explain the four parts of computational thinking (decomposition, pattern recognition, abstraction, algorithm design) with a different example for each.",
      "Write an algorithm and draw a flowchart to find the largest of three numbers. Test it with normal, boundary and invalid data.",
      "Discuss the positive and negative impacts of computing on society, with at least two examples of each.",
      "Describe the main steps of data analysis from collecting data to communicating results, using a school-based example.",
      "A student wants to launch a digital tutoring app. Explain how they would plan an MVP, test it, and improve it using feedback.",
    ],
    extraPoints: {
      0: ["Exam tip: for any ‘system’ question use Input → Process → Output → Storage as a skeleton, then name a real example (ATM, smartphone, smart-card reader).", "Memory ladder (fast → slow, small → large): CPU registers → cache → RAM → SSD/HDD. Primary memory is directly accessed by the CPU; secondary storage is not."],
      1: ["Flowchart symbols: oval = start/stop; rectangle = process; parallelogram = input/output; diamond = decision; arrows show flow. Always label the yes/no branches.", "Dry-run technique: build a trace table with one column per variable and one row per step; it exposes logic errors quickly."],
      2: ["Common errors: syntax (breaks language rules, program will not run), runtime (crashes while running, e.g. divide by zero) and logic (runs but gives wrong results). Logic errors are the hardest to find.", "Good habits: meaningful variable names, comments, small functions, and testing with normal, boundary and invalid input."],
      3: ["Data → information → knowledge: raw facts become information when organised and interpreted, and knowledge when applied to decisions.", "Simple analysis workflow: ask a question → collect → clean → analyse → visualise → communicate → act."],
      4: ["Think of IoT as three layers: sensors (collect), network (transmit), application (analyse and act). Smart homes, farms and wearables all follow it.", "Cloud service models in one line each: IaaS = rent infrastructure; PaaS = rent a development platform; SaaS = use finished software online."],
      5: ["Balance every impact answer: give benefits (access, speed, jobs, collaboration) and risks (privacy loss, e-waste, job displacement, cybercrime, screen-time health issues).", "Protect yourself: strong unique passwords, 2FA, software updates, verify links, back-ups (3-2-1 rule), and think before you share."],
      6: ["Evaluate a source with CRAAP: Currency, Relevance, Authority, Accuracy, Purpose. Cross-check surprising claims with at least two reliable sources.", "Cite sources and respect licences (copyright, Creative Commons); plagiarism is presenting others’ work as your own."],
      7: ["Lean cycle: Build → Measure → Learn. Start with a real problem, build the MVP, collect feedback, then improve or pivot.", "Revenue model examples: subscription, freemium, advertising, commission, one-time purchase."],
    },
  },

  // ───────────────────────────────────── PHYSICS ──────────────────────────────
  physics: {
    mcqs: [
      m("The gravitational force between two masses is inversely proportional to:", ["The product of the masses", "The square of the distance between them", "The distance between them", "The sum of the masses"], 1, "By Newton’s law of universal gravitation F = Gm₁m₂/r², force decreases as 1/r² with separation."),
      m("For a circular orbit of radius r around a body of mass M, the orbital speed is:", ["√(GM/r)", "GM/r", "√(GMr)", "GM/r²"], 0, "Equating centripetal force mv²/r = GMm/r² gives orbital speed v = √(GM/r)."),
      m("In simple harmonic motion the acceleration is proportional to the displacement and is directed:", ["Away from equilibrium", "Toward the equilibrium position", "Perpendicular to the motion", "Along the velocity"], 1, "By a = −ω²x, restoring acceleration always points back toward the mean equilibrium position."),
      m("The time period of a simple pendulum of length L is:", ["2π√(g/L)", "2π√(L/g)", "2πLg", "(1/2π)√(L/g)"], 1, "For small-angle SHM oscillations, T = 2π√(L/g), independent of the bob’s mass."),
      m("The time period of a mass m on a spring of constant k is:", ["2π√(k/m)", "2π√(m/k)", "2πmk", "√(m/k)"], 1, "Since ω = √(k/m), the oscillation period is T = 2π/ω = 2π√(m/k)."),
      m("A wave with frequency 50 Hz has a time period of:", ["0.5 s", "0.05 s", "0.02 s", "5 s"], 2, "T = 1/f = 1/50 = 0.02 s."),
      m("In Young’s double-slit experiment, the fringe spacing is Δy =", ["λd/L", "λL/d", "dL/λ", "λ/(dL)"], 1, "Bright/dark fringe spacing Δy = λL/d grows with wavelength λ and screen distance L."),
      m("The condition for the n-th order maximum of a diffraction grating is:", ["d sin θ = nλ", "d cos θ = nλ", "d = nλ sin θ", "sin θ = n/λ"], 0, "Constructive interference occurs when path difference between adjacent slits d sin θ = nλ."),
      m("Capacitance is defined as:", ["C = V/Q", "C = Q/V", "C = QV", "C = Q + V"], 1, "Unit: farad (1 F = 1 C/V)."),
      m("The energy stored in a charged capacitor is:", ["½CV²", "CV²", "½QV²/C", "CV"], 0, "Integrating work dW = (q/C) dq from 0 to Q gives U = ½Q²/C = ½CV²."),
      m("Capacitors connected in parallel have an equivalent capacitance of:", ["The sum of the individual capacitances", "The reciprocal of the sum", "The product", "The smallest value"], 0, "Parallel capacitors share the same voltage V, so total charge adds and C_eq = C₁ + C₂ + ..."),
      m("For a sinusoidal AC voltage with peak value V₀, the r.m.s. value is:", ["V₀", "V₀/2", "V₀/√2", "√2 V₀"], 2, "Taking the square root of the mean squared sine wave V₀²/2 gives V_rms = V₀/√2."),
      m("Inductive reactance is given by:", ["X_L = 1/(2πfL)", "X_L = 2πfL", "X_L = fL", "X_L = L/f"], 1, "Inductive reactance X_L = ωL = 2πfL rises linearly with AC frequency."),
      m("The resonant frequency of a series LC circuit is:", ["2π√(LC)", "1/(2π√(LC))", "√(LC)", "1/(LC)"], 1, "Resonance occurs when X_L = X_C (2πfL = 1/(2πfC)), giving f₀ = 1/(2π√(LC))."),
      m("In the photoelectric effect, the maximum kinetic energy of emitted electrons is:", ["hf + φ", "hf − φ", "φ − hf", "hf/φ"], 1, "φ is the work function of the metal."),
      m("The de Broglie wavelength of a particle of momentum p is:", ["λ = hp", "λ = h/p", "λ = p/h", "λ = h/(mc²)"], 1, "Every moving particle exhibits matter-wave wavelength λ = h/p = h/(mv)."),
      m("An alpha particle is the same as:", ["An electron", "A helium nucleus", "A photon", "A neutron"], 1, "2 protons + 2 neutrons."),
      m("Hubble’s law states that the recession velocity of a distant galaxy is:", ["Inversely proportional to its distance", "Proportional to its distance", "Independent of distance", "Equal to the speed of light"], 1, "Hubble’s relation v = H₀d shows farther galaxies recede faster as space expands."),
      m("A redshift in the light from a distant galaxy indicates that the galaxy is:", ["Moving toward us", "Moving away from us", "Stationary", "Hotter than the Sun"], 1, "Cosmological expansion and Doppler shift stretch light wavelengths toward red as galaxies recede."),
      m("According to the first law of thermodynamics:", ["ΔU = Q − W", "ΔU = Q + W only", "Q = 0 always", "W = ΔU + Q"], 0, "Q = heat added to the system, W = work done by the system."),
      m("The escape velocity from the surface of a planet of mass M and radius R is:", ["√(GM/R)", "√(2GM/R)", "2GM/R", "GM/R²"], 1, "Equating kinetic energy ½mv² to gravitational potential energy GMm/R yields v_e = √(2GM/R)."),
      m("X-ray images show bones clearly because bone:", ["Emits X-rays", "Absorbs X-rays more than soft tissue", "Reflects all X-rays", "Is transparent to X-rays"], 1, "Higher atomic number calcium in bone attenuates X-rays more strongly than soft tissue."),
      m("The second law of thermodynamics implies that the entropy of an isolated system:", ["Always decreases", "Tends to increase", "Is always zero", "Equals its energy"], 1, "Spontaneous irreversible processes increase total disorder (ΔS ≥ 0) in isolated systems."),
    ],
    shortQ: [
      "State Newton’s law of gravitation and write its mathematical form.",
      "Define simple harmonic motion. Give two examples.",
      "Differentiate between constructive and destructive interference.",
      "Define capacitance and state its SI unit.",
      "What is meant by r.m.s. value of an alternating current?",
      "Define the work function of a metal.",
      "State de Broglie’s hypothesis.",
      "What are isotopes? Give an example.",
      "Differentiate between nuclear fission and nuclear fusion.",
      "State Hubble’s law. What does it suggest about the universe?",
      "What is the Doppler effect? How is redshift related to it?",
      "State the first law of thermodynamics.",
    ],
    longQ: [
      "Derive the expression for the orbital speed and time period of a satellite in a circular orbit around the Earth.",
      "Describe Young’s double-slit experiment. Derive the expression for fringe spacing and explain how wavelength can be measured.",
      "Explain the photoelectric effect and Einstein’s equation. Why can classical wave theory not explain it?",
      "Describe a series LCR circuit. Define reactance, impedance and resonance, and state the resonance condition.",
      "Explain how a capacitor stores energy. Derive an expression for the energy stored and the equivalent capacitance for series and parallel combinations.",
    ],
    extraPoints: {
      0: ["Quick numbers: g ≈ 9.8 m s⁻²; escape velocity at Earth’s surface ≈ 11.2 km s⁻¹; geostationary orbit has a period of 24 h and stays above one point on the equator.", "Weightlessness in orbit is free-fall: the astronaut and spacecraft fall together, so there is no contact force — gravity has not vanished."],
      1: ["Ideal gas law: pV = nRT. Kinetic theory links absolute temperature to the average translational kinetic energy of the molecules: higher T means higher average KE.", "Exam tip: always state the sign convention for Q and W when using ΔU = Q − W."],
      2: ["SHM checklist: displacement x = x₀ sin ωt; velocity is maximum at equilibrium, zero at the extremes; acceleration is maximum at the extremes. Total energy ½kx₀² stays constant.", "ω = 2πf = 2π/T. For a spring, ω = √(k/m); for a pendulum (small angles), ω = √(g/L)."],
      3: ["Fringe spacing Δy = λL/d: increasing wavelength or screen distance widens the fringes; increasing slit separation narrows them.", "Single-slit diffraction gives a wide central maximum; a grating gives sharp, bright maxima — better for measuring wavelength."],
      4: ["Series: Q is common, 1/C = 1/C₁ + 1/C₂ + …  Parallel: V is common, C = C₁ + C₂ + …  Mnemonic: capacitors behave opposite to resistors.", "Dielectric between the plates raises capacitance by the factor ε_r (relative permittivity)."],
      5: ["Phase relations: in a pure resistor V and I are in phase; in a pure inductor V leads I by 90°; in a pure capacitor I leads V by 90° (‘CIVIL’).", "At resonance in a series LCR circuit X_L = X_C, impedance is minimum (= R) and current is maximum."],
      6: ["Planck: E = hf; photon momentum p = h/λ; de Broglie: λ = h/p. Threshold frequency f₀ = φ/h.", "Wave–particle duality: light behaves as waves (interference) and particles (photoelectric effect); electrons show the same duality (electron diffraction)."],
      7: ["Radioactive decay: N = N₀e^(−λt); half-life T½ = 0.693/λ. Alpha = ⁴₂He nucleus; beta⁻ = electron; gamma = high-energy photon.", "Mass defect Δm is converted to binding energy E = Δm c²; larger binding energy per nucleon means a more stable nucleus."],
      8: ["Big Bang evidence: expansion (Hubble’s law/redshift), the cosmic microwave background, and the abundance of light elements.", "Always state that Hubble’s law is v = H₀d and that H₀ is measured in km s⁻¹ per megaparsec."],
    },
  },

  // ───────────────────────────────── MATHEMATICS ──────────────────────────────
  math: {
    mcqs: [
      m("d/dx (tan x) =", ["sec x", "sec² x", "−sec² x", "cot x"], 1, "Standard trigonometric derivative: d/dx(tan x) = sec² x."),
      m("d/dx (sin x) =", ["−cos x", "cos x", "−sin x", "tan x"], 1, "In radian measure, the derivative of sin x is cos x."),
      m("d/dx (eˣ) =", ["xeˣ⁻¹", "eˣ", "e", "1/eˣ"], 1, "The natural exponential function eˣ equals its own derivative everywhere."),
      m("d/dx (ln x) =", ["x", "ln x", "1/x", "eˣ"], 2, "For x > 0, the derivative of natural logarithm ln x is 1/x."),
      m("∫ x² dx =", ["x³ + C", "x³/3 + C", "2x + C", "x²/2 + C"], 1, "Power integration rule: increase exponent by 1 and divide by new exponent (x³/3 + C)."),
      m("∫ (1/x) dx =", ["ln|x| + C", "x⁻² + C", "1/x² + C", "eˣ + C"], 0, "Since d/dx(ln|x|) = 1/x for x ≠ 0, its antiderivative is ln|x| + C."),
      m("∫ cos x dx =", ["−sin x + C", "sin x + C", "cos x + C", "tan x + C"], 1, "Because d/dx(sin x) = cos x, ∫cos x dx = sin x + C."),
      m("lim (x→0) sin x / x =", ["0", "1", "∞", "does not exist"], 1, "Standard calculus limit (x in radians): lim(x→0) (sin x)/x = 1."),
      m("The product rule states d(uv)/dx =", ["u′v′", "u′v + uv′", "u′v − uv′", "(u′v − uv′)/v²"], 1, "Product rule differentiates one factor at a time: (uv)′ = u′v + uv′."),
      m("The order of the differential equation d²y/dx² + y = 0 is:", ["0", "1", "2", "3"], 2, "The order of an ODE is the order of its highest derivative (here second derivative d²y/dx²)."),
      m("The eccentricity of a parabola is:", ["0", "Less than 1", "1", "Greater than 1"], 2, "Circle e = 0, ellipse 0 < e < 1, parabola e = 1, hyperbola e > 1."),
      m("The equation of a circle with centre (h, k) and radius r is:", ["(x + h)² + (y + k)² = r", "(x − h)² + (y − k)² = r²", "x² + y² = r", "(x − h) + (y − k) = r"], 1, "Locus of points at distance r from (h, k) obeys (x − h)² + (y − k)² = r²."),
      m("The focus of the parabola y² = 4ax is:", ["(0, a)", "(a, 0)", "(−a, 0)", "(0, 0)"], 1, "For y² = 4ax (a > 0), the focus lies at (a, 0) along the positive x-axis."),
      m("The distance between (1, 2) and (4, 6) is:", ["3", "4", "5", "7"], 2, "Applying the Euclidean distance formula gives √((4−1)² + (6−2)²) = √(3² + 4²) = 5."),
      m("The midpoint of (2, 4) and (6, 10) is:", ["(4, 7)", "(8, 14)", "(2, 3)", "(4, 6)"], 0, "Midpoint averages x and y coordinates: ((2+6)/2, (4+10)/2) = (4, 7)."),
      m("The principal range of sin⁻¹ x is:", ["[0, π]", "[−π/2, π/2]", "(−π/2, π/2) excluding endpoints", "[0, 2π]"], 1, "Principal branch restricts sin to [−π/2, π/2] where it is strictly increasing."),
      m("Newton–Raphson’s iteration formula is:", ["xₙ₊₁ = xₙ + f(xₙ)/f′(xₙ)", "xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ)", "xₙ₊₁ = f(xₙ)", "xₙ₊₁ = xₙ f′(xₙ)"], 1, "Tangent approximation moves from xₙ to its x-intercept xₙ − f(xₙ)/f′(xₙ)."),
      m("A body starts from rest with constant acceleration 2 m s⁻². Its velocity after 5 s is:", ["5 m s⁻¹", "7 m s⁻¹", "10 m s⁻¹", "25 m s⁻¹"], 2, "v = u + at = 0 + 2 × 5."),
      m("∫₀¹ x dx =", ["0", "1/2", "1", "2"], 1, "Antiderivative is [x²/2]₀¹ = 1/2 − 0 = 1/2."),
      m("The number of solutions of sin x = ½ in [0, 2π) is:", ["1", "2", "3", "4"], 1, "Sine is positive in Quadrants I and II, yielding two solutions: x = π/6 and 5π/6."),
      m("d/dx [sin(2x)] =", ["cos 2x", "2 cos 2x", "−2 cos 2x", "2 sin 2x"], 1, "By the chain rule, d/dx[sin(2x)] = cos(2x) · d/dx(2x) = 2 cos(2x)."),
      m("The eccentricity of a hyperbola is:", ["0", "Between 0 and 1", "1", "Greater than 1"], 3, "Hyperbolas have c > a so eccentricity e = c/a > 1."),
      m("An equation of the form dy/dx = f(x)g(y) is solved by:", ["Separating the variables", "Using the quadratic formula", "Matrices", "Factorisation only"], 0, "Divide by g(y) and multiply by dx to integrate ∫(1/g(y)) dy = ∫f(x) dx."),
    ],
    shortQ: [
      "Define a function. State the domain and range of f(x) = √(x − 2).",
      "Find dy/dx if y = x² sin x.",
      "Evaluate ∫ (3x² + 2) dx.",
      "Evaluate lim (x→2) (x² − 4)/(x − 2).",
      "Find the equation of the line through (1, 2) with slope 3.",
      "Find the equation of the circle with centre at the origin and radius 5.",
      "Define the order and degree of a differential equation.",
      "State the eccentricity condition that distinguishes the four conic sections.",
      "Write the Newton–Raphson formula and state when it may fail.",
      "Define an inverse function. When does a function have an inverse?",
      "Find the distance between the points (−1, 3) and (2, 7).",
      "State the principal values of sin⁻¹, cos⁻¹ and tan⁻¹.",
    ],
    longQ: [
      "Solve the differential equation dy/dx = 2xy given that y = 1 when x = 0.",
      "Find the area bounded by the curve y = x², the x-axis and the lines x = 0 and x = 3.",
      "Find the vertex, focus and directrix of the parabola y² = 8x and sketch it.",
      "Find the equation of the tangent to y = x³ − 3x + 1 at the point where x = 2.",
      "Use two iterations of the Newton–Raphson method to estimate a root of x² − 5 = 0 starting from x₀ = 2.",
    ],
    extraPoints: {
      0: ["Domain tips: no division by zero, no negative inside an even root, and the argument of a logarithm must be positive.", "Inverse test: if every horizontal line meets the graph at most once (one-to-one), an inverse function exists. Reflect the graph in y = x to sketch it."],
      1: ["Derivative cheat-sheet: (xⁿ)′ = nxⁿ⁻¹, (sin x)′ = cos x, (cos x)′ = −sin x, (eˣ)′ = eˣ, (ln x)′ = 1/x, (tan x)′ = sec² x.", "Limits to remember: lim sin x/x = 1 (x → 0), lim (1 + 1/n)ⁿ = e, and for 0/0 forms try factorisation or rationalisation first."],
      2: ["Integral cheat-sheet: ∫xⁿ dx = xⁿ⁺¹/(n + 1) + C (n ≠ −1), ∫1/x dx = ln|x| + C, ∫eˣ dx = eˣ + C, ∫cos x dx = sin x + C, ∫sin x dx = −cos x + C, ∫sec² x dx = tan x + C.", "Definite integral = area under the curve only when the curve is above the x-axis; otherwise split at the roots and take absolute values."],
      3: ["Separable DE steps: separate variables → integrate both sides → add C → use the initial condition to find C.", "General solution has as many arbitrary constants as the order; a particular solution fixes them using given conditions."],
      4: ["Constant-acceleration (SUVAT) set: v = u + at, s = ut + ½at², v² = u² + 2as. Velocity = ds/dt, acceleration = dv/dt.", "Displacement can be negative or zero; distance cannot. Area under a velocity–time graph gives displacement."],
      5: ["Line forms: y = mx + c; y − y₁ = m(x − x₁); two-point; intercept x/a + y/b = 1. Parallel lines have equal slopes; perpendicular lines have m₁m₂ = −1.", "Distance from (x₁, y₁) to ax + by + c = 0 is |ax₁ + by₁ + c|/√(a² + b²)."],
      6: ["Standard conics: circle x² + y² = r²; parabola y² = 4ax; ellipse x²/a² + y²/b² = 1; hyperbola x²/a² − y²/b² = 1.", "For an ellipse, c² = a² − b² and e = c/a; for a hyperbola, c² = a² + b² and e = c/a."],
      7: ["Principal ranges: sin⁻¹ x ∈ [−π/2, π/2]; cos⁻¹ x ∈ [0, π]; tan⁻¹ x ∈ (−π/2, π/2).", "Useful identity: sin⁻¹ x + cos⁻¹ x = π/2 for −1 ≤ x ≤ 1."],
      8: ["General solutions: sin x = sin α ⇒ x = α + 2nπ or π − α + 2nπ; cos x = cos α ⇒ x = ±α + 2nπ; tan x = tan α ⇒ x = α + nπ.", "Check solutions against the required interval and any restrictions (e.g. denominators ≠ 0)."],
      9: ["Newton–Raphson converges fast near a simple root but can fail if f′(xₙ) ≈ 0 or the start value is poor. Bisection is slower but safe once a sign change is bracketed.", "Always show a table: n, xₙ, f(xₙ), f′(xₙ), xₙ₊₁ and state the accuracy reached."],
    },
  },
};
