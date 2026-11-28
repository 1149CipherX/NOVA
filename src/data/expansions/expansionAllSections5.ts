// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXPANSION WAVE 5 — High-Yield Official FBISE Alignment & Section Depth
// Zero-duplicate strictly typed additions across all 7 ICS subjects, Solved
// Answers, Glossary, Formulas/Memory Tricks, Books, Careers, Timelines, Facts,
// Quotes, Riddles, GK & Atlas, Cyber, Psychology, Ethics, Faith, Writing & Urdu.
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

export const X10_SUBJECTS: Record<string, { mcqs: Mcq[]; shortQ: string[]; longQ: string[]; extraPoints?: Record<number, string[]> }> = {
  cs: {
    mcqs: [
      { q: 'Which SQL clause filters grouped aggregate rows produced by GROUP BY?', o: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], a: 1, why: 'WHERE filters individual rows before grouping, whereas HAVING filters grouped summary rows after GROUP BY.' },
      { q: 'What is the maximum decimal integer representable by an 8-bit unsigned binary byte?', o: ['127', '128', '255', '256'], a: 2, why: 'Eight bits provide 2^8 = 256 states ranging from 0 to 2^8 − 1 = 255.' },
      { q: 'Which C++ access specifier allows member access in derived subclasses while restricting unrelated outside code?', o: ['private', 'public', 'protected', 'mutable'], a: 2, why: 'protected keeps members encapsulated from external callers while allowing inherited subclasses to access them.' },
    ],
    shortQ: [
      'Differentiate between WHERE and HAVING clauses in SQL using one SELECT query example.',
      'What is the difference between a destructor (~ClassName) and a constructor in C++ OOP?',
    ],
    longQ: [
      'Compare linear search and binary search in terms of precondition, worst-case comparisons O(n) vs O(log₂ n), and step-by-step dry run on a 7-element sorted array.',
    ],
  },
  physics: {
    mcqs: [
      { q: 'What is the threshold minimum photon energy needed for electron–positron pair production near a nucleus?', o: ['0.511 MeV', '1.022 MeV', '2.044 MeV', '13.6 eV'], a: 1, why: 'Each electron or positron has rest-mass energy 0.511 MeV, so creating the pair requires 2 × 0.511 = 1.022 MeV.' },
      { q: 'At half-life T½ elapsed time N = 3T½, what fraction of the original radioactive sample remains undecayed?', o: ['1/3', '1/6', '1/8', '1/16'], a: 2, why: 'After n half-lives, N/N₀ = (1/2)ⁿ; for n = 3, (1/2)³ = 1/8.' },
      { q: 'Which rule ensures induced EMF opposes the change in magnetic flux creating it (conservation of energy)?', o: ['Coulomb’s law', 'Biot–Savart law', 'Lenz’s law', 'Ampère’s circuital law'], a: 2, why: 'Lenz’s law supplies the negative sign in Faraday’s law e = −N(ΔΦ/Δt) so mechanical work converts into electrical energy.' },
    ],
    shortQ: [
      'Why are transformer laminated iron cores coated with insulating varnish between thin sheets?',
      'State two failures of classical wave theory explained by Einstein’s photoelectric photon equation.',
    ],
    longQ: [
      'Derive an expression for the impedance Z and phase angle φ of a series RLC AC circuit using a phasor diagram, and deduce the resonance frequency f₀ = 1/(2π√LC).',
    ],
  },
  math: {
    mcqs: [
      { q: 'Evaluate the definite integral ∫₀^(π/2) cos(x) dx:', o: ['−1', '0', '1', '2'], a: 2, why: '[sin x]₀^(π/2) = sin(π/2) − sin(0) = 1 − 0 = 1.' },
      { q: 'For the conic section y² = 12x, what is the length of its latus rectum?', o: ['3', '6', '12', '24'], a: 2, why: 'Comparing y² = 4ax with y² = 12x gives 4a = 12, which directly equals the latus rectum length.' },
      { q: 'If vectors u and v are mutually orthogonal (perpendicular), their dot product u · v equals:', o: ['1', '0', '|u||v|', '−1'], a: 1, why: 'Since cos 90° = 0, u · v = |u||v| cos 90° = 0.' },
    ],
    shortQ: [
      'Find dy/dx for y = ln(x² + 5) using the logarithmic chain rule.',
      'Find the eccentricity and foci of the ellipse x²/25 + y²/9 = 1.',
    ],
    longQ: [
      'Evaluate ∫ x·eˣ dx and ∫ sin²(x) dx step by step showing integration by parts and double-angle identity.',
    ],
  },
  english: {
    mcqs: [
      { q: 'Which figure of speech directly addresses an absent person, dead hero, or abstract quality as if present?', o: ['Simile', 'Apostrophe', 'Oxymoron', 'Euphemism'], a: 1, why: 'Apostrophe addresses an absent figure or concept directly (e.g. "O Death, where is thy sting?").' },
      { q: 'Choose the grammatically correct sentence using "scarcely…when":', o: ['Scarcely had he reached the hall than the bell rang.', 'Scarcely had he reached the hall when the bell rang.', 'Scarcely he reached the hall when the bell rang.', 'Scarcely did he reached the hall then the bell rang.'], a: 1, why: 'Scarcely and hardly pair with inverted auxiliary + "when", whereas "no sooner" pairs with "than".' },
    ],
    shortQ: [
      'What are the three mandatory rules of FBISE Précis writing regarding length, person, and title?',
      'Rewrite cleanly in passive voice: "Someone has stolen my geometry box before the practical."',
    ],
    longQ: [
      'Write a formal letter to the Editor of a national daily proposing practical solar micro-grids and energy conservation awareness for colleges.',
    ],
  },
  pakstudies: {
    mcqs: [
      { q: 'Which Constitutional Amendment of 2010 renamed NWFP to Khyber Pakhtunkhwa and inserted Article 25-A?', o: ['8th Amendment', '14th Amendment', '18th Amendment', '21st Amendment'], a: 2, why: 'The 18th Constitutional Amendment (2010) devolved key subjects to provinces, renamed KP, and added Article 25-A.' },
      { q: 'Which barrage across the Indus near Sukkur (1932) supplies one of the largest canal irrigation networks in Sindh?', o: ['Guddu Barrage', 'Sukkur (Lloyd) Barrage', 'Taunsa Barrage', 'Chashma Barrage'], a: 1, why: 'Completed in 1932, Sukkur Barrage distributes Indus water across seven major canals in Sindh.' },
    ],
    shortQ: [
      'Distinguish between the three Eastern rivers (Ravi, Sutlej, Beas) and three Western rivers (Indus, Jhelum, Chenab) under the 1960 Indus Waters Treaty.',
      'State any three causes of waterlogging and salinity in canal-irrigated plains and one effective remedy.',
    ],
    longQ: [
      'Analyse Pakistan’s clean-energy transition potential (hydel, solar, wind, Thar coal efficiency) and outline a realistic 5-point national energy security plan.',
    ],
  },
  urdu: {
    mcqs: [
      { q: 'وہ کون سی صنعتِ شعری ہے جس میں شاعر کلام کے اندر کسی تاریخی واقعے، قصے یا قرآنی تذکرے کی طرف اشارہ کرے؟', o: ['تلمیح', 'مبالغہ', 'تکرارِ لفظی', 'تجنیس'], a: 0, why: 'صنعتِ تلمیح میں مختصر لفظ یا ترکیب کے ذریعے کسی مشہور تاریخی یا مذہبی واقعے کی طرف اشارہ کیا جاتا ہے (مثلاً آبِ حیات، کوہِ طور)۔' },
      { q: 'قواعد کی رو سے "شہرِ لاہور" کس مرکب کی مثال ہے؟', o: ['مرکبِ توصیفی', 'مرکبِ اضافی', 'مرکبِ عطفی', 'مرکبِ عددی'], a: 1, why: 'زیرِ اضافت (شہرِ لاہور) مضاف اور مضاف الیہ کا تعلق ظاہر کرتا ہے، اس لیے یہ مرکبِ اضافی ہے۔' },
    ],
    shortQ: [
      'مرکبِ اضافی اور مرکبِ توصیفی میں مثالوں کے ساتھ فرق بیان کریں۔',
      'اشعار کی تشریح میں "سیاق و سباق" اور "حوالۂ شاعر" لکھنے کی کیا اہمیت ہے؟',
    ],
    longQ: [
      'مضمون تحریر کریں: "تعلیم اور ٹیکنالوجی کا جدید دور میں کردار — نوجوان نسل کی ذمہ داریاں"۔',
    ],
  },
  tarjuma: {
    mcqs: [
      { q: 'قرآنِ مجید کی سورت "سورۃ الحجرات" میں کس اہم معاشرتی اصول پر زور دیا گیا ہے؟', o: ['خبر کی تصدیق اور غیبت سے اجتناب', 'فقط تجارتی اوزان', 'غزوۂ بدر کی تاریخ', 'تیمم کے تفصیلی مسائل'], a: 0, why: 'سورۃ الحجرات میں سنی سنائی خبر کی تحقیق (تَبَیُّن)، مسلمانوں کے باہمی صلح و احترام، بدگمانی، تجسس اور غیبت سے بچنے کا واضح حکم دیا گیا ہے۔' },
      { q: 'قرآنی اصطلاح "وَاعْتَصِمُوا بِحَبْلِ اللَّهِ جَمِيعًا" کس بنیاد پر اتحاد کا درس دیتی ہے؟', o: ['صرف قبیلے کی بنیاد پر', 'اللہ کی رسی (قرآن و دین) کو مضبوطی سے تھامنے پر', 'علاقائی تعصب پر', 'مالی برتری پر'], a: 1, why: 'یہ آیت تمام اہلِ ایمان کو تفرقے سے بچ کر اللہ کے دین اور قرآن کی ہدایت پر متحد رہنے کی تلقین کرتی ہے۔' },
    ],
    shortQ: [
      'سورۃ الحجرات کی روشنی میں بدگمانی (ظن)، تجسس اور غیبت کے معاشرتی نقصانات تحریر کریں۔',
      'انفاق فی سبیل اللہ اور صدقۂ جاریہ میں بنیادی فرق واضح کریں۔',
    ],
    longQ: [
      'نصاب میں شامل سورتوں کی روشنی میں مثالی اسلامی معاشرے کے پانچ بنیادی ستون (عدل، امانت، تحقیقِ خبر، اخوت اور تقویٰ) واضح کریں۔',
    ],
  },
};

export const X10_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  cs: [
    {
      id: 'cs-db-keys-v5',
      title: 'Primary vs Foreign vs Candidate Keys in RDBMS',
      kind: 'Short answer',
      question: 'Differentiate between Primary Key, Candidate Key, and Foreign Key with one table example.',
      answer: [
        'Candidate Key: Any attribute (or minimal set of attributes) that uniquely identifies each row in a table (e.g., RollNo and CNIC in Student).',
        'Primary Key: The single Candidate Key selected as the main non-null unique identifier for that relation (e.g., Student.RollNo).',
        'Foreign Key: A column in a child table that references the Primary Key of a parent table to enforce referential integrity (e.g., Enrolment.RollNo references Student.RollNo).',
      ],
      selfCheck: ['Distinguishes uniqueness from linkage.', 'Mentions NOT NULL rule on Primary Key.', 'Includes a concrete table.column example.'],
    },
  ],
  physics: [
    {
      id: 'phy-debroglie-v5',
      title: 'de Broglie Wavelength of Accelerated Electron',
      kind: 'Worked solution',
      question: 'Calculate the de Broglie wavelength of an electron accelerated from rest through 100 V (h = 6.626×10⁻³⁴ J·s, m = 9.11×10⁻³¹ kg, e = 1.60×10⁻¹⁹ C).',
      answer: [
        'Given: V = 100 V, m = 9.11×10⁻³¹ kg, e = 1.60×10⁻¹⁹ C.',
        'Kinetic energy K = eV = 1.60×10⁻¹⁹ × 100 = 1.60×10⁻¹⁷ J.',
        'Formula: λ = h / √(2mK) = 6.626×10⁻³⁴ / √(2 × 9.11×10⁻³¹ × 1.60×10⁻¹⁷).',
        'Denominator = √(2.915×10⁻⁴⁷) = 5.40×10⁻²⁴ kg·m/s.',
        'Answer: λ ≈ 1.23×10⁻¹⁰ m (0.123 nm, atomic crystal spacing scale!).',
      ],
      selfCheck: ['Converts eV to Joules correctly.', 'States final SI unit in metres (nm).'],
    },
  ],
  math: [
    {
      id: 'math-ibp-v5',
      title: 'Evaluate ∫ x·eˣ dx using ILATE Integration by Parts',
      kind: 'Worked solution',
      question: 'Integrate x·eˣ with respect to x cleanly showing u, dv, and constant +C.',
      answer: [
        'Using ILATE rule, Algebraic (x) comes before Exponential (eˣ), so choose u = x and dv = eˣ dx.',
        'Differentiate u: du = dx. Integrate dv: v = eˣ.',
        'Formula: ∫ u dv = u·v − ∫ v du = x·eˣ − ∫ eˣ dx.',
        'Simplify: x·eˣ − eˣ + C = eˣ(x − 1) + C.',
      ],
      selfCheck: ['Explicitly justifies ILATE choice.', 'Includes +C on indefinite integral.'],
    },
  ],
  english: [
    {
      id: 'eng-precis-steps-v5',
      title: 'FBISE Précis 4-Step Scoring Checklist',
      kind: 'Short answer',
      question: 'What steps ensure full marks in the FBISE HSSC-II Précis & Comprehension question?',
      answer: [
        'Read the original passage twice and underline the central argument, dropping illustrations and statistics.',
        'Divide original total words by 3 (tolerance ±5 words) and draft using third person, past/reported tense, and your own vocabulary.',
        'Write a crisp, noun-phrase Title (3–6 words) reflecting the core theme — never omit the title.',
      ],
      selfCheck: ['Covers 1/3 length rule.', 'Third person + own words.', 'Mandatory concise title noted.'],
    },
  ],
  pakstudies: [
    {
      id: 'pak-18th-amendment-v5',
      title: 'Impact of 18th Constitutional Amendment (2010)',
      kind: 'Short answer',
      question: 'State three major constitutional milestones introduced by the 18th Amendment (2010).',
      answer: [
        'Abolished the Concurrent Legislative List, transferring health, education, environment, and labour governance cleanly to provinces.',
        'Restored parliamentary supremacy by curtailing Article 58(2)(b) presidential dissolution power.',
        'Inserted Article 25-A making free, compulsory education (ages 5–16) a fundamental right, and renamed NWFP to Khyber Pakhtunkhwa.',
      ],
      selfCheck: ['States accurate year 2010.', 'Includes Article 25-A & provincial devolution.'],
    },
  ],
  urdu: [
    {
      id: 'urdu-ghazal-vs-nazm-v5',
      title: 'نظم اور غزل میں بنیادی فرق',
      kind: 'Short answer',
      question: 'ادبی خصوصیات کے لحاظ سے نظم اور غزل میں تین واضح فرق بیان کریں۔',
      answer: [
        'موضوع کا تسلسل: نظم کسی ایک مرکزی موضوع کے گرد مربوط تسلسل سے لکھی جاتی ہے، جبکہ غزل کا ہر شعر عموماً ایک مستقل اور الگ خیال پیش کرتا ہے۔',
        'عنوان: نظم کا عنوان ہونا ضروری ہے، جبکہ غزل کا کوئی عنوان نہیں ہوتا بلکہ اس کی پہچان مطلع اور ردیف و قافیہ سے ہوتی ہے۔',
        'ہئیت و پابندی: غزل میں مطلع، مقطع، قافیہ اور ردیف کی مخصوص پابندی رہتی ہے، جبکہ نظم پابند، معریٰ یا آزاد بھی ہو سکتی ہے۔',
      ],
      selfCheck: ['تین واضح فرق موجود ہیں۔', 'مطلع و ردیف اور مرکزی خیال کی وضاحت ہے۔'],
    },
  ],
  tarjuma: [
    {
      id: 'quran-tabayyun-v5',
      title: 'تحقیقِ خبر (تبین) کی معاشرتی اہمیت',
      kind: 'Short answer',
      question: 'قرآنی حکم "فَتَبَيَّنُوا" کی روشنی میں خبر کی تصدیق کیوں ضروری ہے؟',
      answer: [
        'سورۃ الحجرات میں اللہ تعالیٰ نے حکم دیا ہے کہ جب کوئی غیر معتبر شخص کوئی خبر لائے تو آگے پھیلانے سے پہلے اس کی پوری تحقیق کر لو۔',
        'اس کی حکمت یہ ہے کہ افواہوں اور جلد بازی کے فیصلوں سے کسی بے گناہ فرد یا بستی کو ناقابلِ تلافی نقصان نہ پہنچے اور بعد میں شرمندگی نہ اٹھانی پڑے۔',
        'آج کے ڈیجیٹل دور میں سوشل میڈیا پیغامات کو تصدیق کے بغیر فارورڈ نہ کرنا اس قرآنی اصول پر براہِ راست عمل ہے۔',
      ],
      selfCheck: ['سورۃ الحجرات کا صحیح حوالہ ہے۔', 'عملی زندگی اور جدید دور سے ربط موجود ہے۔'],
    },
  ],
};

export const X10_GLOSSARY: Term[] = [
  { s: 'CS', t: 'Vtable (Virtual Method Table)', d: 'Lookup table generated by C++ compilers to dispatch overridden virtual member calls dynamically at runtime.' },
  { s: 'PHY', t: 'Ripple Factor (AC/DC)', d: 'Ratio of RMS AC fluctuation component to average DC output voltage in a rectifier circuit.' },
  { s: 'MATH', t: 'Critical Point', d: 'Interior domain point c where f′(c) = 0 or f′(c) fails to exist — candidate for local extrema.' },
  { s: 'ENG', t: 'Apostrophe (Rhetoric)', d: 'Addressing an absent person, deceased figure, or personified idea directly as though present.' },
  { s: 'PAK', t: 'Barrage', d: 'Gated river barrier diverting controlled water into irrigation canals (e.g., Sukkur, Guddu, Taunsa).' },
];

export const X10_FORMULAS: Formula[] = [
  { s: 'Physics', t: 'Modern Physics', n: 'de Broglie Wavelength (Potential V)', e: 'λ = h / √(2meV)' },
  { s: 'Physics', t: 'Electromagnetism', n: 'Motional EMF across Conductor', e: 'ε = vBL sinθ' },
  { s: 'Math', t: 'Calculus', n: 'Derivative of ln(u)', e: 'd/dx [ln u] = u′ / u' },
  { s: 'Math', t: 'Conics', n: 'Ellipse Eccentricity & Focus Distance', e: 'c² = a² − b², e = c/a' },
  { s: 'CS', t: 'Databases & Networking', n: 'Max Signed 2’s Complement Range (n-bit)', e: '−2^(n−1) to +(2^(n−1) − 1)' },
  { s: 'CS', t: 'Algorithms', n: 'Binary Search Max Comparisons', e: '⌈log₂(n + 1)⌉' },
];

export const X10_FORMULA_HOOKS: Record<string, string> = {
  'de broglie wavelength (potential v)': 'Electron falls through V volts → gains K = eV → substitute p = √(2mK) directly into λ = h/p.',
  'motional emf across conductor': 'B-field × Length × Velocity × sin(angle) — think "BeLV sinθ" when sweeping perpendicular flux.',
  'derivative of ln(u)': 'Log derivative puts the function itself in the basement and its derivative on top: "u-prime over u".',
  'binary search max comparisons': 'Halving halves n repeatedly: 1,023 sorted rows need at most 10 checks!',
};

export const X10_FORMULA_TECHNIQUES: FormulaTechnique[] = [
  {
    id: 'tech-ilate-v5',
    subject: 'Math',
    title: 'ILATE Priority Ladder for Integration by Parts',
    pattern: 'I (Inverse trig) → L (Logarithmic) → A (Algebraic) → T (Trig) → E (Exponential)',
    howItWorks: 'Always assign u to whichever factor appears EARLIER in ILATE and dv to the later one. In ∫ x·ln(x) dx, L beats A, so u = ln(x) even though x looks simpler!',
    formulas: ['∫ u dv = uv − ∫ v du'],
    watchOut: 'Choosing x instead of ln(x) for u leaves ∫ ln(x) dx unresolved.',
  },
  {
    id: 'tech-faraday-sign-v5',
    subject: 'Physics',
    title: 'Faraday + Lenz Sign Anchor (−N ΔΦ/Δt)',
    pattern: 'e = −N · (ΔΦ / Δt), Φ = B A cosθ',
    howItWorks: 'Always verify THREE things in electromagnetic induction numericals: convert cm² → m² (×10⁻⁴), count N turns, and read θ between Field B and Area Normal (not surface plane!).',
    formulas: ['e = −N ΔΦ/Δt', 'Φ = BA cosθ'],
    watchOut: 'When B makes 30° with the coil PLANE, angle with the normal is 90° − 30° = 60°!',
  },
];

export const X10_BOOKS: Book[] = [
  {
    id: 'book-algo-live-by-v5',
    title: 'Algorithms to Live By',
    author: 'Brian Christian & Tom Griffiths',
    year: 2016,
    cat: 'Computing & Tech',
    level: 'Medium',
    blurb: 'How classical computer algorithms solve everyday scheduling, caching, and exploration dilemmas.',
    summary: 'Everyday life problems — scheduling, caching, exploring vs exploiting — obey the exact same mathematics as computer science algorithms.',
    ideas: [
      'Optimal Stopping (37% Rule): spend the first ~37% of candidates observing quality without committing, then pick the first beating your benchmark.',
      'LRU Caching: keep the tools and notes you touched most recently right on top of your desk.',
    ],
    takeaway: 'Keep active notes at top of desk (LRU) and tackle shortest urgent tasks first.',
    fit: 'Ideal pairing with ICS Algorithms & Problem Solving.',
  },
  {
    id: 'book-range-v5',
    title: 'Range',
    author: 'David Epstein',
    year: 2019,
    cat: 'Learning & Study',
    level: 'Medium',
    blurb: 'Why generalists and interdisciplinary learners thrive in complex real-world domains.',
    summary: 'Sampling multiple domains before specialising builds rich analogies and flexible transfer across Physics, Computing, and Communication.',
    ideas: [
      'Interleaving related practice problems builds deeper mastery than repeating identical examples.',
      'Breadth nurtures strong conceptual match quality.',
    ],
    takeaway: 'Rotate across different problem types in Revision sessions instead of cramming one chapter alone.',
    fit: 'Helps HSSC-II students blend Science labs, coding, and writing.',
  },
];

export const X10_CAREERS: Career[] = [
  {
    id: 'data-engineer-v5',
    title: 'Data Engineer & ETL Architect',
    tags: ['data', 'build'],
    what: 'Build reliable database schemas, SQL pipelines, and validated analytics storage for modern systems.',
    skills: ['SQL joins & indexing', 'Python scripting', 'Normalisation (1NF–3NF)'],
    path: ['ICS HSSC-II → BS CS / Data Science', 'SQL & ETL pipeline projects', 'Data Platform Engineer'],
    prepNow: ['Practise NOVA CS Database keys, normalisation & Python Lab loops'],
    tests: ['NET', 'FAST Entry', 'COMSATS NTS'],
  },
  {
    id: 'telecom-embedded-v5',
    title: 'Telecom & Embedded Systems Engineer',
    tags: ['hardware', 'build'],
    what: 'Design RF networks, microcontroller firmware, Zener regulation, and sensor hardware.',
    skills: ['Electronics & RLC circuits', 'C/C++ pointers & registers', 'EM waves'],
    path: ['ICS Physics+Math → BE Electrical/Computer Eng', 'Firmware hardware kits', 'Embedded / RF Engineer'],
    prepNow: ['Master Physics AC/RLC chapters & C++ pointers'],
    tests: ['ECAT', 'NET', 'GIKI Admission Test'],
  },
];

export const X10_EVENTS: Ev[] = [
  { y: 1932, when: '1932 CE', t: 'Sukkur (Lloyd) Barrage Inaugurated', d: 'Completed on the Indus in Sindh to irrigate millions of acres across seven feeder canals.', track: 'State & Constitution' },
  { y: 1965, when: '1965 CE', t: 'First Commercial Comms Satellite (Intelsat I)', d: 'Launched continuous transatlantic satellite telemetry and telecommunications relays.', track: 'Science & Computing' },
  { y: 1991, when: '1991 CE', t: 'Python 0.9 & World Wide Web HTTP Debut', d: 'Coincided cleanly as open building blocks of scripting automation and hyperlinked documents.', track: 'Science & Computing' },
  { y: 1960, when: 'Sep 1960', t: 'Indus Waters Treaty Signed', d: 'Brokered water allocation: Western rivers (Indus, Jhelum, Chenab) to Pakistan, Eastern to India.', track: 'Pakistan Movement' },
];

export const X10_FACTS: Fact[] = [
  { id: 'xf10-1', topic: 'Science', text: 'Drift speed of free electrons inside household copper wire is typically slower than 1 millimetre per second — electrical energy flows via the near-c field instead.' },
  { id: 'xf10-2', topic: 'Computing', text: 'UTF-8 encodes standard ASCII cleanly in a single byte while supporting Urdu Nastaliq, Arabic harakaat, and math glyphs across the web.' },
  { id: 'xf10-3', topic: 'Nature', text: 'Northern Pakistan hosts over 7,000 glaciers across the Karakoram, Hindu Kush, and Himalayas — feeding the mighty Indus river system.' },
];

export const X10_QUOTES: Quote[] = [
  { id: 'xq10-1', theme: 'Effort', text: 'Discipline turns difficult syllabus chapters into calm muscle memory before exam morning.', by: 'NOVA Study Ethic' },
  { id: 'xq10-2', theme: 'Wisdom', text: 'Precision in small steps prevents giant errors in the final derived answer.', by: 'Mathematics Maxim' },
  { id: 'xq10-3', theme: 'Learning', text: 'Study to understand why every formula holds, not merely what number it prints.', by: 'Inspired by Euler' },
];

export const X10_RIDDLES: Riddle[] = [
  { id: 'r-x10-c1', kind: 'Computer Science', q: 'A sorted dictionary holds 1,023 entries. Using binary search, what is the maximum comparisons needed to find or rule out a word?', a: 'At most 10 comparisons (since 2¹⁰ − 1 = 1023, halving splits search space to ≤1 in 10 steps).', hint: 'Think powers of 2.', why: '⌈log₂(1024)⌉ = 10 checks total.' },
  { id: 'r-x10-m1', kind: 'Math & Logic', q: 'Walk 5 km South, 5 km East, then 5 km North — returning cleanly to your exact door. Where is your door?', a: 'At the Geographic North Pole (all meridians meet at 90°N).', hint: 'Spherical coordinates convergence.', why: 'South along one meridian, East along latitude circle, North back to the Pole!' },
  { id: 'r-x10-w1', kind: 'Word', q: 'What 5-letter English word reads identical right-side-up AND turned 180° upside-down in capital letters?', a: 'SWIMS', hint: 'Look at symmetric capitals S, W, I, M.', why: 'Flipping SWIMS 180 degrees keeps M↔W and S↔S intact.' },
];

export const X10_GK_ITEMS: GkEntry[] = [
  { id: 'gk10-1', cat: 'Pakistan GK', q: 'Tarbela vs Mangla Multi-Purpose Dams', a: 'Tarbela Dam spans the Indus River (Haripur, KP) while Mangla Dam spans the Jhelum River (Mirpur, AJ&K), supplying hydel power and irrigation storage.', examTip: 'Remember T-I (Tarbela-Indus) and M-J (Mangla-Jhelum).', tags: ['tarbela', 'mangla', 'indus', 'jhelum'] },
  { id: 'gk10-2', cat: 'Science & Space', q: 'Pakistan Digital CERTs & PECA Overview', a: 'National CERT advisories alert agencies to critical software patches, while PECA criminalises unauthorized access, electronic forgery, and spoofing.', examTip: 'Never share OTPs or verify links via unverified SMS shortcodes.', tags: ['peca', 'cert', 'security'] },
];

export const X10_GK_CAPITALS: GkCapital[] = [
  { country: 'Bulgaria', capital: 'Sofia', currency: 'Bulgarian Lev (BGN)', region: 'Europe' },
  { country: 'Bolivia', capital: 'Sucre / La Paz', currency: 'Bolivian Boliviano (BOB)', region: 'Americas' },
  { country: 'Romania', capital: 'Bucharest', currency: 'Romanian Leu (RON)', region: 'Europe' },
  { country: 'Namibia', capital: 'Windhoek', currency: 'Namibian Dollar (NAD)', region: 'Africa' },
];

export const X10_GK_MCQS: GkMcq[] = [
  { cat: 'World Geography', q: 'Which planned inland city serves as the capital of Australia?', o: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'], a: 2, why: 'Canberra was specifically planned and chosen in 1913 as Australia’s federal capital.' },
  { cat: 'Pakistan GK', q: 'Which major dam in Haripur District harnesses the Indus River?', o: ['Mangla Dam', 'Tarbela Dam', 'Warsak Dam', 'Hub Dam'], a: 1, why: 'Tarbela Dam is built on the Indus River in Khyber Pakhtunkhwa.' },
];

export const X10_CYBER: { t: string; c: string; d: string; fix: string }[] = [
  { t: 'PBKDF2-HMAC-SHA256 Key Stretching', c: 'Auth', d: 'Using single SHA-256 passes leaves short PINs or weak passcodes vulnerable to rapid offline brute-forcing.', fix: 'Derive PIN/passcode verifiers with salted PBKDF2 (≥ 100,000 iterations) plus rate-limited lockouts.' },
  { t: 'WebAuthn UV (User Verification) Flag Audit', c: 'Auth', d: 'Checking only assertion truthiness ignores whether the OS actually verified biometrics/PIN.', fix: 'Inspect WebAuthn `authenticatorData` byte 32 for both UP (0x01) and UV (0x04) bits plus matching challenge.' },
];

export const X10_PSYCH: PsychItem[] = [
  { t: 'Implementation intentions (If–Then framing)', c: 'Bias', d: 'Pairing a concrete cue with an action ("If it is 5 PM, then I solve 10 Math MCQs") triples follow-through over vague willpower.' },
  { t: 'Testing effect (retrieval strength)', c: 'Experiment', d: 'Low-stakes self-quizzing forces active neural reconstruction, boosting week-later exam recall well beyond re-reading.' },
  { t: 'Attention residue after context switching', c: 'Effect', d: 'Checking notifications mid-derivation leaves lingering trace load on the previous task, slashing problem accuracy for minutes.' },
];

export const X10_VIRTUES = [
  { t: 'Haya & Self-Restraint', d: 'Maintaining dignity, modesty, and respectful speech across digital spaces and classrooms alike.' },
  { t: 'Sidq (Truthfulness in Data)', d: 'Reporting real lab observations, test scores, and citations honestly without exaggeration.' },
];

export const X10_VICES = [
  { t: 'Credential Reuse (Password Cloning)', d: 'Reusing identical passwords across school, email, and gaming accounts so one leak compromises all.' },
  { t: 'Gossip Forwarding', d: 'Passing along unverified screenshots or private jokes to win quick laughs at someone’s expense.' },
];

export const X10_LEGAL_MYTHS = [
  { myth: 'Clearing browser history erases your logins from college Wi-Fi logs and third-party servers.', fact: 'Clearing browser history only scrubs your own device tabs; routers and visited sites keep independent logs.' },
  { myth: 'Short 4-digit PINs hashed once with plain SHA-256 cannot be guessed quickly.', fact: 'With only 10,000 combinations, unsalted/fast hashes fall in milliseconds without key-stretching & throttling.' },
];

export const X10_ETHIC_SCENARIOS: { sit: string; opts: [string, string, string]; best: number; why: string }[] = [
  {
    sit: 'You notice an open USB drive forgotten inside the ICS computer lab beside your roll-number workstation.',
    opts: ['Plug it in curiously to read folders', 'Hand it untouched straight to the lab instructor / front desk', 'Format it and keep it cleanly'],
    best: 1,
    why: 'Unknown USB drives carry privacy and malware risks; turning found property over untouched protects both data and lab hosts.',
  },
];

export const X10_UNIVERSITIES = [
  { name: 'PIEAS Islamabad', city: 'Islamabad', test: 'PIEAS Admission Test', fee: 'Low (public + fellowships)', note: 'Flagship engineering, physics, computing & nuclear-science institute.' },
  { name: 'ITU Lahore', city: 'Lahore', test: 'ITU Admission Test / SAT / USAT', fee: 'Medium (public)', note: 'Research-focused public university strong in CS, AI, Data Science & Economics.' },
];

export const X10_AID_CHECKLIST = [
  'Keep digitally scanned PDFs of board result cards, B-Form/CNIC, and character certificate organised inside NOVA subject folders.',
  'Note Honhaar, PEEF, HEC Needs-Based & university merit aid dates separately from main entry-test deadlines.',
];

export const X10_VERSES = [
  { ref: 'Al-Hujurat 49:6', ar: 'يَا أَيُّهَا الَّذِينَ آمَنُوا إِن جَاءَكُمْ فَاسِقٌ بِنَبَإٍ فَتَبَيَّنُوا', tr: 'Ya ayyuhallazeena amanu in ja’akum fasiqun bi-naba’in fa-tabayyanu', en: 'O believers, if an unreliable person brings you news, verify it carefully lest you harm others out of ignorance.' },
  { ref: 'Ar-Rahman 55:9', ar: 'وَأَقِيمُوا الْوَزْنَ بِالْقِسْطِ وَلَا تُخْسِرُوا الْمِيزَانَ', tr: 'Wa aqimul-wazna bil-qisti wa la tukhsirul-mizan', en: 'Establish weight in justice and do not fall short in the balance.' },
];

export const X10_HADITH = [
  { src: 'Sahih Muslim 5', en: 'It is enough falsehood for a person to repeat everything they hear without verifying it.' },
  { src: 'Sahih Muslim 55', en: 'Religion is sincere goodwill and honest counsel — toward Allah, His Book, His Messenger, and everyday people.' },
];

export const X10_DUAS = [
  { name: 'Ease of Speech & Focus (Musa AS)', ar: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي', tr: 'Rabbish-rah li sadri wa yassir li amri', en: 'My Lord, expand my chest for me and make my task easy for me. (Quran 20:25–26)' },
  { name: 'Useful Knowledge', ar: 'اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي وَعَلِّمْنِي مَا يَنْفَعُنِي', tr: 'Allahumma infa‘ni bima allamtani wa allimni ma yanfa‘uni', en: 'O Allah, benefit me with what You taught me and teach me what benefits me.' },
];

export const X10_HALAL_GUIDE: HalalItem[] = [
  { t: 'Preferring legitimate open-source study tools over cracked software', status: 'halal', note: 'Avoids software piracy harm while keeping phones/PCs free of bundled trojans.' },
];

export const X10_ISLAMIC_TOPICS = [
  { t: 'Tabayyun & Digital Verification', points: ['Verify board date announcements directly on official notices before sharing.', 'Guard classmates’ dignity by refusing to circulate private screenshots.'] },
];

export const X10_WORLD_FLAGS: WorldFlagSpec[] = [
  { id: 'bulgaria-v5', country: 'Bulgaria', region: 'Europe / Balkans', capital: 'Sofia', type: 'tri-h', colors: ['#FFFFFF', '#00966E', '#D62612'], symbolism: 'White peace, green mountain pastures, and crimson bravery along Black Sea hills.' },
  { id: 'bolivia-v5', country: 'Bolivia', region: 'South America', capital: 'Sucre / La Paz', type: 'tri-h', colors: ['#D52B1E', '#F9E300', '#007934'], symbolism: 'Crimson valor, Andean mineral gold, and lush lowlands agriculture.' },
];

export const X10_WORLD_NATURE: WorldNatureEntry[] = [
  { id: 'nat-snowleopard-v5', name: 'Snow Leopard (Mountain Ghost)', kind: 'animal', lat: 36.2, lon: 74.6, region: 'south-asia', biome: 'High-Altitude Alpine Scree', regionsSummary: 'Khunjerab, Chitral Gol, Karakoram & Hindu Kush valleys', note: 'Insulated grey-spotted fur and long balance tail thrive cleanly at 3,000–5,000 m slopes.' },
  { id: 'nat-chilghoza-v5', name: 'Chilghoza Pine Forests', kind: 'tree', lat: 31.6, lon: 69.9, region: 'south-asia', biome: 'Dry Conifer Mountains', regionsSummary: 'Sulaiman Range (Zhob, Sherani), Chitral & Chilas valleys', note: 'World-renowned edible pine-nut woodlands anchoring rocky dry slopes.' },
];

export const X10_WORLD_PLACES: WorldPlace[] = [
  { id: 'khunjerab-pass-v5', name: 'Khunjerab Pass', kind: 'strait', region: 'south-asia', continent: 'Asia', lat: 36.85, lon: 75.43, tag: 'Pakistan ↔ China Highest Paved Pass', summary: 'Highest paved international border crossing (~4,693 m) linking Gilgit-Baltistan with Xinjiang along the Karakoram Highway.', examRelevance: 'Key trade corridor landmark at ~4,693 m altitude in Hunza–Nagar district.' },
  { id: 'baltoro-glacier-v5', name: 'Baltoro Glacier', kind: 'strait', region: 'south-asia', continent: 'Asia', lat: 35.75, lon: 76.38, tag: '63 km Karakoram Ice Superhighway', summary: 'One of the longest non-polar valley glaciers on Earth (~63 km), feeding the Shigar–Indus tributary system past Concordia & K2.', examRelevance: 'Prime Pakistan HSSC Geography glacial reserve near K2 and Broad Peak.' },
];

export const X10_WRITING_TEMPLATES: WTemplate[] = [
  {
    id: 'precis-checklist-tpl',
    name: 'FBISE Précis Drafting & Word-Count Card',
    kind: 'Report',
    purpose: 'Condense unseen prose cleanly to ~1/3 length with title and own indirect phrasing.',
    steps: [
      'Count original passage words clearly and divide by 3 (±5 word band).',
      'Underline topic ideas; strip anecdotes, adjectives & quoted dialogue.',
      'Draft purely in third person, past/reported tense without copying lines.',
      'Assign a tight 3–6 word Title and write exact word count below.',
    ],
    phrases: ['The passage emphasises that…', 'Furthermore, the author observes…'],
    checklist: ['~1/3 length accurate', 'Title written at top', 'Third person throughout'],
    mistakes: ['Copying exact sentences or skipping the mandatory title'],
  },
];

export const X10_VOCAB: { w: string; m: string; ex: string }[] = [
  { w: 'ubiquitous', m: 'present, appearing, or found everywhere', ex: 'QR attendance badges have become ubiquitous on campuses.' },
  { w: 'pragmatic', m: 'dealing practically and sensibly with real constraints', ex: 'Take a pragmatic sleep schedule during board prep months.' },
  { w: 'resilient', m: 'able to recover steadily after difficult setbacks', ex: 'Resilient study routines bounce right back after a busy day.' },
  { w: 'meticulous', m: 'showing extreme care about precision and small details', ex: 'Meticulous SI unit conversion saves easy Physics marks.' },
];

export const X10_URDU_DICT: UrduWord[] = [
  { u: 'تَبَیُّن', r: 'tabayyun', e: 'verifying truth before acting on news' },
  { u: 'تلمیح', r: 'talmeeh', e: 'poetic historical or Quranic allusion' },
  { u: 'مطلع', r: 'matla', e: 'opening rhyming couplet of a ghazal' },
  { u: 'مقطع', r: 'maqta', e: 'closing couplet containing poet’s pen name' },
];
