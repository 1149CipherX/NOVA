// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · v11.49 EXPANSION WAVE 4 — Every-Section Depth + Cyber Tech Teaching
// Zero-duplicate strictly typed content across all 7 ICS subjects, Cyber Hub,
// Psychology, Solved Answers, Glossary, Formulas, Books, Careers, Timelines,
// Facts, Quotes, Riddles, GK & Atlas, Faith Hub, Writing, Vocab & Urdu Dict.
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
export const X9_SUBJECTS: Record<string, { mcqs: Mcq[]; shortQ: string[]; longQ: string[]; extraPoints?: Record<number, string[]> }> = {
  cs: {
    mcqs: [
      { q: 'Which normal form eliminates transitive functional dependency between non-key columns in a database table?', o: ['1NF', '2NF', '3NF', 'Unnormalised form'], a: 2, why: 'Third Normal Form (3NF) removes non-key columns that depend indirectly on another non-key column.' },
      { q: 'In C++, what keyword guarantees that a base-class member function can be overridden dynamically via base pointers?', o: ['static', 'virtual', 'inline', 'friend'], a: 1, why: 'virtual enables runtime dynamic dispatch through the object vtable.' },
    ],
    shortQ: ['Explain the role of indexing in SQL tables and name one write-performance trade-off of over-indexing.'],
    longQ: ['Design an Entity-Relationship schema (with keys and cardinalities) for a College Library borrowing & overdue fine system.'],
    extraPoints: { 2: ['Use std::unique_ptr or destructors systematically in C++ classes owning dynamic heap buffers.'] },
  },
  physics: {
    mcqs: [
      { q: 'Which semiconductor component stabilises reverse-breakdown DC voltage cleanly inside regulated power supplies?', o: ['Schottky diode', 'Zener diode', 'Photodiode', 'Varactor diode'], a: 1, why: 'A reverse-biased Zener diode maintains a nearly steady voltage across changing load currents.' },
      { q: 'According to special relativity, as a particle speed approaches light speed c, its relativistic momentum:', o: ['Drops to zero', 'Scales linearly only', 'Increases without bound via γmv', 'Remains constant'], a: 2, why: 'The Lorentz factor γ = 1/√(1−v²/c²) grows unbounded as v → c, increasing p = γmv sharply.' },
    ],
    shortQ: ['Differentiate between intrinsic semiconductors and p-type extrinsic semiconductors using crystal bonding.'],
    longQ: ['Explain full-wave bridge rectification with circuit diagram principles, capacitor smoothing, and ripple factor reduction.'],
    extraPoints: { 6: ['Bridge rectifiers conduct through two opposite diode pairs per half-cycle, doubling ripple frequency to 100 Hz from 50 Hz mains.'] },
  },
  math: {
    mcqs: [
      { q: 'What is the eccentricity e of every rectangular hyperbola whose transverse and conjugate axes are equal (a = b)?', o: ['1', '√2', '√3', '2'], a: 1, why: 'Since c² = a² + b² = 2a², eccentricity e = c/a = √2.' },
      { q: 'Evaluate ∫ 1/(1 + x²) dx across real numbers:', o: ['ln(1 + x²) + C', 'arctan(x) + C', 'sec²(x) + C', 'arcsin(x) + C'], a: 1, why: 'Because d/dx [arctan(x)] = 1/(1 + x²), the antiderivative is arctan(x) + C.' },
    ],
    shortQ: ['Use the scalar triple product a · (b × c) = 0 condition to verify whether three 3D vectors are coplanar.'],
    longQ: ['Find the equations of tangent and normal lines to an ellipse x²/a² + y²/b² = 1 at parameter angle θ.'],
    extraPoints: { 4: ['Standard substitution x = a tan θ cleanly transforms integrals containing √(a² + x²).'] },
  },
  english: {
    mcqs: [
      { q: 'Identify the mood of the verb in "If I were principal for a day, I would extend library hours":', o: ['Indicative mood', 'Imperative mood', 'Subjunctive mood', 'Interrogative mood'], a: 2, why: 'Hypothetical contrary-to-fact conditions use the formal English subjunctive ("were").' },
      { q: 'Which punctuation mark introduces a formal explanatory list after an independent clause?', o: ['Semicolon (;)', 'Colon (:)', 'Hyphen (-)', 'Apostrophe (’)'], a: 1, why: 'A full independent clause followed by an explanatory list takes a colon (:).' },
    ],
    shortQ: ['Contrast formal academic register vs informal colloquial tone with two short rewritten sentences.'],
    longQ: ['Write a crisp argumentative essay arguing why critical verification literacy matters alongside STEM coding skills.'],
    extraPoints: { 2: ['Check parallelism around paired correlatives: "not only… but also" must balance identical grammatical structures.'] },
  },
  urdu: {
    mcqs: [
      { q: 'جب کسی شعر میں دو چیزوں میں مشابہت کی بنا پر ایک کو بعینہ دوسری قرار دے دیا جائے تو اسے کیا کہتے ہیں؟', o: ['تشبیہ', 'استعارہ', 'تلمیح', 'کنایہ'], a: 1, why: 'استعارہ میں مشبہ کو عین مشبہ بہ فرض کر کے مستعار لیا ہوا لفظ استعمال کیا جاتا ہے۔' },
      { q: 'وہ اسم جو کسی کام کرنے والے کو ظاہر کرے (مثلاً لکھنے والا، پڑھنے والا)، کیا کہلاتا ہے؟', o: ['اسمِ مفعول', 'اسمِ فاعل', 'اسمِ ظرف', 'اسمِ آلہ'], a: 1, why: 'کام کرنے والے کو اسمِ فاعل اور جس پر کام واقع ہو اسے اسمِ مفعول کہتے ہیں۔' },
    ],
    shortQ: ['تشبیہ اور استعارہ کا فرق واضح کر کے ہر ایک کی ایک مثال تحریر کیجیے۔'],
    longQ: ['اردو نثر میں سرسید احمد خان کے اصلاحی و علمی اسلوب کی نمایاں خصوصیات بیان کیجیے۔'],
    extraPoints: { 1: ['تلمیح میں چند الفاظ کے ذریعے کسی مشہور تاریخی، مذہبی یا ادبی واقعے کی طرف لطیف اشارہ کیا جاتا ہے۔'] },
  },
  tarjuma: {
    mcqs: [
      { q: 'Which Surah explicitly highlights mutual consultation (Shura) as an attribute of believing communities?', o: ['Surah Al-Ikhlas', 'Surah Ash-Shura (42:38)', 'Surah Al-Kawthar', 'Surah Al-Fil'], a: 1, why: 'Surah Ash-Shura ("wa amruhum shura baynahum") establishes collective consultation in community decisions.' },
      { q: 'In Surah Al-Ma’un (107), what failure of attitude is warned against sharply alongside neglecting orphans?', o: ['Show-off ostentation & withholding small kindness', 'Travelling for trade', 'Writing agreements', 'Praying slowly'], a: 0, why: 'Surah Al-Ma’un condemns ostentation (riya) and refusing even everyday neighbouring assistance.' },
    ],
    shortQ: ['Explain the Quranic concept of Amanah (entrusted responsibility) covering promises, public trusts and classmate secrets.'],
    longQ: ['Describe five practical social reforms highlighted across Surah Al-Hujurat for healthy school and family relations.'],
    extraPoints: { 1: ['Pair key Madani Surah themes cleanly with real daily actions such as verifying messages before forwarding.'] },
  },
  pakstudies: {
    mcqs: [
      { q: 'Which Constitutional Amendment (2010) devolved substantial legislative, health & education subjects directly to Pakistan’s provinces?', o: ['8th Amendment', '13th Amendment', '18th Amendment', '25th Amendment'], a: 2, why: 'The 18th Constitutional Amendment (April 2010) abolished the Concurrent Legislative List and strengthened provincial autonomy.' },
      { q: 'Which desert covers eastern Sindh across Tharparkar & Umerkot adjoining Cholistan to its north?', o: ['Thal Desert', 'Kharan Desert', 'Thar Desert', 'Katpana Desert'], a: 2, why: 'Thar Desert stretches across eastern Sindh and links into Cholistan in southern Punjab.' },
    ],
    shortQ: ['State three constitutional functions of the Council of Common Interests (CCI) in Pakistani federalism.'],
    longQ: ['Analyse how technical vocational education and clean renewable power can elevate Pakistan’s industrial exports.'],
    extraPoints: { 2: ['Pakistan’s five major deserts: Thar (Sindh), Cholistan & Thal (Punjab), Kharan (Balochistan), and cold Katpana (Skardu).'] },
  },
};

// ── 2. Solved Model Answers (+7 across all 7 subjects) ────────────────────────
export const X9_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  cs: [{
    id: 'w4-cs-3nf',
    title: 'Spotting & Resolving 3NF Transitive Dependency',
    kind: 'Worked solution',
    question: 'Convert Student(RollNo, DeptCode, DeptPhone) cleanly from 2NF into Third Normal Form (3NF).',
    answer: [
      'Here RollNo determines DeptCode, and DeptCode determines DeptPhone — so DeptPhone depends transitively on RollNo through non-key DeptCode.',
      'Decompose into two 3NF relations: Student(RollNo [PK], DeptCode [FK]) and Department(DeptCode [PK], DeptPhone).',
      'Updating a department phone number now requires editing only a single row.',
    ],
    selfCheck: ['Identifies non-key -> non-key transitive chain.', 'Maintains foreign-key link cleanly across both resulting tables.'],
  }],
  physics: [{
    id: 'w4-phy-zener',
    title: 'How a Zener Diode Regulates Output Voltage',
    kind: 'Short answer',
    question: 'Explain why a Zener diode connected in reverse bias acts as a voltage regulator.',
    answer: [
      'Heavily doped p-n junctions enter sharp, non-destructive Zener/avalanche breakdown at a precise reverse voltage V_Z.',
      'Once breakdown begins, large increases in reverse current cause almost zero change in terminal voltage across the Zener.',
      'Placed in parallel with a load resistor behind a series current-limiting resistor R_s, it absorbs supply/load swings to hold V_load ≈ V_Z constant.',
    ],
    selfCheck: ['Notes heavy doping + reverse-bias operation.', 'Explains series resistor R_s absorbing excess voltage drop.'],
  }],
  math: [{
    id: 'w4-math-coplanar',
    title: 'Testing Coplanarity with Scalar Triple Product',
    kind: 'Worked solution',
    question: 'Check whether a = (1,2,3), b = (2,1,0), c = (3,3,3) lie in the same plane.',
    answer: [
      'Form the 3×3 determinant for a · (b × c) with rows [1, 2, 3], [2, 1, 0], [3, 3, 3].',
      'Notice Row 3 = Row 1 + Row 2 ([3,3,3] = [1,2,3] + [2,1,0]), OR expand: 1(3−0) − 2(6−0) + 3(6−3) = 3 − 12 + 9 = 0.',
      'Since scalar triple product equals 0, parallelepiped volume vanishes — the three vectors are coplanar.',
    ],
    selfCheck: ['Expands 3×3 determinant cleanly.', 'Interprets zero determinant geometrically as zero volume.'],
  }],
  english: [{
    id: 'w4-eng-subjunctive',
    title: 'Using Subjunctive Mood & Semicolons Accurately',
    kind: 'Short answer',
    question: 'Correct and explain: "If Ali was faster, he would finish early; and improve scores."',
    answer: [
      '1) Contrary-to-fact conditional takes subjunctive "were": "If Ali were faster…"',
      '2) Semicolon joins two complete independent clauses; a verb phrase ("and improve scores") should follow smoothly without semicolon: "If Ali were faster, he would finish early and improve his scores."',
    ],
    selfCheck: ['Replaces "was" with counterfactual "were".', 'Removes stray semicolon before an incomplete phrase.'],
  }],
  urdu: [{
    id: 'w4-urd-isteara',
    title: 'تشبیہ اور استعارہ کی عملی پہچان',
    kind: 'Short answer',
    question: 'تشبیہ اور استعارہ میں دو اہم فرق مثالوں کے ساتھ بیان کیجیے۔',
    answer: [
      'تشبیہ میں حرفِ تشبیہ (جیسے، طرح، مانند) موجود ہوتا ہے مثلاً: "بچہ چاند کی طرح خوبصورت ہے"۔',
      'استعارہ میں حرفِ تشبیہ حذف کر کے ایک شے کو بعینہ دوسری قرار دے دیا جاتا ہے، مثلاً ماں کا بیٹے کو کہنا: "میرا چاند آ گیا"۔',
      'تشبیہ حقیقت پر مبنی موازنہ ہے جبکہ استعارہ تخیل کی گہری پرواز ہے۔',
    ],
    selfCheck: ['دونوں میں حرفِ تشبیہ کی موجودگی/عدم موجودگی واضح ہے۔', 'سادہ اور درست مثالیں شامل ہیں۔'],
  }],
  tarjuma: [{
    id: 'w4-tarj-shura',
    title: 'قرآنی نظامِ مشاورت (شوریٰ) کی اہمیت',
    kind: 'Short answer',
    question: 'سورۃ الشوریٰ (42:38) کی روشنی میں باہمی مشورے کی اجتماعی افادیت بیان کریں۔',
    answer: [
      'قرآن اہلِ ایمان کا وصف بیان کرتا ہے کہ وہ اپنے معاملات باہمی مشورے (وَأَمْرُهُمْ شُورَىٰ بَيْنَهُمْ) سے طے کرتے ہیں۔',
      'مشاورت انفرادی غلطیوں کو کم کرتی ہے، اجتماعی ذمہ داری پیدا کرتی ہے اور اختلافات کو وقار سے حل کرنے کا راستہ دیتی ہے۔',
      'طلبہ کے گروپ پراجیکٹس اور گھریلو فیصلوں میں بزرگوں و اساتذہ سے مشورہ عین قرآنی سنت ہے۔',
    ],
    selfCheck: ['آیت کا مفہوم اور اجتماعی فوائد بیان ہیں۔', 'روزمرہ طلبہ کی زندگی سے ربط قائم ہے۔'],
  }],
  pakstudies: [{
    id: 'w4-pak-18th',
    title: 'Key Outcomes of the 18th Constitutional Amendment (2010)',
    kind: 'Short answer',
    question: 'List three landmark structural changes introduced by Pakistan’s 18th Constitutional Amendment.',
    answer: [
      '1) Abolished the Concurrent Legislative List, shifting education, health, environment and local labour oversight cleanly to provincial assemblies.',
      '2) Restored parliamentary executive powers to the Prime Minister and Cabinet while renaming NWFP as Khyber Pakhtunkhwa.',
      '3) Strengthened fundamental rights with Article 25-A (free compulsory education age 5–16) and Article 10-A (right to fair trial).',
    ],
    selfCheck: ['Mentions Concurrent List abolition, Article 25-A, and KP renaming.'],
  }],
};

// ── 3. Glossary (+10) & Formulas (+10) ────────────────────────────────────────
export const X9_GLOSSARY: Term[] = [
  { s: 'CS', t: 'Parameterized query', d: 'SQL execution template keeping SQL structure separate from bound parameter values so user input can never alter commands.' },
  { s: 'CS', t: 'Content Security Policy (CSP)', d: 'HTTP response header restricting which script, style and frame origins a browser may execute or embed.' },
  { s: 'PHY', t: 'Lorentz factor (γ)', d: 'Relativistic scaling term 1 / √(1 − v²/c²) governing time dilation, length contraction and relativistic momentum.' },
  { s: 'PHY', t: 'Zener breakdown', d: 'Sharp controlled reverse conduction across heavily doped p-n diodes holding steady reference voltage.' },
  { s: 'MATH', t: 'Scalar triple product', d: 'Determinant a · (b × c) whose absolute value gives parallelepiped volume and whose zero test proves coplanarity.' },
  { s: 'MATH', t: 'Skew lines', d: 'Two straight lines in 3D space that neither intersect nor run parallel.' },
  { s: 'ENG', t: 'Subjunctive mood', d: 'Verb form expressing hypothetical, wished or contrary-to-fact situations ("If I were…", "suggest that he revise").' },
  { s: 'ENG', t: 'Parallelism', d: 'Balancing paired words or clauses in matching grammatical structure for rhythm and clarity.' },
  { s: 'PAK', t: 'Article 25-A (Constitution)', d: 'Fundamental constitutional right guaranteeing free compulsory education for all children aged 5 to 16 in Pakistan.' },
  { s: 'PAK', t: 'Cold desert (Katpana)', d: 'High-altitude sand-dune valley ecosystem in Skardu (~2,226 m) flanking the Indus headwaters.' },
];

export const X9_FORMULAS: Formula[] = [
  { s: 'Physics', t: 'Relativity', n: 'Lorentz time dilation', e: 'Δt = Δt₀ / √(1 − v²/c²)' },
  { s: 'Physics', t: 'Relativity', n: 'Mass-energy equivalence total', e: 'E = γ m₀ c²' },
  { s: 'Physics', t: 'Electronics', n: 'Op-amp inverting gain', e: 'A_v = − R_f / R_in' },
  { s: 'Physics', t: 'Electronics', n: 'Op-amp non-inverting gain', e: 'A_v = 1 + (R_f / R_in)' },
  { s: 'Math', t: 'Calculus', n: 'Inverse tangent integral', e: '∫ 1/(a² + x²) dx = (1/a) arctan(x/a) + C' },
  { s: 'Math', t: 'Vectors', n: 'Scalar triple product condition', e: 'a · (b × c) = det[a; b; c]' },
  { s: 'Math', t: 'Conics', n: 'Conjugate axis & hyperbola foci', e: 'c² = a² + b²' },
  { s: 'Math', t: 'Differentiation', n: 'Exponential chain derivative', e: 'd/dx e^{g(x)} = g′(x) · e^{g(x)}' },
  { s: 'CS', t: 'Cryptography', n: 'RSA public modulus product', e: 'n = p × q , φ(n) = (p−1)(q−1)' },
  { s: 'CS', t: 'Complexity', n: 'Master theorem binary search', e: 'T(n) = T(n/2) + O(1) ⇒ O(log₂ n)' },
];

// ── 4. Books (+4) & Careers (+4) ──────────────────────────────────────────────
export const X9_BOOKS: Book[] = [
  { id: 'mythical-man-month', title: 'The Mythical Man-Month', author: 'Frederick P. Brooks Jr.', year: 1975, cat: 'Computing & Tech', level: 'Medium', blurb: 'Why adding late people to a delayed software project makes it even later (Brooks’s Law).', summary: 'Lessons from OS/360 showing communication overhead grows quadratically O(n²) across team members, favouring clear conceptual integrity and small sharp teams.', ideas: ['Nine people cannot deliver a task with sequential dependencies instantaneously.', 'Prototyping cleanly teaches mistakes before expensive rewrites.'], takeaway: 'Keep lab & hackathon modules decoupled cleanly with clear small interfaces.', fit: 'Sharp insight for Software Engineering & Team Projects.' },
  { id: 'refactoring-fowler', title: 'Refactoring', author: 'Martin Fowler', year: 1999, cat: 'Computing & Tech', level: 'Deep', blurb: 'Improving internal code structure safely step-by-step without altering observable behaviour.', summary: 'Catalogues small disciplined transformations (Extract Function, Rename, Remove Duplication) verified continuously by automated unit tests.', ideas: ['Make small reversible improvements protected by passing tests.', 'Readable clear code lowers future bug rates drastically.'], takeaway: 'After solving a Python Lab drill, rename unclear variables and trim repeated blocks.', fit: 'Directly elevates coding habits across CS projects.' },
  { id: 'bang-e-dra', title: 'Bang-e-Dra (Call of the Marching Bell)', author: 'Allama Muhammad Iqbal', year: 1924, cat: 'Literature', level: 'Medium', blurb: 'Foundational Urdu poetry collection spanning Tulu-e-Islam, Shikwa, Jawab-e-Shikwa & children’s moral verses.', summary: 'Traces Iqbal’s philosophical evolution from nature lyrics toward awakened spiritual dignity, historic reflection and youth courage.', ideas: ['True growth pairs intellectual mastery with ethical backbone.', 'Poetry transforms dry civic ideals into lived emotion.'], takeaway: 'Memorise key couplets from Bang-e-Dra with accurate word-root meanings.', fit: 'Core HSSC Urdu poetry & essay inspiration.' },
  { id: 'zarb-e-kalim', title: 'Zarb-e-Kalim', author: 'Allama Muhammad Iqbal', year: 1936, cat: 'Literature', level: 'Deep', blurb: 'Focused Urdu verse critique of soulless schooling, imitation and passivity.', summary: 'Sections covering Faith, Education, Literature & Politics urging authentic independent thinking over hollow mimicking.', ideas: ['Education must awaken critical spirit, not passive copying.', 'Moral courage matters more than external slogans.'], takeaway: 'Compare Iqbal’s education verses inside Pakistan Studies & Urdu essays.', fit: 'Deepens HSSC Urdu & Iqbal Studies.' },
];

export const X9_CAREERS: Career[] = [
  { id: 'appsec-pentester', title: 'Application Security & Defensive Auditor', tags: ['secure', 'research'], what: 'Audit web apps, mobile APIs and college portals via SAST/DAST to fix SQLi, XSS and auth bugs before launch.', skills: ['HTTP, SQL, DOM XSS & CSRF', 'OWASP Top 10 defences', 'Python & code auditing'], path: ['BS Cyber Security / CS', 'Secure coding + bug triage labs', 'AppSec / Defensive Security team'], prepNow: ['Practise NOVA Cyber Hub Live Lab (SQLi/XSS/URL checks)'], tests: ['AIR CBT', 'FAST Entry', 'NET'] },
  { id: 'devsecops-sre', title: 'Site Reliability & DevSecOps Engineer', tags: ['build', 'secure'], what: 'Automate CI pipelines, TLS certificate rotation, observability alerts and zero-downtime Linux deployments.', skills: ['Linux shells & containers', 'DNS, TLS 1.3 & firewalls', 'Python automation'], path: ['BS CS / IT', 'Home server / Docker CI labs', 'Cloud SRE / Platform teams'], prepNow: ['Master NOVA Terminal shell tools & Network subnet/port diagnostics'], tests: ['NET', 'FAST Entry', 'COMSATS NTS'] },
  { id: 'instrumentation-control', title: 'Instrumentation & Control Systems Engineer', tags: ['hardware', 'build'], what: 'Design PID feedback loops, op-amp signal conditioning & PLC automation for clean energy and industry.', skills: ['Electronics & Zener/op-amp circuits', 'Calculus Laplace & differential eqs', 'Sensor calibration'], path: ['BE Electrical / Mechatronics', 'Feedback & op-amp labs', 'Industrial automation / energy plants'], prepNow: ['Master Op-Amp gains, Calculus derivatives & Physics EM Induction'], tests: ['ECAT', 'NET', 'PIEAS Test'] },
  { id: 'data-journalist', title: 'Quantitative Policy & Data Analyst', tags: ['data', 'business'], what: 'Synthesise census, NFC fiscal, climate and export datasets into transparent public dashboards and reports.', skills: ['SQL aggregations & Python', 'Probability & ratios', 'Clear concise prose'], path: ['BS Economics + CS / Data Analytics', 'Public dataset projects', 'Think tanks, fintech or media labs'], prepNow: ['Combine Math Statistics with English Precis clarity & SQL'], tests: ['IBA Aptitude Test', 'LUMS LCAT', 'PU Test'] },
];

// ── 5. Timeline (+8) ──────────────────────────────────────────────────────────
export const X9_EVENTS: Ev[] = [
  { y: 1940, when: '23 Mar 1940', t: 'Lahore Resolution (Pakistan Resolution) adopted', d: 'Passed at Minto Park Lahore under Quaid-e-Azam, setting the constitutional roadmap toward sovereign states.', track: 'Pakistan Movement' },
  { y: 2010, when: 'Apr 2010', t: '18th Constitutional Amendment passed unanimously', d: 'Transferred major legislative subjects to provinces, inserted Article 25-A education right and strengthened parliamentary federalism.', track: 'State & Constitution' },
  { y: 2016, when: 'Aug 2016', t: 'PECA 2016 enacted in Pakistan', d: 'Established statutory offences and investigation procedures covering unauthorised system access, cyber fraud and electronic harm.', track: 'State & Constitution' },
  { y: 1974, when: 'Feb 1974', t: '2nd OIC Islamic Summit in Lahore', d: 'Gathered Muslim-world leadership in Lahore advancing regional solidarity and economic dialogue.', track: 'State & Constitution' },
  { y: 1971, when: '1971', t: 'Intel 4004 single-chip microprocessor', d: 'First commercial 4-bit monolithic CPU integrated arithmetic, decoding and registers onto a single silicon die.', track: 'Science & Computing' },
  { y: 1995, when: '1995', t: 'TLS/SSL & JavaScript reshape web security', d: 'Browser scripting and encrypted transport layers created modern web engineering and AppSec.', track: 'Science & Computing' },
  { y: 780, when: 'c. 780 CE', t: 'Bayt al-Hikmah traditions crystallise in Baghdad', d: 'Scholars translated Greek, Sanskrit & Persian works cleanly, launching centuries of original mathematics, astronomy & medicine.', track: 'Islamic History' },
  { y: 1206, when: '1206 CE', t: 'Al-Jazari’s Book of Ingenious Mechanical Devices', d: 'Detailed camshafts, water-raising cranks & programmable automata influencing mechanical engineering globally.', track: 'Islamic History' },
];

// ── 6. Facts (+14), Quotes (+8), Riddles (+8) ─────────────────────────────────
export const X9_FACTS: Fact[] = [
  { id: 'xf9-1', topic: 'Computing', text: 'Prepared SQL statements compile query grammar BEFORE inserting user strings, making classical SQL injection structurally impossible.' },
  { id: 'xf9-2', topic: 'Computing', text: 'Modern AES-256-GCM simultaneously encrypts confidentiality AND appends a 128-bit authentication tag rejecting even a 1-bit tamper.' },
  { id: 'xf9-3', topic: 'Science', text: 'A single Zener diode holds steady output voltage cleanly despite wide current fluctuations once reverse-biased past breakdown V_Z.' },
  { id: 'xf9-4', topic: 'Science', text: 'At speeds matching 99.5% of light speed c, the relativistic Lorentz factor γ reaches roughly 10—stretching particle decay lifetimes tenfold.' },
  { id: 'xf9-5', topic: 'Nature', text: 'Skardu’s Katpana Cold Desert sits over 2,200 metres above sea level—pairing golden wind-carved sand dunes with snow peaks behind.' },
  { id: 'xf9-6', topic: 'Nature', text: 'Coastal lagoons in Badin and Thatta shelter colourful flocks of Greater Flamingos migrating seasonally across the Indus flyway.' },
  { id: 'xf9-7', topic: 'History', text: 'Al-Jazari described crankshafts and segmental gears cleanly inside his 1206 CE engineering treatise decades before European notebooks.' },
  { id: 'xf9-8', topic: 'Math', text: 'Two lines in 3D space need not intersect OR be parallel—skew lines pass cleanly across different planes.' },
  { id: 'xf9-9', topic: 'Space', text: 'Mars receives less than half of Earth’s solar irradiance per square metre, yet holds Olympus Mons towering ~22 km high.' },
  { id: 'xf9-10', topic: 'Body & Mind', text: 'Writing a handwritten summary card 5 minutes after class boosts week-later recall dramatically compared with highlighting cleanly.' },
  { id: 'xf9-11', topic: 'Computing', text: 'HTML encoding turns "<script>" into plain text tokens "&lt;script&gt;", rendering scripts totally inert inside browsers.' },
  { id: 'xf9-12', topic: 'Math', text: 'In conic geometry, a circle has eccentricity e = 0, ellipse 0 < e < 1, parabola e = 1, and every hyperbola has e > 1.' },
  { id: 'xf9-13', topic: 'History', text: 'Pakistan’s Article 25-A inserted by the 18th Amendment made education from age 5 to 16 a constitutional right.' },
  { id: 'xf9-14', topic: 'Body & Mind', text: 'Short 5-minute outdoor walks between Pomodoro cycles restore prefrontal concentration far faster than scrolling short videos.' },
];

export const X9_QUOTES: Quote[] = [
  { id: 'xq9-1', theme: 'Wisdom', text: 'First secure correctness, then clarity, then speed — never skip the first two.', by: 'Systems Craft Maxim' },
  { id: 'xq9-2', theme: 'Learning', text: 'Never confuse scanning a solved page cleanly with being able to rebuild the solution closed-book.', by: 'Study Integrity Maxim' },
  { id: 'xq9-3', theme: 'Effort', text: 'Small unglamorous daily blocks compound quietly into top-decile exam mastery.', by: 'HSSC Strategy Principle' },
  { id: 'xq9-4', theme: 'Courage', text: 'Honest admission of what you do not yet know is the true doorway to understanding.', by: 'Scholar Adab' },
  { id: 'xq9-5', theme: 'Focus', text: 'Guard your morning focus hours like priceless clean gold before notifications scatter them.', by: 'Focus Principle' },
  { id: 'xq9-6', theme: 'Wisdom', text: 'Clean security does not depend on hiding code — it depends on strong verified keys and strict boundaries.', by: 'Kerckhoffs Principle' },
  { id: 'xq9-7', theme: 'Learning', text: 'Teach one concept to a study partner weekly — every confusion reveals itself inside three minutes.', by: 'Protégé Study Principle' },
  { id: 'xq9-8', theme: 'Effort', text: 'Consistency without drama quietly finishes entire textbooks weeks before board roll-number slips arrive.', by: 'NOVA Study Maxim' },
];

export const X9_RIDDLES: Riddle[] = [
  { id: 'r-x9-w1', kind: 'Word', q: 'I start with T, finish with T, and hold T right inside me every morning. What am I?', a: 'A teapot.', hint: 'Read the letter T literally.', why: 'Contains tea and begins/ends with the letter T.' },
  { id: 'r-x9-w2', kind: 'Word', q: 'What common word becomes shorter the moment you add two letters onto its end?', a: 'Short (+ "-er" = "shorter").', hint: 'Think literally about the word itself.', why: 'Appending "-er" to "short" literally spells "shorter".' },
  { id: 'r-x9-m1', kind: 'Math & Logic', q: 'A bat and a ball together cost Rs 110; the bat costs Rs 100 more than the ball. How much does the ball cost?', a: 'Rs 5', hint: 'If ball = x, bat = x + 100, and 2x + 100 = 110.', why: 'Rs 5 + Rs 105 = Rs 110 (difference is Rs 100, not Rs 90!).' },
  { id: 'r-x9-m2', kind: 'Math & Logic', q: 'How many times can you subtract 5 cleanly from 25 before reaching something else?', a: 'Once (after that you subtract from 20!).', hint: 'Notice what stays constant only on step 1.', why: 'Once 5 is subtracted, 25 becomes 20.' },
  { id: 'r-x9-c1', kind: 'Computer Science', q: 'Two programs produce exact same output, yet one takes O(n²) and the other O(n log n) on 100,000 rows. Which finishes inside milliseconds?', a: 'O(n log n)', hint: '100,000² = 10¹⁰ ops vs ~1.6×10⁶ ops.', why: 'Log-linear scaling runs thousands of times faster on large inputs.' },
  { id: 'r-x9-c2', kind: 'Computer Science', q: 'Why does changing even 1 character inside a file completely scramble its SHA-256 fingerprint?', a: 'The cryptographic avalanche effect.', hint: 'Hash functions mix input bits nonlinearly.', why: 'A single flipped bit flips roughly 50% of all 256 output bits unpredictably.' },
  { id: 'r-x9-c3', kind: 'Computer Science', q: 'Which SQL query trick prevents users from logging in with "\' OR 1=1 --" safely?', a: 'Parameterized queries / Prepared statements.', hint: 'Keep user input separated cleanly from SQL syntax.', why: 'Bound placeholders treat quotes and dashes strictly as literal plain text.' },
  { id: 'r-x9-m3', kind: 'Math & Logic', q: 'Write down 4 consecutive odd integers summing to 40.', a: '7 + 9 + 11 + 13', hint: 'Average = 40 / 4 = 10 cleanly sits in the middle.', why: 'Symmetry around 10 immediately gives 7, 9, 11, 13.' },
];

// ── 7. General Knowledge (+6 Entries, +6 Capitals, +8 MCQs) ─────────────────
export const X9_GK_ITEMS: GkEntry[] = [
  { id: 'gk9-1', cat: 'Pakistan GK', q: 'Five Deserts of Pakistan & Provinces', a: 'Thar (eastern Sindh), Cholistan (Bahawalpur / southern Punjab), Thal (between Jhelum & Indus, Punjab), Kharan (western Balochistan), and Katpana Cold Desert (Skardu, Gilgit-Baltistan).', examTip: 'Katpana in Skardu (~2,226 m) is one of the highest cold deserts on Earth.', tags: ['thar', 'cholistan', 'katpana', 'deserts'] },
  { id: 'gk9-2', cat: 'Organisations', q: 'ADB, FATF, UNESCO & UNICEF Essentials', a: 'Asian Development Bank (HQ Manila); UNESCO (HQ Paris); UNICEF (HQ New York); FATF (HQ Paris); ICJ (Peace Palace, The Hague).', examTip: 'Note UNICEF is in New York whereas UNESCO is in Paris.', tags: ['adb', 'unesco', 'unicef', 'icj'] },
  { id: 'gk9-3', cat: 'Science & Space', q: 'Key Electro-Optical & Atomic Discoveries', a: 'Photoelectric effect explained by Einstein (1905); X-rays discovered by Roentgen (1895); Neutron discovered by James Chadwick (1932); Transistor at Bell Labs (1947).', examTip: 'Neutron (zero charge) took until 1932 to be proved by Chadwick!', tags: ['neutron', 'xrays', 'chadwick'] },
  { id: 'gk9-4', cat: 'History & Milestones', q: 'Famous Forts of Pakistan', a: 'Lahore Fort (Shahi Qila, UNESCO 1981), Rohtas Fort (Jhelum, UNESCO 1997), Ranikot Fort (Jamshoro — among world’s largest wall fortifications ~32 km), Derawar Fort (Cholistan), and Baltit/Altit Forts (Hunza).', examTip: 'Ranikot in Sindh stretches over ~31–32 km along the Kirthar range.', tags: ['ranikot', 'rohtas', 'derawar', 'baltit'] },
  { id: 'gk9-5', cat: 'World Geography', q: 'Strategic Locks & Canals (Suez vs Panama)', a: 'Suez Canal (opened 1869, sea-level Egypt linking Mediterranean & Red Sea without locks); Panama Canal (opened 1914, lock-elevated across Panama isthmus linking Atlantic & Pacific).', examTip: 'Key contrast: Suez has ZERO locks (sea-level); Panama uses elevated freshwater locks.', tags: ['suez', 'panama', 'canals'] },
  { id: 'gk9-6', cat: 'Honours & Records', q: 'Pakistan Top Mountain Peaks Overview', a: 'K2 / Godwin-Austen (8,611 m, Karakoram — world #2), Nanga Parbat (8,126 m, Himalayas — world #9), Gasherbrum I (8,080 m), Broad Peak (8,051 m), Gasherbrum II (8,035 m) — five of earth’s 14 eight-thousanders stand in Pakistan.', examTip: 'Five of the world’s 14 peaks above 8,000 m lie in northern Pakistan.', tags: ['k2', 'nanga parbat', 'broad peak'] },
];

export const X9_GK_CAPITALS: GkCapital[] = [
  { country: 'Uruguay', capital: 'Montevideo', currency: 'Uruguayan Peso (UYU)', region: 'Americas' },
  { country: 'Paraguay', capital: 'Asunción', currency: 'Paraguayan Guaraní (PYG)', region: 'Americas' },
  { country: 'Georgia', capital: 'Tbilisi', currency: 'Georgian Lari (GEL)', region: 'Asia' },
  { country: 'Mauritius', capital: 'Port Louis', currency: 'Mauritian Rupee (MUR)', region: 'Africa' },
  { country: 'Bahrain', capital: 'Manama', currency: 'Bahraini Dinar (BHD)', region: 'Middle East' },
  { country: 'Slovenia', capital: 'Ljubljana', currency: 'Euro (EUR)', region: 'Europe' },
];

export const X9_GK_MCQS: GkMcq[] = [
  { cat: 'Pakistan GK', q: 'Which massive fortification in Jamshoro District spans ~32 km of wall perimeter?', o: ['Rohtas Fort', 'Ranikot Fort', 'Derawar Fort', 'Attock Fort'], a: 1, why: 'Ranikot Fort in Sindh is among the largest wall-fortifications in the world (~31–32 km perimeter).' },
  { cat: 'Organisations', q: 'In which city is the headquarters of the Asian Development Bank (ADB) located?', o: ['Tokyo', 'Singapore', 'Manila', 'Bangkok'], a: 2, why: 'The Asian Development Bank (established 1966) has its permanent headquarters in Manila, Philippines.' },
  { cat: 'Science & Space', q: 'Who proved the existence of the uncharged atomic neutron in 1932?', o: ['J.J. Thomson', 'Ernest Rutherford', 'James Chadwick', 'Niels Bohr'], a: 2, why: 'James Chadwick discovered the neutron in 1932, completing the basic proton–neutron–electron atomic picture.' },
  { cat: 'World Geography', q: 'How many peaks over 8,000 metres ("eight-thousanders") lie inside Pakistan’s northern ranges?', o: ['2', '3', '5', '8'], a: 2, why: 'Five of the fourteen 8,000 m+ peaks (K2, Nanga Parbat, GI, Broad Peak, GII) are in Pakistan.' },
  { cat: 'Pakistan GK', q: 'Which desert lies specifically in Skardu (Gilgit-Baltistan) as a high-altitude cold sand ecosystem?', o: ['Thar', 'Kharan', 'Thal', 'Katpana'], a: 3, why: 'Katpana Cold Desert near Skardu airport sits over 2,200 m above sea level.' },
  { cat: 'World Geography', q: 'Which major inter-oceanic canal operates purely at sea level WITHOUT ship elevation locks?', o: ['Panama Canal', 'Suez Canal', 'Kiel Canal', 'Welland Canal'], a: 1, why: 'Egypt’s Suez Canal runs level from Port Said to Suez without any water locks.' },
  { cat: 'History & Milestones', q: 'Which Amendment inserted Article 25-A making education ages 5–16 a constitutional fundamental right in Pakistan?', o: ['8th Amendment', '14th Amendment', '18th Amendment', '21st Amendment'], a: 2, why: 'The 18th Constitutional Amendment (2010) added Article 25-A and devolved education to provinces.' },
  { cat: 'Organisations', q: 'Where does the United Nations Children’s Fund (UNICEF) keep its global headquarters?', o: ['Geneva', 'Paris', 'New York', 'Rome'], a: 2, why: 'UNICEF maintains its global headquarters in New York City, whereas UNESCO sits in Paris.' },
];

// ── 8. Enriched Cyber Defence & Blue-Team Techniques (+10, "teach the stuff") ─
export const X9_CYBER: { t: string; c: string; d: string; fix: string }[] = [
  { t: 'Parameterized SQL Prepared Statements', c: 'AppSec', d: 'Concatenating user inputs straight into SQL queries lets attackers inject `\' OR 1=1 --` to bypass authentication or dump tables.', fix: 'Bind every external value strictly through prepared `?` placeholders so SQL engines treat user strings purely as inert data.' },
  { t: 'Context-Aware Output Encoding (XSS Shield)', c: 'AppSec', d: 'Writing raw untrusted text into `.innerHTML` or unescaped templates lets malicious `<img onerror=...>` scripts steal session cookies.', fix: 'Render user content via `.textContent` or framework JSX escaping, and strip dangerous URL schemes (`javascript:`).' },
  { t: 'Strict Content Security Policy (CSP)', c: 'Web', d: 'Even with tight HTML escaping, third-party script CDNs or inline eval tags widen XSS blast radius dramatically.', fix: 'Emit `Content-Security-Policy: default-src \'self\'; object-src \'none\'; frame-ancestors \'none\'` headers from every server.' },
  { t: 'Argon2id / Bcrypt Password Hashing + Salt', c: 'Auth', d: 'Storing raw SHA-256 passwords lets attackers test billions of guesses per second on GPUs if tables ever leak.', fix: 'Use memory-hard Argon2id (or bcrypt work factor ≥ 12) with a unique per-user random cryptographic salt.' },
  { t: 'SameSite Cookies & CSRF Anti-Forgery Tokens', c: 'Web', d: 'Browsers attach legacy cookies automatically on cross-site form posts, letting malicious sites submit silent transfers.', fix: 'Mark auth cookies `HttpOnly; Secure; SameSite=Lax/Strict` and require unguessable per-session CSRF tokens on mutations.' },
  { t: 'TLS 1.3 Perfect Forward Secrecy (PFS)', c: 'Crypto', d: 'Legacy static RSA key exchange exposed past captured traffic if the server’s long-term private key ever leaked.', fix: 'Enforce TLS 1.3 / ECDHE ephemeral keys so each session negotiates an independent forward-secret session key.' },
  { t: 'FIDO2 / WebAuthn Phishing Resistance', c: 'Auth', d: 'Even 6-digit SMS or app OTPs can be proxied live by clever lookalike Evilginx phishing reverse-proxies.', fix: 'Bind hardware passkeys / WebAuthn credentials directly to the exact cryptographic origin domain (`rp.id`), neutralizing proxy domains.' },
  { t: 'DNSSEC Cryptographic Zone Signing', c: 'Network', d: 'Standard unencrypted DNS responses can be spoofed along local hops without proof of authentic zone origin.', fix: 'Enable DNSSEC validation + DNS-over-HTTPS (DoH) on resolvers so forged IP answers fail signature checks immediately.' },
  { t: 'Subresource Integrity (SRI) Hash Pinning', c: 'Supply Chain', d: 'Loading scripts or styles dynamically from external CDNs risks silent tampering if an upstream CDN account is hijacked.', fix: 'Bundle assets locally offline (like NOVA!) or enforce `integrity="sha384-..." crossorigin="anonymous"` hashes cleanly.' },
  { t: 'SAST & Automated Secret Scanning in CI', c: 'AppSec', d: 'Hardcoded API keys or dangerous sinks accidentally pushed in midnight commits stay indexed in Git commit history forever.', fix: 'Run automated secret-scanning hooks (pre-commit + SAST) before commits and store runtime keys strictly in vaulted env variables.' },
];

export const X9_PSYCH: PsychItem[] = [
  { t: 'Feynman teach-back loop', c: 'Effect', d: 'Translating an abstract theorem into plain beginner language exposes every fuzzy logical gap instantly.' },
  { t: 'Pre-test priming effect', c: 'Experiment', d: 'Trying an unseen MCQ before studying primes curiosity and doubles retention once you read the real solution.' },
  { t: 'Dual coding (Visual + Verbal)', c: 'Effect', d: 'Pairing a clean labelled circuit or ray diagram alongside brief written rules opens two independent memory recall cues.' },
  { t: 'Parkinson’s Law of study blocks', c: 'Bias', d: 'Vague 4-hour “study Physics” plans stretch lazily into procrastination; tight 35-minute specific targets heighten focus.' },
  { t: 'Serial position curve (Primacy/Recency)', c: 'Effect', d: 'We remember the first and last items of any revision list best—rotate middle tough formulas right to the start!' },
  { t: 'Hyperbolic discounting trap', c: 'Bias', d: 'Human brains overvalue tiny instant phone hits right now while sharply discounting huge exam peace next month.' },
  { t: 'Metacognitive monitoring', c: 'Effect', d: 'Writing one brief line after every mistake (“missed negative sign inside chain rule”) prevents repeating the identical error.' },
  { t: 'Cognitive offloading to lists', c: 'Experiment', d: 'Externalising tasks & reminders cleanly frees finite working-memory slots for deep multi-step calculus & debugging.' },
];

export const X9_VIRTUES = [
  { t: 'Firasah (Perceptive discernment)', d: 'Reading situations thoughtfully before reacting so wise long-term principle leads quick impulse.' },
  { t: 'Murabatah (Calm vigilance)', d: 'Guarding focus, honest speech and commitments quietly even when no supervisor is watching.' },
  { t: 'Muru’ah (Chivalrous dignity)', d: 'Upholding generosity, tidy character and respectfulness equally toward juniors and seniors.' },
  { t: 'Ihtisab (Sincere self-audit)', d: 'Checking one’s own intention and daily stewardship honestly before judging others.' },
];

export const X9_VICES = [
  { t: 'Kibr-e-Ilm (Intellectual pride)', d: 'Using quick grades or jargon to belittle sincere learners rather than guiding them gently.' },
  { t: 'Tajasus (Invasive prying)', d: 'Peeking into unlocked phones, private notebooks or whispered family matters.' },
  { t: 'Namimah (Tale-bearing)', d: 'Repeating remarks selectively between friends to spark division instead of peace.' },
  { t: 'Ghurur (False self-complacency)', d: 'Coasting on early mock marks while neglecting later tough chapters.' },
];

export const X9_LEGAL_MYTHS = [
  { myth: 'Public Wi-Fi hotspots at cafes cannot inspect plain HTTP login packets if you browse in Incognito mode.', fact: 'Incognito only suppresses local browser history/cookies after closing — network eavesdroppers still read unencrypted HTTP packets unless HTTPS/TLS protects the session.' },
  { myth: 'Posting a defamatory claim inside a “Private Friends-Only” chat group stays totally immune from PECA.', fact: 'Screenshots and participant reports of targeted electronic defamation or cyber-harassment remain actionable under Pakistani cyber law.' },
  { myth: 'Writing “Copyright All Rights Reserved — No Infringement Intended” lets anyone re-upload full copyrighted courses.', fact: 'Boilerplate disclaimers never create fair-use exemptions for copying entire textbooks, software or paid videos.' },
  { myth: 'Sharing a friend’s portal password purely to mark their attendance is only harmless campus friendliness.', fact: 'Impersonating identity or submitting proxy attendance/exam logins violates both university discipline statutes and computer-system integrity.' },
];

export const X9_ETHIC_SCENARIOS: { sit: string; opts: [string, string, string]; best: number; why: string }[] = [
  { sit: 'While testing your college student portal project, you notice changing `/student?id=102` shows someone else’s fee voucher.', opts: ['Browse friends’ vouchers for fun', 'Stop testing immediately, screenshot only your own dummy account evidence, and report the IDOR flaw privately to staff', 'Post the bug publicly on group chat'], best: 1, why: 'Responsible disclosure stops privacy harm cleanly while fixing an IDOR vulnerability professionally.' },
  { sit: 'Your coding teammate suggests committing a live third-party paid API key straight inside the public GitHub ZIP.', opts: ['Leave the secret key hardcoded for convenience', 'Move keys cleanly to ignored local environment config and keep clean documentation placeholders only', 'Hide the file inside a renamed folder'], best: 1, why: 'Protecting credentials prevents billing abuse and models real software engineering hygiene.' },
  { sit: 'A neighbour asks you to set up their elderly parents’ home Wi-Fi router cleanly.', opts: ['Leave the default `admin/1234` label intact', 'Set a strong unique router password, WPA2-AES/WPA3, disable WPS, and write the SSID key on a card for them', 'Enable guest open access without password'], best: 1, why: 'Basic router hardening shields non-technical families quietly from local LAN threats.' },
  { sit: 'During group study, everyone is exhausted and starts circulating leaked rumours about board exam cancellation.', opts: ['Forward quickly so peers react first', 'Check official fbise.edu.pk announcements first and advise continuing calm revision until verified', 'Panic and cancel study blocks'], best: 1, why: 'Calm verification beats viral distraction cleanly during board crunch months.' },
];

export const X9_UNIVERSITIES = [
  { name: 'GIKI (Swabi)', city: 'Topi, KP', test: 'GIKI Admission Test (Physics, Math, English)', fee: 'Higher (needs/merit scholarships exist)', note: 'Residential engineering campus strong in CS, AI, Electrical & Mechanical Eng.' },
  { name: 'UET Taxila', city: 'Taxila', test: 'ECAT Punjab', fee: 'Low (public)', note: 'Flagship Taxila engineering programmes in Computer, Software, Electrical & Telecom.' },
  { name: 'IST Islamabad', city: 'Islamabad', test: 'HSSC / NET / NAT Merit', fee: 'Low–Medium (public)', note: 'Pakistan’s aerospace, avionics, space sciences & CS specialised institute.' },
  { name: 'LUMS (SSE)', city: 'Lahore', test: 'LCAT / SAT + SSE Test', fee: 'High (extensive NOP/financial aid)', note: 'Liberal STEM Honours tracks in CS, Physics & Mathematics with need-blind aid.' },
];

export const X9_AID_CHECKLIST = [
  'Check LUMS National Outreach Programme (NOP) and GIKI financial-aid applications early in winter.',
  'Organise attested copies of father/mother CNIC, utility bills (recent 3 months) & salary/pension slips if applying for need-based aid.',
  'Compare provincial Domicile verification timelines early before university closing windows.',
  'Maintain one clean spreadsheet/Life OS checklist tracking each portal username (stored safely, never reused passwords!).',
];

// ── 10. Faith Hub (+4 Verses, +4 Hadith, +4 Duas, +4 Halal, +4 Topics) ───────
export const X9_VERSES = [
  { ref: 'Al-Hashr 59:18', ar: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَلْتَنظُرْ نَفْسٌ مَّا قَدَّمَتْ لِغَدٍ', tr: 'Ya ayyuhallazeena aamanut-taqullaha wal-tanzur nafsun ma qaddamat li-ghad', en: 'O you who believe, be mindful of Allah, and let every soul examine carefully what it has sent ahead for tomorrow.' },
  { ref: 'Al-Kahf 18:10', ar: 'رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا', tr: 'Rabbana atina min ladunka rahmatan wa hayyi lana min amrina rashada', en: 'Our Lord, grant us grace from Yourself and prepare clear right guidance in our affairs.' },
  { ref: 'Al-Balad 90:17', ar: 'ثُمَّ كَانَ مِنَ الَّذِينَ آمَنُوا وَتَوَاصَوْا بِالصَّبْرِ وَتَوَاصَوْا بِالْمَرْحَمَةِ', tr: 'Thumma kana minallazeena aamanoo wa tawasaw bis-sabri wa tawasaw bil-marhamah', en: 'Then he became of those who believed, urged one another to steadfast patience, and urged one another to compassion.' },
  { ref: 'Ash-Shura 42:38 (excerpt)', ar: 'وَأَمْرُهُمْ شُورَىٰ بَيْنَهُمْ وَمِمَّا رَزَقْنَاهُمْ يُنفِقُونَ', tr: 'Wa amruhum shura baynahum wa mimma razaqnahum yunfiqun', en: '…and whose affairs are conducted through mutual consultation, and who spend gently from what We provided them.' },
];

export const X9_HADITH = [
  { src: 'Abu Dawud 4941', en: 'Show gentle mercy to those on earth, and the Lord above the heavens will show mercy unto you.' },
  { src: 'Tirmidhi 2516', en: 'Be mindful of Allah’s boundaries and He will guard you; seek help from Him first and know the whole nation cannot harm nor benefit beyond what is written.' },
  { src: 'Muslim 2553', en: 'Whoever eases a hardship for a believer in this world, Allah will ease for him a hardship on the Day of Resurrection.' },
  { src: 'Bukhari 6064', en: 'Avoid suspicion — for unfounded suspicion is the falsest form of speech; do not spy nor envy one another.' },
];

export const X9_DUAS = [
  { name: 'Seeking guidance & sound judgement (Istikharah essence)', ar: 'رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا', tr: 'Rabbana atina min ladunka rahmatan wa hayyi lana min amrina rashada', en: 'Our Lord, grant us grace from Yourself and set right direction in our affair. (Quran 18:10)' },
  { name: 'Gratitude upon completing an exam or good work', ar: 'الْحَمْدُ لِلَّهِ الَّذِي بِنِعْمَتِهِ تَتِمُّ الصَّالِحَاتُ', tr: 'Alhamdulillahil-lazi bi-ni‘matihi tatimmus-salihat', en: 'All praise belongs to Allah by whose favour good deeds reach completion. (Ibn Majah 3803)' },
  { name: 'Seeking protection from anxiety & laziness', ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ وَالْعَجْزِ وَالْكَسَلِ', tr: 'Allahumma inni a‘uzu bika minal-hammi wal-hazan wal-ajzi wal-kasal', en: 'O Allah, I seek refuge in You from worry, grief, helplessness and laziness. (Bukhari 6369)' },
  { name: 'Steadfastness of heart', ar: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ', tr: 'Ya Muqallibal-qulub thabbit qalbi ala dinik', en: 'O Turner of hearts, keep my heart steadfast upon Your path. (Tirmidhi 2140)' },
];

export const X9_HALAL_GUIDE: HalalItem[] = [
  { t: 'Verifying software licences in study projects', status: 'halal', note: 'Choosing genuine free/open-source SDKs (Python, Linux, VS Code, LibreOffice) avoids pirated cracks completely.' },
  { t: 'Hidden gambling & betting apps disguised as games', status: 'haram', note: 'Money-staked chance prediction apps ruin focus, student savings and conflict directly with Quranic maysir prohibition.' },
  { t: 'Dropshipping / affiliate disclosure', status: 'caution', note: 'Disclose delivery delays, true ownership & defect returns clearly so buyers are never misled.' },
  { t: 'Respecting exam-room fairness', status: 'halal', note: 'Refusing whispers or hidden slips preserves lifelong barakah across your resulting degree and income.' },
];

export const X9_ISLAMIC_TOPICS = [
  { t: 'Shura & healthy family teamwork', points: ['Consult elders humbly on major career & admission steps.', 'Listen attentively to younger siblings too before dismissing their ideas.', 'Pair sincere advice with practical help around home chores.'] },
  { t: 'Safeguarding privacy & digital trusts (Amanah)', points: ['Private chats, unlocked laptops and shared USBs are trusts — never browse another’s files.', 'Delete old sensitive screenshots promptly instead of hoarding gossip.', 'Avoid recording friends privately without cheerful consent.'] },
  { t: 'Calm resilience after tough results', points: ['Remind yourself every sincere hour learned stays valuable even if one grade dips.', 'Turn disappointment into specific dua + calm revision review without despair.', 'Remember Surah Ash-Sharh: ease accompanies every difficulty.'] },
  { t: 'Stewardship of neighbourhood & nature', points: ['Planting shade trees, saving clean water during wudu, and keeping streets litter-free are everyday sadaqah.', 'Avoid noisy horn/speaker disruption late at night near elders or studying neighbours.'] },
];

// ── 11. World Map (+6), Flags (+4), Habitats (+5) ────────────────────────────
export const X9_WORLD_PLACES: WorldPlace[] = [
  { id: 'uruguay', name: 'Uruguay', kind: 'country', region: 'americas', continent: 'South America', lat: -34.90, lon: -56.16, capital: 'Montevideo', currency: 'UYU', tag: 'Rio de la Plata · Wind Energy', summary: 'Coastal South American nation between Brazil and Argentina generating over 90% electricity from renewables.', examRelevance: 'Capital Montevideo along Rio de la Plata estuary.' },
  { id: 'georgia', name: 'Georgia', kind: 'country', region: 'europe', continent: 'Europe / Asia', lat: 41.72, lon: 44.83, capital: 'Tbilisi', currency: 'GEL', tag: 'Greater Caucasus Corridor', summary: 'Transcontinental Caucasus republic on the eastern Black Sea coast between Europe and West Asia.', examRelevance: 'Capital Tbilisi; lies along historic East–West Caspian–Black Sea transit link.' },
  { id: 'bahrain', name: 'Bahrain', kind: 'country', region: 'middle-east', continent: 'Asia', lat: 26.22, lon: 50.59, capital: 'Manama', currency: 'BHD', tag: 'Persian Gulf Archipelago', summary: 'Island kingdom linked via causeway to eastern Saudi Arabia in the Persian Gulf.', examRelevance: 'Capital Manama; Bahraini Dinar (BHD) ranks among the highest-valued currencies globally.' },
  { id: 'slovenia', name: 'Slovenia', kind: 'country', region: 'europe', continent: 'Europe', lat: 46.05, lon: 14.51, capital: 'Ljubljana', currency: 'EUR', tag: 'Julian Alps · Karst Caves', summary: 'Alpine Adriatic country between Italy, Austria, Croatia & Hungary—famous for limestone Karst caves.', examRelevance: 'Capital Ljubljana; origin of the geological term “karst” limestone topography.' },
  { id: 'mauritius', name: 'Mauritius', kind: 'country', region: 'africa-oceania', continent: 'Africa', lat: -20.16, lon: 57.50, capital: 'Port Louis', currency: 'MUR', tag: 'Mascarene Indian Ocean', summary: 'Volcanic coral-ringed Indian Ocean island nation east of Madagascar.', examRelevance: 'Capital Port Louis; high-ranking African services & maritime hub.' },
  { id: 'malacca-strait-w4', name: 'Lombok & Sunda Passages', kind: 'strait', region: 'east-asia', continent: 'Ocean / Strait', lat: -6.10, lon: 105.85, tag: 'Java Sea ↔ Indian Ocean', summary: 'Deep Indonesian straits separating Sumatra/Java and Bali/Lombok serving supertankers exceeding Malacca’s depth.', examRelevance: 'Vital deep-water bypass alongside Strait of Malacca between Pacific & Indian Oceans.' },
];

export const X9_WORLD_FLAGS: WorldFlagSpec[] = [
  { id: 'armenia', country: 'Armenia', region: 'Asia / Caucasus', capital: 'Yerevan', type: 'tri-h', colors: ['#D90012', '#0033A0', '#F2A800'], symbolism: 'Red highlands struggle, blue peaceful sky, and orange apricot harvest.' },
  { id: 'latvia', country: 'Latvia', region: 'Europe', capital: 'Riga', type: 'tri-h', colors: ['#9E3039', '#FFFFFF', '#9E3039'], symbolism: 'Carmine maroon and crisp silver horizontal bands traced back to 13th-century chronicles.' },
  { id: 'paraguay', country: 'Paraguay', region: 'Americas', capital: 'Asunción', type: 'tri-h', colors: ['#D52B1E', '#FFFFFF', '#0038A8'], symbolism: 'Red justice, white peace and blue liberty across South America’s heartland.' },
  { id: 'guinea', country: 'Guinea', region: 'Africa', capital: 'Conakry', type: 'tri-v', colors: ['#CE1126', '#FCD116', '#009460'], symbolism: 'Crimson valour, gold mineral wealth and green tropical highlands in vertical pales.' },
];

export const X9_WORLD_NATURE: WorldNatureEntry[] = [
  { id: 'nat-flamingo-sindh', name: 'Greater Flamingo (Indus Delta)', kind: 'animal', lat: 24.4, lon: 67.6, region: 'south-asia', biome: 'Brackish Coastal Lagoons', regionsSummary: 'Thatta, Badin lagoons, Keenjhar fringes & Rann coastlines', note: 'Filter-feeds upside-down in shallow tidal flats while migratory flocks paint pink ribbons across winter skies.' },
  { id: 'nat-falcon-peregrine', name: 'Shaheen / Peregrine Cliff Nesting', kind: 'animal', lat: 33.7, lon: 73.0, region: 'south-asia', biome: 'Margalla & Salt Range Cliffs', regionsSummary: 'Margalla Hills, Salt Range, Makran cliffs & global flyways', note: 'Sharp eyesight spots prey over 1 km away before high-speed aerodynamic stoop dives.' },
  { id: 'nat-olive-pothohar', name: 'Potohar & Chakwal Olive Grooves', kind: 'fruit', lat: 32.9, lon: 72.8, region: 'south-asia', biome: 'Semi-Arid Foothill Scrub', regionsSummary: 'Chakwal, Attock, Loralai & Swat rain-fed olive valleys', note: 'Wild Kao (Olea ferruginea) rootstocks grafted into high-yield cold-pressed Pakistani olive orchards.' },
  { id: 'nat-mulberry-hunza', name: 'Karimabad & Baltistan Mulberry', kind: 'fruit', lat: 36.3, lon: 74.7, region: 'south-asia', biome: 'Terraced Glacial Valleys', regionsSummary: 'Hunza, Nagar, Skardu & Chitral irrigation channels', note: 'Sweet white & black shahtoot mulberries provide spring vitamins and sun-dried winter energy.' },
  { id: 'nat-bluepine-murree', name: 'Biar / Himalayan Blue Pine', kind: 'tree', lat: 33.9, lon: 73.4, region: 'south-asia', biome: 'Moist Temperate Mountain Forests', regionsSummary: 'Murree, Galyat, Neelum, Naran & Azad Kashmir highlands (1,800–3,500 m)', note: 'Graceful blue-green needles in bundles of five anchor mountain watersheds cleanly against landslides.' },
];

// ── 12. Formula Hooks (+8), Techniques (+4), Writing (+4), Vocab (+8), Urdu (+8)
export const X9_FORMULA_HOOKS: Record<string, string> = {
  'lorentz time dilation': 'Moving clocks run slower relative to rest frames, so measured interval Δt is LARGER (divide Δt₀ by √<1)!',
  'op-amp inverting gain': 'Input hits the minus (−) terminal cleanly: negative gain flips polarity (−R_f / R_in)!',
  'op-amp non-inverting gain': 'Plus (+) input keeps same phase and adds +1 to feedback ratio: 1 + R_f / R_in!',
  'inverse tangent integral': '1/(a² + x²) always maps straight to (1/a) arctan(x/a) — never forget that front 1/a!',
  'conjugate axis & hyperbola foci': 'Hyperbola focuses widest outside vertices, so + joins a² + b² = c²!',
  'exponential chain derivative': 'e^(something) clones itself completely first, then multiplies immediately by d/dx(something)!',
  'rsa public modulus product': 'Totient φ(p×q) drops by 1 on BOTH prime factors: (p−1)(q−1)!',
  'master theorem binary search': 'Halving input n with constant work per step reaches base in O(log₂ n)!',
};

export const X9_FORMULA_TECHNIQUES: FormulaTechnique[] = [
  { id: 'tech-phy-zener-load', subject: 'Physics', title: 'Two-Step Zener Regulator Calculation', pattern: 'Always find series resistor drop V_s − V_Z FIRST, then split load vs Zener current!', howItWorks: 'Total supply current I_total = (V_in − V_Z) / R_series. Load draws fixed I_L = V_Z / R_L, and Zener cleanly shunts exact remaining balance I_Z = I_total − I_L!', formulas: ['I_total = (V_in − V_Z) / R_s', 'I_Z = I_total − I_L'], watchOut: 'Verify V_in > V_Z open-circuit divider voltage first — otherwise Zener never turns ON!' },
  { id: 'tech-math-int-match', subject: 'Math', title: 'Four Quadratic Denominator Integral Templates', pattern: 'Check exact sign inside √ or denominator BEFORE picking sin⁻¹ vs tan⁻¹ vs ln!', howItWorks: '1/√(a²−x²) → sin⁻¹(x/a). 1/(a²+x²) → (1/a)tan⁻¹(x/a). 1/√(x²±a²) → ln|x + √(x²±a²)|. Complete the square whenever an extra linear term bx appears!', formulas: ['∫ dx/(a²+x²) = (1/a) tan⁻¹(x/a) + C', '∫ dx/√(a²−x²) = sin⁻¹(x/a) + C'], watchOut: 'Never forget the factor (1/a) outside tan⁻¹ — whereas sin⁻¹(x/a) carries NO 1/a in front!' },
  { id: 'tech-cs-csp-xss', subject: 'CS', title: 'Three-Layer XSS Defence Stack', pattern: 'Never rely on a single sanitizer — layer Output Escape + HttpOnly + CSP!', howItWorks: 'Layer 1: Escape `< > & "` into text nodes automatically via React/JSX. Layer 2: Mark auth cookies `HttpOnly` so scripts cannot read `document.cookie`. Layer 3: Enforce CSP `default-src \'self\'` blocking inline script execution!', formulas: ['Escape + HttpOnly + CSP = Defense in Depth'], watchOut: 'Avoid dangerouslySetInnerHTML or unvalidated `href={userInput}` (`javascript:alert(1)` bypasses HTML escaping!).' },
  { id: 'tech-phy-relativity-fast', subject: 'Physics', title: '3-4-5 Speed Triangle Shortcut for Lorentz γ', pattern: 'Spot Pythagorean speed triples like v = 0.6c or 0.8c instantly without calculators!', howItWorks: 'If v = 0.6c, √(1 − 0.36) = √0.64 = 0.8 ⇒ γ = 1/0.8 = 1.25! If v = 0.8c, √(1 − 0.64) = 0.6 ⇒ γ = 5/3 ≈ 1.67!', formulas: ['v = 0.6c ⇒ γ = 5/4 = 1.25', 'v = 0.8c ⇒ γ = 5/3 ≈ 1.67'], watchOut: 'Apply γ as multiplier on moving-clock intervals & relativistic mass/momentum, and as divisor on contracted length!' },
];

export const X9_WRITING_TEMPLATES: WTemplate[] = [
  { id: 'bug-disclosure', name: 'Responsible Security Vulnerability Report', kind: 'Report', purpose: 'Report a software or portal privacy flaw professionally and constructively to admins.', steps: ['Name exact affected page URL & date discovered clearly.', 'Explain minimal non-destructive reproduction steps concisely.', 'Summarise potential privacy impact and recommend exact fix (e.g. prepared SQL / auth check).', 'Wait patiently without sharing exploit details publicly until patched.'], phrases: ['During routine testing, an access-control gap was observed on…', 'No sensitive third-party records were downloaded; only dummy self-test confirmed…'], checklist: ['Minimal safe repro steps', 'No real user data exposed', 'Concrete patch recommendation'], mistakes: ['Testing live accounts belonging to others or posting bug steps publicly before fix'] },
  { id: 'reflective-memoir', name: 'Milestone Reflection / Life OS Entry', kind: 'Story', purpose: 'Capture anniversaries, birthdays, exam completions & key life lessons honestly.', steps: ['Anchor the date, occasion & people who shaped the day.', 'Highlight one concrete victory and one hard-won lesson.', 'Set one warm hopeful intention for the coming year.'], phrases: ['Looking back on this day, three quiet blessings stand out:', 'What felt challenging six months ago taught me…'], checklist: ['Specific date & names', 'Honest lesson retained', 'Warm gratitude tone'], mistakes: ['Writing generic slogans that forget personal details'] },
  { id: 'formal-apology-explain', name: 'Formal Academic Absence / Extension Request', kind: 'Letter', purpose: 'Explain medical, transport or family emergencies concisely to Head of Dept.', steps: ['Direct clear Subject line with class roll number and date range.', 'State factual reason neutrally without dramatic exaggeration.', 'Commit concrete catch-up plan for missed lab/assignment work.'], phrases: ['With due respect, I write to explain my unavoidable absence on…', 'I have already collected lecture notes from classmates and will submit…'], checklist: ['Exact roll number & dates', 'Respectful concise tone', 'Clear catch-up plan'], mistakes: ['Waiting weeks after deadline before contacting faculty'] },
  { id: 'technical-readme', name: 'CS Project README & Architecture Brief', kind: 'Report', purpose: 'Present your ICS coding project cleanly for practical viva or portfolio review.', steps: ['One-sentence goal statement and target users.', 'Tech stack + folder/data-flow overview.', 'Run/test commands and offline privacy guarantees.'], phrases: ['Architecture separates UI screens cleanly from storage and verification helpers…', 'Run automated smoke tests before packaging release builds…'], checklist: ['Clear goal summary', 'Exact run steps', 'Security/privacy noted'], mistakes: ['Leaving out sample input/output traces'] },
];

export const X9_VOCAB: { w: string; m: string; ex: string }[] = [
  { w: 'sagacious', m: 'showing keen judgement, foresight and practical wisdom', ex: 'A sagacious chess player guards back-rank squares before attacking.' },
  { w: 'resolute', m: 'admirably purposeful, firm and unwavering', ex: 'Stay resolute about two focused revision blocks every afternoon.' },
  { w: 'tenet', m: 'a foundational principle held strongly by a discipline', ex: 'Never trusting raw client input is a key tenet of AppSec.' },
  { w: 'trenchant', m: 'vigorous, sharp and penetrating in analytical clarity', ex: 'Support essay thesis statements with trenchant verified examples.' },
  { w: 'parsimonious', m: 'economical and concise with resources, steps or words', ex: 'A parsimonious algorithm uses minimal extra memory during sorting.' },
  { w: 'fortitude', m: 'steady courage and patience under tough setbacks', ex: 'Prepare with quiet fortitude even through dense calculus chapters.' },
  { w: 'incisive', m: 'sharply analytical and cutting straight to the heart', ex: 'An incisive short answer earns full marks in four tight lines.' },
  { w: 'indomitable', m: 'steadfast and impossible to discourage under tough pressure', ex: 'Indomitable curiosity keeps researchers testing past failed trials.' },
];

export const X9_URDU_DICT: UrduWord[] = [
  { u: 'احتساب', r: 'ihtisab', e: 'self-accountability / audit' },
  { u: 'مروّت', r: 'muruwwat', e: 'graceful courtesy / chivalry' },
  { u: 'شجاعت', r: 'shuja’at', e: 'bravery / moral courage' },
  { u: 'حکمت', r: 'hikmat', e: 'wisdom / sound judgement' },
  { u: 'صبوری', r: 'saboori', e: 'calm patience / endurance' },
  { u: 'مناجات', r: 'munajat', e: 'intimate whispered prayer' },
  { u: 'توقیر', r: 'tawqeer', e: 'respect / honouring dignity' },
  { u: 'وفا', r: 'wafa', e: 'faithfulness / keeping promises' },
];
