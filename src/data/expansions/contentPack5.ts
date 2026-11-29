// NOVA v4.2.0 content expansion — Content Pack 5.
// Additive, non-destructive study exemplars, glossary terms, formulas, flashcards,
// timelines, facts, quotes, riddles, and verified Python Lab exercises.
import type { SolvedAnswer } from '../subjects/solvedAnswers';
import type { Term } from '../subjects/glossary';
import type { Formula } from '../subjects/formulas';
import type { ExtraCard } from '../subjects/studyCards';
import type { Ev } from '../knowledge/timeline';
import type { Fact, Quote } from '../knowledge/dailyInspire';
import type { Riddle } from '../knowledge/riddles';
import type { PyExercise } from '../knowledge/toolsData';

export const X5_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  cs: [
    {
      id: 'cs-normalisation',
      title: 'Database normalisation (1NF to 3NF)',
      kind: 'Long answer',
      question: 'Explain why database normalisation is used and summarise 1NF, 2NF and 3NF with an example.',
      answer: [
        'Database normalisation organises relational tables to reduce redundant data and prevent insertion, update and deletion anomalies.',
        'First Normal Form (1NF): every column holds atomic (single) values and there are no repeating groups in a row. For example, split a comma-separated list of phone numbers into separate rows or a child table.',
        'Second Normal Form (2NF): the table is in 1NF and every non-key attribute depends on the whole primary key rather than only part of a composite key.',
        'Third Normal Form (3NF): the table is in 2NF and non-key attributes depend only on the primary key, not on another non-key column (no transitive dependencies).',
      ],
      selfCheck: [
        'Explains anomalies (insert, update, delete).',
        'Defines 1NF atomicity clearly.',
        'Distinguishes partial dependency (2NF) from transitive dependency (3NF).',
      ],
    },
    {
      id: 'cs-binary-search',
      title: 'Binary search trace',
      kind: 'Worked solution',
      question: 'Trace binary search to locate 23 in the sorted list [4, 9, 15, 23, 31, 42, 56].',
      answer: [
        'Initial bounds: low = 0, high = 6 (7 elements).',
        'Step 1: mid = (0 + 6) // 2 = 3. List[3] = 23.',
        'Target 23 equals List[3], so the search succeeds at index 3 in one comparison.',
        'Note: binary search requires the list to be sorted beforehand; each step halves the remaining search space, giving O(log n) worst-case comparisons.',
      ],
      selfCheck: [
        'States that the input list must be sorted.',
        'Tracks low, high and mid indexes accurately.',
        'Concludes with index and time-complexity note.',
      ],
    },
  ],
  physics: [
    {
      id: 'phy-capacitor-energy',
      title: 'Energy stored in a capacitor',
      kind: 'Worked solution',
      question: 'A 10 μF capacitor is charged to 12 V. Calculate the charge and energy stored.',
      answer: [
        'Given: C = 10 μF = 10 × 10⁻⁶ F; V = 12 V.',
        'Formulae: Q = CV and U = ½CV² (derived by integrating work dW = V dq = (q/C) dq).',
        'Charge: Q = (10 × 10⁻⁶) × 12 = 1.2 × 10⁻⁴ C (120 μC).',
        'Energy stored: U = 0.5 × (10 × 10⁻⁶) × 12² = 0.5 × 10⁻⁵ × 144 = 7.2 × 10⁻⁴ J (0.72 mJ).',
        'Alternative check: U = ½QV = 0.5 × (1.2 × 10⁻⁴) × 12 = 7.2 × 10⁻⁴ J (matches SI unit joule).',
      ],
      selfCheck: [
        'Converts microfarads (μF) to farads before multiplying.',
        'Calculates both Q and U with SI units.',
        'Checks order of magnitude (10⁻⁴ C and 10⁻⁴ J).',
      ],
    },
    {
      id: 'phy-photoelectric',
      title: 'Photoelectric threshold explanation',
      kind: 'Short answer',
      question: 'Why does electron emission in the photoelectric effect depend on light frequency rather than intensity alone?',
      answer: [
        'According to Einstein’s photon model, electromagnetic radiation delivers energy in discrete quanta called photons, each with energy E = hf.',
        'An electron needs at least the work function φ to escape the metal surface. If hf < φ, no single photon can eject an electron regardless of how bright (intense) the beam is.',
        'Increasing intensity at a frequency above the threshold increases the number of photons per second, which increases the photoelectric current, while maximum kinetic energy depends on frequency: Kmax = hf − φ.',
      ],
      selfCheck: [
        'Mentions photon energy E = hf and work function φ.',
        'Explains why low-frequency bright light fails below threshold.',
        'Distinguishes frequency (controls Kmax) from intensity (controls photocurrent).',
      ],
    },
  ],
  math: [
    {
      id: 'math-integration-parts',
      title: 'Integration by parts',
      kind: 'Worked solution',
      question: 'Evaluate ∫ x eˣ dx.',
      answer: [
        'Recall the formula: ∫ u dv = uv − ∫ v du.',
        'Choose u = x (so du = dx) and dv = eˣ dx (so v = eˣ).',
        'Substitute: ∫ x eˣ dx = x eˣ − ∫ eˣ dx = x eˣ − eˣ + C = eˣ(x − 1) + C.',
        'Quick check: differentiating eˣ(x − 1) gives eˣ(x − 1) + eˣ(1) = x eˣ.',
      ],
      selfCheck: [
        'States ∫ u dv = uv − ∫ v du.',
        'Chooses u and dv sensibly so the new integral simplifies.',
        'Includes constant C and verifies by differentiating.',
      ],
    },
    {
      id: 'math-bisection',
      title: 'Bisection bracket check',
      kind: 'Short answer',
      question: 'Show that f(x) = x³ − x − 2 has a root in [1, 2] and perform one bisection step.',
      answer: [
        'f(x) is a polynomial, so it is continuous on [1, 2].',
        'Evaluate endpoints: f(1) = 1 − 1 − 2 = −2 (< 0) and f(2) = 8 − 2 − 2 = 4 (> 0).',
        'Because f(1) and f(2) have opposite signs, by the Intermediate Value Theorem there is at least one root in (1, 2).',
        'Midpoint c = (1 + 2)/2 = 1.5; f(1.5) = 3.375 − 1.5 − 2 = −0.125 (< 0). Since f(1.5) and f(2) have opposite signs, the new bracket is [1.5, 2].',
      ],
      selfCheck: [
        'Notes continuity on the closed interval.',
        'Verifies opposite signs at endpoints.',
        'Picks the sub-interval whose endpoints retain opposite signs.',
      ],
    },
    {
      id: 'math-kinematics',
      chapter: 'Kinematics of Motion in a Straight Line',
      title: 'Instantaneous velocity & rest time',
      kind: 'Worked solution',
      question: 'A particle moves along a straight line with displacement s(t) = t³ − 6t² + 9t metres. Find when it is instantaneously at rest and its acceleration at t = 2 s.',
      answer: [
        'Differentiate s(t) with respect to t to get velocity: v(t) = ds/dt = 3t² − 12t + 9.',
        'Set v(t) = 0: 3(t² − 4t + 3) = 0 ⇒ 3(t − 1)(t − 3) = 0, so the particle is momentarily at rest at t = 1 s and t = 3 s.',
        'Differentiate v(t) to get acceleration: a(t) = dv/dt = 6t − 12.',
        'At t = 2 s: a(2) = 6(2) − 12 = 0 m s⁻².',
      ],
      selfCheck: [
        'Uses v = ds/dt and a = dv/dt correctly.',
        'Solves v(t) = 0 to identify both times.',
        'States correct SI units.',
      ],
    },
  ],
  english: [
    {
      id: 'eng-precis-steps',
      title: 'Writing a clear précis',
      kind: 'Short answer',
      question: 'Outline four rules to follow when writing a précis of an unseen passage.',
      answer: [
        'Read the passage at least twice to identify the central idea and give it a concise, relevant title.',
        'Select only essential points; omit examples, anecdotes, repetitions and decorative figures of speech.',
        'Write in your own words using indirect/third-person prose, keeping the target length near one-third of the original.',
        'Avoid adding personal opinions or facts absent from the source text, then proofread for grammar and coherence.',
      ],
      selfCheck: [
        'Includes title and roughly one-third length guideline.',
        'Uses own words and third-person / indirect speech.',
        'Excludes personal opinion and extra examples.',
      ],
    },
    {
      id: 'eng-pearl-greed',
      title: 'Theme of greed in The Pearl',
      kind: 'Long answer',
      question: 'Explain how the pearl transforms Kino’s hopes and relationships in John Steinbeck’s The Pearl.',
      answer: [
        'At first, Kino sees the great pearl as a symbol of hope: paying for Coyotito’s medical care, a proper church marriage and education.',
        'However, news of the pearl awakens greed in the town—from the doctor and pearl buyers to anonymous attackers—turning neighbours into rivals.',
        'Kino himself grows suspicious and obsessed, refusing fair caution even when Juana warns him that the pearl brings evil and danger.',
        'After the tragic death of Coyotito, Kino and Juana return and throw the pearl back into the sea, showing that true human dignity and family cannot be bought with wealth.',
      ],
      selfCheck: [
        'Traces the shift from hope to obsession and conflict.',
        'Mentions key characters (Kino, Juana, Coyotito) accurately.',
        'Connects the ending to the novel’s moral theme.',
      ],
    },
  ],
  pakstudies: [
    {
      id: 'pak-18th-amendment',
      title: 'Significance of the 18th Amendment',
      kind: 'Short answer',
      question: 'Summarise three major constitutional changes introduced by the 18th Amendment (2010).',
      answer: [
        'Provincial autonomy: abolished the Concurrent Legislative List, transferring many subjects (such as health and education) to provincial competence.',
        'Parliamentary balance: restored the parliamentary supremacy of the Prime Minister and Parliament by curtailing discretionary presidential powers to dissolve the National Assembly.',
        'Identity and institutions: renamed North-West Frontier Province as Khyber Pakhtunkhwa and strengthened institutions such as the Council of Common Interests (CCI).',
      ],
      selfCheck: [
        'States abolition of the Concurrent List.',
        'Mentions parliamentary balance / presidential powers.',
        'Includes provincial renaming and institutional coordination.',
      ],
    },
    {
      id: 'pak-energy-crisis',
      title: 'Addressing energy challenges in Pakistan',
      kind: 'Long answer',
      question: 'Discuss major causes of electricity shortages in Pakistan and suggest sustainable solutions.',
      answer: [
        'Causes include heavy reliance on imported fossil fuels, high transmission and distribution line losses, circular debt, seasonal dips in hydroelectric generation and inefficient appliances.',
        'Short- and medium-term measures: upgrade transmission grids, curb electricity theft, improve billing recovery and promote energy-efficient lighting and motors.',
        'Long-term diversification: expand domestic renewable sources (solar, wind, small and large hydropower), modernise storage/dispatch and align industrial demand with cleaner generation.',
        'Balanced planning ensures reliable power, lowers import bills and supports sustainable economic growth.',
      ],
      selfCheck: [
        'Covers both supply-side and distribution/financial causes.',
        'Proposes practical grid efficiency and renewable diversification.',
        'Maintains a balanced, analytical tone.',
      ],
    },
  ],
  urdu: [
    {
      id: 'urdu-markazi-khayal',
      title: 'نظم کا مرکزی خیال لکھنے کا طریقہ',
      kind: 'Short answer',
      question: 'کسی نظم کا مرکزی خیال تحریر کرتے وقت کن باتوں کا خیال رکھنا چاہیے؟',
      answer: [
        'مرکزی خیال سے مراد وہ بنیادی پیغام یا سوچ ہے جس کے گرد پوری نظم گھومتی ہے۔',
        'پہلے پوری نظم غور سے پڑھ کر شاعر کا بنیادی مقصد سمجھیں، پھر اسے دو سے چار جامع جملوں میں سادہ اور مربوط اردو میں لکھیں۔',
        'مرکزی خیال میں ہر بند کی تفصیل، اشعار کی نقل یا غیر ضروری مثالیں شامل نہیں کی جاتیں۔',
      ],
      selfCheck: [
        'بنیادی پیغام واضح اور مختصر ہے۔',
        'تفصیلی تشریح کے بجائے خلاصۂ فکر بیان ہے۔',
        'زبان سادہ اور درست ہے۔',
      ],
    },
    {
      id: 'urdu-darkhwast',
      title: 'رسمی درخواست کا درست خاکہ',
      kind: 'Long answer',
      question: 'رسمی درخواست لکھنے کے بنیادی اجزا ترتیب سے بیان کریں۔',
      answer: [
        'مخاطب کا القاب و عہدہ: مثلاً “بخدمت جناب پرنسپل صاحب / صاحبہ” اور ادارے کا نام۔',
        'عنوان: مختصر اور واضح جملے میں درخواست کا مقصد تحریر کریں۔',
        'نفسِ مضمون: مؤدبانہ انداز میں اصل مدعا، وجہ اور گزارش بیان کریں۔',
        'اختتامی کلمات: “عین نوازش ہوگی” کے بعد “العارض / درخواست گزار” اور تاریخ درج کریں (امتحانی پرچے میں بورڈ کی ہدایت کے مطابق الف ب ج لکھیں)۔',
      ],
      selfCheck: [
        'ابتدائی مخاطب، عنوان، مضمون اور اختتام ترتیب سے ہیں۔',
        'زبان مؤدبانہ اور مختصر ہے۔',
        'امتحانی رازداری کے مطابق فرضی نام/الف ب ج کی نشاندہی ہے۔',
      ],
    },
  ],
  tarjuma: [
    {
      id: 'quran-adab-tilawat',
      title: 'تلاوتِ قرآن کے بنیادی آداب',
      kind: 'Short answer',
      question: 'تلاوت اور ترجمۂ قرآن مجید کے چار بنیادی آداب بیان کریں۔',
      answer: [
        'ظاہری پاکیزگی (وضو) اور مصحفِ پاک کا احترام ملحوظ رکھنا۔',
        'خلوصِ نیت اور توجہ کے ساتھ تعوذ و تسمیہ سے آغاز کرنا۔',
        'حروف کی درست ادائیگی (تجوید) اور ٹھہر ٹھہر کر ترتیل سے پڑھنا۔',
        'ترجمہ پڑھتے ہوئے سیاق و سباق اور مستند درسی رہنمائی کو سامنے رکھنا۔',
      ],
      selfCheck: [
        'ظاہری و باطنی آداب دونوں شامل ہیں۔',
        'تجوید و ترتیل کا ذکر ہے۔',
        'فہم کے لیے مستند ماخذ کی طرف رجوع بیان ہے۔',
      ],
    },
    {
      id: 'quran-tarjuma-notes',
      title: 'سورت کے مطالعے کے منظم نوٹس بنانا',
      kind: 'Long answer',
      question: 'کسی مقررہ سورت کے امتحانی مطالعے کے لیے منظم نوٹس تیار کرنے کا طریقہ بیان کریں۔',
      answer: [
        'سب سے پہلے سورت کا نام، مکی یا مدنی حیثیت اور درسی کتاب میں مقررہ آیات کی حد درج کریں۔',
        'دوسرے حصے میں مشکل عربی الفاظ کے معنی دو کالموں میں لکھیں اور بار بار دہرائیں۔',
        'تیسرے حصے میں درسی کتاب کے مطابق آیات کا بامحاورہ ترجمہ اور ان کا مرکزی مضمون واضح نکات میں ترتیب دیں۔',
        'آخر میں کتاب کے مشقی سوالات اور استاد کی نشان زدہ اہم باتیں شامل کر کے ہفتہ وار دہرائی کا شیڈول بنائیں۔',
      ],
      selfCheck: [
        'مقررہ آیات، الفاظ کے معنی، ترجمہ اور مشقی سوالات الگ الگ ہیں۔',
        'اپنی طرف سے غیر مصدقہ مفہوم شامل نہیں کیا گیا۔',
        'دہرائی کا عملی طریقہ واضح ہے۔',
      ],
    },
  ],
};

export const X5_GLOSSARY: Term[] = [
  { t: 'Queue', s: 'CS', d: 'A First-In, First-Out (FIFO) linear data structure where items are inserted at the rear and removed from the front.' },
  { t: 'Stack', s: 'CS', d: 'A Last-In, First-Out (LIFO) linear data structure supporting push and pop operations at one end.' },
  { t: 'Hash function', s: 'CS', d: 'A deterministic function that maps variable-size input data to a fixed-size digest or table index.' },
  { t: 'Lossless compression', s: 'CS', d: 'Encoding data so the original bits can be reconstructed identically on decompression.' },
  { t: 'Regression testing', s: 'CS', d: 'Re-running existing tests after code changes to verify that previously working features still pass.' },
  { t: 'Polymorphism', s: 'CS', d: 'The ability of different classes or functions to respond to the same interface in type-specific ways.' },
  { t: 'Encapsulation', s: 'CS', d: 'Bundling data and methods inside a class while restricting direct access to internal state.' },
  { t: 'ARP (Address Resolution Protocol)', s: 'CS', d: 'A local-network protocol that maps an IPv4 address to its link-layer MAC address.' },
  { t: 'Work function', s: 'PHY', d: 'The minimum photon energy needed to eject an electron from a metal surface in the photoelectric effect.' },
  { t: 'Threshold frequency', s: 'PHY', d: 'The minimum frequency of incident radiation capable of releasing photoelectrons from a given surface.' },
  { t: 'Polarisation', s: 'PHY', d: 'Restricting transverse wave oscillations to a single plane perpendicular to propagation.' },
  { t: 'Critical angle', s: 'PHY', d: 'The angle of incidence in a denser medium for which the refracted angle in the rarer medium is 90°.' },
  { t: 'Self-inductance', s: 'PHY', d: 'The property of a coil opposing changes in its own current, measured in henries (H).' },
  { t: 'Impedance', s: 'PHY', d: 'Total opposition to alternating current in an AC circuit, combining resistance and reactance.' },
  { t: 'Binding energy', s: 'PHY', d: 'The energy required to separate a nucleus completely into its individual protons and neutrons.' },
  { t: 'Wien’s displacement law', s: 'PHY', d: 'States that the peak wavelength emitted by a blackbody is inversely proportional to its absolute temperature.' },
  { t: 'Intermediate Value Theorem', s: 'MATH', d: 'A continuous function on [a, b] takes every value between f(a) and f(b); useful for bracketing roots.' },
  { t: 'Extraneous root', s: 'MATH', d: 'A candidate solution produced by algebraic manipulation (such as squaring) that does not satisfy the original equation.' },
  { t: 'Inflection point', s: 'MATH', d: 'A point on a curve where concavity changes sign from concave up to concave down or vice versa.' },
  { t: 'Separable differential equation', s: 'MATH', d: 'A first-order equation written as g(y) dy = f(x) dx so each side can be integrated independently.' },
  { t: 'Dot product', s: 'MATH', d: 'A scalar operation on two vectors equal to |a||b|cos θ; zero for perpendicular non-zero vectors.' },
  { t: 'Précis', s: 'ENG', d: 'A concise, objective summary preserving the main ideas of a passage in roughly one-third of its length.' },
  { t: 'Personification', s: 'ENG', d: 'A figure of speech attributing human qualities or actions to non-human objects or ideas.' },
  { t: 'Subjunctive mood', s: 'ENG', d: 'A verb form expressing wishes, hypothetical conditions, or formal recommendations.' },
  { t: 'Restrictive clause', s: 'ENG', d: 'A clause essential to identifying the noun it modifies; not set off by commas.' },
  { t: 'Waterlogging', s: 'PAK', d: 'Saturation of soil root zones by a rising water table, restricting oxygen flow to crops.' },
  { t: 'Council of Common Interests (CCI)', s: 'PAK', d: 'A constitutional forum for resolving policy and administrative matters shared between the federation and provinces.' },
  { t: 'Circular debt', s: 'PAK', d: 'A chain of unpaid obligations across power generators, distributors and fuel suppliers that strains energy supply.' },
];

export const X5_FORMULAS: Formula[] = [
  { s: 'Math', t: 'Calculus', n: 'd/dx ln(ax)', e: '1/x (x > 0)' },
  { s: 'Math', t: 'Calculus', n: '∫ sec x tan x dx', e: 'sec x + C' },
  { s: 'Math', t: 'Calculus', n: '∫ csc² x dx', e: '−cot x + C' },
  { s: 'Math', t: 'Calculus', n: 'Exponential growth/decay', e: 'y = y₀ e^(kt)' },
  { s: 'Math', t: 'Analytic', n: 'Circle centre from general form', e: '(−g, −f), r = √(g² + f² − c)' },
  { s: 'Math', t: 'Algebra', n: '2×2 determinant', e: 'det([[a,b],[c,d]]) = ad − bc' },
  { s: 'Math', t: 'Trig', n: 'cos⁻¹(−x)', e: 'π − cos⁻¹(x)' },
  { s: 'Physics', t: 'AC', n: 'Inductive reactance', e: 'X_L = 2πfL = ωL' },
  { s: 'Physics', t: 'AC', n: 'Capacitive reactance', e: 'X_C = 1 / (2πfC) = 1/(ωC)' },
  { s: 'Physics', t: 'AC', n: 'RLC series impedance', e: 'Z = √(R² + (X_L − X_C)²)' },
  { s: 'Physics', t: 'AC', n: 'Power factor', e: 'cos φ = R / Z' },
  { s: 'Physics', t: 'Optics', n: 'Critical angle', e: 'sin θ_c = n₂ / n₁ (n₁ > n₂)' },
  { s: 'Physics', t: 'Optics', n: 'Single-slit minimum', e: 'a sin θ = mλ (m = 1, 2, …)' },
  { s: 'Physics', t: 'Modern', n: 'Wien’s displacement law', e: 'λ_max T ≈ 2.898 × 10⁻³ m·K' },
  { s: 'Physics', t: 'Nuclear', n: 'Mass–energy equivalence', e: 'E = Δm c²' },
  { s: 'Physics', t: 'Gravitation', n: 'Orbital period (circular)', e: 'T² = (4π² / GM) r³' },
  { s: 'CS', t: 'Complexity', n: 'Selection sort worst case', e: 'O(n²) comparisons, O(n) swaps' },
  { s: 'CS', t: 'Complexity', n: 'Quick sort average case', e: 'O(n log n) time' },
  { s: 'CS', t: 'Complexity', n: 'Stack push / pop', e: 'O(1) time' },
  { s: 'CS', t: 'Networks', n: 'Throughput capacity', e: 'data = bandwidth_bps × time_s' },
  { s: 'CS', t: 'Number systems', n: 'Signed 8-bit max positive', e: '2⁷ − 1 = 127' },
];

export const X5_CARDS: ExtraCard[] = [
  { subject: 'CS', front: 'FIFO vs LIFO?', back: 'FIFO = Queue (First-In, First-Out); LIFO = Stack (Last-In, First-Out).' },
  { subject: 'CS', front: 'What does 2NF remove?', back: 'Partial dependencies where a non-key attribute depends on only part of a composite key.' },
  { subject: 'CS', front: 'What does 3NF remove?', back: 'Transitive dependencies where a non-key attribute depends on another non-key attribute.' },
  { subject: 'CS', front: 'Purpose of ARP?', back: 'Translates an IPv4 address to a local network MAC address.' },
  { subject: 'PHY', front: 'Unit of self-inductance?', back: 'Henry (H) — 1 V induced when current changes at 1 A/s.' },
  { subject: 'PHY', front: 'Series RLC impedance formula?', back: 'Z = √(R² + (X_L − X_C)²); minimum impedance = R at resonance.' },
  { subject: 'PHY', front: 'Which phenomenon proves light is transverse?', back: 'Polarisation.' },
  { subject: 'PHY', front: 'Beta-minus decay effect on Z and A?', back: 'Atomic number Z increases by 1; mass number A stays unchanged.' },
  { subject: 'MATH', front: 'd/dx ln(ax)?', back: '1/x (for x > 0).' },
  { subject: 'MATH', front: '∫ sec x tan x dx?', back: 'sec x + C.' },
  { subject: 'MATH', front: 'Condition for perpendicular vectors a and b?', back: 'Dot product a · b = 0.' },
  { subject: 'MATH', front: 'When does Newton–Raphson fail at a step?', back: 'When f′(xₙ) = 0 (division by zero).' },
  { subject: 'ENG', front: 'Restrictive vs non-restrictive clause?', back: 'Restrictive is essential (no commas); non-restrictive adds extra info (enclosed in commas).' },
  { subject: 'ENG', front: 'Recommended précis length?', back: 'About one-third of the original passage, in your own words and third-person prose.' },
  { subject: 'PAK', front: 'Where does a Money Bill originate in Pakistan?', back: 'In the National Assembly.' },
  { subject: 'PAK', front: 'Pass connecting Pakistan and China?', back: 'Khunjerab Pass (along the Karakoram Highway).' },
  { subject: 'PAK', front: 'Main cause of waterlogging and salinity?', back: 'Seepage from unlined canals combined with inadequate subsurface drainage.' },
  { subject: 'اردو', front: 'تشبیہ کے پانچ ارکان کون سے ہیں؟', back: 'مشبہ، مشبہ بہ، وجہِ شبہ، حرفِ تشبیہ، غرضِ تشبیہ۔' },
  { subject: 'اردو', front: 'تلمیح کیا ہے؟', back: 'کسی مشہور تاریخی، مذہبی یا ادبی واقعے کی طرف مختصر اشارہ۔' },
  { subject: 'قرآن', front: 'مکی اور مدنی سورتوں کی بنیادی تقسیم؟', back: 'ہجرتِ مدینہ سے قبل نازل ہونے والی مکی اور بعد میں نازل ہونے والی مدنی۔' },
  { subject: 'ETH', front: 'What is academic integrity?', back: 'Honest attribution of sources and submitting genuinely your own work without fabrication or plagiarism.' },
];

export const X5_EVENTS: Ev[] = [
  { track: 'Pakistan Movement', y: 1927, when: 'Mar 1927', t: 'Delhi Muslim Proposals', d: 'Muslim leaders offered to give up separate electorates in return for key constitutional safeguards.' },
  { track: 'Pakistan Movement', y: 1930, when: '1930–1932', t: 'Round Table Conferences', d: 'Three London conferences held to discuss constitutional reforms for British India.' },
  { track: 'Pakistan Movement', y: 1944, when: 'Sep 1944', t: 'Gandhi–Jinnah Talks', d: 'Bilateral correspondence and meetings in Bombay over the Lahore Resolution and self-determination.' },
  { track: 'State & Constitution', y: 1955, when: '1955', t: 'One Unit Scheme', d: 'West Pakistan provinces were merged into a single administrative unit until 1970.' },
  { track: 'State & Constitution', y: 1969, when: 'Sep 1969', t: 'OIC founded at Rabat', d: 'Pakistan participated as a founding member of the Organisation of Islamic Cooperation.' },
  { track: 'State & Constitution', y: 2018, when: 'May 2018', t: '25th Constitutional Amendment', d: 'Merged the former FATA regions into Khyber Pakhtunkhwa province.' },
  { track: 'Science & Computing', y: 1953, when: '1953', t: 'DNA double-helix structure', d: 'Franklin, Watson and Crick work revealed the helical molecular structure of DNA.' },
  { track: 'Science & Computing', y: 1965, when: '1965', t: 'Moore’s observation on transistors', d: 'Gordon Moore noted transistor density on integrated circuits was doubling roughly every one to two years.' },
  { track: 'Science & Computing', y: 2001, when: '2001', t: 'Wikipedia launched', d: 'Free collaborative online encyclopaedia launched, transforming open reference access.' },
  { track: 'Islamic History', y: 634, when: '634 CE', t: 'Compilation of the Mushaf under Abu Bakr (RA)', d: 'Zayd ibn Thabit (RA) led the careful compilation of written Quranic manuscripts into a unified copy.' },
  { track: 'Islamic History', y: 651, when: 'c. 651 CE', t: 'Standardisation under Uthman (RA)', d: 'Authoritative copies were prepared and distributed to major centres to preserve unified recitation.' },
  { track: 'Islamic History', y: 1000, when: 'c. 1000 CE', t: 'Al-Biruni’s scientific works', d: 'Al-Biruni wrote extensively on astronomy, geodesy, mathematics and history in South and Central Asia.' },
];

export const X5_FACTS: Fact[] = [
  { id: 'f5-sci-1', topic: 'Science', text: 'Helium was detected in the spectrum of the Sun in 1868 before it was isolated on Earth.' },
  { id: 'f5-sci-2', topic: 'Science', text: 'A single teaspoon of soil can contain billions of microorganisms, forming complex nutrient cycles.' },
  { id: 'f5-spa-1', topic: 'Space', text: 'Voyager 1 is the farthest human-made object from Earth and is travelling through interstellar space.' },
  { id: 'f5-spa-2', topic: 'Space', text: 'Venus rotates in the opposite direction to most planets, so the Sun rises in the west there.' },
  { id: 'f5-mat-1', topic: 'Math', text: 'Leonhard Euler introduced much of modern mathematical notation, including f(x), e, i and Σ.' },
  { id: 'f5-mat-2', topic: 'Math', text: 'Every even integer greater than 2 tested so far can be written as the sum of two primes (Goldbach’s conjecture, still unproven).' },
  { id: 'f5-com-1', topic: 'Computing', text: 'UTF-8 can represent every Unicode character while staying backwards-compatible with plain 7-bit ASCII.' },
  { id: 'f5-com-2', topic: 'Computing', text: 'A solid-state drive (SSD) stores bits as trapped electric charges in flash memory cells with no moving parts.' },
  { id: 'f5-his-1', topic: 'History', text: 'The Lahore Museum houses the famous Fasting Buddha sculpture and artefacts spanning Gandhara and Islamic periods.' },
  { id: 'f5-his-2', topic: 'History', text: 'Pakistan’s Badshahi Mosque in Lahore, completed in 1673 under Aurangzeb, was one of the largest mosques in the world for centuries.' },
  { id: 'f5-bod-1', topic: 'Body & Mind', text: 'Interleaving practice—mixing related problem types rather than doing one type twenty times—improves exam transfer.' },
  { id: 'f5-bod-2', topic: 'Body & Mind', text: 'Deep slow breathing lengthens exhalation and helps calm heart rate before an exam paper starts.' },
  { id: 'f5-nat-1', topic: 'Nature', text: 'The Markhor, Pakistan’s national animal, is a wild mountain goat adapted to steep rocky cliffs.' },
  { id: 'f5-nat-2', topic: 'Nature', text: 'Mangrove forests along Sindh’s coast protect shorelines from erosion and serve as nurseries for fish.' },
];

export const X5_QUOTES: Quote[] = [
  { id: 'q5-lea-1', theme: 'Learning', text: 'Study without desire spoils the memory, and it retains nothing that it takes in.', by: 'attributed to Leonardo da Vinci' },
  { id: 'q5-lea-2', theme: 'Learning', text: 'He who learns must suffer. And even in our sleep pain that cannot forget falls drop by drop upon the heart.', by: 'Aeschylus' },
  { id: 'q5-eff-1', theme: 'Effort', text: 'Discipline is choosing between what you want now and what you want most.', by: 'popular saying (author uncertain)' },
  { id: 'q5-eff-2', theme: 'Effort', text: 'It is not enough to be busy; so are the ants. The question is: what are we busy about?', by: 'Henry David Thoreau' },
  { id: 'q5-wis-1', theme: 'Wisdom', text: 'The beginning of wisdom is the definition of terms.', by: 'attributed to Socrates' },
  { id: 'q5-wis-2', theme: 'Wisdom', text: 'Knowledge is of two kinds: we know a subject ourselves, or we know where we can find information upon it.', by: 'Samuel Johnson' },
  { id: 'q5-cou-1', theme: 'Courage', text: 'Faith, Unity and Discipline.', by: 'Quaid-e-Azam Muhammad Ali Jinnah' },
  { id: 'q5-cou-2', theme: 'Courage', text: 'With faith, discipline and selfless devotion to duty, there is nothing worthwhile that you cannot achieve.', by: 'Quaid-e-Azam Muhammad Ali Jinnah' },
  { id: 'q5-foc-1', theme: 'Focus', text: 'Simplicity is about subtracting the obvious and adding the meaningful.', by: 'John Maeda' },
  { id: 'q5-foc-2', theme: 'Focus', text: 'Amateurs sit and wait for inspiration; the rest of us just get up and go to work.', by: 'Stephen King' },
];

export const X5_RIDDLES: Riddle[] = [
  { id: 'r5-w1', kind: 'Word', q: 'I have branches, yet no fruit, trunk, or leaves. What am I?', a: 'A bank (or a library / code repository)', hint: 'People visit me or open accounts with me.' },
  { id: 'r5-w2', kind: 'Word', q: 'The person who makes it sells it, the person who buys it never uses it, and the person who uses it never knows they are using it. What is it?', a: 'A coffin', hint: 'Think of a grim classic riddle.' },
  { id: 'r5-w3', kind: 'Word', q: 'I follow you everywhere in bright light, yet vanish completely in total darkness. What am I?', a: 'A shadow', hint: 'Look at the ground on a sunny afternoon.' },
  { id: 'r5-m1', kind: 'Math & Logic', q: 'A snail climbs 3 m up a 10 m wall each day and slips back 2 m each night. On which day does it reach the top?', a: 'Day 8', hint: 'Once it reaches 10 m during the day, it does not slip back that night.', why: 'After 7 full days/nights it is at 7 m; on day 8 it climbs 3 m to reach 10 m.' },
  { id: 'r5-m2', kind: 'Math & Logic', q: 'Using only addition, how can you add eight 8s to get 1,000?', a: '888 + 88 + 8 + 8 + 8', hint: 'You can group digits together to make multi-digit numbers.', why: '888 + 88 + 24 = 1000.' },
  { id: 'r5-m3', kind: 'Math & Logic', q: 'If you write every integer from 1 to 100, how many times do you write the digit 9?', a: '20 times', hint: 'Do not forget 99 has two 9s!', why: 'Ten times in the ones place (9..99) and ten times in the tens place (90..99).' },
  { id: 'r5-c1', kind: 'Computer Science', q: 'In binary, what comes immediately after 0111?', a: '1000', hint: 'Add 1 to decimal 7.', why: '0111₂ = 7, so +1 gives 8 = 1000₂.' },
  { id: 'r5-c2', kind: 'Computer Science', q: 'I am a mistake in logic where a loop condition never becomes false. What am I?', a: 'An infinite loop', hint: 'Your program keeps running without stopping.' },
  { id: 'r5-c3', kind: 'Computer Science', q: 'Which SQL keyword removes duplicate rows from a SELECT result?', a: 'DISTINCT', hint: 'Placed right after SELECT.' },
];

export const X5_PY_EXERCISES: PyExercise[] = [
  { title: 'Reverse a list slice', prompt: 'Given nums = [10, 20, 30, 40], print the last element using negative indexing.', hint: 'nums[-1]', starter: 'nums = [10, 20, 30, 40]\n', expected: ['40'] },
  { title: 'Count positives', prompt: 'Count how many numbers in [-2, 5, 0, 8, -1, 3] are strictly positive and print the count (3).', hint: 'if x > 0: count += 1', starter: 'vals = [-2, 5, 0, 8, -1, 3]\ncount = 0\n', expected: ['3'] },
  { title: 'Sum of squares', prompt: 'Compute 1² + 2² + 3² + 4² using a loop and print 30.', hint: 'total += i * i', starter: 'total = 0\nfor i in range(1, 5):\n    ', expected: ['30'] },
  { title: 'Multiples of 5', prompt: 'Print 5, 10, 15, 20 on separate lines using range.', hint: 'range(5, 21, 5)', starter: '', expected: ['5', '10', '15', '20'] },
  { title: 'Word initials', prompt: 'Given a = "HSSC" and b = "II", print "HSSC-II" using an f-string.', hint: 'print(f"{a}-{b}")', starter: 'a = "HSSC"\nb = "II"\n', expected: ['HSSC-II'] },
  { title: 'Min-Max span', prompt: 'Given scores = [64, 91, 77, 83], print max(scores) - min(scores) (27).', hint: 'max(scores) - min(scores)', starter: 'scores = [64, 91, 77, 83]\n', expected: ['27'] },
];
