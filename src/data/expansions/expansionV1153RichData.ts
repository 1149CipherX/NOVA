// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXPANSION PACK v11.53 — FBISE HSSC-II ICS New Syllabus Rich Data
// Fresh MCQs, worked board answers, flashcards, HSSC-II formulas, glossary,
// GK trivia, riddles, cyber/psych guides, books & careers.
// ═════════════════════════════════════════════════════════════════════════════
import type { Book } from '../knowledge/books';
import type { Career } from '../knowledge/careers';
import type { Fact, Quote } from '../knowledge/dailyInspire';
import type { GkCapital, GkEntry, GkMcq } from '../knowledge/generalKnowledge';
import type { CyberTechnique, PsychItem } from '../knowledge/knowledge';
import type { Riddle } from '../knowledge/riddles';
import type { Formula } from '../subjects/formulas';
import type { Term } from '../subjects/glossary';
import type { SolvedAnswer } from '../subjects/solvedAnswers';
import type { Mcq, StarterCard } from '../subjects/study';

interface RichSubjExtra {
  mcqs: Mcq[];
  shortQ: string[];
  longQ: string[];
  extraPoints?: Record<number, string[]>;
}

export const X18_SUBJECTS: Record<string, RichSubjExtra> = {
  math: {
    mcqs: [
      {
        q: 'Evaluate $\\lim_{x \\to 0} \\frac{e^{4x} - 1}{x}$:',
        o: ['$1$', '$4$', '$e^4$', '$0$'],
        a: 1,
        why: 'Multiply and divide by $4$: $4 \\cdot \\lim_{u \\to 0} \\frac{e^u - 1}{u} = 4(1) = 4$.',
      },
      {
        q: 'What is $\\frac{d}{dx}(\\sec x)$?',
        o: ['$\\sec^2 x$', '$\\sec x \\tan x$', '$-\\csc x \\cot x$', '$\\tan^2 x$'],
        a: 1,
        why: 'By differentiating $(\\cos x)^{-1}$, $\\frac{d}{dx}(\\sec x) = \\frac{\\sin x}{\\cos^2 x} = \\sec x \\tan x$.',
      },
      {
        q: 'Evaluate the indefinite integral $\\int \\frac{2x}{x^2 + 9}\\,dx$:',
        o: ['$\\ln(x^2 + 9) + C$', '$\\frac{1}{3}\\tan^{-1}(\\frac{x}{3}) + C$', '$2\\ln(x^2 + 9) + C$', '$\\frac{x^2}{x^2+9} + C$'],
        a: 0,
        why: 'Since the numerator $2x$ is the exact derivative of $x^2 + 9$, $\\int \\frac{f\'(x)}{f(x)}\\,dx = \\ln|f(x)| + C$.',
      },
      {
        q: 'The length of the latus rectum of the parabola $y^2 = 16x$ is:',
        o: ['$4$', '$8$', '$16$', '$32$'],
        a: 2,
        why: 'Comparing $y^2 = 16x$ with $y^2 = 4ax$ gives $4a = 16$, which equals the length of the latus rectum.',
      },
      {
        q: 'At a stationary point $x = c$ where $f\'(c) = 0$ and $f\'\'(c) < 0$, the function has a:',
        o: ['Local minimum', 'Local maximum', 'Point of inflection', 'Vertical asymptote'],
        a: 1,
        why: 'Negative second derivative means the curve is concave downward at $c$, indicating a local maximum.',
      },
    ],
    shortQ: [
      'Find $\\frac{dy}{dx}$ implicitly for the curve $x^2 + xy + y^2 = 7$.',
      'Evaluate $\\int_1^e \\frac{(\\ln x)^2}{x}\\,dx$ using substitution $u = \\ln x$.',
      'Determine the centre and radius of the circle $x^2 + y^2 - 6x + 8y - 11 = 0$.',
    ],
    longQ: [
      'Find the area bounded by the parabola $y = 4x - x^2$ and the x-axis using definite integration.',
      'Derive the equation of the tangent to the ellipse $\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1$ at the point $(x_1, y_1)$.',
    ],
  },
  physics: {
    mcqs: [
      {
        q: 'The work function $\\phi_0$ of a metal is $2.4\\text{ eV}$. If light of photon energy $4.1\\text{ eV}$ illuminates it, the maximum kinetic energy of emitted photoelectrons is:',
        o: ['$6.5\\text{ eV}$', '$1.7\\text{ eV}$', '$2.4\\text{ eV}$', '$0.6\\text{ eV}$'],
        a: 1,
        why: '$K_{\\max} = hf - \\phi_0 = 4.1 - 2.4 = 1.7\\text{ eV}$.',
      },
      {
        q: 'When dielectric constant $\\varepsilon_r = 4$ fills a parallel-plate capacitor kept at constant voltage $V$, stored electrostatic energy $U = \\frac{1}{2}CV^2$:',
        o: ['Drops by factor $4$', 'Becomes $4$ times larger', 'Remains unchanged', 'Drops by factor $16$'],
        a: 1,
        why: 'Capacitance $C = \\varepsilon_r C_0$ increases fourfold, and at constant $V$, $U \\propto C$, so $U$ becomes $4U_0$.',
      },
      {
        q: 'According to Heisenberg’s uncertainty principle, $\\Delta x \\cdot \\Delta p \\ge$:',
        o: ['$h/2\\pi$ (often $\\hbar/2$)', '$hc$', '$m c^2$', '$k_B T$'],
        a: 0,
        why: 'Position and momentum cannot simultaneously be measured with arbitrary precision ($\\Delta x\\,\\Delta p \\ge \\frac{\\hbar}{2}$).',
      },
      {
        q: 'After $3$ half-lives, what fraction of an initial radioactive sample remains undecayed?',
        o: ['$1/3$', '$1/6$', '$1/8$', '$7/8$'],
        a: 2,
        why: 'Remaining fraction is $(\\frac{1}{2})^n = (\\frac{1}{2})^3 = \\frac{1}{8}$.',
      },
    ],
    shortQ: [
      'Distinguish between threshold frequency $f_0$ and stopping potential $V_0$ in the photoelectric effect.',
      'Calculate the inductive reactance $X_L = 2\\pi f L$ of a $0.2\\text{ H}$ coil connected to a $50\\text{ Hz}$ AC supply.',
      'Explain pair production and state why minimum photon energy $1.022\\text{ MeV}$ is required.',
    ],
    longQ: [
      'Derive the relation for energy density $u = \\frac{1}{2}\\varepsilon_0 E^2$ inside a parallel-plate capacitor.',
      'Explain nuclear binding energy, mass defect, and compare nuclear fission and fusion with balanced examples.',
    ],
  },
  cs: {
    mcqs: [
      {
        q: 'In Python, which built-in function returns pairs of `(index, value)` while iterating over a list?',
        o: ['`zip()`', '`enumerate()`', '`range()`', '`map()`'],
        a: 1,
        why: '`enumerate(iterable)` yields clean `(index, item)` tuples without manual index counters.',
      },
      {
        q: 'Which SQL clause filters grouped aggregate results (such as `COUNT(*) > 3`) after `GROUP BY`?',
        o: ['`WHERE`', '`HAVING`', '`ORDER BY`', '`DISTINCT`'],
        a: 1,
        why: '`WHERE` filters individual rows before grouping; `HAVING` filters groups formed by `GROUP BY`.',
      },
      {
        q: 'Which OOP pillar lets a subclass provide a specialized version of a method defined in its parent class?',
        o: ['Polymorphism (method overriding)', 'Normalization', 'Syntax tokenization', 'Deadlock'],
        a: 0,
        why: 'Method overriding in subclasses lets objects respond uniquely to the same method signature.',
      },
      {
        q: 'Why is salted password hashing (such as PBKDF2/Argon2) superior to storing plain SHA-256 hashes?',
        o: ['Hashes become reversible for admin recovery', 'Unique random salts defeat precomputed rainbow tables across identical passwords', 'It compresses the database table by 90%', 'It skips HTTPS encryption'],
        a: 1,
        why: 'Even if two users share a password, unique per-user salts guarantee completely different hashes.',
      },
    ],
    shortQ: [
      'Explain the difference between a primary key, candidate key, and foreign key in RDBMS design.',
      'Trace what a recursive Python function requires to avoid hitting `RecursionError`.',
      'Compare waterfall SDLC with iterative/agile development for student software teams.',
    ],
    longQ: [
      'Explain 1NF, 2NF, and 3NF database normalization using an unnormalized Student-Course-Instructor table example.',
      'Design an object-oriented Python class hierarchy (`Person` -> `Student` and `Teacher`) demonstrating encapsulation and polymorphism.',
    ],
  },
  english: {
    mcqs: [
      {
        q: 'Identify the grammatical error in: "Neither the teacher nor the students was notified on time."',
        o: ['Incorrect tense in "notified"', 'Subject-verb agreement ("were" should match nearer plural subject "students")', '"Neither" requires "and"', 'Misplaced preposition "on time"'],
        a: 1,
        why: 'With `neither...nor`, the verb agrees in number with the closer subject (`students` -> `were`).',
      },
      {
        q: 'Which sentence correctly converts into indirect speech: He said, "Honesty is the best policy."',
        o: ['He said that honesty was the best policy.', 'He said that honesty is the best policy.', 'He asked if honesty was good.', 'He told honesty to be the best policy.'],
        a: 1,
        why: 'Universal truths and proverbs retain present tense even when the reporting verb is in past tense.',
      },
      {
        q: 'Choose the sentence with correct parallel structure:',
        o: ['She enjoys reading essays, solving integrals, and to write Python.', 'She enjoys reading essays, solving integrals, and writing Python.', 'She enjoys read essays, solve integrals, and writing Python.', 'She enjoys to read essays, solving integrals, and write Python.'],
        a: 1,
        why: 'Parallel items in a series must match grammatical form (all gerunds: `reading... solving... writing`).',
      },
    ],
    shortQ: [
      'Explain the difference between a metaphor and an extended conceit with one literary example each.',
      'Rewrite cleanly eliminating ambiguity: "While revising Physics, the power went out."',
    ],
    longQ: [
      'Write a balanced argumentative essay outline (thesis, three topic sentences, counterargument & rebuttal, conclusion) on "Offline-First Educational Technology in Pakistan".',
    ],
  },
  urdu: {
    mcqs: [
      {
        q: 'غزل کے پہلے شعر کو کیا کہتے ہیں جس کے دونوں مصرعے ہم قافیہ و ہم ردیف ہوں؟',
        o: ['مقطع', 'مطلع', 'ردیف', 'تخلص'],
        a: 1,
        why: 'غزل کا پہلا ہم قافیہ و ہم ردیف شعر مطلع کہلاتا ہے، جبکہ آخری شعر جس میں تخلص ہو مقطع کہلاتا ہے۔',
      },
      {
        q: 'وہ اسم جو کسی دوسرے لفظ سے نہ بنا ہو اور نہ اس سے کوئی اور کلمہ بنے، قواعد میں کیا کہلاتا ہے؟',
        o: ['اسمِ مصدر', 'اسمِ جامد', 'اسمِ مشتق', 'اسمِ معرفہ'],
        a: 1,
        why: 'جامد وہ کلمہ ہے جو نہ خود کسی سے بنے نہ اس سے مزید الفاظ نکلیں (مثلاً میز، پتھر)۔',
      },
    ],
    shortQ: [
      'تشبیہ اور استعارے میں بنیادی فرق مثالوں کے ساتھ واضح کریں۔',
      'مرزا غالب کے خطوط کو اردو نثر کا اہم سنگِ میل کیوں کہا جاتا ہے؟',
    ],
    longQ: [
      'قواعد کی رو سے اسمِ معرفہ کی اقسام (علم، ضمیر، اشارہ، موصول) مثالوں سمیت تحریر کریں۔',
    ],
  },
  tarjuma: {
    mcqs: [
      {
        q: 'سورۃ الحجرات میں کسی خبر پر عمل کرنے سے پہلے کیا حکم دیا گیا ہے؟',
        o: ['فوراً آگے پھیلا دیا جائے', 'تحقیق و تصدیق (تَبَیُّن) کی جائے', 'نظرانداز کر دیا جائے', 'صرف قیاس سے فیصلہ کیا جائے'],
        a: 1,
        why: 'آیت 6 میں واضح فرمایا گیا کہ اگر کوئی فاسق خبر لائے تو تحقیق کر لیا کرو تاکہ نادانی میں کسی کو نقصان نہ پہنچے۔',
      },
      {
        q: 'سورۃ لقمان میں حضرت لقمان علیہ السلام نے اپنے بیٹے کو سب سے پہلی نصیحت کس بات کی فرمائی؟',
        o: ['تجارت کرنے کی', 'اللہ کے ساتھ شرک نہ کرنے کی', 'سفر کرنے کی', 'خاموش رہنے کی'],
        a: 1,
        why: 'عقیدۂ توحید بنیاد ہے: فرمایا "یا بُنَیَّ لَا تُشْرِكْ بِاللَّهِ" کیونکہ شرک بہت بڑا ظلم ہے۔',
      },
    ],
    shortQ: [
      'سورۃ الاحزاب میں اخلاقی اور عائلی اصلاح کے دو نمایاں احکام تحریر کریں۔',
      'قرآنِ مجید میں "امانت" اور "عدل" کے مفہوم پر مختصر نوٹ لکھیں۔',
    ],
    longQ: [
      'سورۃ لقمان (آیات 13 تا 19) کی روشنی میں ایک باکردار طالب علم کی عملی صفات بیان کریں۔',
    ],
  },
  pakstudies: {
    mcqs: [
      {
        q: 'Which constitutional amendment in Pakistan strengthened provincial autonomy and transferred concurrent subjects in 2010?',
        o: ['8th Amendment', '14th Amendment', '18th Amendment', '25th Amendment'],
        a: 2,
        why: 'The 18th Amendment (2010) abolished the Concurrent Legislative List and empowered provinces.',
      },
      {
        q: 'Under the 1960 Indus Waters Treaty, control of the three western rivers (Indus, Jhelum, Chenab) was allocated to:',
        o: ['India', 'Pakistan', 'Shared equally 50-50', 'Nepal'],
        a: 1,
        why: 'The Indus Waters Treaty allocated Indus, Jhelum, and Chenab to Pakistan, and Ravi, Beas, and Sutlej to India.',
      },
    ],
    shortQ: [
      'Summarize three core Islamic provisions of the 1973 Constitution of Pakistan.',
      'Explain why Gwadar Deep-Sea Port holds strategic economic importance for CPEC and regional trade.',
    ],
    longQ: [
      'Trace the key constitutional milestones from the 1949 Objectives Resolution to the 1973 Constitution.',
    ],
  },
};

export const X18_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  math: [
    {
      id: 'math-implicit-v1153',
      title: 'Implicit differentiation of $x^2 + xy + y^2 = 7$',
      kind: 'Worked solution',
      question: 'Find $\\frac{dy}{dx}$ if $x^2 + xy + y^2 = 7$.',
      answer: [
        'Differentiate both sides term by term with respect to $x$.',
        'Apply the product rule to $xy$: $\\frac{d}{dx}(xy) = y + x\\frac{dy}{dx}$.',
        'Thus $2x + y + x\\frac{dy}{dx} + 2y\\frac{dy}{dx} = 0$.',
        'Collect $\\frac{dy}{dx}$ terms: $(x + 2y)\\frac{dy}{dx} = -(2x + y) \\implies \\frac{dy}{dx} = -\\frac{2x + y}{x + 2y}$.',
      ],
      selfCheck: ['Applied product rule to $xy$.', 'Remembered chain factor $\\frac{dy}{dx}$ on $y^2$.'],
    },
  ],
  physics: [
    {
      id: 'phy-rlc-impedance-v1153',
      title: 'Series $RLC$ Impedance & Resonance Calculation',
      kind: 'Worked solution',
      question: 'Find the resonance frequency of a circuit with $L = 0.25\\text{ H}$ and $C = 10\\,\\mu\\text{F}$.',
      answer: [
        'Convert $C = 10\\,\\mu\\text{F} = 10 \\times 10^{-6}\\text{ F} = 10^{-5}\\text{ F}$.',
        'Use $f_r = \\frac{1}{2\\pi\\sqrt{LC}}$.',
        'Compute $\\sqrt{LC} = \\sqrt{0.25 \\times 10^{-5}} = \\sqrt{2.5 \\times 10^{-6}} \\approx 1.581 \\times 10^{-3}\\text{ s}$.',
        'Hence $f_r \\approx \\frac{1}{2\\pi (1.581 \\times 10^{-3})} \\approx 100.7\\text{ Hz}$.',
      ],
      selfCheck: ['Converted $\\mu\\text{F}$ to farads.', 'Verified units: $1/\\sqrt{\\text{H}\\cdot\\text{F}} = \\text{Hz}$.'],
    },
  ],
  cs: [
    {
      id: 'cs-sql-having-v1153',
      title: 'Writing a clean `GROUP BY` + `HAVING` query',
      kind: 'Worked solution',
      question: 'Write SQL to display subjects whose average score exceeds 80 across at least 2 student attempts.',
      answer: [
        '`SELECT subject, ROUND(AVG(score), 1) AS avg_score, COUNT(*) AS attempts`',
        '`FROM exam_marks`',
        '`GROUP BY subject`',
        '`HAVING COUNT(*) >= 2 AND AVG(score) > 80 ORDER BY avg_score DESC;`',
      ],
      selfCheck: ['Used `HAVING` (not `WHERE`) on aggregate functions.', 'Ordered output meaningfully.'],
    },
  ],
};

export const X18_STARTER_CARDS: StarterCard[] = [
  { subject: 'MATH', front: 'Derivative of $\\ln(\\sec x + \\tan x)$?', back: '$\\sec x$ (hence $\\int \\sec x\\,dx = \\ln|\\sec x + \\tan x| + C$).' },
  { subject: 'MATH', front: 'Condition for two straight lines $y = m_1 x + c_1$ and $y = m_2 x + c_2$ to be perpendicular?', back: '$m_1 \\cdot m_2 = -1$.' },
  { subject: 'MATH', front: 'Standard substitution for $\\int \\sqrt{a^2 - x^2}\\,dx$?', back: 'Set $x = a\\sin\\theta$, $dx = a\\cos\\theta\\,d\\theta$.' },
  { subject: 'PHY', front: 'RMS current $I_{\\text{rms}}$ in terms of peak current $I_0$?', back: '$I_{\\text{rms}} = \\frac{I_0}{\\sqrt{2}} \\approx 0.707\\,I_0$.' },
  { subject: 'PHY', front: 'Decay constant $\\lambda$ from half-life $T_{1/2}$?', back: '$\\lambda = \\frac{\\ln 2}{T_{1/2}} \\approx \\frac{0.693}{T_{1/2}}$.' },
  { subject: 'CS', front: 'Big-O time complexity of inserting into a Python `dict` vs searching an unsorted `list`?', back: '`dict` lookup/insert is $O(1)$ average; unsorted `list` search is $O(n)$.' },
  { subject: 'CS', front: 'Difference between TCP and UDP?', back: 'TCP is connection-oriented and reliable (ACks/retransmission); UDP is connectionless and low-latency.' },
  { subject: 'ENG', front: 'Who vs Whom?', back: 'Use `who` as subject (`Who called?`); use `whom` as object (`To whom did you send it?`).' },
  { subject: 'QURAN', front: 'Core lesson of Surah Al-Hujurat (49:12) regarding backbiting?', back: 'Equates backbiting a fellow believer to eating their flesh; strictly forbidden along with suspicion & spying.' },
];

export const X18_FORMULAS: Formula[] = [
  { s: 'Math', t: 'Calculus', n: 'Derivative of $\\tan x$', e: '$\\frac{d}{dx}(\\tan x) = \\sec^2 x$' },
  { s: 'Math', t: 'Calculus', n: 'Derivative of $\\sec x$', e: '$\\frac{d}{dx}(\\sec x) = \\sec x \\tan x$' },
  { s: 'Math', t: 'Calculus', n: 'Exponential limit', e: '$\\lim_{x \\to 0} \\frac{e^x - 1}{x} = 1$' },
  { s: 'Math', t: 'Calculus', n: 'Standard arctan integral', e: '$\\int \\frac{dx}{a^2 + x^2} = \\frac{1}{a}\\tan^{-1}\\left(\\frac{x}{a}\\right) + C$' },
  { s: 'Math', t: 'Analytic', n: 'Circle general equation', e: '$x^2 + y^2 + 2gx + 2fy + c = 0$, centre $(-g,-f)$, $r = \\sqrt{g^2+f^2-c}$' },
  { s: 'Physics', t: 'Electrostatics', n: 'Capacitor energy density', e: '$u = \\frac{1}{2}\\varepsilon_0 \\varepsilon_r E^2$' },
  { s: 'Physics', t: 'AC Circuits', n: 'Power factor in AC circuit', e: '$P = V_{\\text{rms}} I_{\\text{rms}} \\cos\\theta,\\; \\cos\\theta = \\frac{R}{Z}$' },
  { s: 'Physics', t: 'Quantum', n: 'Heisenberg uncertainty relation', e: '$\\Delta x\\,\\Delta p \\ge \\frac{h}{4\\pi}$' },
  { s: 'Physics', t: 'Quantum', n: 'Photon momentum & energy', e: '$E = hf = \\frac{hc}{\\lambda},\\quad p = \\frac{h}{\\lambda}$' },
  { s: 'Physics', t: 'Nuclear', n: 'Activity decay law', e: '$A(t) = \\lambda N(t) = A_0 e^{-\\lambda t}$' },
  { s: 'CS', t: 'Complexity', n: 'Logarithmic search bound', e: '$T_{\\text{binary}}(n) = O(\\log_2 n)$' },
  { s: 'CS', t: 'Networks', n: 'Subnet usable hosts ($h$ host bits)', e: '$N_{\\text{hosts}} = 2^h - 2$' },
];

export const X18_GLOSSARY: Term[] = [
  { s: 'MATH', t: 'Concavity', d: 'Direction a curve bends: concave upward when $f\'\'(x) > 0$, concave downward when $f\'\'(x) < 0$.' },
  { s: 'MATH', t: 'Latus Rectum', d: 'Chord through the focus of a conic perpendicular to its principal axis.' },
  { s: 'PHY', t: 'Power Factor', d: 'Cosine of phase angle $\\theta$ between AC voltage and current ($\\cos\\theta = R/Z$).' },
  { s: 'PHY', t: 'Mass Defect', d: 'Difference between sum of free nucleon masses and actual bound nuclear mass ($\\Delta m$).' },
  { s: 'CS', t: 'Foreign Key', d: 'Column referencing another table’s Primary Key to enforce referential integrity.' },
  { s: 'CS', t: 'Salted Hash', d: 'One-way cryptographic digest computed from a password combined with unique random salt bytes.' },
  { s: 'ENG', t: 'Précis', d: 'Objective third-person summary condensed cleanly to about one-third of the original text length.' },
  { s: 'PAK', t: 'Concurrent List Abolition', d: 'Transfer of shared legislative subjects to provinces enacted by the 18th Amendment (2010).' },
];

export const X18_FACTS: Fact[] = [
  { id: 'f18_1', topic: 'Computing', text: 'SQLite—the same serverless relational SQL engine compiled inside NOVA Labs—is the single most widely deployed database engine on Earth.' },
  { id: 'f18_2', topic: 'Math', text: 'Leonhard Euler introduced modern mathematical notations including $e$, $i$, $f(x)$, and $\\Sigma$ for summation.' },
  { id: 'f18_3', topic: 'Science', text: 'Every photon carries zero rest mass yet delivers real momentum $p = h/\\lambda$, enabling spacecraft solar sails.' },
  { id: 'f18_4', topic: 'Body & Mind', text: 'Writing a 3-line summary immediately after closing a chapter improves 7-day retention far more than highlighting.' },
  { id: 'f18_5', topic: 'Space', text: 'Astronomical GPS satellites adjust atomic clocks for relativistic timing offsets (~38 microseconds per day) to keep navigation accurate.' },
  { id: 'f18_6', topic: 'History', text: 'Takshashila (Taxila) near Islamabad flourished as one of ancient South Asia’s great centres of astronomy, medicine, and logic.' },
];

export const X18_QUOTES: Quote[] = [
  { id: 'q18_1', theme: 'Focus', text: 'Consistency beats intensity: one calm page mastered every day builds an unshakable foundation.', by: 'NOVA Academic Guide' },
  { id: 'q18_2', theme: 'Learning', text: 'Read with a pen in hand; passive eyes glide past gaps that active recall catches immediately.', by: 'Study Craft Maxim' },
  { id: 'q18_3', theme: 'Wisdom', text: 'Doubt is not the enemy of mastery—untested certainty is.', by: 'Scientific Maxim' },
  { id: 'q18_4', theme: 'Effort', text: 'Respect the basics: grand derivations collapse quickly if one sign or unit is neglected.', by: 'HSSC-II Exam Coach' },
];

export const X18_GK_ITEMS: GkEntry[] = [
  {
    id: 'gk18_karakoram_highway',
    cat: 'Pakistan GK',
    q: 'Highest paved international highway connecting Pakistan and China across Khunjerab Pass',
    a: 'Karakoram Highway (N-35), crossing Khunjerab Pass at ~4,693 m elevation through Gilgit-Baltistan.',
    examTip: 'Known globally as the Eighth Wonder of the World and a central corridor link.',
    tags: ['kkh', 'khunjerab', 'n35', 'pakistan'],
  },
  {
    id: 'gk18_cern_pakistan',
    cat: 'Science & Space',
    q: 'Pakistan’s milestone status at CERN (European Organization for Nuclear Research)',
    a: 'Pakistan became an Associate Member State of CERN in July 2015—the first non-European Associate Member.',
    examTip: 'Pakistani physicists and engineers contribute hardware & computing to LHC experiments.',
    tags: ['cern', 'physics', 'pakistan', 'science'],
  },
];

export const X18_GK_CAPITALS: GkCapital[] = [
  { country: 'Croatia', capital: 'Zagreb', currency: 'Euro (EUR)', region: 'Europe' },
  { country: 'Estonia', capital: 'Tallinn', currency: 'Euro (EUR)', region: 'Europe' },
  { country: 'Oman', capital: 'Muscat', currency: 'Omani Rial (OMR)', region: 'Middle East' },
  { country: 'Uzbekistan', capital: 'Tashkent', currency: 'Uzbekistani Som (UZS)', region: 'Asia' },
];

export const X18_GK_MCQS: GkMcq[] = [
  {
    cat: 'Pakistan GK',
    q: 'At roughly what elevation does the Karakoram Highway cross the Khunjerab Pass?',
    o: ['2,100 m', '3,200 m', '4,693 m', '6,100 m'],
    a: 2,
    why: 'Khunjerab Pass sits at about 4,693 m above sea level along the Pakistan–China border.',
  },
  {
    cat: 'Science & Space',
    q: 'Which constant links photon frequency $f$ directly to energy $E = hf$?',
    o: ['Boltzmann constant $k_B$', 'Planck constant $h$', 'Avogadro constant $N_A$', 'Coulomb constant $k$'],
    a: 1,
    why: 'Max Planck introduced $h \\approx 6.626 \\times 10^{-34}\\text{ J}\\cdot\\text{s}$ to explain blackbody energy quanta.',
  },
];

export const X18_RIDDLES: Riddle[] = [
  { id: 'r18_1', kind: 'Math & Logic', q: 'What is the only even prime number, and why can no larger even integer ever be prime?', a: '$2$; every larger even integer is divisible by $2$.', hint: 'Check divisibility rules for even numbers.' },
  { id: 'r18_2', kind: 'Computer Science', q: 'In binary search over 1,024 sorted elements, how many comparisons suffice in the worst case?', a: 'At most $10$–$11$ comparisons ($2^{10} = 1024$).', hint: 'Compute $\\log_2(1024)$.' },
  { id: 'r18_3', kind: 'Word', q: 'What word stays grammatically correct and meaningful even though it is almost always spelled "wrong"?', a: 'The word `"wrong"`.', hint: 'Read the question literally!' },
];

export const X18_BOOKS: Book[] = [
  {
    id: 'b18_1',
    title: 'Atomic Habits',
    author: 'James Clear',
    year: 2018,
    cat: 'Mindset & Habits',
    level: 'Easy',
    blurb: 'How tiny 1% daily systems outperform short-lived willpower bursts.',
    summary: 'Clear shows that lasting habits hinge on four cues: make them obvious, attractive, easy, and satisfying. Reducing friction—like placing your Physics notebook open on your desk the night before—makes daily consistency automatic.',
    ideas: ['Design study cues visibly instead of relying on mood.', 'Never miss twice on a streak; shrink difficult tasks down to 2-minute starts.', 'Track habits visibly without breaking continuity.'],
    takeaway: 'Use NOVA Habit Tracker + 2-minute Python/SRS daily starts to protect momentum.',
    fit: 'Complements NOVA Daily Quests and Streak Shield.',
  },
];

export const X18_CAREERS: Career[] = [
  {
    id: 'c18_data_engineer',
    title: 'Data Platform & SQL Analytics Engineer',
    tags: ['data', 'build'],
    what: 'Designs clean relational schemas, automated ETL pipelines, and reliable analytical queries.',
    skills: ['SQL joins, window functions & 3NF', 'Python data processing', 'Schema versioning & backups', 'Data quality testing'],
    path: ['BS Data Science / CS / SE', 'Build ETL pipelines on open datasets', 'Junior Data Engineer'],
    prepNow: ['Practise 3NF & SQL JOIN/GROUP BY queries in NOVA SQL Lab', 'Master Python dictionary/list transforms'],
    tests: ['NUST NET / FAST / COMSATS / ITU'],
  },
];

export const X18_CYBER: CyberTechnique[] = [
  {
    t: 'Supply-chain typosquatting packages',
    c: 'Defence',
    d: 'Installing misspelled dependencies (e.g. `reqeusts`) can execute malicious install scripts locally.',
    fix: 'Inspect package names carefully, pin lockfiles, and prefer verified upstream libraries',
  },
  {
    t: 'Clipboard hijacking & auto-run',
    c: 'Web',
    d: 'Unvetted pages can overwrite clipboard commands or lure users into pasting obfuscated terminal strings.',
    fix: 'Always read pasted commands before hitting Enter in a real shell',
  },
];

export const X18_PSYCH: PsychItem[] = [
  {
    t: 'Testing effect (retrieval practice)',
    c: 'Effect',
    d: 'Actively testing yourself with closed notes creates stronger long-term recall than rereading the chapter four times.',
  },
  {
    t: 'Zeigarnik unfinished-task effect',
    c: 'Effect',
    d: 'Starting even five minutes on a difficult numerical clears the mental block far better than waiting to feel ready.',
  },
];
