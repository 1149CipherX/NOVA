// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · v11.49 EXPANSION WAVE 3 — Final Cross-Section Enrichment
// Strictly typed, zero-duplicate additive content across all 7 ICS subjects,
// Solved Answers, Glossary, Formulas, Books, Careers, Timelines, Facts, Quotes,
// Riddles, GK & Capitals & Quizzes, Cyber, Psychology, Ethics/Law/Unis,
// Faith Hub, World Map/Flags/Nature, Formula Hooks/Techniques, Writing, Vocab & Urdu.
// ═════════════════════════════════════════════════════════════════════════════
import type { Book } from '../knowledge/books';
import type { Career } from '../knowledge/careers';
import type { Ev } from '../knowledge/timeline';
import type { Fact, Quote } from '../knowledge/dailyInspire';
import type { Riddle } from '../knowledge/riddles';
import type { GkCapital, GkEntry, GkMcq } from '../knowledge/generalKnowledge';
import type { PsychItem } from '../knowledge/knowledge';
import type { HalalItem } from '../knowledge/faith';
import type { WorldPlace } from '../knowledge/worldMap';
import type { WorldFlagSpec, WorldNatureEntry } from '../knowledge/worldFlags';
import type { FormulaTechnique } from '../subjects/formulaLearning';
import type { WTemplate } from '../knowledge/writing';
import type { UrduWord } from '../knowledge/toolsData';
import type { SolvedAnswer } from '../subjects/solvedAnswers';
import type { Term } from '../subjects/glossary';
import type { Formula } from '../subjects/formulas';
import type { Mcq } from '../subjects/study';

// ── 1. All 7 ICS Subjects (+14 MCQs, +7 shortQ, +7 longQ) ────────────────────
export const X8_SUBJECTS: Record<string, { mcqs: Mcq[]; shortQ: string[]; longQ: string[]; extraPoints?: Record<number, string[]> }> = {
  cs: {
    mcqs: [
      { q: 'Which SQL constraint prevents inserting a NULL value into a mandatory table column?', o: ['UNIQUE', 'NOT NULL', 'CHECK', 'DEFAULT'], a: 1, why: 'NOT NULL requires every inserted row to supply an explicit non-null value for that attribute.' },
      { q: 'In C++, which access specifier allows derived subclasses to access a member while hiding it from external callers?', o: ['private', 'public', 'protected', 'extern'], a: 2, why: 'protected members stay inaccessible to outside functions yet accessible inside derived subclasses.' },
    ],
    shortQ: ['Differentiate between primary key, candidate key, and composite key in relational database design.'],
    longQ: ['Explain the software testing hierarchy (unit, integration, system, and acceptance testing) with concrete student-project test cases.'],
    extraPoints: { 3: ['Composite primary keys pair two or more columns when no single attribute uniquely identifies a bridge table row.'] },
  },
  physics: {
    mcqs: [
      { q: 'Which electrical quantity remains identical across all resistors wired strictly in series?', o: ['Potential difference', 'Electric current', 'Power dissipation', 'Electric field strength'], a: 1, why: 'In a single closed series loop without branches, conservation of charge forces identical current I everywhere.' },
      { q: 'When light reflects off an optically denser medium boundary, what phase shift occurs?', o: ['Zero degrees', '90 degrees', '180 degrees (π radians)', '360 degrees'], a: 2, why: 'Reflection at a higher-index boundary introduces a π-radian (half-wavelength) phase inversion.' },
    ],
    shortQ: ['Why does a power transformer core use laminated silicon-steel sheets instead of a single solid iron block?'],
    longQ: ['Derive the expression for electrostatic energy density u = ½ε₀εrE² in a parallel-plate capacitor and explain dielectric effect.'],
    extraPoints: { 2: ['Step-down transformers raise secondary current in reverse proportion to voltage step-down, keeping VI power nearly conserved.'] },
  },
  math: {
    mcqs: [
      { q: 'What is the gradient (slope) of any straight line perpendicular to y = 3x − 7?', o: ['3', '−3', '1/3', '−1/3'], a: 3, why: 'Perpendicular slopes obey m₁·m₂ = −1, giving negative reciprocal −1/3.' },
      { q: 'If two non-zero vectors a and b satisfy a · b = 0, what angle separates them?', o: ['0°', '45°', '90°', '180°'], a: 2, why: 'Since a·b = |a||b|cosθ = 0 for non-zero lengths, cosθ = 0 implies θ = 90° orthogonality.' },
    ],
    shortQ: ['Show how B² − 4AC classifies parabola, ellipse, and hyperbola in general second-degree conics.'],
    longQ: ['Use integration by parts to evaluate ∫ x·cos(2x) dx cleanly, justifying your LIATE u-selection step.'],
    extraPoints: { 2: ['Check stationary points where f′(x) = 0 with second derivative f″(x) to classify local maxima and minima cleanly.'] },
  },
  english: {
    mcqs: [
      { q: 'Which figure of speech repeats initial consonant sounds across consecutive words, as in "silent silver streams"?', o: ['Alliteration', 'Oxymoron', 'Hyperbole', 'Euphemism'], a: 0, why: 'Alliteration repeats nearby initial consonant sounds for musical rhythm and rhetorical emphasis.' },
      { q: 'Choose the sentence punctuated correctly around the conjunctive adverb "however":', o: ['She revised daily, however, she rested early.', 'She revised daily; however, she rested early.', 'She revised daily however; she rested early.', 'She revised daily; however she rested early.'], a: 1, why: 'Separate two independent clauses with a semicolon before "however" and place a comma directly after it.' },
    ],
    shortQ: ['Explain the difference between restrictive and non-restrictive relative clauses with comma punctuation examples.'],
    longQ: ['Draft a crisp 200-word formal precis reducing an academic passage while retaining central thesis, tone, and zero added opinion.'],
    extraPoints: { 1: ['Keep verb tense consistent within a single paragraph unless an explicit chronological shift takes place.'] },
  },
  urdu: {
    mcqs: [
      { q: 'غزل کے آخری شعر کو جس میں شاعر اپنا تخلص استعمال کرتا ہے، کیا کہتے ہیں؟', o: ['مطلع', 'مقطع', 'ردیف', 'قافیہ'], a: 1, why: 'مقطع غزل یا قصیدے کا آخری شعر ہوتا ہے جس میں شاعر عموماً اپنا تخلص لاتا ہے۔' },
      { q: 'اردو قواعد میں وہ لفظ جو کسی اسم کی جگہ استعمال ہو، کیا کہلاتا ہے؟', o: ['فعل', 'حرف', 'ضمیر', 'صفت'], a: 2, why: 'اسم کی جگہ آنے والے لفظ (مثلاً میں، تم، وہ، ہم) کو اسمِ ضمیر کہتے ہیں۔' },
    ],
    shortQ: ['مطلع اور مقطع میں واضح فرق مع ادبی مثال تحریر کیجیے۔'],
    longQ: ['اقبال کے تصورِ خودی کی اہمیت اور نوجوان نسل کے لیے اس کے عملی پیغام پر جامع مضمون قلم بند کیجیے۔'],
    extraPoints: { 0: ['تشبیہ میں مشبہ، مشبہ بہ، حرفِ تشبیہ اور وجہِ شبہ چار ارکان ہوتے ہیں۔'] },
  },
  tarjuma: {
    mcqs: [
      { q: 'According to Surah Al-Baqarah verse 256, what foundational rule governs adopting faith in Islam?', o: ['Compulsion by rulers', 'There is no compulsion in religion', 'Taxation replaces belief', 'Silence in courts'], a: 1, why: 'La ikraha fid-din establishes that sincere conviction must come from free heart acceptance rather than coercion.' },
      { q: 'In Surah Al-Hujurat (49:10), believers are described spiritually as:', o: ['Rivals in wealth', 'One brotherhood', 'Taxpayers only', 'Temporary allies'], a: 1, why: 'Innama al-mu’minuna ikhwah requires reconciliation, mercy, and mutual brotherhood.' },
    ],
    shortQ: ['Summarise the ethical duties toward truthfulness and keeping trusts emphasised across Madani Surahs.'],
    longQ: ['Discuss how Quranic teachings link gratitude (shukr), patience (sabr), and civic responsibility in student life.'],
    extraPoints: { 0: ['Review root-word meanings alongside ayah translation so Quranic vocabulary reinforces naturally.'] },
  },
  pakstudies: {
    mcqs: [
      { q: 'Which mountain range hosts Nanga Parbat (8,126 m), the 9th-highest peak on Earth?', o: ['Sulaiman Range', 'Himalayas', 'Salt Range', 'Kirthar Range'], a: 1, why: 'Nanga Parbat in Diamer district anchors the westernmost pinnacle of the Greater Himalayas.' },
      { q: 'Under the 1973 Constitution, which house gives equal seat representation to all four provinces regardless of population?', o: ['National Assembly', 'Senate of Pakistan', 'Provincial Cabinet', 'Federal Shariat Court'], a: 1, why: 'The Senate preserves federal balance through equal provincial seats alongside federal capital representation.' },
    ],
    shortQ: ['Identify three major barriers to agricultural productivity in Pakistan and practical engineering solutions for each.'],
    longQ: ['Evaluate the importance of Pakistan’s northern glaciers, link canals, and storage reservoirs for national food security.'],
    extraPoints: { 1: ['K2 (8,611 m) rises in the Karakoram Range whereas Nanga Parbat (8,126 m) belongs to the Himalayas.'] },
  },
};

// ── 2. Solved Model Answers (+7 across all 7 subjects) ────────────────────────
export const X8_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  cs: [{
    id: 'w3-cs-2nf',
    title: 'Why 2NF removes partial dependencies',
    kind: 'Short answer',
    question: 'Why does Second Normal Form (2NF) eliminate partial functional dependency in relational databases?',
    answer: [
      'A 1NF table achieves 2NF when every non-key attribute depends on the ENTIRE composite primary key, never on just one column inside it.',
      'Splitting out columns tied only to part of the key moves them into their own parent table.',
      'This eliminates update, insert, and delete anomalies across large student or inventory databases.',
    ],
    selfCheck: ['Verifies 1NF atomic columns first.', 'Explains partial key vs full composite key.', 'Notes insert/update/delete anomaly prevention.'],
  }],
  physics: [{
    id: 'w3-phy-lenz',
    title: 'Lenz’s Law and Energy Conservation',
    kind: 'Short answer',
    question: 'How does Lenz’s law uphold conservation of energy in electromagnetic induction?',
    answer: [
      'Induced current creates a magnetic field opposing the magnetic flux change that caused it (ε = −N ΔΦ/Δt).',
      'Because this opposing magnetic force pushes back against the moving magnet, external mechanical work is required.',
      'That exact mechanical work converts cleanly into electrical energy inside the coil.',
    ],
    selfCheck: ['Writes ε = −N ΔΦ/Δt explicitly.', 'Links magnetic opposition force to mechanical work converted to electrical energy.'],
  }],
  math: [{
    id: 'w3-math-unitvec',
    title: 'Computing a Unit Vector in 3D Space',
    kind: 'Worked solution',
    question: 'Find the unit vector parallel to v = 3i − 4j + 12k.',
    answer: [
      'Step 1: Compute Euclidean magnitude |v| = √(3² + (−4)² + 12²) = √(9 + 16 + 144) = √169 = 13.',
      'Step 2: Divide each component cleanly by |v|: v̂ = v / |v| = (3/13)i − (4/13)j + (12/13)k.',
      'Check: (3/13)² + (−4/13)² + (12/13)² = (9 + 16 + 144)/169 = 1.',
    ],
    selfCheck: ['Squares negative −4 cleanly as +16.', 'Verifies unit magnitude sum equals 1.'],
  }],
  english: [{
    id: 'w3-eng-passive',
    title: 'When Academic Writing Prefers Passive Voice',
    kind: 'Short answer',
    question: 'State two formal writing situations where passive voice is stronger than active voice.',
    answer: [
      '1. Scientific laboratory procedures emphasising experimental steps rather than the experimenter (“The circuit was connected in series”).',
      '2. Institutional notices or objective reports where the agent is unknown, obvious, or appropriately backgrounded.',
      'Note: Keep active voice for persuasive essays and clear storytelling.',
    ],
    selfCheck: ['Gives two clear distinct academic contexts.', 'Notes balanced preference for active voice in general prose.'],
  }],
  urdu: [{
    id: 'w3-urd-ghazal-nazm',
    title: 'غزل اور نظم میں بنیادی ساختی فرق',
    kind: 'Short answer',
    question: 'اردو شاعری میں غزل اور نظم کے درمیان بنیادی ساختی اور موضوعاتی فرق واضح کیجیے۔',
    answer: [
      'غزل کا ہر شعر عموماً اپنا الگ مکمل مفہوم رکھتا ہے اور پوری غزل ایک ہی بحر، ردیف اور قافیے کی پابند ہوتی ہے۔',
      'اس کے برعکس نظم آغاز سے اختتام تک ایک ہی مرکزی خیال، واقعے یا موضوع کو مربوط تسلسل میں بیان کرتی ہے۔',
      'غزل کا پہلا ہم قافیہ شعر مطلع اور تخلص والا آخری شعر مقطع کہلاتا ہے۔',
    ],
    selfCheck: ['وحدتِ خیال (نظم) بمقابلہ جداگانہ شعر (غزل) واضح ہے۔', 'مطلع، مقطع، ردیف و قافیہ کا حوالہ موجود ہے۔'],
  }],
  tarjuma: [{
    id: 'w3-tarj-equity',
    title: 'قرآنی عدل و انصاف کا آفاقی معیار (سورۃ المائدہ)',
    kind: 'Short answer',
    question: 'قرآنِ مجید (المائدہ 5:8) انسان کو انصاف کے معاملے میں کس نفسیاتی کمزوری سے خبردار کرتا ہے؟',
    answer: [
      'سورۃ المائدہ کی آیت 8 میں حکم دیا گیا ہے کہ کسی گروہ کی دشمنی یا ناپسندیدگی تمہیں ہرگز ناانصافی پر آمادہ نہ کرے۔',
      'مومن کا انصاف دوستی، رشتے داری یا مخالفت سے بالاتر ہو کر حق اور سچائی کے معیار پر قائم رہتا ہے۔',
      'عملی زندگی میں امتحانی دیانت، گواہی اور لین دین میں یہی غیر جانب دار عدل مطلوب ہے۔',
    ],
    selfCheck: ['بغض و عداوت میں بھی عدل نہ چھوڑنے کی تاکید واضح ہے۔', 'روزمرہ طلبہ کی زندگی سے عملی ربط موجود ہے۔'],
  }],
  pakstudies: [{
    id: 'w3-pak-nfc7',
    title: 'Significance of the 7th NFC Award (2009/2010)',
    kind: 'Short answer',
    question: 'Why is the 7th National Finance Commission (NFC) Award considered a landmark in Pakistani federalism?',
    answer: [
      'Earlier NFC formulas relied almost solely on provincial population weight.',
      'The 7th NFC Award adopted a multi-indicator formula weighing population (82%), poverty/backwardness (10.3%), revenue generation/collection (5%), and inverse population density (2.7%).',
      'It also raised combined provincial share in the federal divisible pool to 57.5%, strengthening provincial fiscal autonomy.',
    ],
    selfCheck: ['Lists the four horizontal weighting indicators.', 'Mentions provincial share rising to 57.5%.'],
  }],
};

// ── 3. Glossary (+12 distinct entries) & Formulas (+12 distinct formulas) ─────
export const X8_GLOSSARY: Term[] = [
  { s: 'CS', t: 'Tail recursion', d: 'A recursive pattern where the recursive call is the final operation returned, enabling compilers to reuse the stack frame.' },
  { s: 'CS', t: 'Collision resolution', d: 'Hash-table strategy (chaining or linear probing) handling two distinct keys that map to the same slot index.' },
  { s: 'PHY', t: 'Standing wave', d: 'Stationary interference pattern formed by identical counter-propagating waves producing fixed nodes and antinodes.' },
  { s: 'PHY', t: 'Work function (φ)', d: 'Minimum photon energy needed to free a surface electron cleanly from a metal via the photoelectric effect.' },
  { s: 'MATH', t: 'L’Hôpital’s rule', d: 'Evaluates indeterminate 0/0 or ∞/∞ limits by taking the ratio of derivatives f′(x)/g′(x) near the limit point.' },
  { s: 'MATH', t: 'Orthogonal vectors', d: 'Two non-zero vectors meeting at 90° whose scalar dot product a·b equals exact zero.' },
  { s: 'ENG', t: 'Anaphora', d: 'Intentional repetition of an opening word or phrase across successive clauses for rhythmic force.' },
  { s: 'ENG', t: 'Syntax', d: 'Grammatical arrangement and hierarchy of words and clauses within well-formed sentences.' },
  { s: 'ENG', t: 'Sanat-e-Tazad (Antithesis)', d: 'Urdu poetic craft placing contrasting words side by side (e.g. subh o shaam) for heightened meaning.' },
  { s: 'ENG', t: 'Mulamma (Bilingual verse)', d: 'Verse blending two languages (such as Persian and Urdu hemistichs) harmoniously inside one poem.' },
  { s: 'PAK', t: 'Bicameralism', d: 'A legislative design divided into two chambers—National Assembly (popular) and Senate (equal provinces) in Pakistan.' },
  { s: 'PAK', t: 'Inundation canal', d: 'Seasonal irrigation channel taking floodwater naturally when monsoon rivers swell above threshold stage.' },
];

export const X8_FORMULAS: Formula[] = [
  { s: 'Physics', t: 'Magnetic Induction', n: 'Magnetic flux through coil', e: 'Φ_B = B A cos θ' },
  { s: 'Physics', t: 'Magnetic Induction', n: 'Motional EMF across moving rod', e: 'ε = v B L sin θ' },
  { s: 'Physics', t: 'Quantum Optics', n: 'Photoelectric kinetic energy maximum', e: 'K_max = hf − φ' },
  { s: 'Physics', t: 'Nuclear Physics', n: 'Half-life and decay constant relation', e: 'T₁/₂ = ln(2) / λ ≈ 0.693 / λ' },
  { s: 'Physics', t: 'Matter Waves', n: 'Compton wavelength shift', e: 'Δλ = (h / m_e c)(1 − cos θ)' },
  { s: 'Math', t: 'Vector Geometry', n: 'Scalar dot product angle', e: 'cos θ = (a · b) / (|a||b|)' },
  { s: 'Math', t: 'Analytic Geometry', n: 'Point-to-line perpendicular distance', e: 'd = |ax₀ + by₀ + c| / √(a² + b²)' },
  { s: 'Math', t: 'Conic Sections', n: 'Ellipse focus relation', e: 'c² = a² − b² (e = c/a < 1)' },
  { s: 'Math', t: 'Integral Calculus', n: 'Integration by parts rule', e: '∫ u dv = uv − ∫ v du' },
  { s: 'Math', t: 'Differential Calculus', n: 'Logarithmic derivative rule', e: 'd/dx ln|u| = u′ / u' },
  { s: 'CS', t: 'Logic Circuits', n: 'De Morgan OR-to-AND duality', e: 'NOT(A OR B) = (NOT A) AND (NOT B)' },
  { s: 'CS', t: 'Information Theory', n: 'Shannon noisy channel capacity', e: 'C = B log₂(1 + SNR)' },
];

// ── 4. Books (+6 distinct) & Careers (+6 distinct) ───────────────────────────
export const X8_BOOKS: Book[] = [
  { id: 'think-like-programmer', title: 'Think Like a Programmer', author: 'V. Anton Spraul', year: 2012, cat: 'Computing & Tech', level: 'Medium', blurb: 'Hands-on strategies in C++ for decomposing puzzles, pointers, recursion and state machines.', summary: 'Bridges syntax knowledge into real problem decomposition: restate constraints, draw state traces, reduce sub-problems cleanly and avoid blind trial-and-error.', ideas: ['Never touch code until you can solve a small 3-element instance by hand.', 'Track invariants explicitly inside loops and recursive helper frames.'], takeaway: 'Trace a 4-node array or stack puzzle on paper first next time you open C++ or Python Lab.', fit: 'Ideal bridge between ICS C++ syntax and algorithmic fluency.' },
  { id: 'on-writing-well', title: 'On Writing Well', author: 'William Zinsser', year: 1976, cat: 'Literature', level: 'Easy', blurb: 'Classic craft guide on stripping clutter, picking exact verbs, and writing warm clear non-fiction.', summary: 'Shows students and writers how simplicity, unity of tone, strong verbs and crisp endings transform dull drafts into compelling prose.', ideas: ['Clutter is the disease of vague writing—cut words that serve no job.', 'Keep readers moving cleanly from one paragraph lead to the next.'], takeaway: 'Cut 15% wasted filler words out of your next English essay draft cleanly.', fit: 'Direct booster for FBISE Essay, Letter & Precis marks.' },
  { id: 'urdu-ki-akhiri-kitab', title: 'Urdu Ki Aakhri Kitab', author: 'Ibn-e-Insha', year: 1971, cat: 'Literature', level: 'Easy', blurb: 'Witty satirical parody of rigid textbooks teaching sharper observation in crisp Urdu prose.', summary: 'Blends classical Urdu idiom with gentle irony across geography, science and history parodies.', ideas: ['Brevity and irony deliver sharper reflection than heavy rhetoric.', 'Idiomatic precision powers witty prose.'], takeaway: 'Note how short rhythmic clauses lift Urdu mazmoon clarity.', fit: 'Enriches Urdu literary style and satirical appreciation.' },
  { id: 'quaid-speeches-selected', title: 'Speeches & Statements of Quaid-e-Azam', author: 'Muhammad Ali Jinnah', year: 1948, cat: 'Society & History', level: 'Medium', blurb: 'Primary speeches defining constitutionalism, rule of law, education and civic equality.', summary: 'Chronicles Quaid-e-Azam’s addresses before and after 1947 on student duty, economic integrity, minorities’ equal rights and democratic institutions.', ideas: ['Civic discipline and constitutional merit sustain an independent state.', 'Students hold a trustee duty toward science, honesty and nation building.'], takeaway: 'Quote exact Constitutional Assembly addresses cleanly in Pakistan Studies essays.', fit: 'Authoritative primary reading for HSSC Pakistan Studies.' },
  { id: 'indus-saga', title: 'The Indus Saga & The Making of Pakistan', author: 'Aitzaz Ahsan', year: 1996, cat: 'Society & History', level: 'Deep', blurb: 'Historical study tracing geography, river basins, dialects and resilience of the Indus valley.', summary: 'Examines monsoon plains, Sufi poetry, frontier trade corridors and cultural heritage across millennia.', ideas: ['Physical geography shapes trade, agriculture and identity.', 'River basins link mountain watersheds to southern deltas.'], takeaway: 'Pair Indus tributaries mentally with historical trade cities.', fit: 'Deepens Pakistan Studies Geography & Culture long answers.' },
  { id: 'conceptual-physics-hewitt', title: 'Conceptual Physics', author: 'Paul G. Hewitt', year: 1971, cat: 'Science & Math', level: 'Easy', blurb: 'Clear physical intuition across mechanics, waves, fields and optics before heavy formulas.', summary: 'Teaches why physical laws behave as they do through thought experiments, crisp force diagrams and proportional scaling questions.', ideas: ['Understand conservation principles conceptually first, then plug into algebra.', 'Notice proportional scaling (square/inverse-square) across fields and waves.'], takeaway: 'Ask “what happens if I double distance or speed?” before touching a calculator.', fit: 'Instant boost for HSSC Physics conceptual MCQs & short questions.' },
];

export const X8_CAREERS: Career[] = [
  { id: 'firmware-systems', title: 'Embedded Systems & Firmware Architect', tags: ['hardware', 'build'], what: 'Engineer low-power microcontroller code for sensors, medical instruments, solar MPPT controllers and robotics.', skills: ['C / C++ bitwise & memory safety', 'SPI, I2C, UART buses', 'Oscilloscope & circuit debugging'], path: ['BE Computer / Electrical Engineering', 'ESP32/STM32 sensor prototypes', 'Hardware R&D labs'], prepNow: ['Master C++ loops, pointers & Ohm’s Law resistor networks'], tests: ['ECAT', 'NET', 'PIEAS Test'] },
  { id: 'nlp-urdu-ai', title: 'Multilingual & Urdu NLP Engineer', tags: ['data', 'research', 'build'], what: 'Build voice assistants, optical character readers (Nastaliq OCR) and offline study tutors in regional languages.', skills: ['Python, Regex & tokenisation', 'Probability & linear algebra', 'Corpus linguistics'], path: ['BS CS / Data Science / AI', 'Urdu corpus & speech pipelines', 'EdTech or language AI lab'], prepNow: ['Combine Python string processing with Urdu/English grammar structure'], tests: ['FAST Entry', 'NET', 'COMSATS NTS'] },
  { id: 'network-reliability', title: 'Network Reliability Engineer (NRE)', tags: ['secure', 'build'], what: 'Architect resilient fiber backbones, BGP routing, campus Wi-Fi roaming and zero-downtime ISP services.', skills: ['Subnetting, ARP, DNS & TCP/IP', 'Routing diagnostics', 'Linux CLI & packet traces'], path: ['BS CS / Telecom / IT', 'Packet routing labs & Linux sysadmin', 'Cloud, telecom or fintech core network'], prepNow: ['Practise CIDR calculators & LAN ARP/port inspection in NOVA Network Tools'], tests: ['NET', 'AIR CBT', 'FAST Entry'] },
  { id: 'hydrology-eng', title: 'Water Resources & Climate Hydrologist', tags: ['research', 'hardware'], what: 'Model Karakoram glacier melt, Mangla/Tarbela inflows, flood early warning systems and drip irrigation.', skills: ['Calculus & differential equations', 'Fluid mechanics & GIS', 'Time-series statistics'], path: ['BE Civil / Water Resources Engineering', 'Hydrological modelling & GIS', 'WAPDA, NDMA or climate research'], prepNow: ['Strengthen Physics fluids, Calculus integrals & Pakistan Geography'], tests: ['ECAT', 'NET', 'NED Test'] },
  { id: 'actuarial-quant', title: 'Actuary & Risk Modeller', tags: ['business', 'data', 'research'], what: 'Apply probability distributions, calculus and ethics to price healthcare, takaful and retirement risk cleanly.', skills: ['Probability & calculus', 'Statistical tables & Python', 'Financial ethics'], path: ['BS Actuarial Science / Mathematics / Stats', 'Professional SOA / IFoA exams', 'Takaful, insurance or analytics consulting'], prepNow: ['Master combinations, probability & definite integrals'], tests: ['IBA Aptitude Test', 'LUMS LCAT', 'PU Test'] },
  { id: 'ux-accessibility', title: 'UX & Accessibility Product Designer', tags: ['design', 'people'], what: 'Design clear human interfaces, legible contrast palettes and fast offline mobile flows for learners.', skills: ['HCI usability principles', 'Typography & contrast accessibility', 'User testing synthesis'], path: ['BS CS (HCI track) or Communication Design', 'Case study portfolio', 'Product design studio'], prepNow: ['Study HCI usability principles in CS Unit 1 & Psychology biases in NOVA'], tests: ['NCA / NUST Design', 'IBA Aptitude Test', 'NET'] },
];

// ── 5. Timeline (+10 distinct) ────────────────────────────────────────────────
export const X8_EVENTS: Ev[] = [
  { y: 1930, when: '29 Dec 1930', t: 'Allama Iqbal delivers Allahabad Address', d: 'Presidential address articulating a consolidated Muslim homeland across north-western South Asia.', track: 'Pakistan Movement' },
  { y: 1956, when: '23 Mar 1956', t: 'First Constitution of Islamic Republic enacted', d: 'Adopted 23 March 1956 establishing parliamentary federal institutions and naming the Islamic Republic of Pakistan.', track: 'State & Constitution' },
  { y: 1960, when: '19 Sep 1960', t: 'Indus Waters Treaty ratified', d: 'Allocated western rivers (Indus, Jhelum, Chenab) to Pakistan and initiated Mangla & Tarbela storage dams.', track: 'State & Constitution' },
  { y: 1973, when: '14 Aug 1973', t: 'Bicameral 1973 Constitution enforced', d: 'Enforced 14 August 1973 introducing the Senate for provincial parity alongside the National Assembly.', track: 'State & Constitution' },
  { y: 1969, when: 'Oct 1969', t: 'First ARPANET host-to-host message', d: 'Packet-switched links united university nodes—proving dynamic packet routing before TCP/IP.', track: 'Science & Computing' },
  { y: 1989, when: 'Mar 1989', t: 'World Wide Web proposal at CERN', d: 'Tim Berners-Lee outlined hypertext linking HTTP, HTML and URLs into a universal information space.', track: 'Science & Computing' },
  { y: 1947, when: 'Dec 1947', t: 'Point-contact semiconductor transistor demonstrated', d: 'Bell Labs engineers built the solid-state amplifier that ushered in microprocessors and compact electronics.', track: 'Science & Computing' },
  { y: 820, when: 'c. 820 CE', t: 'Al-Khwarizmi authors Al-Jabr in Baghdad', d: 'House of Wisdom treatise systematised linear & quadratic solving, giving Algebra and Algorithm their names.', track: 'Islamic History' },
  { y: 1021, when: '1021 CE', t: 'Kitab al-Manazir published', d: 'Ibn al-Haytham proved vision works via reflected rays entering the eye and championed controlled experiments.', track: 'Islamic History' },
  { y: 1377, when: '1377 CE', t: 'Ibn Khaldun completes the Muqaddimah', d: 'Pioneered critical historical method, supply-demand economics, and social solidarity (asabiyyah) analysis.', track: 'Islamic History' },
];

// ── 6. Facts (+16 valid FactTopic), Quotes (+10 valid QuoteTheme) & Riddles (+10)
export const X8_FACTS: Fact[] = [
  { id: 'xf8-1', topic: 'Science', text: 'Neutron-star matter crushes electrons and protons so tightly that a single sugar-cube volume carries mountain-scale mass.' },
  { id: 'xf8-2', topic: 'Science', text: 'Solar photons travel from surface to Earth in ~8 minutes 20 seconds yet spend tens of thousands of years random-walking out of the core.' },
  { id: 'xf8-3', topic: 'Computing', text: 'The English word “algorithm” directly adapts “Algoritmi,” the Latinised scholarly name of 9th-century mathematician Al-Khwarizmi.' },
  { id: 'xf8-4', topic: 'Computing', text: 'HTTP status code 418 (“I’m a teapot”) began as an official 1998 IETF joke specification (RFC 2324) still reserved cleanly today.' },
  { id: 'xf8-5', topic: 'Nature', text: 'Khunjerab Pass on the Karakoram Highway sits near 4,693 m elevation, surrounded by high alpine meadows and glaciers.' },
  { id: 'xf8-6', topic: 'Nature', text: 'Deosai National Park in Gilgit-Baltistan forms an elevated plateau above 4,100 m blooming briefly each July and August.' },
  { id: 'xf8-7', topic: 'Nature', text: 'Indus Delta coastal mangroves trap sediment, soften cyclones, and nurture juvenile shrimp and coastal fish stocks.' },
  { id: 'xf8-8', topic: 'Nature', text: 'Markhor cloven hooves pair a firm outer rim with a gripping soft inner pad to scale near-vertical wet cliffs safely.' },
  { id: 'xf8-9', topic: 'History', text: 'Sialkot workshops export precision hand-stitched footballs and surgical steel tools trusted globally.' },
  { id: 'xf8-10', topic: 'History', text: 'Mohenjo-daro engineered covered street drains, brick wells and standardised balance weights nearly 4,500 years ago.' },
  { id: 'xf8-11', topic: 'Math', text: 'Decimal zero (sifr) reached wide European ledger arithmetic largely through Fibonacci’s 1202 CE manual Liber Abaci.' },
  { id: 'xf8-12', topic: 'Math', text: 'Euler’s convex polyhedron rule V − E + F = 2 holds equally for cubes (8 − 12 + 6 = 2) and soccer-ball polyhedra.' },
  { id: 'xf8-13', topic: 'Space', text: 'Without combined Special and General Relativity clock corrections, satellite GPS accuracy would drift off by ~11 km daily.' },
  { id: 'xf8-14', topic: 'Space', text: 'Venus spins retrograde so slowly that its 243-Earth-day rotation lasts longer than its 225-day solar orbit.' },
  { id: 'xf8-15', topic: 'Body & Mind', text: 'Brief morning daylight exposure anchors circadian melatonin timing—making late-evening sleep fall into place faster.' },
  { id: 'xf8-16', topic: 'Body & Mind', text: 'Hand-sketching a quick mind-map after studying retrieves conceptual links actively instead of merely recognising words.' },
];

export const X8_QUOTES: Quote[] = [
  { id: 'xq8-1', theme: 'Effort', text: 'Work, work and work, and we are bound to succeed.', by: 'Quaid-e-Azam Muhammad Ali Jinnah' },
  { id: 'xq8-2', theme: 'Learning', text: 'Whoever treads a clear path seeking true knowledge walks toward lasting grace.', by: 'Prophetic Tradition theme' },
  { id: 'xq8-3', theme: 'Wisdom', text: 'An investment in genuine knowledge pays lifelong compounding interest.', by: 'Classical Educational Maxim' },
  { id: 'xq8-4', theme: 'Wisdom', text: 'Simplicity and honesty are prerequisites for durable software reliability.', by: 'Systems Engineering Maxim' },
  { id: 'xq8-5', theme: 'Learning', text: 'When you can explain a theorem simply aloud, you truly possess its structure.', by: 'Study Mastery Principle' },
  { id: 'xq8-6', theme: 'Courage', text: 'Truthfulness builds lasting trust, and trust keeps schools and nations upright.', by: 'Ethical Maxim' },
  { id: 'xq8-7', theme: 'Focus', text: 'Programs must be written clearly for fellow humans to read first, machines second.', by: 'Abelson & Sussman' },
  { id: 'xq8-8', theme: 'Effort', text: 'Do not wait idly for inspiration—heat the iron calmly through daily practice strikes.', by: 'Craft Proverb' },
  { id: 'xq8-9', theme: 'Focus', text: 'Measure thrice with clear units, test boundary values twice, and submit cleanly once.', by: 'Engineering Proverb' },
  { id: 'xq8-10', theme: 'Courage', text: 'One calm quiet hour at dawn solves what three distracted midnight hours scatter.', by: 'Scholarly Routine' },
];

export const X8_RIDDLES: Riddle[] = [
  { id: 'r-x8-c1', kind: 'Computer Science', q: 'I pack keys that unlock zero doors and spaces holding zero furniture; you can press enter yet never walk inside. What am I?', a: 'A computer keyboard.', hint: 'You type code on me.', why: 'Keyboards have Shift, Spacebar and Enter keys without rooms.' },
  { id: 'r-x8-w1', kind: 'Word', q: 'What five-letter English word sounds identically pronounced even after removing its last four letters?', a: 'Queue (letter Q).', hint: 'Think of standing cleanly in a single line.', why: 'Removing u-e-u-e leaves the single spoken letter Q.' },
  { id: 'r-x8-m1', kind: 'Math & Logic', q: 'Two cyclists 120 km apart head straight toward one another at 40 km/h and 20 km/h while a swift hawk shuttles nonstop at 90 km/h until they meet. Total hawk distance?', a: '180 km', hint: 'Avoid summing infinite series—compute collision time first!', why: 'Closing speed = 40+20 = 60 km/h → meet in 2 hours → 90 × 2 = 180 km.' },
  { id: 'r-x8-w2', kind: 'Word', q: 'What common word occurs once in every minute, twice in every moment, yet never across an entire century?', a: 'The letter M.', hint: 'Look at spelling, not clocks.', why: 'M appears once in “minute”, twice in “moment”, zero times in “century”.' },
  { id: 'r-x8-m2', kind: 'Math & Logic', q: 'How can 9 hours added onto 6 o’clock correctly produce 3 o’clock without error?', a: 'Wrap around a 12-hour clock face', hint: 'Think analog modular arithmetic (mod 12).', why: '(6 + 9) mod 12 = 3 o’clock cleanly.' },
  { id: 'r-x8-w3', kind: 'Word', q: 'Which months on any annual calendar contain at least 28 days?', a: 'All twelve months.', hint: 'Don’t confuse “exactly 28” with “at least 28”.', why: 'Every single month has 28 to 31 days!' },
  { id: 'r-x8-c2', kind: 'Computer Science', q: 'Two unsigned decimal integers differ by 1 everywhere yet flip ALL rightmost zero bits to ones in subtraction. What power am I near?', a: 'A power of two (like 8 = 1000₂ vs 7 = 0111₂)', hint: 'Compare 1000₂ and 0111₂.', why: 'Subtracting 1 from 2ⁿ borrows across every trailing zero into 0111…₂.' },
  { id: 'r-x8-m3', kind: 'Math & Logic', q: 'If 5 machines take 5 minutes to assemble 5 textbook widgets, how long do 100 machines take to make 100 widgets?', a: '5 minutes', hint: 'Work out one machine’s individual rate first.', why: 'Each machine produces 1 widget in 5 minutes independently, so 100 in parallel finish in 5 minutes.' },
  { id: 'r-x8-c3', kind: 'Computer Science', q: 'In binary logic, what 2-input gate outputs 0 ONLY when BOTH inputs equal 1?', a: 'NAND gate', hint: 'Complement of AND — a universal logic gate!', why: 'NAND = NOT(A AND B); every Boolean gate can be built purely from NAND.' },
  { id: 'r-x8-w4', kind: 'Word', q: 'Walk around my imaginary global meridian once westward and you jump cleanly one calendar day forward. What line am I?', a: 'The International Date Line (180°)', hint: 'Lies opposite the 0° Prime Meridian in the Pacific Ocean.', why: 'Crossing 180° longitude adjusts UTC offsets by ±24 hours cleanly.' },
];

// ── 7. General Knowledge (+8 Entries, +8 Capitals, +10 MCQs) ─────────────────
export const X8_GK_ITEMS: GkEntry[] = [
  { id: 'gk8-unesco-taxila', cat: 'History & Milestones', q: 'Taxila Archaeological Belt (UNESCO Heritage 1980)', a: 'Ancient Gandhara centre near Islamabad encompassing Bhir Mound, Sirkap & Jaulian monastery ruins spanning Persian, Greek & Kushan centuries.', examTip: 'Taxila received UNESCO World Heritage inscription in 1980.', tags: ['taxila', 'gandhara', 'unesco'] },
  { id: 'gk8-makli', cat: 'History & Milestones', q: 'Makli Necropolis & Thatta Heritage (UNESCO 1981)', a: 'Vast carved-sandstone & blue-tile historic necropolis covering 10 sq km in lower Sindh near Keenjhar Lake.', examTip: 'Makli (1981) and nearby Shah Jahan Mosque showcase Samma through Mughal architecture.', tags: ['makli', 'thatta', 'sindh'] },
  { id: 'gk8-oic-detail', cat: 'Organisations', q: 'OIC Structure & Summit History (1969)', a: 'Founded after the 1969 Rabat conference with 57 member states; permanent General Secretariat sits in Jeddah; Pakistan hosted the 2nd Islamic Summit (Lahore 1974).', examTip: 'Lahore hosted the historic 1974 Islamic Summit; OIC permanent HQ is in Jeddah.', tags: ['oic', 'lahore summit', 'jeddah'] },
  { id: 'gk8-sco-details', cat: 'Organisations', q: 'Shanghai Cooperation Organisation (SCO) Pillars', a: 'Eurasian security, connectivity & economic grouping centred in Beijing with RATS regional anti-terror arm in Tashkent; Pakistan attained full membership in 2017.', examTip: 'Remember SCO RATS sits in Tashkent while SCO HQ is in Beijing.', tags: ['sco', 'beijing', 'tashkent'] },
  { id: 'gk8-gwadar-1958', cat: 'Pakistan GK', q: 'Gwadar Coast & 1958 Transfer Milestone', a: 'Gwadar hammerhead peninsula in Balochistan sits near the Gulf of Oman approach to the Strait of Hormuz; transferred peacefully from Oman to Pakistan on 8 September 1958.', examTip: 'Key date trivia: 8 September 1958 under PM Feroz Khan Noon.', tags: ['gwadar', 'balochistan', '1958'] },
  { id: 'gk8-glaciers-pk', cat: 'Pakistan GK', q: 'Baltoro, Biafo & Siachen Karakoram Glaciers', a: 'Northern Pakistan holds the longest non-polar valley glacier network on Earth—Baltoro, Biafo-Hispar (~116 km combined), and Batura feeding Indus tributaries.', examTip: 'Concordia (meeting of Baltoro & Godwin-Austen glaciers) sits right beside K2.', tags: ['baltoro', 'karakoram', 'glaciers'] },
  { id: 'gk8-cern-pk', cat: 'Science & Space', q: 'CERN & Pakistan’s Associate Membership (2015)', a: 'Pakistan became CERN’s first Asian Associate Member in July 2015 after engineering precision mechanical & electronic subsystems for the CMS collider detector.', examTip: 'CERN’s LHC 27 km ring sits across the Franco-Swiss border near Geneva.', tags: ['cern', 'geneva', 'physics'] },
  { id: 'gk8-si-base7', cat: 'Science & Space', q: 'The Seven SI Fundamental Base Units', a: 'Metre (length), Kilogram (mass), Second (time), Ampere (current), Kelvin (temperature), Mole (amount of substance), and Candela (luminous intensity).', examTip: 'Newton, Joule, Volt and Watt are DERIVED units—never base SI units.', tags: ['si units', 'candela', 'kelvin'] },
];

export const X8_GK_CAPITALS: GkCapital[] = [
  { country: 'Chile', capital: 'Santiago', currency: 'Chilean Peso (CLP)', region: 'Americas' },
  { country: 'Tunisia', capital: 'Tunis', currency: 'Tunisian Dinar (TND)', region: 'Africa' },
  { country: 'Luxembourg', capital: 'Luxembourg City', currency: 'Euro (EUR)', region: 'Europe' },
  { country: 'Croatia', capital: 'Zagreb', currency: 'Euro (EUR)', region: 'Europe' },
  { country: 'Slovakia', capital: 'Bratislava', currency: 'Euro (EUR)', region: 'Europe' },
  { country: 'Peru', capital: 'Lima', currency: 'Peruvian Sol (PEN)', region: 'Americas' },
  { country: 'Czechia', capital: 'Prague', currency: 'Czech Koruna (CZK)', region: 'Europe' },
  { country: 'Iceland', capital: 'Reykjavik', currency: 'Icelandic Króna (ISK)', region: 'Europe' },
];

export const X8_GK_MCQS: GkMcq[] = [
  { cat: 'Pakistan GK', q: 'On which exact date did Gwadar formally transfer from Oman to become part of Pakistan?', o: ['14 August 1948', '8 September 1958', '23 March 1962', '16 December 1971'], a: 1, why: 'Pakistan completed the peaceful purchase and integration of Gwadar on 8 September 1958.' },
  { cat: 'Organisations', q: 'Which Pakistani city hosted the historic 2nd Islamic Summit Conference (OIC) in February 1974?', o: ['Karachi', 'Lahore', 'Islamabad', 'Peshawar'], a: 1, why: 'Lahore hosted heads of Muslim states at the 2nd Islamic Summit in February 1974.' },
  { cat: 'World Geography', q: 'Which African capital hosts the headquarters of the African Union (AU)?', o: ['Cairo', 'Nairobi', 'Addis Ababa', 'Rabat'], a: 2, why: 'Addis Ababa in Ethiopia serves as permanent seat of the African Union and ECA.' },
  { cat: 'Science & Space', q: 'Which Pakistani physicist co-founded ICTP Trieste and shared the 1979 Nobel Prize in Physics?', o: ['Dr. Abdus Salam', 'Dr. Salimuzzaman Siddiqui', 'Dr. Ishfaq Ahmad', 'Dr. Atta-ur-Rahman'], a: 0, why: 'Dr. Abdus Salam unified weak and electromagnetic forces (electroweak theory).' },
  { cat: 'World Geography', q: 'What is the official political capital of Morocco (often confused with Casablanca)?', o: ['Marrakech', 'Casablanca', 'Rabat', 'Tangier'], a: 2, why: 'Rabat sits on the Atlantic coast as Morocco’s constitutional capital; Casablanca is its largest port city.' },
  { cat: 'Honours & Records', q: 'Which Gulf currency unit typically holds the highest exchange rate per 1 single unit globally?', o: ['US Dollar (USD)', 'Kuwaiti Dinar (KWD)', 'Swiss Franc (CHF)', 'Pound Sterling (GBP)'], a: 1, why: '1 KWD routinely trades above 3 USD owing to Kuwait’s fiscal reserves and pegging.' },
  { cat: 'History & Milestones', q: 'Rohtas Fort near Jhelum was built in the 1540s by which ruler?', o: ['Sher Shah Suri', 'Emperor Akbar', 'Mahmud of Ghazni', 'Shah Jahan'], a: 0, why: 'Sher Shah Suri fortified Rohtas along the Grand Trunk / Potohar frontier corridor.' },
  { cat: 'Science & Space', q: 'Which SI base unit quantifies luminous intensity directly?', o: ['Lux', 'Lumen', 'Candela', 'Kelvin'], a: 2, why: 'Candela (cd) is the SI base unit defining luminous intensity; lumen and lux are derived.' },
  { cat: 'Organisations', q: 'Which European capital hosts headquarters for both the IAEA (atomic energy) and OPEC?', o: ['Geneva', 'Vienna', 'Brussels', 'Rome'], a: 1, why: 'Vienna, Austria hosts IAEA, OPEC and UNIDO.' },
  { cat: 'Pakistan GK', q: 'Hingol National Park—home to Chandragup mud volcanoes and Princess of Hope—lies in:', o: ['Lasbela / Gwadar (Balochistan)', 'Tharparkar (Sindh)', 'Chitral (KP)', 'Bahawalpur (Punjab)'], a: 0, why: 'Hingol spans coastal Lasbela, Gwadar and Awaran along the Makran Highway.' },
];

// ── 8. Cyber (+8), Psychology (+8 valid PsychItem), Ethics/Legal/Unis/Aid ────
export const X8_CYBER: { t: string; c: string; d: string; fix: string }[] = [
  { t: 'Password spray attack', c: 'Auth', d: 'Attackers test one common password (“Pakistan123”) slowly across thousands of college accounts to evade lockout.', fix: 'Enforce unique passphrases per portal plus hardware/TOTP two-factor authentication.' },
  { t: 'SIM-swap hijacking', c: 'Telecom', d: 'Social engineering tricks a carrier into porting your SIM so SMS OTP banking alerts route to an attacker.', fix: 'Migrate critical portals away from SMS toward app-based authenticator codes or security keys.' },
  { t: 'Evil-twin open hotspot', c: 'Network', d: 'A rogue AP impersonates “Campus_Free_WiFi” and serves captive password-harvesting portals.', fix: 'Verify exact SSID with campus IT, turn off Wi-Fi auto-join, and check strict HTTPS padlocks.' },
  { t: 'DOM XSS via location hash', c: 'Web App', d: 'Frontend code assigns untrusted URL fragment strings straight into raw innerHTML instead of textContent.', fix: 'Sanitise or render strictly via React JSX text interpolation—never raw HTML sinks.' },
  { t: 'Clickjacking hidden frames', c: 'Web App', d: 'Invisible overlay buttons trick signed-in users into triggering unintended settings changes.', fix: 'Send CSP frame-ancestors none and X-Frame-Options DENY headers.' },
  { t: 'Exposed cloud `.env` secrets', c: 'Storage', d: 'Committing API tokens or private keys into public zips/repositories lets scanners harvest them within minutes.', fix: 'Ignore secret config files via .gitignore and scrub keys immediately if ever committed.' },
  { t: 'Macro-laced `.docm` lures', c: 'Malware', d: 'Fake fee challan or result documents urge recipients to click “Enable Content” to run embedded scripts.', fix: 'Open unsolicited attachments only in safe sandboxed viewers; never approve document macros.' },
  { t: 'Unchanged router WPS/default PIN', c: 'Home LAN', d: 'Legacy 8-digit WPS PINs can be cracked offline/online, granting full home Wi-Fi packet access.', fix: 'Disable router WPS in admin settings, set WPA2-AES/WPA3, and rotate the router login passphrase.' },
];

export const X8_PSYCH: PsychItem[] = [
  { t: 'Execution loop anxiety', c: 'Effect', d: 'Unfinished study goals stay humming inside working memory; jotting tomorrow’s first sub-step calmly onto paper shuts the loop down.' },
  { t: 'If-then cue planning', c: 'Persuasion', d: 'Pairing an exact trigger (“After Asr tea, I open Math integrals at my desk”) doubles follow-through over vague wishes.' },
  { t: 'Distributed retrieval advantage', c: 'Effect', d: 'Short spaced review intervals (1, 3, 7 days) weld synaptic pathways far deeper than one frantic exam-eve marathon.' },
  { t: 'Metacognitive fluency illusion', c: 'Bias', d: 'Re-reading clean notes feels effortless and fools us into false readiness; only unseen timed tests expose gaps.' },
  { t: 'Task-switch cognitive residue', c: 'Effect', d: 'Checking a 10-second phone alert leaves lingering distraction cutting deep math accuracy for up to 15 minutes afterward.' },
  { t: 'Autonomy-driven stamina', c: 'Persuasion', d: 'Linking tough technical topics to self-chosen personal skills sustains patience far longer than fear-driven nagging.' },
  { t: 'Interleaved problem mixing', c: 'Experiment', d: 'Mixing chapter types inside one drill trains method-selection muscles rather than mindless repetition.' },
  { t: 'Affect labelling regulation', c: 'Effect', d: 'Naming stress calmly in plain words (“Time pacing feels tight on Section B”) dials down panic circuits cleanly.' },
];

export const X8_VIRTUES = [
  { t: 'Tawadu (Humility)', d: 'Staying open to correction and polite toward juniors no matter how skilled you become.' },
  { t: 'Amanah (Trustkeeping)', d: 'Guarding trusts, borrowed equipment, exam integrity and secrets identically alone or in public.' },
  { t: 'Rifq (Gentle firmness)', d: 'Speaking politely and calmly so principle persuades without crushing dignity.' },
  { t: 'Steadfast loyalty (Wafa)', d: 'Standing honourably by honest promises, teachers, family and friends long after convenience passes.' },
];

export const X8_VICES = [
  { t: 'Takabbur (Arrogance)', d: 'Looking down on peers and refusing sound correction—blocking growth.' },
  { t: 'Ghibah (Backbiting)', d: 'Spreading hidden flaws behind a peer’s back, eroding classroom and family warmth.' },
  { t: 'Taswif (Endless delay)', d: 'Borrowing future exam stress casually to purchase hollow distractions today.' },
  { t: 'Israf (Waste)', d: 'Squandering clean water, power, food or focused youth hours without gratitude.' },
];

export const X8_LEGAL_MYTHS = [
  { myth: 'Forwarding an unverified screenshot means only the original poster carries legal risk.', fact: 'Under PECA cyber-defamation rules, republishing knowingly false accusations can carry separate liability.' },
  { myth: 'Oral agreements are always legally worthless.', fact: 'Clear offer, acceptance and lawful consideration can form enforceable contracts under Pakistan’s Contract Act 1872, though written proof protects everyone.' },
  { myth: 'Clearing browser history erases server, router and ISP records.', fact: 'Browser clear removes only local cache on your phone; remote servers keep their own logs.' },
  { myth: 'Public student articles or photos lose copyright automatically.', fact: 'Original writing, code and photography hold automatic copyright unless shared under an explicit open licence.' },
];

export const X8_ETHIC_SCENARIOS: { sit: string; opts: [string, string, string]; best: number; why: string }[] = [
  { sit: 'Your group partner overwrites shared Python helper code hours before lab submission and wants to fake a PC crash excuse.', opts: ['Submit someone else’s repository silently', 'State facts honestly, rebuild core modules cleanly together, and own the true timeline', 'Fake terminal screenshots'], best: 1, why: 'Truthful recovery preserves academic integrity and genuine engineering ownership.' },
  { sit: 'A classmate asks for your physics practical readings purely to skip performing the apparatus setup.', opts: ['Hand it over blindly', 'Show them how to level the apparatus and record their own genuine trial readings', 'Mock them publicly'], best: 1, why: 'Coaching method empowers real learning without falsifying observation logs.' },
  { sit: 'You notice an extra 10 clerical marks mistakenly summed onto your exam paper.', opts: ['Stay quiet since it raised your grade', 'Point out the arithmetic slip courteously to your teacher right away', 'Alter one working line to match'], best: 1, why: 'Trustworthiness means upright integrity even when an error tilts temporarily in your favour.' },
  { sit: 'A class chat group starts circulating edited mocking photos of a new classmate.', opts: ['Stay silent to blend in', 'Refuse to engage, discourage the thread calmly, and include the classmate kindly in real life', 'Re-post anonymously'], best: 1, why: 'Quiet moral courage halts digital bullying cleanly without feeding theatre.' },
];

export const X8_UNIVERSITIES = [
  { name: 'PIEAS Islamabad', city: 'Islamabad', test: 'PIEAS Written Entry Test', fee: 'Low–Medium (public)', note: 'Flagship Electrical, Mechanical, CS & Nuclear Engineering programmes.' },
  { name: 'NED University (Karachi)', city: 'Karachi', test: 'NED Entry Test + HSSC Merit', fee: 'Low (public)', note: 'Historic premier Engineering, Computer Systems & Architecture university.' },
  { name: 'IIUI Islamabad', city: 'Islamabad', test: 'HSSC Merit & Screening', fee: 'Low (public)', note: 'Recognised CS, Software Engineering, Law & Islamic Studies programmes.' },
  { name: 'QAU Islamabad', city: 'Islamabad', test: 'HSSC Merit & Dept Eval', fee: 'Low (public)', note: 'Top-ranked natural sciences, Physics, Mathematics & CS departments.' },
];

export const X8_AID_CHECKLIST = [
  'Track HEC Need-Based, BISP, and provincial PEEF scholarship portals with verified income affidavits.',
  'Keep clean PDF scans of B-Form/CNIC, HSSC-I marks sheet & domicile backed up inside your NOVA Subject Vault or backup drive.',
  'Pin test-fee challan cutoffs in Reminders both 7 days and 48 hours ahead of bank close.',
  'Confirm PEC (Engineering) or NCEAC (Computing) degree accreditation prior to paying seat-reservation fees.',
];

// ── 10. Faith Hub (+5 Verses, +5 Hadith, +5 Duas, +4 Halal, +4 Topics) ───────
export const X8_VERSES = [
  { ref: 'Al-Mujadila 58:11 (excerpt)', ar: 'يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ', tr: 'Yarfa‘illahul-lazeena aamanoo minkum wallazeena ootul-ilma darajat', en: 'Allah elevates in rank those among you who believe and those granted sound knowledge.' },
  { ref: 'Al-Furqan 25:63', ar: 'وَعِبَادُ الرَّحْمَٰنِ الَّذِينَ يَمْشُونَ عَلَى الْأَرْضِ هَوْنًا وَإِذَا خَاطَبَهُمُ الْجَاهِلُونَ قَالُوا سَلَامًا', tr: 'Wa ibaadur-Rahmanillazeena yamshoona alal-ardi hawnan wa iza khatabahumul-jahiloona qaloo salama', en: 'The true servants walk upon the earth humbly, and when harsh ignorant speech meets them, they answer with peace.' },
  { ref: 'Ibrahim 14:7 (excerpt)', ar: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', tr: 'La-in shakartum la-azeedannakum', en: 'If you are genuinely grateful, I will surely increase favour upon you.' },
  { ref: 'Al-Mulk 67:2', ar: 'لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا', tr: 'Liyabluwakum ayyukum ahsanu amala', en: '…to test which of you is best in thoughtful, sincere conduct.' },
  { ref: 'Al-Mumtahanah 60:8', ar: 'إِنَّ اللَّهَ يُحِبُّ الْمُقْسِطِينَ', tr: 'Innallaha yuhibbul-muqsiteen', en: 'Truly Allah loves those who act with fairness and equity.' },
];

export const X8_HADITH = [
  { src: 'Tirmidhi (Shuba / Heart)', en: 'The finest treasure is a grateful tongue, a remembering heart, and good righteous friends supporting faith.' },
  { src: 'Muslim 2564', en: 'Allah looks not at outward stature or riches, rather He looks straight into hearts and real deeds.' },
  { src: 'Tirmidhi 2685', en: 'Wisdom is the seeker’s lost heirloom; wherever a believer encounters truth, he welcomes it gladly.' },
  { src: 'Muslim 2588', en: 'Giving charity never diminishes true wealth, and humility for Allah’s sake lifts dignity.' },
  { src: 'Bukhari 6446', en: 'True richness is never overflowing goods; lasting richness resides inside a contented heart.' },
];

export const X8_DUAS = [
  { name: 'Asking for beneficial knowledge & wholesome earnings', ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا', tr: 'Allahumma inni as-aluka ilman nafi‘an wa rizqan tayyiban wa amalan mutaqabbala', en: 'O Allah, grant me beneficial knowledge, pure wholesome sustenance, and accepted deeds. (Ibn Majah 925)' },
  { name: 'Before viva or practical exam demonstration', ar: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي', tr: 'Rabbish-rah li sadri wa yassir li amri', en: 'My Lord, expand my chest for me and ease my task for me. (Quran 20:25–26)' },
  { name: 'Setting right daily routines cleanly', ar: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ', tr: 'Ya Hayyu Ya Qayyumu birahmatika astagheethu aslih li sha’ni kullah', en: 'O Ever-Living Sustainer, mend all my affairs without leaving me to ego alone. (Hakim)' },
  { name: 'Supplication for mothers, fathers & teachers', ar: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا', tr: 'Rabbir-hamhuma kama rabbayani sagheera', en: 'My Lord, show mercy to them both as gently as they raised me in childhood. (Quran 17:24)' },
  { name: 'Stepping outside toward college morning classes', ar: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', tr: 'Bismillahi tawakkaltu alallahi la hawla wa la quwwata illa billah', en: 'In Allah’s name, relying on Allah; strength comes solely from Him. (Abu Dawud 5095)' },
];

export const X8_HALAL_GUIDE: HalalItem[] = [
  { t: 'Transparent client freelance terms', status: 'caution', note: 'Always check whether online contracts contain misleading claims, hidden interest penalties or pirated templates.' },
  { t: 'Honouring open-source & creator licences', status: 'halal', note: 'Crediting authors and buying honest licences honours both legal trust and clean earning.' },
  { t: 'Guaranteed-ROI multi-level schemes', status: 'haram', note: 'Recruiting peers into zero-value schemes paying effortless returns traps wealth in gharar & exploitation.' },
  { t: 'Balanced nutrition & water conservation', status: 'halal', note: 'Finishing meals gratefully without plate waste supports clear mind and ecological care.' },
];

export const X8_ISLAMIC_TOPICS = [
  { t: 'Adab of scholarly disagreement', points: ['Verify primary text carefully before repeating any claim.', 'Critique reasoning calmly while honouring personal dignity.', 'Never turn minor differences into bitter factions.'] },
  { t: 'Serving parents during busy exam months', points: ['Answer parents cheerfully on the first call even amid hard problem sets.', 'Small household kindnesses anchor lasting barakah across your study schedule.', 'Make sincere dua for them after every prayer.'] },
  { t: 'Digital hygiene & safeguarding eyes/tongue', points: ['Refuse to pass along unverified WhatsApp rumours.', 'Keep privacy curtains intact for classmates’ mistakes.', 'Park phones cleanly before sleep so Fajr stays bright.'] },
  { t: 'Purposeful student discipline', points: ['Renew niyyah before Physics, Calculus or Code: preparing skills to benefit family & society.', 'Treat punctual classes and zero-cheating exams as acts of character.', 'Leave wholesome breathing room for tea, sport and rest.'] },
];

// ── 11. World Map Places (+6), World Flags (+6 valid), World Nature (+6) ─────
export const X8_WORLD_PLACES: WorldPlace[] = [
  { id: 'chile', name: 'Chile', kind: 'country', region: 'americas', continent: 'South America', lat: -33.45, lon: -70.67, capital: 'Santiago', currency: 'CLP', tag: 'Andes · Atacama · Copper', summary: 'Long coastal ribbon squeezed between the high Andes and Pacific Ocean; hosts ALMA observatory in clear Atacama skies.', examRelevance: 'Capital Santiago; world’s leading copper producer stretching north-south past Tierra del Fuego.' },
  { id: 'tunisia', name: 'Tunisia', kind: 'country', region: 'middle-east', continent: 'Africa', lat: 36.81, lon: 10.18, capital: 'Tunis', currency: 'TND', tag: 'Al-Zaytuna · Carthage · Mediterranean', summary: 'Northernmost sovereign nation in Africa bridging western and eastern Mediterranean basins; Kairouan is a historic centre of Maghrebi learning.', examRelevance: 'Capital Tunis; closely opposite Sicily across the Sicilian Strait.' },
  { id: 'iceland', name: 'Iceland', kind: 'country', region: 'europe', continent: 'Europe', lat: 64.15, lon: -21.94, capital: 'Reykjavik', currency: 'ISK', tag: 'Mid-Atlantic Ridge · Geothermal', summary: 'Volcanic Nordic island nation sitting directly atop the diverging Eurasian and North American tectonic plates.', examRelevance: 'Reykjavik (~64°N) is the world’s northernmost capital of a sovereign nation.' },
  { id: 'senegal', name: 'Senegal', kind: 'country', region: 'africa-oceania', continent: 'Africa', lat: 14.72, lon: -17.47, capital: 'Dakar', currency: 'XOF', tag: 'Westernmost Mainland Africa', summary: 'Atlantic coastal West African republic wrapping around the Gambia River corridor; Dakar sits on the Cap-Vert peninsula.', examRelevance: 'Dakar forms Africa’s westernmost mainland city port along transatlantic shipping routes.' },
  { id: 'brunei', name: 'Brunei Darussalam', kind: 'country', region: 'east-asia', continent: 'Asia', lat: 4.90, lon: 114.94, capital: 'Bandar Seri Begawan', currency: 'BND', tag: 'Borneo ASEAN Maritime Hub', summary: 'Prosperous Islamic sultanate along the northern South China Sea coast of Borneo island.', examRelevance: 'Capital Bandar Seri Begawan; active OIC and ASEAN member.' },
  { id: 'denmark-strait', name: 'Denmark Strait', kind: 'strait', region: 'europe', continent: 'Ocean / Strait', lat: 67.50, lon: -27.00, tag: 'Greenland ↔ Iceland', summary: 'Cold sub-Arctic oceanic channel linking the Greenland Sea with the northern Atlantic between Greenland and Iceland.', examRelevance: 'Pairs cleanly with Davis & Bering Straits in polar maritime GK checks.' },
];

export const X8_WORLD_FLAGS: WorldFlagSpec[] = [
  { id: 'luxembourg', country: 'Luxembourg', region: 'Europe', capital: 'Luxembourg City', type: 'tri-h', colors: ['#ED2939', '#FFFFFF', '#00A1DE'], symbolism: 'Red, white and sky-blue horizontal triband distinguished by its light azure lower stripe.' },
  { id: 'bulgaria', country: 'Bulgaria', region: 'Europe', capital: 'Sofia', type: 'tri-h', colors: ['#FFFFFF', '#00966E', '#D62612'], symbolism: 'White peace, emerald Balkan mountains, and crimson valour across the Danube plain.' },
  { id: 'peru', country: 'Peru', region: 'Americas', capital: 'Lima', type: 'tri-v', colors: ['#D91023', '#FFFFFF', '#D91023'], symbolism: 'Crimson red and silver-white vertical pales inspired by Andean flamingos.' },
  { id: 'ivory-coast', country: 'Côte d’Ivoire', region: 'Africa', capital: 'Yamoussoukro', type: 'tri-v', colors: ['#F77F00', '#FFFFFF', '#009E60'], symbolism: 'Saffron savannah soil, peace white band, and tropical coastal green vertical pales.' },
  { id: 'senegal', country: 'Senegal', region: 'Africa', capital: 'Dakar', type: 'tri-v', colors: ['#00853F', '#FDEF42', '#E31B23'], symbolism: 'Pan-African green, gold yellow and crimson vertical triband facing the Atlantic coast.' },
  { id: 'yemen', country: 'Yemen', region: 'Middle East', capital: 'Sanaa', type: 'tri-h', colors: ['#CE1126', '#FFFFFF', '#000000'], symbolism: 'Red, white and black horizontal bands overlooking Bab-el-Mandeb & Arabian Sea.' },
];

export const X8_WORLD_NATURE: WorldNatureEntry[] = [
  { id: 'nat-chakor', name: 'Chakor Partridge (National Bird)', kind: 'animal', lat: 31.2, lon: 67.4, region: 'south-asia', biome: 'Rocky Semi-Arid Hillslopes', regionsSummary: 'Balochistan hills, Potohar ridges, Margalla & Hindu Kush foothills', note: 'Pakistan’s official national bird; agile runner dashing steeply uphill when startled.' },
  { id: 'nat-ibex-karakoram', name: 'Himalayan Ibex (Kel)', kind: 'animal', lat: 36.4, lon: 74.8, region: 'south-asia', biome: 'Alpine Cliffs (3,500–5,000 m)', regionsSummary: 'Khunjerab National Park, Hunza, Ghizer & Baltistan crags', note: 'Curved ridged horns grow past 1 metre; balanced hooves navigate vertical granite walls cleanly.' },
  { id: 'nat-condor', name: 'Andean Condor', kind: 'animal', lat: -33.0, lon: -70.0, region: 'americas', biome: 'High Mountain Thermals', regionsSummary: 'Andes Cordillera along Chile, Peru, Bolivia & Argentina', note: 'Among the world’s widest wingspans (>3 m), gliding effortlessly on rising canyon wind columns.' },
  { id: 'nat-walnut-swat', name: 'Swat & Dir Akhrot (Persian Walnut)', kind: 'fruit', lat: 35.1, lon: 72.3, region: 'south-asia', biome: 'Temperate Himalayan Foothill Valleys', regionsSummary: 'Swat, Upper Dir, Chitral, Kaghan & Neelum valleys', note: 'Cool mountain winters and deep loam soils produce thin-shelled nutrient-rich walnut kernels.' },
  { id: 'nat-lychee-hazara', name: 'Subtropical Lychee & Loquat', kind: 'fruit', lat: 33.8, lon: 72.9, region: 'south-asia', biome: 'Sub-Humid Valley Orchards', regionsSummary: 'Khanpur (Haripur), Taxila, Swat & subtropical East Asia', note: 'Fragrant juicy spring-summer fruits reliant on clean snowmelt & winter chill hours.' },
  { id: 'nat-kikar', name: 'Kikar / Babul (Acacia nilotica)', kind: 'tree', lat: 28.0, lon: 69.5, region: 'south-asia', biome: 'Indus Semi-Arid Plains', regionsSummary: 'Sindh, southern Punjab & Balochistan riverine belts', note: 'Deep nitrogen-fixing roots stabilise canal banks while tough timber resists rot & drought.' },
];

// ── 12. Formula Hooks (+8), Techniques (+4), Writing (+4 valid kind), Vocab (+10), Urdu (+10)
export const X8_FORMULA_HOOKS: Record<string, string> = {
  'magnetic flux through coil': 'θ is always angle between B field and the surface NORMAL line, never the coil plane itself!',
  'motional emf across moving rod': 'Sweep rod length L across B field at speed v: ε = vBL sinθ.',
  'photoelectric kinetic energy maximum': 'Incoming photon energy hf pays metal work-function φ toll first; surplus exits as kinetic energy!',
  'half-life and decay constant relation': '0.693 is ln(2): larger decay constant λ means much shorter half-life!',
  'scalar dot product angle': 'Divide dot product sum by both lengths cleanly to extract cos θ.',
  'point-to-line perpendicular distance': 'Substitute (x₀, y₀) straight into the line and divide by normal length √(a² + b²).',
  'integration by parts rule': 'Remember UV minus integral of V dU; pick U via LIATE priority!',
  'shannon noisy channel capacity': 'Doubling channel bandwidth B scales bit rate linearly; power ratio boosts logarithmically.',
};

export const X8_FORMULA_TECHNIQUES: FormulaTechnique[] = [
  { id: 'tech-phy-lens-sign', subject: 'Physics', title: 'Optics New-Cartesian Sign Convention', pattern: 'Converging lens +f, diverging −f; real inverted m is negative!', howItWorks: 'Measure every distance from pole/optical centre: light travels left → right, real object u is +, real converging focus +f, diverging −f, real image v is +.', formulas: ['1/f = 1/p + 1/q', 'P (dioptres) = 1 / f(m)'], watchOut: 'Convert focal length cleanly into metres before computing lens power in dioptres!' },
  { id: 'tech-math-conic-quick', subject: 'Math', title: 'Conic Identification in Two Seconds', pattern: 'Read ONLY signs & ratio of Ax² + By² first!', howItWorks: 'Same coeff A=B (same sign) → Circle. Unequal same-sign A≠B → Ellipse. Opposite signs → Hyperbola. One squared term missing → Parabola.', formulas: ['e=0 Circle, 0<e<1 Ellipse, e=1 Parabola, e>1 Hyperbola'], watchOut: 'Verify right-hand constant isn’t forcing a zero/empty radius circle!' },
  { id: 'tech-cs-recursion-base', subject: 'CS', title: 'Two-Check Recursion Safety Pattern', pattern: 'Base case stops infinite stack explosion; step shrinks toward base!', howItWorks: 'Always write IF base_condition RETURN first, then inspect one tiny argument (n=0, n=1, empty array) and make sure every recursive branch strictly reduces problem size.', formulas: ['Base case: O(1) stop', 'Progress step: strictly smaller sub-input'], watchOut: 'Missing a base check crashes the call stack with RecursionError / StackOverflow!' },
  { id: 'tech-phy-dim-sanity', subject: 'Physics', title: 'Dimensional Sanity Eliminator for MCQs', pattern: 'Substitute [M], [L], [T] powers into options to eliminate typos instantly!', howItWorks: 'Check units on both sides before grinding algebra: period [T] of pendulum √(L/g) = √(L / LT⁻²) = T immediately confirms structure.', formulas: ['[KE] = [W] = M L² T⁻²', '[ε] = V = J/C'], watchOut: 'Constants like 2π or ½ carry zero units, so verify proportionality carefully.' },
];

export const X8_WRITING_TEMPLATES: WTemplate[] = [
  { id: 'scholar-sop', name: 'Merit Scholarship Statement of Purpose', kind: 'Letter', purpose: 'Articulate focus, self-study discipline and community contribution honestly.', steps: ['Open with a specific problem that sparked curiosity.', 'Cite real coursework or code projects concisely.', 'Connect the degree track directly to practical impact.'], phrases: ['My sustained curiosity in computing deepened while building…', 'Disciplined self-study sharpened my habit of diagnosing…'], checklist: ['Concrete example named', 'Clear degree fit', 'No generic exaggeration'], mistakes: ['Stacking empty adjectives without factual evidence'] },
  { id: 'practical-journal', name: 'Board Practical Journal Format', kind: 'Report', purpose: 'Structured HSSC Physics / CS lab write-up format ready for external examiners.', steps: ['Aim, Apparatus & core Equation.', 'Past passive Method without personal pronouns.', 'Tabular Observation Table with explicit SI units & zero error.', 'Calculation, % Error & 2 genuine Precautions.'], phrases: ['Vernier zero error was checked and applied algebraically.', 'Mean value across three independent sets equalled…'], checklist: ['SI units in headers', 'Scale precision preserved', 'Realistic precautions'], mistakes: ['Copying fabricated smooth curves rather than measured values'] },
  { id: 'civic-petition', name: 'Civic Utility & Library Petition', kind: 'Other', purpose: 'Clear polite request to municipal council or college administration.', steps: ['Formal addressee & clear Subject line.', 'Exact sector/building location, timeline and objective impact.', 'Concrete actionable solution proposed.', 'Polite signed Sign-off.'], phrases: ['Respectfully submitted on behalf of local residents…', 'Installing adequate lighting before winter shortens evening risk…'], checklist: ['Location & dates crystal clear', 'Courteous factual register'], mistakes: ['Angry insults replacing concrete facts'] },
  { id: 'contrast-paragraph', name: 'Analytical Contrast Paragraph Frame', kind: 'Essay', purpose: 'Clean point-by-point comparison for English & Pakistan Studies.', steps: ['Topic sentence framing criterion of comparison.', 'Alternate point-by-point with whereas / conversely.', 'Ground each side in verified data or dates.'], phrases: ['While both models pursue…, they diverge sharply on…', 'Conversely, federal parity preserves…'], checklist: ['Symmetrical evidence', 'Clear contrast signals'], mistakes: ['Splitting two disconnected essays glued with "on the other hand"'] },
];

export const X8_VOCAB: { w: string; m: string; ex: string }[] = [
  { w: 'articulate', m: 'expressing ideas clearly, fluently and persuasively', ex: 'Practice helps quiet students articulate technical designs calmly.' },
  { w: 'scrupulous', m: 'extremely careful about accuracy, honesty and detail', ex: 'Keep scrupulous track of negative signs during integration.' },
  { w: 'tenacious', m: 'holding persistently without quitting under setbacks', ex: 'Tenacious daily practice turned weak calculus scores into strengths.' },
  { w: 'discreet', m: 'careful and respectful in guarding confidential words or privacy', ex: 'A discreet classmate never screenshots private group errors.' },
  { w: 'astute', m: 'quick to notice hidden structure and sharp opportunities', ex: 'Astute test-takers check dimensional units before full arithmetic.' },
  { w: 'ephemeral', m: 'short-lived, passing quickly like morning mist', ex: 'Trade ephemeral social chatter for permanent conceptual notes.' },
  { w: 'alacrity', m: 'brisk cheerful readiness to start useful work', ex: 'He tackled morning SRS cards with quiet alacrity.' },
  { w: 'ubiquitous', m: 'found seeming everywhere across daily life', ex: 'ARM processors have become ubiquitous inside watches, routers and phones.' },
  { w: 'exemplify', m: 'serve as a clear vivid model of a principle', ex: 'Clean readable functions exemplify thoughtful software engineering.' },
  { w: 'methodical', m: 'done systematically in calm orderly steps', ex: 'Methodical debugging beats randomly changing lines until luck hits.' },
];

export const X8_URDU_DICT: UrduWord[] = [
  { u: 'فراست', r: 'firasat', e: 'acumen / keen intuitive insight' },
  { u: 'حِلم', r: 'hilm', e: 'forbearance / calm self-control' },
  { u: 'شُکر', r: 'shukr', e: 'gratitude / thankfulness' },
  { u: 'ایثار', r: 'eesar', e: 'selfless sacrifice for others' },
  { u: 'تدبّر', r: 'tadabbur', e: 'thoughtful reflection & foresight' },
  { u: 'دیانت', r: 'diyanat', e: 'honesty / scrupulous integrity' },
  { u: 'قناعت', r: 'qana’at', e: 'contentment / freedom from greed' },
  { u: 'صداقت', r: 'sadaqat', e: 'truthfulness / sincerity' },
  { u: 'تواضع', r: 'tawadu', e: 'humility / courtesy' },
  { u: 'وقار', r: 'waqar', e: 'dignity / calm self-respect' },
];
