// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · v11.49 EXPANSION WAVE 2 — All-Sections Knowledge, Maps & Quizzes
// Zero-duplicate additive content across 7 ICS Subjects, Books, Careers,
// Timelines, Facts, Quotes, Riddles, GK, Maps & Flags, Cyber & Psychology,
// Faith, Vocabulary, Urdu Dictionary, Glossary, Formulas, and Solved Answers.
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

// ── 1. All 7 ICS Subjects Extra MCQs (+21), Short (+7), Long (+7) ────────────
export const X7_SUBJECTS: Record<string, { mcqs: Mcq[]; shortQ: string[]; longQ: string[]; extraPoints?: Record<number, string[]> }> = {
  cs: {
    mcqs: [
      { q: 'Which SQL clause groups rows having identical values so aggregate functions like COUNT() or AVG() can compute per-group summaries?', o: ['ORDER BY', 'GROUP BY', 'DISTINCT', 'BETWEEN'], a: 1, why: 'GROUP BY partitions rows into summary buckets before aggregate functions run; HAVING then filters those buckets.' },
      { q: 'In C++, which destructor syntax cleans up dynamic memory when an object of class Node goes out of scope?', o: ['void destroyNode()', 'delete Node()', '~Node()', 'free Node()'], a: 2, why: 'A destructor shares the class name prefixed with tilde (~) and runs automatically at the end of an object’s lifetime.' },
      { q: 'In a relational table, what guarantees that a foreign key value always matches an existing primary key in the parent table?', o: ['Domain normalisation', 'Referential integrity', 'Sequential indexing', 'Functional encapsulation'], a: 1, why: 'Referential integrity prevents orphan child records by ensuring every foreign key references a valid parent row or NULL.' },
    ],
    shortQ: ['Explain the difference between an inner join and a left outer join with a two-table Student–Department example.'],
    longQ: ['Compare pass-by-value, pass-by-pointer, and pass-by-reference in C++ with complete code snippets showing memory and mutation behaviour.'],
  },
  physics: {
    mcqs: [
      { q: 'What is the energy equivalent of 1 atomic mass unit (1 u ≈ 1.66 × 10⁻²⁷ kg) used in nuclear Q-value calculations?', o: ['13.6 eV', '0.511 MeV', '931.5 MeV', '1.022 MeV'], a: 2, why: 'Converting Δm = 1 u via E = mc² / e yields approximately 931.5 MeV.' },
      { q: 'In a purely inductive AC circuit (ideal inductor), how do alternating current and voltage compare in phase?', o: ['Current leads voltage by 90°', 'Voltage leads current by 90°', 'They stay in phase (0°)', 'Voltage leads current by 180°'], a: 1, why: 'Self-induced back EMF opposes changes in current so AC voltage reaches its peak a quarter cycle (90°) before current.' },
      { q: 'Why are transformer iron cores constructed from thin insulated laminations rather than one solid iron block?', o: ['To raise hysteresis loss intentionally', 'To minimise circulating eddy-current heat losses', 'To convert AC output to DC', 'To eliminate primary winding resistance'], a: 1, why: 'Thin insulated sheets break up wide conducting loops, drastically reducing induced eddy currents and I²R core heating.' },
    ],
    shortQ: ['Explain pair production and state why a photon needs at least 1.022 MeV energy near a heavy nucleus.'],
    longQ: ['Derive the expression for energy stored in a capacitor U = ½CV² and explain energy density in an electric field.'],
  },
  math: {
    mcqs: [
      { q: 'What is the value of ∫₀^(π/2) cos(x) dx?', o: ['0', '1', '−1', 'π/2'], a: 1, why: 'An antiderivative of cos(x) is sin(x); evaluating sin(π/2) − sin(0) = 1 − 0 = 1.' },
      { q: 'Which conic section is represented by 4x² − 9y² = 36?', o: ['Circle', 'Parabola', 'Ellipse', 'Hyperbola'], a: 3, why: 'Dividing by 36 yields x²/9 − y²/4 = 1; opposite signs on x² and y² define a hyperbola.' },
      { q: 'For vector u = 2i − j + 2k, what is its magnitude |u|?', o: ['3', '5', '√5', '9'], a: 0, why: '|u| = √(2² + (−1)² + 2²) = √(4 + 1 + 4) = √9 = 3.' },
    ],
    shortQ: ['Find the angle between vectors a = i + j and b = i − j using the dot product formula.'],
    longQ: ['Use the quotient rule to find dy/dx for y = (x² + 1) / (x − 2) and locate horizontal tangent points.'],
  },
  english: {
    mcqs: [
      { q: 'Choose the sentence with clean parallel grammatical structure:', o: ['She enjoys reading essays, solving equations, and to code in Python.', 'She enjoys reading essays, solving equations, and coding in Python.', 'She enjoys to read essays, solving equations, and python code.', 'She enjoys reading essays, solve equations, and coding in Python.'], a: 1, why: 'All three objects of “enjoys” should share the parallel gerund form (-ing): reading, solving, coding.' },
      { q: 'Identify the figure of speech in “The wind whispered urgent secrets through the pines”:', o: ['Metonymy', 'Personification', 'Oxymoron', 'Alliteration only'], a: 1, why: 'Attributing human actions (“whispered secrets”) to non-human wind is personification.' },
      { q: 'Select the grammatically accurate correction for “No sooner he had reached college when the bell rang”:', o: ['No sooner had he reached college than the bell rang.', 'No sooner he reached college than the bell rang.', 'No sooner had he reached college when the bell rang.', 'No sooner did he reached college than the bell rang.'], a: 0, why: '“No sooner” requires subject–auxiliary inversion (“had he reached”) paired strictly with “than” (not “when”).' },
    ],
    shortQ: ['Distinguish between “stationary” vs “stationery”, “complement” vs “compliment”, and “effect” vs “affect” in clear sentences.'],
    longQ: ['Write a well-structured argumentative essay outline + full introductory paragraph on “Offline Focused Study vs Endless Notification Multitasking.”'],
  },
  pakstudies: {
    mcqs: [
      { q: 'Which irrigation technique in Balochistan conveys mountain snowmelt underground with minimal evaporation loss?', o: ['Sprinkler Spray', 'Karez System', 'Basin Flooding', 'Tube-well Lifting'], a: 1, why: 'Karez is an ancient gravity-fed subterranean aqueduct network prized in Balochistan’s arid valleys.' },
      { q: 'Which constitutional article guarantees free and compulsory education for all children in Pakistan aged 5 to 16?', o: ['Article 2A', 'Article 19', 'Article 25-A', 'Article 58'], a: 2, why: 'Inserted through the 18th Constitutional Amendment (2010), Article 25-A makes education from ages 5–16 a fundamental right.' },
      { q: 'Who presented the Historic Fourteen Points in March 1929 outlining constitutional safeguards for Muslims of India?', o: ['Allama Muhammad Iqbal', 'Quaid-e-Azam Muhammad Ali Jinnah', 'Liaquat Ali Khan', 'Sir Syed Ahmad Khan'], a: 1, why: 'Quaid-e-Azam Muhammad Ali Jinnah articulated the Fourteen Points in response to the Nehru Report.' },
    ],
    shortQ: ['Explain the causes of waterlogging and salinity in the Indus Basin and list three proven reclamation measures.'],
    longQ: ['Discuss the role of CPEC infrastructure, Gwadar deep-sea port, and renewable energy projects in Pakistan’s regional connectivity.'],
  },
  urdu: {
    mcqs: [
      { q: 'وہ اسم جو کسی دوسرے لفظ سے نہ بنا ہو اور نہ اس سے کوئی اور لفظ بنے، قواعد میں کیا کہلاتا ہے؟', o: ['اسمِ مشتق', 'اسمِ مصدر', 'اسمِ جامد', 'اسمِ فاعل'], a: 2, why: 'اسمِ جامد (جیسے پتھر، میز، قلم) نہ خود کسی لفظ سے بنتا ہے اور نہ اس سے دوسرے الفاظ مشتق ہوتے ہیں۔' },
      { q: '“نہ صرف… بلکہ” اور “اگر… تو” قواعد کی رو سے کون سے حروف کہلاتے ہیں؟', o: ['حروفِ جار', 'حروفِ تلازمہ (Paired conjunctions)', 'حروفِ نداء', 'حروفِ استثناء'], a: 1, why: 'جوڑے کی صورت میں جملوں کو باہم ملانے والے حروف حروفِ تلازمہ کہلاتے ہیں۔' },
      { q: 'شعر میں دو یا زیادہ ایسے الفاظ لانا جن میں آپس میں معنوی مناسبت ہو مگر تضاد نہ ہو، کون سی صنعت ہے؟', o: ['صنعتِ تضاد', 'صنعتِ مراعاۃ النظیر', 'صنعتِ تلمیح', 'صنعتِ حسنِ تعلیل'], a: 1, why: 'باہمی نسبت رکھنے والے الفاظ (مثلاً چمن، پھول، شبنم، بلبل) اکٹھے کرنا مراعاۃ النظیر کہلاتا ہے۔' },
    ],
    shortQ: ['اسمِ جامد، اسمِ مصدر اور اسمِ مشتق کی مثالوں سمیت مختصر تعریف تحریر کریں۔'],
    longQ: ['مرکبات کی اہم اقسام (مرکبِ توصیفی، مرکبِ اضافی، مرکبِ عطفی، مرکبِ امتزاجی) مثالوں کے ساتھ تفصیل سے بیان کریں۔'],
  },
  tarjuma: {
    mcqs: [
      { q: 'قرآنِ مجید کے ادبِ تلاوت میں کسی نئی سورت کے آغاز (سوائے سورۃ التوبہ) پر کیا پڑھا جاتا ہے؟', o: ['دعائے قنوت', 'تسمیہ (بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْم)', 'تلبیہ', 'سجدۂ تلاوت'], a: 1, why: 'سورۃ التوبہ کے علاوہ قرآنِ مجید کی تمام سورتوں کے آغاز میں بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْم درج ہے۔' },
      { q: 'قرآنی اصطلاح “تَبَیُّن” (سورۃ الحجرات 49:6) کا بنیادی عملی تقاضا کیا ہے؟', o: ['بغیر تصدیق خبر پھیلانا', 'کسی بھی خبر پر یقین یا ردِعمل سے پہلے اس کی تحقیق کرنا', 'خاموشی سے افواہ نقل کر دینا', 'صرف قیاس پر فیصلہ کرنا'], a: 1, why: 'تَبَیُّن کا مطلب ہے کہ کوئی خبر پہنچے تو نادانی میں نقصان سے بچنے کے لیے پہلے اس کی سچائی پرکھ لی جائے۔' },
      { q: 'قرآنِ مجید میں “الْمُلْکُ یَوْمَئِذٍ لِّلّٰهِ” اور “لَا إِكْرَاهَ فِي الدِّينِ” جیسی آیات کس اصول کی نمایاں عکاسی کرتی ہیں؟', o: ['جبر اور تعصب', 'عدلِ الٰہی اور عقیدے کی آزادی و بصیرت', 'رہبانیت', 'دنیا سے مکمل لاتعلقی'], a: 1, why: 'قرآنی تعلیمات عدلِ کامل اور بصیرت و دلیل کے ساتھ حق کی پیروی پر زور دیتی ہیں، نہ کہ زبردستی پر۔' },
    ],
    shortQ: ['سورۃ الحجرات میں بیان کردہ سماجی آداب (تحقیقِ خبر، صلح اور بدگمانی سے بچاؤ) مختصراً بیان کریں۔'],
    longQ: ['قرآنِ مجید کی اخلاقی تعلیمات میں “عدل و احسان” اور “امانت و صدق” کا معاشرتی کردار تفصیل سے واضح کریں۔'],
  },
};

// ── 2. Solved Answers (+7 -> 42 total) ───────────────────────────────────────
export const X7_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  cs: [{
    id: 'cs-group-having',
    title: 'SQL GROUP BY and HAVING query',
    kind: 'Worked solution',
    question: 'Write an SQL query to display each class section that has more than 25 students along with its average marks.',
    answer: [
      'Use GROUP BY section to combine student rows by section.',
      'Select section and aggregate functions COUNT(*) and AVG(marks).',
      'Use HAVING COUNT(*) > 25 (never WHERE, because WHERE runs before grouping).',
      'Query: SELECT section, COUNT(*) AS total, AVG(marks) AS avg_marks FROM Students GROUP BY section HAVING COUNT(*) > 25 ORDER BY avg_marks DESC;',
    ],
    selfCheck: ['Uses GROUP BY on non-aggregated column.', 'Places COUNT(*) condition in HAVING, not WHERE.', 'Includes sensible alias and ORDER BY.'],
  }],
  physics: [{
    id: 'phy-debroglie-calc',
    title: 'de Broglie wavelength of a moving electron',
    kind: 'Worked solution',
    question: 'Calculate the de Broglie wavelength of an electron moving at 2.0 × 10⁶ m/s (m = 9.11 × 10⁻³¹ kg, h = 6.63 × 10⁻³⁴ J·s).',
    answer: [
      'Formula: λ = h / p = h / (mv).',
      'Momentum: p = (9.11 × 10⁻³¹) × (2.0 × 10⁶) = 1.822 × 10⁻²⁴ kg·m/s.',
      'Wavelength: λ = (6.63 × 10⁻³⁴) / (1.822 × 10⁻²⁴) ≈ 3.64 × 10⁻¹⁰ m = 0.364 nm.',
      'Because 0.364 nm matches atomic spacing (~X-ray scale), fast electrons diffract cleanly off crystal lattices.',
    ],
    selfCheck: ['Writes λ = h/(mv) cleanly.', 'Keeps exponents organised in SI units.', 'Connects scale (~0.36 nm) to electron diffraction.'],
  }],
  math: [{
    id: 'math-definite-trig',
    title: 'Definite integral of trigonometric function',
    kind: 'Worked solution',
    question: 'Evaluate ∫₀^(π/4) sec²(x) dx.',
    answer: [
      'Recall d/dx [tan(x)] = sec²(x), so an antiderivative is tan(x).',
      'Apply Fundamental Theorem of Calculus: [tan(x)]₀^(π/4) = tan(π/4) − tan(0).',
      'Since tan(π/4) = 1 and tan(0) = 0, the definite integral equals 1 − 0 = 1.',
    ],
    selfCheck: ['States exact antiderivative tan(x).', 'Substitutes upper limit minus lower limit.', 'Evaluates exact values cleanly without decimals.'],
  }],
  english: [{
    id: 'eng-precis-steps',
    title: 'Steps for writing a high-scoring English précis',
    kind: 'Long answer',
    question: 'Outline the five disciplined steps to convert a 180-word passage into a crisp ~60-word précis with a suitable title.',
    answer: [
      '1. Read for the central idea: identify the author’s core thesis on the first pass without highlighting lines.',
      '2. Count words & target length: divide original count by 3 (180 → target ~60 words, keeping within ±5 words).',
      '3. Strip decoration: drop examples, rhetorical questions, metaphors, and repeated statistics.',
      '4. Draft in third-person reported form: write one coherent paragraph in your own concise vocabulary using indirect narration.',
      '5. Add a sharp title: pick a brief 2–5 word noun phrase reflecting the controlling theme, then check grammar and final word count.',
    ],
    selfCheck: ['Keeps précis around one-third length.', 'Uses third-person indirect voice.', 'Avoids copying full source clauses or adding new opinions.'],
  }],
  pakstudies: [{
    id: 'pak-karakoram-connectivity',
    title: 'Strategic importance of Northern Passes & Gwadar Corridor',
    kind: 'Short answer',
    question: 'Explain why Khunjerab Pass and Gwadar Port together form a vital geographic corridor for Pakistan.',
    answer: [
      'Khunjerab Pass (4,693 m) along the Karakoram Highway links northern Pakistan across Gilgit-Baltistan with western China (Xinjiang).',
      'Gwadar Port on the Makran coast provides a deep-water Arabian Sea outlet near the Strait of Hormuz.',
      'Together they give landlocked regions a shorter north–south overland trade route to the Indian Ocean while supporting regional infrastructure, energy, and port logistics.',
    ],
    selfCheck: ['Identifies Khunjerab Pass elevation and Pakistan–China link.', 'Explains Gwadar’s Arabian Sea maritime position.', 'Connects trade corridor benefits clearly.'],
  }],
  urdu: [{
    id: 'urdu-khatoot-rules',
    title: 'رسمی اور غیر رسمی خطوط نویسی کے بنیادی آداب',
    kind: 'Short answer',
    question: 'اردو میں نجی اور رسمی خط لکھتے وقت کن بنیادی اجزاء اور آداب کا خیال رکھنا ضروری ہے؟',
    answer: [
      'امتحانی پرچے میں خط کے اوپر مقام (از کمرۂ امتحان) اور تاریخ باقاعدہ ترتیب سے لکھے جاتے ہیں۔',
      'اس کے بعد مناسب القاب و آداب مکتوب الیہ کے رتبے یا رشتے کے مطابق منتخب کیے جاتے ہیں (مثلاً محترم والد صاحب / بخدمت جناب ایڈیٹر)۔',
      'نفسِ مضمون واضح، مہذب اور مختصر پیراگراف میں ہو اور آخر میں موزوں اختتامی کلمات و نام (ا ب ج امتحانی قواعد کے مطابق) تحریر کیے جائیں۔',
    ],
    selfCheck: ['مقام، تاریخ، القاب و آداب کی ترتیب درست ہے۔', 'رسمی و نجی اسلوب کا فرق واضح ہے۔', 'نفسِ مضمون مختصر اور بامقصد رکھنے کی تاکید ہے۔'],
  }],
  tarjuma: [{
    id: 'quran-tabayyun-adab',
    title: 'تحقیقِ خبر (تَبَیُّن) کی قرآنی تعلیم',
    kind: 'Short answer',
    question: 'سوشل میڈیا اور روزمرہ گفتگو میں قرآنی حکمِ تَبَیُّن کی عملی اہمیت واضح کریں۔',
    answer: [
      'سورۃ الحجرات میں قرآنِ مجید تلقین کرتا ہے کہ کوئی اہم یا حساس خبر پہنچے تو بلا تحقیق اس پر عمل یا آگے تشہیر نہ کی جائے۔',
      'اس اصول پر عمل کرنے سے معاشرہ جھوٹی افواہوں، بدگمانی، کردارکشی اور ناانصافی کے نقصانات سے محفوظ رہتا ہے۔',
      'دورِ جدید میں کسی پیغام، تصویر یا کلپ کو آگے بھیجنے سے پہلے مستند ماخذ کی تصدیق کرنا عین قرآنی ادب ہے۔',
    ],
    selfCheck: ['تحقیقِ خبر کا واضح مفہوم موجود ہے۔', 'بلا تحقیق تشہیر کے معاشرتی نقصانات بیان ہیں۔', 'مستند مفہوم تک محدود اور سادہ اردو استعمال کی گئی ہے۔'],
  }],
};

// ── 3. Glossary (+14) & Formulas (+14) ───────────────────────────────────────
export const X7_GLOSSARY: Term[] = [
  { s: 'CS', t: 'Polymorphism', d: 'Ability of a common interface or virtual function call to dispatch behaviour specific to the runtime object type.' },
  { s: 'CS', t: 'Cardinality', d: 'Numerical multiplicity of an ER relationship (1:1, 1:N, or M:N) between two entities.' },
  { s: 'CS', t: 'Deadlock', d: 'State where two or more processes wait indefinitely for resources locked by one another.' },
  { s: 'PHY', t: 'Binding energy', d: 'Minimum energy required to split an atomic nucleus completely into its separate nucleons (Δm·c²).' },
  { s: 'PHY', t: 'Dielectric constant', d: 'Relative permittivity (εr = C_med / C_vac) measuring how an insulator increases capacitance and weakens internal electric field.' },
  { s: 'PHY', t: 'Resonant frequency', d: 'AC frequency f₀ = 1/(2π√(LC)) where inductive and capacitive reactances cancel (XL = XC), maximising series RLC current.' },
  { s: 'MATH', t: 'Inflection point', d: 'Point on a smooth curve where concavity changes from concave upward to concave downward (or vice versa).' },
  { s: 'MATH', t: 'Unit vector', d: 'A vector of magnitude 1 pointing in a given direction: û = u / |u|.' },
  { s: 'MATH', t: 'Directrix', d: 'Fixed reference line paired with a focus whose distance ratio defines a conic section (PF / PM = e).' },
  { s: 'ENG', t: 'Oxymoron', d: 'Concise figure of speech pairing contradictory terms for effect (e.g., “deafening silence”, “open secret”).' },
  { s: 'ENG', t: 'Syntax', d: 'Set of grammatical rules governing how words and phrases combine into clear clauses and sentences.' },
  { s: 'ENG', t: 'Periodic sentence', d: 'Sentence withholding its main independent clause until the end to build emphasis.' },
  { s: 'PAK', t: 'Devolution', d: 'Transfer of administrative, legislative, and fiscal powers from central authority to provincial or local tiers.' },
  { s: 'PAK', t: 'Alluvial soil', d: 'Fertile silt and mineral sediment deposited across river floodplains such as the Indus Plains.' },
];

export const X7_FORMULAS: Formula[] = [
  { s: 'Physics', t: 'Modern & Nuclear', n: 'de Broglie wavelength', e: 'λ = h / (mv)' },
  { s: 'Physics', t: 'Modern & Nuclear', n: 'Pair production threshold photon', e: 'hf_min = 2m_e c² ≈ 1.022 MeV' },
  { s: 'Physics', t: 'AC Circuits', n: 'RLC Series Resonance frequency', e: 'f₀ = 1 / (2π √(LC))' },
  { s: 'Physics', t: 'AC Circuits', n: 'Power factor of AC circuit', e: 'cos φ = R / Z' },
  { s: 'Physics', t: 'Electromagnetism', n: 'Force on moving charge', e: 'F = q(v × B) = qvB sin θ' },
  { s: 'Math', t: 'Integration', n: 'Area under curve [a, b]', e: 'A = ∫_a^b y dx' },
  { s: 'Math', t: 'Integration', n: 'Secant squared integral', e: '∫ sec²(x) dx = tan(x) + C' },
  { s: 'Math', t: 'Conic Sections', n: 'Hyperbola standard equation', e: 'x²/a² − y²/b² = 1' },
  { s: 'Math', t: 'Vectors', n: 'Magnitude of 3D vector', e: '|r| = √(x² + y² + z²)' },
  { s: 'Math', t: 'Vectors', n: 'Projection of a onto b', e: 'proj_b(a) = (a · b) / |b|' },
  { s: 'CS', t: 'Complexity', n: 'Binary search max steps', e: 'T(n) = ⌈log₂(n + 1)⌉' },
  { s: 'CS', t: 'Data & Storage', n: 'Two’s complement signed range (n bits)', e: '[−2^(n−1), 2^(n−1) − 1]' },
  { s: 'CS', t: 'Networking', n: 'Usable IPv4 hosts in /p subnet', e: 'H = 2^(32 − p) − 2 (for p ≤ 30)' },
  { s: 'CS', t: 'Boolean Logic', n: 'Number of rows in n-input truth table', e: 'R = 2ⁿ' },
];

// ── 4. Books (+10) & Careers (+6) ────────────────────────────────────────────
export const X7_BOOKS: Book[] = [
  { id: 'clean-architecture', title: 'Clean Architecture', author: 'Robert C. Martin', year: 2017, cat: 'Computing & Tech', level: 'Deep', blurb: 'Separating business rules from UI, databases and frameworks so software stays adaptable.', summary: 'Explains why good software keeps domain rules independent of storage engines and UI chrome, using boundary interfaces and dependency inversion.', ideas: ['Depend toward stable core policies, never brittle UI details.', 'Good architecture defers premature database or vendor lock-in.', 'Boundaries keep small projects easy to test and swap.'], takeaway: 'Separate your data calculations from UI rendering code in your next Python/JS project.', fit: 'Sharpens software design thinking alongside ICS OOP.' },
  { id: 'the-innovators', title: 'The Innovators', author: 'Walter Isaacson', year: 2014, cat: 'Computing & Tech', level: 'Medium', blurb: 'How collaborative teams from Ada Lovelace to Grace Hopper & Berners-Lee built the digital age.', summary: 'Chronicles transistors, microchips, software compilers, packet switching and the World Wide Web as team achievements combining theory and engineering.', ideas: ['Breakthroughs blend mathematical vision with hands-on building.', 'Diverse collaborations outperform lone stereotypes.', 'Open protocols (TCP/IP, HTTP) unlocked global innovation.'], takeaway: 'Pair coding practice with learning the historical “why” behind compilers and networks.', fit: 'Rich background for ICS History & Pioneers questions.' },
  { id: 'bal-e-jibril', title: 'Bal-e-Jibril (Gabriel’s Wing)', author: 'Allama Muhammad Iqbal', year: 1935, cat: 'Literature', level: 'Deep', blurb: 'Peak of Iqbal’s Urdu ghazals and poems exploring spiritual courage, khudi and action.', summary: 'Contains some of Iqbal’s finest Urdu verses including Masjid-e-Qurtaba and prayers on dynamic faith, inner renewal and purposeful struggle.', ideas: ['Art and poetry reach depth when rooted in sincere conviction.', 'Courageous effort transforms destiny rather than passive fatalism.'], takeaway: 'Read Masjid-e-Qurtaba excerpts carefully with vocabulary footnotes.', fit: 'Enriches HSSC Urdu literary appreciation and Iqbal studies.', free: 'Iqbal Academy / Rekhta' },
  { id: 'algorithms-clrs', title: 'Algorithms Unlocked', author: 'Thomas H. Cormen', year: 2013, cat: 'Computing & Tech', level: 'Medium', blurb: 'Accessible tour of searching, sorting, shortest paths and public-key cryptography.', summary: 'Co-author of the famous CLRS textbook explains how algorithms solve everyday computational problems without heavy formal proofs.', ideas: ['Sorting and divide-and-conquer speed up searching exponentially.', 'Graph shortest paths underpin maps and packet routing.', 'RSA relies on modular arithmetic and prime difficulty.'], takeaway: 'Trace merge sort on an 8-element list to see O(n log n) splitting live.', fit: 'Connects CS algorithms directly to Network & Crypto tools.' },
  { id: 'six-easy-pieces', title: 'Six Easy Pieces', author: 'Richard P. Feynman', year: 1995, cat: 'Science & Math', level: 'Easy', blurb: 'Feynman’s clearest lectures on atoms, conservation of energy, gravity and quantum behaviour.', summary: 'Distils six foundational Caltech lectures into intuitive physical pictures free from needless calculus barriers.', ideas: ['Energy conservation behaves like counting indestructible blocks.', 'Atoms explain heat, pressure and phase changes mechanically.', 'Quantum interference defies classical intuition yet obeys exact rules.'], takeaway: 'Explain how thermal expansion works using vibrating atoms in 2 sentences.', fit: 'Supports Physics fundamentals and clear conceptual writing.' },
  { id: 'joy-of-x', title: 'The Joy of x', author: 'Steven Strogatz', year: 2012, cat: 'Science & Math', level: 'Easy', blurb: 'Guided tour from arithmetic and Pythagoras to vectors, calculus and infinity.', summary: 'Short engaging essays showing how algebra, sine waves, derivatives and Bayes’ theorem illuminate everyday nature and engineering.', ideas: ['Math translates hidden patterns into portable formulas.', 'Calculus breaks curved motion into linear local pieces.'], takeaway: 'See derivatives as zoomed-in straight lines next time you sketch a tangent.', fit: 'Motivates HSSC-II Calculus & Conics chapters.' },
  { id: 'pakistan-hard-country', title: 'Pakistan: A Hard Country', author: 'Anatol Lieven', year: 2011, cat: 'Society & History', level: 'Deep', blurb: 'Analytical portrait of Pakistan’s institutions, geography, society and resilience.', summary: 'Examines Pakistan’s provinces, Indus basin society, state structures, kinship networks and infrastructure challenges objectively.', ideas: ['Geography and irrigation deeply shaped Pakistan’s settlements.', 'Understanding local institutions explains both strengths and reforms needed.'], takeaway: 'Cross-check historical & economic claims with primary PBS/Constitution sources.', fit: 'Broadens Pakistan Studies analytical essay perspectives.' },
  { id: 'factfulness', title: 'Factfulness', author: 'Hans Rosling', year: 2018, cat: 'Mindset & Habits', level: 'Easy', blurb: 'Ten cognitive instincts that distort how we read world data—and how to cure them.', summary: 'Shows why educated audiences often miss global trends on literacy, health and energy unless they compare proportions, rates of change and divided scales.', ideas: ['Avoid the “gap instinct” — most societies cluster in the middle.', 'Check trends over decades, not scary single headlines.', 'Divide big absolute numbers by population before judging.'], takeaway: 'Practise checking denominators whenever reading news statistics.', fit: 'Pairs with NOVA’s General Knowledge & Live Earth.' },
  { id: 'digital-minimalism', title: 'Digital Minimalism', author: 'Cal Newport', year: 2019, cat: 'Mindset & Habits', level: 'Easy', blurb: 'Choosing high-value offline craft and intentional tech use over compulsive scrolling.', summary: 'Proposes a practical declutter and reintroduction philosophy: keep tools that strongly serve core goals and ditch infinite feeds that fragment attention.', ideas: ['Low-friction feeds steal deep leisure and study hours.', 'Replace passive scrolling with structured hobbies or real conversations.'], takeaway: 'Try a 2-hour phone-free study block daily during exam season.', fit: 'Reinforces Pomodoro & Study mode discipline.' },
  { id: 'riyad-salihin-study', title: 'Adab al-Mufrad (Book of Manners)', author: 'Imam Muhammad ibn Ismail al-Bukhari', year: 865, cat: 'Faith & Philosophy', level: 'Medium', blurb: 'Classic collection of Prophetic narrations focused exclusively on manners, parents, neighbours & speech.', summary: 'Curated by Imam al-Bukhari, covering gratitude to parents, gentle speech, fulfilling promises, mercy to animals and avoiding backbiting.', ideas: ['Excellence in worship shows in how kindly you treat family and neighbours.', 'Restraint of tongue and sincere truthfulness build societal trust.'], takeaway: 'Pick one Hadith narration per week to practise concretely at home.', fit: 'Complements Faith Hub & Ethics scenarios cleanly.', free: 'Sunnah.com (Adab al-Mufrad)' },
];

export const X7_CAREERS: Career[] = [
  { id: 'quantum-eng', title: 'Quantum Information Researcher', tags: ['research', 'hardware', 'data'], what: 'Explore qubits, error-correction codes and quantum simulation algorithms across physics and CS.', skills: ['Linear algebra & complex vectors', 'Modern Physics & optics', 'Python simulation (Qiskit/NumPy)'], path: ['BS Physics / CS with Math honours', 'MS / PhD Research track', 'Research lab or hardware R&D'], prepNow: ['Master matrices, complex numbers & wave superposition cleanly'], tests: ['NET', 'PIEAS Test', 'QAU Entry'] },
  { id: 'renewable-eng', title: 'Renewable Energy & Smart-Grid Engineer', tags: ['hardware', 'build', 'research'], what: 'Design solar PV plants, battery storage inverters and micro-grid load balancing systems.', skills: ['AC circuits & transformers', 'Thermodynamics & solar geometry', 'SCADA / telemetry data'], path: ['BE Electrical / Energy Systems', 'Power systems & inverter design labs', 'Energy utility or solar EPC'], prepNow: ['Master AC power factor, transformers and electrostatics'], tests: ['NET', 'ECAT', 'NED Test'] },
  { id: 'gis-dev', title: 'Geospatial & Remote Sensing Developer', tags: ['data', 'build', 'research'], what: 'Analyse satellite imagery, flood maps, urban growth and route networks using GIS and Python.', skills: ['Spherical trigonometry & projections', 'Python spatial data', 'Databases & raster maps'], path: ['BS CS / Geomatics / Remote Sensing', 'Mapping & QGIS projects', 'Climate, agriculture or urban GIS teams'], prepNow: ['Practise coordinate geometry & map distance tools'], tests: ['NET', 'PU Test', 'NUST IGIS'] },
  { id: 'compiler-eng', title: 'Compiler & Systems Language Engineer', tags: ['build', 'research'], what: 'Build parsers, optimisers and runtime engines powering C++, Rust, Python and WebAssembly.', skills: ['Grammars, trees & automata', 'Memory models & pointers', 'CPU architecture'], path: ['BS Computer Science', 'Write tiny interpreters or bytecode VMs', 'Systems & developer tooling teams'], prepNow: ['Strengthen C++ pointers, recursion & Python interpreter logic'], tests: ['FAST Entry', 'NET', 'LUMS LCAT'] },
  { id: 'cloud-sec', title: 'Cloud Security Architect', tags: ['secure', 'build'], what: 'Harden IAM policies, TLS encryption, zero-trust VPCs and container supply chains at scale.', skills: ['Networking, CIDR & DNS', 'Public-key cryptography', 'Threat modelling & auditing'], path: ['BS Cyber Security / CS', 'Linux + network security labs', 'Security engineering role'], prepNow: ['Practise subnetting, ports, HTTPS/XSS & PECA literacy in NOVA'], tests: ['AIR CBT', 'NET', 'FAST Entry'] },
  { id: 'tech-pm', title: 'Technical Product Manager', tags: ['business', 'people', 'design'], what: 'Align user pain points, engineering feasibility and measurable product releases.', skills: ['Structured user interviews', 'Data literacy & SQL', 'Clear technical writing'], path: ['BS CS / SE or Business+Tech', 'Lead campus hackathon team', 'Associate PM / Product Analyst'], prepNow: ['Develop both coding fluency and concise essay/report writing'], tests: ['IBA Test', 'LUMS LCAT', 'NET'] },
];

// ── 5. Timeline Events (+12) ─────────────────────────────────────────────────
export const X7_EVENTS: Ev[] = [
  { y: 1949, when: '12 Mar 1949', t: 'Objectives Resolution passed', d: 'First Constituent Assembly adopted constitutional guiding principles later integrated as Article 2A.', track: 'State & Constitution' },
  { y: 1976, when: '1976', t: 'Tarbela Dam commissioned', d: 'World’s largest earth-filled dam by structural volume completed on the Indus River for irrigation & power.', track: 'State & Constitution' },
  { y: 1978, when: '1978', t: 'Karakoram Highway opened', d: 'Paved high-altitude friendship highway connecting Hassan Abdal through Khunjerab Pass to Xinjiang.', track: 'State & Constitution' },
  { y: 2024, when: 'May 2024', t: 'iCube-Qamar lunar cubesat', d: 'Pakistan’s student-and-SUPARCO-built lunar satellite orbited the Moon aboard Chang’e-6.', track: 'Science & Computing' },
  { y: 1950, when: '1950', t: 'Turing Test proposed', d: 'Alan Turing’s “Computing Machinery and Intelligence” paper framed machine intelligence testing.', track: 'Science & Computing' },
  { y: 1983, when: '1983', t: 'DNS & TCP/IP Internet cutover', d: 'ARPANET adopted TCP/IP and Paul Mockapetris designed the Domain Name System.', track: 'Science & Computing' },
  { y: 1991, when: '1991', t: 'Linux & Python 0.9.0 released', d: 'Linus Torvalds shared the Linux kernel and Guido van Rossum published early Python.', track: 'Science & Computing' },
  { y: 1916, when: 'Dec 1916', t: 'Lucknow Pact signed', d: 'Joint constitutional agreement between All-India Muslim League and Congress championed by Jinnah.', track: 'Pakistan Movement' },
  { y: 1935, when: '1935', t: 'Government of India Act 1935', d: 'Introduced provincial autonomy and served as an interim constitutional framework after 1947.', track: 'Pakistan Movement' },
  { y: 990, when: 'c. 990 CE', t: 'Al-Biruni measures Earth’s radius', d: 'At Nandana Fort (Punjab, Pakistan), Abu Rayhan al-Biruni used mountain trigonometry to estimate Earth’s radius accurately.', track: 'Islamic History' },
  { y: 1025, when: '1025 CE', t: 'Ibn Sina completes Canon of Medicine', d: 'Al-Qanun fi al-Tibb served for centuries as an authoritative medical encyclopaedia.', track: 'Islamic History' },
  { y: 1126, when: '1126–1198 CE', t: 'Era of Ibn Rushd (Averroes)', d: 'Andalusian polymath and jurist whose philosophical commentaries bridged Islamic and European scholarship.', track: 'Islamic History' },
];

// ── 6. Facts (+20), Quotes (+12) & Riddles (+12) ─────────────────────────────
export const X7_FACTS: Fact[] = [
  { id: 'xf7-1', topic: 'History', text: 'Around 1020 CE, scholar Al-Biruni used an astrolabe atop a mountain near Nandana (Jhelum district, Pakistan) to compute Earth’s radius within ~1% of the modern value.' },
  { id: 'xf7-2', topic: 'Space', text: 'Neutron stars pack more than the Sun’s mass into a sphere roughly 20 km wide—a teaspoon of their matter would weigh hundreds of millions of tonnes.' },
  { id: 'xf7-3', topic: 'Computing', text: 'A single-bit parity check detects any odd number of flipped bits in memory transmission, while Hamming codes can both detect and correct single-bit errors.' },
  { id: 'xf7-4', topic: 'Math', text: 'Euler’s identity e^(iπ) + 1 = 0 connects five fundamental constants (0, 1, e, i, π) in one short equation.' },
  { id: 'xf7-5', topic: 'Science', text: 'Pure liquid water reaches its maximum density near 4 °C, which is why ice floats and lakes freeze from top down instead of bottom up.' },
  { id: 'xf7-6', topic: 'Body & Mind', text: 'Spacing revision sessions across days triggers protein synthesis strengthening synapses far better than repeating the same chapter ten times in one night.' },
  { id: 'xf7-7', topic: 'Nature', text: 'Deodar cedar resin naturally repels wood-boring insects, allowing historic mountain timber beams in Swat and Chitral to endure for centuries.' },
  { id: 'xf7-8', topic: 'Computing', text: 'UTF-8 encodes standard ASCII in one byte cleanly so English text remains backward-compatible while still supporting Urdu, Arabic and emoji seamlessly.' },
  { id: 'xf7-9', topic: 'Space', text: 'GPS satellites carry atomic clocks adjusted for both special relativity (speed slowing clocks) and general relativity (weaker gravity speeding clocks).' },
  { id: 'xf7-10', topic: 'Math', text: 'In any group of just 23 random people, the probability that at least two share a birthday exceeds 50% (pigeonhole complement intuition).' },
  { id: 'xf7-11', topic: 'Science', text: 'Supercooled clouds contain liquid water droplets well below 0 °C until dust or ice crystals nucleate rapid snowflake formation.' },
  { id: 'xf7-12', topic: 'History', text: 'Mohenjo-daro’s Great Bath (c. 2500 BCE) featured finely fitted baked bricks sealed with natural bitumen waterproofing and covered street drains.' },
  { id: 'xf7-13', topic: 'Body & Mind', text: 'Reading aloud or testing yourself out loud forces deeper motor + auditory encoding than silent skimming (“production effect”).' },
  { id: 'xf7-14', topic: 'Nature', text: 'Arctic terns migrate from polar Arctic breeding grounds to Antarctic pack ice and back annually—the longest seasonal migration of any bird (~70,000 km).' },
  { id: 'xf7-15', topic: 'Computing', text: 'Hash functions like SHA-256 produce the same 256-bit digest every time for identical input, yet flipping one character transforms roughly half the output bits.' },
  { id: 'xf7-16', topic: 'Math', text: 'The sum of the first n odd integers always equals n²: 1+3=4, 1+3+5=9, 1+3+5+7=16.' },
  { id: 'xf7-17', topic: 'Science', text: 'Optical fibres guide laser pulses via total internal reflection whenever light hits the glass–cladding boundary above the critical angle.' },
  { id: 'xf7-18', topic: 'Space', text: 'Olympus Mons on Mars rises nearly 22 km high—roughly two and a half times the elevation of Mount Everest.' },
  { id: 'xf7-19', topic: 'Nature', text: 'Nitrogen makes up about 78% of dry Earth air, yet plants need soil bacteria or lightning to fix N₂ into usable nitrates.' },
  { id: 'xf7-20', topic: 'History', text: 'The Lahore Fort and Shalamar Gardens showcase hydraulic terracotta siphon conduits that ran multi-level fountains solely by gravity.' },
];

export const X7_QUOTES: Quote[] = [
  { id: 'xq7-1', theme: 'Learning', text: 'Tell me and I forget, teach me and I remember, involve me and I solve.', by: 'Educational proverb' },
  { id: 'xq7-2', theme: 'Effort', text: 'Success is the quiet sum of small honest efforts repeated day in and day out.', by: 'Robert Collier (theme)' },
  { id: 'xq7-3', theme: 'Wisdom', text: 'Measure thrice before cutting once; understand the question before grabbing a formula.', by: 'Engineering maxim' },
  { id: 'xq7-4', theme: 'Focus', text: 'Starve your distractions and feed your one next meaningful task.', by: 'Study Focus Principle' },
  { id: 'xq7-5', theme: 'Courage', text: 'Fear fades the moment you break a giant syllabus into Tuesday’s two chapters.', by: 'Exam Readiness Principle' },
  { id: 'xq7-6', theme: 'Learning', text: 'Every expert was once a confused beginner who refused to close the notebook.', by: 'NOVA Study Maxims' },
  { id: 'xq7-7', theme: 'Effort', text: 'Discipline turns intimidating three-hour exams into routine forty-minute sprints.', by: 'ICS Prep Principle' },
  { id: 'xq7-8', theme: 'Wisdom', text: 'Seek truth with humility; verify every claim before repeating it as fact.', by: 'Scholarly Adab Maxim' },
  { id: 'xq7-9', theme: 'Focus', text: 'One hour of deep distraction-free work beats four hours with a buzzing phone.', by: 'Deep Study Principle' },
  { id: 'xq7-10', theme: 'Courage', text: 'Do not wait for motivation to start solving; action usually sparks motivation within five minutes.', by: 'Behavioural Habit Rule' },
  { id: 'xq7-11', theme: 'Learning', text: 'Write your own solution cleanly—if you cannot explain a step simply, review that step.', by: 'Richard Feynman (theme)' },
  { id: 'xq7-12', theme: 'Wisdom', text: 'Kindness and integrity endure long after grades and headlines fade.', by: 'Character Principle' },
];

export const X7_RIDDLES: Riddle[] = [
  { id: 'r-x7-w1', kind: 'Word', q: 'The more you remove from me, the bigger I get. What am I?', a: 'A hole', hint: 'Digging removes dirt.', why: 'Removing soil expands the size of the hole.' },
  { id: 'r-x7-w2', kind: 'Word', q: 'I follow you everywhere in sunlight yet vanish completely in total darkness. What am I?', a: 'Your shadow', hint: 'Check behind you near a streetlamp.', why: 'Opaque bodies block directional light to cast a shadow.' },
  { id: 'r-x7-w3', kind: 'Word', q: 'Which English word is always spelled incorrectly in every single dictionary?', a: 'Incorrectly', hint: 'Read the question literally!', why: 'The word “incorrectly” is literally spelled I-N-C-O-R-R-E-C-T-L-Y.' },
  { id: 'r-x7-w4', kind: 'Word', q: 'I have keys that open no doors, space with no rooms, and let you enter without walking inside. What am I?', a: 'A keyboard', hint: 'You may be typing on one right now.', why: 'Keyboards have Shift/Enter keys and a Spacebar.' },
  { id: 'r-x7-m1', kind: 'Math & Logic', q: 'Three light bulbs are inside a closed room; three switches are outside. Entering once, how can you tell which switch controls which bulb?', a: 'Turn 1 on for 5 min then off, turn 2 on, enter and touch the warm bulb', hint: 'Incandescent bulbs emit heat as well as light.', why: 'Lit = Switch 2; Unlit + warm = Switch 1; Unlit + cold = Switch 3.' },
  { id: 'r-x7-m2', kind: 'Math & Logic', q: 'What single digit appears most frequently between integers 1 and 1,000 inclusive?', a: '1 (appears 301 times)', hint: '1 through 999 treats 1–9 equally; look at 1,000.', why: 'Digits 1–9 each appear 300 times across 000–999, and 1,000 adds an extra 1.' },
  { id: 'r-x7-m3', kind: 'Math & Logic', q: 'What is half of 2 + 2?', a: '3 (half of 2 is 1, plus 2 = 3; or 2 if parenthesised)', hint: 'Watch operator precedence carefully!', why: '(½ × 2) + 2 = 1 + 2 = 3 by standard order of operations.' },
  { id: 'r-x7-m4', kind: 'Math & Logic', q: 'A clock reads 3:15. What is the acute angle between the hour and minute hands?', a: '7.5°', hint: 'Remember the hour hand moves 0.5° every minute!', why: 'At 3:15, minute hand is at 90°, hour hand is at 90° + 15×0.5° = 97.5° → diff 7.5°.' },
  { id: 'r-x7-c1', kind: 'Computer Science', q: 'In binary, how fast do you multiply any unsigned integer by 8?', a: 'Left shift by 3 bits (<< 3)', hint: 'Each left bit shift multiplies by 2.', why: 'Shifting left 3 times multiplies by 2³ = 8.' },
  { id: 'r-x7-c2', kind: 'Computer Science', q: 'Which port do SSH and SFTP share by default?', a: 'Port 22', hint: 'Think encrypted terminal login.', why: 'SSH, SCP and SFTP tunnel over TCP port 22 by default.' },
  { id: 'r-x7-c3', kind: 'Computer Science', q: 'I sit at the bottom of SQL’s execution order, sorting rows right after SELECT runs. Who am I?', a: 'ORDER BY', hint: 'Use ASC or DESC with me.', why: 'ORDER BY sorts the final projected result set.' },
  { id: 'r-x7-c4', kind: 'Computer Science', q: 'What logic gate outputs 1 ONLY when its two inputs are different (0,1 or 1,0)?', a: 'XOR (Exclusive OR)', hint: 'Essential in half-adders for the Sum bit.', why: 'XOR returns True exclusively when inputs differ (A ⊕ B).' },
];

// ── 7. General Knowledge (+10 Items, +10 Capitals, +12 MCQs) ─────────────────
export const X7_GK_ITEMS: GkEntry[] = [
  { id: 'pk-minerals-energy', cat: 'Pakistan GK', q: 'Key mineral reserves & thermal/hydel belts of Pakistan', a: 'Khewra Salt Mine (world’s 2nd largest rock-salt reserve, Jhelum); Thar Coalfield (large lignite reserves in Sindh); Reko Diq & Saindak (copper/gold, Chagai); Sui Gas Field (Balochistan); Neelum–Jhelum & Mangla hydel power.', examTip: 'Match Sui → Balochistan (discovered 1952), Khewra → Salt Range (Punjab), Saindak/Reko Diq → Chagai District.', tags: ['khewra', 'thar', 'sui', 'minerals'] },
  { id: 'pk-national-symbols', cat: 'Pakistan GK', q: 'Complete list of Pakistan’s national symbols', a: 'Animal: Markhor; Bird: Chukar Partridge; Aquatic Mammal: Indus River Dolphin; Flower: Jasmine (Chambeli); Tree: Deodar Cedar; Fruit: Mango (summer) / Guava (winter); Sport: Field Hockey; Poem/Anthem composer: Hafeez Jalandhari (lyrics) & Ahmad G. Chagla (tune).', examTip: 'Frequently tested pair: Anthem lyrics → Hafeez Jalandhari; National Tree → Deodar; National Mammal → Indus Dolphin.', tags: ['symbols', 'anthem', 'markhor', 'jasmine'] },
  { id: 'wg-islands-peninsulas', cat: 'World Geography', q: 'Largest islands and major peninsulas of the world', a: 'Largest non-continental island: Greenland (~2.16M km²), followed by New Guinea, Borneo, Madagascar, and Baffin Island. Largest peninsula: Arabian Peninsula (~3.2M km²). Largest archipelago nation: Indonesia (>17,000 islands).', examTip: 'Greenland is geographically in North America while politically autonomous under Denmark.', tags: ['greenland', 'arabian peninsula', 'indonesia', 'islands'] },
  { id: 'wg-latitude-zones', cat: 'World Geography', q: 'Equator, Tropics of Cancer & Capricorn, and Prime Meridian trivia', a: 'Equator (0°) divides Northern & Southern Hemispheres (runs near Singapore/Kenya/Ecuador/Brazil). Tropic of Cancer (~23.5°N) passes near Pakistan’s southern Arabian Sea latitude; Tropic of Capricorn (~23.5°S) crosses Australia, Brazil & South Africa. Prime Meridian (0°) passes through Greenwich, London.', examTip: 'Pakistan lies roughly between 23.7°N and 37.1°N—entirely north of the Tropic of Cancer except southern coastal waters.', tags: ['equator', 'tropic', 'prime meridian', 'latitude'] },
  { id: 'org-commonwealth-oecd', cat: 'Organisations', q: 'Commonwealth, IMF, World Bank, NATO & OIC essentials', a: 'Commonwealth (56 mostly former British territories; Pakistan is a member; HQ London); OIC (57 Muslim-majority nations; HQ Jeddah); SAARC (8 South Asian countries; HQ Kathmandu); SCO (Shanghai Cooperation Org; Pakistan & India joined full membership 2017; HQ Beijing).', examTip: 'Pakistan joined SCO as a full member in June 2017 at Astana and hosts regional initiatives across ECO & SAARC.', tags: ['sco', 'saarc', 'oic', 'commonwealth'] },
  { id: 'sci-noble-constants', cat: 'Science & Space', q: 'Must-know universal physical & chemistry constants', a: 'Speed of light c ≈ 3.00 × 10⁸ m/s; Planck’s constant h ≈ 6.63 × 10⁻³⁴ J·s; Elementary charge e ≈ 1.602 × 10⁻¹⁹ C; Boltzmann k ≈ 1.38 × 10⁻²³ J/K; Avogadro Nₐ ≈ 6.022 × 10²³ mol⁻¹; Universal gas constant R ≈ 8.314 J/(mol·K).', examTip: 'Remember μ₀ = 4π × 10⁻⁷ T·m/A and 1/(4πε₀) ≈ 9 × 10⁹ N·m²/C².', tags: ['constants', 'physics', 'c', 'planck'] },
  { id: 'sci-solar-records', cat: 'Science & Space', q: 'Solar System planetary extremes', a: 'Closest planet: Mercury. Hottest surface: Venus (~465 °C greenhouse). Largest planet & most massive: Jupiter (Great Red Spot). Most moons currently catalogued: Saturn (also famous rings). Sideways 98° axial tilt: Uranus. Fastest winds: Neptune.', examTip: 'Do NOT pick Mercury as hottest — Venus has a dense CO₂ greenhouse atmosphere making it hottest.', tags: ['planets', 'venus', 'jupiter', 'saturn'] },
  { id: 'his-world-wars-un', cat: 'History & Milestones', q: 'World War dates, UN Charter (1945) & Cold War milestones', a: 'WWI: 1914–1918 (Treaty of Versailles 1919). WWII: 1939–1945. UN Charter signed 26 June 1945 in San Francisco; entered into force 24 Oct 1945 (UN Day); Pakistan joined UN on 30 Sept 1947. Berlin Wall fell 9 Nov 1989.', examTip: 'Pakistan joined the United Nations on 30 September 1947; 24 October is UN Day.', tags: ['un', '1945', '1947', 'history'] },
  { id: 'his-internet-web', cat: 'History & Milestones', q: 'Milestones of the modern Internet & open-source computing', a: '1969: ARPANET 4 nodes; 1983: TCP/IP & DNS; 1989: Tim Berners-Lee proposes WWW at CERN; 1991: Linux kernel & HTTP/HTML open; 1998: Google; 2001: Wikipedia launched; 2004: Facebook; 2009: Bitcoin genesis block.', examTip: 'Know the difference: Internet = global packet network (TCP/IP); World Wide Web = hypertext documents over HTTP/HTTPS.', tags: ['internet', 'www', 'tcp/ip', 'linux'] },
  { id: 'rec-sports-olympics', cat: 'Honours & Records', q: 'Pakistan’s Olympic Golds & Cricket World Cup milestones', a: 'Pakistan won Olympic Field Hockey Gold Medals in 1960 (Rome), 1968 (Mexico City), and 1984 (Los Angeles), plus Arshad Nadeem’s historic Javelin Gold at Paris 2024 (Olympic record 92.97 m). Cricket: 1992 ODI World Cup (Melbourne under Imran Khan), 2009 ICC T20 World Cup (Lord’s), 2017 Champions Trophy (Oval).', examTip: 'Arshad Nadeem won Pakistan’s first individual Olympic Gold medal in Paris 2024 with a 92.97 m throw!', tags: ['olympics', 'arshad nadeem', 'hockey', 'cricket'] },
];

export const X7_GK_CAPITALS: GkCapital[] = [
  { country: 'Palestine', capital: 'East Jerusalem (proclaimed)', currency: 'JOD / ILS / EGP used', region: 'Middle East', note: 'Administrative seat in Ramallah; UN observer state since 2012' },
  { country: 'Sweden', capital: 'Stockholm', currency: 'Swedish Krona (SEK)', region: 'Europe', note: 'Awards 5 of the 6 Nobel Prizes across its 14 islands' },
  { country: 'Greece', capital: 'Athens', currency: 'Euro (EUR)', region: 'Europe', note: 'Birthplace of classical democracy and ancient Olympic Games' },
  { country: 'Portugal', capital: 'Lisbon', currency: 'Euro (EUR)', region: 'Europe', note: 'Westernmost country of mainland Europe on the Atlantic' },
  { country: 'Vietnam', capital: 'Hanoi', currency: 'Vietnamese Dong (VND)', region: 'Asia', note: 'Ho Chi Minh City is largest commercial hub; Hanoi is capital' },
  { country: 'Thailand', capital: 'Bangkok', currency: 'Thai Baht (THB)', region: 'Asia', note: 'Known locally as Krung Thep; major ASEAN logistics hub' },
  { country: 'Iraq', capital: 'Baghdad', currency: 'Iraqi Dinar (IQD)', region: 'Middle East', note: 'Built beside the Tigris River; historic House of Wisdom' },
  { country: 'Azerbaijan', capital: 'Baku', currency: 'Azerbaijani Manat (AZN)', region: 'Asia', note: 'On the Caspian Sea; member of ECO & OIC' },
  { country: 'Uzbekistan', capital: 'Tashkent', currency: 'Uzbekistani Som (UZS)', region: 'Asia', note: 'Home to Samarkand & Bukhara Silk Road centres' },
  { country: 'Mexico', capital: 'Mexico City', currency: 'Mexican Peso (MXN)', region: 'Americas', note: 'Largest Spanish-speaking city in the world' },
];

export const X7_GK_MCQS: GkMcq[] = [
  { cat: 'Pakistan GK', q: 'Who composed the lyrics of Pakistan’s national anthem “Pak Sarzameen”?', o: ['Allama Iqbal', 'Hafeez Jalandhari', 'Faiz Ahmad Faiz', 'Josh Malihabadi'], a: 1, why: 'Abu Al-Asar Hafeez Jalandhari wrote the lyrics in 1952, set to the tune composed earlier by Ahmad G. Chagla.' },
  { cat: 'Pakistan GK', q: 'On what exact date did Pakistan become a member of the United Nations?', o: ['14 August 1947', '30 September 1947', '24 October 1947', '11 September 1948'], a: 1, why: 'Pakistan joined the United Nations as its 57th member on 30 September 1947.' },
  { cat: 'Pakistan GK', q: 'Which district in Balochistan hosts the Reko Diq and Saindak copper–gold deposits?', o: ['Ziarat', 'Gwadar', 'Chagai', 'Khuzdar'], a: 2, why: 'Both Reko Diq and Saindak are located in Chagai District of western Balochistan.' },
  { cat: 'World Geography', q: 'Which is the largest peninsula on Earth by surface area?', o: ['Iberian Peninsula', 'Arabian Peninsula', 'Malay Peninsula', 'Scandinavian Peninsula'], a: 1, why: 'The Arabian Peninsula covers roughly 3.2 million km², making it Earth’s largest peninsula.' },
  { cat: 'World Geography', q: 'Which country contains the largest number of islands (over 17,000) forming an archipelago nation?', o: ['Philippines', 'Japan', 'Indonesia', 'United Kingdom'], a: 2, why: 'Indonesia spans more than 17,000 equatorial islands across Southeast Asia.' },
  { cat: 'Organisations', q: 'In which city is the headquarters of the Organisation of Islamic Cooperation (OIC) located?', o: ['Riyadh', 'Jeddah', 'Cairo', 'Ankara'], a: 1, why: 'The OIC General Secretariat is permanently headquartered in Jeddah, Saudi Arabia.' },
  { cat: 'Organisations', q: 'When did Pakistan formally become a full member of the Shanghai Cooperation Organisation (SCO)?', o: ['2005', '2011', '2017', '2021'], a: 2, why: 'Pakistan became a full SCO member at the Astana Summit in June 2017.' },
  { cat: 'Science & Space', q: 'Which planet in our Solar System has the highest average surface temperature due to a dense CO₂ greenhouse effect?', o: ['Mercury', 'Venus', 'Mars', 'Jupiter'], a: 1, why: 'Venus averages ~465 °C despite being farther from the Sun than Mercury because of its thick CO₂ atmosphere.' },
  { cat: 'Science & Space', q: 'What phenomenon enables optical fibres to transmit light pulses around gentle bends with minimal signal leakage?', o: ['Diffraction', 'Polarisation', 'Total internal reflection', 'Doppler shift'], a: 2, why: 'Light entering a higher-index core hits the lower-index cladding above the critical angle and undergoes total internal reflection.' },
  { cat: 'History & Milestones', q: 'Which Muslim scientist estimated Earth’s radius accurately using astrolabe trigonometry at Nandana Fort in Punjab?', o: ['Ibn al-Haytham', 'Abu Rayhan al-Biruni', 'Jabir ibn Hayyan', 'Al-Razi'], a: 1, why: 'Al-Biruni measured the dip angle of the horizon from Nandana Fort (~1020 CE) and calculated Earth’s radius within ~1% accuracy.' },
  { cat: 'Honours & Records', q: 'In which event and Olympic Games did Arshad Nadeem win Pakistan’s first individual Olympic Gold medal (92.97 m)?', o: ['Tokyo 2020 — Shot Put', 'Paris 2024 — Javelin Throw', 'London 2012 — Wrestling', 'Rio 2016 — Athletics 400m'], a: 1, why: 'Arshad Nadeem threw an Olympic-record 92.97 metres in men’s javelin throw at the Paris 2024 Olympics.' },
  { cat: 'History & Milestones', q: 'Which year did Pakistan win its first ICC Men’s ODI Cricket World Cup under Imran Khan?', o: ['1987', '1992', '1999', '2009'], a: 1, why: 'Pakistan defeated England in the 1992 World Cup final at Melbourne Cricket Ground on 25 March 1992.' },
];

// ── 8. Cyber, Psychology, Ethics, Legal, Universities, Aid ───────────────────
export const X7_CYBER: { t: string; c: string; d: string; fix: string }[] = [
  { t: 'ARP spoofing on shared Wi-Fi', c: 'Network', d: 'Rogue device replies with fake MAC mappings on local LAN to intercept unencrypted traffic.', fix: 'Stick to HTTPS/TLS everywhere and verify gateway fingerprints on shared networks' },
  { t: 'Open Wi-Fi captive portal clones', c: 'Network', d: 'Fake café login page asks for Google/social sign-in just to grant Wi-Fi.', fix: 'Never enter primary email or bank credentials on guest Wi-Fi portals' },
  { t: 'Rogue browser extensions', c: 'Privacy', d: '“Free PDF converter” extensions request Read/Change all data on every website.', fix: 'Audit extensions regularly and remove unneeded helpers' },
  { t: 'Insecure HTTP links on LAN', c: 'Web', d: 'Plain http:// router logins send passwords in clear text across shared Wi-Fi.', fix: 'Prefer HTTPS admin interfaces where supported and change default router passwords' },
  { t: 'Server-side request forgery (SSRF)', c: 'Web', d: 'App fetches user-supplied URLs without blocking internal loopback/169.254 metadata IPs.', fix: 'Validate URL schemes/IPs server-side against private CIDR ranges' },
  { t: 'Hardware keylogger risk in public labs', c: 'Forensics', d: 'Shared college PCs may retain browser sessions or typed keys.', fix: 'Use incognito windows on shared machines and never save passwords there' },
  { t: 'Weak Wi-Fi WPA2 PSK', c: 'Defence', d: 'Short phone-number Wi-Fi passwords fall quickly to offline dictionary capture.', fix: 'Use WPA3/WPA2-AES with a 14+ char random passphrase and disable WPS PIN' },
  { t: 'DNS cache snooping & poisoning', c: 'Network', d: 'Modified local resolvers redirect bank or portal domains to malicious servers.', fix: 'Use encrypted DNS (DoH/DoT) with verified certificates' },
];

export const X7_PSYCH: PsychItem[] = [
  { t: 'Zeigarnik task tension', c: 'Effect', d: 'Unfinished study tasks stay active in working memory until completed or cleanly scheduled.' },
  { t: 'Protégé effect', c: 'Effect', d: 'Preparing to explain a concept to someone else organises your own knowledge more coherently.' },
  { t: 'State-dependent memory', c: 'Effect', d: 'Practising under calm exam-like conditions (timed, quiet desk) improves recall in the hall.' },
  { t: 'Illusory truth effect', c: 'Bias', d: 'Repeating a false claim makes it feel familiar and therefore more believable on later exposure.' },
  { t: 'Base-rate neglect', c: 'Bias', d: 'Ignoring underlying probabilities while fixating on one dramatic case story.' },
  { t: 'Reactance (anti-control)', c: 'Persuasion', d: 'Heavy-handed commands trigger pushback; clear autonomous reasons invite cooperation.' },
  { t: 'Goal-gradient effect', c: 'Effect', d: 'Motivation accelerates noticeably as you get close to finishing a milestone (e.g., unit 7 of 8).' },
  { t: 'Pavlovian cue chaining', c: 'Experiment', d: 'Using one consistent desk lamp or Pomodoro bell triggers focus readiness automatically.' },
];

export const X7_VIRTUES = [
  { t: 'Gratitude in speech (Shukr)', d: 'Thanking teachers, parents and peers specifically for real help instead of taking effort for granted.' },
  { t: 'Self-restraint in anger (Hilm)', d: 'Pausing three seconds before replying when provoked so dignity and truth stay intact.' },
  { t: 'Steadiness (Istiqamah)', d: 'Showing up for twenty honest minutes daily even on tired low-energy days.' },
  { t: 'Humility in achievement', d: 'Treating high scores as responsibility to help others rather than superiority over classmates.' },
];

export const X7_VICES = [
  { t: 'Comparison envy', d: 'Measuring your private beginning against someone else’s polished Year-End result.' },
  { t: 'Chronic lateness', d: 'Underestimating travel or prep buffers repeatedly, wasting other people’s waiting time.' },
  { t: 'Mockery of beginners', d: 'Laughing at a classmate’s honest question — discourages learning across the whole room.' },
  { t: 'Sensation-first sharing', d: 'Forwarding dramatic warnings or scores purely for attention before verifying truth.' },
];

export const X7_LEGAL_MYTHS = [
  { myth: 'Connecting to a neighbour’s weak Wi-Fi without asking is harmless.', fact: 'Unauthorised access to private wireless networks and capturing traffic violates computer misuse and telecom laws.' },
  { myth: 'Posting someone’s edited photo as “just a college meme” carries no legal risk.', fact: 'Non-consensual manipulation or harassment targeting identity/dignity is actionable under PECA.' },
  { myth: 'Renaming a downloaded research report makes it your own student project.', fact: 'Plagiarism policies and copyright law examine copied text, figures and ideas regardless of filename.' },
  { myth: 'Running an automated port/vulnerability flood on a live public website is fine for testing.', fact: 'Unsolicited scanning or traffic floods can trigger service disruption and unauthorised access liability.' },
  { myth: 'Fake giveaway QR stickers on noticeboards only affect careless strangers.', fact: 'Malicious QR traps harvest student credentials and mobile session tokens from rushed victims.' },
];

export const X7_ETHIC_SCENARIOS: { sit: string; opts: [string, string, string]; best: number; why: string }[] = [
  { sit: 'Your group project uses sample survey data, and a teammate suggests inventing 20 extra responses to look impressive.', opts: ['Agree quietly so charts look neat', 'Refuse fabricated rows and report the actual sample size honestly', 'Copy rows twice'], best: 1, why: 'Scientific and engineering integrity forbids fabricated data; small honest samples are always respected.' },
  { sit: 'Someone leaves their laptop unlocked with an active university admission portal open.', opts: ['Check their test centre quickly', 'Lock the screen cleanly or alert them privately without reading anything', 'Post a joke status'], best: 1, why: 'Respecting unlocked devices protects personal records and models real trustworthiness.' },
  { sit: 'You notice an outdated past-paper PDF circulating with a wrong MCQ answer key highlighted.', opts: ['Circulate it as-is', 'Flag the verified textbook page alongside the correction so peers don’t learn an error', 'Hide the error'], best: 1, why: 'Preventing peers from memorising wrong facts helps the entire study group succeed fairly.' },
  { sit: 'A junior asks to borrow your lab notebook before practical boards.', opts: ['Let them photocopy your measurements as their own', 'Walk them through your procedure and help them record their own lab readings', 'Refuse any help'], best: 1, why: 'Helping them perform and understand the experiment preserves academic honesty and builds real skill.' },
];

export const X7_UNIVERSITIES = [
  { name: 'Bahria University', city: 'Islamabad / Karachi / Lahore', test: 'BUCBT', fee: '≈ Rs 130k–175k/sem', note: 'Active BS CS, Software Eng., AI & Cyber Security tracks.' },
  { name: 'SZABIST', city: 'Islamabad / Karachi', test: 'SZABIST Admission Test', fee: '≈ Rs 150k–210k/sem', note: 'Recognised CS, Data Science & Computing programmes.' },
  { name: 'GCU Faisalabad', city: 'Faisalabad', test: 'Merit / Entry Test', fee: 'Low (public)', note: 'Large affordable BS CS, Physics, Math & IT programmes in central Punjab.' },
  { name: 'Islamia College Univ.', city: 'Peshawar', test: 'Merit / ETEA / Test', fee: 'Low (public)', note: 'Historic KP institution with accessible BS CS, Physics & English degrees.' },
];

export const X7_AID_CHECKLIST = [
  'Compare HEC Ehsaas / Honhaar / PEEF / provincial endowment portals early',
  'Verify exact attestation requirements (IBCC equivalence needed only for O/A-levels)',
  'Keep 2× clear colour scans of Matric & HSSC-I DMC on USB + phone offline',
  'Double-check test centre city selection & roll-number slip print date',
];

// ── 9. Faith (+5 Verses, +5 Hadith, +4 Duas, +4 Halal, +3 Topics) ───────────
export const X7_VERSES = [
  { ref: 'Al-Inshirah 94:7–8', ar: 'فَإِذَا فَرَغْتَ فَانصَبْ ۝ وَإِلَىٰ رَبِّكَ فَارْغَب', tr: 'Fa-iza faraghta fansab, wa ila Rabbika farghab', en: 'So when you have finished [your duties], then stand up [for worship], and to your Lord direct [your] longing.' },
  { ref: 'Al-Baqarah 2:152', ar: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ', tr: 'Fazkuruni azkurkum washkuru li wa la takfurun', en: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.' },
  { ref: 'Al-Hujurat 49:6 (excerpt)', ar: 'إِن جَاءَكُمْ فَاسِقٌ بِنَبَإٍ فَتَبَيَّنُوا', tr: 'In ja-akum fasiqun bi-naba-in fa-tabayyanu', en: 'If a wicked person brings you any news, verify it carefully…' },
  { ref: 'Al-Isra 17:36', ar: 'وَلَا تَقْفُ مَا لَيْسَ لَكَ بِهِ عِلْمٌ', tr: 'Wa la taqfu ma laysa laka bihi ilm', en: 'And do not pursue that of which you have no knowledge. Indeed, the hearing, the sight, and the heart — about all those [one] will be questioned.' },
  { ref: 'Al-Anfal 8:46', ar: 'وَأَطِيعُوا اللَّهَ وَرَسُولَهُ وَلَا تَنَازَعُوا فَتَفْشَلُوا وَتَذْهَبَ رِيحُكُمْ ۖ وَاصْبِرُوا', tr: 'Wa ati‘ullaha wa rasulahu wa la tanaza‘u fa-tafshalu wa tazhaba rihukum wasbiru', en: 'Obey Allah and His Messenger and do not dispute and [thus] lose courage and [then] your strength would depart; and be patient.' },
];

export const X7_HADITH = [
  { ar: 'المُسْلِمُ مَنْ سَلِمَ المُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ', en: 'The Muslim is the one from whose tongue and hand people are safe.', src: 'Sahih al-Bukhari 10 · Muslim 40' },
  { ar: 'مَنْ غَشَّنَا فَلَيْسَ مِنَّا', en: 'Whoever cheats or deceives us is not of us.', src: 'Sahih Muslim 101' },
  { ar: 'خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ', en: 'The best of people are those who are most beneficial to people.', src: 'Al-Mu‘jam al-Awsat 5787 (Hasan)' },
  { ar: 'اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ وَأَتْبِعِ السَّيِّئَةَ الحَسَنَةَ تَمْحُهَا', en: 'Have taqwa of Allah wherever you are, follow a bad deed with a good deed to wipe it out, and treat people with good character.', src: 'Jami‘ at-Tirmidhi 1987' },
  { ar: 'لا تَحْقِرَنَّ مِنَ المَعْرُوفِ شَيْئًا', en: 'Do not belittle any act of kindness, even meeting your brother with a cheerful face.', src: 'Sahih Muslim 2626' },
];

export const X7_DUAS = [
  { name: 'Seeking clarity & focus in speech', ar: 'وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي يَفْقَهُوا قَوْلِي', tr: 'Wahlul uqdatan min lisani yafqahu qawli', en: 'And untie the knot from my tongue that they may understand my speech. (Quran 20:27–28)' },
  { name: 'Protection from useless knowledge', ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عِلْمٍ لَا يَنْفَعُ', tr: 'Allahumma inni a‘uzu bika min ilmin la yanfa‘', en: 'O Allah, I seek refuge in You from knowledge that brings no benefit. (Sahih Muslim 2722)' },
  { name: 'Gratitude before starting work', ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', tr: 'Bismillahir-Rahmanir-Rahim', en: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.' },
  { name: 'Forgiveness & mercy', ar: 'رَبِّ اغْفِرْ وَارْحَمْ وَأَنتَ خَيْرُ الرَّاحِمِينَ', tr: 'Rabbigh-fir warham wa Anta khayrur-rahimin', en: 'My Lord, forgive and have mercy, and You are the best of the merciful. (Quran 23:118)' },
];

export const X7_HALAL_GUIDE: HalalItem[] = [
  { t: 'Transparent digital contracts & refunds', status: 'halal', note: 'Clear deliverables, honest timeline, and zero hidden tricks.' },
  { t: 'Exam impersonation / proxy test-taking', status: 'haram', note: 'Grave deception (ghish) and fraud ruining fair merit.' },
  { t: 'Micro-loot boxes with random money stakes', status: 'caution', note: 'Paying real money for uncertain chance-based rewards can resemble maisir — avoid.' },
  { t: 'Tutoring & sharing verified notes honestly', status: 'halal', note: 'Teaching what you know sincerely earns lawful income and sadaqah jariyah.' },
];

export const X7_ISLAMIC_TOPICS = [
  { t: 'Digital responsibility & Tabayyun', points: ['Verify quotes, Ayat references and news sources before forwarding.', 'Never share private photos, secrets or edited mockery without consent.', 'Keep devices tools of beneficial knowledge, never vehicles for backbiting.'] },
  { t: 'Balance of Study, Worship & Health', points: ['Honour five daily prayers while planning deep revision blocks around them.', 'Rest properly at night; the body has rights over you (Sahih al-Bukhari 5199).'] },
  { t: 'Honesty in Academics & Wealth', points: ['Earn marks through genuine understanding rather than cheating or ghostwritten journals.', 'Lawful effort (rizq halal) brings lasting serenity and barakah.'] },
];

// ── 10. World Atlas (+10 Places, +10 Flags, +9 Nature Habitats) ──────────────
export const X7_WORLD_PLACES: WorldPlace[] = [
  { id: 'palestine', name: 'Palestine (Jerusalem)', kind: 'country', region: 'middle-east', continent: 'Asia', lat: 31.78, lon: 35.23, capital: 'East Jerusalem (proclaimed)', currency: 'JOD / ILS', tag: 'Eastern Mediterranean', summary: 'Historic land between the Jordan River and Mediterranean Sea holding Al-Aqsa & Dome of the Rock.', examRelevance: 'Central in OIC, UN resolutions and Middle East history.' },
  { id: 'qatar', name: 'Qatar (Doha)', kind: 'country', region: 'middle-east', continent: 'Asia', lat: 25.29, lon: 51.53, capital: 'Doha', currency: 'QAR', tag: 'Persian Gulf peninsula', summary: 'Peninsular Gulf state bordering Saudi Arabia and jutting into the Persian Gulf.', examRelevance: 'Major global LNG exporter and host of Education City campuses.' },
  { id: 'sweden', name: 'Sweden', kind: 'country', region: 'europe', continent: 'Europe', lat: 59.33, lon: 18.07, capital: 'Stockholm', currency: 'SEK', tag: 'Scandinavia · Nobel Hub', summary: 'Eastern Scandinavian nation stretching across lakes, archipelagos and boreal forest.', examRelevance: 'Stockholm awards five of the six Nobel Prizes (Physics, Chemistry, Medicine, Literature, Economics).' },
  { id: 'greece', name: 'Greece', kind: 'country', region: 'europe', continent: 'Europe', lat: 37.98, lon: 23.73, capital: 'Athens', currency: 'EUR', tag: 'Aegean Sea crossroads', summary: 'Southeastern European peninsula and islands where Aegean meets the Mediterranean.', examRelevance: 'Birthplace of classical geometry (Euclid/Archimedes traditions) and ancient Olympics.' },
  { id: 'spain', name: 'Spain', kind: 'country', region: 'europe', continent: 'Europe', lat: 40.42, lon: -3.70, capital: 'Madrid', currency: 'EUR', tag: 'Iberian Peninsula', summary: 'Crosses from Pyrenees down to the Strait of Gibraltar; historic Córdoba & Granada.', examRelevance: 'Al-Andalus scholarship in Córdoba & Toledo preserved & advanced science into Europe.' },
  { id: 'vietnam', name: 'Vietnam', kind: 'country', region: 'east-asia', continent: 'Asia', lat: 21.03, lon: 105.85, capital: 'Hanoi', currency: 'VND', tag: 'South China Sea coast', summary: 'S-shaped Southeast Asian nation along the Mekong and Red River deltas.', examRelevance: 'Rapid electronics manufacturing hub and active ASEAN member.' },
  { id: 'uzbekistan', name: 'Uzbekistan (Samarkand)', kind: 'country', region: 'south-asia', continent: 'Asia', lat: 41.30, lon: 69.24, capital: 'Tashkent', currency: 'UZS', tag: 'Central Asian Silk Road', summary: 'Doubly landlocked Central Asian republic famed for Samarkand, Bukhara & Khiva.', examRelevance: 'Home region of Al-Khwarizmi, Al-Bukhari and Ulugh Beg’s astronomical observatory.' },
  { id: 'mexico', name: 'Mexico', kind: 'country', region: 'americas', continent: 'North America', lat: 19.43, lon: -99.13, capital: 'Mexico City', currency: 'MXN', tag: 'Isthmus & Gulf of Mexico', summary: 'Bridges North and Central America between Pacific Ocean and Gulf of Mexico.', examRelevance: 'High-altitude Valley of Mexico plateau & diverse Sierra Madre climate zones.' },
  { id: 'thar-desert', name: 'Thar & Cholistan Belt', kind: 'landmark', region: 'south-asia', continent: 'Asia', lat: 25.80, lon: 70.10, tag: 'Southeastern arid belt', summary: 'Warm subtropical desert spanning Tharparkar in Sindh and Bahawalpur’s Cholistan.', examRelevance: 'Hosts Thar Block II coalfields and solar/wind corridors in Pakistan.' },
  { id: 'beri-strait', name: 'Bering Strait', kind: 'strait', region: 'americas', continent: 'Pacific / Arctic', lat: 65.75, lon: -168.50, tag: 'Asia ↔ North America (85 km)', summary: 'Narrow sea passage separating Chukchi Peninsula (Russia) from Seward Peninsula (Alaska).', examRelevance: 'Only ~85 km wide and crossed by the International Date Line (180°).' },
];

export const X7_WORLD_FLAGS: WorldFlagSpec[] = [
  { id: 'palestine', country: 'Palestine', region: 'Middle East', capital: 'East Jerusalem (proclaimed)', type: 'palestine', colors: ['#000000', '#FFFFFF', '#007A3D', '#CE1126'], symbolism: 'Black, white and green horizontal bands with a crimson triangle at the hoist.' },
  { id: 'qatar', country: 'Qatar', region: 'Middle East', capital: 'Doha', type: 'qatar', colors: ['#FFFFFF', '#8A1538'], symbolism: 'Nine-point serrated white-and-maroon division symbolising peace and Gulf unity.' },
  { id: 'sweden', country: 'Sweden', region: 'Europe', capital: 'Stockholm', type: 'nordic', colors: ['#006AA7', '#FECC00'], symbolism: 'Nordic yellow cross on blue sky field dating back to 16th-century royal banners.' },
  { id: 'norway', country: 'Norway', region: 'Europe', capital: 'Oslo', type: 'nordic', colors: ['#BA0C2F', '#00205B', '#FFFFFF'], symbolism: 'Crimson banner with blue Nordic cross fimbriated in white.' },
  { id: 'finland', country: 'Finland', region: 'Europe', capital: 'Helsinki', type: 'nordic', colors: ['#FFFFFF', '#003580'], symbolism: 'Blue Nordic cross for Finland’s thousands of lakes over white winter snow.' },
  { id: 'greece', country: 'Greece', region: 'Europe', capital: 'Athens', type: 'greece', colors: ['#0D5EAF', '#FFFFFF'], symbolism: 'Nine alternating blue-and-white stripes with white cross canton for heritage & sea.' },
  { id: 'romania', country: 'Romania', region: 'Europe', capital: 'Bucharest', type: 'tri-v', colors: ['#002B7F', '#FCD116', '#CE1126'], symbolism: 'Cobalt blue, chrome yellow and vermilion red vertical tricolour.' },
  { id: 'lithuania', country: 'Lithuania', region: 'Europe', capital: 'Vilnius', type: 'tri-h', colors: ['#FDB913', '#006A44', '#C1272D'], symbolism: 'Yellow sun, green forests and red courage of Baltic lands.' },
  { id: 'bolivia', country: 'Bolivia', region: 'Americas', capital: 'Sucre / La Paz', type: 'tri-h', colors: ['#D52B1E', '#F9E300', '#007934'], symbolism: 'Red, yellow and green Andean bands representing valour, mineral wealth and fertility.' },
  { id: 'colombia', country: 'Colombia', region: 'Americas', capital: 'Bogotá', type: 'tri-h', colors: ['#FCD116', '#003893', '#CE1126'], symbolism: 'Yellow, blue and red horizontal triband representing resources, two oceans and sovereignty.' },
];

export const X7_WORLD_NATURE: WorldNatureEntry[] = [
  { id: 'nat-peregrine', name: 'Peregrine Falcon (Shaheen)', kind: 'animal', lat: 33.6, lon: 73.1, region: 'south-asia', biome: 'Cliffs, Plains & Mountains', regionsSummary: 'All continents except Antarctica (resident across Potohar, Balochistan & Himalayas)', note: 'Fastest diving creature on Earth, exceeding 320 km/h in aerial stoops.' },
  { id: 'nat-blue-whale', name: 'Blue Whale (Arabian & Indian Ocean)', kind: 'animal', lat: 14.0, lon: 64.0, region: 'south-asia', biome: 'Deep Pelagic Ocean', regionsSummary: 'North Arabian Sea, Indian Ocean, Pacific & Southern Ocean', note: 'Largest animal ever known to live on Earth, feeding mainly on swarms of krill.' },
  { id: 'nat-arctic-tern', name: 'Arctic Tern', kind: 'animal', lat: 67.0, lon: -18.0, region: 'europe', biome: 'Polar Coasts & Open Ocean', regionsSummary: 'Breeds across Arctic Europe/North America; winters along Antarctica (~70,000 km round trip)', note: 'Experiences two summers every year by flying pole to pole.' },
  { id: 'nat-lychee-basmati', name: 'Kallar Basmati Rice (Indus Basin)', kind: 'fruit', lat: 31.9, lon: 74.0, region: 'south-asia', biome: 'Warm Irrigated Alluvial Plains', regionsSummary: 'Kallar tract (Gujranwala, Sialkot, Sheikhupura, Hafizabad), Punjab, Pakistan', note: 'Mineral-rich alluvial soil and late-autumn cool nights lock in Basmati’s long-grain aroma.' },
  { id: 'nat-saffron', name: 'Saffron Crocus (Zafran)', kind: 'fruit', lat: 34.4, lon: 58.7, region: 'middle-east', biome: 'Dry Semi-Arid Highlands', regionsSummary: 'Khorasan (Iran), Kashmir valley, Balochistan highlands & Spain', note: 'World’s priciest spice per gram; harvested manually from delicate purple crocus stigmas.' },
  { id: 'nat-citrus-med', name: 'Blood Orange & Lemon Groves', kind: 'fruit', lat: 37.5, lon: 15.0, region: 'europe', biome: 'Mediterranean Coastal Hills', regionsSummary: 'Sicily (Italy), Valencia (Spain), coastal Turkiye & Morocco', note: 'Crisp volcanic/coastal night chill turns anthocyanin pigments deep crimson.' },
  { id: 'nat-chinar', name: 'Chinar (Oriental Plane Tree)', kind: 'tree', lat: 34.1, lon: 74.8, region: 'south-asia', biome: 'Temperate Mountain Valleys', regionsSummary: 'Kashmir valleys, northern Pakistan foothills, Iran & Eastern Mediterranean', note: 'Broad palmate canopy casts cool summer shade and blazes copper-crimson every autumn.' },
  { id: 'nat-pine-nut', name: 'Chilgoza Pine (Pinus gerardiana)', kind: 'tree', lat: 31.5, lon: 69.8, region: 'south-asia', biome: 'Dry Temperate Mountains', regionsSummary: 'Zhob & Sherani (Sulaiman Range, Balochistan), Chitral & Waziristan hills', note: 'Edible oil-rich pine nuts sustainably harvested from slow-growing mountain conifers.' },
  { id: 'nat-birch', name: 'Silver & Paper Birch', kind: 'tree', lat: 61.5, lon: 25.0, region: 'europe', biome: 'Boreal Taiga Forest', regionsSummary: 'Scandinavia, Finland, Baltic states, Russia & Canada', note: 'Bright white papery bark reflects harsh winter sunlight to prevent frost cracking.' },
];

// ── 11. Formula Hooks (+10), Formula Techniques (+4), Writing, Vocab, Urdu ───
export const X7_FORMULA_HOOKS: Record<string, string> = {
  'de broglie wavelength': 'Wave λ = h / momentum (mv): small mass or huge speed → tiny wavelength!',
  'rlc series resonance frequency': 'XL = XC cancels out when ωL = 1/(ωC) ⇒ f₀ = 1/(2π√(LC)).',
  'power factor of ac circuit': 'Adjacent R over Hypotenuse Z on the impedance triangle gives cos φ = R / Z!',
  'force on moving charge': 'qvB sin θ: zero force along B (θ=0°), max perpendicular (θ=90°).',
  'area under curve [a, b]': 'Remember: definite integral accumulates signed height × width slices from a to b.',
  'secant squared integral': 'Derivative of tan is sec², so integral of sec² returns tan!',
  'hyperbola standard equation': 'Hyperbola opens along the positive term; minus sign swaps + inside focus c² = a² + b²!',
  'magnitude of 3d vector': 'Pythagoras in 3D space: √(x² + y² + z²).',
  'binary search max steps': 'Doubling list size only adds ONE extra comparison (⌈log₂(n+1)⌉)!',
  'usable ipv4 hosts in /p subnet': 'Host bits = 32 − p; subtract 2 for Network & Broadcast addresses.',
};

export const X7_FORMULA_TECHNIQUES: FormulaTechnique[] = [
  { id: 'tech-phy-ac-civil', subject: 'Physics', title: 'AC Impedance Triangle (R, X, Z Memory Picture)', pattern: 'Plot R along x-axis, (XL − XC) vertically, and Z as hypotenuse!', howItWorks: 'Every series RLC AC problem collapses into one right triangle: horizontal side = R, vertical side = (XL − XC), hypotenuse = total impedance Z = √(R² + (XL−XC)²). Power factor cos φ is simply R/Z, and resonance happens the instant the vertical leg vanishes (XL = XC)!', formulas: ['Z = √(R² + (XL − XC)²)', 'cos φ = R / Z', 'P_avg = V_rms I_rms cos φ'], watchOut: 'Resonance cancels XL and XC ONLY in total impedance Z — individual capacitor/inductor voltages can still exceed V_supply!' },
  { id: 'tech-phy-nucl-mass', subject: 'Physics', title: '1 u ↔ 931.5 MeV Nuclear Shortcut', pattern: 'Never multiply 1.66×10⁻²⁷ by (3×10⁸)² inside an MCQ unless forced to Joules!', howItWorks: 'Find mass defect Δm directly in atomic mass units (u), then multiply immediately by 931.5 MeV to get Q-value or Binding Energy in MeV. Convert MeV → J (× 1.6×10⁻¹³) ONLY at the end if Joules are asked.', formulas: ['E (MeV) = Δm (u) × 931.5', '1 u ≈ 1.6605 × 10⁻²⁷ kg'], watchOut: 'Remember Pair Production takes 2 × 0.511 = 1.022 MeV minimum photon energy near a nucleus!' },
  { id: 'tech-math-trig-int', subject: 'Math', title: 'Square-Trig Substitution Map (sin² vs tan²)', pattern: 'Never integrate sin²x or tan²x directly — swap to double-angle or sec²x first!', howItWorks: 'For ∫sin²x dx or ∫cos²x dx use cos 2x identities: ½(1 ∓ cos 2x). For ∫tan²x dx or ∫cot²x dx use Pythagorean identities (sec²x − 1) and (csc²x − 1), whose integrals are simply tan x − x and −cot x − x.', formulas: ['sin²x = ½(1 − cos 2x)', 'cos²x = ½(1 + cos 2x)', 'tan²x = sec²x − 1'], watchOut: 'Divide by 2 inside sin(2x)/2 when integrating cos(2x)!' },
  { id: 'tech-cs-cidrs', subject: 'CS', title: 'Instant /24–/30 Subnet Host Powers', pattern: 'Subnet block size = 256 − last non-255 octet!', howItWorks: 'Count borrowed bits past /24: /25 → 1 bit (2 subnets, 128 block, 126 hosts); /26 → 64 block (62 hosts); /27 → 32 block (30 hosts); /28 → 16 block (14 hosts); /29 → 8 block (6 hosts); /30 → 4 block (2 point-to-point hosts).', formulas: ['Block size = 2^(32 − prefix)', 'Usable hosts = Block size − 2'], watchOut: 'Never assign Network ID (even first address) or Broadcast ID (last address) to a host NIC!' },
];

export const X7_WRITING_TEMPLATES: WTemplate[] = [
  { id: 'science-summary', name: 'Science Discovery Explanation (150 words)', kind: 'Report', purpose: 'Explain a physics/CS concept clearly for college newsletters or essays.', steps: ['Start with an everyday question or observation.', 'State the core law or mechanism cleanly without jargon bloat.', 'Give one real engineering/Pakistan example.', 'End with why it matters.'], phrases: ['Behind everyday… lies a surprisingly clean rule:', 'In practical systems, this explains why…', 'Understanding this mechanism enables engineers to…'], checklist: ['Everyday hook included', 'Law/concept explained accurately', 'Real application tied neatly'], mistakes: ['Listing equations without explaining what each term means'] },
  { id: 'debate-motion', name: 'Bilingual Debate / Declamation Speech', kind: 'Other', purpose: 'Structured 4-minute stage declamation for college competitions.', steps: ['Strong opening salutation & striking couplet or question.', 'Establish clear stance in sentence two.', 'Deliver two contrasting arguments + rebut one counter-point calmly.', 'Conclude on an uplifting memorable takeaway.'], phrases: ['Honourable chair and respected judges…', 'Let us ask ourselves honestly…', 'While critics claim…, experience shows…'], checklist: ['Respectful stage salutation', 'Clear stance', 'Anticipates one counterargument'], mistakes: ['Shouting over weak arguments instead of sharp logic'] },
  { id: 'thank-you-teacher', name: 'Formal Gratitude Letter to Teacher / Mentor', kind: 'Letter', purpose: 'Graceful request or thank-you note for recommendation & guidance.', steps: ['Formal date & salutations.', 'Mention specific subject/guidance that helped.', 'Request recommendation cleanly if needed (with deadline).', 'Polite closing.'], phrases: ['I remain deeply grateful for your guidance in…', 'Your encouragement during… built my confidence.', 'With warmest respect and gratitude,'], checklist: ['Specific detail included', 'Respectful formal register', 'Clear name & batch'], mistakes: ['Copying overly dramatic generic poems'] },
  { id: 'algorithm-writeup', name: 'CS Pseudocode & Complexity Justification', kind: 'Other', purpose: 'Board-ready format to present an algorithm cleanly.', steps: ['State input & output contract first.', 'Write indented uppercase keywords (IF/THEN, FOR, WHILE, RETURN).', 'Include a 3-row dry-run trace table on a small example.', 'Note Big-O time & space complexity.'], phrases: ['Input: sorted list A of length n; target T', 'Invariant: target must lie between low and high indices', 'Worst-case time complexity is O(…) because…'], checklist: ['Clear input/output', 'Accurate indentation', 'Dry-run table included'], mistakes: ['Mixing vague prose instead of explicit loop bounds'] },
];

export const X7_VOCAB: { w: string; m: string; ex: string }[] = [
  { w: 'resilient', m: 'able to recover steadily after hardship or setback', ex: 'A resilient learner diagnoses a low mock score instead of quitting.' },
  { w: 'concise', m: 'giving full clarity in few, carefully chosen words', ex: 'Keep short answers concise, complete and free of filler.' },
  { w: 'empirical', m: 'based on observation or experiment rather than guesswork', ex: 'Ohm’s law relies on empirical voltage–current measurements.' },
  { w: 'paradigm', m: 'fundamental model or framework of how something works', ex: 'Object-oriented design shifted software toward modular paradigms.' },
  { w: 'catalyst', m: 'something that triggers rapid constructive change', ex: 'One inspiring teacher can act as a lifelong catalyst for curiosity.' },
  { w: 'coherent', m: 'logically ordered and consistently unified', ex: 'Topic sentences hold essays into one coherent argument.' },
  { w: 'authentic', m: 'genuine, verified and original rather than copied or fabricated', ex: 'Check authentic textbook editions before quoting historical dates.' },
  { w: 'feasible', m: 'practical and achievable within real time and limits', ex: 'Two focused hours after Maghrib is a feasible daily revision target.' },
  { w: 'invariably', m: 'always or nearly without exception', ex: 'Unchecked floating-point divisions invariably invite precision bugs.' },
  { w: 'culminate', m: 'reach the highest point or final outcome after buildup', ex: 'Months of steady daily flashcards culminate in calm exam confidence.' },
  { w: 'alleviate', m: 'ease or reduce severity of a difficulty', ex: 'Mock drills under quiet conditions alleviate exam-hall anxiety.' },
  { w: 'rigorous', m: 'thorough, disciplined and exact', ex: 'Rigorous unit tracking catches missing factor errors immediately.' },
];

export const X7_URDU_DICT: UrduWord[] = [
  { u: 'عزم', r: 'azm', e: 'determination / firm resolve' },
  { u: 'ہمّت', r: 'himmat', e: 'courage / spirit' },
  { u: 'مشورہ', r: 'mashwara', e: 'counsel / consultation' },
  { u: 'امانت', r: 'amanat', e: 'trustworthiness / entrusted duty' },
  { u: 'انصاف', r: 'insaf', e: 'justice / fairness' },
  { u: 'توازن', r: 'tawazun', e: 'balance / equilibrium' },
  { u: 'شعور', r: 'shuoor', e: 'awareness / consciousness' },
  { u: 'ذوق', r: 'zauq', e: 'refined taste / keen interest' },
  { u: 'نظم و ضبط', r: 'nazm-o-zabt', e: 'discipline / order' },
  { u: 'تعلق', r: 'taalluq', e: 'relationship / connection' },
  { u: 'ماخذ', r: 'makhaz', e: 'original source / origin' },
  { u: 'مسودہ', r: 'musawwada', e: 'draft / manuscript' },
  { u: 'موازنہ', r: 'muwazana', e: 'comparison / contrast' },
  { u: 'نتیجہ', r: 'natija', e: 'result / conclusion' },
];
