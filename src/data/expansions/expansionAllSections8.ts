// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXPANSION WAVE 8 — Cross-Section Academic & General Knowledge Pack
// Zero-duplicate additions across all 7 ICS subjects, Solved Answers, Glossary,
// Formulas/Tricks, Books, Careers, Timelines, Facts, Quotes, Riddles, GK &
// Atlas, Cyber, Psychology, Ethics, Faith, Writing Templates, Vocab & Urdu.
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

export const X13_SUBJECTS: Record<string, { mcqs: Mcq[]; shortQ: string[]; longQ: string[]; extraPoints?: Record<number, string[]> }> = {
  cs: {
    mcqs: [
      { q: 'Which relational normal form eliminates transitive non-key dependencies strictly (A → B → C)?', o: ['1NF', '2NF', '3NF', 'Unnormalised table'], a: 2, why: 'Third Normal Form (3NF) removes transitive functional dependencies between non-prime attributes cleanly.' },
      { q: 'Which linear data structure follows Last-In, First-Out (LIFO) discipline for function call return frames?', o: ['Queue', 'Stack', 'Hash table', 'Binary heap'], a: 1, why: 'The runtime call stack pushes each active frame on entry and pops the most recent frame on return.' },
      { q: 'In database ER design, a foreign key referencing a non-existent parent row violates:', o: ['Referential integrity', 'Lexical scoping', 'Polynomial hashing', 'Domain aliasing'], a: 0, why: 'Referential integrity guarantees every foreign key points to a valid primary key row (or NULL where permitted).' },
    ],
    shortQ: [
      'Explain why recursion always consumes O(depth) stack memory unlike an iterative O(1)-space loop.',
      'Differentiate Second Normal Form (2NF) from Third Normal Form (3NF) with one brief dependency example.',
    ],
    longQ: [
      'Design a 3NF Student–Course–Enrolment relational schema showing primary keys, foreign keys, and sample SQL JOIN query.',
    ],
  },
  physics: {
    mcqs: [
      { q: 'In a full-wave bridge rectifier using four silicon diodes, how many diodes conduct during each half-cycle?', o: ['One diode', 'Two diodes in series', 'Four diodes together', 'Zero diodes'], a: 1, why: 'Opposite diagonal diode pairs take turns conducting two-by-two on positive and negative AC half-cycles.' },
      { q: 'Which null-deflection DC instrument measures internal cell EMF accurately WITHOUT drawing current at balance?', o: ['Ammeter', 'Potentiometer', 'Step-up transformer', 'Thermistor'], a: 1, why: 'At potentiometer balance point galvanometer current is zero, eliminating internal-resistance Ir voltage drop.' },
      { q: 'What threshold photon energy creates an electron–positron pair via pair production inside a heavy nucleus field?', o: ['0.511 MeV', '1.022 MeV', '2.044 MeV', '13.6 eV'], a: 1, why: 'Combined rest-mass energy of one electron plus one positron equals 2m_e c² ≈ 1.022 MeV.' },
    ],
    shortQ: [
      'Why does a potentiometer measure true cell EMF more accurately than an ordinary digital voltmeter?',
      'Contrast half-wave and full-wave bridge rectification cleanly using ripple frequency.',
    ],
    longQ: [
      'Derive the balanced Wheatstone Bridge condition R₁/R₂ = R₃/R₄ using Kirchhoff’s laws and state one sensor use.',
    ],
  },
  math: {
    mcqs: [
      { q: 'For a non-degenerate conic with focus–directrix ratio (eccentricity) e > 1, which curve is traced?', o: ['Circle', 'Ellipse', 'Parabola', 'Hyperbola'], a: 3, why: 'Conic eccentricity satisfies e = 1 (parabola), 0 < e < 1 (ellipse), and e > 1 (hyperbola).' },
      { q: 'Evaluate the derivative d/dx [ln(sec x + tan x)]:', o: ['cos x', 'sec x', 'cot x', 'cosec x'], a: 1, why: 'Derivative of (sec x + tan x) is sec x(tan x + sec x); dividing by (sec x + tan x) leaves sec x cleanly.' },
      { q: 'If two straight lines y = m₁x + c₁ and y = m₂x + c₂ are mutually perpendicular (non-vertical), then:', o: ['m₁ = m₂', 'm₁m₂ = −1', 'm₁ + m₂ = 0', 'm₁m₂ = 1'], a: 1, why: 'Orthogonal slopes in the Cartesian plane satisfy negative reciprocal product m₁ · m₂ = −1.' },
    ],
    shortQ: [
      'Find the equation of line passing through (2, −5) perpendicular to 3x + 4y = 7.',
      'Explain geometrically why the cross product |a × b| represents parallelogram area while |a · (b × c)| gives parallelepiped volume.',
    ],
    longQ: [
      'Maximise Z = 5x + 3y subject to x + y ≤ 6, 2x + y ≤ 8, x ≥ 0, y ≥ 0 cleanly via corner-point Linear Programming.',
    ],
  },
  english: {
    mcqs: [
      { q: 'Choose the sentence displaying faultless parallel structure:', o: ['She likes reading novels, cycling hills, and to paint watercolours.', 'She likes reading novels, cycling hills, and painting watercolours.', 'She likes to read novels, cycling hills, and paint watercolours.', 'She likes novel reading, to cycle, and watercolours painting.'], a: 1, why: 'Parallelism aligns all three coordinated items cleanly as matching gerund phrases.' },
      { q: 'In Type-3 unreal past conditional sentences ("If he had revised earlier, he ___ cleared the paper"), choose the valid completion:', o: ['will have', 'would have', 'had been', 'will be'], a: 1, why: 'Third conditional pairs past perfect in the if-clause with modal would + have + past participle.' },
    ],
    shortQ: [
      'Convert into passive voice cleanly: "The committee will announce the scholarship merit list tomorrow morning."',
      'Rewrite avoiding repetition using a cohesive gerund subject: "When students revise notes daily, it sharpens long-term recall."',
    ],
    longQ: [
      'Draft a formal Report to the Head of Department surveying science lab equipment readiness and practical safety upgrades.',
    ],
  },
  pakstudies: {
    mcqs: [
      { q: 'Under the 18th Constitutional Amendment (2010), which article guarantees free compulsory education for ages 5–16 in Pakistan?', o: ['Article 14', 'Article 25-A', 'Article 58', 'Article 184'], a: 1, why: 'Article 25-A added in 2010 makes free and compulsory education for children aged 5–16 a fundamental right.' },
      { q: 'Which historical declaration (23 March 1940) demanded independent sovereign Muslim-majority zones in northwestern & eastern India?', o: ['Lucknow Pact', 'Lahore Resolution', 'Simla Conference', 'Nehru Report'], a: 1, why: 'Moved at Minto Park Lahore on 23 March 1940, the Lahore Resolution chart-mapped Pakistan’s creation.' },
    ],
    shortQ: [
      'State two major constitutional impacts of the 18th Amendment (2010) on provincial autonomy and education.',
      'Briefly distinguish physical climate hazards of Pakistan’s Indus Plains vs mountainous North.',
    ],
    longQ: [
      'Evaluate how technical literacy, renewable power, and water-storage efficiency together drive Pakistan’s sustainable economic growth.',
    ],
  },
  urdu: {
    mcqs: [
      { q: 'غزل کے آخری شعر کو جس میں شاعر اپنا تخلص استعمال کرتا ہے، اصطلاح میں کیا کہتے ہیں؟', o: ['مطلع', 'مقطع', 'ردیف', 'بحر'], a: 1, why: 'غزل یا قصیدے کا آخری شعر جس میں شاعر کا تخلص آئے، مقطع کہلاتا ہے۔' },
      { q: 'وہ علم جس میں کسی لفظ یا شعر کے تاریخی، مذہبی یا مشہور واقعے کی طرف لطیف اشارہ ہو، کیا کہلاتا ہے؟', o: ['تلمیح', 'مبالغہ', 'تجنیس', 'صنعتِ تضاد'], a: 0, why: 'کلام میں کسی مشہور قصے، آیت یا تاریخی واقعے کی طرف مختصر اشارے کو تلمیح کہتے ہیں (جیسے آتشِ نمرود، چرخِ سلیماں)۔' },
    ],
    shortQ: [
      'صنعتِ تلمیح کی تعریف کریں اور اردو شاعری سے دو مختصر مثالیں تحریر کریں۔',
      'خطوط نویسی میں القاب و آداب کی اہمیت عمر اور مرتبے کے لحاظ سے واضح کریں۔',
    ],
    longQ: [
      'اپنے دوست کے نام امتحانی تیاری، وقت کی تنظیم اور ڈیجیٹل توجہ بٹنے سے بچاؤ کے مشوروں پر مشتمل ایک جامع خط تحریر کریں۔',
    ],
  },
  tarjuma: {
    mcqs: [
      { q: 'قرآن مجید کی سورۃ المائدہ میں عقود و معاہدات کی پابندی کے لیے کون سا جامع حکم نازل ہوا ہے؟', o: ['اَوْفُوا بِالْعُقُودِ (عہد پورے کرو)', 'سیروا فی الارض', 'فانفروا خفافاً', 'ولایحزنک قولہم'], a: 0, why: 'سورۃ المائدہ کی پہلی ہی آیت "يَا أَيُّهَا الَّذِينَ آمَنُوا أَوْفُوا بِالْعُقُودِ" مسلمانوں کو ہر جائز معاہدہ اور ذمہ داری پورا کرنے کا حکم دیتی ہے۔' },
      { q: 'قرآنِ پاک میں "کَتْمِ شَہَادَت" (سچی گواہی چھپانے) کے بارے میں کیا وعید بیان ہوئی ہے؟', o: ['یہ مستحب عمل ہے', 'گواہی چھپانے والے کا دل گناہ گار قرار دیا گیا ہے', 'یہ صرف تجارت سے متعلق ہے', 'اس پر کوئی ذمہ داری نہیں'], a: 1, why: 'سورۃ البقرہ میں واضح فرمایا گیا کہ "وَمَن يَكْتُمْهَا فَإِنَّهُ آثِمٌ قَلْبُهُ" یعنی سچی گواہی چھپانے والے کا دل گناہ گار ہے۔' },
    ],
    shortQ: [
      'سورۃ المائدہ کی ابتدا میں بیان کردہ "ایفائے عہد" کے اصول کے تین عملی فوائد تحریر کریں۔',
      'قرآن کی روشنی میں عدل کے ساتھ گواہی دینے اور گواہی نہ چھپانے کی معاشرتی اہمیت بیان کریں۔',
    ],
    longQ: [
      'اسلامی معاشرے میں امانت، ایفائے عہد، اور سچی شہادت کے کردار پر قرآنی آیات کی روشنی میں جامع مضمون لکھیں۔',
    ],
  },
};

export const X13_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  cs: [{
    id: 'cs-3nf-v8', title: 'Resolving 2NF vs 3NF Transitive Dependencies', kind: 'Short answer',
    question: 'Explain why a table in 2NF can still fail 3NF and how decomposing it prevents update anomalies.',
    answer: [
      'Suppose Student(RollNo, Name, DeptCode, DeptHead) has single-column primary key RollNo.',
      'Since there is no composite key, partial dependencies cannot exist — so the relation is already in 2NF.',
      'However, RollNo → DeptCode and DeptCode → DeptHead creates a transitive dependency on a non-key column.',
      'Split cleanly into Student(RollNo, Name, DeptCode) and Department(DeptCode, DeptHead) so DeptHead updates occur in one place without anomalies.',
    ],
    selfCheck: ['Distinguishes partial vs transitive dependency.', 'Shows concrete table split eliminating redundancy.'],
  }],
  physics: [{
    id: 'phy-potentiometer-v8', title: 'Why Potentiometer Beats Voltmeter for Cell EMF', kind: 'Short answer',
    question: 'Explain why a potentiometer measures true cell EMF accurately compared to a standard voltmeter.',
    answer: [
      'An ordinary voltmeter draws small current I through the cell’s internal resistance r, reading terminal voltage V = E − Ir < E.',
      'At a potentiometer’s balance point, the galvanometer shows zero deflection (I = 0) through the test cell.',
      'Since Ir = 0 at null deflection, balance length L₀ measures exact open-circuit EMF E regardless of internal resistance r.',
    ],
    selfCheck: ['Cites terminal equation V = E − Ir.', 'Explains null-deflection zero-current condition clearly.'],
  }],
  math: [{
    id: 'math-perp-line-v8', title: 'Line Perpendicular to 3x + 4y = 7 Through Point (2, −5)', kind: 'Worked solution',
    question: 'Find the equation of a straight line passing through (2, −5) perpendicular to 3x + 4y = 7.',
    answer: [
      'Rewrite 3x + 4y = 7 as y = (−3/4)x + 7/4, giving slope m₁ = −3/4.',
      'Perpendicular slope satisfies m₁m₂ = −1, so m₂ = +4/3.',
      'Point-slope form through (2, −5): y − (−5) = (4/3)(x − 2) → 3y + 15 = 4x − 8.',
      'Standard form: 4x − 3y − 23 = 0.',
    ],
    selfCheck: ['Correct negative reciprocal slope 4/3.', 'Arithmetic verified: 4(2) − 3(−5) − 23 = 8 + 15 − 23 = 0.'],
  }],
  english: [{
    id: 'eng-parallel-v8', title: 'Fixing Faulty Parallelism in Formal Essays', kind: 'Short answer',
    question: 'Identify and correct faulty parallelism in: "Revision plans work best when you map syllabi, solving timed past papers, and to review mistakes."',
    answer: [
      'Issue: Mixes finite clause ("you map"), participle ("solving"), and infinitive ("to review") inside one list.',
      'Fix A (Base verb series): "…when you map syllabi, solve timed past papers, and review mistakes."',
      'Fix B (Gerund series): "Best results come from mapping syllabi, solving timed past papers, and reviewing mistakes."',
    ],
    selfCheck: ['Detects mixed verb grammatical forms.', 'Provides clean consistent parallel revision.'],
  }],
  pakstudies: [{
    id: 'pak-article25a-v8', title: '18th Amendment (2010) & Article 25-A Safeguards', kind: 'Short answer',
    question: 'State the significance of Article 25-A introduced under Pakistan’s 18th Constitutional Amendment (2010).',
    answer: [
      'Passed unanimously in April 2010, the 18th Amendment transferred major social-sector legislative powers (education, health, curriculum) to the provinces.',
      'Article 25-A elevated the Right to Education into an enforceable Fundamental Right: the State shall provide free and compulsory education to all children aged 5 to 16 years.',
      'It reinforced provincial accountability alongside federal Higher Education and inter-provincial coordination via the Council of Common Interests (CCI).',
    ],
    selfCheck: ['Correct age bracket 5–16 under Article 25-A.', 'Mentions provincial devolution & CCI cleanly.'],
  }],
  urdu: [{
    id: 'urdu-talmih-v8', title: 'صنعتِ تلمیح اور اس کا شاعرانہ استعمال', kind: 'Short answer',
    question: 'صنعتِ تلمیح کسے کہتے ہیں؟ مثال کے ساتھ مختصر وضاحت کریں۔',
    answer: [
      'جب شاعر یا نثر نگار اپنے کلام میں صرف ایک یا دو الفاظ کے ذریعے کسی مشہور قرآنی، تاریخی یا ادبی واقعے کی طرف اشارہ کرے تو اسے تلمیح کہتے ہیں۔',
      'مثال (علامہ اقبال): "بے خطر کود پڑا آتشِ نمرود میں عشق" — یہاں حضرت ابراہیمؑ اور نمرود کی آگ کے معروف واقعے کا حوالہ ہے۔',
      'تلمیح مختصر لفظوں میں پوری تاریخی داستان کی معنوی وسعت سمو دیتی ہے۔',
    ],
    selfCheck: ['تاریخی/مذہبی حوالے کی درست تعریف شامل ہے', 'مستند شعری مثال درج ہے'],
  }],
  tarjuma: [{
    id: 'quran-uqud-v8', title: 'سورۃ المائدہ: اَوْفُوا بِالْعُقُودِ اور عہد کی پاسداری', kind: 'Short answer',
    question: 'سورۃ المائدہ کی آیتِ اول "أَوْفُوا بِالْعُقُودِ" میں عہد پورا کرنے کی کیا اہمیت بیان کی گئی ہے؟',
    answer: [
      'اس آیت میں اہلِ ایمان کو تمام دینی، معاشرتی، تجارتی اور باہمی معاہدات (عقود) پوری دیانت داری سے نبھانے کا حکم دیا گیا ہے۔',
      'طلبہ اور شہریوں کے لیے اس کا عملی تقاضا امتحان، قرض، وقت کی پابندی اور عوامی ذمہ داریوں میں وعدہ خلافی سے بچنا ہے۔',
      'وعدوں کا احترام معاشرے میں اعتماد، استحکام اور باہمی تحفظ پیدا کرتا ہے۔',
    ],
    selfCheck: ['سورۃ المائدہ کا بنیادی مضمون واضح ہے', 'عملی معاشرتی اطلاق بیان کیا گیا ہے'],
  }],
};

export const X13_GLOSSARY: Term[] = [
  { s: 'CS', t: 'Referential Integrity', d: 'Relational rule ensuring every non-null foreign key matches an existing parent primary key.' },
  { s: 'PHY', t: 'Bridge Rectifier', d: 'Four-diode Diamond arrangement converting both halves of an AC cycle into pulsating unidirectional DC.' },
  { s: 'MATH', t: 'Eccentricity (e)', d: 'Non-negative ratio SP/PM defining conic curves: circle (0), ellipse (<1), parabola (1), hyperbola (>1).' },
  { s: 'ENG', t: 'Parallelism', d: 'Matching grammatical forms across coordinated words, phrases, or clauses for rhythm and clarity.' },
  { s: 'PAK', t: 'Article 25-A', d: '18th Amendment Constitutional guarantee of free compulsory schooling for children aged 5–16.' },
  { s: 'CS', t: 'Transitive Dependency', d: 'Functional chain Key → X → Y inside a table causing redundancy removed cleanly in 3NF.' },
  { s: 'PHY', t: 'Null Deflection', d: 'Bridge/potentiometer measurement state with zero galvanometer current so internal resistance causes zero error.' },
];

export const X13_FORMULAS: Formula[] = [
  { s: 'Physics', t: 'Electronics', n: 'BJT Current Gain Relation', e: 'β = I_C / I_B = α / (1 − α)' },
  { s: 'Physics', t: 'DC Circuits', n: 'Wheatstone Balanced Ratio', e: 'R₁ / R₂ = R₃ / R₄' },
  { s: 'Physics', t: 'Modern Physics', n: 'Pair Production Threshold Energy', e: 'E_min = 2 m_e c² = 1.022 MeV' },
  { s: 'Math', t: 'Conics', n: 'Ellipse Eccentricity Definition', e: 'e = c / a = √(1 − b²/a²)' },
  { s: 'Math', t: 'Vectors', n: 'Parallelepiped Scalar Triple Volume', e: 'V = |a · (b × c)|' },
  { s: 'CS', t: 'Memory', n: 'Unsigned Binary Integer Max Value', e: 'Max_n = 2ⁿ − 1' },
];

export const X13_FORMULA_HOOKS: Record<string, string> = {
  'bjt current gain relation': 'Emitter current splits tiny base I_B + big collector I_C; gain β is collector-over-base ratio!',
  'wheatstone balanced ratio': 'Multiply opposite bridge arms OR keep top-to-bottom left ratio R₁/R₂ equal to right ratio R₃/R₄ for zero meter swing!',
  'ellipse eccentricity definition': 'Remember c < a inside any ellipse, so e = c/a stays strictly between 0 and 1!',
};

export const X13_FORMULA_TECHNIQUES: FormulaTechnique[] = [
  {
    id: 'tech-conic-e-v8', subject: 'Math', title: 'Eccentricity Spectrum Instant Sorting Rule',
    pattern: 'Circle: e = 0 · Ellipse: 0 < e < 1 · Parabola: e = 1 · Hyperbola: e > 1',
    howItWorks: 'Measure eccentricity as focus-to-vertex squeeze: zero squeeze gives a round circle, stretched <1 gives closed ellipse, exactly 1 opens indefinitely into a parabola, and >1 splits into twin hyperbola branches!',
    formulas: ['SP = e · PM', 'Ellipse: c² = a² − b²', 'Hyperbola: c² = a² + b²'],
    watchOut: 'In ellipse c² = a² MINUS b² (c < a); in hyperbola c² = a² PLUS b² (c > a) — never swap the ± sign!',
  },
  {
    id: 'tech-bridge-null-v8', subject: 'Physics', title: 'Wheatstone vs Potentiometer Null Principle',
    pattern: 'Zero current across detector branch ⇒ Equal potentials at opposite bridge nodes (I_g = 0)',
    howItWorks: 'Both precision lab instruments avoid voltmeter loading errors by tuning resistances or sliding jockey wire until I_g = 0 completely.',
    formulas: ['R₁/R₂ = R₃/R₄', 'E₁ / E₂ = L₁ / L₂'],
    watchOut: 'Never swap R₁/R₂ = R₄/R₃ order — check which resistor faces the battery vs detector node!',
  },
];

export const X13_BOOKS: Book[] = [
  {
    id: 'book-peak-v8', title: 'Peak: Secrets from the New Science of Expertise', author: 'Anders Ericsson & Robert Pool', year: 2016,
    cat: 'Learning & Study', level: 'Easy',
    blurb: 'Research behind deliberate practice, mental representations, and breaking plateaus in math, chess & coding.',
    summary: 'Mere mindless repetition plateaus quickly; deliberate practice targets weak sub-skills with immediate feedback loops.',
    ideas: ['Targeted drills on missed concepts beat rereading already mastered pages.', 'Clear mental representations let chess/math learners spot patterns effortlessly.'],
    takeaway: 'Use spaced repetition + recurring-gap drills specifically on topics where your mock accuracy drops below 70%.', fit: 'Matches NOVA Review SRS & Weak-Topic Smart Radar.',
  },
  {
    id: 'book-signal-noise-v8', title: 'The Signal and the Noise', author: 'Nate Silver', year: 2012,
    cat: 'Science & Math', level: 'Medium',
    blurb: 'Separating genuine statistical signal from overfitting and noisy hype in weather, earthquakes & forecasts.',
    summary: 'Good probabilistic models update honestly as new evidence arrives instead of overfitting past trivia.',
    ideas: ['Simple parsimonious models often generalize better out-of-sample than overfit curves.', 'Respect uncertainty intervals rather than mistaking noisy fluctuations for trends.'],
    takeaway: 'Distinguish verified textbook rules from heuristic guesses cleanly in study & data work.', fit: 'Pairs naturally with Statistics & Live Earth.',
  },
];

export const X13_CAREERS: Career[] = [
  {
    id: 'biomedical-eng-v8', title: 'Biomedical Instrumentation & AI Engineer', tags: ['build', 'hardware'],
    what: 'Develop ECG/EEG patient monitors, ultrasound imaging electronics, and privacy-preserving hospital diagnostics.',
    skills: ['Electronics & sensor conditioning', 'Digital signal filtering', 'Embedded C / Python analysis'],
    path: ['ICS / Pre-Engg → BE Biomedical / Electrical Engg', 'Clinical device instrumentation internships', 'Medical Device R&D'],
    prepNow: ['Master op-amps, bridge sensors, and signal frequency concepts in Physics Lab'], tests: ['ECAT', 'NET', 'NED Test'],
  },
  {
    id: 'db-cloud-admin-v8', title: 'Database Reliability & Cloud Systems Engineer', tags: ['data', 'secure'],
    what: 'Architect zero-downtime relational databases, crash-safe IndexedDB/WAL backups, and ACID transaction replication.',
    skills: ['3NF schema design & indexing', 'Backup/rollback verification', 'Concurrency & isolation tuning'],
    path: ['ICS → BS CS / Software Engineering', 'PostgreSQL & backup DR drills', 'Staff Database Reliability Engineer'],
    prepNow: ['Practise 3NF normalisation, SQL JOINs & backup verification in NOVA'], tests: ['NET', 'FAST NU', 'COMSATS Test'],
  },
];

export const X13_EVENTS: Ev[] = [
  { y: 1940, when: '23 Mar 1940', t: 'Lahore Resolution Passed at Minto Park', d: 'Historic All-India Muslim League session articulating sovereign constitutional homelands across South Asia.', track: 'State & Constitution' },
  { y: 1956, when: '23 Mar 1956', t: 'Pakistan’s First Constitution Adopted (Islamic Republic)', d: 'Replaced the Government of India Act 1935 framework and proclaimed Pakistan an Islamic Republic.', track: 'State & Constitution' },
  { y: 2010, when: '19 Apr 2010', t: '18th Constitutional Amendment & Article 25-A Enacted', d: 'Devolution strengthening parliamentary federalism and guaranteeing free education for ages 5–16.', track: 'State & Constitution' },
  { y: 1995, when: '1995 CE', t: 'First Exoplanet Orbiting a Sun-Like Star (51 Pegasi b)', d: 'Radial-velocity wobble confirmed planetary systems around main-sequence stars beyond our Sun.', track: 'Science & Computing' },
];

export const X13_FACTS: Fact[] = [
  { id: 'xf13-1', topic: 'Computing', text: 'Horizontal swipe gestures in mobile UIs inspect element scrollWidth vs clientWidth first so carousels and tables still scroll without hijacking tab switches.' },
  { id: 'xf13-2', topic: 'Science', text: 'A Wheatstone bridge reaches zero galvanometer deflection precisely when opposite-arm resistance products balance: R₁·R₄ = R₂·R₃.' },
  { id: 'xf13-3', topic: 'Math', text: 'Every conic section shares one unified ratio formula SP = e · PM; sliding eccentricity e smoothly morphs a circle into a hyperbola.' },
  { id: 'xf13-4', topic: 'Body & Mind', text: 'Interleaving mixed problem subjects in one study block strengthens long-term exam transfer compared to blocking a single problem type blindly.' },
  { id: 'xf13-5', topic: 'History', text: 'RFC 5545 iCalendar VALARM events remain one of the oldest cross-platform alarm standards readable by Android, iOS, and desktop calendars offline.' },
  { id: 'xf13-6', topic: 'Space', text: 'A pair-production photon needs at least 1.022 MeV—just twice an electron’s 0.511 MeV rest mass—near an atomic nucleus to conserve momentum.' },
];

export const X13_QUOTES: Quote[] = [
  { id: 'xq13-1', theme: 'Learning', text: 'Mistakes logged honestly and fed back into spaced repetition turn exam blind spots into guaranteed marks.', by: 'Deliberate Practice Principle' },
  { id: 'xq13-2', theme: 'Effort', text: 'Test your backup restore before trusting it—unverified storage is just wishful thinking.', by: 'Data Safety Rule' },
  { id: 'xq13-3', theme: 'Focus', text: 'Keep your screen awake and notifications quiet so one problem gets all of your working memory.', by: 'Deep Revision Note' },
  { id: 'xq13-4', theme: 'Wisdom', text: 'Interleave Physics, Math, and CS revision questions so your brain learns WHICH tool fits first.', by: 'Cognitive Science Note' },
];

export const X13_RIDDLES: Riddle[] = [
  { id: 'r-x13-cs1', kind: 'Computer Science', q: 'I push plates when you stack dinner trays and return your last function frame first when nested calls unwind. What structure am I?', a: 'A Stack (LIFO — Last-In, First-Out).', hint: 'Think call frames and Push/Pop.', why: 'Stacks return the most recently added item first.' },
  { id: 'r-x13-m1', kind: 'Math & Logic', q: 'At eccentricity e = 0 I am a circle; at e = 1 I open forever; at e > 1 I split into two branches. Who governs us all?', a: 'The Conic Eccentricity parameter (e = SP/PM).', hint: 'Ellipse sits cleanly between 0 and 1!', why: 'Conics unify smoothly by directrix distance ratio e.' },
  { id: 'r-x13-w1', kind: 'Word', q: 'I sleep inside a single `.ics` calendar file even after you swipe the web app closed, and still ring right on schedule. What am I?', a: 'A Calendar VALARM reminder (.ics).', hint: 'Android/iOS Calendar apps wake natively on it!', why: 'RFC 5545 VALARM delegates alarm waking directly to the OS Calendar app.' },
];

export const X13_GK_ITEMS: GkEntry[] = [
  { id: 'gk13-1', cat: 'Pakistan GK', q: 'Article 25-A & 18th Amendment Milestones', a: 'Passed April 2010; inserted Article 25-A making free compulsory education for ages 5–16 a Fundamental Right across Pakistan.', examTip: 'Frequently tested alongside 1973 Constitution fundamental-rights articles.', tags: ['article 25-a', '18th amendment', 'education'] },
  { id: 'gk13-2', cat: 'Science & Space', q: '51 Pegasi b (1995) & Exoplanet Transit Method', a: '1995 discovery of 51 Pegasi b by Michel Mayor & Didier Queloz (2019 Nobel Physics) launched modern exoplanet science alongside Kepler transit photometry.', examTip: 'Pairs radial-velocity wobble (Doppler shift) with transit dip detection.', tags: ['exoplanet', 'doppler', 'astronomy'] },
];

export const X13_GK_CAPITALS: GkCapital[] = [
  { country: 'Denmark', capital: 'Copenhagen', currency: 'Danish Krone (DKK)', region: 'Europe' },
  { country: 'Ecuador', capital: 'Quito', currency: 'US Dollar (USD)', region: 'Americas' },
  { country: 'Botswana', capital: 'Gaborone', currency: 'Botswana Pula (BWP)', region: 'Africa' },
];

export const X13_GK_MCQS: GkMcq[] = [
  { cat: 'Pakistan GK', q: 'Which constitutional article introduced in 2010 guarantees free and compulsory education for children aged 5–16?', o: ['Article 8', 'Article 25-A', 'Article 41', 'Article 243'], a: 1, why: 'Article 25-A under the 18th Constitutional Amendment guarantees free compulsory education for 5–16-year-olds.' },
  { cat: 'Science & Space', q: 'What minimum photon energy is required for electron–positron pair production?', o: ['0.511 MeV', '1.022 MeV', '3.40 MeV', '13.6 eV'], a: 1, why: 'Twice electron rest-mass energy (2 × 0.511 MeV = 1.022 MeV) is required to create an e⁻/e⁺ pair.' },
];

export const X13_CYBER: { t: string; c: string; d: string; fix: string }[] = [
  { t: 'Safe Touch-Scroll Swipe Boundaries', c: 'AppSec', d: 'Global touch handlers that call preventDefault aggressively or hijack slider/code interactions break accessibility and trigger unintended actions.', fix: 'Filter input, canvas, and scrollable ancestors passively without blocking OS scroll or zoom.' },
  { t: 'Quota-Safe Encrypted Restore Rollback', c: 'AppSec', d: 'Restoring large datasets onto near-full WebView localStorage can abort halfway and leave mismatched partial records behind.', fix: 'Stage & validate backups beforehand, hydrate pre-restore IDB snapshots first, and offload heavy datasets via QuotaExceeded handlers.' },
];

export const X13_PSYCH: PsychItem[] = [
  { t: 'Interleaved Practice Advantage', c: 'Memory', d: 'Mixing due flashcards across Physics, Math, and CS builds discrimination skill instead of autopilot same-topic clicking.' },
  { t: 'Desirable Difficulty Calibration', c: 'Focus', d: 'Testing recall from missed past-paper questions strengthens neural retrieval routes 2× better than passive re-reading.' },
];

export const X13_VIRTUES = [
  { t: 'Wafa bil-Ahd (Honouring Promises)', d: 'Treating commitments, study schedules, and entrusted group work seriously rather than delaying carelessly.' },
];

export const X13_VICES = [
  { t: 'Passive Illusion of Competence', d: 'Highlighting whole pages repeatedly while avoiding self-testing flashcards where real gaps hide.' },
];

export const X13_LEGAL_MYTHS = [
  { myth: 'Any browser web page can schedule hidden background alarms once swiped away without native OS permissions.', fact: 'Browsers restrict background waking for battery privacy; genuine closed-app alarms require native Capacitor/Android bridges or OS Calendar `.ics` events.' },
];

export const X13_ETHIC_SCENARIOS: { sit: string; opts: [string, string, string]; best: number; why: string }[] = [
  {
    sit: 'A software group member offers to fake backup verification flags so the test passes even when IndexedDB writes fail.',
    opts: ['Fake the status green so nobody notices', 'Fail honestly, restore data back into safe storage, and fix root cause before shipping', 'Delete user history silently'],
    best: 1,
    why: 'Honest error reporting and automatic fallback protect users’ irreplaceable work and reflect professional amanah.',
  },
];

export const X13_UNIVERSITIES = [
  { name: 'BUITEMS (Balochistan University of IT, Engineering & Management Sciences)', city: 'Quetta', test: 'BUITEMS Entry Test / NAT', fee: 'Low (public)', note: 'Flagship federal/provincial tech campus in Quetta for CS, Telecom, Geological & Civil Engineering.' },
];

export const X13_AID_CHECKLIST = [
  'Compare provincial endowment funds (PEEF, BEEF Balochistan, SEEF Sindh) early alongside university merit scholarships.',
];

export const X13_VERSES = [
  { ref: 'Al-Anfal 8:27', ar: 'يَا أَيُّهَا الَّذِينَ آمَنُوا لَا تَخُونُوا اللَّهَ وَالرَّسُولَ وَتَخُونُوا أَمَانَاتِكُمْ وَأَنتُمْ تَعْلَمُونَ', tr: 'Ya ayyuhalladhina amanu la takhunullaha war-rasula wa takhunu amanatikum', en: 'O believers, do not betray Allah and the Messenger, nor knowingly betray your entrusted responsibilities.' },
];

export const X13_HADITH = [
  { src: 'Bukhari 71', en: 'When Allah intends good for someone, He grants them deep understanding of the faith.' },
];

export const X13_DUAS = [
  { name: 'Gratitude & Excellence in Worship', ar: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', tr: 'Allahumma a’inni ala dhikrika wa shukrika wa husni ibadatik', en: 'O Allah, help me to remember You, thank You, and worship You with excellence.' },
];

export const X13_HALAL_GUIDE: HalalItem[] = [
  { t: 'Honest capability notices in apps & software engineering', status: 'halal', note: 'Telling users plainly what works offline vs what requires native OS permissions upholds Islamic truthfulness.' },
];

export const X13_ISLAMIC_TOPICS = [
  { t: 'Upholding Covenants (Wafa bil-Ahd) in Education & Work', points: ['Honour assignment deadlines and team responsibilities faithfully.', 'Cite sources accurately and return borrowed books/notes intact.'] },
];

export const X13_WORLD_FLAGS: WorldFlagSpec[] = [
  { id: 'denmark-v8', country: 'Denmark', region: 'Europe / Scandinavia', capital: 'Copenhagen', type: 'nordic', colors: ['#C8102E', '#FFFFFF'], symbolism: 'Dannebrog: historic crimson banner with off-centre white Nordic cross inspiring Scandinavian flags.' },
];

export const X13_WORLD_NATURE: WorldNatureEntry[] = [
  { id: 'nat-chiltan-v8', name: 'Chiltan Wild Goat (Hazarganji Park)', kind: 'animal', lat: 30.03, lon: 66.85, region: 'south-asia', biome: 'Juniper & Pistachio Semi-Arid Scrub', regionsSummary: 'Hazarganji-Chiltan National Park, Quetta, Balochistan', note: 'Protected wild caprid inhabiting rocky Balochistan ridges beside Ziarat-belt junipers.' },
];

export const X13_WORLD_PLACES: WorldPlace[] = [
  { id: 'makran-highway-v8', name: 'Makran Coastal Highway (N-10)', kind: 'landmark', region: 'south-asia', continent: 'Asia', lat: 25.38, lon: 65.50, tag: 'Karachi ↔ Hingol ↔ Gwadar', summary: 'Scenic 653 km coastal expressway along the Arabian Sea connecting Karachi, Hingol mud cliffs, Ormara, Pasni & Gwadar.', examRelevance: 'Backbone coastal transport corridor along Pakistan’s Balochistan shoreline.' },
];

export const X13_WRITING_TEMPLATES: WTemplate[] = [
  {
    id: 'lab-report-v8', name: 'Science / CS Lab Readiness Formal Report', kind: 'Report',
    purpose: 'Structured FBISE formal report presenting survey findings and practical safety recommendations to faculty.',
    steps: ['Write neutral Title + To/From/Date/Subject header block cleanly.', 'Summarise inspection methodology + 3 objective findings (PC/oscilloscope calibration, safety breakers, manual stock).', 'Close with 3 numbered, feasible action recommendations.'],
    phrases: ['Following a systematic inspection carried out on…', 'It is therefore recommended that priority maintenance focus on…'],
    checklist: ['Objective impersonal third-person tone', 'Clear numbered headings & recommendations', 'Valid exam placeholder names (A.B.C. / X.Y.Z.)'], mistakes: ['Using emotional slang inside a technical institutional report'],
  },
];

export const X13_VOCAB = [
  { w: 'quintessential', m: 'representing the purest, most typical example of a quality or class', ex: 'A Wheatstone bridge is the quintessential null-deflection circuit.' },
  { w: 'tenacity', m: 'steady determination and persistence through difficult tasks', ex: 'Revision tenacity beats last-minute cramming every board season.' },
  { w: 'sedulous', m: 'showing dedicated, steady, and careful diligence', ex: 'Sedulous practice on weak topics turns board blind spots into strengths.' },
];

export const X13_URDU_DICT: UrduWord[] = [
  { u: 'تفکر', r: 'tafakkur', e: 'thoughtful contemplation / analytical reflection' },
  { u: 'تامل', r: 'taammul', e: 'measured pause / careful deliberation before judging' },
  { u: 'اعتدال', r: 'itidal', e: 'moderation, balance & steady equilibrium' },
];
