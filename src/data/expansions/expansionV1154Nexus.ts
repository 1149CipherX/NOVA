// ═══════════════════════════════════════════════════════════════════════════
// NOVA ✦ EXPANSION PACK v11.54 — NEXUS WAVE 19
// A cross-section content wave: facts, quotes, glossary terms, HSSC-II MCQs,
// world atlas places/flags/nature, general knowledge, riddles, books, careers,
// cyber & psychology entries, timeline events, formulas, flashcards and worked
// answers. Every array is merged by the canonical data modules with
// id/text/name deduplication, so this file is safe to extend.
// ═══════════════════════════════════════════════════════════════════════════
import type { Book } from '../knowledge/books';
import type { Career } from '../knowledge/careers';
import type { Fact, Quote } from '../knowledge/dailyInspire';
import type { Ev } from '../knowledge/timeline';
import type { GkCapital, GkEntry, GkMcq } from '../knowledge/generalKnowledge';
import type { CyberTechnique, PsychItem } from '../knowledge/knowledge';
import type { Riddle } from '../knowledge/riddles';
import type { WorldFlagSpec, WorldNatureEntry } from '../knowledge/worldFlags';
import type { WorldPlace } from '../knowledge/worldMap';
import type { Formula } from '../subjects/formulas';
import type { Term } from '../subjects/glossary';
import type { SolvedAnswer } from '../subjects/solvedAnswers';
import type { Mcq, StarterCard } from '../subjects/study';

// ── HSSC-II subject bank ────────────────────────────────────────────────────
interface NexusSubjExtra {
  mcqs: Mcq[];
  shortQ: string[];
  longQ: string[];
  extraPoints?: Record<number, string[]>;
}

export const X19_SUBJECTS: Record<string, NexusSubjExtra> = {
  cs: {
    mcqs: [
      {
        q: 'In a relational database, which key uniquely identifies every record in a table?',
        o: ['Primary key', 'Foreign key', 'Sort key', 'Index key'],
        a: 0,
        why: 'A primary key is a column (or set of columns) whose value is unique for every row and can never be NULL, so it identifies each record.',
      },
      {
        q: 'Which SQL clause filters groups after a GROUP BY has been applied?',
        o: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'],
        a: 1,
        why: 'WHERE filters individual rows before grouping, while HAVING filters the aggregated groups produced by GROUP BY.',
      },
      {
        q: 'The binary number 1011 equals which decimal value?',
        o: ['9', '11', '13', '15'],
        a: 1,
        why: '1011 = 1×8 + 0×4 + 1×2 + 1×1 = 8 + 2 + 1 = 11.',
      },
      {
        q: 'Which logic gate outputs 1 only when its two inputs are different?',
        o: ['AND', 'OR', 'XOR', 'NOR'],
        a: 2,
        why: 'The exclusive-OR (XOR) gate gives 1 for 0/1 and 1/0, and 0 when both inputs are equal.',
      },
      {
        q: 'What is the time complexity of binary search on a sorted array of n elements?',
        o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        a: 1,
        why: 'Each comparison halves the search interval, so at most log₂n steps are needed — O(log n).',
      },
      {
        q: 'In object-oriented programming, which principle lets a subclass reuse and extend a parent class?',
        o: ['Encapsulation', 'Inheritance', 'Abstraction', 'Polymorphism'],
        a: 1,
        why: 'Inheritance lets a derived class acquire the fields and methods of a base class and add or override behaviour.',
      },
    ],
    shortQ: [
      'Define a database transaction and state the four ACID properties.',
      'Explain the difference between TCP and UDP with one suitable use of each.',
      'Describe how a stack differs from a queue, giving one application of each.',
      'State three ways to protect a web application from SQL injection.',
    ],
    longQ: [
      'Explain normalization up to Third Normal Form (3NF), using a small example table and showing each decomposition step.',
      'Describe the fetch–decode–execute cycle and explain how cache memory improves CPU performance.',
    ],
  },
  physics: {
    mcqs: [
      {
        q: 'What is the SI unit of magnetic flux?',
        o: ['Tesla', 'Weber', 'Henry', 'Farad'],
        a: 1,
        why: 'Magnetic flux Φ is measured in webers (Wb), where 1 Wb = 1 T·m². Tesla is the unit of flux density.',
      },
      {
        q: 'In simple harmonic motion, the acceleration of the oscillator is:',
        o: ['Constant in magnitude', 'Proportional to displacement and directed toward equilibrium', 'Always directed away from equilibrium', 'Independent of displacement'],
        a: 1,
        why: 'SHM is defined by a = −ω²x: acceleration is proportional to displacement and always opposite to it, i.e. toward equilibrium.',
      },
      {
        q: 'The work done by the centripetal force on a body in uniform circular motion is:',
        o: ['Maximum at the top', 'Equal to mv²', 'Zero', 'Negative'],
        a: 2,
        why: 'Centripetal force is always perpendicular to the velocity, so force and displacement are perpendicular and W = Fd cos 90° = 0.',
      },
      {
        q: 'In the photoelectric effect, electrons are emitted only when the incident light exceeds a certain:',
        o: ['Intensity', 'Wavelength', 'Threshold frequency', 'Speed'],
        a: 2,
        why: 'Emission depends on photon energy hf, so a minimum threshold frequency is required regardless of intensity.',
      },
      {
        q: 'A radioactive sample has a half-life of 10 days. What fraction remains after 30 days?',
        o: ['1/2', '1/4', '1/8', '1/16'],
        a: 2,
        why: '30 days is three half-lives, so the remaining fraction is (1/2)³ = 1/8.',
      },
      {
        q: 'Which quantity is conserved in an elastic collision but not in a completely inelastic one?',
        o: ['Momentum', 'Kinetic energy', 'Mass', 'Charge'],
        a: 1,
        why: 'Momentum is conserved in all collisions; kinetic energy is conserved only in elastic collisions.',
      },
    ],
    shortQ: [
      'State Faraday’s law of electromagnetic induction and give one everyday application.',
      'Define the term "efficiency" for a machine and explain why it can never exceed 100%.',
      'Explain why a geostationary satellite must orbit above the equator with a period of 24 hours.',
      'Differentiate between emf and potential difference across a cell.',
    ],
    longQ: [
      'Derive the expression for the orbital speed of a satellite in a circular orbit and estimate it for a low Earth orbit.',
      'Describe the photoelectric effect and explain how Einstein’s photon theory accounts for the threshold frequency and stopping potential.',
    ],
  },
  math: {
    mcqs: [
      {
        q: 'What is the derivative of sin x with respect to x?',
        o: ['cos x', '−cos x', 'sec² x', '−sin x'],
        a: 0,
        why: 'The standard derivative is d(sin x)/dx = cos x; the derivative of cos x is −sin x.',
      },
      {
        q: 'Evaluate ∫ (1/x) dx for x > 0.',
        o: ['x²/2 + C', 'ln x + C', '1/x² + C', 'eˣ + C'],
        a: 1,
        why: 'The antiderivative of 1/x is the natural logarithm: ∫(1/x)dx = ln|x| + C, and ln x for x > 0.',
      },
      {
        q: 'What is lim (x→0) sin x / x?',
        o: ['0', '1', '∞', 'Does not exist'],
        a: 1,
        why: 'This is the standard trigonometric limit: sin x / x → 1 as x → 0 (angles in radians).',
      },
      {
        q: 'The eccentricity of a circle is:',
        o: ['0', '1', 'Greater than 1', 'Between 0 and 1'],
        a: 0,
        why: 'A circle is an ellipse with equal axes, so its eccentricity e = √(1 − b²/a²) = 0.',
      },
      {
        q: 'For a quadratic equation ax² + bx + c = 0, if b² − 4ac = 0, its roots are:',
        o: ['Real and equal', 'Real and distinct', 'Complex conjugates', 'Always zero'],
        a: 0,
        why: 'The discriminant b² − 4ac decides the nature of roots; when it is zero the two roots coincide and are real.',
      },
      {
        q: 'The sum of the first n natural numbers is:',
        o: ['n(n + 1)', 'n(n + 1)/2', 'n²', 'n(n − 1)/2'],
        a: 1,
        why: 'The arithmetic series 1 + 2 + … + n has sum n(n + 1)/2.',
      },
    ],
    shortQ: [
      'Find dy/dx for y = x² ln x using the product rule.',
      'Evaluate ∫₀¹ (3x² + 2x) dx.',
      'Find the centre and radius of the circle x² + y² − 4x + 6y − 12 = 0.',
      'Determine whether the lines 2x + 3y = 7 and 4x + 6y = 15 intersect, are parallel, or coincide.',
    ],
    longQ: [
      'Find the maximum and minimum values of f(x) = x³ − 3x² + 4 on the interval [−1, 4] using derivatives.',
      'Derive the equation of the tangent to the parabola y² = 4ax at the point (at², 2at).',
    ],
  },
  english: {
    mcqs: [
      {
        q: 'Choose the grammatically correct sentence.',
        o: ['She has been studying since morning.', 'She is studying since morning.', 'She has studying since morning.', 'She studied since morning tomorrow.'],
        a: 0,
        why: 'An action continuing from a past point to now takes the present perfect continuous with "since" plus a starting time.',
      },
      {
        q: 'What is the passive form of "They built the bridge in 1960"?',
        o: ['The bridge is built in 1960.', 'The bridge was built in 1960.', 'The bridge has built in 1960.', 'The bridge built in 1960.'],
        a: 1,
        why: 'Simple past active "built" becomes "was/were + past participle": The bridge was built in 1960.',
      },
      {
        q: '"The wind whispered through the trees" is an example of:',
        o: ['Simile', 'Personification', 'Hyperbole', 'Onomatopoeia'],
        a: 1,
        why: 'Giving a non-human thing (the wind) a human action (whispering) is personification.',
      },
      {
        q: 'Choose the correct preposition: "He is good ___ mathematics."',
        o: ['in', 'at', 'on', 'for'],
        a: 1,
        why: 'The fixed collocation is "good at" a subject or skill: good at mathematics.',
      },
      {
        q: 'Fill in the blank: "Neither of the boys ___ ready."',
        o: ['are', 'is', 'were', 'have'],
        a: 1,
        why: 'In formal English "neither of" takes a singular verb because neither is treated as singular.',
      },
      {
        q: 'Which word is a synonym of "meticulous"?',
        o: ['Careless', 'Very careful and precise', 'Quick-tempered', 'Generous'],
        a: 1,
        why: 'Meticulous means showing great attention to detail — very careful and precise.',
      },
    ],
    shortQ: [
      'Change the voice: "The committee has approved the new policy."',
      'Identify and correct the error: "Each of the students have submitted their assignment."',
      'Write two sentences using "although" and "despite" correctly.',
      'Explain the difference between a simile and a metaphor with one example of each.',
    ],
    longQ: [
      'Write a letter to the editor of a newspaper about the effects of load-shedding on students in your area.',
      'Write a short essay (150–200 words) on the importance of time management for board students.',
    ],
  },
  pakstudies: {
    mcqs: [
      {
        q: 'In which year was Pakistan’s first constitution promulgated?',
        o: ['1947', '1956', '1962', '1973'],
        a: 1,
        why: 'The first Constitution of Pakistan was enforced on 23 March 1956, declaring Pakistan an Islamic republic.',
      },
      {
        q: 'The Objectives Resolution was passed by the Constituent Assembly in:',
        o: ['1947', '1949', '1956', '1973'],
        a: 1,
        why: 'The Objectives Resolution was moved by Liaquat Ali Khan and passed in March 1949; it became a substantive part of the Constitution in 1985.',
      },
      {
        q: 'The Indus Waters Treaty between Pakistan and India was signed in:',
        o: ['1948', '1960', '1965', '1972'],
        a: 1,
        why: 'The World Bank-brokered Indus Waters Treaty was signed in Karachi in September 1960 by Ayub Khan and Jawaharlal Nehru.',
      },
      {
        q: 'Pakistan joined SEATO in:',
        o: ['1954', '1955', '1960', '1979'],
        a: 0,
        why: 'Pakistan joined the Southeast Asia Treaty Organization in September 1954, the same year it joined CENTO’s predecessor, the Baghdad Pact’s groundwork.',
      },
      {
        q: 'Under the 1973 Constitution, the head of state of Pakistan is the:',
        o: ['Prime Minister', 'President', 'Chief Justice', 'Speaker'],
        a: 1,
        why: 'The 1973 Constitution established a parliamentary system in which the President is the constitutional head of state and the Prime Minister heads the government.',
      },
      {
        q: 'Which city was the first capital of Pakistan?',
        o: ['Karachi', 'Lahore', 'Rawalpindi', 'Islamabad'],
        a: 0,
        why: 'Karachi served as Pakistan’s first capital from 1947 until Rawalpindi became the interim capital in the 1960s.',
      },
    ],
    shortQ: [
      'State three salient features of the 1973 Constitution of Pakistan.',
      'Explain the significance of the Lahore Resolution of 1940.',
      'Describe two major causes of the separation of East Pakistan in 1971.',
      'Write a note on the role of the Indus Waters Treaty in Pakistan’s agriculture.',
    ],
    longQ: [
      'Discuss the constitutional crisis of 1954 and explain how it shaped Pakistan’s early parliamentary history.',
      'Evaluate the objectives and achievements of the Khilafat Movement in the context of the Pakistan Movement.',
    ],
  },
  urdu: {
    mcqs: [
      { q: 'لفظ "مضمون" کی جمع کیا ہے؟', o: ['مضامین', 'مضمونات', 'مضامن', 'مضمونے'], a: 0, why: 'عربی قاعدے کے مطابق "مضمون" کی جمع "مضامین" ہے، جیسے "قانون" کی جمع "قوانین"۔' },
      { q: '"خوش" کا متضاد کیا ہے؟', o: ['مسرور', 'ناخوش', 'شاداں', 'باغ باغ'], a: 1, why: '"خوش" کا متضاد "ناخوش" یا "غمگین" ہے؛ باقی تینوں الفاظ خوشی کے قریب معنی دیتے ہیں۔' },
      { q: 'محاورہ "آنکھ کا تارا" کا مطلب کیا ہے؟', o: ['بہت پیارا', 'بہت دور', 'بے وقار', 'اندھا ہونا'], a: 0, why: '"آنکھ کا تارا" کسی کو نہایت عزیز اور پیارا قرار دینے کے لیے بولتے ہیں۔' },
      { q: '"دل باغ باغ ہونا" کا مفہوم ہے:', o: ['ناراض ہونا', 'خوش ہونا', 'تھک جانا', 'ڈر جانا'], a: 1, why: 'یہ محاورہ خوشی اور مسرت کے اظہار کے لیے استعمال ہوتا ہے۔' },
      { q: 'اسمِ آلہ (اوزار کا نام) کون سا لفظ ہے؟', o: ['قلم', 'لکھنا', 'خوبصورت', 'کتاب'], a: 0, why: '"قلم" ایک آلہ ہے جس سے لکھا جاتا ہے، اس لیے یہ اسمِ آلہ ہے۔' },
      { q: '"میز" کا مؤنث یا مذکر استعمال کیا ہے؟', o: ['مذکر', 'مؤنث', 'دونوں', 'کوئی نہیں'], a: 1, why: 'اردو میں "میز" مؤنث ہے، جیسے "میز ٹوٹ گئی"۔' },
    ],
    shortQ: [
      'اشفاق احمد کی شخصیت اور ادبی خدمات پر مختصر نوٹ لکھیں۔',
      '"نظیر اکبر آبادی" کی شاعری کی نمایاں خصوصیات بیان کریں۔',
      'خط لکھنے کے اہم اجزا بیان کریں۔',
      'درج ذیل محاورات کو جملوں میں استعمال کریں: آنکھ کا تارا، دل باغ باغ ہونا۔',
    ],
    longQ: [
      '"خاک کا دل" یا کسی نظم کی تشریح اپنے الفاظ میں کریں۔',
      'مضمون نگاری کے اصول بیان کریں اور "تعلیم اور معاشرہ" کے موضوع پر مضمون لکھیں۔',
    ],
  },
  tarjuma: {
    mcqs: [
      { q: '"الْحَمْدُ لِلَّهِ" کا درست ترجمہ کیا ہے؟', o: ['سب تعریف اللہ کے لیے ہے', 'اللہ بہت بڑا ہے', 'اللہ معاف کرنے والا ہے', 'اللہ رزق دیتا ہے'], a: 0, why: 'الحمد للہ کا مطلب ہے "تمام تعریفیں اللہ ہی کے لیے ہیں"؛ "الحمد" میں الف لام استغراق کے لیے ہے۔' },
      { q: 'عربی میں معرفہ بنانے کا حرف کون سا ہے؟', o: ['ال', 'من', 'فی', 'علی'], a: 0, why: 'عربی میں "ال" (الـ) کسی نکرہ اسم کو معرفہ بناتا ہے، جیسے "کتاب" سے "الکتاب"۔' },
      { q: '"کِتَابٌ" کا اردو ترجمہ کیا ہے؟', o: ['کتاب', 'قلم', 'کاغذ', 'استاد'], a: 0, why: 'کِتَابٌ کا مطلب کتاب ہے؛ یہ اسم ہے جس کی جمع "کُتُبٌ" آتی ہے۔' },
      { q: '"مُسْلِم" کی جمع کیا ہے؟', o: ['مُسْلِمُونَ', 'مُسْلِمَاتٌ', 'مَسَاجِدُ', 'مُؤْمِنٌ'], a: 0, why: 'مذکر سالم کی جمع میں "ون" یا "ین" لگتا ہے، اس لیے مسلم کی جمع مسلمون (رفع) / مسلمین (نصب و جر) ہے۔' },
      { q: '"فِي" کا بنیادی معنی کیا ہے؟', o: ['میں', 'سے', 'پر', 'تک'], a: 0, why: '"فی" حرفِ جر ہے جس کا بنیادی معنی "میں" (اندر) ہے، جیسے "فی البیت" = گھر میں۔' },
      { q: '"الصَّلَاة" کا لغوی معنی کیا ہے؟', o: ['دعا', 'روزہ', 'زکوٰۃ', 'حج'], a: 1, why: 'صلٰوۃ کا لغوی معنی دعا ہے، جبکہ شریعت میں اس سے مراد مخصوص نماز ہے۔' },
    ],
    shortQ: [
      'قرآن مجید کے نزول کے مراحل بیان کریں۔',
      'سورۃ الفاتحہ کے مضامین پر مختصر نوٹ لکھیں۔',
      'حروفِ جر کی اقسام اور ان کے معانی بیان کریں۔',
      'ترجمۃ القرآن کی اہمیت پر دو نکات لکھیں۔',
    ],
    longQ: [
      'سورۃ الاخلاص کا ترجمہ اور مختصر تفسیر تحریر کریں۔',
      'اسلامی عقائد میں توحید، رسالت اور آخرت کی اہمیت بیان کریں۔',
    ],
  },
};

// ── Worked answers ─────────────────────────────────────────────────────────
export const X19_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  cs: [
    {
      id: 'x19-cs-3nf',
      chapter: 'Database Systems',
      title: 'Normalization to Third Normal Form',
      kind: 'Long answer',
      question: 'Explain 1NF, 2NF and 3NF with a simple example of an unnormalized student table.',
      answer: [
        'First Normal Form (1NF) requires that every cell holds a single atomic value and that each row is unique. A column listing several phone numbers in one cell violates 1NF; split it into separate rows.',
        'Second Normal Form (2NF) requires 1NF plus no partial dependency: every non-key attribute must depend on the whole primary key. In a table keyed by (student_id, course_id), a course_title that depends only on course_id must move to a Course table.',
        'Third Normal Form (3NF) requires 2NF plus no transitive dependency: non-key attributes must not depend on other non-key attributes. If a Student table stores department_id and department_name, the department_name depends on department_id rather than directly on student_id, so it belongs in a Department table.',
        'Normalization reduces redundancy, prevents insert/update/delete anomalies, and keeps one fact in one place. Denormalization is sometimes used deliberately for read performance, but only after the design is correct.',
      ],
      selfCheck: ['Each normal form is defined precisely.', 'At least one concrete table example is used.', 'Anomalies prevented by normalization are named.'],
    },
  ],
  physics: [
    {
      id: 'x19-phy-orbital',
      chapter: 'Gravitation',
      title: 'Orbital speed and period of a satellite',
      kind: 'Worked solution',
      question: 'A satellite orbits Earth at a height of 600 km. Taking Earth’s radius as 6.4 × 10⁶ m and GM = 3.98 × 10¹⁴ m³/s², find its orbital speed.',
      answer: [
        'Orbital radius r = R + h = 6.4 × 10⁶ + 0.6 × 10⁶ = 7.0 × 10⁶ m.',
        'Gravitational attraction supplies the centripetal force: GMm/r² = mv²/r, so v = √(GM/r).',
        'Substitute: v = √(3.98 × 10¹⁴ / 7.0 × 10⁶) = √(5.69 × 10⁷).',
        'v ≈ 7.54 × 10³ m/s, about 7.5 km/s.',
        'Note that the satellite’s mass cancels; only the central mass and orbital radius matter.',
      ],
      selfCheck: ['Height is converted to orbital radius correctly.', 'The force equation is equated before substitution.', 'The answer has the correct unit and sensible magnitude.'],
    },
  ],
  math: [
    {
      id: 'x19-math-extrema',
      chapter: 'Applications of Derivatives',
      title: 'Maximum and minimum on a closed interval',
      kind: 'Worked solution',
      question: 'Find the maximum and minimum values of f(x) = x³ − 3x² + 4 on [−1, 4].',
      answer: [
        'Differentiate: f′(x) = 3x² − 6x = 3x(x − 2).',
        'Critical points where f′(x) = 0 are x = 0 and x = 2, and both lie in [−1, 4].',
        'Evaluate f at critical points and endpoints: f(−1) = −1 − 3 + 4 = 0; f(0) = 4; f(2) = 8 − 12 + 4 = 0; f(4) = 64 − 48 + 4 = 20.',
        'Compare values: the maximum is 20 at x = 4 and the minimum is 0 at x = −1 and x = 2.',
        'A closed interval always contains the absolute extrema, so endpoint values must be checked alongside stationary points.',
      ],
      selfCheck: ['Derivative and critical points are correct.', 'Endpoint values are evaluated.', 'Both extreme values and their locations are stated.'],
    },
  ],
  english: [
    {
      id: 'x19-eng-editor',
      chapter: 'Writing Skills',
      title: 'Letter to the editor',
      kind: 'Short answer',
      question: 'Write a short letter to the editor about the impact of load-shedding on students.',
      answer: [
        'Use the formal letter layout: sender’s address, date, receiver’s designation, subject line, salutation, body paragraphs, closing and signature.',
        'Open by stating the purpose: "Through the columns of your esteemed newspaper, I wish to draw attention to the severe effects of load-shedding on students."',
        'Develop two or three concrete points: study hours lost in the evening, disruption of online classes, and stress before board examinations. Give one local example or statistic.',
        'Close with a constructive request: "I request the authorities to schedule outages outside study hours and to protect examination centres from power cuts."',
        'Keep the tone polite and objective; a letter to the editor persuades through clarity and evidence, not insult.',
      ],
      selfCheck: ['Formal layout and subject line are present.', 'The problem and its effects are specific.', 'The letter ends with a clear, reasonable request.'],
    },
  ],
  pakstudies: [
    {
      id: 'x19-pak-1973',
      chapter: 'Constitutional Development',
      title: 'Salient features of the 1973 Constitution',
      kind: 'Short answer',
      question: 'State four salient features of the 1973 Constitution of Pakistan.',
      answer: [
        'It established a parliamentary form of government in which the Prime Minister, commanding a majority in the National Assembly, is the chief executive.',
        'It declared Pakistan an Islamic Republic, made Islam the state religion, and provided that no law repugnant to the injunctions of Islam would be enacted.',
        'It created a bicameral legislature: the National Assembly (general seats plus reserved seats) and the Senate, balancing population with provincial equality.',
        'It introduced a federal structure with clear provincial autonomy, a Council of Common Interests, and the National Finance Commission for resource distribution.',
        'It also provided an independent judiciary and fundamental rights enforceable through the courts.',
      ],
      selfCheck: ['Four distinct features are explained.', 'Features match the actual 1973 Constitution.', 'Terminology (bicameral, federal, parliamentary) is used correctly.'],
    },
  ],
  urdu: [
    {
      id: 'x19-urdu-mazmoon',
      chapter: 'مضمون نگاری',
      title: 'مضمون نگاری کے اصول',
      kind: 'Short answer',
      question: 'مضمون نگاری کے اہم اصول بیان کریں۔',
      answer: [
        'مضمون کا آغاز دلچسپ اور موضوع سے متعلق ہونا چاہیے؛ تمہید میں قاری کی توجہ حاصل کی جاتی ہے۔',
        'ہر پیراگراف میں ایک مرکزی خیال ہو اور خیالات کا باہمی ربط برقرار رہے؛ بے ربط جملے مضمون کی روانی توڑ دیتے ہیں۔',
        'زبان سادہ، درست اور موقع کے مطابق ہو۔ محاورات اور ضرب الامثال کا مناسب استعمال مضمون کو جاندار بناتا ہے، مگر حد سے زیادہ نہیں۔',
        'آخر میں خلاصہ یا نتیجہ دیا جائے جو تمہید سے ہم آہنگ ہو؛ اچانک اختتام مضمون کو ادھورا کر دیتا ہے۔',
        'مضمون لکھنے سے پہلے خاکہ تیار کرنا، پھر مسودہ لکھ کر نظرثانی کرنا معیار کو بہتر بناتا ہے۔',
      ],
      selfCheck: ['تمہید، جسم اور اختتام کا ذکر ہے۔', 'روانی اور ربط پر زور دیا گیا ہے۔', 'زبان و محاورے کے استعمال کی رہنمائی موجود ہے۔'],
    },
  ],
  tarjuma: [
    {
      id: 'x19-tarjuma-ikhlas',
      chapter: 'سورۃ الاخلاص',
      title: 'سورۃ الاخلاص کا ترجمہ و تفسیر',
      kind: 'Short answer',
      question: 'سورۃ الاخلاص کا ترجمہ اور مختصر تفسیر تحریر کریں۔',
      answer: [
        'ترجمہ: کہہ دو وہ اللہ ایک ہے۔ اللہ بے نیاز ہے۔ نہ اس نے کسی کو جنا اور نہ وہ کسی سے پیدا ہوا۔ اور اس کے برابر کوئی نہیں۔',
        'یہ سورت توحید کا جامع اعلان ہے: اللہ اپنی ذات، صفات اور افعال میں یکتا ہے اور ہر قسم کی شرکت سے پاک ہے۔',
        '"الصمد" کا مفہوم ہے کہ تمام مخلوق اپنی حاجات میں اسی کی محتاج ہے، جبکہ وہ کسی کا محتاج نہیں۔',
        'آخری آیت ہر قسم کے شبہ اور مثل کی نفی کرتی ہے، اس لیے یہ سورت عقیدۂ توحید کی بنیاد ہے۔',
        'نبی کریم ﷺ نے اس سورت کی فضیلت بیان فرمائی ہے؛ یہ قرآن کے ایک تہائی مضامین کا خلاصہ قرار دی جاتی ہے۔',
      ],
      selfCheck: ['ترجمہ درست اور مکمل ہے۔', 'توحید اور صمد کی وضاحت ہے۔', 'آخری آیت کا مفہوم بیان کیا گیا ہے۔'],
    },
  ],
};

// ── Starter flashcards ─────────────────────────────────────────────────────
export const X19_STARTER_CARDS: StarterCard[] = [
  { subject: 'CS', front: 'Primary key vs foreign key?', back: 'Primary key uniquely identifies a row in its own table; a foreign key references a primary key in another table.' },
  { subject: 'CS', front: 'What does the HAVING clause do?', back: 'Filters aggregated groups after GROUP BY; WHERE filters rows before grouping.' },
  { subject: 'CS', front: 'Binary 1011 in decimal?', back: '11 (8 + 2 + 1).' },
  { subject: 'PHY', front: 'SI unit of magnetic flux?', back: 'Weber (Wb); flux density is measured in tesla (T).' },
  { subject: 'PHY', front: 'Condition for simple harmonic motion?', back: 'a = −ω²x: acceleration proportional to displacement, directed toward equilibrium.' },
  { subject: 'PHY', front: 'Work done by centripetal force?', back: 'Zero, because force is perpendicular to velocity.' },
  { subject: 'MATH', front: 'd(sin x)/dx = ?', back: 'cos x.' },
  { subject: 'MATH', front: '∫(1/x)dx = ?', back: 'ln|x| + C.' },
  { subject: 'MATH', front: 'Eccentricity of a circle?', back: '0.' },
  { subject: 'ENG', front: 'Passive of "They built the bridge"?', back: 'The bridge was built (by them).' },
  { subject: 'PAK', front: 'Year of Pakistan’s first constitution?', back: '1956 — enforced on 23 March 1956.' },
  { subject: 'PAK', front: 'When was the Objectives Resolution passed?', back: 'March 1949.' },
  { subject: 'PAK', front: 'When was the Indus Waters Treaty signed?', back: 'September 1960, brokered by the World Bank.' },
  { subject: 'اردو', front: '"مضمون" کی جمع؟', back: 'مضامین۔' },
  { subject: 'اردو', front: '"آنکھ کا تارا" کا مطلب؟', back: 'بہت پیارا / نہایت عزیز۔' },
  { subject: 'ترجمہ', front: '"الْحَمْدُ لِلَّهِ" کا ترجمہ؟', back: 'سب تعریف اللہ کے لیے ہے۔' },
  { subject: 'ترجمہ', front: 'عربی معرفہ بنانے کا حرف؟', back: 'ال (الـ)، جیسے کتاب → الکتاب۔' },
];

// ── Formulas ───────────────────────────────────────────────────────────────
export const X19_FORMULAS: Formula[] = [
  { s: 'Math', t: 'Calculus', n: 'Derivative of ln x', e: 'd(ln x)/dx = 1/x' },
  { s: 'Math', t: 'Calculus', n: 'Derivative of eˣ', e: 'd(eˣ)/dx = eˣ' },
  { s: 'Math', t: 'Calculus', n: 'Integration by parts', e: '∫u dv = uv − ∫v du' },
  { s: 'Math', t: 'Calculus', n: 'Standard limit', e: 'lim(x→0) sin x / x = 1' },
  { s: 'Math', t: 'Conics', n: 'Circle from general form', e: 'x² + y² + 2gx + 2fy + c = 0 → centre (−g, −f), r = √(g² + f² − c)' },
  { s: 'Math', t: 'Series', n: 'Sum of first n naturals', e: 'Σk = n(n + 1)/2' },
  { s: 'Math', t: 'Series', n: 'Sum of first n squares', e: 'Σk² = n(n + 1)(2n + 1)/6' },
  { s: 'Physics', t: 'Electromagnetism', n: 'Faraday’s law', e: 'ε = −N dΦ/dt' },
  { s: 'Physics', t: 'Electromagnetism', n: 'Magnetic flux', e: 'Φ = B A cos θ' },
  { s: 'Physics', t: 'Modern Physics', n: 'Photon energy', e: 'E = hf = hc/λ' },
  { s: 'Physics', t: 'Modern Physics', n: 'Photoelectric equation', e: 'hf = φ + Kmax' },
  { s: 'Physics', t: 'Nuclear', n: 'Radioactive decay', e: 'N = N₀ (1/2)^(t/T½)' },
  { s: 'Physics', t: 'Gravitation', n: 'Orbital speed', e: 'v = √(GM/r)' },
  { s: 'CS', t: 'Complexity', n: 'Binary search', e: 'T(n) = O(log n)' },
  { s: 'CS', t: 'Number Systems', n: 'Binary to decimal', e: 'Σ bᵢ × 2ⁱ (right to left)' },
  { s: 'CS', t: 'Databases', n: 'Cartesian product size', e: '|A × B| = |A| × |B|' },
];

// ── Glossary ───────────────────────────────────────────────────────────────
export const X19_GLOSSARY: Term[] = [
  { t: 'Primary key', s: 'CS', d: 'A column whose value uniquely identifies each row of a table and can never be NULL.' },
  { t: 'Foreign key', s: 'CS', d: 'A column that references the primary key of another table, enforcing referential integrity.' },
  { t: 'Normalization', s: 'CS', d: 'Organising tables to reduce redundancy and prevent insert, update and delete anomalies.' },
  { t: 'Index', s: 'CS', d: 'A data structure that speeds up searches on a table column at the cost of extra storage and write time.' },
  { t: 'Transaction', s: 'CS', d: 'A group of operations that must complete as one unit, satisfying the ACID properties.' },
  { t: 'Deadlock', s: 'CS', d: 'A state where two or more processes each wait for a resource held by another, so none can proceed.' },
  { t: 'Cache memory', s: 'CS', d: 'Small, fast memory between the CPU and RAM that stores recently used instructions and data.' },
  { t: 'Pipelining', s: 'CS', d: 'Overlapping the stages of instruction execution so that several instructions are in progress at once.' },
  { t: 'Compiler', s: 'CS', d: 'Software that translates a whole program into machine code before execution.' },
  { t: 'Syntax error', s: 'CS', d: 'A violation of the language grammar that stops a program from compiling or running.' },
  { t: 'Magnetic flux', s: 'PHY', d: 'The number of magnetic field lines passing through an area: Φ = BA cos θ, measured in webers.' },
  { t: 'Flux density', s: 'PHY', d: 'Magnetic flux per unit area perpendicular to the field, measured in tesla (T).' },
  { t: 'Faraday’s law', s: 'PHY', d: 'The induced emf equals the negative rate of change of magnetic flux linkage: ε = −N dΦ/dt.' },
  { t: 'Lenz’s law', s: 'PHY', d: 'An induced current flows in a direction that opposes the change producing it, conserving energy.' },
  { t: 'Threshold frequency', s: 'PHY', d: 'The minimum light frequency that can eject electrons from a metal surface in the photoelectric effect.' },
  { t: 'Work function', s: 'PHY', d: 'The minimum energy needed to remove an electron from a metal surface.' },
  { t: 'Stopping potential', s: 'PHY', d: 'The reverse potential that just stops the fastest photoelectrons, giving their maximum kinetic energy.' },
  { t: 'Half-life', s: 'PHY', d: 'The time in which half the nuclei of a radioactive sample decay.' },
  { t: 'Geostationary orbit', s: 'PHY', d: 'A circular equatorial orbit with a 24-hour period, so the satellite appears fixed above one point.' },
  { t: 'Escape velocity', s: 'PHY', d: 'The minimum speed needed to leave a planet’s gravitational field without further propulsion.' },
  { t: 'Derivative', s: 'MATH', d: 'The instantaneous rate of change of a function, found as the limit of the difference quotient.' },
  { t: 'Stationary point', s: 'MATH', d: 'A point where the derivative is zero; it may be a maximum, minimum or point of inflection.' },
  { t: 'Concavity', s: 'MATH', d: 'The direction a curve bends, indicated by the sign of the second derivative.' },
  { t: 'Inflection point', s: 'MATH', d: 'A point where the concavity of a curve changes sign.' },
  { t: 'Eccentricity', s: 'MATH', d: 'A number describing how much a conic deviates from a circle; 0 for a circle, less than 1 for an ellipse.' },
  { t: 'Latus rectum', s: 'MATH', d: 'The chord through a focus perpendicular to the axis of a conic; length 4a for the parabola y² = 4ax.' },
  { t: 'Singular matrix', s: 'MATH', d: 'A square matrix whose determinant is zero and which therefore has no inverse.' },
  { t: 'Arithmetic mean', s: 'MATH', d: 'The sum of values divided by their number, a measure of central tendency.' },
  { t: 'Permutation', s: 'MATH', d: 'An arrangement of objects in which order matters.' },
  { t: 'Combination', s: 'MATH', d: 'A selection of objects in which order does not matter.' },
  { t: 'Personification', s: 'ENG', d: 'A figure of speech that gives human qualities to non-human things.' },
  { t: 'Hyperbole', s: 'ENG', d: 'Deliberate exaggeration used for emphasis or effect.' },
  { t: 'Onomatopoeia', s: 'ENG', d: 'A word that imitates the sound it describes, such as buzz or crash.' },
  { t: 'Oxymoron', s: 'ENG', d: 'Two contradictory words placed together for effect, such as "bitter sweet".' },
  { t: 'Collocation', s: 'ENG', d: 'Words that habitually appear together, such as "make a decision" or "good at".' },
  { t: 'Active voice', s: 'ENG', d: 'A sentence structure in which the subject performs the action of the verb.' },
  { t: 'Passive voice', s: 'ENG', d: 'A sentence structure in which the subject receives the action, formed with be + past participle.' },
  { t: 'Précis', s: 'ENG', d: 'A concise restatement of a passage that keeps its main ideas and omits detail.' },
  { t: 'Objectives Resolution', s: 'PAK', d: 'The 1949 resolution that set the ideological direction of Pakistan’s constitution.' },
  { t: 'Bicameralism', s: 'PAK', d: 'A legislature with two houses, such as Pakistan’s National Assembly and Senate.' },
  { t: 'Federalism', s: 'PAK', d: 'A system that divides power between a central government and provincial governments.' },
  { t: 'Council of Common Interests', s: 'PAK', d: 'A constitutional body that resolves disputes and coordinates policy between the federation and provinces.' },
  { t: 'National Finance Commission', s: 'PAK', d: 'The body that recommends how federal revenue is distributed among the provinces.' },
];

// ── Facts ──────────────────────────────────────────────────────────────────
export const X19_FACTS: Fact[] = [
  { id: 'x19-f-sci-1', topic: 'Science', text: 'A single gram of DNA can store roughly 455 exabytes of data in theory, which is why DNA data storage is an active research field.' },
  { id: 'x19-f-sci-2', topic: 'Science', text: 'The human eye can distinguish about ten million different colours, although colour naming varies across cultures.' },
  { id: 'x19-f-sci-3', topic: 'Science', text: 'Helium becomes a superfluid below about 2.17 K, flowing without viscosity and climbing the walls of its container.' },
  { id: 'x19-f-sci-4', topic: 'Science', text: 'A catalyst speeds up a reaction by lowering its activation energy, but it is not consumed in the overall reaction.' },
  { id: 'x19-f-sci-5', topic: 'Science', text: 'The speed of sound in air is about 343 m/s at 20 °C and increases with temperature.' },
  { id: 'x19-f-spa-1', topic: 'Space', text: 'A day on Mercury lasts about 176 Earth days from sunrise to sunrise, even though its year is only 88 days.' },
  { id: 'x19-f-spa-2', topic: 'Space', text: 'The International Space Station travels at about 7.66 km/s, completing an orbit roughly every 90 minutes.' },
  { id: 'x19-f-spa-3', topic: 'Space', text: 'Jupiter’s Great Red Spot is a storm wider than Earth that has been observed for at least 150 years.' },
  { id: 'x19-f-spa-4', topic: 'Space', text: 'Light from the nearest star system, Alpha Centauri, takes about 4.37 years to reach us.' },
  { id: 'x19-f-spa-5', topic: 'Space', text: 'A solar eclipse can only happen at new moon, and a lunar eclipse only at full moon.' },
  { id: 'x19-f-mat-1', topic: 'Math', text: 'There are infinitely many prime numbers; Euclid proved this over two thousand years ago by contradiction.' },
  { id: 'x19-f-mat-2', topic: 'Math', text: 'The golden ratio, about 1.618, satisfies φ = 1 + 1/φ and appears in art, architecture and phyllotaxis.' },
  { id: 'x19-f-mat-3', topic: 'Math', text: 'The sum of the first n odd numbers is exactly n²: 1 + 3 + 5 + … + (2n − 1) = n².' },
  { id: 'x19-f-mat-4', topic: 'Math', text: 'A number is divisible by 11 if the alternating sum of its digits is a multiple of 11.' },
  { id: 'x19-f-mat-5', topic: 'Math', text: 'The word "hundred" comes from an old Germanic term meaning a count of ten tens.' },
  { id: 'x19-f-com-1', topic: 'Computing', text: 'The first computer program bug report, from 1947, famously included a moth taped into a logbook at Harvard.' },
  { id: 'x19-f-com-2', topic: 'Computing', text: 'A hash function is one-way by design: finding two inputs with the same output should be computationally infeasible.' },
  { id: 'x19-f-com-3', topic: 'Computing', text: 'Moore’s law described a doubling of transistor density roughly every two years; it is now slowing as physical limits approach.' },
  { id: 'x19-f-com-4', topic: 'Computing', text: 'The DNS translates human-readable domain names into IP addresses, acting like a phone book for the Internet.' },
  { id: 'x19-f-com-5', topic: 'Computing', text: 'A single misplaced semicolon or bracket can stop an entire program from compiling; syntax matters.' },
  { id: 'x19-f-his-1', topic: 'History', text: 'The Rosetta Stone, found in 1799, carried the same text in three scripts and helped scholars decode Egyptian hieroglyphs.' },
  { id: 'x19-f-his-2', topic: 'History', text: 'The Great Wall of China is a series of walls built over many dynasties, not one continuous structure.' },
  { id: 'x19-f-his-3', topic: 'History', text: 'The first public library in the Islamic world is often associated with the House of Wisdom in Abbasid Baghdad.' },
  { id: 'x19-f-his-4', topic: 'History', text: 'The printing press spread literacy in Europe, but movable type was used in China centuries earlier.' },
  { id: 'x19-f-his-5', topic: 'History', text: 'The Battle of Waterloo in 1815 ended Napoleon’s rule and reshaped the balance of power in Europe.' },
  { id: 'x19-f-bod-1', topic: 'Body & Mind', text: 'Muscle memory is real: repeated practice creates stronger, more efficient neural pathways for movement.' },
  { id: 'x19-f-bod-2', topic: 'Body & Mind', text: 'The brain consolidates new learning during sleep, especially during deep and REM stages.' },
  { id: 'x19-f-bod-3', topic: 'Body & Mind', text: 'Taking a short walk before study can improve attention and creative problem-solving.' },
  { id: 'x19-f-bod-4', topic: 'Body & Mind', text: 'Deep breathing slows the heart rate by activating the parasympathetic nervous system.' },
  { id: 'x19-f-bod-5', topic: 'Body & Mind', text: 'Handwriting notes may improve recall because it forces you to summarise ideas in your own words.' },
  { id: 'x19-f-nat-1', topic: 'Nature', text: 'Mangrove forests store more carbon per hectare than many tropical rainforests and protect coasts from storms.' },
  { id: 'x19-f-nat-2', topic: 'Nature', text: 'The Arctic tern migrates farther than any other animal, travelling from pole to pole each year.' },
  { id: 'x19-f-nat-3', topic: 'Nature', text: 'Some bamboo species release seeds only once every several decades, then die back.' },
  { id: 'x19-f-nat-4', topic: 'Nature', text: 'Coral reefs cover less than one percent of the ocean floor yet support about a quarter of marine species.' },
  { id: 'x19-f-nat-5', topic: 'Nature', text: 'The snow leopard’s long tail helps it balance on cliffs and can be wrapped around its body for warmth.' },
];

// ── Quotes ─────────────────────────────────────────────────────────────────
export const X19_QUOTES: Quote[] = [
  { id: 'x19-q-1', theme: 'Learning', text: 'An investment in knowledge pays the best interest.', by: 'Benjamin Franklin' },
  { id: 'x19-q-2', theme: 'Learning', text: 'The more that you read, the more things you will know.', by: 'Dr. Seuss' },
  { id: 'x19-q-3', theme: 'Learning', text: 'Education is the most powerful weapon which you can use to change the world.', by: 'Nelson Mandela' },
  { id: 'x19-q-4', theme: 'Learning', text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.', by: 'Mahatma Gandhi' },
  { id: 'x19-q-5', theme: 'Learning', text: 'The beautiful thing about learning is that no one can take it away from you.', by: 'B. B. King' },
  { id: 'x19-q-6', theme: 'Effort', text: 'Genius is one percent inspiration and ninety-nine percent perspiration.', by: 'Thomas Edison' },
  { id: 'x19-q-7', theme: 'Effort', text: 'It always seems impossible until it is done.', by: 'Nelson Mandela' },
  { id: 'x19-q-8', theme: 'Effort', text: 'Success is the sum of small efforts repeated day in and day out.', by: 'Robert Collier' },
  { id: 'x19-q-9', theme: 'Effort', text: 'Do not wait for opportunity. Create it.', by: 'George Bernard Shaw' },
  { id: 'x19-q-10', theme: 'Effort', text: 'The expert in anything was once a beginner.', by: 'Helen Hayes' },
  { id: 'x19-q-11', theme: 'Wisdom', text: 'The only true wisdom is in knowing you know nothing.', by: 'Socrates' },
  { id: 'x19-q-12', theme: 'Wisdom', text: 'Knowing yourself is the beginning of all wisdom.', by: 'Aristotle' },
  { id: 'x19-q-13', theme: 'Wisdom', text: 'The mind is not a vessel to be filled, but a fire to be kindled.', by: 'Plutarch' },
  { id: 'x19-q-14', theme: 'Wisdom', text: 'A person who never made a mistake never tried anything new.', by: 'Albert Einstein' },
  { id: 'x19-q-15', theme: 'Wisdom', text: 'The journey of a thousand miles begins with a single step.', by: 'Lao Tzu' },
  { id: 'x19-q-16', theme: 'Courage', text: 'Courage is not the absence of fear, but the triumph over it.', by: 'Nelson Mandela' },
  { id: 'x19-q-17', theme: 'Courage', text: 'You must do the things you think you cannot do.', by: 'Eleanor Roosevelt' },
  { id: 'x19-q-18', theme: 'Courage', text: 'It is during our darkest moments that we must focus to see the light.', by: 'Aristotle' },
  { id: 'x19-q-19', theme: 'Courage', text: 'Do one thing every day that scares you.', by: 'Eleanor Roosevelt' },
  { id: 'x19-q-20', theme: 'Courage', text: 'The brave may not live forever, but the cautious do not live at all.', by: 'Anonymous' },
  { id: 'x19-q-21', theme: 'Focus', text: 'Concentrate all your thoughts upon the work at hand.', by: 'Alexander Graham Bell' },
  { id: 'x19-q-22', theme: 'Focus', text: 'It is not that we have a short time to live, but that we waste much of it.', by: 'Seneca' },
  { id: 'x19-q-23', theme: 'Focus', text: 'You can do anything, but not everything.', by: 'David Allen' },
  { id: 'x19-q-24', theme: 'Focus', text: 'Simplicity is the ultimate sophistication.', by: 'Leonardo da Vinci' },
];

// ── General knowledge ──────────────────────────────────────────────────────
export const X19_GK_ITEMS: GkEntry[] = [
  { id: 'x19-gk-1', cat: 'World Geography', q: 'Which is the longest river in Asia?', a: 'The Yangtze in China, about 6,300 km long.', examTip: 'Do not confuse it with the Yellow River or the Indus.', tags: ['rivers', 'asia', 'geography'] },
  { id: 'x19-gk-2', cat: 'World Geography', q: 'Which desert is the largest hot desert in the world?', a: 'The Sahara in North Africa, covering about 9.2 million km².', examTip: 'Antarctica is the largest desert overall because it is a cold desert.', tags: ['deserts', 'africa'] },
  { id: 'x19-gk-3', cat: 'World Geography', q: 'What is the deepest point in the ocean?', a: 'The Challenger Deep in the Mariana Trench, about 10,935 m below sea level.', examTip: 'Remember: Mariana Trench = Pacific Ocean.', tags: ['oceans', 'records'] },
  { id: 'x19-gk-4', cat: 'Organisations', q: 'Where is the headquarters of the World Health Organization?', a: 'Geneva, Switzerland.', examTip: 'WHO, WTO, ILO and the Red Cross are all headquartered in Geneva.', tags: ['un', 'health', 'geneva'] },
  { id: 'x19-gk-5', cat: 'Organisations', q: 'Which organisation publishes the Human Development Index?', a: 'The United Nations Development Programme (UNDP).', examTip: 'HDI combines life expectancy, education and income indicators.', tags: ['undp', 'index'] },
  { id: 'x19-gk-6', cat: 'Science & Space', q: 'What is the chemical symbol for gold?', a: 'Au, from the Latin aurum.', examTip: 'Ag is silver, Cu is copper, Fe is iron.', tags: ['chemistry', 'elements'] },
  { id: 'x19-gk-7', cat: 'Science & Space', q: 'Which planet has the most moons discovered so far?', a: 'Saturn, with more than 140 confirmed moons.', examTip: 'Jupiter is second; counts change as new moons are confirmed.', tags: ['space', 'planets'] },
  { id: 'x19-gk-8', cat: 'History & Milestones', q: 'In which year did the Berlin Wall fall?', a: '1989.', examTip: 'The wall fell in November 1989 and Germany reunified in 1990.', tags: ['cold war', 'europe'] },
  { id: 'x19-gk-9', cat: 'History & Milestones', q: 'Who was the first Secretary-General of the United Nations?', a: 'Trygve Lie of Norway, serving from 1946 to 1952.', examTip: 'Dag Hammarskjöld succeeded him and won a posthumous Nobel Peace Prize.', tags: ['un', 'history'] },
  { id: 'x19-gk-10', cat: 'Pakistan GK', q: 'Which pass connects Pakistan and Afghanistan near the Khyber district?', a: 'The Khyber Pass.', examTip: 'The Bolan Pass connects Balochistan with Afghanistan; the Khunjerab Pass links Pakistan and China.', tags: ['pakistan', 'passes'] },
  { id: 'x19-gk-11', cat: 'Pakistan GK', q: 'What is the national tree of Pakistan?', a: 'The Deodar cedar (Cedrus deodara).', examTip: 'National animal: markhor; national bird: chukar partridge.', tags: ['pakistan', 'symbols'] },
  { id: 'x19-gk-12', cat: 'Honours & Records', q: 'Who was the first Muslim to win the Nobel Prize in Physics?', a: 'Dr. Abdus Salam in 1979, shared for the electroweak theory.', examTip: 'He was Pakistan’s first Nobel laureate in any category.', tags: ['nobel', 'pakistan', 'physics'] },
];

export const X19_GK_CAPITALS: GkCapital[] = [
  { country: 'Norway', capital: 'Oslo', currency: 'NOK', region: 'Europe', note: 'Nordic country on the Scandinavian Peninsula.' },
  { country: 'Sweden', capital: 'Stockholm', currency: 'SEK', region: 'Europe', note: 'Capital spread across 14 islands.' },
  { country: 'Finland', capital: 'Helsinki', currency: 'EUR', region: 'Europe', note: 'Northernmost eurozone capital.' },
  { country: 'Kenya', capital: 'Nairobi', currency: 'KES', region: 'Africa', note: 'Hosts the UN Environment Programme headquarters.' },
  { country: 'Morocco', capital: 'Rabat', currency: 'MAD', region: 'Africa', note: 'Rabat, not Casablanca, is the political capital.' },
  { country: 'Vietnam', capital: 'Hanoi', currency: 'VND', region: 'Asia', note: 'Hanoi is in the north; Ho Chi Minh City is the largest city.' },
  { country: 'Thailand', capital: 'Bangkok', currency: 'THB', region: 'Asia', note: 'Known in Thai as Krung Thep.' },
  { country: 'Argentina', capital: 'Buenos Aires', currency: 'ARS', region: 'Americas', note: 'Located on the Río de la Plata.' },
  { country: 'Chile', capital: 'Santiago', currency: 'CLP', region: 'Americas', note: 'Valparaíso hosts the national congress.' },
  { country: 'Peru', capital: 'Lima', currency: 'PEN', region: 'Americas', note: 'Lima was founded in 1535 as the City of Kings.' },
  { country: 'Fiji', capital: 'Suva', currency: 'FJD', region: 'Oceania', note: 'Suva is on the island of Viti Levu.' },
  { country: 'Papua New Guinea', capital: 'Port Moresby', currency: 'PGK', region: 'Oceania', note: 'The country shares an island with Indonesia.' },
];

export const X19_GK_MCQS: GkMcq[] = [
  { cat: 'World Geography', q: 'Which country has the largest land area?', o: ['Canada', 'China', 'Russia', 'United States'], a: 2, why: 'Russia covers about 17.1 million km², the largest of any country, spanning Europe and Asia.' },
  { cat: 'World Geography', q: 'The Strait of Malacca lies between which two bodies of land?', o: ['Malaysia and Indonesia', 'India and Sri Lanka', 'Spain and Morocco', 'Turkey and Greece'], a: 0, why: 'The Malacca Strait separates the Malay Peninsula (Malaysia) from Sumatra (Indonesia) and is a vital shipping route.' },
  { cat: 'World Geography', q: 'Which lake is the largest freshwater lake by surface area?', o: ['Lake Baikal', 'Lake Superior', 'Lake Victoria', 'Caspian Sea'], a: 1, why: 'Lake Superior is the largest freshwater lake by surface area; Lake Baikal is the deepest and the Caspian is saline.' },
  { cat: 'Organisations', q: 'How many permanent members does the UN Security Council have?', o: ['5', '10', '15', '20'], a: 0, why: 'There are five permanent members with veto power: China, France, Russia, the UK and the USA, plus ten elected members.' },
  { cat: 'Organisations', q: 'The headquarters of the World Trade Organization is in:', o: ['New York', 'Geneva', 'Paris', 'Vienna'], a: 1, why: 'The WTO is headquartered in Geneva, Switzerland, alongside several other international organisations.' },
  { cat: 'Science & Space', q: 'Which gas makes up about 78% of Earth’s atmosphere?', o: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Argon'], a: 1, why: 'Nitrogen is about 78% by volume, oxygen about 21%, and argon and carbon dioxide make up most of the rest.' },
  { cat: 'Science & Space', q: 'What is the strongest naturally occurring material on the Mohs scale?', o: ['Quartz', 'Corundum', 'Diamond', 'Topaz'], a: 2, why: 'Diamond has a Mohs hardness of 10, the highest on the scale, though other materials can be harder in specific tests.' },
  { cat: 'History & Milestones', q: 'The Magna Carta was sealed in which year?', o: ['1066', '1215', '1492', '1648'], a: 1, why: 'King John sealed the Magna Carta at Runnymede in 1215, limiting royal power under law.' },
  { cat: 'Pakistan GK', q: 'Which Pakistani city is known as the "City of Gardens"?', o: ['Karachi', 'Lahore', 'Peshawar', 'Quetta'], a: 1, why: 'Lahore is called the City of Gardens, partly because of the Shalimar Gardens built under the Mughals.' },
  { cat: 'Pakistan GK', q: 'The Thar Desert lies mainly in which Pakistani province?', o: ['Punjab', 'Sindh', 'Balochistan', 'Khyber Pakhtunkhwa'], a: 1, why: 'The Thar Desert spans south-eastern Sindh and adjoining India, with the Nara and Thar Parker districts on the Pakistani side.' },
  { cat: 'Honours & Records', q: 'Who was the youngest person to win the Nobel Peace Prize?', o: ['Malala Yousafzai', 'Greta Thunberg', 'Kailash Satyarthi', 'Tawakkol Karman'], a: 0, why: 'Malala Yousafzai won the 2014 Nobel Peace Prize at age 17, sharing it with Kailash Satyarthi.' },
  { cat: 'Honours & Records', q: 'Which country has won the most FIFA World Cups?', o: ['Germany', 'Italy', 'Brazil', 'Argentina'], a: 2, why: 'Brazil has won five FIFA World Cups (1958, 1962, 1970, 1994, 2002), the most of any nation.' },
];

// ── Riddles ────────────────────────────────────────────────────────────────
export const X19_RIDDLES: Riddle[] = [
  { id: 'x19-r-1', kind: 'Word', q: 'I have keys but no locks, space but no room, and you can enter but not go inside. What am I?', a: 'A keyboard', hint: 'You are probably using one right now.', why: 'A keyboard has keys, a space bar and Enter, but no physical room.' },
  { id: 'x19-r-2', kind: 'Word', q: 'The more you take, the more you leave behind. What are they?', a: 'Footsteps', hint: 'Think about walking across sand.', why: 'Taking steps leaves footprints behind you.' },
  { id: 'x19-r-3', kind: 'Math & Logic', q: 'What number, when added to itself, gives the same result as multiplying it by itself?', a: '2', hint: 'Try small positive integers.', why: '2 + 2 = 4 and 2 × 2 = 4; zero also works but the positive answer is 2.' },
  { id: 'x19-r-4', kind: 'Math & Logic', q: 'A clock shows 3:00. What is the angle between the hour and minute hands?', a: '90 degrees', hint: 'The minute hand points at 12.', why: 'The hour hand is on 3 and the minute hand on 12, a quarter turn apart.' },
  { id: 'x19-r-5', kind: 'Math & Logic', q: 'I am an odd number. Take away one letter and I become even. What number am I?', a: 'Seven', hint: 'Remove the letter "s".', why: 'SEVEN minus S becomes EVEN.' },
  { id: 'x19-r-6', kind: 'Computer Science', q: 'I speak without a mouth and hear without ears. I have no body, but I come alive with the wind of data. What am I?', a: 'An echo (or a network packet)', hint: 'It repeats what it receives.', why: 'An echo returns sound; network echo protocols return packets — both reflect what they receive.' },
  { id: 'x19-r-7', kind: 'Computer Science', q: 'What runs but never walks, has a bed but never sleeps, and has a mouth but never eats?', a: 'A river', hint: 'Think of geography, then of a program.', why: 'A river runs, has a bed and a mouth; many programs also "run" without moving.' },
  { id: 'x19-r-8', kind: 'Word', q: 'What word becomes shorter when you add two letters to it?', a: 'Short', hint: 'Add "er".', why: 'SHORT + ER becomes SHORTER, which is literally longer, but the word "short" grows the word "shorter".' },
  { id: 'x19-r-9', kind: 'Math & Logic', q: 'If two painters paint two walls in two hours, how long will four painters take to paint four walls?', a: 'Two hours', hint: 'Each painter paints one wall in two hours.', why: 'Productivity per painter is unchanged, so four painters do four walls in the same two hours.' },
  { id: 'x19-r-10', kind: 'Computer Science', q: 'I have branches, but no leaves, trunk or fruit. What am I?', a: 'A Git repository', hint: 'Version control uses this metaphor.', why: 'A Git repository has branches that track lines of development, with no physical tree.' },
];

// ── Books ──────────────────────────────────────────────────────────────────
export const X19_BOOKS: Book[] = [
  {
    id: 'x19-b-deep-work', title: 'Deep Work', author: 'Cal Newport', year: 2016, cat: 'Learning & Study', level: 'Medium',
    blurb: 'Focused, distraction-free work is a trainable superpower for students.',
    summary: 'Newport argues that the ability to concentrate without distraction on a demanding task is becoming rare and therefore valuable. He separates shallow work from deep work and proposes rituals, scheduled blocks and a deliberate relationship with technology so that attention is protected rather than constantly interrupted.',
    ideas: ['Schedule fixed deep-work blocks and defend them like appointments.', 'Embrace boredom: constant stimulation weakens the ability to concentrate.', 'Reduce context switching; each interruption carries a recovery cost.', 'Track deep-work hours rather than hours spent near a desk.'],
    takeaway: 'Study in a timed, phone-free block and count real focus minutes, not time spent sitting with books open.',
    fit: 'Pairs directly with NOVA’s Pomodoro timer, streak and study-session logging.',
  },
  {
    id: 'x19-b-make-it-stick', title: 'Make It Stick', author: 'Peter C. Brown', year: 2014, cat: 'Learning & Study', level: 'Medium',
    blurb: 'The science of durable learning: retrieve, space and interleave.',
    summary: 'The authors summarise cognitive research showing that rereading and highlighting feel productive but produce weak memory. Retrieval practice, spacing, interleaving and elaboration build durable knowledge, even though they feel harder while you are doing them.',
    ideas: ['Quiz yourself instead of rereading notes.', 'Space practice over days and weeks, not one long session.', 'Interleave related topics so you learn to choose the right method.', 'Explain ideas in your own words to expose gaps.'],
    takeaway: 'Replace one rereading session today with closed-book recall, then revisit it tomorrow and next week.',
    fit: 'The evidence base behind NOVA’s SRS Review, Quick Quiz and Daily Quest.',
  },
  {
    id: 'x19-b-pragmatic', title: 'The Pragmatic Programmer', author: 'Andrew Hunt and David Thomas', year: 1999, cat: 'Computing & Tech', level: 'Deep',
    blurb: 'Habits that separate careful programmers from accidental ones.',
    summary: 'A collection of practical principles for writing software that survives change: avoid duplication, keep knowledge in one place, fix root causes, automate repetitive work and treat your craft as something worth caring about. The advice applies well beyond programming.',
    ideas: ['Do not repeat yourself; duplication multiplies maintenance cost.', 'Fix the underlying cause instead of patching symptoms.', 'Automate repetitive steps so attention goes to real problems.', 'Prototype to learn, then discard what does not work.'],
    takeaway: 'When a task feels repetitive, spend a few minutes automating or templating it instead of repeating it again.',
    fit: 'Useful for ICS students moving from school projects to real software.',
  },
  {
    id: 'x19-b-sapiens', title: 'Sapiens', author: 'Yuval Noah Harari', year: 2011, cat: 'Society & History', level: 'Deep',
    blurb: 'A sweeping account of how humans came to dominate the planet.',
    summary: 'Harari traces human history from foraging bands to global empires, arguing that shared stories — money, religion, nations and corporations — allow strangers to cooperate at scale. The book connects geography, agriculture, trade and technology into one narrative, while inviting readers to question its broad claims.',
    ideas: ['Shared fictions enable cooperation among millions of strangers.', 'The agricultural revolution increased food supply but also inequality and disease.', 'Empires spread both coercion and shared institutions.', 'Progress is uneven and creates new problems as it solves old ones.'],
    takeaway: 'Read it as a framework for linking GK, history and economics — and check its claims against other sources.',
    fit: 'Supports General Knowledge, Timelines and Pakistan Studies context.',
  },
  {
    id: 'x19-b-code-book', title: 'The Code Book', author: 'Simon Singh', year: 1999, cat: 'Computing & Tech', level: 'Medium',
    blurb: 'The story of secrecy, from Caesar ciphers to quantum cryptography.',
    summary: 'Singh narrates the duel between code-makers and code-breakers across history, explaining substitution ciphers, the Enigma machine, public-key cryptography and the quantum future in accessible language. Each chapter shows why security depends as much on key management and human behaviour as on mathematics.',
    ideas: ['Every cipher creates incentives for cryptanalysis.', 'Public-key cryptography solved the key-exchange problem.', 'Key management is often the weakest link.', 'Quantum computing threatens some current public-key systems.'],
    takeaway: 'A readable bridge from ICS security concepts to the real history of encryption.',
    fit: 'Complements Cyber Hub’s defence techniques and the CS security unit.',
  },
  {
    id: 'x19-b-thinking-fast-slow', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', year: 2011, cat: 'Mindset & Habits', level: 'Deep',
    blurb: 'Two systems of thought — and the biases that come with them.',
    summary: 'Kahneman describes fast, intuitive thinking and slow, deliberate reasoning, then shows how shortcuts that usually help us produce predictable errors. Anchoring, availability, loss aversion and overconfidence affect study decisions, estimates and exam choices.',
    ideas: ['Intuition is powerful but systematically biased.', 'Losses feel larger than equivalent gains.', 'First impressions anchor later judgments.', 'Slow down for important numerical and logical decisions.'],
    takeaway: 'Before finalising an MCQ or a study plan, ask which bias could be steering the choice.',
    fit: 'Connects to NOVA’s Psychology Lab and mistake-pattern review.',
  },
];

// ── Careers ────────────────────────────────────────────────────────────────
export const X19_CAREERS: Career[] = [
  { id: 'x19-c-1', title: 'Data Analyst', tags: ['data', 'business'], what: 'Cleans, visualises and interprets data to answer business questions and guide decisions.', skills: ['SQL', 'Spreadsheets', 'Statistics', 'Data visualisation'], path: ['Learn spreadsheet and SQL basics', 'Build a portfolio of dashboards', 'Practise explaining findings in plain language'], prepNow: ['Master percentages and averages', 'Try a small survey and chart the results'], tests: ['Logical reasoning', 'Numerical reasoning'] },
  { id: 'x19-c-2', title: 'Cybersecurity Analyst', tags: ['secure', 'build'], what: 'Monitors systems, investigates alerts and hardens defences against attacks.', skills: ['Networking', 'Linux', 'Incident response', 'Scripting'], path: ['Learn TCP/IP and OS basics', 'Practise on legal labs', 'Earn an entry certification'], prepNow: ['Understand phishing and 2FA', 'Try safe CTF challenges'], tests: ['Analytical reasoning', 'Technical interview'] },
  { id: 'x19-c-3', title: 'Mechanical Engineer', tags: ['hardware', 'build'], what: 'Designs and tests machines, structures and mechanical systems.', skills: ['Physics', 'CAD', 'Mathematics', 'Materials'], path: ['Strong A-level maths and physics', 'Engineering degree', 'Internships and design projects'], prepNow: ['Practise mechanics problems', 'Learn basic technical drawing'], tests: ['Engineering entry test', 'Physics and maths'] },
  { id: 'x19-c-4', title: 'Content Strategist', tags: ['design', 'people', 'business'], what: 'Plans and writes content that helps an audience and meets organisational goals.', skills: ['Writing', 'Research', 'SEO basics', 'Editing'], path: ['Build a writing portfolio', 'Learn audience research', 'Measure content performance'], prepNow: ['Write short explainers', 'Read widely and summarise'], tests: ['Writing sample', 'Editing test'] },
];

// ── Cyber ──────────────────────────────────────────────────────────────────
export const X19_CYBER: CyberTechnique[] = [
  { t: 'Watering-hole attack', c: 'Web', d: 'A trusted website is compromised so it infects visitors from a chosen group.', fix: 'Keep browsers patched; block known malicious domains at DNS level.' },
  { t: 'Juice jacking', c: 'Mobile', d: 'A compromised public charging port attempts to install malware or copy data.', fix: 'Use a power-only cable or your own charger; avoid trusting unknown USB ports.' },
  { t: 'Session fixation', c: 'Web', d: 'An attacker forces a known session ID on a victim, then reuses it after login.', fix: 'Regenerate session IDs at authentication and set HttpOnly, Secure cookies.' },
  { t: 'Dependency confusion', c: 'Network', d: 'A malicious package with the same name as an internal library is published to a public registry.', fix: 'Pin versions, use private registries and verify package provenance.' },
  { t: 'QR phishing', c: 'Social eng.', d: 'A fake QR code redirects to a credential-stealing or payment page.', fix: 'Preview the destination URL before confirming; never scan codes from strangers.' },
  { t: 'Credential replay', c: 'Passwords', d: 'A captured authentication token or hash is reused to impersonate a user.', fix: 'Use short-lived tokens, MFA and device binding.' },
];

export const X19_PSYCH: PsychItem[] = [
  { t: 'Zeigarnik effect', c: 'Memory', d: 'Unfinished tasks stay in mind more than completed ones, which is why a clear to-do list quiets mental noise.' },
  { t: 'Spacing effect', c: 'Memory', d: 'Information revisited over intervals is remembered better than the same total time in one block.' },
  { t: 'Testing effect', c: 'Memory', d: 'Retrieving information strengthens memory more than passively reviewing it.' },
  { t: 'Interleaving', c: 'Learning', d: 'Mixing different problem types improves discrimination and transfer, even if it feels harder.' },
  { t: 'Goal gradient effect', c: 'Motivation', d: 'Effort increases as people perceive themselves closer to a goal, so visible progress sustains momentum.' },
  { t: 'Parkinson’s law', c: 'Productivity', d: 'Work expands to fill the time available, so short, deliberate deadlines can sharpen focus.' },
];

// ── Timeline ───────────────────────────────────────────────────────────────
export const X19_EVENTS: Ev[] = [
  { y: 1215, when: '1215', t: 'Magna Carta sealed', d: 'English barons forced King John to accept limits on royal power, a foundation of constitutional government.', track: 'State & Constitution' },
  { y: 1687, when: '1687', t: 'Newton publishes Principia', d: 'Newton set out the laws of motion and universal gravitation, unifying terrestrial and celestial physics.', track: 'Science & Computing' },
  { y: 1799, when: '1799', t: 'Rosetta Stone discovered', d: 'The trilingual stone became the key to deciphering Egyptian hieroglyphs.', track: 'Islamic History' },
  { y: 1945, when: '1945', t: 'United Nations founded', d: 'Fifty-one countries signed the UN Charter in San Francisco after the Second World War.', track: 'State & Constitution' },
  { y: 1949, when: 'March 1949', t: 'Objectives Resolution passed', d: 'Pakistan’s Constituent Assembly adopted the resolution that shaped the ideology of the future constitution.', track: 'Pakistan Movement' },
  { y: 1956, when: '23 March 1956', t: 'First Constitution of Pakistan', d: 'Pakistan became an Islamic republic under its first written constitution.', track: 'State & Constitution' },
  { y: 1960, when: 'September 1960', t: 'Indus Waters Treaty signed', d: 'Pakistan and India divided the Indus basin rivers under World Bank mediation.', track: 'State & Constitution' },
  { y: 1971, when: '1971', t: 'Intel 4004 microprocessor', d: 'The first commercially available single-chip microprocessor launched the personal computing era.', track: 'Science & Computing' },
  { y: 1973, when: '14 August 1973', t: '1973 Constitution enforced', d: 'Pakistan adopted its current parliamentary constitution, establishing a bicameral federal system.', track: 'State & Constitution' },
  { y: 1991, when: '1991', t: 'World Wide Web goes public', d: 'Tim Berners-Lee’s web project opened to the public, transforming access to information.', track: 'Science & Computing' },
];

// ── World atlas ────────────────────────────────────────────────────────────
export const X19_WORLD_PLACES: WorldPlace[] = [
  { id: 'x19-w-norway', name: 'Norway', kind: 'country', region: 'europe', continent: 'Europe', lat: 59.91, lon: 10.75, capital: 'Oslo', currency: 'NOK', tag: 'Fjords & Midnight Sun', summary: 'Long, mountainous country on the western Scandinavian Peninsula, famous for deep fjords and coastal islands.', examRelevance: 'Capital Oslo; the midnight sun is visible north of the Arctic Circle in summer.' },
  { id: 'x19-w-sweden', name: 'Sweden', kind: 'country', region: 'europe', continent: 'Europe', lat: 59.33, lon: 18.07, capital: 'Stockholm', currency: 'SEK', tag: 'Nordic Peninsula', summary: 'The largest Nordic country, with forests, lakes and a long Baltic coast.', examRelevance: 'Capital Stockholm; Sweden is neutral and not a NATO member until 2024 accession.' },
  { id: 'x19-w-finland', name: 'Finland', kind: 'country', region: 'europe', continent: 'Europe', lat: 60.17, lon: 24.94, capital: 'Helsinki', currency: 'EUR', tag: 'Land of a Thousand Lakes', summary: 'Northern European country bordered by Sweden, Norway and Russia, with dense forests and thousands of lakes.', examRelevance: 'Capital Helsinki; Finland shares the longest EU border with Russia.' },
  { id: 'x19-w-kenya', name: 'Kenya', kind: 'country', region: 'africa-oceania', continent: 'Africa', lat: -1.29, lon: 36.82, capital: 'Nairobi', currency: 'KES', tag: 'Great Rift Valley', summary: 'East African country crossing the Equator, known for wildlife reserves and the Great Rift Valley.', examRelevance: 'Capital Nairobi; the Maasai Mara hosts the annual wildebeest migration.' },
  { id: 'x19-w-morocco', name: 'Morocco', kind: 'country', region: 'africa-oceania', continent: 'Africa', lat: 34.02, lon: -6.84, capital: 'Rabat', currency: 'MAD', tag: 'Atlas Mountains', summary: 'North-west African country with Atlantic and Mediterranean coasts and the Atlas mountain range.', examRelevance: 'Capital Rabat, not Casablanca; the Strait of Gibraltar separates it from Spain.' },
  { id: 'x19-w-vietnam', name: 'Vietnam', kind: 'country', region: 'east-asia', continent: 'Asia', lat: 21.03, lon: 105.85, capital: 'Hanoi', currency: 'VND', tag: 'Mekong Delta', summary: 'Long, narrow Southeast Asian country along the South China Sea, with the Red River and Mekong deltas.', examRelevance: 'Capital Hanoi; Ho Chi Minh City is the largest city and economic centre.' },
  { id: 'x19-w-thailand', name: 'Thailand', kind: 'country', region: 'east-asia', continent: 'Asia', lat: 13.76, lon: 100.50, capital: 'Bangkok', currency: 'THB', tag: 'Land of Smiles', summary: 'Southeast Asian kingdom with a long Gulf of Thailand coast and the Chao Phraya river plain.', examRelevance: 'Capital Bangkok; Thailand was never formally colonised by a European power.' },
  { id: 'x19-w-argentina', name: 'Argentina', kind: 'country', region: 'americas', continent: 'South America', lat: -34.60, lon: -58.38, capital: 'Buenos Aires', currency: 'ARS', tag: 'Pampas & Andes', summary: 'Second-largest South American country, stretching from subtropical north to Patagonia in the south.', examRelevance: 'Capital Buenos Aires; Aconcagua in the Andes is the highest peak outside Asia.' },
  { id: 'x19-w-chile', name: 'Chile', kind: 'country', region: 'americas', continent: 'South America', lat: -33.45, lon: -70.67, capital: 'Santiago', currency: 'CLP', tag: 'Atacama Desert', summary: 'Extremely long, narrow country along the Pacific coast, containing the Atacama Desert and Andean peaks.', examRelevance: 'Capital Santiago; the Atacama is one of the driest deserts on Earth.' },
  { id: 'x19-w-peru', name: 'Peru', kind: 'country', region: 'americas', continent: 'South America', lat: -12.05, lon: -77.04, capital: 'Lima', currency: 'PEN', tag: 'Inca Heartland', summary: 'Andean country with coastal desert, highlands and Amazon rainforest, home of the Inca civilisation.', examRelevance: 'Capital Lima; Machu Picchu is a UNESCO World Heritage Site.' },
  { id: 'x19-w-fiji', name: 'Fiji', kind: 'country', region: 'africa-oceania', continent: 'Oceania', lat: -18.14, lon: 178.44, capital: 'Suva', currency: 'FJD', tag: 'South Pacific Archipelago', summary: 'Island nation of more than 300 islands in the South Pacific, east of Australia.', examRelevance: 'Capital Suva on Viti Levu; Fiji lies on the International Date Line.' },
  { id: 'x19-w-papua', name: 'Papua New Guinea', kind: 'country', region: 'africa-oceania', continent: 'Oceania', lat: -9.44, lon: 147.18, capital: 'Port Moresby', currency: 'PGK', tag: 'Linguistic Diversity', summary: 'Eastern half of New Guinea plus nearby islands, one of the world’s most linguistically diverse countries.', examRelevance: 'Capital Port Moresby; more than 800 languages are spoken.' },
  { id: 'x19-w-bosphorus', name: 'Bosphorus Strait', kind: 'strait', region: 'middle-east', continent: 'Europe / Asia', lat: 41.12, lon: 29.05, tag: 'Europe–Asia Boundary', summary: 'Narrow strait separating European and Asian Turkey and linking the Black Sea with the Sea of Marmara.', examRelevance: 'Istanbul sits on both sides; the strait is a chokepoint for Black Sea shipping.' },
  { id: 'x19-w-gibraltar', name: 'Strait of Gibraltar', kind: 'strait', region: 'europe', continent: 'Europe / Africa', lat: 35.97, lon: -5.50, tag: 'Atlantic–Mediterranean Gate', summary: 'Narrow passage connecting the Atlantic Ocean with the Mediterranean Sea between Spain and Morocco.', examRelevance: 'About 13 km wide at its narrowest; a strategic naval chokepoint.' },
  { id: 'x19-w-suez', name: 'Suez Canal', kind: 'landmark', region: 'middle-east', continent: 'Africa / Asia', lat: 30.59, lon: 32.27, tag: 'Sea-Level Canal', summary: 'Artificial sea-level waterway in Egypt linking the Mediterranean and Red Seas.', examRelevance: 'Opened in 1869; it allows ships to avoid sailing around Africa.' },
  { id: 'x19-w-panama', name: 'Panama Canal', kind: 'landmark', region: 'americas', continent: 'Central America', lat: 9.08, lon: -79.68, tag: 'Lock Canal', summary: 'Lock-based canal across the Isthmus of Panama connecting the Atlantic and Pacific Oceans.', examRelevance: 'Opened in 1914; the locks raise ships about 26 m to Gatun Lake.' },
  { id: 'x19-w-machu', name: 'Machu Picchu', kind: 'landmark', region: 'americas', continent: 'South America', lat: -13.16, lon: -72.55, tag: 'Inca Citadel', summary: 'Fifteenth-century Inca citadel set on a ridge above the Urubamba Valley in Peru.', examRelevance: 'Built under Pachacuti; rediscovered internationally in 1911.' },
  { id: 'x19-w-petra', name: 'Petra', kind: 'landmark', region: 'middle-east', continent: 'Asia', lat: 30.33, lon: 35.44, tag: 'Rose-Red City', summary: 'Ancient Nabataean city carved into sandstone cliffs in southern Jordan.', examRelevance: 'A major caravan hub; its water-channel system enabled desert settlement.' },
  { id: 'x19-w-angkor', name: 'Angkor Wat', kind: 'landmark', region: 'east-asia', continent: 'Asia', lat: 13.41, lon: 103.87, tag: 'Khmer Temple', summary: 'Vast twelfth-century temple complex in Cambodia, originally dedicated to Vishnu.', examRelevance: 'Built by Suryavarman II; it appears on Cambodia’s national flag.' },
  { id: 'x19-w-kilimanjaro', name: 'Mount Kilimanjaro', kind: 'landmark', region: 'africa-oceania', continent: 'Africa', lat: -3.07, lon: 37.35, tag: 'Highest in Africa', summary: 'Dormant volcanic mountain in Tanzania and the highest free-standing peak on Earth.', examRelevance: 'About 5,895 m; its summit glaciers have shrunk dramatically.' },
  { id: 'x19-w-deadsea', name: 'Dead Sea', kind: 'landmark', region: 'middle-east', continent: 'Asia', lat: 31.56, lon: 35.50, tag: 'Lowest Land Point', summary: 'Hypersaline lake bordered by Jordan and Israel, at the lowest land elevation on Earth.', examRelevance: 'About 430 m below sea level; high salinity makes swimmers float.' },
];

export const X19_WORLD_FLAGS: WorldFlagSpec[] = [
  { id: 'x19-flag-belgium', country: 'Belgium', region: 'Europe', capital: 'Brussels', type: 'tri-v', colors: ['#000000', '#FDDA24', '#EF3340'], symbolism: 'Black, yellow and red vertical tricolour adopted in 1831 after independence.' },
  { id: 'x19-flag-ireland', country: 'Ireland', region: 'Europe', capital: 'Dublin', type: 'tri-v', colors: ['#169B62', '#FFFFFF', '#FF883E'], symbolism: 'Green, white and orange vertical bands symbolising Catholics, Protestants and peace between them.' },
  { id: 'x19-flag-austria', country: 'Austria', region: 'Europe', capital: 'Vienna', type: 'tri-h', colors: ['#ED2939', '#FFFFFF', '#ED2939'], symbolism: 'Red-white-red horizontal bands, among the oldest national flag designs in Europe.' },
  { id: 'x19-flag-poland', country: 'Poland', region: 'Europe', capital: 'Warsaw', type: 'bi-h', colors: ['#FFFFFF', '#DC143C'], symbolism: 'White above red, representing the Polish eagle on a red field.' },
  { id: 'x19-flag-monaco', country: 'Monaco', region: 'Europe', capital: 'Monaco', type: 'bi-h', colors: ['#CE1126', '#FFFFFF'], symbolism: 'Red and white horizontal bands, the reverse of Indonesia’s flag.' },
  { id: 'x19-flag-sweden', country: 'Sweden', region: 'Europe', capital: 'Stockholm', type: 'nordic', colors: ['#006AA7', '#FECC02'], symbolism: 'Blue field with a yellow Nordic cross, traditionally linked to King Eric IX.' },
  { id: 'x19-flag-norway', country: 'Norway', region: 'Europe', capital: 'Oslo', type: 'nordic', colors: ['#BA0C2F', '#FFFFFF', '#00205B'], symbolism: 'Red field with a blue cross outlined in white, inspired by the Danish and Swedish designs.' },
  { id: 'x19-flag-greece', country: 'Greece', region: 'Europe', capital: 'Athens', type: 'greece', colors: ['#0D5EAF', '#FFFFFF'], symbolism: 'Nine blue and white stripes with a cross canton; nine stripes recall the syllables of a patriotic phrase.' },
  { id: 'x19-flag-ghana', country: 'Ghana', region: 'Africa', capital: 'Accra', type: 'tri-h', colors: ['#CE1126', '#FCD116', '#006B3F'], symbolism: 'Red, gold and green horizontal bands with a black star for African emancipation.' },
  { id: 'x19-flag-colombia', country: 'Colombia', region: 'South America', capital: 'Bogotá', type: 'tri-h', colors: ['#FCD116', '#003893', '#CE1126'], symbolism: 'Yellow, blue and red horizontal bands; yellow occupies half the flag for gold and sunlight.' },
];

export const X19_WORLD_NATURE: WorldNatureEntry[] = [
  { id: 'x19-nat-okapi', name: 'Okapi', kind: 'animal', lat: 1.5, lon: 28.5, region: 'africa-oceania', biome: 'Congolese Rainforest', regionsSummary: 'Ituri rainforest, Democratic Republic of the Congo', note: 'A forest-dwelling relative of the giraffe with zebra-striped legs and a prehensile tongue.' },
  { id: 'x19-nat-arctic-tern', name: 'Arctic Tern', kind: 'animal', lat: 66.5, lon: 25.0, region: 'europe', biome: 'Arctic Coasts & Tundra', regionsSummary: 'Arctic and sub-Arctic breeding grounds; winters in Antarctic waters', note: 'Makes the longest annual migration of any animal, covering about 70,000 km.' },
  { id: 'x19-nat-red-panda', name: 'Red Panda', kind: 'animal', lat: 27.7, lon: 86.7, region: 'south-asia', biome: 'Eastern Himalayan Temperate Forest', regionsSummary: 'Nepal, Bhutan, northern India, Myanmar and Sichuan/Yunnan in China', note: 'A bamboo specialist with a thick ringed tail used for balance and warmth.' },
  { id: 'x19-nat-kakapo', name: 'Kākāpō', kind: 'animal', lat: -46.0, lon: 167.0, region: 'africa-oceania', biome: 'New Zealand Offshore Forest', regionsSummary: 'Predator-free islands of New Zealand', note: 'A nocturnal, flightless parrot and one of the world’s rarest birds.' },
  { id: 'x19-nat-kiwi-fruit', name: 'Kiwifruit', kind: 'fruit', lat: -37.0, lon: 175.0, region: 'africa-oceania', biome: 'Subtropical Orchard', regionsSummary: 'New Zealand, Italy, China, Chile and Pakistan’s northern areas', note: 'A vine fruit rich in vitamin C, originally domesticated from Chinese Actinidia species.' },
  { id: 'x19-nat-dates', name: 'Date Palm Orchards', kind: 'tree', lat: 27.0, lon: 49.0, region: 'middle-east', biome: 'Arid Oasis & River Delta', regionsSummary: 'Arabian Peninsula, Iraq, Iran, Pakistan (Khairpur, Balochistan) and North Africa', note: 'Heat- and salt-tolerant palms that anchor oasis agriculture and produce nutritious fruit.' },
  { id: 'x19-nat-cacao', name: 'Cacao', kind: 'tree', lat: 7.5, lon: -5.5, region: 'africa-oceania', biome: 'Equatorial Understory', regionsSummary: 'Côte d’Ivoire, Ghana, Indonesia, Nigeria and Brazil', note: 'The pod seeds are fermented and roasted to make chocolate; trees need shade and steady humidity.' },
  { id: 'x19-nat-cedar', name: 'Atlas Cedar', kind: 'tree', lat: 32.0, lon: -5.5, region: 'africa-oceania', biome: 'Mediterranean Montane Forest', regionsSummary: 'Atlas Mountains of Morocco and Algeria', note: 'A long-lived conifer valued for timber and threatened by overgrazing and climate change.' },
  { id: 'x19-nat-mangrove', name: 'Mangrove Forests', kind: 'tree', lat: 24.0, lon: 90.0, region: 'south-asia', biome: 'Tidal Brackish Wetland', regionsSummary: 'Sundarbans, Indus Delta, coastal East Africa, Southeast Asia and northern Australia', note: 'Salt-tolerant trees with aerial roots that buffer coasts against storms and store carbon.' },
  { id: 'x19-nat-lotus', name: 'Sacred Lotus', kind: 'fruit', lat: 25.0, lon: 82.0, region: 'south-asia', biome: 'Freshwater Ponds & Wetlands', regionsSummary: 'South Asia, East Asia and northern Australia', note: 'An aquatic plant whose seeds can remain viable for centuries; it is a cultural and religious symbol.' },
];
