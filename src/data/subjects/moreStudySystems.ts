// High-yield HSSC-II visual frameworks, ray matrices, mnemonic systems, flowchart patterns,
// and exam-room answer architectures synthesized cleanly from More.txt for NOVA Study sections.

export interface RayCaseRow {
  objectPos: string;
  imagePos: string;
  nature: string;
  size: string;
  rays: string;
}

export const PHYSICS_RAY_MATRIX: {
  concaveMirror: RayCaseRow[];
  convexLens: RayCaseRow[];
  alwaysVirtualRules: { device: string; rule: string; mcqTip: string }[];
} = {
  concaveMirror: [
    { objectPos: 'Beyond C', imagePos: 'Between C and F', nature: 'Real, inverted', size: 'Diminished', rays: 'Parallel to axis → through F; ray through C → reflects back on itself' },
    { objectPos: 'At C', imagePos: 'At C', nature: 'Real, inverted', size: 'Same size', rays: 'Parallel → through F; ray through F → reflects parallel to axis' },
    { objectPos: 'Between C & F', imagePos: 'Beyond C', nature: 'Real, inverted', size: 'Magnified', rays: 'Parallel → through F; ray through F → emerges parallel beyond C' },
    { objectPos: 'At F', imagePos: 'At infinity', nature: 'Real (parallel rays)', size: 'Highly enlarged', rays: 'Parallel → through F; ray through C → reflects back parallel (no intersection)' },
    { objectPos: 'Between F & P', imagePos: 'Behind mirror', nature: 'Virtual, upright', size: 'Magnified', rays: 'Parallel → appears from F behind mirror; ray along C → retraces and diverges' },
  ],
  convexLens: [
    { objectPos: 'Beyond 2F', imagePos: 'Between F and 2F', nature: 'Real, inverted', size: 'Diminished', rays: 'Parallel → refracts through far F; optical-centre ray goes straight' },
    { objectPos: 'At 2F', imagePos: 'At 2F', nature: 'Real, inverted', size: 'Same size', rays: 'Parallel → through far F; centre ray meets at far 2F' },
    { objectPos: 'Between F & 2F', imagePos: 'Beyond 2F', nature: 'Real, inverted', size: 'Magnified', rays: 'Parallel → through far F; centre ray intersects beyond 2F' },
    { objectPos: 'At F', imagePos: 'At infinity', nature: 'Parallel rays', size: 'Highly enlarged', rays: 'Parallel → through far F; centre ray leaves parallel (searchlight beam)' },
    { objectPos: 'Between F & lens', imagePos: 'Same side as object', nature: 'Virtual, upright', size: 'Magnified', rays: 'Trace refracted + centre rays backwards to virtual upright crossing (magnifying glass)' },
  ],
  alwaysVirtualRules: [
    { device: 'Convex Mirror', rule: 'ALWAYS produces a Virtual, Upright, Diminished image between P and F.', mcqTip: 'Used as wide-view car rear-view mirrors.' },
    { device: 'Concave Lens', rule: 'ALWAYS produces a Virtual, Upright, Diminished image on the same side as the object.', mcqTip: 'No real image can ever form for a real object with a single concave lens.' },
  ],
};

export interface PhysicsDiagramSpec {
  topic: string;
  title: string;
  labels: string[];
  examinerTip: string;
}

export const PHYSICS_MUST_DRAW_DIAGRAMS: PhysicsDiagramSpec[] = [
  { topic: 'Electrostatics', title: 'Electric Field Lines of a Dipole', labels: ['+q and −q charges', 'Arrows strictly + → −', 'Non-crossing lines', 'Dense lines near charges = stronger field'], examinerTip: 'Sketch field lines hitting conductor surfaces perpendicularly.' },
  { topic: 'Gravitation', title: 'Radial Gravitational Field Lines', labels: ['Arrows pointing INWARD (attractive)', 'Uniform sphere radial outside', 'Zero field (g = 0) at center'], examinerTip: 'Mention force weakens by 1/r² outside sphere radius R.' },
  { topic: 'Electromagnetism', title: 'Solenoid Magnetic Field (Right-Hand Grip)', labels: ['Curled fingers = conventional current I', 'Thumb = North (N) pole', 'Uniform parallel lines inside core'], examinerTip: 'Distinguish solenoid bar-like poles from straight-wire concentric circles.' },
  { topic: 'Instruments', title: 'Moving-Coil Galvanometer', labels: ['Rectangular coil', 'Concave N/S radial pole pieces', 'Soft iron cylinder core', 'Hair-spring, pointer & linear scale'], examinerTip: 'Radial field makes deflection θ directly proportional to current I.' },
  { topic: 'AC Machines', title: 'AC Generator', labels: ['Rotating armature coil', 'Two continuous slip rings (vs split-ring commutator in DC)', 'Carbon brushes', 'N & S poles + sinusoidal emf output'], examinerTip: 'Flip slip rings → split rings cleanly if asked for DC generator.' },
  { topic: 'AC Power', title: 'Step-Up / Step-Down Transformer', labels: ['Primary turns Np & Vp', 'Secondary turns Ns & Vs', 'Laminated soft-iron core (reduces eddy currents)', 'Closed magnetic flux lines'], examinerTip: 'State Vs/Vp = Ns/Np = Ip/Is and that AC/changing flux is required.' },
  { topic: 'Optics', title: 'Refraction through Prism & Concave Mirror Ray', labels: ['Incident, refracted & emergent rays', 'Angle of prism (A) & deviation (δ)', 'Principal axis, P, F, C with ≥ 2 rays'], examinerTip: 'Always put arrows on light rays and dotted extensions behind mirror for virtual images.' },
  { topic: 'Wave Optics', title: 'Young’s Double-Slit Interference (YDSE)', labels: ['Coherent source S → slits S₁, S₂', 'Slit separation d & screen distance D', 'Alternating bright/dark fringes Δy = λD/d'], examinerTip: 'Label D ≫ d clearly.' },
  { topic: 'Solid State / Mechanics', title: 'Energy Band Gaps (Eg) & Stress–Strain Curve', labels: ['Valence band, Conduction band & gap Eg', 'Conductor (overlap), Semi (~1 eV), Insulator (large Eg)', 'Stress–Strain: Proportional limit, Yield, UTS, Fracture'], examinerTip: 'Show plastic necking clearly beyond Ultimate Tensile Strength (UTS).' },
];

export const PHYSICS_LINEARISE_TABLE = [
  { law: 'Simple Pendulum (T ∝ √L)', plot: 'T² (y-axis) vs L (x-axis)', slopeGives: '4π² / g  ⇒  g = 4π² / slope' },
  { law: 'Ohm’s Law (V ∝ I)', plot: 'V (y-axis) vs I (x-axis)', slopeGives: 'Resistance R (ohms)' },
  { law: 'Inverse-Square Law (F ∝ 1/r²)', plot: 'F (y-axis) vs 1/r² (x-axis)', slopeGives: 'Gm₁m₂ (or kq₁q₂ for electrostatics)' },
];

export const CS_FLOWCHART_MASTER = {
  symbols: [
    { shape: 'Oval / Rounded Rectangle', name: 'Terminal', story: 'Running track — strictly Start or Stop (never connect lines midway).' },
    { shape: 'Small Circle', name: 'Connector', story: 'Telephone link — joins split page segments so arrows never cross messily (Terminal ≠ Connector!).' },
    { shape: 'Parallelogram', name: 'Input / Output', story: 'Slanted tray — data slides IN (Read/Input) or slides OUT (Print/Display).' },
    { shape: 'Rectangle', name: 'Process', story: 'Workbench — calculations & assignments (`sum = a + b`).' },
    { shape: 'Diamond', name: 'Decision', story: 'Fork in the road — only symbol containing a Yes/No condition.' },
  ],
  bigFive: [
    { name: 'Factorial (n!)', logic: 'Set fact = 1, i = 1. Loop while i ≤ n: fact = fact × i, i = i + 1. Print fact.' },
    { name: 'Prime Number Check', logic: 'Input n. Loop d = 2 to n−1. Diamond: (n mod d == 0)? Yes → Output “Not Prime” & early Stop; after loop → “Prime”.' },
    { name: 'Palindrome Number', logic: 'Save orig = n, rev = 0. Loop while n > 0: rev = rev×10 + (n mod 10), n = n div 10. Diamond: rev == orig?' },
    { name: 'Fibonacci Series', logic: 'Init a = 0, b = 1; print a, b. Loop: c = a + b → print c → rotate (a = b, b = c) up to N terms.' },
    { name: 'Largest of Three (A, B, C)', logic: 'Diamond 1: A > B? Yes → Diamond 2: A > C? (A else C). No → Diamond 3: B > C? (B else C).' },
  ],
};

export const MATH_VISUAL_TOOLKIT = {
  transforms: [
    { eq: 'y = f(x) ± c', effect: 'Vertical shift ↑ (+c) / ↓ (−c)', rule: 'OUTSIDE brackets moves y directly (+ = up).' },
    { eq: 'y = f(x ± c)', effect: 'Horizontal shift ← (+c) / → (−c)', rule: 'INSIDE brackets moves x OPPOSITE to sign (+c shifts LEFT!).' },
    { eq: 'y = c · f(x) (c > 1)', effect: 'Vertical stretch × c', rule: 'OUTSIDE multiplier stretches height directly.' },
    { eq: 'y = f(c · x) (c > 1)', effect: 'Horizontal shrink × (1/c)', rule: 'INSIDE multiplier acts inversely (compresses width by 1/c).' },
    { eq: 'y = −f(x)', effect: 'Reflect across x-axis', rule: 'OUTSIDE negative flips curve upside-down.' },
  ],
  conicDiscriminant: [
    { test: 'B² − 4AC < 0 (A = C, B = 0)', conic: 'Circle (e = 0)' },
    { test: 'B² − 4AC < 0 (other)', conic: 'Ellipse (0 < e < 1)' },
    { test: 'B² − 4AC = 0', conic: 'Parabola (e = 1)' },
    { test: 'B² − 4AC > 0', conic: 'Hyperbola (e > 1)' },
  ],
  goldenFive: [
    { ch: 'Ch 2 · Limits, Continuity & Differentiation', weights: '6 SQ + 1 LQ + 3 MCQ', tag: 'MOST CRITICAL · Golden #1' },
    { ch: 'Ch 3 · Integration', weights: '4 SQ + 1 LQ + 4 MCQ', tag: 'Heavy MCQ Weight · Golden' },
    { ch: 'Ch 4 · Differential Equations', weights: '1 SQ + 1 LQ + 1 MCQ', tag: 'Golden' },
    { ch: 'Ch 5 · Kinematics (Motion)', weights: '3 SQ + 1 LQ + 3 MCQ', tag: 'Golden' },
    { ch: 'Ch 6 · Analytical Geometry', weights: '2 SQ + 1 LQ + 2 MCQ', tag: 'Golden' },
  ],
};

export const ENGLISH_EXAM_SYSTEM = {
  timeMap: [
    { q: 'Q1 · 20 MCQs', marks: '20m', time: '25 min', focus: 'Grammar, idioms, literary devices, The Pearl, inference' },
    { q: 'Q2(i) · Summary + Title', marks: '7+1m', time: '15 min', focus: '~1/3 length third-person objective précis + crisp title' },
    { q: 'Q2(ii–vi) · Unseen Comprehension', marks: '20m (5×4)', time: '35 min', focus: 'Use CARS: Cite line → Answer in own words → Reason → Short' },
    { q: 'Q3(A) · Poetic Extract', marks: '6m (2+2+2)', time: '8 min', focus: 'Message, named device + effect, clear paraphrase' },
    { q: 'Q3(B) · Fiction (The Pearl)', marks: '6m', time: '12 min', focus: 'PEE (Point + Evidence + Explanation) on plot/theme/conflict' },
    { q: 'Q4 · Five-Paragraph Essay', marks: '12m', time: '35 min', focus: '3 min outline + Intro thesis + 3 PEEL body paragraphs w/ Pakistani example + Conclusion' },
    { q: 'Q5–Q7 · Editing, Prepositions, Word Form, Transitions', marks: '28m', time: '45 min', focus: 'Tense/SV agreement, fixed prepositions, noun/adj/adv shifts, logical cues' },
  ],
  deviceFamilies: [
    { family: 'Comparison (P-M-S)', devices: 'Simile (like/as), Metaphor (direct), Personification (human act)', test: 'Links two unlike things.' },
    { family: 'Exaggeration / Softening', devices: 'Hyperbole, Understatement, Euphemism', test: 'Overblown or softened tone.' },
    { family: 'Contrast / Opposite', devices: 'Oxymoron, Paradox, Irony', test: 'Expected meaning clashes with reality.' },
    { family: 'Sound Patterns', devices: 'Alliteration (start consonants), Assonance (inner vowels), Onomatopoeia', test: 'Listen for sound repetition.' },
    { family: 'Arrangement & Climax', devices: 'Anaphora, Repetition, Climax, Metonymy (“Crown” = king)', test: 'Intentional word order or related stand-in.' },
  ],
};

export interface SubjectMnemonicCard {
  badge: string;
  title: string;
  hook: string;
  rule: string;
  examUse: string;
}

export const SUBJECT_MEMORY_MNEMONICS: Record<string, SubjectMnemonicCard[]> = {
  physics: [
    { badge: 'AC Circuits', title: '“ELI the ICE man” (Phase Lead)', hook: 'In Inductor (L): E leads I (XL = 2πfL) · In Capacitor (C): I leads E (XC = 1/2πfC)', rule: 'ELI = Voltage before Current in L; ICE = Current before Voltage in C.', examUse: 'Draws AC phasor arrows cleanly and tells DC limits instantly (f = 0 ⇒ XL = 0, XC → ∞).' },
    { badge: 'Optics', title: '“Mirror Adds, Lens Loses · LEFT · HI by VU”', hook: 'Mirror: 1/f = 1/v + 1/u · Lens: 1/f = 1/v − 1/u · Mag: m = h₂/h₁ = v/u', rule: 'Concave catches rays (converges); Convex clouds/spreads rays (diverges). Converging Center Thick; Diverging Dips.', examUse: 'Saves the most frequent +/- sign inversion mistake on Section B/C optics numericals.' },
    { badge: 'Projectile', title: '“Two U Sins Gone” & Symmetrical Apex', hook: 'T = (2u sinθ)/g · H = (u² sin²θ)/(2g) · R = (u² sin2θ)/g (max at 45°)', rule: 'Apex has vy = 0, horizontal vx = u cosθ unchanged; time up = time down.', examUse: 'Solves angle-symmetry MCQs (30° and 60° give equal horizontal range) in 5 seconds.' },
    { badge: 'Numerical Rule', title: 'Official 5-Line Numerical + Linearise-It', hook: 'Given (SI) → Required → Formula → Substitution → Answer (boxed) + Sanity check', rule: 'km/h ÷ 3.6 = m/s (72 km/h = 20 m/s). Plot T² vs L so slope = 4π²/g.', examUse: 'Locks method marks in Section B/C even if arithmetic slips.' },
  ],
  math: [
    { badge: 'Trig Graphs', title: '5 Anchor Points + Inside-Outside Shifts', hook: 'sin(x): (0,0), (π/2,1), (π,0), (3π/2,−1), (2π,0) · cos(x): starts (0,1)', rule: 'Outside bracket scales/shifts Y normally (+ up); Inside bracket shifts X OPPOSITELY (+c shifts LEFT, cx shrinks by 1/c).', examUse: 'Sketches any y = a·sin(bx − c) + d cleanly without plotting dozens of trial angles.' },
    { badge: 'Inverse Trig', title: '“Angle-Hunter, Not Flipper”', hook: 'sin⁻¹(x) = inverse angle whose sine is x   ≠   csc(x) = 1/sin(x)', rule: 'Diagonal hexagon twins give reciprocals (sin ↔ csc); −1 notation finds an ANGLE.', examUse: 'Eliminates reciprocal vs inverse MCQ traps in Ch 7/Ch 9.' },
    { badge: 'Conics & Signs', title: 'ASTC Quadrants + Discriminant B² − 4AC', hook: 'All Students Take Calculus (Q1–Q4) · Ellipse (− in c²), Hyperbola (+ in c²)', rule: 'Test B² − 4AC before completing squares: <0 Circle/Ellipse · =0 Parabola · >0 Hyperbola.', examUse: 'Instant MCQ identification on general second-degree Ax²+Bxy+Cy²+Dx+Ey+F=0.' },
  ],
  cs: [
    { badge: 'Flowchart', title: '“Shape Story” & Connector ≠ Terminal', hook: 'Oval = Track (Start/Stop) · Parallelogram = Tray (I/O) · Rectangle = Workbench · Diamond = Fork · Small Circle = Connector', rule: 'Small circle is ONLY a connector for split flow lines — Start/Stop MUST use an Oval/Rounded Rectangle.', examUse: 'Hits the #1 MCQ trap on flowchart symbols plus IPO Recipe (Input → Process → Output) & Dry Run tracing.' },
  ],
  english: [
    { badge: 'Sentence Type', title: 'FANBOYS vs AAWWUBBIS Scanner', hook: 'FANBOYS (For, And, Nor, But, Or, Yet, So) = Compound · AAWWUBBIS (As, Although, When, While, Until, Because, Before, If, Since) = Complex', rule: 'Spot the conjunction first: FANBOYS joins 2 independent clauses; AAWWUBBIS opens/creates a dependent clause.', examUse: 'Eliminates 2 options immediately on grammar clause MCQs.' },
    { badge: 'Devices & Inference', title: '“PAM’S HAM” & 3-Rung Inference Ladder', hook: 'P-ersonification · A-lliteration · M-etaphor · S-imile · H-yperbole · A-ssonance · M-etonymy', rule: 'Inference Ladder: 1) Text → 2) Literal meaning → 3) Author implication (always pick rung 3, never rung 2).', examUse: 'Covers poetic extract (Q3A) + unseen MCQ inference accurately.' },
    { badge: 'Written Answers', title: 'PEE (Lit) · PEEL/TEA + Pakistani Example (Essay) · CARS (Unseen)', hook: 'Essay: 30s outline → Thesis → 3 Body PEEL + local Pakistani example (280–300w)', rule: 'Comp Answers (CARS): Cite exact clue → Answer in own words → Reason → Short (2–3 lines).', examUse: 'Aligned directly with FBISE 30%K / 50%U / 20%A cognitive rubric.' },
  ],
  urdu: [
    { badge: 'صنائع کی پہچان', title: '“لفظی = آواز (Sound) · معنوی = سوچ (Meaning)”', hook: 'صنائع لفظی (ت ت ت ر): تجنیس · تکرار · ترصیع · رعایتِ لفظی  |  صنائع معنوی (م ت ح): مبالغہ · تلمیح · حسنِ تعلیل', rule: 'اگر خوبصورتی الفاظ کی آواز/توازن میں ہو تو لفظی، اگر خیال و تشبیہ/اشارہ میں ہو تو معنوی۔', examUse: 'معروضی (20 MCQs) میں صنعتوں کی فوری اور غلطی سے پاک پہچان۔' },
    { badge: 'اصنافِ سخن', title: 'دو کالم ترتیب: ہئیت بمقابلہ مضمون', hook: 'مثنوی = ہر شعر کا الگ قافیہ (aa, bb, cc) · غزل = یکساں قافیہ و ردیف · رباعی = 4 مصرعے (aaba) · مخمس = 5', rule: 'قصیدہ (مدح + تشبیب) · مرثیہ (غمِ شہادت) · ہجو (تنقید/طنز) · منقبت (بزرگانِ دین کی مدح)۔', examUse: '“ہر شعر کا قافیہ جدا” فوراً مثنوی کی طرف اشارہ کرتا ہے۔' },
    { badge: 'تحریری نمبر فارمولا', title: 'سہ سطحی تشریح + خطوط کے 40–50٪ فارمیٹ نمبر + نیلا مارکر', hook: 'تشریح = 1) لفظی مفہوم → 2) صنعت کا نام مع وجہِ استعمال → 3) مرکزی خیال', rule: 'خط اور درخواست میں درست خاکہ (امتحانی مرکز، تاریخ، القاب، اختتامیہ) اکیلے 40–50٪ نمبر محفوظ کرتا ہے۔', examUse: 'حصہ ب و ج میں نمایاں ہیڈنگز اور 5 سطروں سے کم پیراگراف ممتحن کی آنکھ سیدھی نکتے پر لاتے ہیں۔' },
  ],
  pakstudies: [
    { badge: 'Chronology', title: '“I O O L L 7-3” Constitutional Backbone', hook: 'I-ndependence (1947) → O-bjectives Res (1949) → O-ne Unit (1955) → L-FO (1970) → 1973 Constitution', rule: '“Firsts” Strip on rough sheet: 1947 Gov-Gen Jinnah → 1949 Obj Res → 1956 1st Const → 1958 1st Martial Law → 1973 Permanent Const.', examUse: 'Solves sequence MCQs (“What immediately preceded…?”) cleanly.' },
    { badge: 'Amendments', title: '“1–8–13–18” Effect Anchor Chain', hook: '1st (1974: Community/Ahmadis) → 8th (1985: President Art. 58-2b axe) → 13th (1997: Removed 58-2b) → 18th (2010: Parliamentary Supremacy & KP)', rule: 'Remember 8 opened the President’s power gate; 13 shut it; 18 devolved powers to provinces.', examUse: 'MCQs test WHAT changed — link each number directly to its institutional shift.' },
    { badge: 'Long Q & Map', title: '“B-I-F-P” Constitution Grid + “S-B-P-K” Province Skeleton', hook: 'B-icameral (NA+Senate) · I-slamic Provisions · F-ederal (CCI) · P-arliamentary (PM head)', rule: 'Province Clockwise Sketch (S-B-P-K): Sindh (Cotton) · Balochistan (Gas/Sui) · Punjab (Wheat/Canals) · KP (Hydropower).', examUse: '4 B-I-F-P headings × 2 marks each builds an instant 8/8 Section C long answer.' },
  ],
  tarjuma: [
    { badge: 'Pillars vs Articles', title: '“Pillars = DEEDS (S-S-Z-S-H) · Articles = BELIEFS (A-A-B-P-D-Q)”', hook: '5 Pillars: “Some Students Zealously Study History” (Shahada, Salat, Zakat, Sawm, Hajj)', rule: '6 Articles of Iman: “All Angels Bring Prophets’ Day of Qadar” (Allah, Angels, Books, Prophets, Day, Qadar).', examUse: 'Stops the classic 5 vs 6 mix-up permanently.' },
    { badge: 'Battle Timeline', title: 'Cause → Event → Result Battle Strip (622 → 8 AH)', hook: '622 Hijrah → 2 AH Badr (outnumbered victory) → 3 AH Uhud (archers setback) → 5 AH Khandaq (trench) → 8 AH Makkah', rule: 'Long answers use strict 3 headings: اسباب (Causes) → واقعات (Events) → نتائج (Results).', examUse: 'Any MCQ on strategic setback points immediately to Uhud (3 AH).' },
    { badge: 'Q-E Answer Unit', title: 'Quote-and-Explain (Q-E) Marking Formula', hook: 'Short Q (3–4m) = 1 verified Q-E unit · Long Q (8m) = 2 accurate Q-E units + life application', rule: 'Never invent or misquote an Ayah/Hadith reference — only cite exact verified verses.', examUse: 'Directly matches how Tarjuma & Islamiat rubrics award full credit.' },
  ],
};

export const BLOOMS_EXAM_SYSTEM = {
  levels: [
    { name: 'Knowledge (~30%)', cue: 'Define · State · Name', strategy: 'Exact textbook definition, SI formula, or historical date — secure cleanly first.' },
    { name: 'Understanding (~50%)', cue: 'Explain why · Differentiate · How', strategy: 'Explain mechanisms in clear own words or crisp 2-column comparison tables.' },
    { name: 'Application (~20%)', cue: 'Calculate · Predict · Illustrate', strategy: 'New SI numericals, transformed curves, ray diagrams, or unseen grammar fixes.' },
  ],
  scannableRules: [
    { title: 'Headings = Examiner Checkmarks', detail: 'Examiners spend ~3–5 minutes per script scanning bold headings. A structured 1.5-page script outperforms a wall-of-text 3-page script.' },
    { title: 'The Five-Line Ceiling', detail: 'Never let any paragraph exceed 5 lines without bullet points, bold lead-ins, or numbered sub-steps.' },
    { title: 'Two-Ink Hierarchy + Right Margin', detail: 'Use blue ink for body text and black/blue marker (never red/green) for underlined keywords & margins.' },
    { title: 'Labelled Diagram Even When Unasked', detail: 'Adding a neat pencil schematic/axis graph signals mastery and guards edge marks.' },
    { title: 'Attempt Strength Order + Clean Cut', detail: 'Open with your strongest question to build confidence cleanly; cancel errors with one neat horizontal stroke.' },
  ],
};
