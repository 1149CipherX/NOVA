// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXPANSION WAVE 6 — Deep Multi-Section Content Pack
// Strictly typed, zero-duplicate additions across all 7 ICS subjects, Solved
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

export const X11_SUBJECTS: Record<string, { mcqs: Mcq[]; shortQ: string[]; longQ: string[]; extraPoints?: Record<number, string[]> }> = {
  cs: {
    mcqs: [
      { q: 'Which SQL command reverses uncommitted Data Manipulation changes back to the last COMMIT checkpoint?', o: ['DROP', 'ROLLBACK', 'GRANT', 'TRUNCATE'], a: 1, why: 'ROLLBACK undoes pending transaction writes (INSERT/UPDATE/DELETE) cleanly inside SQL transactions.' },
      { q: 'In TCP/IP networking, which Layer 4 protocol guarantees ordered, acknowledged byte-stream delivery?', o: ['ICMP', 'ARP', 'TCP', 'UDP'], a: 2, why: 'TCP establishes a 3-way handshake and tracks sequence numbers plus acknowledgements for reliable delivery.' },
      { q: 'What is the time complexity of accessing any array element cleanly by direct index `arr[k]`?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, why: 'Contiguous memory arithmetic calculates base + k * elementSize in constant O(1) time.' },
    ],
    shortQ: [
      'Compare DELETE and TRUNCATE commands in SQL with respect to WHERE clauses and transaction rollback.',
      'What does the three-way TCP handshake (SYN, SYN-ACK, ACK) accomplish before data transfer starts?',
    ],
    longQ: [
      'Explain SQL Transaction ACID properties (Atomicity, Consistency, Isolation, Durability) with a clear student fee-transfer example.',
    ],
  },
  physics: {
    mcqs: [
      { q: 'Which transformer core energy loss happens due to repeated magnetisation and demagnetisation cycles per AC second?', o: ['Joule copper heating', 'Hysteresis loss', 'Eddy current skinning', 'Photoelectric emission'], a: 1, why: 'Hysteresis loss depends on the area of the core B–H loop; soft iron narrows that loop cleanly.' },
      { q: 'Which semiconductor logic gate outputs HIGH (1) strictly when its two binary inputs are DIFFERENT?', o: ['AND gate', 'NOR gate', 'XOR gate', 'NAND gate'], a: 2, why: 'Exclusive-OR (XOR) yields 1 when inputs are unequal (0,1 or 1,0) and 0 when identical.' },
      { q: 'In Young’s double-slit experiment, how does fringe spacing Δy change when slit separation d decreases?', o: ['Decreases proportionally', 'Increases proportionally', 'Remains constant', 'Becomes zero'], a: 1, why: 'Because Δy = λL / d, narrowing slit separation d widens fringe spacing Δy cleanly.' },
    ],
    shortQ: [
      'Distinguish between soft iron and hard steel hysteresis loops, naming one application of each.',
      'Explain why an astronomical telescope produces higher magnifying power when focal length of objective exceeds eyepiece (M = f₀/fₑ).',
    ],
    longQ: [
      'Describe Millikan’s oil-drop method cleanly showing how terminal velocity + electric balancing quantises elementary charge e.',
    ],
  },
  math: {
    mcqs: [
      { q: 'Find the derivative d/dx [tan⁻¹(x / a)] for constant a > 0:', o: ['1 / (a² + x²)', 'a / (a² + x²)', 'x / √(a² − x²)', '1 / √(x² − a²)'], a: 1, why: 'By chain rule: [1 / (1 + x²/a²)] · (1/a) = a / (a² + x²).' },
      { q: 'Which condition guarantees three non-zero vectors a, b, c lie flat in a single plane (coplanar)?', o: ['a · b = 0', 'a × b = 0', 'a · (b × c) = 0', '|a| = |b| = |c|'], a: 2, why: 'Scalar triple product a · (b × c) measures parallelepiped volume, which vanishes strictly when coplanar.' },
      { q: 'What is the midpoint of segment joining P(−4, 7) and Q(8, −3)?', o: ['(2, 2)', '(4, 4)', '(6, 5)', '(−2, 5)'], a: 0, why: 'Average coordinates give ((-4+8)/2, (7-3)/2) = (2, 2).' },
    ],
    shortQ: [
      'Find the angle between vectors u = 2i − j + k and v = i + j − k using dot product.',
      'Evaluate ∫ (2x + 3)/(x² + 3x + 5) dx cleanly using logarithmic substitution u′/u.',
    ],
    longQ: [
      'Find the centre, vertices, foci, and equation of directrices for hyperbola x²/16 − y²/9 = 1.',
    ],
  },
  english: {
    mcqs: [
      { q: 'Identify the literary device in "The wind whispered secrets through the pine needles":', o: ['Personification', 'Alliteration only', 'Paradox', 'Satire'], a: 0, why: 'Attributing human speech ("whispered secrets") cleanly to non-human wind is Personification.' },
      { q: 'Select the correctly punctuated sentence using an indirect reported question:', o: ['She asked where was the library?', 'She asked where the library was.', 'She asked that where the library was.', 'She asked, where the library is?'], a: 1, why: 'Indirect questions keep subject-before-verb order and end with a full stop rather than a question mark.' },
    ],
    shortQ: [
      'Rewrite in direct speech cleanly: "The invigilator advised candidates to check page numbers before sealing scripts."',
      'Distinguish clearly between formal Reports and Newspaper Letters to the Editor in FBISE Section C.',
    ],
    longQ: [
      'Write a well-argued 4-paragraph essay on "Offline Digital Literacy: Balancing Deep Focus with AI Age Tools for HSSC Students".',
    ],
  },
  pakstudies: {
    mcqs: [
      { q: 'Which landmark Constitutional resolution passed on 12 March 1949 outlined sovereignty, democracy, and minority safeguards?', o: ['Shimla Deputation', 'Objectives Resolution', 'Delhi Resolution', 'Rawalpindi Pact'], a: 1, why: 'Moved by Liaquat Ali Khan on 12 March 1949, the Objectives Resolution guided Pakistan’s constitutions.' },
      { q: 'Which deep-water seaport at the mouth of the Persian Gulf serves Balochistan’s southwestern Makran coast?', o: ['Port Qasim', 'Gwadar Port', 'Keti Bandar', 'Sonmiani Creek'], a: 1, why: 'Gwadar Port sits on the Makran coast along Balochistan near the Strait of Hormuz corridor.' },
    ],
    shortQ: [
      'Explain why Gwadar Deep Sea Port and northern mountain dry ports complement Pakistan’s regional trade connectivity.',
      'Briefly outline three fundamental rights guaranteed under Part II of Pakistan’s 1973 Constitution.',
    ],
    longQ: [
      'Evaluate the geographical importance of Pakistan’s Northern Mountains, Indus Plain, Balochistan Plateau, and Coastal Belt with one economic resource per zone.',
    ],
  },
  urdu: {
    mcqs: [
      { q: 'غزل کے سب سے پہلے شعر کو، جس کے دونوں مصرعے ہم قافیہ و ہم ردیف ہوں، کیا کہتے ہیں؟', o: ['مقطع', 'مطلع', 'شاہ بیت', 'رباعی'], a: 1, why: 'غزل یا قصیدے کا پہلا شعر جس کے دونوں مصرعے ہم قافیہ (اور عموماً ہم ردیف) ہوں، مطلع کہلاتا ہے۔' },
      { q: 'اردو قواعد میں وہ لفظ جو کسی فعل کے کرنے یا ہونے کا وقت یا جگہ ظاہر کرے، کیا کہلاتا ہے؟', o: ['اسمِ آلہ', 'اسمِ ظرف', 'اسمِ صفت', 'حرفِ جار'], a: 1, why: 'وقت یا جگہ ظاہر کرنے والا اسم (جیسے صبح، شام، اسکول، مسجد) اسمِ ظرف (زمان و مکان) کہلاتا ہے۔' },
    ],
    shortQ: [
      'مطلع اور مقطع میں فرق مثالوں کے ساتھ واضح کریں۔',
      'نثر میں اقتباس کی تشریح کرتے وقت سیاق و سباق لکھنے کا درست طریقہ بیان کریں۔',
    ],
    longQ: [
      'اپنے کالج کے پرنسپل کے نام سائنس و کمپیوٹر لیب کی جدید سہولتوں اور لائبریری میں نئی کتب کی فراہمی کے لیے باقاعدہ درخواست تحریر کریں۔',
    ],
  },
  tarjuma: {
    mcqs: [
      { q: 'قرآنِ پاک کی سورت "سورۃ النساء" کے اہم معاشرتی مضامین میں کون سا حق نمایاں طور پر بیان ہوا ہے؟', o: ['یتیموں، خواتین اور وراثت کے عدل پر مبنی حقوق', 'صرف نجوم کا علم', 'فقط تجارتی قرضے', 'جنگِ تبوک کے تفصیلی نقاب'], a: 0, why: 'سورۃ النساء میں یتیموں کے مال کی حفاظت، نکاح و مہر، خواتین کی عزت، اور تقسیمِ وراثت کے عادلانہ اصول مفصل بیان ہوئے ہیں۔' },
      { q: 'قرآنی اصطلاح "شوریٰ" سے اسلامی نظامِ زندگی میں کیا مراد ہے؟', o: ['انفرادی ضد', 'اہلِ علم و امانت کے باہمی مشورے سے فیصلہ کرنا', 'بے مقصد بحث', 'خاموشی اختیار کرنا'], a: 1, why: 'قرآن مجید اہلِ ایمان کی صفت "وَأَمْرُهُمْ شُورَىٰ بَيْنَهُمْ" بیان کرتا ہے یعنی معاملات باہمی مشاورت سے طے کرنا۔' },
    ],
    shortQ: [
      'یتیموں کے مال اور حقوق کے بارے میں قرآنی تعلیمات کے تین بنیادی نکات تحریر کریں۔',
      'عدلِ اجتماعی اور حق دار کو حق پہنچانے کے حوالے سے قرآن مجید کی دو عملی ہدایات بیان کریں۔',
    ],
    longQ: [
      'سورۃ المائدہ اور سورۃ الحجرات کی روشنی میں ایفائے عہد، عدل، حسنِ ظن اور باہمی احترام کی معاشرتی اہمیت تحریر کریں۔',
    ],
  },
};

export const X11_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  cs: [{
    id: 'cs-acid-v6', title: 'ACID Properties in Database Transactions', kind: 'Short answer',
    question: 'Explain the four ACID properties guaranteeing reliable SQL database updates.',
    answer: [
      'Atomicity ("all or nothing"): an entire transfer debits Account A AND credits Account B, or rolls back both completely on power loss.',
      'Consistency: every committed transaction leaves database constraints, primary/foreign keys, and total balances valid.',
      'Isolation: concurrent students booking seats do not read dirty half-finished updates from each other.',
      'Durability: once committed to non-volatile disk/IndexedDB logs, data survives sudden crashes.',
    ],
    selfCheck: ['Covers A, C, I, D cleanly.', 'Gives concrete rollback & constraint examples.'],
  }],
  physics: [{
    id: 'phy-fringe-v6', title: 'Young’s Double-Slit Fringe Spacing Numerical', kind: 'Worked solution',
    question: 'Light of wavelength λ = 600 nm falls on slits d = 0.50 mm apart with screen L = 1.5 m away. Find fringe spacing Δy.',
    answer: [
      'Given: λ = 600×10⁻⁹ m, d = 0.50×10⁻³ m, L = 1.5 m.',
      'Formula: Δy = λL / d.',
      'Substitution: Δy = (600×10⁻⁹ × 1.5) / (0.50×10⁻³) = 9.0×10⁻⁷ / 5.0×10⁻⁴ = 1.8×10⁻³ m.',
      'Answer: Δy = 1.8 mm.',
    ],
    selfCheck: ['Converts nm & mm to base metres cleanly.', 'Final answer reports mm / m unit.'],
  }],
  math: [{
    id: 'math-dot-angle-v6', title: 'Angle Between Two 3D Vectors via Dot Product', kind: 'Worked solution',
    question: 'Find cos θ between vectors a = 2i + 2j − k and b = 6i − 3j + 2k.',
    answer: [
      'Dot product: a · b = (2)(6) + (2)(−3) + (−1)(2) = 12 − 6 − 2 = 4.',
      'Magnitudes: |a| = √(4 + 4 + 1) = 3; |b| = √(36 + 9 + 4) = 7.',
      'Formula: cos θ = (a · b) / (|a| |b|) = 4 / (3 × 7) = 4 / 21.',
      'Angle: θ = cos⁻¹(4/21) ≈ 79.0°.',
    ],
    selfCheck: ['Computes scalar dot product correctly.', 'Computes both magnitudes before dividing.'],
  }],
  english: [{
    id: 'eng-formal-letter-v6', title: 'Newspaper Letter to Editor Checklist', kind: 'Long answer',
    question: 'Outline the authentic FBISE Section C structure for a Letter to the Editor.',
    answer: [
      'Header block: "Examination Hall, / City A.B.C. / Date / The Editor, / Dawn / Islamabad."',
      'Subject & Salutation: crisp topic phrase + "Sir/Madam," (never informal "Dear friend").',
      'Body paragraphs: (1) Purpose through your esteemed columns, (2) Real problem causes/evidence cleanly explained, (3) 3 practical civic remedies.',
      'Sign-off: "Yours truly, / X.Y.Z." (no personal phone/real roll number).',
    ],
    selfCheck: ['Uses Examination Hall / X.Y.Z. convention.', 'Pairs formal closing accurately.'],
  }],
  pakstudies: [{
    id: 'pak-obj-res-v6', title: 'Objectives Resolution (12 March 1949) Principles', kind: 'Short answer',
    question: 'State four enduring constitutional principles of the Objectives Resolution 1949.',
    answer: [
      'Sovereignty belongs strictly to Allah Almighty, with Pakistan exercising authority as a sacred trust within Quranic limits.',
      'Principles of democracy, freedom, equality, tolerance, and social justice as enunciated by Islam shall be observed.',
      'Minorities are guaranteed freedom to profess and practise their religions and develop their cultures.',
      'Independence of the judiciary and federal democratic governance are safeguarded.',
    ],
    selfCheck: ['Exact date 12 March 1949 included.', 'Covers minorities & independent judiciary.'],
  }],
  urdu: [{
    id: 'urdu-darkhwast-v6', title: 'رسمی درخواست لکھنے کا معیاری خاکہ', kind: 'Short answer',
    question: 'بورڈ امتحان میں پرنسپل کے نام درخواست لکھتے وقت کن بنیادی اجزا کا خیال رکھنا ضروری ہے؟',
    answer: [
      'ابتدائی خطاب: "بخدمت جناب پرنسپل صاحب، الف۔ ب۔ ج۔ کالج" — اصل شہر یا کالج کا نام لکھنے سے گریز کریں۔',
      'عنوان اور جنابِ عالیٰ: مختصر موضوع کے بعد "جنابِ عالیٰ!" لکھ کر مؤدبانہ انداز میں مقصد بیان کریں۔',
      'نفسِ مضمون و اختتام: مسئلے کی وضاحت، گزارش، "عین نوازش ہوگی"، تاریخ اور بائیں جانب "العارض: آپ کا تابع فرمان شاگرد، ح۔ خ۔" تحریر کریں۔',
    ],
    selfCheck: ['خطاب اور عنوان درست ترتیب سے ہیں', 'فرضی علامتی حروفِ تہجی استعمال کیے گئے ہیں'],
  }],
  tarjuma: [{
    id: 'quran-orphan-v6', title: 'یتیموں کے حقوق اور سورۃ النساء کی تعلیمات', kind: 'Short answer',
    question: 'سورۃ النساء میں یتیموں کے اموال اور ان کے ساتھ حسنِ سلوک کے بارے میں کیا ہدایت دی گئی ہے؟',
    answer: [
      'قرآن حکم دیتا ہے کہ یتیموں کا مال ان کے سپرد کرتے وقت اپنی ردی چیز کو ان کی عمدہ چیز سے نہ بدلو اور ان کا مال ناحق مت کھاؤ۔',
      'جو لوگ ظلم کے ساتھ یتیموں کا مال کھاتے ہیں، قرآن اس پر سخت وعید سناتا ہے اور امانت و دیانت کے ساتھ کفالت کی تاکید کرتا ہے۔',
      'معاشرے میں کمزور اور بے سہارا افراد کی تعلیم و پرورش میں تعاون اسلامی اخوت کی بنیادی علامت ہے۔',
    ],
    selfCheck: ['سورۃ النساء کا درست مضمون بیان ہے', 'امانت و کفالت کی وضاحت موجود ہے'],
  }],
};

export const X11_GLOSSARY: Term[] = [
  { s: 'CS', t: 'ACID Properties', d: 'Atomicity, Consistency, Isolation, Durability — four guarantees keeping database transactions crash-safe.' },
  { s: 'PHY', t: 'Hysteresis Loop', d: 'Closed magnetic flux-density vs magnetising-field loop whose enclosed area measures energy lost per cycle.' },
  { s: 'MATH', t: 'Coplanar Vectors', d: 'Vectors lying inside one common geometric plane; proven cleanly by zero scalar triple product a·(b×c)=0.' },
  { s: 'ENG', t: 'Indirect Question', d: 'Reported question embedded in a statement using subject–verb order without a trailing question mark.' },
  { s: 'PAK', t: 'Objectives Resolution', d: '12 March 1949 Constituent Assembly declaration serving as constitutional preamble foundation.' },
];

export const X11_FORMULAS: Formula[] = [
  { s: 'Physics', t: 'Optics', n: 'Young Double-Slit Fringe Spacing', e: 'Δy = λL / d' },
  { s: 'Physics', t: 'Waves', n: 'Resonant Closed-Pipe Fundamental', e: 'f₁ = v / (4L)' },
  { s: 'Math', t: 'Differentiation', n: 'Derivative of arctan(x/a)', e: 'd/dx tan⁻¹(x/a) = a / (a² + x²)' },
  { s: 'Math', t: 'Conics', n: 'Hyperbola Tangent Slope Condition', e: 'y = mx ± √(a²m² − b²)' },
  { s: 'CS', t: 'Complexity', n: 'Array Direct Access Time', e: 'T(k) = O(1)' },
  { s: 'CS', t: 'Networking', n: 'Shannon Channel Capacity Bound', e: 'C = B log₂(1 + S/N)' },
];

export const X11_FORMULA_HOOKS: Record<string, string> = {
  'young double-slit fringe spacing': 'Bigger screen distance L or wavelength λ spreads fringes wider (top); tighter slits d also widen fringes (bottom)!',
  'resonant closed-pipe fundamental': 'Closed end = node, open end = antinode = strictly 1/4 wavelength, so full λ = 4L and f₁ = v/(4L)!',
  'shannon channel capacity bound': 'Bandwidth B times log₂(1 + Signal-to-Noise ratio) caps distortion-free Mbps over noisy Wi-Fi!',
};

export const X11_FORMULA_TECHNIQUES: FormulaTechnique[] = [
  {
    id: 'tech-pipe-quarter-v6', subject: 'Physics', title: 'Open vs Closed Organ Pipe Harmonics Visual Rule',
    pattern: 'Open Pipe: ALL harmonics (1f, 2f, 3f…) · Closed Pipe: ODD harmonics only (1f, 3f, 5f…)',
    howItWorks: 'Count quarter-wavelength segments cleanly! Open ends ALWAYS host antinodes (f₁ = v/2L); one closed node + one open antinode leaves odd quarter multiples (f₁ = v/4L).',
    formulas: ['Open: f_n = n v / (2L)', 'Closed: f_n = (2n−1) v / (4L)'],
    watchOut: 'A closed pipe has ZERO even harmonics — 2nd overtone is actually 5f₁, NOT 3f₁!',
  },
  {
    id: 'tech-coplanar-det-v6', subject: 'Math', title: '3-Second Vector Coplanarity Determinant Check',
    pattern: 'det([aₓ aᵧ a_z; bₓ bᵧ b_z; cₓ cᵧ c_z]) = 0 ⇔ Coplanar',
    howItWorks: 'Instead of computing b×c separately and dotting with a, stack the 3 vector rows cleanly into one 3×3 determinant and check whether it vanishes!',
    formulas: ['[a b c] = a · (b × c) = 0'],
    watchOut: 'Check sign flip − on the middle cofactor j term when expanding a 3×3 determinant!',
  },
];

export const X11_BOOKS: Book[] = [
  {
    id: 'book-design-everyday-v6', title: 'The Design of Everyday Things', author: 'Don Norman', year: 1988,
    cat: 'Computing & Tech', level: 'Easy',
    blurb: 'Classic HCI guide to affordances, signifiers, feedback, and error-proof interfaces.',
    summary: 'Great interfaces guide human action effortlessly using clear signifiers and immediate feedback rather than blaming users for bad UX.',
    ideas: ['Affordances show what is possible; signifiers show WHERE to act.', 'Good error prevention stops irreversible mistakes with clean confirmations and undo paths.'],
    takeaway: 'Every button in your CS apps should clearly tell the user what happens next without a manual.', fit: 'Pairs directly with ICS Unit 1 HCI.',
  },
];

export const X11_CAREERS: Career[] = [
  {
    id: 'network-architect-v6', title: 'Network & Cloud Security Architect', tags: ['secure', 'build'],
    what: 'Engineer resilient VLANs, TLS zero-trust tunnels, DNSSEC, and enterprise routing backbones.',
    skills: ['IPv4/IPv6 CIDR subnetting', 'TCP/UDP packet inspection', 'Firewall & routing ACLs'],
    path: ['ICS → BS CS / Telecom', 'CCNA / Network+ hands-on labs', 'Senior Cloud Network Architect'],
    prepNow: ['Practise CIDR subnet & LAN tools inside NOVA Network Tools'], tests: ['NET', 'FAST Entry', 'PIEAS Test'],
  },
];

export const X11_EVENTS: Ev[] = [
  { y: 1949, when: '12 Mar 1949', t: 'Objectives Resolution Passed in Constituent Assembly', d: 'Set constitutional guiding principles balancing Islamic ethics, democratic governance, and minority rights.', track: 'State & Constitution' },
  { y: 1969, when: '1969 CE', t: 'ARPANET Packet-Switched Network Connects First Nodes', d: 'Demonstrated decentralized packet switching laying technical groundwork for today’s Internet.', track: 'Science & Computing' },
  { y: 1999, when: '1999 CE', t: 'Wi-Fi (IEEE 802.11b) Standardised Wireless LAN', d: 'Brought 2.4 GHz wireless networking into universities, homes, and mobile devices worldwide.', track: 'Science & Computing' },
];

export const X11_FACTS: Fact[] = [
  { id: 'xf11-1', topic: 'Computing', text: 'Your Wi-Fi packets survive brief interference because Shannon’s noisy-channel theorem guides error-correcting codes like LDPC inside every router.' },
  { id: 'xf11-2', topic: 'Science', text: 'Soft-iron transformer cores narrow hysteresis loops cleanly while silicon-steel laminations choke wasteful circulating eddy currents.' },
  { id: 'xf11-3', topic: 'Nature', text: 'Baltoro Glacier in Gilgit-Baltistan spans roughly 63 km beneath K2 and feeds alpine glacial melt cleanly down into the Indus river basin.' },
  { id: 'xf11-4', topic: 'Math', text: 'The area enclosed by one complete arch of y = sin(x) from 0 to π is the exact clean integer 2 square units.' },
];

export const X11_QUOTES: Quote[] = [
  { id: 'xq11-1', theme: 'Focus', text: 'One deep distraction-free hour beats four fragmented hours next to buzzing alerts.', by: 'Deep Work Maxim' },
  { id: 'xq11-2', theme: 'Wisdom', text: 'Good design prevents mistakes quietly; great safety nets let you roll back when mistakes still happen.', by: 'Systems Design Maxim' },
  { id: 'xq11-3', theme: 'Courage', text: 'Difficult past-paper questions shrink rapidly once you trace them line by line without rushing.', by: 'HSSC Mentor Note' },
];

export const X11_RIDDLES: Riddle[] = [
  { id: 'r-x11-m1', kind: 'Math & Logic', q: 'What is the exact value of 1 + 2 + 3 + … + 100 in ten seconds without a calculator?', a: '5,050', hint: 'Pair outer numbers cleanly: 1+100 = 101, 2+99 = 101…', why: 'Gauss’s formula n(n+1)/2 gives 100 × 101 / 2 = 5,050.' },
  { id: 'r-x11-c1', kind: 'Computer Science', q: 'Two digital inputs enter a gate; the lamp shines ONLY when their bits disagree (0 & 1, or 1 & 0). Name the gate.', a: 'XOR (Exclusive-OR) gate.', hint: 'It detects inequality cleanly.', why: 'XOR (A ⊕ B) outputs 1 iff A ≠ B.' },
];

export const X11_GK_ITEMS: GkEntry[] = [
  { id: 'gk11-1', cat: 'Pakistan GK', q: 'Karakoram Pass vs Khunjerab Pass vs Lowari Tunnel', a: 'Khunjerab Pass links Gilgit-Baltistan to Xinjiang (China); Lowari Tunnel connects Dir with Chitral year-round under Hindu Kush snows.', examTip: 'Lowari Tunnel replaced hazardous winter crossings along N-45 into Chitral.', tags: ['khunjerab', 'lowari', 'chitral'] },
];

export const X11_GK_CAPITALS: GkCapital[] = [
  { country: 'Estonia', capital: 'Tallinn', currency: 'Euro (EUR)', region: 'Europe' },
  { country: 'Jordan (Petra)', capital: 'Amman', currency: 'Jordanian Dinar (JOD)', region: 'Middle East' },
];

export const X11_GK_MCQS: GkMcq[] = [
  { cat: 'Pakistan GK', q: 'Which all-weather tunnel connects Upper Dir to Chitral beneath the Hindu Kush range?', o: ['Khojak Tunnel', 'Lowari Tunnel', 'Kohat Tunnel', 'Attock Tunnel'], a: 1, why: 'Lowari Tunnel along N-45 links Dir and Chitral safely throughout heavy winter snows.' },
];

export const X11_CYBER: { t: string; c: string; d: string; fix: string }[] = [
  { t: 'Constant-Time Secret Comparison', c: 'Crypto', d: 'Standard `===` string checks return slightly faster on early byte mismatches, creating microsecond timing side-channels.', fix: 'XOR every character length-safely across full digest lengths before returning boolean match.' },
  { t: 'Pre-Restore Rollback Safety Snapshots', c: 'AppSec', d: 'Blindly importing corrupted or mismatched files can permanently clobber valid working user records mid-write.', fix: 'Snapshot current local + IndexedDB state prior to overwriting so failed/unwanted restores roll back atomically.' },
];

export const X11_PSYCH: PsychItem[] = [
  { t: 'Von Restorff isolation effect', c: 'Bias', d: 'Visual diagrams, bold sign flags & unique colour cues stand out cleanly inside monotonous black-and-white formula lists.' },
  { t: 'Zeigarnik next-step anchor', c: 'Effect', d: 'Writing down tomorrow’s exact starting exercise frees evening working memory from anxious exam loops.' },
];

export const X11_VIRTUES = [
  { t: 'Hilm (Composed Patience)', d: 'Staying calm and dignified during tough group feedback or exam stress without snapping hastily.' },
];

export const X11_VICES = [
  { t: 'Hearsay Amplification', d: 'Reposting alarming unverified notices before pausing 60 seconds to check official sources.' },
];

export const X11_LEGAL_MYTHS = [
  { myth: 'Formatting or deleting local browser data from one tab automatically wipes IndexedDB offline backups.', fact: 'IndexedDB stores binary blobs independently by origin unless explicitly cleared cleanly from site/app settings.' },
];

export const X11_ETHIC_SCENARIOS: { sit: string; opts: [string, string, string]; best: number; why: string }[] = [
  {
    sit: 'An urgent exam review app update overwrites half a friend’s notes because they skipped making a pre-update backup.',
    opts: ['Tell them never to update software again', 'Help verify encrypted backup export & show them pre-restore safety snapshots', 'Copy someone else’s folder without asking'],
    best: 1,
    why: 'Verified backups + pre-restore snapshots let students recover safely without losing study progress.',
  },
];

export const X11_UNIVERSITIES = [
  { name: 'QAU (Quaid-i-Azam University)', city: 'Islamabad', test: 'HSSC Merit / Departmental Test', fee: 'Very Low (public)', note: 'Leading federal public university strong in Physics, Computer Science, Mathematics & IR.' },
];

export const X11_AID_CHECKLIST = [
  'Check PEEF & Prime Minister / HEC laptop or merit scholarship portals directly from verified `.edu.pk` / `.gov.pk` links.',
];

export const X11_VERSES = [
  { ref: 'An-Nisa 4:58', ar: 'إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا', tr: 'Innallaha ya’murukum an tu’addul-amanati ila ahliha', en: 'Indeed, Allah commands you to render trusts faithfully back to their rightful owners, and when judging among people to judge with justice.' },
];

export const X11_HADITH = [
  { src: 'Bukhari 6464', en: 'The most beloved consistent deeds to Allah are those done steadily and faithfully, even if modest in size.' },
];

export const X11_DUAS = [
  { name: 'Steadfast Clarity', ar: 'رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا', tr: 'Rabbi zidni ilman warzuqni fahma', en: 'My Lord, increase me in knowledge and grant me clear sound understanding.' },
];

export const X11_HALAL_GUIDE: HalalItem[] = [
  { t: 'Transparent citation inside CS projects & essays', status: 'halal', note: 'Crediting textbook diagrams, classmates, and libraries keeps academic integrity pure and trusted.' },
];

export const X11_ISLAMIC_TOPICS = [
  { t: 'Amanah in Public Trusts & Leadership', points: ['Merit over favouritism when grading, voting, or nominating team leads.', 'Guarding institutional equipment as a shared trust for juniors.'] },
];

export const X11_WORLD_FLAGS: WorldFlagSpec[] = [
  { id: 'estonia-v6', country: 'Estonia', region: 'Europe / Baltic', capital: 'Tallinn', type: 'tri-h', colors: ['#0072CE', '#000000', '#FFFFFF'], symbolism: 'Baltic blue skies, dark native forests/soil heritage, and snowy winter resilience.' },
];

export const X11_WORLD_NATURE: WorldNatureEntry[] = [
  { id: 'nat-markhor-chitral-v6', name: 'Kashmir Markhor & Sulaiman Range', kind: 'animal', lat: 35.85, lon: 71.78, region: 'south-asia', biome: 'Steep Cliff Woodlands', regionsSummary: 'Chitral Gol National Park, Kohistan & Takatu hills', note: 'Pakistan’s national animal thrives on dizzying cliff ledges thanks to flexible split hooves.' },
];

export const X11_WORLD_PLACES: WorldPlace[] = [
  { id: 'lowari-tunnel-v6', name: 'Lowari Pass & Tunnel', kind: 'strait', region: 'south-asia', continent: 'Asia', lat: 35.34, lon: 71.78, tag: 'Dir ↔ Chitral Year-Round Link', summary: '8.5 km engineered road tunnel piercing the Hindu Kush between Upper Dir and Chitral.', examRelevance: 'Eliminates seasonal winter isolation of Chitral Valley.' },
];

export const X11_WRITING_TEMPLATES: WTemplate[] = [
  {
    id: 'principal-app-v6', name: 'Principal Lab / Library Upgrade Application', kind: 'Letter',
    purpose: 'Formal polite application from HSSC student representatives requesting lab/library resources.',
    steps: ['Address The Principal, Exam Hall/College X.Y.Z.', 'Write crisp Subject line naming Physics/CS lab or reference books needed.', 'List concrete academic benefit cleanly + end respectfully with X.Y.Z.'],
    phrases: ['Most respectfully, the HSSC-II ICS students request…', 'Adding modern reference copies will directly strengthen practical preparation…'],
    checklist: ['Formal salutation', 'Clear student benefit', 'Polite Exam Hall signature'], mistakes: ['Writing real college roll numbers in board exams'],
  },
];

export const X11_VOCAB = [
  { w: 'laconic', m: 'using very few words concisely and effectively', ex: 'FBISE short answers reward laconic accuracy without fluff.' },
  { w: 'pellucid', m: 'translucently clear and effortlessly lucid in style', ex: 'A pellucid derivation helps examiners award every step mark.' },
  { w: 'candour', m: 'openness, honesty, and sincerity in expression', ex: 'Accept constructive review feedback with candour and poise.' },
];

export const X11_URDU_DICT: UrduWord[] = [
  { u: 'حلم', r: 'hilm', e: 'forbearance / composed patience' },
  { u: 'ظرف', r: 'zarf', e: 'moral depth / grammatical noun of time & place' },
  { u: 'تمکین', r: 'tamkeen', e: 'dignified composure / poise' },
];
