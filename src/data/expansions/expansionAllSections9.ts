// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXPANSION WAVE 9 — World Map, Timeline & Cross-Section Content Pack
// 30+ World Map atlas places, 56+ verified Timeline milestones, World Flags/Nature,
// plus verified expansions across all 7 ICS subjects, GK, Formulas, Reference & Faith.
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

export const X14_SUBJECTS: Record<string, { mcqs: Mcq[]; shortQ: string[]; longQ: string[]; extraPoints?: Record<number, string[]> }> = {
  cs: {
    mcqs: [
      { q: 'Which SQL aggregate clause filters grouped summary rows AFTER GROUP BY has executed?', o: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], a: 1, why: 'WHERE filters individual rows before grouping, whereas HAVING filters aggregated groups after GROUP BY.' },
      { q: 'In C++, declaring a base-class destructor virtual ensures what happens when deleting a derived object via a base pointer?', o: ['Only the base destructor runs', 'The derived destructor executes first followed cleanly by base', 'Memory allocation throws compile error', 'Static binding skips destructors'], a: 1, why: 'A virtual destructor triggers runtime dispatch so derived resources are released safely before the base destructor runs.' },
      { q: 'What is the worst-case time complexity of Linear Search across an unsorted array of n elements?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, why: 'If the target lies at the last index or is absent, Linear Search inspects all n elements sequentially.' },
    ],
    shortQ: [
      'Contrast SQL WHERE vs HAVING with a compact student-marks GROUP BY query example.',
      'Explain why a C++ polymorphic base class should always declare a virtual destructor.',
    ],
    longQ: [
      'Compare normalized relational schemas (1NF, 2NF, 3NF) with examples showing elimination of insertion, update, and deletion anomalies.',
    ],
  },
  physics: {
    mcqs: [
      { q: 'In Bohr’s hydrogen atom model, angular momentum L of an electron in the nth stationary orbit equals:', o: ['nh', 'nh / (2π)', 'n²h / π', 'h / n'], a: 1, why: 'Bohr’s quantisation postulate restricts stationary orbits to integer multiples L = mvr = nh / (2π).' },
      { q: 'Which logic gate outputs HIGH (1) strictly when its two binary inputs are DIFFERENT?', o: ['AND', 'OR', 'XOR', 'NAND'], a: 2, why: 'Exclusive-OR (XOR = A⊕B) outputs 1 only for mixed pairs (0,1) or (1,0), making it ideal for binary half-adders.' },
      { q: 'At magnetic equator of Earth, what is the angle of dip (inclination) of a freely suspended magnetic needle?', o: ['0°', '45°', '60°', '90°'], a: 0, why: 'Earth’s magnetic field lines run horizontal parallel to the surface at the magnetic equator, giving dip angle 0°.' },
    ],
    shortQ: [
      'State Bohr’s two fundamental postulates and show how photon emission hf = E₂ − E₁ follows.',
      'Why is silicon (Eg ≈ 1.1 eV) preferred over germanium (0.7 eV) in modern digital ICs?',
    ],
    longQ: [
      'Explain the construction, energy band diagram, and I–V characteristic curve of a p-n junction diode in forward and reverse bias.',
    ],
  },
  math: {
    mcqs: [
      { q: 'Evaluate the definite integral ∫₀^π sin(x) dx:', o: ['0', '1', '2', '−2'], a: 2, why: 'Antiderivative [−cos x] from 0 to π yields −cos(π) − (−cos 0) = −(−1) + 1 = 2.' },
      { q: 'What is the centre and radius of the circle x² + y² − 6x + 4y − 12 = 0?', o: ['Centre (3, −2), r = 5', 'Centre (−3, 2), r = 5', 'Centre (3, −2), r = 25', 'Centre (6, −4), r = 12'], a: 0, why: 'Complete squares: (x − 3)² + (y + 2)² = 12 + 9 + 4 = 25, giving centre (3, −2) and radius 5.' },
      { q: 'If vectors u and v are perpendicular, their scalar dot product u · v equals:', o: ['|u||v|', '1', '0', '−1'], a: 2, why: 'Dot product u · v = |u||v|cos(90°) = 0 vanishes for every pair of orthogonal vectors.' },
    ],
    shortQ: [
      'Evaluate ∫₀^(π/2) cos(x) dx using the Fundamental Theorem of Calculus.',
      'Find the distance between parallel lines 3x − 4y + 5 = 0 and 3x − 4y − 15 = 0.',
    ],
    longQ: [
      'Derive the standard equation of a hyperbola x²/a² − y²/b² = 1 showing foci, vertices, eccentricity, and asymptote lines.',
    ],
  },
  english: {
    mcqs: [
      { q: 'Choose the sentence punctuated cleanly with a semicolon joining independent clauses:', o: ['He studied hard; and passed with distinction.', 'He studied hard; therefore, he passed with distinction.', 'Because he studied hard; he passed.', 'He studied hard, therefore; he passed.'], a: 1, why: 'Use a semicolon before a conjunctive adverb ("therefore") connecting two complete independent clauses cleanly.' },
      { q: 'Which figure of speech assigns human emotions to inanimate weather ("The angry storm pounded the shutters")?', o: ['Metonymy', 'Personification', 'Oxymoron', 'Litotes'], a: 1, why: 'Personification attributes human traits ("angry") to non-human forces cleanly.' },
    ],
    shortQ: [
      'Correct the dangling modifier cleanly: "Walking toward the station, the rain soaked my coat."',
      'Explain the contrast between situational irony and verbal irony in two concise sentences.',
    ],
    longQ: [
      'Write a balanced argumentative essay on how digital offline study tools complement print textbooks without replacing deep reading.',
    ],
  },
  pakstudies: {
    mcqs: [
      { q: 'Which high-altitude pass along the Pakistan–China border carries the Karakoram Highway at ~4,693 m?', o: ['Khyber Pass', 'Khunjerab Pass', 'Bolan Pass', 'Tochi Pass'], a: 1, why: 'Khunjerab Pass links Gilgit-Baltistan (Pakistan) with Xinjiang (China) as Earth’s highest paved border crossing.' },
      { q: 'When was the State Bank of Pakistan inaugurated by Quaid-e-Azam Muhammad Ali Jinnah?', o: ['14 August 1947', '1 July 1948', '12 March 1949', '23 March 1956'], a: 1, why: 'Quaid-e-Azam inaugurated the State Bank of Pakistan in Karachi on 1 July 1948, articulating Islamic social equity.' },
    ],
    shortQ: [
      'List four major geographical passes connecting Pakistan with China, Afghanistan, and regional corridors.',
      'Why does the 1973 Constitution establish a bicameral Parliament (National Assembly + Senate)?',
    ],
    longQ: [
      'Discuss Pakistan’s strategic location bridging South Asia, Central Asia, China, and the Persian Gulf corridor.',
    ],
  },
  urdu: {
    mcqs: [
      { q: 'اردو نثر میں "مکتوب نگاری" کو باقاعدہ ادبی اسلوب اور سادگی کس عظیم ادیب نے عطا کی؟', o: ['رجب علی بیگ سرور', 'مرزا اسد اللہ خاں غالب', 'مولانا آزاد', 'ڈپٹی نذیر احمد'], a: 1, why: 'مرزا غالب کے خطوط (عودِ ہندی، اردوئے معلی) نے اردو نثر کو تکلف سے نکال کر فطری گفتگو کا سادہ اسلوب دیا۔' },
      { q: 'کسی نظم یا غزل کے پہلے شعر کے دونوں مصرعوں کا ہم قافیہ و ہم ردیف ہونا کیا کہلاتا ہے؟', o: ['مقطع', 'مطلع', 'تخلص', 'تشبیب'], a: 1, why: 'غزل کا پہلا شعر جس کے دونوں مصرعے ہم قافیہ (اور عموماً ہم ردیف) ہوں، مطلع کہلاتا ہے۔' },
    ],
    shortQ: [
      'مرزا غالب کی مکتوب نگاری کی دو نمایاں خوبیاں مختصراً بیان کریں۔',
      'صنعتِ تضاد کی تعریف کرتے ہوئے ایک شعری یا نثری مثال تحریر کریں۔',
    ],
    longQ: [
      'اردو افسانے کے آغاز و ارتقا اور معاشرتی مسائل کی عکاسی پر ایک مدلل مضمون قلمبند کریں۔',
    ],
  },
  tarjuma: {
    mcqs: [
      { q: 'قرآنِ پاک میں "اِتَّقُوا اللَّہَ وَکُونُوا مَعَ الصَّادِقِینَ" (سورۃ التوبہ) میں کس اخلاقی وصف کے ساتھ جڑنے کا حکم ہے؟', o: ['تکبر', 'سچوں (صادقین) کی صحبت اور صدقِ دل', 'جھگڑا', 'غفلت'], a: 1, why: 'سورۃ التوبہ آیت 119 مسلمانوں کو تقویٰ اختیار کرنے اور سچے و دیانت دار لوگوں کا ساتھ دینے کی تاکید کرتی ہے۔' },
      { q: 'سورۃ الحجرات میں کس سماجی برائی کو اپنے مردہ بھائی کا گوشت کھانے کے مترادف قرار دیا گیا ہے؟', o: ['غیبت', 'سستی', 'بھول جانا', 'سفر کرنا'], a: 0, why: 'سورۃ الحجرات (49:12) میں غیبت (پسِ پشت برائی بیان کرنے) کی سخت ترین مذمت کی گئی ہے۔' },
    ],
    shortQ: [
      'سورۃ الحجرات کی روشنی میں بدگمانی (ظن)، تجسس اور غیبت سے بچنے کے تین فوائد لکھیں۔',
      'صدق و دیانت کے بارے میں سورۃ التوبہ کی آیت 119 کا مختصر پیغام واضح کریں۔',
    ],
    longQ: [
      'سورۃ الحجرات میں بیان کردہ مثالی اسلامی معاشرے کے اخلاقی اصولوں (ادب، تحقیقِ خبر، اصلاح اور اخوت) کی جامع تشریح کریں۔',
    ],
  },
};

export const X14_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  cs: [{
    id: 'cs-having-v9', title: 'SQL WHERE vs HAVING Filtering Order', kind: 'Short answer',
    question: 'Distinguish SQL WHERE and HAVING clauses in aggregate queries with an example.',
    answer: [
      'WHERE evaluates condition rows BEFORE GROUP BY forms summary buckets and cannot reference COUNT/AVG aggregates directly.',
      'HAVING executes AFTER GROUP BY and filters whole aggregate groups cleanly.',
      'Example: SELECT Dept, AVG(Marks) FROM Results WHERE Term = "Final" GROUP BY Dept HAVING AVG(Marks) >= 75;',
    ],
    selfCheck: ['Clarifies execution order cleanly.', 'Shows valid SQL combining both clauses.'],
  }],
  physics: [{
    id: 'phy-dip-angle-v9', title: 'Earth Magnetic Dip Angle Equator vs Poles', kind: 'Short answer',
    question: 'Contrast the magnetic angle of dip at Earth’s magnetic equator versus magnetic poles.',
    answer: [
      'Angle of dip (inclination δ) is the angle a freely pivoted magnetic needle makes with the local horizontal plane.',
      'At the magnetic equator, field lines run parallel to Earth’s surface, so δ = 0° (horizontal needle).',
      'At magnetic poles, field lines enter/exit vertically downward/upward, so δ = 90° (vertical needle).',
    ],
    selfCheck: ['Defines angle δ relative to horizontal.', 'States 0° equator and 90° pole values.'],
  }],
  math: [{
    id: 'math-parallel-dist-v9', title: 'Distance Between Two Parallel Lines', kind: 'Worked solution',
    question: 'Find the perpendicular distance between parallel lines 3x − 4y + 5 = 0 and 3x − 4y − 15 = 0.',
    answer: [
      'For ax + by + c₁ = 0 and ax + by + c₂ = 0 with matching (a, b) = (3, −4):',
      'Perpendicular distance d = |c₁ − c₂| / √(a² + b²).',
      'Substitute c₁ = 5, c₂ = −15: |5 − (−15)| / √(3² + (−4)²) = 20 / √25 = 20 / 5 = 4 units.',
    ],
    selfCheck: ['Equalises coefficients first before formula.', 'Verifies denominator √(9+16)=5 gives d = 4.'],
  }],
  english: [{
    id: 'eng-dangling-v9', title: 'Fixing Dangling Participle Modifiers', kind: 'Short answer',
    question: 'Correct cleanly: "Rushing to catch the bus, the heavy rain drenched my notebook."',
    answer: [
      'Flaw: The participial phrase "Rushing to catch the bus" grammatically modifies "the heavy rain" — rain cannot rush to catch a bus.',
      'Fix: Supply the real human actor cleanly as main subject: "Rushing to catch the bus, I saw my notebook get drenched by the heavy rain."',
    ],
    selfCheck: ['Identifies mismatched subject cleanly.', 'Places logical doer right after comma.'],
  }],
  pakstudies: [{
    id: 'pak-bicameral-v9', title: 'Role of Senate vs National Assembly in 1973 Constitution', kind: 'Short answer',
    question: 'Why did the 1973 Constitution establish a bicameral legislature in Pakistan?',
    answer: [
      'National Assembly (Lower House) reflects population proportion so larger provinces carry proportional voter weight.',
      'Senate (Upper House) gives equal representation to every federating province regardless of population, safeguarding smaller provinces in federation lawmaking and CCI harmony.',
    ],
    selfCheck: ['Contrasts population-weighted NA vs equal-province Senate.', 'Explains federal balance clearly.'],
  }],
  urdu: [{
    id: 'urdu-ghalib-letters-v9', title: 'غالب کے خطوط کی نثری اہمیت', kind: 'Short answer',
    question: 'مرزا غالب کے خطوط نے اردو نثر کو کس طرح ایک نیا رنگ عطا کیا؟',
    answer: [
      'غالب سے پہلے اردو مکتوب نگاری فارسی آمیز مشکل القاب و آداب کی پابند تھی۔',
      'غالب نے "مراسَلے کو مکالمہ" بنا دیا؛ ان کے خطوط میں بے ساختہ گفتگو، ظرافت اور عام فہم سادہ نثر ملتی ہے۔',
      'اس اسلوب نے جدید اردو نثر کی بنیاد رکھی۔',
    ],
    selfCheck: ['"مراسلے کو مکالمہ بنانا" واضح کیا گیا ہے', 'سادگی و ظرافت کا ذکر موجود ہے'],
  }],
  tarjuma: [{
    id: 'quran-ghaybat-v9', title: 'سورۃ الحجرات: غیبت اور تجسس کی ممانعت', kind: 'Short answer',
    question: 'سورۃ الحجرات میں مسلمانوں کو بدگمانی، تجسس اور غیبت سے کیوں منع فرمایا گیا ہے؟',
    answer: [
      'بدگمانی دلوں میں بلاوجہ نفرت پیدا کرتی ہے اور تجسس دوسروں کے نجی عیب ٹٹولنے کی عادت ڈالتا ہے۔',
      'غیبت کو قرآن نے مردہ بھائی کا گوشت کھانے جیسا ناپسندیدہ عمل قرار دیا کیونکہ غیر موجود شخص اپنا دفاع نہیں کر سکتا۔',
      'ان تینوں برائیوں سے بچنا باہمی اعتماد، عزتِ نفس اور معاشرتی امن کی ضمانت ہے۔',
    ],
    selfCheck: ['تینوں قرآنی ممانعتوں (ظن، تجسس، غیبت) کی وضاحت موجود ہے', 'عملی معاشرتی اثر بیان ہے'],
  }],
};

export const X14_GLOSSARY: Term[] = [
  { s: 'CS', t: 'HAVING Clause', d: 'SQL filter evaluated after GROUP BY to keep or discard aggregated summary groups.' },
  { s: 'CS', t: 'Virtual Destructor', d: 'Base-class destructor allowing safe cleanup of derived objects deleted through base pointers.' },
  { s: 'PHY', t: 'Angle of Dip (δ)', d: 'Inclination between Earth’s magnetic field vector and local horizontal (0° equator, 90° poles).' },
  { s: 'MATH', t: 'Parallel Line Distance', d: 'Perpendicular gap |c₁ − c₂| / √(a² + b²) between two identically scaled parallel lines.' },
  { s: 'ENG', t: 'Dangling Modifier', d: 'Opening phrase whose implied actor fails to match the subject right after the comma.' },
  { s: 'PAK', t: 'Bicameral Legislature', d: 'Two-chamber parliament uniting population-weighted National Assembly with equal-province Senate.' },
];

export const X14_FORMULAS: Formula[] = [
  { s: 'Math', t: 'Analytical Geometry', n: 'Distance Between Parallel Lines', e: 'd = |c₁ − c₂| / √(a² + b²)' },
  { s: 'Math', t: 'Conics', n: 'Standard Circle Equation', e: '(x − h)² + (y − k)² = r²' },
  { s: 'Physics', t: 'Atomic Physics', n: 'Bohr Angular Momentum Quantisation', e: 'L = mvr = nh / (2π)' },
  { s: 'Physics', t: 'Electromagnetism', n: 'Earth Horizontal Magnetic Component', e: 'B_H = B cos δ' },
  { s: 'CS', t: 'Complexity', n: 'Nested Matrix Traversal Cost', e: 'T(N) = Θ(N²)' },
];

export const X14_FORMULA_HOOKS: Record<string, string> = {
  'distance between parallel lines': 'Equalise (a, b) first, subtract c₁ − c₂ constants, then divide by the vector length √(a² + b²)!',
  'bohr angular momentum quantisation': 'Electron wave fits exact integer standing wavelengths n inside circumference 2πr, yielding mvr = nh/(2π)!',
};

export const X14_FORMULA_TECHNIQUES: FormulaTechnique[] = [
  {
    id: 'tech-circle-center-v9', subject: 'Math', title: 'Fast Circle Centre & Radius Readout',
    pattern: 'x² + y² + 2gx + 2fy + c = 0 ⇒ Centre (−g, −f), Radius √(g² + f² − c)',
    howItWorks: 'Divide the x and y coefficients by −2 directly to read centre coordinates instantaneously without full algebraic expansion.',
    formulas: ['Centre = (−A/2, −B/2)', 'r = √((A/2)² + (B/2)² − c)'],
    watchOut: 'Always verify coefficients of x² and y² equal +1 BEFORE reading −A/2 and −B/2!',
  },
];

// ── World Map (+30 places -> 106 total) ──────────────────────────────────────
export const X14_WORLD_PLACES: WorldPlace[] = [
  // South Asia & Strategic Mountains / Rivers
  { id: 'siachen-v9', name: 'Siachen Glacier', kind: 'landmark', region: 'south-asia', continent: 'Asia', lat: 35.42, lon: 77.10, tag: '76 km · Eastern Karakoram', summary: 'Longest glacier outside Earth’s polar ice caps and world’s highest elevated glaciated frontier.', examRelevance: 'Often compared in Pakistan geography MCQs against Biafo and Baltoro glaciers.' },
  { id: 'tarbela-v9', name: 'Tarbela Dam (Indus)', kind: 'landmark', region: 'south-asia', continent: 'Asia', lat: 34.09, lon: 72.70, tag: 'World’s largest earth-fill dam', summary: 'Multi-purpose earth-and-rockfill embankment spanning the Indus River in Haripur, KP.', examRelevance: 'Classic river trap: Tarbela = Indus; Mangla = Jhelum.' },
  { id: 'khyber-pass-v9', name: 'Khyber Pass', kind: 'landmark', region: 'south-asia', continent: 'Asia', lat: 34.09, lon: 71.15, tag: '1,070 m · Peshawar–Kabul', summary: 'Historic mountain gorge through the Spin Ghar (Safed Koh) range linking Peshawar with Afghanistan.', examRelevance: 'Major trade & historical gateway into the Indus basin.' },
  { id: 'bolan-pass-v9', name: 'Bolan Pass', kind: 'landmark', region: 'south-asia', continent: 'Asia', lat: 29.88, lon: 67.35, tag: 'Toba Kakar · Quetta–Sibi', summary: 'Mountain pass linking Quetta with Sibi across the Kirthar/Sulaiman ranges toward Kandahar.', examRelevance: 'Primary southern corridor through Balochistan highlands.' },
  { id: 'colombo-v9', name: 'Sri Lanka', kind: 'country', region: 'south-asia', continent: 'Asia', lat: 6.93, lon: 79.86, capital: 'Sri Jayawardenepura Kotte / Colombo', currency: 'LKR', tag: 'Pearl of Indian Ocean · SAARC', summary: 'Tropical island republic separated from India across the narrow Palk Strait and Gulf of Mannar.', examRelevance: 'Legislature sits in Sri Jayawardenepura Kotte while Colombo serves executive/commercial functions.' },
  { id: 'maldives-v9', name: 'Maldives', kind: 'country', region: 'south-asia', continent: 'Asia', lat: 4.17, lon: 73.51, capital: 'Malé', currency: 'MVR', tag: 'Lowest-lying SAARC coral nation', summary: '1,192 low-elevation coral islands scattered across atolls in the northern Indian Ocean.', examRelevance: 'Smallest Asian country by area and population; average natural elevation ~1.5 m.' },
  // Middle East & Central Asia
  { id: 'tashkent-v9', name: 'Uzbekistan', kind: 'country', region: 'middle-east', continent: 'Asia', lat: 41.30, lon: 69.24, capital: 'Tashkent', currency: 'UZS', tag: 'Doubly landlocked · Samarkand', summary: 'Central Asian Silk Road hub home to Samarkand, Bukhara, and Khiva along the Amu–Syr corridor.', examRelevance: 'One of only two doubly landlocked nations on Earth (alongside Liechtenstein).' },
  { id: 'baku-v9', name: 'Azerbaijan', kind: 'country', region: 'middle-east', continent: 'Asia / Europe', lat: 40.41, lon: 49.87, capital: 'Baku', currency: 'AZN', tag: 'Caspian Sea · ECO partner', summary: 'Caucasus nation bordering the Caspian Sea; Baku lies 28 m below mean ocean sea level.', examRelevance: 'ECO partner state and major Caspian energy transit hub.' },
  { id: 'amman-v9', name: 'Jordan', kind: 'country', region: 'middle-east', continent: 'Asia', lat: 31.95, lon: 35.91, capital: 'Amman', currency: 'JOD', tag: 'Petra · Dead Sea rift', summary: 'Levantine kingdom sharing the Dead Sea shoreline (~−430 m, lowest land elevation on Earth).', examRelevance: 'Borders Saudi Arabia, Iraq, Syria, Palestine/West Bank & Red Sea Gulf of Aqaba.' },
  { id: 'oman-v9', name: 'Oman', kind: 'country', region: 'middle-east', continent: 'Asia', lat: 23.59, lon: 58.38, capital: 'Muscat', currency: 'OMR', tag: 'Musandam · Hormuz coast', summary: 'Arabian Sea sultanate whose Musandam exclave directly guards the southern Strait of Hormuz.', examRelevance: 'Maritime neighbour directly across the Arabian Sea from Gwadar.' },
  { id: 'doha-v9', name: 'Qatar', kind: 'country', region: 'middle-east', continent: 'Asia', lat: 25.29, lon: 51.53, capital: 'Doha', currency: 'QAR', tag: 'Persian Gulf peninsula · LNG', summary: 'Sovereign peninsula projecting into the Persian Gulf connecting major Gulf sea trade lanes.', examRelevance: 'One of the highest per-capita LNG exporters globally; hosted FIFA 2022.' },
  { id: 'kuwait-v9', name: 'Kuwait', kind: 'country', region: 'middle-east', continent: 'Asia', lat: 29.38, lon: 47.98, capital: 'Kuwait City', currency: 'KWD', tag: 'Northern Gulf · OIC/OPEC', summary: 'At the northwestern head of the Persian Gulf near the Shatt al-Arab estuary.', examRelevance: 'Kuwaiti Dinar (KWD) consistently holds the highest single-unit nominal currency exchange rate.' },
  // Europe
  { id: 'vienna-v9', name: 'Austria (Vienna)', kind: 'country', region: 'europe', continent: 'Europe', lat: 48.21, lon: 16.37, capital: 'Vienna', currency: 'EUR', tag: 'IAEA & OPEC HQs · Danube', summary: 'Danube capital hosting IAEA, OPEC Secretariat, UNIDO, and UN Office at Vienna.', examRelevance: 'Always pair IAEA + OPEC headquarters with Vienna.' },
  { id: 'brussels-v9', name: 'Belgium (Brussels)', kind: 'country', region: 'europe', continent: 'Europe', lat: 50.85, lon: 4.35, capital: 'Brussels', currency: 'EUR', tag: 'EU & NATO HQs', summary: 'Benelux crossroads hosting the European Commission, European Parliament sessions & NATO.', examRelevance: 'Key international-organisations GK answer: NATO + EU HQ = Brussels.' },
  { id: 'stockholm-v9', name: 'Sweden', kind: 'country', region: 'europe', continent: 'Europe', lat: 59.33, lon: 18.07, capital: 'Stockholm', currency: 'SEK', tag: 'Nobel Prizes · Scandinavia', summary: 'Largest Nordic country spanning 14 central islands in Stockholm; administers Physics/Chemistry/Medicine/Lit Nobel awards.', examRelevance: 'All Nobel Prizes EXCEPT Peace (Oslo, Norway) are awarded in Stockholm.' },
  { id: 'oslo-v9', name: 'Norway', kind: 'country', region: 'europe', continent: 'Europe', lat: 59.91, lon: 10.75, capital: 'Oslo', currency: 'NOK', tag: 'Nobel Peace · Fjords', summary: 'Scandinavian coastal state famous for deep glacial fjords and Arctic Midnight Sun.', examRelevance: 'Oslo awards the annual Nobel Peace Prize (Dec 10).' },
  { id: 'athens-v9', name: 'Greece', kind: 'country', region: 'europe', continent: 'Europe', lat: 37.98, lon: 23.73, capital: 'Athens', currency: 'EUR', tag: 'Mediterranean · Acropolis', summary: 'Southeastern European peninsula bridging the Aegean and Ionian Seas with over 2,000 islands.', examRelevance: 'Birthplace of classical Euclidean geometry and modern Olympic revival (1896).' },
  { id: 'english-channel-v9', name: 'English Channel / Strait of Dover', kind: 'strait', region: 'europe', continent: 'Ocean / Strait', lat: 50.65, lon: 0.70, tag: 'UK ↔ France · Channel Tunnel', summary: 'Busy Atlantic shipping sea lane separating southern Great Britain from northern France.', examRelevance: 'Crossed beneath the seabed by the 50.45 km Eurotunnel linking Folkestone & Calais.' },
  // East & Southeast Asia / Pacific
  { id: 'singapore-v9', name: 'Singapore', kind: 'country', region: 'east-asia', continent: 'Asia', lat: 1.35, lon: 103.82, capital: 'Singapore', currency: 'SGD', tag: 'Malacca node · Equator 1°N', summary: 'City-state island at the southern tip of the Malay Peninsula guarding the eastern Strait of Malacca.', examRelevance: 'Major global transshipment port and ASEAN founding member.' },
  { id: 'vietnam-v9', name: 'Vietnam', kind: 'country', region: 'east-asia', continent: 'Asia', lat: 21.03, lon: 105.85, capital: 'Hanoi', currency: 'VND', tag: 'Mekong Delta · South China Sea', summary: 'S-shaped Southeast Asian nation stretching along the South China Sea from Red River to Mekong Delta.', examRelevance: 'Capital is Hanoi (north), whereas Ho Chi Minh City is the largest southern economic hub.' },
  { id: 'taiwan-strait-v9', name: 'Taiwan Strait', kind: 'strait', region: 'east-asia', continent: 'Ocean / Strait', lat: 24.50, lon: 119.50, tag: 'East China ↔ South China Sea', summary: '180 km maritime corridor separating Fujian coastal mainland from Taiwan island.', examRelevance: 'High-volume Northeast Asia maritime shipping bottleneck.' },
  { id: 'baikal-v9', name: 'Lake Baikal', kind: 'landmark', region: 'east-asia', continent: 'Asia', lat: 53.56, lon: 108.16, tag: '1,642 m deep · ~20% fresh water', summary: 'Ancient continental rift lake in southern Siberia holding ~20% of Earth’s unfrozen surface freshwater.', examRelevance: 'Unmatched exam triad: deepest lake + oldest lake + largest freshwater volume.' },
  // Americas
  { id: 'mexico-v9', name: 'Mexico', kind: 'country', region: 'americas', continent: 'North America', lat: 19.43, lon: -99.13, capital: 'Mexico City', currency: 'MXN', tag: 'USMCA · Gulf of Mexico', summary: 'High-plateau North American republic spanning from the Rio Grande down to the Yucatan and Chiapas.', examRelevance: 'Mexico City sits inside an elevated ~2,240 m volcanic basin.' },
  { id: 'argentina-v9', name: 'Argentina', kind: 'country', region: 'americas', continent: 'South America', lat: -34.60, lon: -58.38, capital: 'Buenos Aires', currency: 'ARS', tag: 'Andes · Aconcagua 6,961 m', summary: 'Spans the fertile Pampas grasslands, Patagonian steppe, and Andes crest Aconcagua (tallest peak outside Asia).', examRelevance: 'Mount Aconcagua (6,961 m) is the highest mountain in both the Southern and Western Hemispheres.' },
  { id: 'chile-andes-v9', name: 'Chile (Atacama & Magellan)', kind: 'country', region: 'americas', continent: 'South America', lat: -33.45, lon: -70.67, capital: 'Santiago', currency: 'CLP', tag: 'Atacama Desert · Longest NS coast', summary: 'Long narrow Pacific country cradling the hyper-arid Atacama Desert (ideal for ALMA radio telescopes).', examRelevance: 'Atacama holds the driest non-polar desert distinction on Earth.' },
  { id: 'magellan-strait-v9', name: 'Strait of Magellan', kind: 'strait', region: 'americas', continent: 'Ocean / Strait', lat: -53.45, lon: -70.90, tag: 'Natural Atlantic ↔ Pacific strait', summary: 'Navigable southern sea passage separating mainland South America from Tierra del Fuego.', examRelevance: 'Served historic sailing ships before the 1914 Panama Canal.' },
  // Africa & Oceania
  { id: 'ethiopia-v9', name: 'Ethiopia (Addis Ababa)', kind: 'country', region: 'africa-oceania', continent: 'Africa', lat: 9.03, lon: 38.74, capital: 'Addis Ababa', currency: 'ETB', tag: 'African Union HQ · Blue Nile', summary: 'Horn of Africa highland republic feeding ~85% of Nile flood volume via the Blue Nile (Abbay).', examRelevance: 'Addis Ababa hosts the permanent African Union (AU) headquarters.' },
  { id: 'algeria-v9', name: 'Algeria', kind: 'country', region: 'africa-oceania', continent: 'Africa', lat: 36.75, lon: 3.06, capital: 'Algiers', currency: 'DZD', tag: 'Largest African country · Sahara', summary: 'Largest sovereign country in Africa and Arab world by area (~2.38M km²), stretching from Mediterranean to central Sahara.', examRelevance: 'Became largest African state by area after South Sudan split from Sudan in 2011.' },
  { id: 'tangier-morocco-v9', name: 'Atlas Mountains', kind: 'landmark', region: 'africa-oceania', continent: 'Africa', lat: 31.10, lon: -7.90, tag: 'North Africa · Toubkal 4,167 m', summary: 'Mountain system spanning Morocco, Algeria, and Tunisia dividing Mediterranean moisture from the Sahara.', examRelevance: 'Classic physical-geography fold belt along North-West Africa.' },
  { id: 'great-barrier-reef-v9', name: 'Great Barrier Reef', kind: 'landmark', region: 'africa-oceania', continent: 'Oceania', lat: -18.29, lon: 147.70, tag: '2,300 km coral ecosystem', summary: 'Earth’s largest living coral reef system stretching in the Coral Sea off Queensland, Australia.', examRelevance: 'World’s largest single structure formed by living marine organisms.' },
  { id: 'iceland-v9', name: 'Iceland (Reykjavík)', kind: 'country', region: 'europe', continent: 'Europe', lat: 64.15, lon: -21.94, capital: 'Reykjavík', currency: 'ISK', tag: 'Geothermal island · Arctic Circle', summary: 'Volcanic North Atlantic island straddling the Mid-Atlantic Ridge rift powered largely by geothermal & hydro energy.', examRelevance: 'Reykjavík (~64°N) is the world’s northernmost sovereign capital city.' },
  { id: 'poland-v9', name: 'Poland', kind: 'country', region: 'europe', continent: 'Europe', lat: 52.23, lon: 21.01, capital: 'Warsaw', currency: 'PLN', tag: 'Vistula Basin · EU/Central Europe', summary: 'Central European lowland country stretching from Baltic shores in Gdansk to the Carpathian Tatra peaks.', examRelevance: 'Vistula River flows through Warsaw to the Baltic Sea.' },
  { id: 'madagascar-v9', name: 'Madagascar', kind: 'country', region: 'africa-oceania', continent: 'Africa', lat: -18.88, lon: 47.51, capital: 'Antananarivo', currency: 'MGA', tag: 'Fourth-largest island · Baobabs', summary: 'Separated from southeast Africa across the Mozambique Channel with unique endemic lemurs & baobabs.', examRelevance: 'World’s fourth-largest island by area (after Greenland, New Guinea, and Borneo).' },
  { id: 'tanzania-v9', name: 'Tanzania & Mt. Kilimanjaro', kind: 'country', region: 'africa-oceania', continent: 'Africa', lat: -6.79, lon: 39.21, capital: 'Dodoma', currency: 'TZS', tag: '5,895 m · Africa highest peak', summary: 'East African nation bordering Lake Victoria, Serengeti, and Mount Kilimanjaro (Africa’s tallest mountain).', examRelevance: 'Trap check: Official capital is Dodoma (not Dar es Salaam, the commercial port).' },
  { id: 'peru-v9', name: 'Peru (Andes & Lake Titicaca)', kind: 'country', region: 'americas', continent: 'South America', lat: -12.05, lon: -77.04, capital: 'Lima', currency: 'PEN', tag: 'Machu Picchu · Pacific Andes', summary: 'Andean republic spanning arid Pacific coast, high Altiplano peaks, and headwaters of the Amazon River.', examRelevance: 'Shares Lake Titicaca (~3,812 m) with Bolivia as the highest major navigable lake on Earth.' },
  { id: 'neelum-kashmir-v9', name: 'Neelum Valley & Muzaffarabad', kind: 'landmark', region: 'south-asia', continent: 'Asia', lat: 34.37, lon: 73.47, tag: 'Jhelum–Neelum confluence · AJ&K', summary: 'Lush crescent Himalayan valley watered by the Neelum (Kishanganga) joining the Jhelum at Domel.', examRelevance: 'Major hydropower corridor and capital confluence in Azad Jammu & Kashmir.' },
];

export const X14_WORLD_FLAGS: WorldFlagSpec[] = [
  { id: 'sweden-v9', country: 'Sweden', region: 'Europe / Scandinavia', capital: 'Stockholm', type: 'nordic', colors: ['#006AA7', '#FECC00'], symbolism: 'Blue field with golden-yellow offset Nordic cross inspired by medieval royal coats of arms.' },
  { id: 'norway-v9', country: 'Norway', region: 'Europe / Scandinavia', capital: 'Oslo', type: 'nordic', colors: ['#BA0C2F', '#00205B', '#FFFFFF'], symbolism: 'Crimson field carrying an indigo blue Nordic cross outlined in crisp white.' },
  { id: 'greece-v9', country: 'Greece', region: 'Europe', capital: 'Athens', type: 'greece', colors: ['#0D5EAF', '#FFFFFF'], symbolism: 'Nine alternating blue-and-white stripes for nine syllables of "Eleftheria i Thanatos" with canton cross.' },
  { id: 'qatar-v9', country: 'Qatar', region: 'Middle East', capital: 'Doha', type: 'qatar', colors: ['#FFFFFF', '#8D1B3D'], symbolism: 'Nine-point serrated border separating white hoist from Al-Adaam maroon field (9th Trucial Emirate).' },
  { id: 'austria-v9', country: 'Austria', region: 'Europe', capital: 'Vienna', type: 'tri-h', colors: ['#ED2939', '#FFFFFF', '#ED2939'], symbolism: 'Red–white–red horizontal triband dating back to the 13th-century Babenberg heraldic banner.' },
  { id: 'mexico-v9', country: 'Mexico', region: 'North America', capital: 'Mexico City', type: 'tri-v', colors: ['#006847', '#FFFFFF', '#CE1126'], symbolism: 'Green (hope), white (unity), and red (patriotism) vertical tricolour.' },
];

export const X14_WORLD_NATURE: WorldNatureEntry[] = [
  { id: 'nat-monal-v9', name: 'Himalayan Monal & Western Tragopan', kind: 'animal', lat: 34.45, lon: 73.60, region: 'south-asia', biome: 'Temperate Himalayan Conifer Forest', regionsSummary: 'Neelum Valley, Kaghan, Palas Valley (Kohistan), KP & Kashmir', note: 'Iridescent high-elevation pheasants whose protection anchors forest conservation in northern Pakistan.' },
  { id: 'nat-chakhor-v9', name: 'Chukar Partridge (Pakistan National Bird)', kind: 'animal', lat: 33.80, lon: 71.90, region: 'south-asia', biome: 'Rocky Hills & Foothill Scrub', regionsSummary: 'Margalla hills, KP, Balochistan & Potohar rocky slopes', note: 'Distinctive black-banded upland gamebird designated Pakistan’s national bird.' },
  { id: 'nat-olive-v9', name: 'Wild Mediterranean / Kahu Olive', kind: 'tree', lat: 32.85, lon: 72.80, region: 'south-asia', biome: 'Sub-tropical Foothill Scrub (Potohar)', regionsSummary: 'Potohar Plateau, Salt Range & Mediterranean basin', note: 'Drought-resilient evergreen tree successfully grafted across Chakwal & KP as an edible-oil crop.' },
  { id: 'nat-baobab-v9', name: 'African Baobab (Adansonia)', kind: 'tree', lat: -19.00, lon: 44.50, region: 'africa-oceania', biome: 'Dry Savanna & Semi-Arid Woodland', regionsSummary: 'Madagascar, Sub-Saharan Africa & Northwestern Australia', note: 'Can store up to 100,000+ litres of water inside swollen fibrous trunks to survive long dry seasons.' },
  { id: 'nat-date-palm-v9', name: 'Date Palm (Phoenix dactylifera)', kind: 'fruit', lat: 26.95, lon: 64.10, region: 'middle-east', biome: 'Arid Oasis & Riverine Valley', regionsSummary: 'Panjgur & Turbat (Makran), Khairpur, Arabian Peninsula & Tigris–Euphrates', note: 'Deep-rooted oasis staple tree nourishing desert travellers for over 5,000 years.' },
  { id: 'nat-kiwi-v9', name: 'Kiwi Bird (Flightless Nocturnal)', kind: 'animal', lat: -41.30, lon: 174.00, region: 'africa-oceania', biome: 'Temperate Rainforest', regionsSummary: 'New Zealand islands', note: 'Uniquely lays an egg weighing ~20% of the mother’s body weight and senses earthworms by nostril tip.' },
  { id: 'nat-giant-panda-v9', name: 'Giant Panda', kind: 'animal', lat: 30.80, lon: 103.50, region: 'east-asia', biome: 'Subalpine Bamboo Mist Forest', regionsSummary: 'Sichuan, Shaanxi & Gansu mountains, China', note: 'Specialised carnivore-order mammal whose diet is ~99% bamboo shoots and stems.' },
  { id: 'nat-ginkgo-v9', name: 'Ginkgo Biloba (Living Fossil Tree)', kind: 'tree', lat: 30.30, lon: 119.50, region: 'east-asia', biome: 'Temperate Mountain Deciduous Forest', regionsSummary: 'Tianmu Mountain, eastern China (cultivated in parks worldwide)', note: 'Sole surviving species of Ginkgophyta (~270M+ years lineage) turning bright fan-leaf gold each autumn.' },
];

// ── Timelines (+56 distinct non-overlapping events across all 4 tracks) ──────
export const X14_EVENTS: Ev[] = [
  // Pakistan Movement
  { y: 1877, when: '1877', t: 'MAO College Upgrade at Aligarh', d: 'Sir Syed Ahmad Khan’s Aligarh school became Mohammedan Anglo-Oriental College, later Aligarh Muslim University (1920).', track: 'Pakistan Movement' },
  { y: 1913, when: '1913', t: 'Quaid-e-Azam Joins All-India Muslim League', d: 'Muhammad Ali Jinnah joined the Muslim League while working to build Hindu–Muslim constitutional unity.', track: 'Pakistan Movement' },
  { y: 1924, when: '1924', t: 'Shafi League & Lahore Muslim Session Revival', d: 'League leadership reaffirmed separate electorates and provincial rights amid Khilafat aftermath.', track: 'Pakistan Movement' },
  { y: 1938, when: 'Dec 1938', t: 'Patna Session Bestows Title Quaid-e-Azam Widely', d: 'Muslim League reorganised across provinces after 1937 election lessons, mobilising grass-roots support.', track: 'Pakistan Movement' },
  { y: 1940, when: '19 Mar 1940', t: 'Khaksar Firing Incident Preceding Lahore Session', d: 'Tense prelude days before the historic Minto Park annual Muslim League session in Lahore.', track: 'Pakistan Movement' },
  { y: 1944, when: 'Sep 1944', t: 'Gandhi–Jinnah Talks in Bombay', d: 'Weeks of direct correspondence over the C. R. Formula ended with Jinnah insisting on full sovereign Lahore Resolution zones.', track: 'Pakistan Movement' },
  { y: 1946, when: '16 Aug 1946', t: 'Direct Action Day Declared', d: 'Called after Congress repudiated compulsory provincial grouping clauses in the Cabinet Mission Plan.', track: 'Pakistan Movement' },
  { y: 1947, when: '17 Aug 1947', t: 'Radcliffe Boundary Award Published', d: 'Boundary demarcation of Punjab and Bengal released three days after independence ceremonies.', track: 'Pakistan Movement' },
  // State & Constitution
  { y: 1947, when: '30 Sep 1947', t: 'Pakistan Admitted to United Nations', d: 'Pakistan became a UN member state (one vote against by Afghanistan, later withdrawn).', track: 'State & Constitution' },
  { y: 1953, when: '1953', t: 'Bogra Formula Proposed', d: 'Prime Minister Muhammad Ali Bogra tabled a bicameral parity compromise to resolve East–West wing representation.', track: 'State & Constitution' },
  { y: 1954, when: 'Aug 1954', t: 'Pakistan National Anthem Officially Approved', d: 'Poet Hafeez Jalandhari’s Persian-Urdu lyrics set to Ahmad G. Chagla’s 1949 tune adopted nationally.', track: 'State & Constitution' },
  { y: 1955, when: '14 Oct 1955', t: 'One Unit Scheme Establishes West Pakistan Province', d: 'Merged four western units into a single province for parity with East Bengal ahead of the 1956 Constitution.', track: 'State & Constitution' },
  { y: 1959, when: 'Oct 1959', t: 'Basic Democracies System Introduced', d: 'Four-tier local electoral college formed an 80,000-member constituency under Ayub Khan’s regime.', track: 'State & Constitution' },
  { y: 1966, when: '10 Jan 1966', t: 'Tashkent Declaration Signed', d: 'Peace accord between Pakistan and India restoring pre-war troop lines following the 1965 conflict.', track: 'State & Constitution' },
  { y: 1967, when: 'Jul 1967', t: 'Mangla Dam Operational on Jhelum River', d: 'First major storage reservoir completed under the Indus Basin Project, supplying hydro power & irrigation.', track: 'State & Constitution' },
  { y: 1969, when: '25 Mar 1969', t: 'Legal Framework Order Era Begins (Yahya Khan)', d: 'Abrogated 1962 Constitution, dissolved One Unit, and prepared for Pakistan’s first 1970 direct general elections.', track: 'State & Constitution' },
  { y: 1970, when: '7 Dec 1970', t: 'First Nationwide Adult-Franchise General Elections', d: 'One-person-one-vote elections returned Awami League majority in East Wing and PPP majority in West Wing.', track: 'State & Constitution' },
  { y: 1976, when: '1976', t: 'Tarbela Dam Storage Commissioned on Indus', d: 'Completed Earth’s largest earth-filled dam by structural volume, dramatically expanding Pakistan’s canal storage.', track: 'State & Constitution' },
  { y: 1988, when: '2 Dec 1988', t: 'Benazir Bhutto Sworn In as Prime Minister', d: 'First woman elected to lead the government of a Muslim-majority state in modern history.', track: 'State & Constitution' },
  { y: 2017, when: '9 Jun 2017', t: 'Pakistan Becomes Full Member of SCO', d: 'Admitted alongside India at the Astana Summit into the Shanghai Cooperation Organisation.', track: 'State & Constitution' },
  // Science & Computing
  { y: 1543, when: '1543', t: 'Copernicus Heliocentric Model Published', d: 'De revolutionibus placed the Sun near the centre of planetary orbits, triggering the Copernican Revolution.', track: 'Science & Computing' },
  { y: 1609, when: '1609', t: 'Kepler’s First Two Laws of Planetary Motion', d: 'Established elliptical planetary orbits and equal areas swept in equal times.', track: 'Science & Computing' },
  { y: 1796, when: '1796', t: 'Edward Jenner Smallpox Vaccination', d: 'Demonstrated protective immunisation using cowpox, laying the foundation for modern immunology.', track: 'Science & Computing' },
  { y: 1859, when: '1859', t: 'Darwin Publishes On the Origin of Species', d: 'Presented natural selection as the primary driver of biological adaptation and speciation.', track: 'Science & Computing' },
  { y: 1869, when: '1869', t: 'Mendeleev’s Periodic Table of Elements', d: 'Arranged known elements by atomic weight & chemical family, accurately predicting missing gallium and germanium.', track: 'Science & Computing' },
  { y: 1895, when: 'Nov 1895', t: 'Wilhelm Röntgen Discovers X-Rays', d: 'Captured first medical radiograph of bones, launching diagnostic imaging and earning the 1901 first Physics Nobel.', track: 'Science & Computing' },
  { y: 1900, when: '1900', t: 'Max Planck Quantum Hypothesis (E = hf)', d: 'Proposed discrete blackbody energy quanta to solve the ultraviolet catastrophe, founding quantum theory.', track: 'Science & Computing' },
  { y: 1911, when: '1911', t: 'Rutherford Nuclear Atom & Onnes Superconductivity', d: 'Gold-foil scattering proved a tiny dense positive nucleus; helium-cooled mercury hit zero resistance.', track: 'Science & Computing' },
  { y: 1924, when: '1924', t: 'de Broglie Matter Wavelength Hypothesis', d: 'Proposed λ = h/p for moving particles, verified shortly by Davisson–Germer electron diffraction.', track: 'Science & Computing' },
  { y: 1928, when: '1928', t: 'Alexander Fleming Discovers Penicillin', d: 'Observed Penicillium mould inhibiting Staphylococcus bacteria, launching the antibiotic medical age.', track: 'Science & Computing' },
  { y: 1938, when: 'Dec 1938', t: 'Nuclear Fission Discovered (Hahn, Strassmann, Meitner)', d: 'Slow neutrons split Uranium-235 nuclei into lighter fragments releasing immense binding energy.', track: 'Science & Computing' },
  { y: 1953, when: 'Apr 1953', t: 'DNA Double Helix Structure Published', d: 'Watson, Crick, Rosalind Franklin X-ray data (Photo 51) & Wilkins revealed complementary A-T / G-C genetic pairing.', track: 'Science & Computing' },
  { y: 1958, when: 'Sep 1958', t: 'Integrated Circuit Demonstrated (Kilby & Noyce)', d: 'Placed multiple transistors cleanly on one semiconductor chip, enabling compact computers and phones.', track: 'Science & Computing' },
  { y: 1964, when: '1964', t: 'Cosmic Microwave Background & BASIC Language', d: 'Penzias & Wilson detected Big Bang relic radiation while Kemeny & Kurtz created beginner-friendly BASIC.', track: 'Science & Computing' },
  { y: 1972, when: '1972', t: 'Dennis Ritchie Creates C Language at Bell Labs', d: 'Structured systems language powering UNIX, OS kernels, embedded firmware & modern compilers.', track: 'Science & Computing' },
  { y: 1983, when: '1 Jan 1983', t: 'TCP/IP Adopted as Standard ARPANET Protocol', d: 'Unified incompatible regional networks into one interoperable Internet architecture.', track: 'Science & Computing' },
  { y: 1995, when: '1995', t: 'JavaScript, Java 1.0 & PHP Created', d: 'Gave web browsers client-side interactivity and cross-platform server software in a single landmark year.', track: 'Science & Computing' },
  { y: 2003, when: 'Apr 2003', t: 'Human Genome Project Completed', d: 'Mapped ~3 billion human DNA base pairs cleanly ahead of schedule for open biomedical research.', track: 'Science & Computing' },
  { y: 2021, when: '25 Dec 2021', t: 'James Webb Space Telescope Launched', d: 'Infrared flagship observatory deployed at Sun–Earth L2 probing earliest galaxies & exoplanet atmospheres.', track: 'Science & Computing' },
  // Islamic History
  { y: 615, when: '615 CE', t: 'First Migration (Hijrah) to Abyssinia', d: 'Early persecuted Muslims sought refuge under the just Christian ruler Najashi (Negus) in Aksum.', track: 'Islamic History' },
  { y: 620, when: 'c. 620 CE', t: 'Al-Isra wal-Mi‘raj & Pledge of Aqabah', d: 'Night Journey to Al-Aqsa and the Ansar pledges that prepared the peaceful move to Madinah.', track: 'Islamic History' },
  { y: 634, when: '634 CE', t: 'Compilation of Quran Initiated Under Abu Bakr (RA)', d: 'Following Battle of Yamama, Zayd ibn Thabit (RA) led careful written verification of complete revelation.', track: 'Islamic History' },
  { y: 644, when: '644 CE', t: 'Umar ibn al-Khattab (RA) Concludes Justice Reforms', d: 'Established Hijri calendar, public Diwan treasury stipends, judicial independence, and Garrison cities (Basra/Kufa).', track: 'Islamic History' },
  { y: 651, when: 'c. 651 CE', t: 'Standardised Uthmani Mushaf Distributed', d: 'Caliph Uthman (RA) dispatched verified official Quranic copies across major Islamic provinces.', track: 'Islamic History' },
  { y: 711, when: '711 CE', t: 'Tariq ibn Ziyad Enters Al-Andalus', d: 'Crossed the Strait of Gibraltar, initiating centuries of Moorish learning in Cordoba & Granada.', track: 'Islamic History' },
  { y: 786, when: '786–809 CE', t: 'Reign of Harun al-Rashid & Baghdad Golden Age', d: 'Baghdad blossomed into an unrivalled world centre of paper mills, hospitals, jurisprudence & astronomy.', track: 'Islamic History' },
  { y: 813, when: 'c. 813–833 CE', t: 'Al-Khwarizmi Publishes Compendious Book on Algebra', d: 'Systematic linear & quadratic balancing methods under Abbasid patronage laid algebra’s global foundation.', track: 'Islamic History' },
  { y: 870, when: '870 CE', t: 'Imam al-Bukhari Completes Sahih al-Bukhari', d: 'Rigorous isnad chain-criticism methodology set the gold standard for hadith authentication.', track: 'Islamic History' },
  { y: 970, when: '970 CE', t: 'Al-Azhar Mosque Founded in Cairo', d: 'Grew into one of the world’s premier enduring centres of Arabic scholarship and Islamic jurisprudence.', track: 'Islamic History' },
  { y: 1025, when: '1025 CE', t: 'Ibn Sina Completes Al-Qanun fi al-Tibb', d: 'The Canon of Medicine served as standard medical reference across Islamic lands and Europe for centuries.', track: 'Islamic History' },
  { y: 1325, when: '1325–1354 CE', t: 'Ibn Battuta Journeys Across Africa, Eurasia & India', d: 'Moroccan scholar chronicled ~117,000 km across Dar al-Islam including Multan and Delhi.', track: 'Islamic History' },
  { y: 1377, when: '1377 CE', t: 'Ibn Khaldun Writes the Muqaddimah', d: 'Introduced cyclical historiography, sociology (asabiyyah), and division-of-labour economic theory.', track: 'Islamic History' },
  { y: 1453, when: '29 May 1453', t: 'Ottoman Sultan Mehmed II Enters Constantinople', d: 'Rebuilt Istanbul into an imperial seat bridging Europe, Anatolia, and Black Sea routes.', track: 'Islamic History' },
  { y: 1556, when: '1556–1605 CE', t: 'Mughal Administrative Expansion Across Subcontinent', d: 'Standardised Todar Mal revenue measurement and Urdu–Persian literary synthesis in South Asia.', track: 'Islamic History' },
  { y: 1703, when: '1703–1762 CE', t: 'Shah Waliullah Dehlawi Reform & Quran Translation', d: 'Translated the Quran into accessible Persian and called for intellectual renewal across Muslim India.', track: 'Islamic History' },
  { y: 1893, when: '12 Nov 1893', t: 'Durand Line Frontier Agreement Signed', d: 'Defined the western administrative frontier demarcation between British India and Afghanistan.', track: 'Pakistan Movement' },
  { y: 1901, when: 'Nov 1901', t: 'North-West Frontier Province (NWFP / KP) Carved', d: 'Separated frontier districts from Punjab into a distinct Chief Commissioner province.', track: 'Pakistan Movement' },
  { y: 1920, when: '1920', t: 'Hijrat Movement & Non-Cooperation Peak', d: 'Mass anti-colonial protest campaign amidst post-WWI Khilafat & Rowlatt turmoil.', track: 'Pakistan Movement' },
  { y: 1936, when: '1 Apr 1936', t: 'Sindh Separated from Bombay Presidency', d: 'Fulfilled one of Quaid-e-Azam’s key Fourteen Points granting Sindh separate provincial status.', track: 'Pakistan Movement' },
  { y: 1950, when: '1950', t: 'Pakistan Joins Colombo Plan & IMF / World Bank', d: 'Entered early Commonwealth economic cooperation and international financial institutions.', track: 'State & Constitution' },
  { y: 1974, when: '1974', t: 'Second Constitutional Amendment & Karachi Nuclear Reactor Milestone', d: 'National Assembly passed unanimous constitutional settlement alongside early KANUPP operation era.', track: 'State & Constitution' },
  { y: 2002, when: '2002', t: 'Higher Education Commission (HEC) Established', d: 'Replaced old University Grants Commission, transforming PhD funding and engineering universities in Pakistan.', track: 'State & Constitution' },
  { y: 2023, when: '2023–2024', t: 'Lunar South Pole & Open-Weights AI Breakthroughs', d: 'Chandrayaan-3 soft-landed near the lunar south pole while open-weight reasoning models scaled rapidly.', track: 'Science & Computing' },
  { y: 1800, when: '1800', t: 'Alessandro Volta Invents the Voltaic Pile Battery', d: 'Delivered Earth’s first continuous steady electric current source, unlocking electrochemistry and telegraphy.', track: 'Science & Computing' },
  { y: 1948, when: '1948', t: 'Claude Shannon Publishes Information Theory', d: 'Defined the bit and Shannon channel capacity limit, grounding all digital communication & compression.', track: 'Science & Computing' },
  { y: 756, when: '756 CE', t: 'Abd al-Rahman I Establishes Umayyad Emirate in Córdoba', d: 'Made Al-Andalus a celebrated Mediterranean centre of libraries, paper-making, astronomy, and botany.', track: 'Islamic History' },
  { y: 1096, when: 'c. 1096–1111 CE', t: 'Imam al-Ghazali Writes Ihya Ulum al-Din', d: 'Synthesised Islamic jurisprudence, ethics, and spiritual purification in Revival of the Religious Sciences.', track: 'Islamic History' },
];

export const X14_FACTS: Fact[] = [
  { id: 'xf14-1', topic: 'Nature', text: 'Two nations globally are doubly landlocked (surrounded exclusively by other landlocked countries): Uzbekistan in Central Asia and Liechtenstein in Europe.' },
  { id: 'xf14-2', topic: 'History', text: 'The Dead Sea shore between Jordan and Palestine sits roughly 430 metres below sea level — Earth’s lowest exposed landmass.' },
  { id: 'xf14-3', topic: 'Computing', text: 'Service Workers can listen to `notificationclick` and `TimestampTrigger` schedules cleanly over HTTPS even after browser tabs close.' },
  { id: 'xf14-4', topic: 'Science', text: 'Earth’s magnetic angle of dip shifts smoothly from 0° horizontal at the magnetic equator to 90° vertical at the magnetic poles.' },
  { id: 'xf14-5', topic: 'Math', text: 'Dividing x and y coefficients by −2 immediately reveals the centre (−g, −f) of any standard circle x² + y² + 2gx + 2fy + c = 0.' },
  { id: 'xf14-6', topic: 'Space', text: 'The James Webb Space Telescope orbits the Sun–Earth L2 Lagrange point ~1.5 million km away to shield its infrared mirrors from heat.' },
];

export const X14_QUOTES: Quote[] = [
  { id: 'xq14-1', theme: 'Learning', text: 'Knowledge without steady practice fades; practice without curiosity grows mechanical.', by: 'NOVA Study Principle' },
  { id: 'xq14-2', theme: 'Focus', text: 'A single 20-minute Python or math problem before bed keeps neural skills sharp without burnout.', by: 'Spacing Habit Rule' },
  { id: 'xq14-3', theme: 'Courage', text: 'Geography and history stop feeling huge the moment you pin every place on a map in your own head.', by: 'Visual Atlas Maxim' },
  { id: 'xq14-4', theme: 'Effort', text: 'Consistency over forty ordinary days quietly outperforms heroics packed into one panicked night.', by: 'Board Prep Maxim' },
];

export const X14_RIDDLES: Riddle[] = [
  { id: 'r-x14-geo1', kind: 'Math & Logic', q: 'From me you must cross TWO separate landlocked borders before ever touching an open ocean, and Samarkand lies inside me. Who am I?', a: 'Uzbekistan (doubly landlocked!).', hint: 'Only Uzbekistan and Liechtenstein share this trait!', why: 'All five of Uzbekistan’s neighbours are themselves landlocked.' },
  { id: 'r-x14-phy1', kind: 'Math & Logic', q: 'Place a free magnetic compass vertically near my pole and I point straight down (90°); carry me to my equator and I lie completely flat (0°). What angle measures me?', a: 'Magnetic Angle of Dip (Inclination δ).', hint: 'Physics Ch. 14 Electromagnetism!', why: 'Dip angle tracks Earth’s magnetic field inclination relative to the horizontal.' },
  { id: 'r-x14-cs1', kind: 'Computer Science', q: 'In SQL I run AFTER rows form summary groups, throwing out any department whose average score fails your cutoff. WHERE cannot do my job. Who am I?', a: 'The HAVING clause.', hint: 'Pairs right after GROUP BY.', why: 'HAVING filters aggregated groups after GROUP BY evaluates.' },
];

export const X14_GK_ITEMS: GkEntry[] = [
  { id: 'gk14-1', cat: 'World Geography', q: 'Doubly Landlocked Countries of the World', a: 'Only two sovereign countries require crossing at least two borders to reach open ocean: Uzbekistan (Central Asia) and Liechtenstein (Europe).', examTip: 'Classic competitive-exam geography stumper!', tags: ['uzbekistan', 'liechtenstein', 'landlocked'] },
  { id: 'gk14-2', cat: 'Organisations', q: 'Vienna vs Brussels vs Stockholm Nobel Split', a: 'Vienna hosts IAEA & OPEC; Brussels hosts EU Commission & NATO; Stockholm awards 5 Nobel Prizes while Oslo (Norway) awards Nobel Peace Prize.', examTip: 'Never confuse Stockholm vs Oslo for the Nobel Peace Prize.', tags: ['nobel', 'iaea', 'nato', 'oslo'] },
];

export const X14_GK_CAPITALS: GkCapital[] = [
  { country: 'Austria', capital: 'Vienna', currency: 'Euro (EUR)', region: 'Europe', note: 'Hosts IAEA and OPEC headquarters' },
  { country: 'Belgium', capital: 'Brussels', currency: 'Euro (EUR)', region: 'Europe', note: 'Hosts European Union & NATO headquarters' },
  { country: 'Uzbekistan', capital: 'Tashkent', currency: 'Uzbekistani Som (UZS)', region: 'Asia', note: 'One of only two doubly landlocked countries globally' },
  { country: 'Ethiopia', capital: 'Addis Ababa', currency: 'Ethiopian Birr (ETB)', region: 'Africa', note: 'Hosts the African Union (AU) headquarters' },
];

export const X14_GK_MCQS: GkMcq[] = [
  { cat: 'World Geography', q: 'Which two countries on Earth are doubly landlocked (surrounded only by other landlocked states)?', o: ['Nepal and Bhutan', 'Uzbekistan and Liechtenstein', 'Mongolia and Switzerland', 'Bolivia and Paraguay'], a: 1, why: 'Only Uzbekistan (bordered by Turkmenistan/Kazakhstan/Kyrgyzstan/Tajikistan/Afghanistan) and Liechtenstein (Switzerland/Austria) are doubly landlocked.' },
  { cat: 'Organisations', q: 'In which city is the annual Nobel Peace Prize presented every December?', o: ['Stockholm', 'Geneva', 'Oslo', 'Vienna'], a: 2, why: 'Under Alfred Nobel’s will, Oslo (Norway) awards the Peace Prize while Stockholm (Sweden) awards the other Nobel Prizes.' },
];

export const X14_BOOKS: Book[] = [
  {
    id: 'book-mind-for-numbers-v9', title: 'A Mind for Numbers', author: 'Barbara Oakley', year: 2014,
    cat: 'Learning & Study', level: 'Easy',
    blurb: 'How switching between focused problem-solving and diffuse breaks helps master math, physics & CS.',
    summary: 'Teaches chunking key formulas, spaced recall over illusions of competence, and tackling the hardest problem first.',
    ideas: ['Alternate intense 25-minute focus blocks with screen-free walking breaks so diffuse thinking integrates patterns.', 'Solve problems closed-book before checking worked solutions.'],
    takeaway: 'Never confuse recognising a printed solution with being able to derive it yourself in the exam hall.', fit: 'Ideal alongside NOVA Pomodoro & Exam Hall.',
  },
];

export const X14_CAREERS: Career[] = [
  {
    id: 'gis-earth-v9', title: 'GIS Geospatial Analyst & Remote Sensing Specialist', tags: ['data', 'hardware'],
    what: 'Build satellite flood maps, glacier-melt dashboards, agricultural yield trackers, and digital atlases.',
    skills: ['Coordinates & Haversine math', 'Python GeoPandas & raster imagery', 'Physics optics'],
    path: ['ICS / BS Geoinformatics or CS', 'Open-source QGIS & Python spatial labs', 'SUPARCO / Climate & Urban Mapping Engineer'],
    prepNow: ['Practise coordinate geometry, Python Lab & NOVA World Map projections'], tests: ['NET', 'PUCIT', 'COMSATS Test'],
  },
];

export const X14_CYBER: { t: string; c: string; d: string; fix: string }[] = [
  { t: 'Service Worker Origin & HTTPS Scope Guard', c: 'WebSec', d: 'Registering arbitrary untrusted third-party scripts at root Service Worker scope lets malicious updates intercept every future offline load.', fix: 'Register strictly same-origin `./sw.js` with minimal local notification/cache logic and zero remote `eval` or `importScripts`.' },
];

export const X14_PSYCH: PsychItem[] = [
  { t: 'Focused vs Diffuse Neural Modes', c: 'Focus', d: 'Stuck on a hard Calculus proof? Alternating 25 min intense focus with a relaxed offline break unlocks background diffuse synthesis.' },
];

export const X14_VIRTUES = [
  { t: 'Sidq & Verification (Truthful Precision)', d: 'Checking facts, citations, and calculations twice before sharing rather than passing along unverified claims.' },
];

export const X14_VICES = [
  { t: 'Illusion of Familiarity', d: 'Re-reading highlighted textbook lines three times without testing recall closed-book.' },
];

export const X14_LEGAL_MYTHS = [
  { myth: 'Posting or mirroring third-party copyrighted videos automatically qualifies as fair use if done without ads.', fact: 'Copyright exceptions depend on jurisdiction, transformative educational scope, and platform terms — always check creator licensing.' },
];

export const X14_ETHIC_SCENARIOS: { sit: string; opts: [string, string, string]; best: number; why: string }[] = [
  {
    sit: 'A study app prompts daily notifications when closed, and you notice it can spam 10 alerts at once when the phone wakes from battery saver.',
    opts: ['Let all 10 alerts flood the user tray', 'Coalesce catch-up nudges to at most 1 gentle non-spam prompt per wake', 'Disable all future reminders silently'],
    best: 1,
    why: 'Coalescing delayed reminders prevents alert fatigue while respecting the user’s chosen study schedule.',
  },
];

export const X14_UNIVERSITIES = [
  { name: 'IST (Institute of Space Technology)', city: 'Islamabad', test: 'IST / NAT Entry Score', fee: 'Medium (public federal)', note: 'Specialised public campus for Aerospace, Avionics, Space Science, Computing & Materials Engineering.' },
];

export const X14_AID_CHECKLIST = [
  'Track university financial-aid offices’ separate need-based fee waiver forms — many require submission right alongside admission applications.',
];

export const X14_VERSES = [
  { ref: 'At-Tawbah 9:119', ar: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَكُونُوا مَعَ الصَّادِقِينَ', tr: 'Ya ayyuhalladhina amanut-taqullaha wa kunu ma‘as-sadiqin', en: 'O believers, remain mindful of Allah and keep the company of those who are truthful.' },
];

export const X14_HADITH = [
  { src: 'Muslim 2586', en: 'He who does not thank people does not truly thank Allah (gratitude strengthens community).' },
];

export const X14_DUAS = [
  { name: 'Steadfastness & Clear Speech for Exams', ar: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي', tr: 'Rabbishrah li sadri wa yassir li amri', en: 'My Lord, expand my chest for me and make my task easy for me.' },
];

export const X14_HALAL_GUIDE: HalalItem[] = [
  { t: 'Respecting creator rights in media & study materials', status: 'halal', note: 'Save personal lectures, royalty-free talks, and openly licensed study clips while respecting original authors.' },
];

export const X14_ISLAMIC_TOPICS = [
  { t: 'Sidq (Truthfulness) in Learning & Speech', points: ['Verify sources accurately before forwarding messages or historical claims.', 'Keep academic work original and cite references honestly.'] },
];

export const X14_WRITING_TEMPLATES: WTemplate[] = [
  {
    id: 'compare-essay-v9', name: 'Comparative Analytical Paragraph / Essay', kind: 'Essay',
    purpose: 'Contrast two technologies, policies, or historical periods systematically using point-by-point criteria.',
    steps: ['Open with a clear thesis stating the core basis of comparison.', 'Dedicate each body paragraph to ONE criterion (e.g. Cost, Speed, Reliability) comparing both subjects side by side.', 'Close with a balanced synthesis noting where each excels.'],
    phrases: ['Whereas the former prioritises…, the latter excels when…', 'Both approaches converge on… yet diverge sharply regarding…'],
    checklist: ['Balanced criterion-by-criterion flow', 'Clear contrast linkers (whereas, conversely, similarly)', 'Specific evidence in every paragraph'],
    mistakes: ['Writing all of Subject A then all of Subject B without linking criteria'],
  },
];

export const X14_VOCAB = [
  { w: 'assiduous', m: 'showing constant, careful, hardworking attention to a task', ex: 'Assiduous daily revision builds deep fluency across Math and Physics.' },
  { w: 'veracious', m: 'habitually truthful and accurate in facts and reporting', ex: 'A veracious scholar cites every historical date accurately without guesswork.' },
  { w: 'immutable', m: 'unchanging over time and unable to be silently altered', ex: 'Cryptographic hashes protect backup manifests as immutable verification digests.' },
];

export const X14_URDU_DICT: UrduWord[] = [
  { u: 'شعور', r: 'shaoor', e: 'consciousness, awareness & perceptive understanding' },
  { u: 'مکالمہ', r: 'mukalama', e: 'dialogue, conversation between two voices' },
  { u: 'انکسار', r: 'inkisar', e: 'humility, modesty & gentle courtesy' },
];
