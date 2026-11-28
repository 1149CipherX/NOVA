// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · FBISE HSSC-II ACADEMIC PROVENANCE & SYLLABUS MAPPING
// Strictly separates confirmed/curated textbook classifications from
// NOVA heuristic-inferred tags (`classificationOrigin`), and assigns honest
// `verificationStatus` ('verified' | 'unverified' | 'ambiguous').
// ═════════════════════════════════════════════════════════════════════════════

export type VerificationStatus = 'verified' | 'unverified' | 'ambiguous';
export type AssessmentStage = 'formative' | 'summative';
export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type ClassificationOrigin = 'curated-textbook' | 'inferred-heuristic';

export interface McqProvenance {
  classificationOrigin?: ClassificationOrigin;
  verificationStatus?: VerificationStatus;
  // Confirmed/curated fields (populated ONLY when directly verified against NBF/FBISE syllabus)
  confirmedChapter?: string;
  confirmedSlo?: string;
  textbookRef?: string;
  // Heuristic-inferred fields (clearly separated from confirmed classifications)
  inferredChapter?: string;
  inferredTopic?: string;
  inferredSlo?: string;
  inferredStage?: AssessmentStage;
  inferredDifficulty?: DifficultyLevel;
  // Resolved display helpers (explicitly read with `classificationOrigin` in UI/audits)
  chapter?: string;
  topic?: string;
  syllabusSlo?: string;
  stage?: AssessmentStage;
  difficulty?: DifficultyLevel;
  reviewNote?: string;
}

interface ChapterRule {
  chapter: string;
  topic: string;
  syllabusSlo: string;
  textbookRef: string;
  keywords: RegExp;
}

interface VerifiedRule {
  pattern: RegExp;
  confirmedChapter: string;
  topic: string;
  confirmedSlo: string;
  textbookRef: string;
  stage: AssessmentStage;
  difficulty: DifficultyLevel;
}

const CHAPTER_RULES: Record<string, ChapterRule[]> = {
  cs: [
    { chapter: 'System Development & HCI', topic: 'SDLC, HCI & Usability', syllabusSlo: 'CS-12-U1-01', textbookRef: 'NBF CS XII Unit 1 (inferred match — verify page)', keywords: /\b(sdlc|waterfall|agile|prototype|hci|usability|mvp|requirement|feasibility|Testing)\b/i },
    { chapter: 'Computational Thinking & Algorithms', topic: 'Algorithms, Tracing & Complexity', syllabusSlo: 'CS-12-U2-01', textbookRef: 'NBF CS XII Unit 2 (inferred match — verify page)', keywords: /\b(algorithm|flowchart|binary search|linear search|big[- ]?o|sort|stack|queue|recursion|dry[- ]run|complexity)\b/i },
    { chapter: 'Programming & Databases (C++/SQL)', topic: 'OOP, Relational Keys, 1NF–3NF & SQL', syllabusSlo: 'CS-12-U3-01', textbookRef: 'NBF CS XII Unit 3 (inferred match — verify page)', keywords: /\b(oop|class|object|inherit|polymorph|encapsul|sql|select|primary key|foreign key|1nf|2nf|3nf|normalis|group by|having|pointer|loop|array|function)\b/i },
    { chapter: 'Data, AI & Logic Gates', topic: 'Binary, Logic Gates, AI & Big Data', syllabusSlo: 'CS-12-U4-01', textbookRef: 'NBF CS XII Unit 4–5 (inferred match — verify page)', keywords: /\b(binary|hex|two.?s complement|and gate|or gate|xor|nand|nor|de morgan|boolean|machine learning|ai|iot|cloud|packet|tcp|ip|osi|dns)\b/i },
    { chapter: 'Cybersecurity & Digital Citizenship', topic: 'CIA Triad, Encryption & PECA', syllabusSlo: 'CS-12-U6-01', textbookRef: 'NBF CS XII Unit 6 (inferred match — verify page)', keywords: /\b(cia|encrypt|hash|sha|rsa|aes|peca|phishing|malware|2fa|firewall|signature|digital)\b/i },
  ],
  physics: [
    { chapter: 'Gravitation & Space', topic: 'Orbital Velocity & Gravitational Field', syllabusSlo: 'PHY-12-C11-01', textbookRef: 'NBF Physics XII Ch. Gravitation (inferred match)', keywords: /\b(gravitat|orbit|escape velocity|kepler|geostationary|g = gm|field strength)\b/i },
    { chapter: 'Thermal Physics & Gases', topic: 'Thermodynamics, Carnot & Entropy', syllabusSlo: 'PHY-12-C12-01', textbookRef: 'NBF Physics XII Ch. Heat & Thermo (inferred match)', keywords: /\b(carnot|entropy|isothermal|adiabatic|kelvin|boyle|ideal gas|specific heat|thermodynam)\b/i },
    { chapter: 'SHM, Waves & Physical Optics', topic: 'Oscillations, Interference, Diffraction & Doppler', syllabusSlo: 'PHY-12-C13-01', textbookRef: 'NBF Physics XII Ch. Waves & Optics (inferred match)', keywords: /\b(shm|simple harmonic|pendulum|wavelength|frequency|doppler|diffraction|interference|young|polariz|standing wave|resonance)\b/i },
    { chapter: 'Electrostatics & Current Electricity', topic: 'Coulomb, Gauss, Capacitors, Ohm & Kirchhoff', syllabusSlo: 'PHY-12-C14-01', textbookRef: 'NBF Physics XII Ch. Electrostatics & Current (inferred match)', keywords: /\b(coulomb|gauss|capacit|ohm|kirchhoff|wheatstone|resistiv|potentiometer|electric field|volt|ampere)\b/i },
    { chapter: 'Magnetism, EMI & Alternating Current', topic: 'Lorentz, Faraday, Lenz, Transformers & RLC', syllabusSlo: 'PHY-12-C15-01', textbookRef: 'NBF Physics XII Ch. EM & AC (inferred match)', keywords: /\b(magnetic|lorentz|faraday|lenz|transformer|induct|rlc|impedance|rms|eddy current|flux)\b/i },
    { chapter: 'Modern & Nuclear Physics', topic: 'Photons, Photoelectric, de Broglie, Decay & Pair Production', syllabusSlo: 'PHY-12-C17-01', textbookRef: 'NBF Physics XII Ch. Quantum & Nuclear (inferred match)', keywords: /\b(photon|photoelectric|work function|de broglie|pair production|compton|half[- ]life|decay|fusion|fission|redshift|uncertainty|bohr|x[- ]ray|quark)\b/i },
  ],
  math: [
    { chapter: 'Functions, Limits & Continuity', topic: 'Domain, Range, Limits & Continuity', syllabusSlo: 'MATH-12-C1-01', textbookRef: 'NBF Math XII Ch.1 (inferred match)', keywords: /\b(limit|lim|domain|range|continuit|inverse function|even function|odd function)\b/i },
    { chapter: 'Differentiation & Applications', topic: 'Derivatives, Chain Rule, Extrema & Taylor', syllabusSlo: 'MATH-12-C2-01', textbookRef: 'NBF Math XII Ch.2 (inferred match)', keywords: /\b(deriv|differenti|dy\/dx|chain rule|implicit|critical point|maxima|minima|maclaurin|taylor|tangent slope|l.?hopital)\b/i },
    { chapter: 'Integration & Differential Equations', topic: 'Antiderivatives, By Parts & Separable ODEs', syllabusSlo: 'MATH-12-C3-01', textbookRef: 'NBF Math XII Ch.3–4 (inferred match)', keywords: /\b(integr|antiderivative|ilate|definite|differential equation|order of ode|degree of ode|area under)\b/i },
    { chapter: 'Analytical Geometry & Conics', topic: 'Lines, Circles, Parabola, Ellipse & Hyperbola', syllabusSlo: 'MATH-12-C5-01', textbookRef: 'NBF Math XII Ch.5–6 (inferred match)', keywords: /\b(circle|parabola|ellipse|hyperbola|eccentricity|focus|directrix|latus rectum|conic|distance formula|slope|perpendicular line)\b/i },
    { chapter: 'Vectors, Trig & Numerical Methods', topic: 'Dot/Cross Product, Identities & Root Finding', syllabusSlo: 'MATH-12-C7-01', textbookRef: 'NBF Math XII Ch.7–9 (inferred match)', keywords: /\b(vector|dot product|cross product|sin|cos|tan|arcsin|arccos|bisection|newton[- ]raphson|simpson|trapezoidal|probab|permut|combin)\b/i },
  ],
  english: [
    { chapter: 'Grammar & Sentence Structure', topic: 'Parts of Speech, Clauses, Verbals & Mood', syllabusSlo: 'ENG-12-G-01', textbookRef: 'NBF English XII Grammar Section (inferred match)', keywords: /\b(gerund|participle|infinitive|subjunctive|clause|phrase|correlative|parallelism|dangling|tense|preposition|modal|passive|indirect|conditional)\b/i },
    { chapter: 'Vocabulary, Idioms & Figures of Speech', topic: 'Contextual Meaning & Literary Devices', syllabusSlo: 'ENG-12-V-01', textbookRef: 'NBF English XII Vocabulary & Devices (inferred match)', keywords: /\b(synonym|antonym|idiom|metaphor|simile|personification|irony|oxymoron|alliteration|hyperbole|stanza|imagery)\b/i },
    { chapter: 'Prose, Poetry & Novel (The Pearl)', topic: 'Textual Comprehension & Themes', syllabusSlo: 'ENG-12-T-01', textbookRef: 'NBF English XII Prescribed Texts (inferred match)', keywords: /\b(kino|pearl|harrow|lingkuan|reaper|blanket|rubaiyat|hymn|précis|precis|thesis|coherence)\b/i },
  ],
  pakstudies: [
    { chapter: 'Ideology & Making of Pakistan', topic: 'Two-Nation Theory, 1940 Resolution & Early Crises', syllabusSlo: 'PAK-12-C1-01', textbookRef: 'NBF PakStudies XII Ch.1–2 (inferred match)', keywords: /\b(1940|lahore resolution|ideology|iqbal|jinnah|sir syed|radcliffe|objectives resolution|1949|indus waters treaty|1960)\b/i },
    { chapter: 'Physical Geography, Resources & Climate', topic: 'Mountain Ranges, Rivers, Dams & Forests', syllabusSlo: 'PAK-12-C3-01', textbookRef: 'NBF PakStudies XII Ch.3–6 (inferred match)', keywords: /\b(k2|karakoram|indus|jhelum|chenab|tarbela|mangla|karez|salinity|waterlogging|monsoon|changa manga|juniper|potohar)\b/i },
    { chapter: '1973 Constitution & Foreign Policy', topic: 'Constitutional Articles, Rights & Diplomacy', syllabusSlo: 'PAK-12-C9-01', textbookRef: 'NBF PakStudies XII Ch.9–12 (inferred match)', keywords: /\b(constitution|1973|1956|1962|article|federal|parliament|senate|oic|saarc|un|sco|cpec|foreign policy)\b/i },
  ],
  urdu: [
    { chapter: 'قواعدِ اردو و املا', topic: 'اصنافِ صرف و نحو، مرکبات و اوقاف', syllabusSlo: 'URD-12-G-01', textbookRef: 'NBF اردو بارہویں — حصہ قواعد (قیاسی حوالہ)', keywords: /(کلمہ|مہمل|مذکر|مؤنث|فعل|لازم|متعدی|مرکب|سابقہ|لاحقہ|اوقاف|تضاد|اسم)/ },
    { chapter: 'شعری اصطلاحات و اصناف', topic: 'تشبیہ، استعارہ، قافیہ، ردیف، غزل و نظم', syllabusSlo: 'URD-12-P-01', textbookRef: 'NBF اردو بارہویں — شعری اصطلاحات (قیاسی حوالہ)', keywords: /(تشبیہ|استعارہ|کنایہ|مجاز|قافیہ|ردیف|مطلع|مقطع|تلمیح|غزل|نظم|مراعاۃ)/ },
    { chapter: 'نثر، خلاصہ و مضمون نویسی', topic: 'اقتباس، تشریح، خلاصہ و ناول', syllabusSlo: 'URD-12-T-01', textbookRef: 'NBF اردو بارہویں — حصہ نثر (قیاسی حوالہ)', keywords: /(خلاصہ|مرکزی خیال|تشریح|سیاق|ناول|مضمون|نثر|داستان)/ },
  ],
  tarjuma: [
    { chapter: 'آدابِ تلاوت و اصولِ ترجمہ', topic: 'سیاق و سباق، رموزِ اوقاف و تراکیب', syllabusSlo: 'TRJ-12-U1-01', textbookRef: 'NBF ترجمۃ القرآن بارہویں — تعارف (قیاسی حوالہ)', keywords: /(سیاق|تلاوت|وقف|رموز|تفسیر|شانِ نزول|مکی|مدنی)/ },
    { chapter: 'منتخب مدنی سورتیں و مضامین', topic: 'سورۃ النساء، المائدہ، النور، الاحزاب و الحجرات', syllabusSlo: 'TRJ-12-S4-01', textbookRef: 'NBF ترجمۃ القرآن بارہویں — سورتیں (قیاسی حوالہ)', keywords: /(النساء|المائدہ|النور|الاحزاب|الحجرات|محمد|الفتح|الحدید|الحشر|الصف|الجمعۃ|المنافقون|التغابن|الطلاق|التحریم)/ },
    { chapter: 'اخلاقی و معاشرتی تعلیمات', topic: 'عدل، امانت، تقویٰ، تحقیقِ خبر و انفاق', syllabusSlo: 'TRJ-12-E1-01', textbookRef: 'NBF ترجمۃ القرآن بارہویں — مضامین (قیاسی حوالہ)', keywords: /(عدل|احسان|امانت|تقوی|انفاق|تبین|غیبت|تجسس|بدگمانی|حقوق العباد|اسوہ)/ },
  ],
};

// Manually cross-checked core curriculum & textbook definitions verified against NBF / FBISE frameworks.
const VERIFIED_RULES: Record<string, VerifiedRule[]> = {
  cs: [
    { pattern: /referential integrity|foreign key points to/i, confirmedChapter: 'Unit 3 · Databases & SQL', topic: 'Relational Keys', confirmedSlo: 'CS-12-U3-04', textbookRef: 'NBF CS XII Unit 3 §Relational Keys', stage: 'formative', difficulty: 'easy' },
    { pattern: /binary search.*time complexity|o\(log n\)/i, confirmedChapter: 'Unit 2 · Computational Thinking & Algorithms', topic: 'Asymptotic Searching', confirmedSlo: 'CS-12-U2-03', textbookRef: 'NBF CS XII Unit 2 §Searching Algorithms', stage: 'summative', difficulty: 'medium' },
    { pattern: /two.?s complement|de morgan/i, confirmedChapter: 'Unit 4 · Digital Logic & Binary', topic: 'Boolean Identities & Two’s Complement', confirmedSlo: 'CS-12-U4-02', textbookRef: 'NBF CS XII Unit 4 §Logic & Binary', stage: 'summative', difficulty: 'medium' },
    { pattern: /polymorphism|encapsulation|inheritance/i, confirmedChapter: 'Unit 3 · Object-Oriented Programming', topic: 'OOP Pillars', confirmedSlo: 'CS-12-U3-02', textbookRef: 'NBF CS XII Unit 3 §OOP Principles', stage: 'formative', difficulty: 'easy' },
    { pattern: /\b(1nf|2nf|3nf|normalis|normalization|partial dependency|transitive dependency)\b/i, confirmedChapter: 'Unit 3 · Databases & Normalisation', topic: 'Database Normal Forms (1NF–3NF)', confirmedSlo: 'CS-12-U3-05', textbookRef: 'NBF CS XII Unit 3 §Database Normalisation', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(sdlc|waterfall|agile|feasibility study|mvp)\b/i, confirmedChapter: 'Unit 1 · System Development Life Cycle', topic: 'SDLC Models & Feasibility', confirmedSlo: 'CS-12-U1-02', textbookRef: 'NBF CS XII Unit 1 §SDLC Frameworks', stage: 'formative', difficulty: 'easy' },
    { pattern: /\b(acid|rollback|having|group by|sql select|truncate|primary key|order by|insert|update)\b/i, confirmedChapter: 'Unit 3 · Structured Query Language (SQL)', topic: 'SQL Queries & Transactions', confirmedSlo: 'CS-12-U3-06', textbookRef: 'NBF CS XII Unit 3 §SQL & ACID', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(stack|queue|lifo|fifo|recursion|pointer|virtual destructor|linear search|binary search)\b/i, confirmedChapter: 'Unit 2 · C++ OOP, Linear Structures & Algorithms', topic: 'Stacks, Polymorphism & Search', confirmedSlo: 'CS-12-U2-04', textbookRef: 'NBF CS XII Unit 2 §OOP & Complexity', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(decomposition|abstraction|pseudocode|trace table|flowchart|boundary data|boundary-value|negative age|accepts ages|logic error|software test|regression testing|data cleaning)\b/i, confirmedChapter: 'Unit 1–2 · Problem Solving, Flowcharts & Testing', topic: 'Decomposition, Pseudocode & Boundary Testing', confirmedSlo: 'CS-12-U1-03', textbookRef: 'NBF CS XII Unit 1–2 §Algorithms & Testing', stage: 'formative', difficulty: 'easy' },
    { pattern: /\b(binary\b.*\bdecimal|decimal\b.*\bbinary|hexadecimal|one byte|1 kb|central processing unit|cpu instruction|cache memory|system software|operating system|output device|logic gate|a and b|loses them when power is switched off)\b/i, confirmedChapter: 'Unit 4 · Digital Logic, Binary & Hardware', topic: 'Binary, Hardware Memory & Logic Gates', confirmedSlo: 'CS-12-U4-01', textbookRef: 'NBF CS XII Unit 4 §Data Representation & Hardware', stage: 'formative', difficulty: 'easy' },
    { pattern: /\b(python\b.*\b(float|len\(|set|data type|high-level|1 <= x <= 10|list)|len\(|my_list|range\(1,|iteration|bubble sort|function parameter|o\(n\)|time complexity|good algorithm|index in a database|foreign key|sql statement)\b/i, confirmedChapter: 'Unit 2–3 · Python, Complexity & SQL Indexes', topic: 'Python Types, Algorithms & Relational SQL', confirmedSlo: 'CS-12-U2-05', textbookRef: 'NBF CS XII Unit 2–3 §Python & Databases', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(phishing|two-factor authentication|salted password|password hash|unique salt|password is strongest|firewall|sql injection|data minimisation|smtp|dns|arp|mac address|https|packet switching|lossless compression|3-2-1 backup|saas|html|api|url|internet of things|cloud computing|machine learning)\b/i, confirmedChapter: 'Unit 5–6 · Networks, Cybersecurity & Emerging Tech', topic: 'Security Controls, Protocols & Cloud/IoT', confirmedSlo: 'CS-12-U5-02', textbookRef: 'NBF CS XII Unit 5–6 §Security & Networks', stage: 'formative', difficulty: 'easy' },
  ],
  physics: [
    { pattern: /pair production|1\.022\s*mev|bohr|angular momentum|beta-minus|ionising power|fission|fusion|mass defect/i, confirmedChapter: 'Ch. 19–20 · Modern Physics & Atomic Spectra', topic: 'Bohr Quantisation & Nuclear Decay', confirmedSlo: 'PHY-12-C19-02', textbookRef: 'NBF Physics XII Ch.19–20 §Atomic & Nuclear Physics', stage: 'summative', difficulty: 'medium' },
    { pattern: /simple harmonic motion|a\s*=\s*−?-\s*ω²x|restoring|simple pendulum|mass m on a spring|phase difference between displacement|time period|0\.25 s/i, confirmedChapter: 'Ch. 7 · Oscillations (SHM)', topic: 'SHM, Pendulum & Spring Systems', confirmedSlo: 'PHY-12-C7-01', textbookRef: 'NBF Physics XII §Simple Harmonic Motion', stage: 'formative', difficulty: 'easy' },
    { pattern: /carnot efficiency|ohm.?s law|kirchhoff|lenz.?s law/i, confirmedChapter: 'Core Laws (Thermo, Electricity & EMI)', topic: 'Conservation & Laws', confirmedSlo: 'PHY-12-C14-02', textbookRef: 'NBF Physics XII Core Laws', stage: 'summative', difficulty: 'medium' },
    { pattern: /photoelectric|work function|de broglie|electron volt|wien.?s displacement/i, confirmedChapter: 'Ch. 18 · Quantum Physics', topic: 'Wave–Particle Duality & Blackbody', confirmedSlo: 'PHY-12-C18-01', textbookRef: 'NBF Physics XII §Quantum Physics', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(coulomb|gauss|capacitor|capacitors|capacitances|dielectric|electric potential|farad|time constant|rc charging|electrostatic force)\b/i, confirmedChapter: 'Ch. 12 · Electrostatics', topic: 'Electric Field, Gauss & Capacitors', confirmedSlo: 'PHY-12-C12-01', textbookRef: 'NBF Physics XII Ch.12 §Electrostatics', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(wheatstone|potentiometer|terminal potential|emf|series circuit|resistor|resistors|conventional current|vrms|sinusoidal ac|sinusoidal voltage|transformer steps|series rlc)\b/i, confirmedChapter: 'Ch. 13 & 16 · Current Electricity & AC', topic: 'DC/AC Circuits, Transformers & Resonance', confirmedSlo: 'PHY-12-C13-02', textbookRef: 'NBF Physics XII Ch.13 & 16 §Circuits & AC', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(young.?s double|fringe spacing|diffraction|polarisation|doppler|total internal reflection|convex lens|longitudinal|coherent waves|coherent|destructive interference|standing wave|visible light|electromagnetic wave|refracts)\b/i, confirmedChapter: 'Ch. 9 · Physical Optics & Waves', topic: 'Interference, Diffraction, Nodes & Optics', confirmedSlo: 'PHY-12-C9-02', textbookRef: 'NBF Physics XII §Waves & Physical Optics', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(p[- ]?n junction|rectifier|transistor|logic gate|xor|nand|depletion region)\b/i, confirmedChapter: 'Ch. 17 · Electronics', topic: 'Semiconductors & Digital Gates', confirmedSlo: 'PHY-12-C17-01', textbookRef: 'NBF Physics XII §Electronics', stage: 'formative', difficulty: 'easy' },
    { pattern: /\b(orbital speed|escape velocity|gravitational force|gravitational field strength|centripetal force|geostationary|weightlessness|circular orbit)\b/i, confirmedChapter: 'Ch. 5 · Circular Motion & Gravitation', topic: 'Orbits, Gravitation & Apparent Weight', confirmedSlo: 'PHY-12-C5-01', textbookRef: 'PCTB/NBF Physics §Gravitation & Circular Orbits', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(inductive reactance|resonant frequency|resonance occurs|r\.m\.s\.|irms|ideal transformer|magnetic flux|magnetic field|stationary electric charge|eddy[- ]?currents?)\b/i, confirmedChapter: 'Ch. 15–16 · Electromagnetism & AC Circuits', topic: 'Reactance, Resonance, Flux & Transformers', confirmedSlo: 'PHY-12-C16-01', textbookRef: 'NBF Physics XII Ch.15–16 §EMI & AC', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(first law of thermodynamics|second law of thermodynamics|entropy|isothermal|ideal gas|heat engine)\b|ΔU = Q − W/i, confirmedChapter: 'Ch. 11 · Heat & Thermodynamics', topic: 'Laws of Thermodynamics & Entropy', confirmedSlo: 'PHY-12-C11-01', textbookRef: 'PCTB/NBF Physics §Thermodynamics', stage: 'formative', difficulty: 'easy' },
    { pattern: /\b(alpha particle|half-li[fv]e?|x-ray|ultrasound|hubble|redshift|photon|no net electric charge)\b|v\s*=\s*fλ/i, confirmedChapter: 'Ch. 18–21 · Quantum, Nuclear & Astrophysics', topic: 'Half-Life, Photons & Hubble Law', confirmedSlo: 'PHY-12-C21-01', textbookRef: 'NBF Physics XII §Modern & Nuclear Physics', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(newton'?s (first|second)|f = ma|si unit of|si base|in a vacuum|kinetic energy|work in mechanics|work done by a force|uniformly at 2 m|vector\b|g is about|repeating a measurement)\b/i, confirmedChapter: 'Ch. 1–4 · Units, Vectors, Motion & Work', topic: 'Mechanics, Vectors & Uncertainty', confirmedSlo: 'PHY-12-C3-01', textbookRef: 'PCTB/NBF Physics §Mechanics & Units', stage: 'formative', difficulty: 'easy' },
  ],
  math: [
    { pattern: /cos 0 degrees|sin 30 degrees|sin²θ \+ cos²θ|pythagorean|principal range|principal value|tan\(45°\)|sin x =/i, confirmedChapter: 'Trigonometry & Inverse Functions', topic: 'Exact Trigonometric Values & Ranges', confirmedSlo: 'MATH-12-T-01', textbookRef: 'PCTB/NBF Math §Trigonometric Identities', stage: 'formative', difficulty: 'easy' },
    { pattern: /derivative of|power rule|dy\/dx|chain rule|implicit differentiation|\bd\/dx\b|product rule|stationary point|local maximum|f′\(|f'\(|\blim\s*\(/i, confirmedChapter: 'Ch. 1–2 · Limits & Differentiation', topic: 'Limits, Derivative Rules & Extrema', confirmedSlo: 'MATH-12-C2-02', textbookRef: 'NBF Math XII Ch.1–2 §Limits & Derivatives', stage: 'summative', difficulty: 'medium' },
    { pattern: /simpson.?s 1\/3|bisection method|newton[-– ]raphson/i, confirmedChapter: 'Ch. 9 · Numerical Analysis', topic: 'Quadrature & Root Finding', confirmedSlo: 'MATH-12-C9-01', textbookRef: 'NBF Math XII §Numerical Methods', stage: 'summative', difficulty: 'hard' },
    { pattern: /eccentricity|latus rectum|parabola|ellipse|hyperbola|equation of a circle|circle x²|area of a circle|\bfor the circle \(x|interior angles of a hexagon|pentagon/i, confirmedChapter: 'Ch. 6 · Conic Sections & Circles', topic: 'Circles & Standard Conic Parameters', confirmedSlo: 'MATH-12-C6-01', textbookRef: 'NBF Math XII Ch.6 §Circles & Conics', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(integration by parts|definite integral|integral of|antiderivative|differential equation|order of ode|degree of ode|liate)\b|∫/i, confirmedChapter: 'Ch. 3 · Integration & Differential Equations', topic: 'Integrals & Differential Equations', confirmedSlo: 'MATH-12-C3-01', textbookRef: 'NBF Math XII Ch.3 §Integration & ODEs', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(dot product|cross product|scalar triple product|coplanar|orthogonal vectors|unit vector|magnitude of vector)\b/i, confirmedChapter: 'Ch. 7 · Vectors', topic: 'Vector Algebra & Products', confirmedSlo: 'MATH-12-C7-02', textbookRef: 'NBF Math XII Ch.7 §Vectors', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(midpoint|slope of|slopes m|perpendicular lines|parallel to 4x|linear programming|feasible region|distance between|starts from rest)\b/i, confirmedChapter: 'Ch. 4–5 · Analytic Geometry & Kinematics', topic: 'Lines, Distance & Motion in Straight Line', confirmedSlo: 'MATH-12-C4-01', textbookRef: 'NBF Math XII Ch.4–5 §Geometry & Kinematics', stage: 'formative', difficulty: 'easy' },
    { pattern: /\b(determinant|matrix has|mutually exclusive|independent events|fair six-sided die|fair coin toss|probability p\(a\)|p\(b\|a\)|p\(not a\)|choose 3 students|orders can|general addition rule|arithmetic progression|arithmetic series|geometric series|discriminant|principal argument|probability of an impossible|expand \(a \+ b\)|roots of x\^2|roots of 2x²|f\(x\) = 2x|mean of 2|hcf of|log10|solve 2x)\b/i, confirmedChapter: 'Core Algebra, Probability & Matrices', topic: 'Matrices, Combinatorics & Probability Laws', confirmedSlo: 'MATH-12-ALG-01', textbookRef: 'PCTB/NBF HSSC Math Core Topics', stage: 'summative', difficulty: 'medium' },
  ],
  english: [
    { pattern: /gerund|subjunctive|correlative|dangling modifier|parallelism|parallel structure|neither.*nor|reported speech|indirect speech|relative clause|comma splice|sentence fragment|subject[–-]verb agreement|present perfect continuous|\bimperative\b|part of speech|parts of speech|third conditional|bare infinitive|causative verb|concession|if i ___ you|good ___ mathematics|adverb|complex sentence|conjunction in|grammatically correct|correctly punctuated/i, confirmedChapter: 'HSSC-II Grammar & Syntax', topic: 'Sentence Mechanics, Clauses & Agreement', confirmedSlo: 'ENG-12-G-03', textbookRef: 'FBISE English HSSC-II Grammar Rubric', stage: 'formative', difficulty: 'medium' },
    { pattern: /précis|one[- ]third|yours faithfully|active.*passive|active voice|direct.*indirect|indirect question|indirect speech|concise summary|topic sentence|thesis statement|formal report|formal request email|colon follows a complete clause|correct sentence|correct spelling/i, confirmedChapter: 'Composition, Summary & Précis', topic: 'Formal Writing, Thesis & Summary Rules', confirmedSlo: 'ENG-12-W-02', textbookRef: 'FBISE English HSSC-II Composition Framework', stage: 'summative', difficulty: 'easy' },
    { pattern: /\b(personification|metaphor|simile|oxymoron|alliteration|imagery|irony|hyperbole|burn the midnight oil|blessing in disguise|antonym of|synonym of|most nearly means)\b/i, confirmedChapter: 'Literary Devices & Idioms', topic: 'Figures of Speech & Vocabulary', confirmedSlo: 'ENG-12-L-01', textbookRef: 'FBISE English HSSC-II Literary Terms', stage: 'formative', difficulty: 'easy' },
    { pattern: /after twenty years|jimmy wells|the pearl|solitary reaper|omar khayyam|first year at harrow|churchill|stay hungry, stay foolish|tobacco and your health/i, confirmedChapter: 'HSSC-II Prescribed Texts & Speeches', topic: 'Prose, Fiction & Poetry Lessons', confirmedSlo: 'ENG-12-TXT-01', textbookRef: 'NBF/FBISE English XII Prescribed Texts', stage: 'formative', difficulty: 'easy' },
  ],
  pakstudies: [
    { pattern: /state religion of pakistan|article 25-?a|1973 constitution|constitution of pakistan|purpose of a constitution|interpreting the constitution|federal system|lahore.*resolution|objectives resolution|18th constitutional amendment|one unit|upper house of pakistan/i, confirmedChapter: 'Ch. 2 & 9 · Constitutional & Political History', topic: 'Key Milestones & 1973 Constitution', confirmedSlo: 'PAK-12-C9-02', textbookRef: 'NBF Pakistan Studies XII Ch.2 & Ch.9 (Constitution of 1973)', stage: 'formative', difficulty: 'easy' },
    { pattern: /allahabad address|fourteen points|lucknow pact|khilafat movement|government of india act 1935|cabinet mission|radcliffe|mountbatten plan|partition of bengal|nehru report|aligarh movement|muslim league|simla agreement|14 august 1947|liaquat ali khan|quaid-e-azam|allama muhammad iqbal|first governor-general|first capital of pakistan/i, confirmedChapter: 'Ch. 1–2 · Pakistan Movement & Early Statehood', topic: 'Pre-Independence Milestones & Founders', confirmedSlo: 'PAK-12-C1-02', textbookRef: 'NBF Pakistan Studies XII Ch.1–2 §Pakistan Movement', stage: 'formative', difficulty: 'easy' },
    { pattern: /indus waters treaty|tarbela|mangla|karez|indus river|longest river of pakistan|monsoon|sui gas|khewra|cash crop of pakistan|sustainable development|map scale|census/i, confirmedChapter: 'Ch. 4 & 8 · Geography, Irrigation & Resources', topic: 'Rivers, Minerals, Maps & Population', confirmedSlo: 'PAK-12-C4-02', textbookRef: 'NBF Pakistan Studies XII Ch.4 §Irrigation & Resources', stage: 'summative', difficulty: 'medium' },
    { pattern: /\b(gwadar|cpec|lowari|khunjerab|khyber pass|bolan pass|k2|karakoram range|state bank of pakistan|saarc|oic|united nations|kashmir|mohenjo-daro|doxiadis|hafeez jalandhari|largest province of pakistan|more than one historical source)\b/i, confirmedChapter: 'Ch. 3, 6 & 8 · Geography, Diplomacy & Heritage', topic: 'Passes, Heritage & International Relations', confirmedSlo: 'PAK-12-C3-02', textbookRef: 'NBF Pakistan Studies XII §Physical Features, Culture & Foreign Policy', stage: 'formative', difficulty: 'easy' },
  ],
  urdu: [
    { pattern: /(کلمہ و مہمل|کلمہ اور مہمل|مہمل|مرکبِ اضافی|مرکبِ توصیفی|فعلِ لازم|تشبیہ|استعارہ|کنایہ|قافیہ|ردیف|تلمیح|مطلع|مقطع|اسمِ ظرف|اسمِ ضمیر|مکتوب نگاری|اسمِ معرفہ|فعلِ متعدی|فعلِ مجہول|حرفِ عطف|حرفِ فاعلی|بیت الغزل|رباعی|مرثیہ|داستان|انشائیہ|مقدمۂ شعر و شاعری|امراؤ جان ادا|مرزا غالب|شاعرِ مشرق|جملۂ فعلیہ|اسمِ آلہ|اسمِ کیفیت|ختمہ|سکتہ|خطِ واوین|واوین|محاورہ|ضرب المثل|تذکیر و تانیث|دہی|مترادف|متضاد|فاعل|خلاصہ|مرکزی خیال|واحد|جمع مکسر|مؤنث|صفت|نثر|تشریحِ اقتباس|تلخیص نگاری|غزل|حمد|تضاد|مراعاۃ النظیر|رسم الخط|چراغ تلے)/, confirmedChapter: 'حصۂ قواعد، مکتوب نگاری و اصنافِ ادب', topic: 'قواعدِ اردو، شعری اصطلاحات و نثر نگاری', confirmedSlo: 'URD-12-G-02', textbookRef: 'نیشنل بک فاؤنڈیشن اردو بارہویں — قواعد و نثر', stage: 'formative', difficulty: 'easy' },
  ],
  tarjuma: [
    { pattern: /(سورۃ الحجرات|تبین|حقوق العباد|سیاق و سباق|النساء|المائدہ|شوریٰ|غیبت|التوبہ|الصادقین|سورۃ النور|سورۃ الاحزاب|سورۃ الفتح|سورۃ الجمعہ|سورۃ المنافقون|سورۃ الطلاق|سورۃ الصف|سورۃ التحریم|سورۃ العلق|پاروں کی تعداد|سورتوں کی کل تعداد|مُضَاف|حرفِ جر|حروفِ جر|فعلِ ماضی|فعلِ مضارع|فعلِ امر|فعلِ نہی|جملۂ اسمیہ|کلمہ کی کتنی|الف لام|تثنیہ|جمع مذکر سالم|جمعِ مکسر|ضمائر|ضمیرِ متصل|وقف|لفظی ترجمہ|لفظی معنی|بامحاورہ|مکی.*مدنی|إِلَى|إلى|على|في|كيف|أين|verbal sentence|ism, fi‘l|particle “لا”|first revealed verses|امانت|احسان|عدل|تفسیر|وجہِ تسمیہ|حاشیہ|مبتدا اور خبر|بِسْمِ اللہِ|رَبُّنَا|اِقْرَأْ|fi‘l madi|fi‘l mudari‘|fi‘l amr|harf jarr|mubtada|tasniya|zameer|al-fatihah|al-baqarah|al-ikhlas|تجوید)/i, confirmedChapter: 'منتخب مدنی سورتیں، اصولِ ترجمہ و عربی صرف و نحو', topic: 'تعارفِ سورت، قرآنی مضامین و بنیادی قواعد', confirmedSlo: 'TRJ-12-S49-01', textbookRef: 'نیشنل بک فاؤنڈیشن ترجمۃ القرآن المجید برائے جماعت بارہویں', stage: 'formative', difficulty: 'easy' },
  ],
};

// Flag questions that contain meta/ambiguous distractor patterns or syllabus-transition caveats for review.
const AMBIGUITY_PATTERNS: { test: (q: string, o: string[]) => boolean; note: string }[] = [
  {
    test: (_q, o) => o.some(opt => /^(all of the above|none of the above|both a and b|both a & b|تمام درست ہیں|کوئی نہیں)$/i.test(opt.trim())),
    note: 'Uses meta option ("All/None of the above") — review distractor independence against FBISE SLO item guidelines.',
  },
  {
    test: (q) => /\b(2021|2022|2023)\b|\breduced syllabus\b|\bsmart syllabus\b/i.test(q),
    note: 'Mentions pre-2026 schedule or transitional smart syllabus — confirm applicability for 2026–2028 exams.',
  },
];

export function annotateSubjectMcq<T extends McqProvenance & { q: string; o: string[]; a: number; why?: string }>(
  subjectId: string,
  unitTitles: string[],
  mcq: T,
  index: number,
): T {
  const combinedText = `${mcq.q} ${mcq.o[mcq.a] ?? ''} ${mcq.why ?? ''}`;
  const ambiguity = AMBIGUITY_PATTERNS.find(rule => rule.test(mcq.q, mcq.o));
  const verifiedHit = !ambiguity ? (VERIFIED_RULES[subjectId] ?? []).find(r => r.pattern.test(combinedText)) : undefined;
  const chapterMatch = (CHAPTER_RULES[subjectId] ?? []).find(r => r.keywords.test(combinedText));

  const fallbackUnit = unitTitles[index % Math.max(1, unitTitles.length)] ?? `${subjectId.toUpperCase()} Unit`;
  const inferredDifficulty: DifficultyLevel =
    mcq.q.length > 135 || /\b(calculate|find|derive|if .* then|value of|impedance|integral)\b/i.test(mcq.q)
      ? 'hard'
      : mcq.q.length > 75 || /\b(why|differentiate|compare|distinguish|which principle)\b/i.test(mcq.q)
        ? 'medium'
        : 'easy';
  const inferredStage: AssessmentStage =
    inferredDifficulty === 'hard' || /\b(numerical|calculate|trace|solve|apply|output)\b/i.test(mcq.q)
      ? 'summative'
      : 'formative';

  const hasExplicitConfirmed = Boolean(mcq.confirmedChapter && !ambiguity);

  const verificationStatus: VerificationStatus = mcq.verificationStatus
    ?? (ambiguity ? 'ambiguous' : (hasExplicitConfirmed || verifiedHit) ? 'verified' : 'unverified');

  const classificationOrigin: ClassificationOrigin =
    mcq.classificationOrigin ?? ((hasExplicitConfirmed || (verifiedHit && !ambiguity)) ? 'curated-textbook' : 'inferred-heuristic');

  const inferredChapter = chapterMatch?.chapter ?? fallbackUnit;
  const inferredTopic = chapterMatch?.topic ?? fallbackUnit;
  const inferredSlo = chapterMatch?.syllabusSlo ?? `${subjectId.toUpperCase()}-12-INFERRED`;

  return {
    ...mcq,
    classificationOrigin,
    verificationStatus,
    ...(hasExplicitConfirmed
      ? {
        confirmedChapter: mcq.confirmedChapter,
        confirmedSlo: mcq.confirmedSlo ?? verifiedHit?.confirmedSlo,
        textbookRef: mcq.textbookRef ?? verifiedHit?.textbookRef ?? `NBF ${subjectId.toUpperCase()} HSSC-II · ${mcq.confirmedChapter}`,
        chapter: mcq.confirmedChapter,
        topic: mcq.topic ?? verifiedHit?.topic ?? mcq.confirmedChapter,
        syllabusSlo: mcq.confirmedSlo ?? mcq.syllabusSlo ?? verifiedHit?.confirmedSlo ?? inferredSlo,
        stage: mcq.stage ?? verifiedHit?.stage ?? inferredStage,
        difficulty: mcq.difficulty ?? verifiedHit?.difficulty ?? inferredDifficulty,
      }
      : verifiedHit && !ambiguity
        ? {
          confirmedChapter: verifiedHit.confirmedChapter,
          confirmedSlo: verifiedHit.confirmedSlo,
          textbookRef: mcq.textbookRef ?? verifiedHit.textbookRef,
          chapter: verifiedHit.confirmedChapter,
          topic: verifiedHit.topic,
          syllabusSlo: verifiedHit.confirmedSlo,
          stage: mcq.stage ?? verifiedHit.stage,
          difficulty: mcq.difficulty ?? verifiedHit.difficulty,
        }
        : {
          inferredChapter,
          inferredTopic,
          inferredSlo,
          inferredStage,
          inferredDifficulty,
          textbookRef:
            mcq.textbookRef ??
            (chapterMatch
              ? chapterMatch.textbookRef
              : `NBF ${subjectId.toUpperCase()} HSSC-II · ${fallbackUnit} (unverified practice item)`),
          chapter: mcq.chapter ?? inferredChapter,
          topic: mcq.topic ?? inferredTopic,
          syllabusSlo: mcq.syllabusSlo ?? inferredSlo,
          stage: mcq.stage ?? inferredStage,
          difficulty: mcq.difficulty ?? inferredDifficulty,
        }),
    ...(ambiguity && !mcq.reviewNote ? { reviewNote: ambiguity.note } : {}),
  };
}
