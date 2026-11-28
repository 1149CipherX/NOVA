// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXPANSION WAVE 7 — Cross-Section Content Expansion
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

export const X12_SUBJECTS: Record<string, { mcqs: Mcq[]; shortQ: string[]; longQ: string[]; extraPoints?: Record<number, string[]> }> = {
  cs: {
    mcqs: [
      { q: 'Which SQL aggregate clause filters grouped summary rows AFTER GROUP BY evaluation?', o: ['WHERE', 'HAVING', 'DISTINCT', 'ORDER BY'], a: 1, why: 'WHERE filters individual rows beforehand, whereas HAVING evaluates conditions across grouped aggregates cleanly.' },
      { q: 'Which binary search precondition is strictly mandatory before bisecting a list?', o: ['Elements must be integers', 'List must be sorted', 'Length must be even', 'Keys must be negative'], a: 1, why: 'Binary search discards half the range cleanly only when elements follow a sorted monotonic order.' },
      { q: 'In OOP C++/Python design, bundling data fields and methods inside one class while restricting direct external mutation is called:', o: ['Encapsulation', 'Recursion', 'Normalization', 'De-duplication'], a: 0, why: 'Encapsulation wraps state and public methods inside a class boundary, shielding internal invariants safely.' },
    ],
    shortQ: [
      'Differentiate WHERE and HAVING clauses in SQL using one concise student-marks query.',
      'Why does Binary Search achieve O(log n) worst-case steps while Linear Search takes O(n)?',
    ],
    longQ: [
      'Trace Insertion Sort vs Binary Search step-by-step on a 6-element unsorted vs sorted array cleanly.',
    ],
  },
  physics: {
    mcqs: [
      { q: 'What SI quantity measures the ratio of electric charge stored per unit potential difference across capacitor plates (Q / V)?', o: ['Inductance (H)', 'Capacitance (F)', 'Resistivity (Ω·m)', 'Magnetic flux (Wb)'], a: 1, why: 'Capacitance C = Q / V is measured in Farads (Coulombs per Volt).' },
      { q: 'In Lenz’s law of electromagnetic induction, the polarity of an induced EMF always acts to:', o: ['Double magnetic flux immediately', 'Oppose the flux change causing it', 'Eliminate core resistance', 'Reverse gravity on electrons'], a: 1, why: 'Lenz’s law reflects conservation of energy: induced current opposes the change in magnetic flux.' },
      { q: 'Which photon energy equation connects Planck’s constant h with frequency f cleanly?', o: ['E = h / f', 'E = hf', 'E = mv²', 'E = IR'], a: 1, why: 'Max Planck quantised electromagnetic packet energy as E = hf = hc/λ.' },
    ],
    shortQ: [
      'State Lenz’s law and explain why it upholds conservation of energy during coil induction.',
      'Calculate the energy of a green photon (f = 5.5 × 10¹⁴ Hz) using E = hf neatly.',
    ],
    longQ: [
      'Derive the energy stored inside a charged parallel-plate capacitor E = ½CV² = ½Q²/C and define energy density.',
    ],
  },
  math: {
    mcqs: [
      { q: 'Evaluate the definite integral ∫₀^(π/2) cos(x) dx:', o: ['0', '1', '−1', 'π/2'], a: 1, why: 'Antiderivative sin(x) evaluated from 0 to π/2 gives sin(π/2) − sin(0) = 1 − 0 = 1.' },
      { q: 'For parabola y² = 4ax (a > 0), what are the exact coordinates of its focus?', o: ['(0, a)', '(a, 0)', '(−a, 0)', '(0, −a)'], a: 1, why: 'Standard rightward parabola y² = 4ax has vertex (0,0), axis y=0, and focus (a, 0).' },
      { q: 'What is the dot product of orthogonal non-zero vectors i − 2j + k and 3i + j − k?', o: ['0', '2', '4', '−2'], a: 0, why: '1(3) + (−2)(1) + 1(−1) = 3 − 2 − 1 = 0, confirming perpendicular vectors.' },
    ],
    shortQ: [
      'Find the focus, directrix, and latus rectum length of parabola y² = 12x.',
      'Differentiate y = x · e^(2x) cleanly with respect to x using the product rule.',
    ],
    longQ: [
      'Verify integration by parts cleanly on ∫ x ln(x) dx and state the LIATE priority heuristic.',
    ],
  },
  english: {
    mcqs: [
      { q: 'Identify the grammatical error avoided cleanly in: "Neither the teacher nor the students WERE late."', o: ['Run-on comma splice', 'Proximity subject–verb agreement', 'Dangling participle', 'Split infinitive'], a: 1, why: 'With neither…nor, the verb agrees cleanly with the closer subject ("students" → "were").' },
      { q: 'Which cohesive transitional phrase signals a deliberate contrast between two academic paragraphs?', o: ['Furthermore,', 'Nevertheless,', 'For instance,', 'Consequently,'], a: 1, why: 'Nevertheless introduces an explicit concession or contrast cleanly between paragraphs.' },
    ],
    shortQ: [
      'Write a crisp 100-word formal precis reducing a two-paragraph passage about solar irrigation cleanly.',
      'Correct the dangling modifier cleanly: "Walking toward the exam hall, the bell suddenly rang."',
    ],
    longQ: [
      'Draft an analytical essay outline on "Why Clean Water Security Shapes Public Health and Climate Resilience in Pakistan".',
    ],
  },
  pakstudies: {
    mcqs: [
      { q: 'Under which Indus Basin agreement (1960) were the three western rivers allocated predominantly to Pakistan?', o: ['Simla Accord', 'Indus Waters Treaty', 'Tashkent Declaration', 'Karachi Agreement'], a: 1, why: 'Signed on 19 September 1960, the Indus Waters Treaty allocated Indus, Jhelum, and Chenab primarily to Pakistan.' },
      { q: 'Which mountain pass links Quetta (Balochistan) cleanly with the Kachhi plain toward Sindh?', o: ['Bolan Pass', 'Babusar Pass', 'Shandur Pass', 'Khunjerab Pass'], a: 0, why: 'The historic Bolan Pass cuts through the Toba Kakar/Central Brahui range linking Quetta and Sibi.' },
    ],
    shortQ: [
      'Name the three eastern and three western rivers allocated under the 1960 Indus Waters Treaty.',
      'Explain two agricultural benefits of Mangla and Tarbela storage dams for Pakistan’s economy.',
    ],
    longQ: [
      'Analyse the strategic, water-security, and hydropower role of the Indus Waters Treaty (1960) and major canal link works.',
    ],
  },
  urdu: {
    mcqs: [
      { q: 'اردو قواعد میں وہ لفظ جو کسی اسمِ عام یا خاص کی جگہ بار بار تکرار سے بچنے کے لیے استعمال ہو، کیا کہلاتا ہے؟', o: ['اسمِ مبالغہ', 'ضمیر', 'صفتِ نسبتی', 'حرفِ عطف'], a: 1, why: 'اسم کی جگہ استعمال ہونے والے لفظ (جیسے وہ، تم، آپ، میں) کو اسمِ ضمیر کہتے ہیں۔' },
      { q: 'شاعری میں دو ایسے ہم وزن مصرعے جن میں ایک مکمل مضمون یا بات پوری ہو جائے، کیا کہلاتے ہیں؟', o: ['شعر / بیت', 'تلمیح', 'تشبیہ', 'مرثیہ'], a: 0, why: 'دو ہم وزن مصرعوں کی اکائی جو مکمل معنی ادا کرے شعر یا بیت کہلاتی ہے۔' },
    ],
    shortQ: [
      'تشبیہ اور استعارہ میں بنیادی فرق ایک ایک سادہ مثال سے بیان کریں۔',
      'سبق کا خلاصہ لکھتے وقت اختصار اور تسلسل برقرار رکھنے کے تین اصول تحریر کریں۔',
    ],
    longQ: [
      'مرزا غالب کے خطوط کی نمایاں ادبی خصوصیات (سادگی، ظرافت، مکالماتی انداز) پر جامع نوٹ تحریر کریں۔',
    ],
  },
  tarjuma: {
    mcqs: [
      { q: 'قرآن مجید کی سورۃ الحجرات میں کس سماجی برائی کو "اپنے مردہ بھائی کا گوشت کھانے" کے مترادف قرار دیا گیا ہے؟', o: ['غیبت', 'تکبر', 'اسراف', 'بخل'], a: 0, why: 'سورۃ الحجرات آیت 12 میں ایک دوسرے کی غیبت کرنے سے سختی کے ساتھ منع کر کے اسے ناپسندیدہ ترین عمل قرار دیا گیا ہے۔' },
      { q: 'قرآن پاک میں "تَبَيَّنُوا" (تحقیق کر لیا کرو) کا حکم خاص طور پر کس معاملے میں دیا گیا ہے؟', o: ['کسی غیر مصدقہ خبر پر فوراً یقین یا کارروائی کرنے سے پہلے', 'سفر کی تیاری کے وقت', 'تجارت میں وزن کرتے وقت', 'کھیتی باڑی میں آبپاشی کے وقت'], a: 0, why: 'سورۃ الحجرات آیت 6 حکم دیتی ہے کہ کوئی فاسق خبر لائے تو اچھی طرح تحقیق کر لو تاکہ نادانی میں کسی کو نقصان نہ پہنچے۔' },
    ],
    shortQ: [
      'سورۃ الحجرات کی روشنی میں غیبت، بدگمانی اور تمسخر سے بچنے کے تین معاشرتی فوائد بیان کریں۔',
      'خبر کی تصدیق (تثبّت / تبیّن) کے قرآنی اصول کی آج کے ڈیجیٹل دور میں اہمیت واضح کریں۔',
    ],
    longQ: [
      'سورۃ الحجرات کے بنیادی اخلاقی و معاشرتی ضابطوں (تحقیقِ خبر، صلح بین المسلمین، حرمتِ غیبت و تجسس) پر مفصل مضمون تحریر کریں۔',
    ],
  },
};

export const X12_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  cs: [{
    id: 'cs-where-having-v7', title: 'SQL WHERE vs HAVING Filter Clauses', kind: 'Short answer',
    question: 'Compare SQL WHERE and HAVING clauses cleanly with a student-marks example.',
    answer: [
      'WHERE runs BEFORE GROUP BY and filters individual table rows using raw column values (e.g., WHERE marks >= 40).',
      'HAVING runs AFTER GROUP BY and filters aggregated summary groups using functions like COUNT(), SUM(), or AVG().',
      'Example: SELECT dept, AVG(marks) FROM students WHERE year = 2 GROUP BY dept HAVING AVG(marks) > 75;',
    ],
    selfCheck: ['Identifies execution order (before vs after GROUP BY).', 'Shows valid SQL example combining both.'],
  }],
  physics: [{
    id: 'phy-lenz-energy-v7', title: 'Lenz’s Law & Conservation of Energy', kind: 'Short answer',
    question: 'Explain why Lenz’s law is a direct consequence of the law of conservation of energy.',
    answer: [
      'As a magnet’s north pole approaches a coil, induced current creates a north pole facing the magnet, opposing its motion.',
      'External mechanical work must be done against this magnetic repulsion to keep pushing the magnet inward.',
      'That mechanical work converts cleanly into electrical energy (I²Rt) inside the coil — ruling out perpetual free energy.',
    ],
    selfCheck: ['Explains opposing pole polarity clearly.', 'Links mechanical work pushed against force to electrical energy output.'],
  }],
  math: [{
    id: 'math-parabola-v7', title: 'Parabola y² = 12x Key Properties', kind: 'Worked solution',
    question: 'Find the focus, directrix, and latus rectum length of parabola y² = 12x.',
    answer: [
      'Compare y² = 12x with standard form y² = 4ax → 4a = 12 → a = 3.',
      'Vertex sits at (0, 0); focus sits on positive x-axis at (a, 0) = (3, 0).',
      'Directrix equation is x = −a, i.e. x = −3 (or x + 3 = 0).',
      'Length of latus rectum = 4a = 12 units.',
    ],
    selfCheck: ['Correctly solves a = 3.', 'Reports focus (3,0), directrix x = -3, latus rectum 12.'],
  }],
  english: [{
    id: 'eng-dangling-fix-v7', title: 'Fixing Dangling Participles in Essays', kind: 'Short answer',
    question: 'Explain and repair the dangling modifier: "Rushing through the corridor, the exam bell rang."',
    answer: [
      'Problem: The opening phrase "Rushing through the corridor" grammatically modifies "the exam bell", implying a bell ran down the hall.',
      'Fix A (Active human subject): "Rushing through the corridor, the students heard the exam bell ring."',
      'Fix B (Adverbial clause): "While the students were rushing through the corridor, the exam bell rang."',
    ],
    selfCheck: ['Explains mismatched implied subject.', 'Supplies grammatically sound revision.'],
  }],
  pakstudies: [{
    id: 'pak-iwt-1960-v7', title: 'Indus Waters Treaty (1960) River Allocation', kind: 'Short answer',
    question: 'Summarise the river allocation and engineering works of the 1960 Indus Waters Treaty.',
    answer: [
      'Eastern Rivers (Ravi, Beas, Sutlej) were allocated primarily to India for unrestricted use after a transition decade.',
      'Western Rivers (Indus, Jhelum, Chenab) were allocated primarily to Pakistan.',
      'To replenish southern canals cut off from eastern rivers, Pakistan constructed Tarbela Dam, Mangla Dam, barrages, and link canals (such as Rasul–Qadirabad–Balloki).',
    ],
    selfCheck: ['Lists all 6 rivers in accurate 3+3 split.', 'Mentions Mangla/Tarbela & link canals.'],
  }],
  urdu: [{
    id: 'urdu-tashbih-v7', title: 'تشبیہ اور استعارہ کا واضح فرق', kind: 'Short answer',
    question: 'اردو ادب میں تشبیہ اور استعارہ میں کیا فرق ہے؟ مثالوں سے وضاحت کریں۔',
    answer: [
      'تشبیہ میں ایک چیز کو کسی مشترک صفت کی بنا پر دوسری چیز جیسا کہا جاتا ہے اور حرفِ تشبیہ (جیسے، طرح، مانند) موجود ہوتا ہے — مثلاً: "بچہ چاند کی طرح خوبصورت ہے۔"',
      'استعارہ میں حرفِ تشبیہ ہٹا کر ایک شے کو بعینہٖ دوسری شے کہہ دیا جاتا ہے — مثلاً: "میرا چاند آ گیا۔"',
      'تشبیہ کے پانچ ارکان ہوتے ہیں (مشبہ، مشبہ بہ، حرفِ تشبیہ، وجہِ شبہ، غرضِ تشبیہ) جبکہ استعارہ میں صرف مستعار لہ، مستعار منہ اور وجہِ جامع ہوتے ہیں۔',
    ],
    selfCheck: ['حرفِ تشبیہ کی موجودگی اور عدم موجودگی واضح ہے', 'دونوں کی سادہ مثالیں شامل ہیں'],
  }],
  tarjuma: [{
    id: 'quran-tabayyun-v7', title: 'خبر کی تحقیق (تبیّن) کا قرآنی حکم', kind: 'Short answer',
    question: 'سورۃ الحجرات آیت 6 میں غیر مصدقہ خبر کے بارے میں مسلمانوں کو کیا لائحہ عمل دیا گیا ہے؟',
    answer: [
      'اللہ تعالیٰ ارشاد فرماتا ہے کہ اگر کوئی غیر ذمہ دار یا فاسق شخص تمھارے پاس کوئی خبر لے کر آئے تو فوراً رد عمل دینے سے پہلے اس کی خوب تحقیق کر لو۔',
      'حکمت یہ بیان کی گئی کہ کہیں نادانی میں کسی بے گناہ قوم یا فرد کو نقصان نہ پہنچا بیٹھو اور بعد میں پشیمان ہونا پڑے۔',
      'دورِ حاضر میں سوشل میڈیا افواہیں شیئر کرنے سے پہلے اصل ماخذ کی تصدیق اسی قرآنی اصول کی عملی تطبیق ہے۔',
    ],
    selfCheck: ['تحقیقِ خبر کی علت (نادانی میں نقصان سے بچاؤ) بیان ہے', 'عصری اطلاق واضح کیا گیا ہے'],
  }],
};

export const X12_GLOSSARY: Term[] = [
  { s: 'CS', t: 'HAVING Clause', d: 'SQL condition placed after GROUP BY to filter aggregated summary rows cleanly.' },
  { s: 'PHY', t: 'Lenz’s Law', d: 'Induced EMF always acts with polarity opposing the magnetic flux change that produced it.' },
  { s: 'MATH', t: 'Latus Rectum', d: 'Chord passing straight through a conic focus perpendicular to its principal symmetry axis.' },
  { s: 'ENG', t: 'Dangling Modifier', d: 'Introductory phrase whose intended actor is missing from the main clause subject slot.' },
  { s: 'PAK', t: 'Link Canal', d: 'Engineered channel transferring western Indus/Jhelum/Chenab water eastward under IWT 1960.' },
  { s: 'PHY', t: 'Capacitive Reactance', d: 'AC opposition X_C = 1 / (2πfC) offered by a capacitor; falls smoothly as frequency f rises.' },
  { s: 'CS', t: 'Idempotent Operation', d: 'Action yielding the exact same final state whether executed once or repeated safely.' },
];

export const X12_FORMULAS: Formula[] = [
  { s: 'Physics', t: 'Modern Physics', n: 'Photon Energy Quantisation', e: 'E = hf = hc / λ' },
  { s: 'Physics', t: 'Electrostatics', n: 'Capacitor Stored Energy', e: 'U = ½ C V² = ½ Q V' },
  { s: 'Physics', t: 'AC Circuits', n: 'Capacitive Reactance X_C', e: 'X_C = 1 / (2π f C)' },
  { s: 'Math', t: 'Conics', n: 'Parabola Latus Rectum (y²=4ax)', e: 'LR = 4a, Focus = (a, 0)' },
  { s: 'Math', t: 'Integration', n: 'Integration by Parts Rule', e: '∫ u dv = u v − ∫ v du' },
  { s: 'CS', t: 'Algorithms', n: 'Binary Search Max Comparisons', e: 'T(n) ≤ ⌊log₂ n⌋ + 1' },
];

export const X12_FORMULA_HOOKS: Record<string, string> = {
  'photon energy quantisation': 'Higher frequency f or shorter wavelength λ packs more punch cleanly into each photon packet: E = hf = hc/λ!',
  'capacitor stored energy': 'Because voltage builds linearly from 0 to V as charge piles up, average voltage is ½V — giving ½QV = ½CV²!',
  'integration by parts rule': 'Remember ULtra Violet minus ∫ Voodoo: u·v − ∫ v·du, picking u by LIATE (Log, Inverse, Algebraic, Trig, Exp)!',
};

export const X12_FORMULA_TECHNIQUES: FormulaTechnique[] = [
  {
    id: 'tech-liate-parts-v7', subject: 'Math', title: 'LIATE Priority Rule for Integration by Parts',
    pattern: 'Pick u in priority order: L (Log) → I (Inverse trig) → A (Algebraic xⁿ) → T (Trig) → E (Exponential)',
    howItWorks: 'Terms near the left (ln x, tan⁻¹ x) simplify cleanly when differentiated (du), while right-hand terms (sin x, eˣ) integrate cleanly forever (dv).',
    formulas: ['∫ u dv = u·v − ∫ v du', 'Example: ∫ x ln(x) dx → choose u = ln(x), dv = x dx'],
    watchOut: 'Never swap u = x and dv = ln(x) dx unnecessarily — ∫ ln(x) dx itself needs integration by parts!',
  },
  {
    id: 'tech-ac-reactance-v7', subject: 'Physics', title: 'Coil vs Capacitor Frequency Opposition',
    pattern: 'Inductor: X_L = 2πfL (grows with f) · Capacitor: X_C = 1/(2πfC) (shrinks with f)',
    howItWorks: 'Inductors hate rapid current changes so high f faces high X_L; capacitors recharge faster on rapid AC swings so high f breezes through low X_C.',
    formulas: ['X_L = ωL', 'X_C = 1 / (ωC)', 'Resonance f₀ = 1 / (2π √(LC))'],
    watchOut: 'At resonance both X_L and X_C are equal in magnitude (not zero!), cancelling phasor difference so Z = R.',
  },
];

export const X12_BOOKS: Book[] = [
  {
    id: 'book-grokking-algo-v7', title: 'Grokking Algorithms', author: 'Aditya Bhargava', year: 2016,
    cat: 'Computing & Tech', level: 'Easy',
    blurb: 'Visual illustrated handbook turning binary search, recursion, BFS/DFS, and dynamic programming intuitive.',
    summary: 'Algorithmic efficiency becomes crystal clear when sketched as arrays, call stacks, trees, and shortest-path weight tables.',
    ideas: ['O(log n) binary search crushes O(n) scans exponentially on large sorted tables.', 'Recursion pairs every call with an explicit base case so stack memory never overflows.'],
    takeaway: 'Draw small 5-node examples by hand before writing loops or recursive functions.', fit: 'Directly sharpens ICS Unit 2 Algorithms.',
  },
  {
    id: 'book-astrophysics-v7', title: 'Astrophysics for People in a Hurry', author: 'Neil deGrasse Tyson', year: 2017,
    cat: 'Science & Math', level: 'Easy',
    blurb: 'Compact tour of light spectra, gravity, exoplanets, and powers-of-ten cosmic energy scales.',
    summary: 'Physical constants and electromagnetic light carry the same universal laws across laboratories and distant stars.',
    ideas: ['Orders-of-magnitude scientific notation turns astronomical counts into clear patterns.', 'Universal laws unify small classroom labs with orbital & solar phenomena.'],
    takeaway: 'Use scientific notation (like ×10ⁿ) so huge cosmic or joule scales stay clean and comparable.', fit: 'Pairs naturally with Live Earth & Physics.',
  },
];

export const X12_CAREERS: Career[] = [
  {
    id: 'embedded-robotics-v7', title: 'Embedded Systems & Robotics Engineer', tags: ['build', 'hardware'],
    what: 'Design real-time microcontroller firmware, sensor fusion loops, motor PWM controllers, and autonomous drones.',
    skills: ['C / C++ memory discipline', 'I2C / SPI / UART bus protocols', 'Circuit & PWM troubleshooting'],
    path: ['ICS / FSc + BS Computer / Electrical Engineering', 'ESP32/STM32 sensor labs', 'Embedded Systems Lead'],
    prepNow: ['Practise bitwise logic gates, ADC counts, and Ohm/Kirchhoff numericals'], tests: ['ECAT', 'NUST NET', 'GIKI Test'],
  },
  {
    id: 'data-ml-pipeline-v7', title: 'Data & Machine Learning Engineer', tags: ['data', 'research'],
    what: 'Clean structured tables, build reproducible SQL warehouses, and deploy reliable statistical & ML inference models.',
    skills: ['SQL joins & window queries', 'Python vectorisation & testing', 'Linear algebra & probability'],
    path: ['ICS → BS Data Science / AI', 'Kaggle & open dataset reproducibility projects', 'ML Systems Engineer'],
    prepNow: ['Practise Python Lab exercises and SQL normalisation rules in NOVA'], tests: ['NET', 'FAST NU', 'COMSATS Test'],
  },
];

export const X12_EVENTS: Ev[] = [
  { y: 1928, when: '1928 CE', t: 'Alexander Fleming Discovers Penicillin Mould Inhibition', d: 'Noticed Penicillium notatum cleanly lysing surrounding Staphylococcus colonies, launching antibiotic medicine.', track: 'Science & Computing' },
  { y: 1966, when: '10 Jan 1966', t: 'Tashkent Declaration Signed Between Pakistan and India', d: 'Restored bilateral diplomatic communication and prisoner exchanges following the September 1965 conflict.', track: 'State & Constitution' },
  { y: 1990, when: '24 Apr 1990', t: 'Hubble Space Telescope Deployed Into Low Earth Orbit', d: 'Unfiltered space-based optical and ultraviolet observatory that measured cosmic expansion rate precision.', track: 'Science & Computing' },
  { y: 2019, when: '10 Apr 2019', t: 'Event Horizon Telescope Releases First M87* Black Hole Ring Image', d: 'Worldwide millimeter radio-interferometry virtual dish imaged the luminous photon ring of a supermassive black hole.', track: 'Science & Computing' },
];

export const X12_FACTS: Fact[] = [
  { id: 'xf12-1', topic: 'Space', text: 'Earth receives roughly 1.74 × 10¹⁷ watts (174 petawatts) of continuous solar power at the top of its atmosphere — orders of magnitude above all human grids combined.' },
  { id: 'xf12-2', topic: 'Nature', text: 'World oceans absorb over 90% of excess planetary heat trapped in Earth’s climate system, measured in tens of zettajoules (10²¹ J) per year.' },
  { id: 'xf12-3', topic: 'Computing', text: 'Lock-screen and headset hardware play/pause buttons use the OS MediaSession channel rather than firing loud popup alert banners.' },
  { id: 'xf12-4', topic: 'Math', text: 'Scientific notation compresses 25-digit cosmic or joule numbers (like 4.9 × 10²⁴) down to 7–9 clean characters without losing scale.' },
  { id: 'xf12-5', topic: 'History', text: 'Tarbela Dam on the Indus River in Haripur is one of the world’s largest earth-filled dams, feeding both irrigation canals and peaking hydropower.' },
  { id: 'xf12-6', topic: 'Computing', text: 'A single 4-byte 32-bit unsigned integer tops out around 4.29 billion (4.29 × 10⁹), whereas 64-bit IEEE floats smoothly span up to 10³⁰⁸.' },
];

export const X12_QUOTES: Quote[] = [
  { id: 'xq12-1', theme: 'Focus', text: 'Measure comprehension by what you can explain cleanly from blank paper without peeking.', by: 'Richard Feynman Method Note' },
  { id: 'xq12-2', theme: 'Effort', text: 'Protect your backups before a crash ever happens, and verify every restore before trusting it.', by: 'Reliability Engineering Principle' },
  { id: 'xq12-3', theme: 'Wisdom', text: 'Simplicity in interfaces is subtracting every distraction until only clarity and control remain.', by: 'Design Clarity Note' },
  { id: 'xq12-4', theme: 'Courage', text: 'Steady twenty-five minute focus blocks built over months calmly outscore frantic all-nighters.', by: 'Exam Readiness Principle' },
];

export const X12_RIDDLES: Riddle[] = [
  { id: 'r-x12-m1', kind: 'Math & Logic', q: 'Why do 10²¹ and 10¹⁵ stay easy to read as 1.00×10²¹ and 1.00Qa instead of 22 trailing digits?', a: 'Orders-of-magnitude scaling (powers of ten).', hint: 'Count the exponent rather than counting zeros across the screen.', why: 'Exponential notation turns multiplication into clean exponent addition.' },
  { id: 'r-x12-p1', kind: 'Math & Logic', q: 'A bar magnet drops inside a thick copper tube much slower than through plastic. Which law explains the silent brake?', a: 'Lenz’s Law (induced eddy currents oppose motion).', hint: 'No battery or friction touches the magnet!', why: 'Falling flux induces circular eddy currents in copper whose magnetic field pushes upward against gravity.' },
  { id: 'r-x12-w1', kind: 'Word', q: 'I have millions of joules per second arriving from 150 million km away, yet I fit inside seven characters with an exponent. What am I?', a: 'Sunlight flux written in scientific notation (e.g. 1.74×10¹⁷).', hint: 'Think Live Earth climate power!', why: 'Scientific notation displays huge planetary energy flows cleanly without wrapping off mobile cards.' },
];

export const X12_GK_ITEMS: GkEntry[] = [
  { id: 'gk12-1', cat: 'Science & Space', q: 'Solar Constant (~1,361 W/m²)', a: 'Average solar irradiance measured perpendicular to sunlight just above Earth’s atmosphere (~1.74×10¹⁷ W intercepted globally).', examTip: 'Useful sanity check for climate energy balance questions.', tags: ['solar', 'climate', 'watt'] },
  { id: 'gk12-2', cat: 'Pakistan GK', q: 'Mangla vs Tarbela vs Warsak Dams', a: 'Tarbela sits on the Indus (KP), Mangla sits on the Jhelum (AJK), and Warsak sits on the Kabul River near Peshawar.', examTip: 'Classic pair-matching question in Pakistan Studies MCQs.', tags: ['indus', 'jhelum', 'kabul'] },
];

export const X12_GK_CAPITALS: GkCapital[] = [
  { country: 'Costa Rica', capital: 'San José', currency: 'Costa Rican Colón (CRC)', region: 'Americas' },
  { country: 'Armenia', capital: 'Yerevan', currency: 'Armenian Dram (AMD)', region: 'Asia' },
  { country: 'Senegal', capital: 'Dakar', currency: 'West African CFA franc (XOF)', region: 'Africa' },
];

export const X12_GK_MCQS: GkMcq[] = [
  { cat: 'Pakistan GK', q: 'On which river is Pakistan’s Mangla Dam constructed?', o: ['Indus River', 'Jhelum River', 'Chenab River', 'Sutlej River'], a: 1, why: 'Mangla Dam spans the Jhelum River in Mirpur district (AJK), completed under IWT 1960.' },
  { cat: 'Science & Space', q: 'What approximate share of excess global planetary heating has been absorbed by the oceans?', o: ['Around 10%', 'Around 30%', 'Over 90%', 'Zero percent'], a: 2, why: 'High specific heat capacity (~4,184 J/kg·K) makes oceans Earth’s primary thermal buffer, storing over 90% of excess heat.' },
];

export const X12_CYBER: { t: string; c: string; d: string; fix: string }[] = [
  { t: 'Content Security Policy (CSP) Inline Script Guard', c: 'WebSec', d: 'Uncleaned user strings rendered with raw DOM HTML sinks can execute injected scripts inside a WebView.', fix: 'Keep React auto-escaping intact, enforce strict CSP script-src rules, and never pass untrusted input into innerHTML.' },
  { t: 'Media Session vs Noisy Popup Permissions', c: 'Privacy', d: 'Requesting OS Notification popup permissions just to mirror song metadata irritates users with redundant toast banners.', fix: 'Use Web MediaSession metadata + OS hardware shade callbacks directly without spawning popup Notification banners.' },
];

export const X12_PSYCH: PsychItem[] = [
  { t: 'Chunking Scale-Magnitudes', c: 'Memory', d: 'Human working memory holds ~4 chunks easily; grouping 24 zeros into "4.9×10²⁴" preserves comprehension instantly.' },
  { t: 'Notification Fatigue Habituation', c: 'Attention', d: 'Repeated transient banners ("Playing", "Paused") pull executive focus away from deep study even when silent.' },
];

export const X12_VIRTUES = [
  { t: 'Tathabbut (Fact-Checking Patience)', d: 'Verifying sources calmly before reacting to alarming messages or forwarding rumours.' },
];

export const X12_VICES = [
  { t: 'Alert Clutter Neglect', d: 'Flooding a quiet study session with unnecessary pings, popups, and context switches.' },
];

export const X12_LEGAL_MYTHS = [
  { myth: 'Forwarding an unverified rumor with "forwarded as received" clears moral and cyber accountability.', fact: 'Under Pakistan’s PECA frameworks and ethical norms, spreading false defamatory content still carries legal risk.' },
];

export const X12_ETHIC_SCENARIOS: { sit: string; opts: [string, string, string]; best: number; why: string }[] = [
  {
    sit: 'A dramatic screenshot about exam cancellation circulates right before finals without any official FBISE date or notification number.',
    opts: ['Share it loudly to every classmate immediately', 'Wait calmly and check official FBISE portal notice numbers before acting', 'Ignore your study schedule for the rest of the night'],
    best: 1,
    why: 'Verifying primary board announcements prevents panic and reflects Quranic & civic truthfulness.',
  },
];

export const X12_UNIVERSITIES = [
  { name: 'IST (Institute of Space Technology)', city: 'Islamabad', test: 'HSSC Merit / SAT / HAT-UG', fee: 'Moderate (public / fellowships)', note: 'Specialised federal aerospace, avionics, remote sensing, materials & space engineering university.' },
];

export const X12_AID_CHECKLIST = [
  'Track official university fee-waiver & merit-cum-need forms (Honhaar / PEEF / HEC Need-Based) alongside HSSC Result card timelines.',
];

export const X12_VERSES = [
  { ref: 'Al-Mu’minun 23:8', ar: 'وَالَّذِينَ هُمْ لِأَمَانَاتِهِمْ وَعَهْدِهِمْ رَاعُونَ', tr: 'Walladhina hum li-amanatihim wa ahdihim ra’un', en: 'And those who are faithfully attentive to their trusts and their covenants.' },
];

export const X12_HADITH = [
  { src: 'Tirmidhi 2646', en: 'Whoever follows a path seeking beneficial knowledge, Allah makes easy for them a path to Paradise.' },
];

export const X12_DUAS = [
  { name: 'Beneficial Learning & Wisdom', ar: 'اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي وَعَلِّمْنِي مَا يَنْفَعُنِي', tr: 'Allahumma-nfa’ni bima allamtani wa allimni ma yanfa’uni', en: 'O Allah, benefit me with what You have taught me and teach me knowledge that truly benefits me.' },
];

export const X12_HALAL_GUIDE: HalalItem[] = [
  { t: 'Verifying primary evidence before sharing news', status: 'halal', note: 'Checking official announcements protects communities from panic, slander, and confusion.' },
];

export const X12_ISLAMIC_TOPICS = [
  { t: 'Adab of Digital Verification (Tabayyun)', points: ['Pause before forwarding sensational claims without trusted citation.', 'Protect dignity by refusing backbiting (ghibah) and mockery online.'] },
];

export const X12_WORLD_FLAGS: WorldFlagSpec[] = [
  { id: 'iceland-v7', country: 'Iceland', region: 'Europe / North Atlantic', capital: 'Reykjavik', type: 'nordic', colors: ['#02529C', '#FFFFFF', '#DC1E35'], symbolism: 'Atlantic cobalt sky, glacial mountain snow, and volcanic magma cross represent island geography.' },
];

export const X12_WORLD_NATURE: WorldNatureEntry[] = [
  { id: 'nat-astola-v7', name: 'Astola Green Sea Turtles', kind: 'animal', lat: 25.12, lon: 63.85, region: 'south-asia', biome: 'Arabian Sea Marine Protected Area', regionsSummary: 'Offshore Pasni coast, Balochistan, Pakistan', note: 'Pakistan’s first Marine Protected Area harbouring nesting endangered green sea turtles and coral reefs.' },
];

export const X12_WORLD_PLACES: WorldPlace[] = [
  { id: 'tarbela-indus-v7', name: 'Tarbela Dam & Indus Gorge', kind: 'landmark', region: 'south-asia', continent: 'Asia', lat: 34.09, lon: 72.70, tag: 'Major Indus Basin Reservoir', summary: 'Monumental earth-filled reservoir harnessing the upper Indus River for irrigation and clean peaking hydroelectricity.', examRelevance: 'Cornerstone engineering project of Pakistan’s Indus Basin Settlement Plan.' },
];

export const X12_WRITING_TEMPLATES: WTemplate[] = [
  {
    id: 'precis-summary-v7', name: 'HSSC Analytical Precis & Title Template', kind: 'Report',
    purpose: 'Condense a prose passage faithfully to one-third length in your own neutral words.',
    steps: ['Read twice, underline core thesis + 3 supporting points, strike examples/adjectives.', 'Draft strictly in third person past/present tense (~1/3 word count) without personal opinions.', 'Write a crisp 3–5 word Title encapsulating the central idea at the top.'],
    phrases: ['The passage highlights how…', 'Ultimately, sustainable progress relies upon…'],
    checklist: ['Includes short accurate title', 'Approximately one-third of original length', 'No direct copied full sentences or outside opinions'], mistakes: ['Adding personal moral comments not stated by the original author'],
  },
];

export const X12_VOCAB = [
  { w: 'equanimity', m: 'mental calmness and evenness of temper under stress', ex: 'Maintain equanimity when opening an unfamiliar HSSC numerical.' },
  { w: 'fastidious', m: 'very attentive to accuracy and fine detail', ex: 'A fastidious unit check catches millimetre vs metre traps immediately.' },
  { w: 'perspicacious', m: 'having sharp mental discernment and quick understanding', ex: 'A perspicacious trace catches off-by-one loop boundaries right away.' },
];

export const X12_URDU_DICT: UrduWord[] = [
  { u: 'تبیّن', r: 'tabayyun', e: 'careful verification / checking truth thoroughly' },
  { u: 'اختصار', r: 'ikhtisar', e: 'conciseness / precis brevity' },
  { u: 'تطبیق', r: 'tatbeeq', e: 'practical alignment / harmonious application' },
];
