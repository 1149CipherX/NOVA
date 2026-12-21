// CURRICULUM NOTE: Chapter titles follow the user's supplied NBF textbook contents photographs.
// Added explanations are original study aids, not verbatim textbook content. Confirm assigned
// SLOs and any revised portions against current FBISE notices and the teacher's instructions.
// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · STUDY DATA — subjects, question banks, SRS starter deck
// ═════════════════════════════════════════════════════════════════════════════
// WHERE THIS APPEARS
//   SUBJECTS      → Subjects module (vault list, units, formula tab, MCQ bank)
//                 → Exam Hall (seeded paper selection + subject picker)
//                 → Review card editor (subject dropdown)
//                 → Home ("Open your N subject vaults")
//   STARTER_DECK  → Review module's "Load N-card starter" button + palette
//
// ── ADD MORE MCQs ────────────────────────────────────────────────────────────
// Find the subject below, open its `mcqs: [...]` array, append:
//   { q: 'Your question?', o: ['Option A','Option B','Option C','Option D'], a: 2, why: 'Optional explanation shown after answering.' },
//   • `a` is the ZERO-BASED index of the correct option (0=A … 3=D).
//
// ── ADD MORE SHORT / LONG QUESTIONS ─────────────────────────────────────────
// Append plain strings to `shortQ` (2 marks each) or `longQ` (4 marks each).
//
// ── ADD A WHOLE NEW SUBJECT (e.g. Chemistry) ────────────────────────────────
// 1. Append a new object to SUBJECTS with a unique `id`, `short` (≤4 chars,
//    used on cards/badges) and a `hue` (any hex — badges & bullets use it).
// 2. Give it at least 1 unit; MCQs/shortQ/longQ can start empty and grow.
// 3. OPTIONAL: to show a Formulas tab for it, add its id to FORMULA_MAP in
//    src/modules/Subjects.tsx and tag matching formulas in data/formulas.ts.
//
// ── ADD MORE STARTER FLASHCARDS ─────────────────────────────────────────────
// Append to STARTER_DECK at the bottom of this file.
// ═════════════════════════════════════════════════════════════════════════════

import { BANK_A } from '../banks/studyBankA';
import { BANK_B } from '../banks/studyBankB';
import { BANK_C } from '../banks/studyBankC';
import { EXTRA_CARDS } from './studyCards';
import { X_BANK } from '../expansions/expansion';
import { X2_BANK } from '../expansions/expansion2';
import { CHAPTER_EXPANSION } from './chapterExpansion';
import { BANK_D } from '../banks/studyBankD';
import { BANK_E } from '../banks/studyBankE';
import { BANK_F } from '../banks/studyBankF';
import { BANK_F_V27 } from '../banks/studyBankF-v27';
import { BANK_G } from '../banks/studyBankG';
import { BANK_H } from '../banks/studyBankH';
import { BANK_I } from '../banks/studyBankI';
import { BANK_J } from '../banks/studyBankJ';
import { BANK_K } from '../banks/studyBankK';
import { BANK_L } from '../banks/studyBankL';
import { BANK_M } from '../banks/studyBankM';
import { BANK_N } from '../banks/studyBankN';
import { BANK_O } from '../banks/studyBankO';
import { SCIENCE_EXTRA_BANK } from './scienceSubjects';
import { GRAMMAR_BANK } from './grammarBank';
import { SCALE25_SCI_BANK } from '../expansions/expansion25Sci';
import { SCALE25_HUM_BANK } from '../expansions/expansion25Hum';
import { X7_SUBJECTS } from '../expansions/expansionAllSections2';
import { X8_SUBJECTS } from '../expansions/expansionAllSections3';
import { X9_SUBJECTS } from '../expansions/expansionAllSections4';
import { X10_SUBJECTS } from '../expansions/expansionAllSections5';
import { X11_SUBJECTS } from '../expansions/expansionAllSections6';
import { X12_SUBJECTS } from '../expansions/expansionAllSections7';
import { X13_SUBJECTS } from '../expansions/expansionAllSections8';
import { X14_SUBJECTS } from '../expansions/expansionAllSections9';
import { BASICS_AND_GRAMMAR_BANK } from './basicsAndGrammarPack';
import { CHAPTER_COMPLETION_BANK } from './chapterCompletionPack';
import { LANGUAGE_CHAPTER_BANK } from './languageChapterPack';
import { SLO_CONCEPT_BANK } from './sloConceptChallenges';
import { X16_SUBJECTS, X16_STARTER_CARDS } from '../expansions/expansionV1151RichData';
import { X18_SUBJECTS, X18_STARTER_CARDS } from '../expansions/expansionV1153RichData';
import { X19_SUBJECTS, X19_STARTER_CARDS } from '../expansions/expansionV1154Nexus';
import { X20_SUBJECTS, X20_EXTRA_CARDS } from '../expansions/expansionV1160Atlas';
import { X21_SUBJECTS, X21_EXTRA_CARDS } from '../expansions/expansionV1161StudyPack';
import { annotateSubjectMcq, type McqProvenance } from './fbiseProvenance';

export interface Mcq extends McqProvenance { q: string; o: string[]; a: number; why?: string }
export interface Unit { title: string; points: string[]; outcomes?: string[]; workedExample?: string; checkpoint?: string }
export interface Subject { id: string; name: string; short: string; hue: string; direction?: 'ltr' | 'rtl'; units: Unit[]; mcqs: Mcq[]; shortQ: string[]; longQ: string[] }

const ALL_SUBJECTS: Subject[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // 1. COMPUTER SCIENCE
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'cs', name: 'Computer Science', short: 'CS', hue: '#22d3ee',
    units: [
      { title: 'Computer Systems', points: ['Human–Computer Interaction (HCI) studies how people interact with digital systems; good interfaces are usable, accessible, efficient and provide clear feedback.', 'Core system components: input, processing, output and storage. The CPU executes instructions; RAM holds active data; secondary storage retains data without power.', 'Example: a touch-screen ATM accepts input, validates a PIN, communicates with a bank system and displays cash or an error message.', 'Key terms: usability = ease of use; accessibility = use by people with varied abilities; affordance = a clue about how a control is used.'] },
      { title: 'Computational Thinking & Algorithms', points: ['Computational thinking uses decomposition, pattern recognition, abstraction and algorithm design to solve problems systematically.', 'An algorithm is a finite, ordered set of unambiguous steps that transforms input into output.', 'Example: to find the largest of three values, compare the first two, keep the larger, then compare it with the third.', 'Represent algorithms with pseudocode or flowcharts. Test normal, boundary and invalid inputs; estimate time and space requirements.'] },
      { title: 'Programming Fundamentals', points: ['Programming fundamentals include variables, data types, operators, selection, iteration, functions and modular design.', 'A variable is a named storage location; a data type determines the kind of value and valid operations.', 'Example (Python): total = 0; for value in [3, 5, 2]: total += value. The final total is 10.', 'Functions promote reuse. Parameters receive inputs, return values provide outputs, and local scope limits where a name is accessible.', 'Advanced topics in this unit include data structures, file handling and database operations; practise tracing code before execution.'] },
      { title: 'Data and Analysis', points: ['Data analysis is the process of collecting, cleaning, transforming and interpreting data to answer a question.', 'Machine learning (ML) is a field in which models learn patterns from examples to make predictions or decisions.', 'Data visualisation communicates patterns through charts, graphs, maps and diagrams. Choose a chart that matches the data type.', 'Example: a bar chart compares categories; a line chart shows change over time; a scatter plot explores relationships between two numerical variables.', "Check missing values, outliers, sample bias and whether a graph's scale could mislead."] },
      { title: 'Applications of Computer Science', points: ['The Internet of Things (IoT) connects physical devices with sensors and network communication so they can collect or exchange data.', 'Cloud computing provides computing resources such as storage, servers and software over a network on demand.', 'Blockchain is a distributed ledger in which records are grouped into linked blocks and validated by a network protocol.', 'Neural networks are machine-learning models made of connected computational units; deep learning uses networks with multiple layers.', 'Evaluate applications for reliability, security, privacy, cost, accessibility and their real-world benefit.'] },
      { title: 'Impacts of Computing', points: ['Digital collaboration uses online platforms to communicate, share files and work together across locations.', 'Cybersecurity protects systems and information through controls such as strong authentication, updates, encryption and backups.', 'Two-factor authentication (2FA) requires two different categories of evidence, such as a password and an authenticator code.', 'Privacy concerns include consent, data minimisation, tracking, profiling and unauthorised sharing.', 'Digital wellbeing includes respectful communication, healthy screen habits and awareness of misinformation and online harm.'] },
      { title: 'Digital Literacy', points: ['Digital literacy is the ability to find, evaluate, create and communicate information using digital tools responsibly.', 'A research artefact is a product such as a report, presentation, infographic or data visualisation that communicates findings.', 'Evaluate sources for authority, accuracy, currency, evidence, purpose and possible bias.', 'Cite sources consistently, distinguish fact from opinion and protect personal or confidential information.'] },
      { title: 'Entrepreneurship in Digital Age', points: ['Digital entrepreneurship uses technology to create, deliver and improve products or services.', 'A Minimum Viable Product (MVP) is the smallest useful version of a product used to test key assumptions with real users.', 'Example: test a study-planner prototype with a small group before investing in a complete app.', 'Value proposition explains the problem solved and why a customer would choose the product.', 'Use feedback, measurable hypotheses, cost estimates and iteration to improve a product.'] }
    ],
    mcqs: [
      { q: 'When evaluating a web source for a Class 12 research report, checking whether the author is a subject specialist verifies its:', o: ['Font size', 'Authority and credibility', 'Download speed', 'Colour palette'], a: 1, why: 'Digital literacy evaluates authority, accuracy, currency, purpose, and evidence before citing a source.', confirmedChapter: 'Digital Literacy', confirmedSlo: 'CS-12-U7-01' },
      { q: 'Using quotes and a formal reference list when summarising someone else’s research artefact prevents:', o: ['Plagiarism', 'Cloud backup', 'Syntax highlighting', 'File compression'], a: 0, why: 'Proper attribution and citation uphold academic integrity and avoid plagiarism.', confirmedChapter: 'Digital Literacy', confirmedSlo: 'CS-12-U7-02' },
    ],
    shortQ: [],
    longQ: [],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. PHYSICS
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'physics', name: 'Physics', short: 'PHY', hue: '#8b5cf6',
    units: [
      { title: 'Gravitation', points: ["Newton's law of gravitation: F = Gm₁m₂/r²; the force is attractive and acts along the line joining the masses.", "Gravitational field strength g is force per unit mass. Near Earth's surface, g is approximately 9.8 m s⁻².", 'Gravitational potential energy near Earth: ΔU = mgΔh. For large distances, U = −GMm/r.', 'Orbital motion occurs when gravity provides the centripetal force; for a circular orbit, v = √(GM/r).'] },
      { title: 'Statistical Mechanics and Thermodynamics', points: ['Temperature measures thermal state; heat is energy transferred because of a temperature difference.', 'The first law of thermodynamics expresses energy conservation: ΔU = Q − W when W is work done by the system.', 'An ideal gas approximately obeys PV = nRT. Internal energy of an ideal gas depends on temperature.', 'Entropy describes energy dispersal and the number of accessible microscopic arrangements; spontaneous processes increase total entropy.'] },
      { title: 'Simple Harmonic Motion', points: ['Simple harmonic motion (SHM) occurs when acceleration is proportional to displacement and directed toward equilibrium: a = −ω²x.', 'For a mass-spring system, T = 2π√(m/k); for a simple pendulum at small angles, T = 2π√(L/g).', 'Displacement, velocity and acceleration vary sinusoidally; speed is maximum at equilibrium and zero at extreme positions.', 'Example: a spring-mass system released from rest at maximum extension oscillates about its equilibrium position.'] },
      { title: 'Diffraction and Interference', points: ['Interference is the redistribution of intensity when coherent waves superpose.', 'Constructive interference occurs for path difference mλ; destructive interference occurs for (m + ½)λ.', 'Diffraction is the spreading of waves around an obstacle or through an aperture; it is strongest when aperture size is comparable to wavelength.', 'For a single slit, minima satisfy a sinθ = mλ (m = 1, 2, …). Practise numerical questions using consistent units.'] },
      { title: 'Electric Potential and Capacitor', points: ['Electric potential V is potential energy per unit charge: V = U/q; potential difference is measured in volts.', 'For a point charge, V = kQ/r. Electric field points in the direction of decreasing potential.', 'Capacitance is C = Q/V. A parallel-plate capacitor has C = εA/d (ignoring edge effects).', 'Energy stored in a capacitor: U = ½CV² = ½QV = Q²/(2C). Series and parallel combinations have different equivalent capacitance rules.'] },
      { title: 'Alternating Current', points: ['Alternating current (AC) changes magnitude and direction periodically; a sinusoidal voltage can be written v = V₀ sinωt.', 'Frequency f and period T are related by f = 1/T; angular frequency ω = 2πf.', 'For a sinusoid, Vrms = V₀/√2 and Irms = I₀/√2. Average power in a resistive circuit is VrmsIrms.', 'Transformers work by mutual induction; ideal transformer ratio Vs/Vp = Ns/Np.'] },
      { title: 'Quantum Physics', points: ['Quantum physics describes matter and radiation at atomic and subatomic scales, where energy and some observables are quantised.', 'Photon energy is E = hf; the photoelectric equation is hf = φ + Kmax.', 'The de Broglie wavelength of a particle is λ = h/p.', 'Wave-particle duality means quantum objects can show both wave-like and particle-like behaviour depending on the experiment.'] },
      { title: 'Nuclear Physics', points: ['The nucleus contains protons and neutrons; isotopes have the same proton number but different neutron numbers.', 'Radioactive decay is spontaneous and random for an individual nucleus; activity follows A = A₀e⁻λt.', 'Half-life is the time for the number of undecayed nuclei or activity to fall to half its initial value.', 'Mass defect corresponds to binding energy: E = Δmc². Compare fission and fusion by their products and energy release.'] },
      { title: 'Cosmology', points: ['Cosmology studies the origin, large-scale structure and evolution of the universe.', "Redshift in distant galaxies is evidence that space is expanding; Hubble's law is v = H₀d for suitable distances.", 'The Big Bang model describes an evolving universe from a hot, dense early state; cosmic microwave background radiation is key evidence.', "Distinguish observable evidence from hypotheses about dark matter, dark energy and the universe's ultimate fate."] },
      { title: "Earth's Climate", points: ['Weather describes short-term atmospheric conditions; climate describes long-term patterns and statistics.', "Earth's energy balance depends on incoming solar radiation, reflection (albedo) and outgoing infrared radiation.", 'Greenhouse gases absorb and re-emit infrared radiation, influencing the average surface temperature.', 'Climate evidence includes temperature records, ice cores, ocean measurements and changes in ecosystems.'] },
      { title: 'Medical Imaging', points: ['X-rays are electromagnetic waves used to create images from differences in absorption by body tissues.', 'Ultrasound uses high-frequency sound waves and echoes; it does not use ionising radiation.', 'MRI uses strong magnetic fields and radiofrequency pulses to produce detailed images, especially of soft tissue.', 'CT combines multiple X-ray projections to reconstruct cross-sectional images. Choice depends on clinical need and risk.'] },
      { title: 'Nature of Science: A Debate', points: ['Science develops explanations through observation, testable hypotheses, experiments, analysis and peer scrutiny.', 'A scientific model is a representation used to explain or predict observations; models are revised when evidence requires it.', 'Correlation does not by itself prove causation. Identify controls, sample size, uncertainty and alternative explanations.', 'Distinguish scientific evidence, interpretation, ethical judgement and public policy debate.'] }
    ],
    mcqs: [],
    shortQ: [],
    longQ: [],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. MATHEMATICS
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'math', name: 'Mathematics', short: 'MATH', hue: '#f59e0b',
    units: [
      { title: 'Functions and Graphs', points: ['A function assigns exactly one output to each allowed input. State its domain and range.', 'For f(x)=2x+3, f(1)=5. The graph is a straight line with gradient 2 and y-intercept 3.', 'Composite functions: (f∘g)(x)=f(g(x)); an inverse exists as a function when the original is one-to-one on its domain.', 'Transformations: y=f(x)+k shifts vertically; y=f(x-h) shifts right by h; y=af(x) scales vertically.'] },
      { title: 'Limit, Continuity and Derivative', points: ["A limit describes the value a function approaches as x approaches a point; it need not equal the function's value there.", 'A function is continuous at a if f(a) exists, lim(x→a)f(x) exists, and the two values are equal.', "The derivative f'(x) is the instantaneous rate of change and the gradient of the tangent.", "Example: if f(x)=x², then f'(x)=2x, so the gradient at x=3 is 6."] },
      { title: 'Integration', points: ['Integration is the inverse operation of differentiation and represents accumulated change.', 'Power rule: ∫xⁿdx = xⁿ⁺¹/(n+1)+C for n≠−1; always include the constant C for indefinite integrals.', 'Definite integral ∫ₐᵇf(x)dx gives signed area/accumulation between a and b.', 'Example: ∫₂x dx = x²+C; ∫₀²2x dx = 4.'] },
      { title: 'Differential Equations', points: ['A differential equation contains an unknown function and one or more of its derivatives.', 'The order is the highest derivative present; the degree is the power of the highest-order derivative when polynomial in derivatives.', 'A general solution contains arbitrary constants; an initial or boundary condition can determine a particular solution.', 'Example: dy/dx=3x² integrates to y=x³+C.'] },
      { title: 'Kinematics of Motion in a Straight Line', points: ['Displacement is change in position; distance is total path length. Velocity is rate of displacement and acceleration is rate of velocity change.', 'For constant acceleration: v=u+at, s=ut+½at², v²=u²+2as.', 'The gradient of a displacement-time graph is velocity; the gradient of a velocity-time graph is acceleration.', 'Example: a body from rest accelerates at 2 m s⁻² for 5 s; v=10 m s⁻¹ and s=25 m.'] },
      { title: 'Analytical Geometry', points: ['Analytical geometry uses coordinates and algebra to study geometric objects.', 'Distance between (x₁,y₁) and (x₂,y₂): d=√((x₂−x₁)²+(y₂−y₁)²); midpoint is the coordinate average.', 'Slope m=(y₂−y₁)/(x₂−x₁); a line can be written y−y₁=m(x−x₁).', 'Parallel non-vertical lines have equal slopes; perpendicular lines have slopes whose product is −1.'] },
      { title: 'Conic Section', points: ['A conic is formed by intersecting a plane with a double cone; the main types are circle, ellipse, parabola and hyperbola.', 'Circle: (x−h)²+(y−k)²=r². Parabola: y²=4ax or x²=4ay in standard positions.', 'Ellipse: x²/a²+y²/b²=1; hyperbola: x²/a²−y²/b²=1 in standard positions.', 'Identify centre, vertex, focus, directrix, axes and eccentricity from the equation.'] },
      { title: 'Inverse Trigonometric Functions and Their Graphs', points: ['Inverse trigonometric functions return an angle from a trigonometric ratio, using restricted domains to make each inverse single-valued.', 'Principal ranges: sin⁻¹x ∈ [−π/2,π/2], cos⁻¹x ∈ [0,π], tan⁻¹x ∈ (−π/2,π/2).', 'Example: sin⁻¹(1/2)=π/6; do not confuse sin⁻¹x with 1/sin x.', 'Sketch graphs with domain, range, intercepts, symmetry and asymptotes where applicable.'] },
      { title: 'Solution of Trigonometric Equations', points: ['Use identities such as sin²x+cos²x=1, 1+tan²x=sec²x and 1+cot²x=cosec²x.', 'Solve within the specified interval first; then use periodicity to express general solutions.', 'Example: sin x=0 gives x=nπ for integer n; on [0,2π], solutions are 0, π and 2π.', 'Check solutions in the original equation and respect domain restrictions.'] },
      { title: 'Numerical Methods', points: ['Numerical methods approximate solutions when exact algebraic methods are difficult or unavailable.', 'Bisection repeatedly halves an interval whose endpoints bracket a root; it is reliable when the function is continuous and signs differ.', "Newton-Raphson iteration: xₙ₊₁=xₙ−f(xₙ)/f'(xₙ), where f'(xₙ)≠0.", 'Report sensible significant figures and verify the approximation by substitution or an error estimate.'] }
    ],
    mcqs: [
      { q: 'If displacement along a straight line is s(t) = t³ − 6t² + 9t metres, what is instantaneous velocity v(t) at t = 2 s?', o: ['−3 m s⁻¹', '0 m s⁻¹', '3 m s⁻¹', '9 m s⁻¹'], a: 0, why: 'Velocity equals the time rate of displacement ds/dt = 3t² − 12t + 9; at t = 2 s, v(2) = 12 − 24 + 9 = −3 m s⁻¹.', confirmedChapter: 'Kinematics of Motion in a Straight Line', confirmedSlo: 'MATH-12-U5-01' },
      { q: 'For rectilinear motion with velocity v(t) = 4t − t² (m s⁻¹), at what time does acceleration a(t) = dv/dt equal zero?', o: ['t = 0 s', 't = 2 s', 't = 4 s', 't = 8 s'], a: 1, why: 'Acceleration a(t) = dv/dt = 4 − 2t vanishes when 4 − 2t = 0, giving t = 2 s.', confirmedChapter: 'Kinematics of Motion in a Straight Line', confirmedSlo: 'MATH-12-U5-02' },
      { q: 'What does the signed area under a velocity–time graph between t₁ and t₂ represent?', o: ['Instantaneous acceleration', 'Total distance travelled', 'Net displacement', 'Average speed squared'], a: 2, why: 'Accumulating velocity over time yields the net change in position (displacement).', confirmedChapter: 'Kinematics of Motion in a Straight Line', confirmedSlo: 'MATH-12-U5-03' },
      { q: 'A particle moves with constant acceleration a = 3 m s⁻² from initial velocity u = 4 m s⁻¹. Distance covered in 4 s is:', o: ['16 m', '24 m', '40 m', '48 m'], a: 2, why: 'Using SUVAT equation s = ut + ½at² gives s = 4(4) + ½(3)(16) = 16 + 24 = 40 m.', confirmedChapter: 'Kinematics of Motion in a Straight Line', confirmedSlo: 'MATH-12-U5-04' },
    ],
    shortQ: [],
    longQ: [
      'Using kinematics equations s = ut + ½at² and v = u + at for motion in a straight line under constant acceleration a, derive v² = u² + 2as and solve for braking distance when u = 20 m s⁻¹, v = 0, a = −5 m s⁻².',
      'For rectilinear motion in a straight line with displacement s(t) = t³ − 6t² + 9t metres, determine velocity v(t) = ds/dt, acceleration a(t) = dv/dt, stationary times where v(t) = 0, and net displacement on t ∈ [0, 4].',
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. ENGLISH
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'english', name: 'English', short: 'ENG', hue: '#34d399',
    units: [
      { title: '1. Lingkuan Gorge (Tu Peng Cheng)', points: ['Theme: peaceful co-existence. Identify the narrator, setting, conflict and how the story presents cooperation and human relationships.', 'Reading skill: infer character and theme from actions and details; support each inference with textual evidence.', 'Vocabulary task: record unfamiliar words, context clues, meanings and an original sentence.'] },
      { title: '2. Population Explosion in Pakistan', points: ['Theme: entrepreneurship. Explain population growth, pressure on resources and possible social and economic effects.', 'Critical thinking: distinguish causes, consequences and proposed solutions; evaluate evidence and avoid unsupported claims.', 'Writing practice: write a balanced paragraph with a topic sentence, evidence and a reasoned conclusion.'] },
      { title: '3. The Income-Tax Man (Mark Twain, 1835–1910)', points: ['Theme: literature and poetry; sub-theme: industrial revolution and moral stories as shown in the contents table.', "Study satire, humour, characterisation and the writer's attitude; identify how irony shapes the reader's response.", 'Language practice: summarise the episode and explain unfamiliar expressions in context.'] },
      { title: '4. Rubaiyat of Omar Khayyam (Edward Fitzgerald, 1809–1883)', points: ['Theme: literature and poetry; sub-theme: spiritualism and reflective thought.', "A rubai is a four-line poetic form. Examine imagery, tone, theme and the speaker's reflections.", 'Poetry response: paraphrase a stanza, identify its central idea and explain one poetic device.'] },
      { title: '5. The Blanket (Floyd Dell, 1887–1969)', points: ['Theme: literature and poetry; sub-theme: human relationships.', 'Track the characters, setting, central situation and emotional change; explain how details reveal relationships.', 'Practise a concise summary and a character-based answer using evidence.'] },
      { title: '6. Stay Hungry - Stay Foolish (Excerpts from ...)', points: ['Theme: soft skills; sub-theme: decision making.', 'Explore curiosity, persistence, learning from setbacks and thoughtful decision-making as presented in the assigned excerpt.', 'Writing practice: connect one message from the text to a real-life example without replacing textual evidence.'] },
      { title: '7. Tobacco and Your Health (A Report)', points: ['Theme: drug education; sub-theme: prevention of drug abuse.', 'Identify report structure, factual claims, health effects and prevention messages in the text.', 'Distinguish fact, opinion and recommendation; summarise the report using accurate information.'] },
      { title: '8. The Sea (James Reeves)', points: ['Theme: nature and natural resources; sub-theme: poetry/literature.', "Study imagery, sound, personification and the poem's presentation of the sea.", 'Explain the central idea and support interpretation with words or images from the poem.'] },
      { title: '9. First Year at Harrow (Sir Winston S. Churchill)', points: ['Theme: soft skills and literature; sub-theme: autobiographical short stories.', 'Identify the autobiographical perspective, setting, challenges and lessons described by the narrator.', "Practise sequencing events and explaining how an experience shapes a person's outlook."] },
      { title: "10. There's a New Planet in Sight (Catherine Clark Fox, 1917–2008)", points: ['Theme: innovation and creativity; sub-theme: innovation and creativity in science.', 'Identify the scientific idea, evidence, imagination and relationship between discovery and creativity in the text.', "Separate established facts from speculation and explain the writer's purpose."] },
      { title: '11. Harvest Hymn (John Betjeman, 1906–1984)', points: ['Theme: nature and natural resources; sub-theme: environment matters.', "Study the poem's imagery, tone, rhythm and presentation of harvest, nature or gratitude.", 'Paraphrase the poem and explain how language creates its mood.'] },
      { title: '12. The Kaghan Valley (Tahir Jahangir)', points: ['Theme: travel and tourism; sub-theme: travel writing/travel guides.', 'Identify descriptive details about landscape, climate, people and travel; note how setting shapes the account.', 'Write a short travel description using sensory details and an organised sequence.'] },
      { title: '13. After Twenty Years (O. Henry, 1862–1910)', points: ['Theme: literature and poetry; sub-theme: human relationships.', "Study plot structure, suspense, irony, character motivation and the story's ending.", 'Explain the significance of the title and support your interpretation with events from the story.'] },
      { title: '14. The Solitary Reaper (William Wordsworth, 1770–1850)', points: ['Theme: nature and natural resources; sub-theme: connecting people and nature, poetry and environment.', "Study speaker, setting, sound imagery, mood and the lasting effect of the reaper's song.", 'Paraphrase selected stanzas and explain how memory and imagination shape the poem.'] },
      { title: '15. The Pearl (Novel) — John Steinbeck', points: ['Theme: SDG/millennium development goals, literature and poetry; sub-theme: human relationships and moral lessons.', "Track Kino, Juana and the pearl's changing significance; examine greed, hope, family, power and consequences.", 'Prepare character profiles, plot sequence, symbols and a theme-based critical response.'] }
    ],
    mcqs: [],
    shortQ: [],
    longQ: [],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. PAKISTAN STUDIES
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'pakstudies', name: 'Pakistan Studies', short: 'PAK', hue: '#4ade80',
    units: [
      { title: 'Section 1: History of Pakistan', points: ['Chapter 1 — Ideology of Pakistan and Initial Problems: study the ideological foundations, political context of the Pakistan movement and major administrative, financial and refugee challenges after independence.', 'Chapter 2 — Political Developments in Pakistan: organise major political events, governments, constitutional milestones and causes/effects in a chronological timeline.', 'Key terms: ideology, nationalism, migration, state-building and political stability. Use evidence and dates from the prescribed text.'] },
      { title: 'Section 2: Geography of Pakistan', points: ['Chapter 3 — Land of Pakistan and Environmental Hazards: physical regions, climate, rivers, resources, natural hazards and disaster-risk reduction.', 'Chapter 4 — Natural Vegetation and Forests of Pakistan: vegetation zones, forest types, ecological value, deforestation and conservation.', 'Example: explain how relief, rainfall and temperature influence vegetation patterns; connect hazards with preparedness and sustainable planning.'] },
      { title: 'Section 3: Resources and Economic Development of Pakistan', points: ['Chapter 5 — Mineral, Power Resources & Telecommunication: mineral resources, energy sources, electricity challenges and the role of communication infrastructure.', 'Chapter 6 — Industry, Livestock and Fish Farming: industrial sectors, livestock economy, fisheries, constraints and opportunities for development.', 'Compare renewable and non-renewable energy; evaluate how transport, skills, investment and technology affect productivity.'] },
      { title: 'Section 4: Cultural Diversity in Pakistan', points: ['Chapter 7 — National Integration and Social Cohesion: language, culture, citizenship, shared identity, inclusion and factors that strengthen national unity.', 'Chapter 8 — Recreation - Tourism: tourism types, major destinations, cultural and natural heritage, economic benefits and responsible tourism.', "Use examples from Pakistan's regions while avoiding stereotypes; explain how cultural diversity can strengthen society."] },
      { title: 'Section 5: Constitution of Pakistan', points: ['Chapter 9 — Constitutional Development: constitutional history, institutions, federal structure, parliamentary government and amendment processes.', 'Chapter 10 — Rights and Responsibilities: fundamental rights, duties of citizens, rule of law, equality and civic participation.', 'Distinguish a constitutional right from a civic responsibility; support answers with the relevant constitutional provisions taught in class.'] },
      { title: 'Section 6: Pakistan and International Affairs', points: ['Chapter 11 — Foreign Policy of Pakistan: national interests, security, trade, diplomacy, regional relations and principles of foreign policy.', "Chapter 12 — Pakistan and International Organizations: Pakistan's participation in the UN, OIC, SAARC and other organisations; aims, roles and limitations.", 'Practise cause-and-effect answers and balanced evaluation of international cooperation.'] }
    ],
    mcqs: [],
    shortQ: [],
    longQ: [],
  },

  {
    id: 'urdu', name: 'اردو', short: 'اردو', hue: '#f59e0b', direction: 'rtl',
    units: [
      { title: 'حصۂ نثر — 1 تا 10', points: ['کتاب کے مندرجات کے مطابق نثری اسباق: کمالِ نفس اور مکارمِ اخلاق، عمر، ماں جی، رستم و سہراب، شاخوں پر چلے ہوئے ہیرے، شروع قصہ کا، بہادر خان کی سرگزشت، کافی، بیمار، نظریۂ پاکستان۔', 'ہر سبق کے لیے خلاصہ، مرکزی خیال، مصنف کا تعارف، مشکل الفاظ، سوالات و جوابات اور عملی سبق تیار کریں۔', 'امتحانی مشق: اقتباس کی تشریح، مختصر سوالات اور سبق کے پیغام پر مبنی سوال۔'] },
      { title: 'حصۂ نظم و حمد و نعت', points: ['فہرستِ مضامین میں حمد، نعت اور نظمیں شامل ہیں؛ تصویر میں درج عنوانات اور صفحہ نمبروں کو اصل کتاب سے ملا کر پڑھیں۔', 'ہر نظم کے لیے شاعر کا تعارف، مرکزی خیال، بند کی تشریح، الفاظ کے معنی اور شعری صنعتیں نوٹ کریں۔', 'تشریح میں پہلے سیاق، پھر آسان مفہوم اور آخر میں متعلقہ پیغام بیان کریں۔'] },
      { title: 'حصۂ غزل', points: ['کتاب کے مندرجات میں پانچ غزلیں درج ہیں؛ ہر غزل کے اشعار، قافیہ، ردیف، مطلع اور مقطع کی شناخت کریں۔', 'غزل کی تشریح میں شعر کا مفہوم، مشکل الفاظ، شاعر کا انداز اور مرکزی کیفیت واضح کریں۔', 'اشعار کو یاد کرنے کے ساتھ ان کا مفہوم اپنے الفاظ میں بیان کرنے کی مشق کریں۔'] },
      { title: 'ناول اور ادبی اصطلاحات', points: ['فہرست میں ناول، رموزِ اوقاف اور ترقیم/ترکیب سے متعلق حصے بھی درج ہیں؛ اصل کتاب کے مطابق عنوانات کی تصدیق کریں۔', 'ناول کے کردار، واقعات، ماحول، پلاٹ اور مرکزی خیال کا چارٹ بنائیں۔', 'ادبی اصطلاحات: تشبیہ، استعارہ، کنایہ، تلمیح، قافیہ، ردیف، مطلع اور مقطع کی تعریف اور مثال لکھیں۔'] }
    ],
    mcqs: [],
    shortQ: [],
    longQ: [],
  },
  {
    id: 'tarjuma', name: 'ترجمۃ القرآن', short: 'قرآن', hue: '#34d399', direction: 'rtl',
    units: [
      { title: '1. تلاوت و ترجمۂ قرآن مجید کے آداب', points: ['درست نیت، احترامِ مصحف، طہارت اور توجہ کے ساتھ تلاوت کے آداب سیکھیں۔', 'ترجمہ پڑھتے وقت عربی الفاظ، سیاق و سباق اور درست مفہوم کا خیال رکھیں.'] },
      { title: '2. عمومی ہدایات', points: ['کتاب میں دی گئی عمومی ہدایات اور امتحانی طریقۂ کار کو پڑھیں۔', 'مقررہ آیات، الفاظ کے معانی اور ترجمے کی حد استاد/FBISE کی تازہ ہدایات سے ملائیں.'] },
      { title: '3. حاصلِ مطالعہ', points: ['سبق کے اختتام پر دیے گئے learning outcomes کے مطابق تلاوت، لفظی معنی، ترجمہ اور فہم کی مشق کریں.'] },
      { title: '4. سورۃ النساء', points: ['مقررہ آیات کی درست تلاوت، اہم الفاظ کے معنی اور رواں اردو ترجمہ تیار کریں.', 'مرکزی مضامین اور سوالات اصل کتاب کے مقررہ حصے سے اخذ کریں.'] },
      { title: '5. سورۃ المائدہ', points: ['مقررہ آیات کی تلاوت، ترجمہ اور اہم الفاظ کی مشق کریں.', 'مرکزی مضمون کو اپنے الفاظ میں مختصر بیان کریں.'] },
      { title: '6. سورۃ النور', points: ['مقررہ آیات کا ترجمہ، سیاق اور اہم الفاظ سمجھیں.', 'کتاب میں بیان کردہ اخلاقی و معاشرتی تعلیمات کو نوٹ کریں.'] },
      { title: '7. سورۃ الاحزاب', points: ['مقررہ آیات کی تلاوت اور لفظی و بامحاورہ ترجمہ تیار کریں.', 'اہم مضامین اور مختصر سوالات کی دہرائی کریں.'] },
      { title: '8. سورۃ محمد', points: ['مقررہ آیات کے الفاظ اور ترجمہ پڑھیں.', 'مرکزی مضمون کو درست اور واضح انداز میں بیان کریں.'] },
      { title: '9. سورۃ الفتح', points: ['منتخب آیات کی تلاوت اور ترجمہ کی مشق کریں.', 'اہم الفاظ اور مرکزی نکات یاد کریں.'] },
      { title: '10. سورۃ الحجرات', points: ['مقررہ آیات کی تلاوت، ترجمہ اور مفہوم سمجھیں.', 'اخلاقی و معاشرتی آداب سے متعلق کتابی نکات نوٹ کریں.'] },
      { title: '11. سورۃ الحديد', points: ['مقررہ آیات کی تلاوت، اہم الفاظ اور ترجمہ تیار کریں.', 'سبق کے مرکزی مضمون اور سوالات کی مشق کریں.'] },
      { title: '12. سورۃ المجادلة', points: ['مقررہ آیات کا درست تلفظ اور ترجمہ پڑھیں.', 'اہم الفاظ اور بنیادی پیغام کی دہرائی کریں.'] },
      { title: '13. سورۃ الحشر', points: ['مقررہ آیات کی تلاوت اور ترجمہ تیار کریں.', 'مرکزی مضمون اور اہم الفاظ اصل کتاب سے نوٹ کریں.'] },
      { title: '14. سورۃ الممتحنة', points: ['مقررہ آیات کے الفاظ، ترجمہ اور مفہوم سمجھیں.', 'متعلقہ سوالات کی تحریری مشق کریں.'] },
      { title: '15. سورۃ الصف', points: ['مقررہ آیات کی تلاوت، لفظی معنی اور رواں ترجمہ تیار کریں.', 'اہم مضامین کی دہرائی کریں.'] },
      { title: '16. سورۃ الجمعة', points: ['مقررہ آیات کی تلاوت اور ترجمہ کی مشق کریں.', 'مرکزی خیال اور اہم الفاظ نوٹ کریں.'] },
      { title: '17. سورۃ المنافقون', points: ['مقررہ آیات کا درست تلفظ، الفاظ کے معنی اور ترجمہ پڑھیں.', 'کتاب کے مطابق مرکزی مضمون اور سوالات تیار کریں.'] },
      { title: '18. سورۃ التغابن', points: ['مقررہ آیات کی تلاوت اور ترجمہ تیار کریں.', 'اہم الفاظ اور بنیادی تعلیمات کی دہرائی کریں.'] },
      { title: '19. سورۃ الطلاق', points: ['مقررہ آیات کا ترجمہ اور سیاق و سباق سمجھیں.', 'مشکل الفاظ اور مختصر سوالات کی مشق کریں.'] },
      { title: '20. سورۃ التحريم', points: ['مقررہ آیات کی تلاوت، لفظی معنی اور بامحاورہ ترجمہ تیار کریں.', 'مرکزی مضمون کو مختصر انداز میں بیان کریں.'] },
      { title: '21. ماڈل پیپر', points: ['کتاب کے ماڈل پیپر کو وقت مقرر کر کے حل کریں.', 'غلطیوں کی فہرست بنائیں اور کمزور حصوں کی دوبارہ مشق کریں.'] },
      { title: '22. رموزِ اوقاف', points: ['وقف، سکتہ اور دیگر رموزِ اوقاف کی علامات اور استعمال کتاب کے مطابق سیکھیں.', 'تلاوت میں درست وقف اور ابتدا کی مشق کریں.'] },
      { title: '23. ترکیبیں', points: ['کتاب میں دی گئی ترکیبوں/مشقی حصوں کو مثالوں کے ساتھ سمجھیں.', 'صرف وہی ترکیبیں تیار کریں جو آپ کے ایڈیشن اور استاد کی مقررہ فہرست میں شامل ہیں.'] }
    ],
    mcqs: [],
    shortQ: [],
    longQ: [],
  }
];


// ── Merge extra question banks / revision points (src/data/studyBankA.ts, studyBankB.ts) ──
// Options are rotated deterministically so the correct answer is not always in the same slot.
const rotateMcq = (q: Mcq, i: number): Mcq => {
  const n = q.o.length; const k = i % n;
  if (!k) return q;
  return { ...q, o: q.o.map((_, j) => q.o[(j + n - k) % n]), a: (q.a + k) % n };
};
const normItem = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// Class 12 ICS (FBISE HSSC-II NBF New Syllabus) filter: prunes legacy PTB/old-course and Class 6–11 items.
const OUT_OF_ICS_RE: Record<string, RegExp> = {
  cs: /(?:c\+\+|destructor\s*\(~|~classname|virtual destructor|turbo c|ms[\s-]?access|microsoft access|stdio\.h|conio\.h|printf\(|scanf\(|getch\(|clrscr\()/i,
  physics: /\b(ohm.?s law|resistor|resistance of|wheatstone|potentiometer|kirchhoff|ammeter|voltmeter|galvanometer|solenoid|ampere.?s circuital|transistor|bjt|op[- ]amp|rectifier|p[- ]n junction|logic gate|convex lens|concave mirror|convex mirror|lens maker|mirror formula|focal length|refractive index|prism|snell|total internal reflection|critical angle|young.?s modulus|bulk modulus|poisson.?s ratio|tensile stress|tensile strain|bohr.?s|millikan|angle of dip|vernier|screw gauge|starts from rest and accelerates|2 kg mass accelerates|which law is expressed as f = ma|si unit of force|si unit of power|seven si base|energy possessed by a moving body|dimensional analysis.*2as|diamagnetic|paramagnetic|repeating a measurement|which statement about work in mechanics|work done by a force perpendicular|which of these quantities is a vector|sound waves in air|intrinsic semiconductors)\b/i,
  math: /\b(determinant|matrix|matrices|singular|cramer|row.?echelon|vectors?\b(?! quantity)|dot product|cross product|scalar triple|coplanar|parallelepiped|unit vector perpendicular|probability|mutually exclusive|independent events|fair six-sided die|coin toss|red and blue balls|bayes|permutations?|combinations?|choose \d+ students|arranged on a shelf|arithmetic progression|arithmetic series|geometric series|binomial theorem|complex number|principal argument|hcf of|next prime|solve 2x \+|log10\(|discriminant of a quadratic|roots of x\^2|mean of 2, 4|linear programming|feasible region|corner[- ]point|mensuration|sphere volume|cone volume|cylinder volume|trapezium area)\b/i,
};

function isClass12IcsItem(subjectId: string, text: string): boolean {
  const re = OUT_OF_ICS_RE[subjectId];
  return !re || !re.test(text);
}

{
  const BANKS = { ...BANK_A, ...BANK_B };
  for (const [id, added] of [...Object.entries(BANK_C), ...Object.entries(X_BANK), ...Object.entries(X2_BANK), ...Object.entries(BANK_D), ...Object.entries(BANK_E), ...Object.entries(BANK_F_V27), ...Object.entries(BANK_F), ...Object.entries(BANK_G), ...Object.entries(BANK_H), ...Object.entries(BANK_I), ...Object.entries(BANK_J), ...Object.entries(BANK_K), ...Object.entries(BANK_L), ...Object.entries(BANK_M), ...Object.entries(BANK_N), ...Object.entries(BANK_O), ...Object.entries(SCIENCE_EXTRA_BANK), ...Object.entries(GRAMMAR_BANK), ...Object.entries(SCALE25_SCI_BANK), ...Object.entries(SCALE25_HUM_BANK), ...Object.entries(X7_SUBJECTS), ...Object.entries(X8_SUBJECTS), ...Object.entries(X9_SUBJECTS), ...Object.entries(X10_SUBJECTS), ...Object.entries(X11_SUBJECTS), ...Object.entries(X12_SUBJECTS), ...Object.entries(X13_SUBJECTS), ...Object.entries(X14_SUBJECTS), ...Object.entries(BASICS_AND_GRAMMAR_BANK), ...Object.entries(CHAPTER_COMPLETION_BANK), ...Object.entries(LANGUAGE_CHAPTER_BANK), ...Object.entries(SLO_CONCEPT_BANK), ...Object.entries(X16_SUBJECTS), ...Object.entries(X18_SUBJECTS), ...Object.entries(X19_SUBJECTS), ...Object.entries(X20_SUBJECTS), ...Object.entries(X21_SUBJECTS)]) {
    const existing = BANKS[id];
    BANKS[id] = existing ? { ...existing, mcqs: [...existing.mcqs, ...added.mcqs], shortQ: [...existing.shortQ, ...added.shortQ], longQ: [...existing.longQ, ...added.longQ], extraPoints: { ...existing.extraPoints, ...Object.fromEntries(Object.entries(added.extraPoints ?? {}).map(([i, points]) => [i, [...(existing.extraPoints?.[Number(i)] ?? []), ...points]])) } } : added;
  }
  for (const sub of ALL_SUBJECTS) {
    const b = BANKS[sub.id]; if (!b) continue;
    const haveMcq = new Set(sub.mcqs.map(x => normItem(x.q)));
    const haveShort = new Set(sub.shortQ.map(normItem));
    const haveLong = new Set(sub.longQ.map(normItem));
    b.mcqs.forEach((x, i) => {
      if (!isClass12IcsItem(sub.id, `${x.q} ${x.o.join(' ')}`)) return;
      const k = normItem(x.q);
      if (haveMcq.has(k)) return;
      haveMcq.add(k);
      sub.mcqs.push(rotateMcq(x, i + 1));
    });
    for (const q of b.shortQ) {
      if (!isClass12IcsItem(sub.id, q)) continue;
      const k = normItem(q);
      if (!haveShort.has(k)) { haveShort.add(k); sub.shortQ.push(q); }
    }
    for (const q of b.longQ) {
      if (!isClass12IcsItem(sub.id, q)) continue;
      const k = normItem(q);
      if (!haveLong.has(k)) { haveLong.add(k); sub.longQ.push(q); }
    }
    if (b.extraPoints) for (const [idx, pts] of Object.entries(b.extraPoints)) { const u = sub.units[Number(idx)]; if (u) u.points.push(...pts.filter(p => isClass12IcsItem(sub.id, p))); }
  }
}

// v1.6 additive chapter support: preserve prescribed chapter titles and existing notes.
for (const sub of ALL_SUBJECTS) {
  const extra = CHAPTER_EXPANSION[sub.id];
  if (!extra) continue;
  const existingMcqs = new Set(sub.mcqs.map(q => normItem(q.q)));
  const existingShort = new Set(sub.shortQ.map(normItem));
  const existingLong = new Set(sub.longQ.map(normItem));
  for (const q of extra.mcqs) {
    if (!isClass12IcsItem(sub.id, `${q.q} ${q.o.join(' ')}`)) continue;
    const k = normItem(q.q);
    if (!existingMcqs.has(k)) { existingMcqs.add(k); sub.mcqs.push(q); }
  }
  for (const q of extra.shortQ) {
    if (!isClass12IcsItem(sub.id, q)) continue;
    const k = normItem(q);
    if (!existingShort.has(k)) { existingShort.add(k); sub.shortQ.push(q); }
  }
  for (const q of extra.longQ) {
    if (!isClass12IcsItem(sub.id, q)) continue;
    const k = normItem(q);
    if (!existingLong.has(k)) { existingLong.add(k); sub.longQ.push(q); }
  }
  sub.units.forEach((unit, index) => {
    const support = extra.chapters[index];
    if (!support) return;
    unit.outcomes = support.outcomes;
    unit.workedExample = support.example;
    unit.checkpoint = support.check;
  });
}

// NOVA is focused on the HSSC-II (2nd Year) ICS study track (7 core subjects).
const HSSC_II_IDS = ['cs', 'physics', 'math', 'english', 'urdu', 'tarjuma', 'pakstudies'];
export const HSSC_II_SUBJECTS: Subject[] = ALL_SUBJECTS.filter(s => HSSC_II_IDS.includes(s.id));
for (const sub of HSSC_II_SUBJECTS) {
  const unitTitles = sub.units.map(u => u.title);
  sub.mcqs = sub.mcqs.map((m, idx) => annotateSubjectMcq(sub.id, unitTitles, m, idx));
}
// NOVA is configured for HSSC-II (2nd Year) only. Shared modules use this list.
export const SUBJECTS: Subject[] = HSSC_II_SUBJECTS;

// ═════════════════════════════════════════════════════════════════════════════
// STARTER DECK — first-load flashcards for the Review module
// ═════════════════════════════════════════════════════════════════════════════
export interface StarterCard { subject: string; front: string; back: string }
export const STARTER_DECK: StarterCard[] = [
  { subject: 'ENG', front: 'Affect vs effect?', back: 'Affect = verb (to influence); effect = noun (result).' },
  { subject: 'ENG', front: 'Principal vs principle?', back: 'Principal = head/main; principle = rule or belief.' },
  { subject: 'ENG', front: 'Meaning of "once in a blue moon"?', back: 'Very rarely.' },
  { subject: 'ENG', front: 'Plural of "crisis"?', back: 'Crises.' },
  { subject: 'ENG', front: '"Since" vs "for" (time)?', back: 'Since + starting point (since Monday); for + duration (for two days).' },
  { subject: 'ENG', front: 'Stationary vs stationery?', back: 'Stationary = not moving; stationery = writing materials.' },
  { subject: 'ENG', front: 'Fewer vs less?', back: 'Fewer for countable nouns (fewer books); less for uncountable (less water).' },
  { subject: 'ENG', front: 'Passive of "She writes a letter"?', back: '"A letter is written by her."' },
  { subject: 'CS', front: 'What does 3NF eliminate?', back: 'Transitive dependencies of non-key attributes on other non-key attributes.' },
  { subject: 'CS', front: 'Python set vs list?', back: 'Set stores unique unordered elements with fast O(1) lookup; list is ordered and allows duplicates.' },
  { subject: 'PHY', front: 'Defining equation of SHM?', back: 'a = −ω²x (acceleration is proportional to displacement and directed toward equilibrium).' },
  { subject: 'PHY', front: 'SI unit of capacitance?', back: 'Farad (F = C/V); typically expressed in μF (10⁻⁶ F).' },
  { subject: 'MATH', front: 'Power rule derivative of xⁿ?', back: 'd/dx(xⁿ) = n xⁿ⁻¹.' },
  { subject: 'MATH', front: 'Eccentricity of parabola vs ellipse?', back: 'Parabola: e = 1; Ellipse: 0 < e < 1; Hyperbola: e > 1.' },
  { subject: 'QURAN', front: 'Surah Al-Hujurat central social rule?', back: 'Verify reports carefully before acting (تَبَیُّن) and avoid mockery, suspicion, and backbiting.' },
];

// Extra cards for every HSSC-II subject (src/data/studyCards.ts + expansionV1151RichData.ts)
STARTER_DECK.push(...[...EXTRA_CARDS, ...X16_STARTER_CARDS, ...X18_STARTER_CARDS, ...X19_STARTER_CARDS, ...X20_EXTRA_CARDS, ...X21_EXTRA_CARDS].filter(c => c.subject !== 'ETH' && !STARTER_DECK.some(d => d.front.toLowerCase() === c.front.toLowerCase())));
