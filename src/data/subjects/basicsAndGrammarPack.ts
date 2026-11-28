// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · 7-SUBJECT FOUNDATION BASICS & LANGUAGE GRAMMAR PACK
// Foundational study guides, grammar rules (English, Urdu, Quranic Arabic),
// and balanced MCQ / short / long practice items merged into SUBJECTS.
// ═════════════════════════════════════════════════════════════════════════════
import type { Mcq } from './study';

export interface BasicsPillar {
  heading: string;
  rule: string;
  example: string;
}

export interface SubjectBasicsGuide {
  title: string;
  badge: string;
  overview: string;
  pillars: BasicsPillar[];
  checklist: string[];
}

export interface LanguageGrammarCard {
  topic: string;
  rule: string;
  example: string;
  tip: string;
}

export interface LanguageGrammarPack {
  subjectId: 'english' | 'urdu' | 'tarjuma';
  title: string;
  subtitle: string;
  direction: 'ltr' | 'rtl';
  cards: LanguageGrammarCard[];
}

interface PackBankEntry {
  mcqs: Mcq[];
  shortQ: string[];
  longQ: string[];
  extraPoints?: Record<number, string[]>;
}

const m = (q: string, o: [string, string, string, string], a: number, why: string): Mcq => ({ q, o, a, why });

// ── 1. Foundation Basics Guides for ALL 7 HSSC-II ICS Subjects ──────────────
export const SUBJECT_BASICS_GUIDE: Record<string, SubjectBasicsGuide> = {
  cs: {
    title: 'CS Foundation Basics',
    badge: 'Core Computing',
    overview: 'Master number bases, computational thinking, Boolean logic, C++/Python control flow, and relational keys before tackling full past papers.',
    pillars: [
      {
        heading: 'Binary, Hexadecimal & Data Size',
        rule: '8 bits = 1 byte (0–255 unsigned). Convert binary to hex by grouping every 4 bits from the right; convert decimals by repeated division by 2 or 16.',
        example: 'Decimal 26 = 11010₂ = 1A₁₆ · MSB=1 in signed two’s complement marks a negative number.',
      },
      {
        heading: 'Algorithm & Flowchart Discipline',
        rule: 'Every algorithm is finite, ordered, and unambiguous: Input → Process → Output (IPO). Use rectangles for process, diamonds for decisions, and parallelograms for I/O.',
        example: 'Linear search checks sequentially (O(n)); Binary search halves a sorted array each step (O(log n)).',
      },
      {
        heading: 'Variables, Loops & Functions',
        rule: 'For-loops suit known iteration counts; while/do-while suit condition-controlled repetition. Functions isolate reusable logic via parameters and return values.',
        example: 'Trace tables track each variable row by row during a dry run to catch off-by-one bugs early.',
      },
      {
        heading: 'Boolean Algebra & Logic Gates',
        rule: 'AND outputs 1 only if all inputs are 1; OR outputs 1 if any input is 1; XOR outputs 1 when inputs differ; NAND and NOR are universal gates.',
        example: 'De Morgan: ¬(A · B) = ¬A + ¬B and ¬(A + B) = ¬A · ¬B.',
      },
      {
        heading: 'Relational Databases & 1NF–3NF',
        rule: 'A Primary Key uniquely identifies each record; a Foreign Key enforces referential integrity across tables. Normalisation removes repeating groups (1NF), partial dependencies (2NF), and transitive dependencies (3NF).',
        example: 'SELECT name, marks FROM Students WHERE marks >= 80 ORDER BY marks DESC;',
      },
    ],
    checklist: [
      'Convert between binary, decimal, and hexadecimal accurately without a calculator.',
      'Explain encapsulation, inheritance, and polymorphism with a 5-line class example.',
      'Spot 1NF, 2NF, and 3NF violations in a sample table and split it cleanly.',
    ],
  },
  physics: {
    title: 'Physics Foundation Basics',
    badge: 'Units, Vectors & Laws',
    overview: 'Lock in SI dimensions, vector sign conventions, circuit laws, wave relations, and photon energy before solving long numericals.',
    pillars: [
      {
        heading: 'SI Base Quantities & Dimensions',
        rule: '7 base units (m, kg, s, A, K, mol, cd) build every derived unit. Check equation validity by matching left- and right-hand dimensions.',
        example: '1 J = 1 N·m = 1 kg·m²·s⁻² | 1 W = 1 J·s⁻¹ | 1 V = 1 J·C⁻¹.',
      },
      {
        heading: 'Scalars, Vectors & Sign Convention',
        rule: 'Scalars have magnitude only (mass, speed, energy, potential); vectors have magnitude and direction (velocity, force, field strength E, momentum). Fix a positive axis first.',
        example: 'Resolve vector F at angle θ: Fx = F cosθ, Fy = F sinθ; |F| = √(Fx² + Fy²).',
      },
      {
        heading: 'Conservation Pillars',
        rule: 'Total linear momentum is conserved if net external force is zero; total energy is conserved across transfers; charge and mass-number/nucleon-number are conserved in nuclear reactions.',
        example: 'First Law of Thermodynamics: ΔU = Q − W (heat added raises internal energy or does external work).',
      },
      {
        heading: 'DC Circuits & Electromagnetism',
        rule: 'Series resistors share the same current (Rtotal = R₁ + R₂); parallel branches share the same voltage. Kirchhoff’s Current Law conserves charge; Voltage Law conserves energy.',
        example: 'Ideal transformer: Vs/Vp = Ns/Np = Ip/Is; alternating current RMS = V₀/√2.',
      },
      {
        heading: 'Waves, Quantum & Nuclear Core',
        rule: 'All waves obey v = fλ. Light carries discrete photon energy E = hf = hc/λ, and radioactive activity drops by half every half-life T½.',
        example: 'Photoelectric threshold: photon energy hf must exceed work function φ to eject electrons.',
      },
    ],
    checklist: [
      'Convert km/h to m/s (÷ 3.6), cm² to m² (× 10⁻⁴), and eV to Joules (× 1.6×10⁻¹⁹).',
      'Always write Given → Formula → Substitution with SI units → Final Answer + Unit.',
      'Verify whether a quantity is vector or scalar before adding algebraically.',
    ],
  },
  math: {
    title: 'Mathematics Foundation Basics',
    badge: 'Algebra, Calc & Geometry',
    overview: 'Secure domain restrictions, exact trig values, derivative/integral templates, and coordinate formulas so multi-step HSSC-II proofs stay error-free.',
    pillars: [
      {
        heading: 'Functions, Domain & Algebraic Laws',
        rule: 'Never divide by zero or take real even roots of negative numbers; log arguments must stay strictly positive (> 0).',
        example: 'For f(x) = √(x − 2)/(x − 5), domain requires x ≥ 2 and x ≠ 5.',
      },
      {
        heading: 'Exact Trig Values & Identities',
        rule: 'Know 0°, 30°, 45°, 60°, 90° ratios cold plus the three Pythagorean identities: sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ, 1 + cot²θ = cosec²θ.',
        example: 'sin(π/6) = 1/2, cos(π/3) = 1/2, tan(π/4) = 1; principal range of sin⁻¹x is [−π/2, π/2].',
      },
      {
        heading: 'Differentiation Toolkit',
        rule: 'Derivative measures instantaneous slope dy/dx. Combine Power, Product, Quotient, and Chain rules systematically; stationary points satisfy f′(x) = 0.',
        example: 'd/dx (xⁿ) = nxⁿ⁻¹, d/dx (eᵃˣ) = aeᵃˣ, d/dx (ln x) = 1/x, d/dx (sin ax) = a cos ax.',
      },
      {
        heading: 'Integration & Constant +C',
        rule: 'Integration reverses differentiation. Indefinite integrals always require + C; definite integrals evaluate F(b) − F(a) cleanly.',
        example: '∫ xⁿ dx = xⁿ⁺¹/(n+1) + C (n ≠ −1); ∫ 1/x dx = ln|x| + C; ∫ f′(x)/f(x) dx = ln|f(x)| + C.',
      },
      {
        heading: 'Coordinate Geometry, Vectors & Conics',
        rule: 'Parallel lines share slope m₁ = m₂; perpendicular lines satisfy m₁·m₂ = −1. Conic eccentricity e distinguishes circle (0), ellipse (<1), parabola (=1), and hyperbola (>1).',
        example: 'Dot product u·v = |u||v|cosθ = 0 when nonzero vectors are perpendicular.',
      },
    ],
    checklist: [
      'Check radians vs degrees whenever differentiating or integrating trig functions.',
      'Write + C on every indefinite integral and show limits at every step of definite integrals.',
      'Verify candidate roots back into original logarithmic or radical equations.',
    ],
  },
  english: {
    title: 'English Foundation Basics & Grammar Core',
    badge: 'Syntax, Tenses & Rhetoric',
    overview: 'Build rock-solid accuracy in parts of speech, sentence boundaries, tense sequence, active/passive, indirect narration, and board composition.',
    pillars: [
      {
        heading: '8 Parts of Speech & Clause Anatomy',
        rule: 'Every complete sentence needs a subject and a finite verb (independent clause). Phrases lack a subject–finite-verb pair; dependent clauses begin with subordinators like because, although, or which.',
        example: 'Comma splice fix: Replace “He studied hard, he passed” with “He studied hard; therefore, he passed.”',
      },
      {
        heading: 'Subject–Verb Agreement & Modifiers',
        rule: 'Match the verb to the head noun—ignore prepositional phrases after of/with. Each, every, either, neither, and everyone take singular verbs; misplaced or dangling modifiers must stand next to the noun they describe.',
        example: '“The collection of past papers is ready.” | “Walking into the hall, I saw the clock” (not “the clock ticked”).',
      },
      {
        heading: '12 Tenses & Conditional Patterns',
        rule: 'Zero conditional expresses facts (present + present); First expresses real future (present + will); Second expresses unlikely present (past + would); Third expresses imagined past (had + V3 → would have + V3).',
        example: 'Present Perfect Continuous pairs since (point: since 2024) or for (duration: for three hours).',
      },
      {
        heading: 'Voice & Narration Transformations',
        rule: 'Passive always uses [appropriate be] + past participle (V3). Direct → Indirect speech shifts tense backward in past reporting, except universal truths; indirect questions take statement order without do/did.',
        example: '“Where did you go?” → She asked where I had gone.',
      },
      {
        heading: 'Précis, Comprehension & Formal Writing',
        rule: 'A précis compresses the passage to roughly one-third length in third person and past tense without copying whole sentences or adding personal opinions.',
        example: 'Paragraph formula: Topic Sentence → Evidence / Textual Reason → Concluding Link.',
      },
    ],
    checklist: [
      'Check subject–verb agreement across every sentence before finishing an essay or letter.',
      'Keep paired correlatives exact: No sooner…than, Hardly/Scarcely…when, Neither…nor.',
      'Use parallel verb or noun forms in every list and comparison.',
    ],
  },
  urdu: {
    title: 'اردو قواعد اور تحریری اساسیات',
    badge: 'صرف و نحو · علمِ بیان · املا',
    overview: 'مضبوط اردو پرچے کے لیے کلمہ و مہمل، اسم و فعل کی اقسام، مرکبات، رموزِ اوقاف، تذکیر و تانیث اور شعری اصطلاحات کی بنیادی مشق کریں۔',
    pillars: [
      {
        heading: 'کلمہ، مہمل اور بنیادی اقسام',
        rule: 'بامعنی لفظ “کلمہ” اور بے معنی لفظ “مہمل” کہلاتا ہے (مثلاً روٹی ووٹی میں ووٹی مہمل ہے)۔ کلمہ کی تین بنیادی اقسام ہیں: اسم (نام)، فعل (کام/زمانہ)، اور حرف (ربط دینے والا لفظ)۔',
        example: 'پانی وانی ← پانی (کلمہ)، وانی (مہمل) | کتاب (اسم)، لکھا (فعل)، پر/کو (حرف)۔',
      },
      {
        heading: 'اسمِ نکرہ کی اہم اقسام اور ضمائر',
        rule: 'اسمِ مصغر چھوٹائی ظاہر کرتا ہے (باغیچہ، کتابچہ)، اسمِ مکبر بڑائی (شاہسوار، باتنگڑ)، اسمِ آلہ اوزار/ہتھیار (قلم، چاقو)، اسمِ ظرف جگہ یا وقت (مسجد، صبح)، اور اسمِ ضمیر اسم کی جگہ آتا ہے (وہ، تم، جو)۔',
        example: 'ضمیرِ موصولہ: جو، جس نے، جنہوں نے | ضمیرِ استفہامیہ: کون، کیا، کس نے۔',
      },
      {
        heading: 'فعلِ لازم، متعدی، معروف اور مجہول',
        rule: 'فعلِ لازم صرف فاعل پر پورا ہو جاتا ہے (بچہ سویا)، جبکہ فعلِ متعدی مفعول چاہتا ہے (سارہ نے کتاب پڑھی)۔ معروف میں فاعل معلوم ہوتا ہے اور مجہول میں فاعل نامعلوم ہوتا ہے (خط لکھا گیا)۔',
        example: 'امر (حکم: پڑھو!) بمقابلہ نہی (ممانعت: شور نہ مچاؤ!)۔',
      },
      {
        heading: 'مرکباتِ ناقص اور رموزِ اوقاف',
        rule: 'مرکبِ توصیفی صفت اور موصوف پر مشتمل ہوتا ہے (نیک لڑکا)، مرکبِ اضافی تعلق کو ظاہر کرتا ہے (علم کا نور / نورِ علم)، اور مرکبِ عطفی دو الفاظ کو “و” یا “اور” سے ملاتا ہے (شام و سحر)۔',
        example: 'ختمہ (۔) جملے کے آخر میں، سکتہ (،) مختصر ٹھہراؤ کے لیے، اور واوین (“ ”) کسی کا قول نقل کرنے کے لیے آتا ہے۔',
      },
      {
        heading: 'علمِ بیان، غزل اور اصلاحِ جملات',
        rule: 'تشبیہ میں حرفِ تشبیہ (جیسا، مثل) موجود ہوتا ہے، استعارہ میں کسی چیز کو بعینہ وہی شے قرار دے دیا جاتا ہے، کنایہ میں پوشیدہ مفہوم لیا جاتا ہے، اور تلمیح کسی تاریخی/مذہبی واقعے کی طرف اشارہ کرتی ہے۔',
        example: 'غزل کا پہلا ہم قافیہ شعر “مطلع” اور تخلص والا آخری شعر “مقطع” کہلاتا ہے؛ ردیف قافیے کے بعد جوں کا توں آتی ہے۔',
      },
    ],
    checklist: [
      'مذکر و مؤنث (دہی، خبر، قلم، سانس، اخبار) کو درست صیغوں میں استعمال کریں۔',
      '“میں نے جانا ہے” کے بجائے معیاری اردو محاورہ “مجھے جانا ہے” تحریر کریں۔',
      'تشریح سے پہلے مصنف/شاعر کا نام، سبق کا حوالہ اور مختصر سیاق لازمی لکھیں۔',
    ],
  },
  tarjuma: {
    title: 'ترجمۃ القرآن کی بنیادی عربی قواعد',
    badge: 'عربی صرف و نحو · ترجمہ',
    overview: 'قرآنی آیات کا درست لفظی و بامحاورہ ترجمہ سمجھنے کے لیے عربی اسم، فعل، حرف، ضمائر، حروفِ جر اور جملہ اسمیہ/فعلیہ کی پہچان ضروری ہے۔',
    pillars: [
      {
        heading: 'عربی کلمہ: اسم، فعل اور حرف',
        rule: 'قرآنی الفاظ تین زمروں میں تقسیم ہوتے ہیں: اسم (ذات/صفت کا نام جس پر “الـ” یا تنوین آ سکے)، فعل (کسی زمانے میں کام)، اور حرف (وہ لفظ جو اسم یا فعل کے ساتھ مل کر معنی دے)۔',
        example: 'اَلْكِتَابُ (اسم)، خَلَقَ (فعل)، فِی / عَلٰی (حرف)۔',
      },
      {
        heading: 'معرفہ، نکرہ اور جنس و عدد',
        rule: 'شروع میں “الـ” عموماً اسم کو معرفہ (خاص) بناتا ہے اور آخر میں دو زبر/زیر/پیش (تنوین) عموماً نکرہ (عام) کی علامت ہے۔ اسم کے آخر میں “ۃ” (گول ت) عموماً مؤنث کی علامت ہوتی ہے؛ عربی میں دو کے لیے “تثنیہ” (انِ / یْنِ) آتا ہے۔',
        example: 'مُسْلِمٌ (ایک مسلمان - واحد)، مُسْلِمَانِ (دو مسلمان - تثنیہ)، مُسْلِمُونَ (سب مسلمان - جمع)۔',
      },
      {
        heading: 'ضمائرِ متصلہ اور منفصلہ',
        rule: 'منفصل ضمائر الگ لکھی جاتی ہیں (ھُوَ وہ، اَنْتَ تو، نَحْنُ ہم) جبکہ متصل ضمائر اسم، فعل یا حرف کے آخر میں جڑ کر ملکیت یا مفعول کا معنی دیتی ہیں (ـہُ اس کا، ـکَ تیرا، ـنَا ہمارا)۔',
        example: 'رَبُّکَ (تیرا رب)، رَبُّنَا (ہمارا رب)، عَنْہُمْ (ان سے)۔',
      },
      {
        heading: 'حروفِ جر اور مرکبِ اضافی',
        rule: 'حروفِ جر (بِ ساتھ، لِ کے لیے، فِی میں، عَلٰی پر، مِنْ سے، اِلٰی طرف، عَنْ سے/بارے میں) اپنے بعد والے اسم کو کسرہ (زیر) دیتے ہیں۔ مرکبِ اضافی میں پہلا اسم مضاف اور دوسرا مضاف الیہ (مجرور) ہوتا ہے۔',
        example: 'بِسْمِ اللہِ (اللہ کے نام سے)، یَوْمُ الدِّینِ (بدلے کا دن)۔',
      },
      {
        heading: 'فعلِ ماضی، مضارع، امر و نہی اور وقف',
        rule: 'فعلِ ماضی گزرا ہوا زمانہ بتاتا ہے (كَتَبَ اس نے لکھا)؛ فعلِ مضارع حال یا مستقبل بتاتا ہے اور عموماً ا، ت، ی، ن سے شروع ہوتا ہے (يَعْلَمُونَ وہ جانتے ہیں)؛ امر حکم (اِقْرَأْ پڑھ!) اور نہی ممانعت (لَا تَحْزَنْ غم نہ کر!) ہے۔',
        example: 'تلاوت میں “م” وقفِ لازم ہے اور “لا” پر سانس نہیں توڑنا چاہیے تاکہ مفہوم نہ بگڑے۔',
      },
    ],
    checklist: [
      'متصل ضمائر (ـہُ، ـہُمْ، ـکَ، ـکُمْ، ـنَا) کو پہچان کر لفظی معنی الگ الگ نکالیں۔',
      'ہر سورت کا مکی/مدنی ہونا، رکوعات/آیات اور بنیادی اخلاقی پیغام یاد رکھیں۔',
      'آیت کے پہلے اور آخری الفاظ کو سیاق و سباق سے ملا کر رواں اردو ترجمہ لکھیں۔',
    ],
  },
  pakstudies: {
    title: 'Pakistan Studies Foundation Basics',
    badge: 'Timeline, Map & Constitution',
    overview: 'Anchor dates from 1857 to 1973, geography of mountains/rivers/passes, constitutional articles, and foreign-policy bodies cleanly.',
    pillars: [
      {
        heading: 'Ideology & Chronological Anchor Dates',
        rule: 'Group history into phases: Reform (Aligarh, 1906 Muslim League), Constitutional Demands (1929 Fourteen Points, 1930 Allahabad, 1940 Lahore Resolution), and Independence & Early Statehood (14 Aug 1947, 1949 Objectives Resolution).',
        example: 'Always link a date to its cause, main leader/body, and constitutional impact.',
      },
      {
        heading: 'Physical Map, Rivers & Mountain Passes',
        rule: 'Learn north-to-south mountain systems (Karakoram/K2, Himalayas, Hindu Kush), passes (Khunjerab, Khyber, Bolan, Lowari), and the Indus system (Indus, Jhelum, Chenab, Ravi, Sutlej).',
        example: 'Indus Waters Treaty (1960): western rivers (Indus, Jhelum, Chenab) allocated to Pakistan.',
      },
      {
        heading: 'Irrigation, Agriculture & Minerals',
        rule: 'Connect canal/dam infrastructure (Tarbela on Indus, Mangla on Jhelum, Balochistan Karez) with challenges like waterlogging and salinity, plus Sui gas, Khewra salt, and Thar coal.',
        example: 'Tube-wells, canal lining, and drainage reduce waterlogging and surface salinity.',
      },
      {
        heading: '1973 Constitution & Citizen Rights',
        rule: 'The 1973 Constitution establishes a federal parliamentary republic with bicameral Parliament (National Assembly + Senate), an independent judiciary, and enforceable Fundamental Rights.',
        example: 'Article 2 makes Islam the State religion; Article 25-A guarantees free compulsory education (ages 5–16).',
      },
      {
        heading: 'Foreign Policy & International Bodies',
        rule: 'Pakistan’s foreign policy pursues sovereignty, peaceful coexistence, Kashmir self-determination, trade connectivity, and multilateral cooperation via UN, OIC, SAARC, ECO, and SCO.',
        example: 'Pakistan joined the United Nations on 30 September 1947 and is a founding OIC member.',
      },
    ],
    checklist: [
      'Memorise exact years and key provisions of 1940, 1949, 1956, 1962, and 1973 documents.',
      'Pair every natural resource or hazard question with one geographic example and one solution.',
      'Distinguish clearly between Fundamental Rights (Chapter 10) and Civic Duties.',
    ],
  },
};

// ── 2. Language Subject Grammar Banks (displayed in Language Grammar panels) ─
export const LANGUAGE_GRAMMAR_PACKS: Record<'english' | 'urdu' | 'tarjuma', LanguageGrammarPack> = {
  english: {
    subjectId: 'english',
    title: 'English Grammar & Syntax Lab',
    subtitle: 'High-yield HSSC-II clauses, verbals, conditionals, concord & narration rules.',
    direction: 'ltr',
    cards: [
      {
        topic: 'Verbals: Gerund vs Participle vs Infinitive',
        rule: 'Gerund (-ing) acts as a noun; Present/Past Participle (-ing / V3) acts as an adjective; Infinitive (to + V1) names an action/purpose (bare infinitive after let, make, had better, would rather).',
        example: 'Swimming (gerund) strengthens lungs. / The crying (participle) child calmed down. / Let him speak (bare infinitive).',
        tip: 'Pronouns before a gerund take possessive form in formal grammar: “I appreciate your helping me.”',
      },
      {
        topic: 'Concord with Intervening Phrases & Indefinites',
        rule: 'Subject–verb agreement follows the head noun, ignoring phrases introduced by “along with”, “as well as”, or “in addition to”. With “neither…nor” and “not only…but also”, the verb agrees with the nearer subject.',
        example: 'The captain, along with her teammates, is practising. / Neither the notes nor the book was missing.',
        tip: 'Distributive pronouns (each, every, either, neither, everyone) consistently take singular verbs.',
      },
      {
        topic: 'Inversion & Correlative Conjunctions',
        rule: 'When a sentence opens with a negative/restrictive adverbial (Hardly, Scarcely, No sooner, Never, Seldom), invert auxiliary + subject. Pair No sooner…than, Hardly/Scarcely…when.',
        example: 'No sooner had the bell rung than the students stood up. / Seldom have we seen such discipline.',
        tip: 'Never mix “No sooner…when” or “Hardly…than”—exam MCQs test this exact pairing.',
      },
      {
        topic: 'Subjunctive & Unreal Conditionals',
        rule: 'After “if only”, “wish”, or “as if” for unreal present situations, use “were” for all subjects. After verbs of urgency/recommendation (suggest, insist, demand + that), formal style uses bare base verb.',
        example: 'If I were principal, I would extend library hours. / The committee recommended that every candidate carry a receipt.',
        tip: 'Distinguish “used to + V1” (past habit) from “be used to + V-ing” (accustomed to).',
      },
    ],
  },
  urdu: {
    subjectId: 'urdu',
    title: 'قواعدِ اردو · صرف و نحو اور علمِ بیان',
    subtitle: 'ایف بی آئی ایس ای جماعت بارہویں کے لیے مکمل قواعد، مرکبات، اوقاف اور ادبی اصطلاحات۔',
    direction: 'rtl',
    cards: [
      {
        topic: 'کلمہ کی اقسام اور اسمِ نکرہ کی ذیلی صورتیں',
        rule: 'کلمہ کی تین اقسام (اسم، فعل، حرف) میں سے اسمِ نکرہ عام شے کا نام ہے جس میں اسمِ مصغر (ڈبیا، باغیچہ)، اسمِ مکبر (شہزادہ، چھتر)، اسمِ آلہ (قلم، آری)، اسمِ ظرفِ مکان/زمان (اسکول، شام) اور اسمِ صوت (چھن چھن) شامل ہیں۔',
        example: 'چڑیا کی چہچہاٹ (اسمِ صوت)، کتابچہ (مصغر)، محل سرا (ظرفِ مکان)۔',
        tip: 'جو لفظ وقت بتائے وہ ظرفِ زمان اور جو جگہ بتائے وہ ظرفِ مکان کہلاتا ہے۔',
      },
      {
        topic: 'فعلِ لازم، متعدی، معروف اور مجہول',
        rule: 'فعلِ لازم کو مفعول کی ضرورت نہیں ہوتی (لڑکا ہنسا)، فعلِ متعدی کو مفعول درکار ہوتا ہے (علی نے مضمون لکھا)۔ معروف میں فاعل موجود ہوتا ہے جبکہ مجہول میں فاعل حذف کر کے مفعول کو نائب فاعل بنایا جاتا ہے۔',
        example: 'معروف: استاد نے سبق پڑھایا ← مجہول: سبق پڑھایا گیا۔',
        tip: 'ماضی میں فعلِ متعدی کے ساتھ عموماً فاعلی علامت “نے” آتی ہے، لازم کے ساتھ نہیں۔',
      },
      {
        topic: 'مرکبِ ناقص (اضافی، توصیفی، عطفی، جاری، عددی)',
        rule: 'مرکبِ ناقص پورا مفہوم نہیں دیتا: اضافی میں ملکیت/تعلق (اقبال کا کلام / کلامِ اقبال)، توصیفی میں صفت و موصوف (روشن ستارہ)، عطفی میں حرفِ عطف (صبح و شام)، اور جاری میں حرفِ جار (میز پر) آتا ہے۔',
        example: 'گلِ لالہ (اضافی)، ٹھنڈا پانی (توصیفی)، رات اور دن / رات و دن (عطفی)۔',
        tip: 'اردو الفاظ کے درمیان عموماً “کا/کے/کی” آتا ہے جبکہ فارسی و عربی تراکیب میں زیرِ اضافت لگتی ہے۔',
      },
      {
        topic: 'تشبیہ، استعارہ، کنایہ، مجازِ مرسل اور رموزِ اوقاف',
        rule: 'تشبیہ میں حرفِ تشبیہ ہوتا ہے (چاند سا چہرہ)؛ استعارہ میں مستعار معنی لیے جاتے ہیں (میرا چاند آیا)؛ کنایہ میں حقیقی و مجازی دونوں معنی مراد ہو سکتے ہیں (بال سفید ہونا = تجربہ/بڑھاپا)؛ مجازِ مرسل میں غیر تشبیہی تعلق ہوتا ہے (گلاس پی لیا = گلاس کا پانی)۔',
        example: 'رموزِ اوقاف: ختمہ (۔) جملہ مکمل، سکتہ (،) ہلکا وقفہ، رابطہ (:) وضاحت، تفصیلیہ (:-) فہرست سے پہلے۔',
        tip: 'تشریح میں شعر کی صنعت (تشبیہ، تلمیح، تضاد یا مراعاۃ النظیر) لکھنے سے نمبر بڑھتے ہیں۔',
      },
    ],
  },
  tarjuma: {
    subjectId: 'tarjuma',
    title: 'بنیادی عربی و قرآنی قواعد (صرف و نحو)',
    subtitle: 'ترجمۃ القرآن المجید میں الفاظ کی پہچان، ضمائر، افعال اور جملے کی ساخت۔',
    direction: 'rtl',
    cards: [
      {
        topic: 'اسم کی پہچان: معرفہ و نکرہ اور واحد، تثنیہ، جمع',
        rule: 'اسم کے شروع میں “الـ” آئے تو معرفہ (خاص) ہوتا ہے اور آخر میں تنوین (ـٌ ـٍ ـً) آئے تو عموماً نکرہ (عام) ہوتا ہے۔ عربی میں تین عدد ہیں: واحد (1)، تثنیہ (2 — آخر میں انِ یا یْنِ)، اور جمع (3 یا زیادہ — جمع سالم میں ونَ / یْنَ یا اتٌ)۔',
        example: 'اَلْمُؤْمِنُ (ایک مومن)، مُؤْمِنَانِ / مُؤْمِنَیْنِ (دو مومن)، مُؤْمِنُونَ / مُؤْمِنَاتٌ (مومن مرد / مومن عورتیں)۔',
        tip: 'تثنیہ کا ترجمہ کرتے وقت لازماً “دو” کا مفہوم واضح کریں، مثلاً “جَنَّتَانِ = دو باغ”۔',
      },
      {
        topic: 'ضمائرِ منفصلہ اور ضمائرِ متصلہ (ملکیت و مفعول)',
        rule: 'ضمائرِ منفصلہ آزاد آتی ہیں (ھُوَ وہ، ھُمْ وہ سب، اَنْتَ تو، اَنْتُمْ تم سب، اَنَا میں، نَحْنُ ہم)۔ ضمائرِ متصلہ اسم یا حرف کے ساتھ جڑتی ہیں (ـہُ اس کا، ـھَا اس عورت کا، ـھُمْ ان کا، ـکَ تیرا، ـکُمْ تمہارا، ـی میرا، ـنَا ہمارا)۔',
        example: 'کِتَابُہُ (اس کی کتاب)، لَکُمْ (تمہارے لیے)، خَلَقَنَا (اس نے ہمیں پیدا کیا)۔',
        tip: 'فعل کے ساتھ “ـنَا” آئے تو کبھی فاعل (“ہم نے”) اور کبھی مفعول (“ہمیں”) ہوتا ہے؛ اعراب اور سیاق سے پہچانیں۔',
      },
      {
        topic: 'فعلِ ماضی، فعلِ مضارع اور فعلِ امر و نہی',
        rule: 'فعلِ ماضی گزرا ہوا کام بتاتا ہے (جَعَلَ اس نے بنایا)۔ فعلِ مضارع حال/مستقبل ظاہر کرتا ہے اور ا، ت، ی، ن (اتین) میں سے کسی حرف سے شروع ہوتا ہے (يَعْمَلُ وہ کرتا ہے، نَعْبُدُ ہم عبادت کرتے ہیں)۔ امر میں حکم (اُدْعُ پکار!) اور نہی میں “لَا” ممانعت (لَا تَقْرَبَا قریب نہ جاؤ) آتی ہے۔',
        example: 'آمنُوا (وہ ایمان لائے - ماضی) بمقابلہ یُؤْمِنُونَ (وہ ایمان لاتے ہیں - مضارع)۔',
        tip: 'مضارع سے پہلے “سَـ” یا “سَوْفَ” لگ جائے تو معنی خالص مستقبل (“عنقریب”) ہو جاتا ہے۔',
      },
      {
        topic: 'حروفِ جر، مرکبِ اضافی اور جملہ اسمیہ بمقابلہ فعلیہ',
        rule: 'حروفِ جر (فِی میں، عَلٰی پر، مِنْ سے، اِلٰی تک، عَنْ سے، بِـ کے ساتھ، لِـ کے لیے، حَتّٰی یہاں تک کہ) اسم کے آخر میں زیر دیتے ہیں۔ اسم سے شروع ہونے والا جملہ “جملہ اسمیہ” (مبتدا + خبر، جیسے اَللہُ غَفُورٌ) اور فعل سے شروع ہونے والا “جملہ فعلیہ” (فعل + فاعل، جیسے خَلَقَ اللہُ) کہلاتا ہے۔',
        example: 'فِی قُلُوبِہِمْ (ان کے دلوں میں) = حرفِ جر “فِی” + مضاف “قُلُوبِ” + ضمیر “ہِمْ”۔',
        tip: 'جملہ فعلیہ کا ترجمہ فاعل سے شروع کریں: خَلَقَ اللہُ السَّمٰوٰتِ = اللہ نے آسمانوں کو پیدا کیا۔',
      },
    ],
  },
};

// ── 3. Curated Basics & Language Grammar MCQs + Written Questions ────────────
export const BASICS_AND_GRAMMAR_BANK: Record<string, PackBankEntry> = {
  cs: {
    mcqs: [
      m('In binary-to-hexadecimal conversion, how many binary bits map cleanly to one hexadecimal digit?', ['2 bits', '4 bits', '8 bits', '16 bits'], 1, 'Because 16 = 2⁴, grouping every 4 binary digits from the right gives one exact hexadecimal symbol (0–F).'),
      m('Which logic gate produces output 1 if and only if its two inputs have different binary values?', ['AND gate', 'NOR gate', 'XOR gate', 'XNOR gate'], 2, 'XOR (Exclusive-OR) outputs 1 when inputs differ (0 and 1, or 1 and 0) and 0 when both inputs are identical.'),
      m('In SQL databases, which constraint ensures a Foreign Key value always matches an existing Primary Key row?', ['Domain constraint', 'Referential integrity', 'Check constraint', 'Default value'], 1, 'Referential integrity prevents orphan child records by forcing foreign keys to point to valid primary keys.'),
      m('During structured flowchart design, which shape represents a conditional decision branch?', ['Rectangle', 'Parallelogram', 'Diamond', 'Oval'], 2, 'A diamond depicts a branching condition (Yes/No or True/False), while rectangles show process steps and ovals show start/stop.'),
      m('Which OOP mechanism allows a subclass to inherit and extend attributes and methods from a parent class?', ['Encapsulation', 'Inheritance', 'Abstraction', 'Serialisation'], 1, 'Inheritance builds an “is-a” hierarchy so derived classes reuse and extend base-class members without rewriting them.'),
      m('Why does binary search achieve O(log n) worst-case complexity compared with linear search O(n)?', ['It checks only odd indices', 'It halves the sorted search interval on every comparison', 'It copies the array into a stack', 'It skips duplicate keys automatically'], 1, 'Halving the search range each step drops candidate items geometrically (n → n/2 → n/4), giving logarithmic time on sorted data.'),
    ],
    shortQ: [
      'Convert decimal 45 to both binary and hexadecimal step by step.',
      'Differentiate between a Primary Key and a Foreign Key in relational databases with one example.',
      'Write a simple trace-table dry run for summing numbers from 1 to 4 using a while loop.',
    ],
    longQ: [
      'Explain the core pillars of Object-Oriented Programming (Encapsulation, Abstraction, Inheritance, Polymorphism) with brief real-world and code examples.',
      'Explain Database Normalisation from 1NF through 3NF using an unnormalised student-course table as a worked example.',
    ],
    extraPoints: {
      0: [
        'Basics Foundation: Always break a system specification into Input → Process → Output (IPO) before drawing flowcharts or writing code.',
        'Number Base Check: Every 4 binary bits form one hex nibble (0000 = 0 up to 1111 = F), making hex a compact shorthand for memory addresses.',
      ],
    },
  },
  physics: {
    mcqs: [
      m('Which list contains strictly SI base physical quantities?', ['Force, mass, time', 'Length, mass, electric current', 'Energy, velocity, charge', 'Pressure, temperature, length'], 1, 'Length (m), mass (kg), and electric current (A) are three of the seven SI base quantities; force, energy, velocity, and pressure are derived.'),
      m('In Newton’s second law F = ma, what is the SI unit equivalent of 1 Newton in base units?', ['kg m s⁻¹', 'kg m s⁻²', 'kg m² s⁻²', 'kg⁻¹ m s⁻²'], 1, 'Multiplying mass (kg) by acceleration (m s⁻²) yields kg m s⁻², which defines the Newton.'),
      m('For a sinusoidal alternating current of peak value I₀, the root-mean-square value Irms equals:', ['I₀ / 2', 'I₀ / √2', '2 I₀', '√2 I₀'], 1, 'Integrating i² over one full cycle gives a mean square of I₀²/2, so its square root is I₀/√2 (approx 0.707 I₀).'),
      m('Why are solid iron cores of transformers laminated into thin insulated sheets?', ['To raise magnetic reluctance', 'To reduce power loss caused by eddy currents', 'To increase capacitance between coils', 'To convert AC output to DC'], 1, 'Thin insulated laminations break up circular paths for induced eddy currents inside the core, sharply lowering I²R heat loss.'),
      m('What happens to the speed of a wave if its frequency doubles while wavelength remains constant?', ['Speed halves', 'Speed doubles', 'Speed stays unchanged', 'Speed quadruples'], 1, 'From the universal wave equation v = fλ, doubling frequency f at fixed wavelength λ doubles wave speed v.'),
      m('In Coulomb’s law, if the distance between two point charges is doubled, the electrostatic force becomes:', ['Twice as large', 'Half as large', 'One-fourth as large', 'Four times as large'], 2, 'Electrostatic force follows an inverse-square law (F ∝ 1/r²), so doubling r reduces force to 1/2² = 1/4.'),
    ],
    shortQ: [
      'List all seven SI base quantities along with their standard SI units and symbols.',
      'How do you resolve a vector F at angle θ with the horizontal into rectangular components Fx and Fy?',
      'Verify by dimensional analysis whether the equation v² = u² + 2as is dimensionally consistent.',
    ],
    longQ: [
      'State and explain the First and Second Laws of Thermodynamics, connecting ΔU = Q − W with Carnot engine efficiency and entropy.',
      'Compare series and parallel combinations of resistors and capacitors using circuit diagrams, conservation laws, and equivalent formulas.',
    ],
    extraPoints: {
      0: [
        'Basics Foundation: Always convert non-SI prefixes (mm, cm, km, µC, mA, MeV) to base SI units before substituting into formulas.',
        'Vector Rule: Define a positive direction explicitly so opposing velocities or displacements keep consistent signs.',
      ],
    },
  },
  math: {
    mcqs: [
      m('What is the natural real domain of the function f(x) = 1 / √(x − 4)?', ['All real numbers', 'x ≥ 4', 'x > 4', 'x ≠ 4'], 2, 'The square root requires x − 4 ≥ 0 and the denominator forbids x − 4 = 0, leaving strictly x > 4.'),
      m('What is the derivative d/dx (ln x) for x > 0?', ['eˣ', '1 / x', 'x ln x', '−1 / x²'], 1, 'The natural logarithm function ln x has derivative 1/x for all positive real x.'),
      m('Using the integral power rule ∫ xⁿ dx = xⁿ⁺¹/(n+1) + C, for which value of n does this formula fail?', ['n = 0', 'n = 1', 'n = −1', 'n = 2'], 2, 'When n = −1 the denominator n + 1 becomes zero; instead, ∫ x⁻¹ dx = ln|x| + C.'),
      m('If line L₁ has slope 3/4, what is the slope of any line perpendicular to L₁ in the coordinate plane?', ['3/4', '−3/4', '4/3', '−4/3'], 3, 'Non-vertical perpendicular lines satisfy m₁ · m₂ = −1, so the negative reciprocal of 3/4 is −4/3.'),
      m('What is the eccentricity e of every parabola?', ['e = 0', '0 < e < 1', 'e = 1', 'e > 1'], 2, 'A parabola is defined by equal distance to focus and directrix, meaning eccentricity e = 1.'),
      m('Two nonzero vectors u and v have dot product u · v = 0. What geometric relation holds between them?', ['They are parallel in the same direction', 'They are orthogonal (perpendicular)', 'They have equal magnitude', 'They lie along opposite directions'], 1, 'Since u · v = |u||v|cosθ = 0 for nonzero magnitudes, cosθ = 0 and the angle θ between them is 90°.'),
    ],
    shortQ: [
      'State the three conditions required for a function f(x) to be continuous at a point x = a.',
      'Differentiate y = (3x² + 1)⁴ with respect to x using the chain rule.',
      'Find the centre and radius of the circle (x − 2)² + (y + 5)² = 36.',
    ],
    longQ: [
      'Explain how first and second derivatives locate stationary points, local maxima, local minima, and points of inflection with a worked polynomial example.',
      'Derive and compare the standard equations, foci, vertices, and eccentricities of the ellipse and hyperbola.',
    ],
    extraPoints: {
      0: [
        'Basics Foundation: Check domain exclusions (division by zero, negative even roots, log ≤ 0) before graphing or inverting any function.',
        'Calculus Check: Differentiate your indefinite integral mentally — if you do not recover the integrand, recheck constant factors.',
      ],
    },
  },
  english: {
    mcqs: [
      m('Which part of speech is the word “diligently” in “She revised the chapter diligently”?', ['Adjective', 'Adverb', 'Conjunction', 'Preposition'], 1, '“Diligently” modifies the verb “revised” by answering how the action was performed, making it an adverb of manner.'),
      m('Identify the grammatical error in “He finished the experiment, he recorded the readings.”', ['Dangling modifier', 'Comma splice', 'Double negative', 'Faulty parallelism'], 1, 'Joining two independent clauses with only a comma creates a comma splice; use a semicolon, period, or coordinating conjunction.'),
      m('Choose the correct Third Conditional completion: “If the team had checked the wires, the short circuit ___.”', ['will not happen', 'would not happen', 'would not have happened', 'did not happen'], 2, 'Third conditional expresses an imagined past using If + Past Perfect (had + V3), would have + V3.'),
      m('Choose the correct Indirect Speech form: Ali asked Sara, “Where did you place the atlas?”', ['Ali asked Sara where did she place the atlas.', 'Ali asked Sara where she placed the atlas.', 'Ali asked Sara where she had placed the atlas.', 'Ali told Sara where had she placed the atlas.'], 2, 'Wh-questions convert to statement word order (subject before verb) without auxiliary “did”, and simple past backshifts to past perfect.'),
      m('Select the sentence using correct subjunctive mood for an unreal present condition:', ['If she was taller, she could reach the shelf.', 'If she were taller, she could reach the shelf.', 'If she is taller, she could reach the shelf.', 'If she had been taller, she can reach the shelf.'], 1, 'Formal English uses “were” across all subjects for hypothetical or contrary-to-fact present wishes and conditionals.'),
      m('In which sentence does an introductory participial phrase modify the wrong subject (dangling modifier)?', ['Walking through the museum, we admired the manuscripts.', 'Having solved the paper early, Hamza reviewed every page.', 'Rushing to catch the bus, the notebook fell from my bag.', 'Exhausted after practice, the athletes drank water.'], 2, '“Rushing to catch the bus” sits next to “the notebook”, absurdly implying the notebook was rushing instead of a person.'),
      m('Choose the proper verb for subject–verb agreement: “The bundle of corrected essays ___ kept on the desk.”', ['are', 'were', 'have been', 'is'], 3, 'The true singular head noun is “bundle”; “of corrected essays” is an intervening prepositional phrase, so the verb is singular “is”.'),
      m('Which punctuation mark properly introduces a formal explanation or list after a complete independent clause?', ['Comma', 'Colon', 'Apostrophe', 'Hyphen'], 1, 'A colon follows a complete clause to introduce a clarifying list, definition, or direct quotation.'),
      m('Choose the correct bare infinitive construction: “The lab supervisor made the candidates ___ safety goggles.”', ['to wear', 'wearing', 'wear', 'wore'], 2, 'Causative verbs “make” and “let” in active voice take the object followed by a bare infinitive without “to”.'),
      m('Which connective signals concession (an unexpected contrast) between two clauses?', ['Consequently', 'Although', 'Similarly', 'Moreover'], 1, '“Although” introduces a subordinate clause stating a fact that makes the main clause surprising or contrasting.'),
    ],
    shortQ: [
      'Define a phrase, an independent clause, and a dependent clause with one clear example of each.',
      'Rewrite these two comma splices cleanly using two different methods: “The bell rang, the class ended.”',
      'Distinguish between a gerund and a present participle with examples containing the word “reading”.',
      'Explain the three main guidelines for writing an effective FBISE précis.',
    ],
    longQ: [
      'Explain the rules for converting Active Voice to Passive Voice across Simple Present, Simple Past, Future, Perfect, Modal, and Imperative sentences with examples.',
      'Compare Zero, First, Second, and Third Conditional sentences alongside Subjunctive Inversion (“Had I known…”) with paired board-level examples.',
    ],
    extraPoints: {
      0: [
        'English Grammar Core: Identify the subject and finite verb in every clause first — that single check solves agreement, fragments, and comma splices.',
        'Narration Rule: Remove question-form word order (“did she go”) in indirect speech and convert to statement order (“she had gone”).',
      ],
    },
  },
  urdu: {
    mcqs: [
      m('“چائے شائے” میں لفظ “شائے” قواعد کی رو سے کیا کہلاتا ہے؟', ['کلمہ', 'مہمل', 'حرفِ عطف', 'اسمِ معرفہ'], 1, 'بامعنی لفظ “چائے” کلمہ ہے جبکہ اس کے ساتھ بغیر مستقل معنی کے بولا جانے والا لفظ “شائے” مہمل کہلاتا ہے۔'),
      m('مندرجہ ذیل میں سے کون سا لفظ “اسمِ ظرفِ مکان” کی درست مثال ہے؟', ['صبح', 'شام', 'کتب خانہ', 'خوشی'], 2, '“کتب خانہ” کسی جگہ یا مقام کو ظاہر کرتا ہے اس لیے اسمِ ظرفِ مکان ہے، جبکہ صبح و شام ظرفِ زمان ہیں۔'),
      m('“بچے نے سیب کھایا” قواعد کے اعتبار سے کس فعل کی مثال ہے؟', ['فعلِ لازم', 'فعلِ متعدی', 'فعلِ مجہول', 'فعلِ نہی'], 1, '“کھایا” کو اپنا مفہوم پورا کرنے کے لیے مفعول (“سیب”) کی ضرورت ہے اور ماضی میں فاعل کے ساتھ “نے” آیا ہے، اس لیے یہ فعلِ متعدی ہے۔'),
      m('جملہ “غریبوں کی مدد کی گئی” میں فعل کی کون سی قسم استعمال ہوئی ہے؟', ['فعلِ معروف', 'فعلِ مجہول', 'فعلِ امر', 'فعلِ مضارع'], 1, 'اس جملے میں مدد کرنے والا فاعل ذکر نہیں کیا گیا، اس لیے یہ فعلِ مجہول ہے۔'),
      m('“میٹھا آم” قواعد کی رو سے کون سا مرکب ہے؟', ['مرکبِ اضافی', 'مرکبِ توصیفی', 'مرکبِ عطفی', 'مرکبِ جاری'], 1, '“میٹھا” صفت ہے اور “آم” موصوف؛ صفت اور موصوف کے مجموعے کو مرکبِ توصیفی کہتے ہیں۔'),
      m('“کتابِ علم” اور “احمد کا قلم” کس مرکبِ ناقص کی مثالیں ہیں؟', ['مرکبِ توصیفی', 'مرکبِ اضافی', 'مرکبِ عددی', 'مرکبِ تام'], 1, 'ان دونوں ترکیبوں میں دو اسموں کے درمیان تعلق یا نسبت (“کا” یا زیرِ اضافت) پائی جاتی ہے، لہٰذا یہ مرکبِ اضافی ہیں۔'),
      m('کسی شخص کا قول یا اقتباس بعینہ تحریر میں نقل کرنے کے لیے کون سی علامتِ اوقاف لگائی جاتی ہے؟', ['ختمہ (۔)', 'واوین (“ ”)', 'سوالیہ (؟)', 'فجائیہ (!)'], 1, 'کسی کی کہی ہوئی اصل بات کو جوں کا توں نقل کرنے کے لیے واوین (“ ”) استعمال کیے جاتے ہیں۔'),
      m('“چاند سا روشن چہرہ” علمِ بیان کی کس اصطلاح کی مثال ہے؟', ['تشبیہ', 'استعارہ', 'کنایہ', 'مجازِ مرسل'], 0, 'اس میں مشبہ (چہرہ)، مشبہ بہ (چاند)، وجہِ شبہ (روشن) اور حرفِ تشبیہ (“سا”) سب موجود ہیں، اس لیے یہ تشبیہ ہے۔'),
      m('غزل کا وہ آخری شعر جس میں شاعر اپنا تخلص استعمال کرتا ہے کیا کہلاتا ہے؟', ['مطلع', 'مقطع', 'رباعی', 'ہجو'], 1, 'غزل کا پہلا ہم قافیہ شعر مطلع اور تخلص والا آخری شعر مقطع کہلاتا ہے۔'),
      m('مندرجہ ذیل میں سے تذکیر و تانیث کے اعتبار سے کون سا جملہ معیاری اردو کے مطابق درست ہے؟', ['دہی بہت کھٹی ہے۔', 'آج کی تازہ خبر آیا ہے۔', 'مجھے لاہور جانا ہے۔', 'اس کا ناک کٹ گئی۔'], 2, 'معیاری اردو میں “مجھے لاہور جانا ہے” درست محاورہ ہے؛ “دہی” مذکر اور “خبر” مؤنث بولا جاتا ہے۔'),
    ],
    shortQ: [
      'اسمِ معرفہ اور اسمِ نکرہ میں فرق واضح کرتے ہوئے ہر ایک کی تین تین مثالیں تحریر کریں۔',
      'فعلِ امر اور فعلِ نہی کی تعریف لکھیں اور دو دو امتحانی مثالیں دیں۔',
      'مرکبِ عطفی اور مرکبِ جاری میں کیا فرق ہے؟ مثالوں سے واضح کریں۔',
      'غزل کے چار بنیادی ارکان (مطلع، مقطع، قافیہ، ردیف) کی مختصر تعریف مثال کے ساتھ لکھیں۔',
    ],
    longQ: [
      'اردو میں اسمِ ضمیر اور اس کی اہم اقسام (ضمیرِ شخصی، موصولہ، اشارہ، استفہامیہ اور تنکیر) مثالوں کے ساتھ تفصیل سے بیان کریں۔',
      'جملۂ اسمیہ اور جملۂ فعلیہ کی ساخت بیان کرتے ہوئے اصلاحِ جملات کے آٹھ بنیادی قواعد مثالوں سمیت تحریر کریں۔',
    ],
    extraPoints: {
      0: [
        'بنیادی قواعد: اردو جملے میں پہلے فاعل، پھر مفعول اور آخر میں فعل آتا ہے (SOV ترتیب)۔',
        'رموزِ اوقاف کی پہچان: ختمہ (۔) جملہ مکمل کرتا ہے جبکہ سکتہ (،) ایک ہی نوع کے الفاظ میں مختصر وقفہ دیتا ہے۔',
      ],
    },
  },
  tarjuma: {
    mcqs: [
      m('عربی قواعد میں کلمہ کی کتنی بنیادی اقسام ہیں؟', ['دو (اسم اور فعل)', 'تین (اسم، فعل اور حرف)', 'چار (مذکر، مؤنث، واحد، جمع)', 'پانچ (ماضی، حال، مستقبل، امر، نہی)'], 1, 'عربی نحو میں ہر بامعنی لفظ (کلمہ) اسم، فعل یا حرف میں سے ایک ہوتا ہے۔'),
      m('کسی عربی اسم کے شروع میں “الـ” (الف لام) آنے کا عمومی اثر کیا ہوتا ہے؟', ['وہ اسم فعل بن جاتا ہے', 'وہ اسم نکرہ سے معرفہ (خاص) بن جاتا ہے', 'وہ ہمیشہ مؤنث ہو جاتا ہے', 'اس پر تنوین بڑھ جاتی ہے'], 1, '“الـ” عربی میں تعریف (معرفہ بنانے) کی علامت ہے اور اس کے آنے سے آخر کی تنوین گر جاتی ہے (مثلاً کِتَابٌ ← اَلْکِتَابُ)۔'),
      m('عربی لفظ “رَبُّنَا” میں جڑی ہوئی ضمیر “ـنَا” کا اردو ترجمہ کیا بنتا ہے؟', ['میرا', 'اس کا', 'تمہارا', 'ہمارا'], 3, 'متصل ضمیر “ـنَا” جمع متکلم کے لیے آتی ہے، اس لیے “رَبُّنَا” کا معنی “ہمارا رب” ہے۔'),
      m('عربی قواعد کے مطابق دو افراد یا دو چیزوں کو ظاہر کرنے والے صیغے کو کیا کہتے ہیں؟', ['واحد', 'تثنیہ', 'جمع سالم', 'جمع مکسر'], 1, 'عربی میں ایک کے لیے واحد، دو کے لیے تثنیہ (جیسے رَجُلَانِ = دو مرد) اور تین یا زیادہ کے لیے جمع استعمال ہوتا ہے۔'),
      m('درج ذیل میں سے کون سا مجموعہ عربی “حروفِ جر” پر مشتمل ہے؟', ['فِی، عَلٰی، مِنْ، اِلٰی', 'ھُوَ، ھِیَ، اَنْتَ، نَحْنُ', 'اَلَّذِی، اَلَّتِی، مَا، مَنْ', 'قَدْ، سَوْفَ، لَنْ، اِنْ'], 0, 'فِی (میں)، عَلٰی (پر)، مِنْ (سے) اور اِلٰی (کی طرف) مشہور حروفِ جر ہیں جو اپنے بعد والے اسم کو زیر دیتے ہیں۔'),
      m('قرآنی لفظ “بِسْمِ اللہِ” میں “بِـ” کس قسم کا حرف ہے اور اس کا معنی کیا ہے؟', ['حرفِ عطف (اور)', 'حرفِ جر (کے ساتھ)', 'حرفِ نفی (نہیں)', 'حرفِ استفہام (کیا)'], 1, '“بِـ” حرفِ جر ہے جس کا معنی “کے ساتھ” ہے؛ اسی لیے “بِسْمِ اللہِ” کا ترجمہ “اللہ کے نام سے” کیا جاتا ہے۔'),
      m('فعلِ مضارع کے شروع میں آنے والے چار علامتی حروف کون سے ہیں؟', ['ب، ت، پ، ٹ', 'ا، ت، ی، ن (اتین)', 'م، ل، ک، و', 'ف، ع، ل، ہ'], 1, 'عربی میں فعلِ مضارع (حال/مستقبل) ہمیشہ الف (ا)، ت، ی یا ن سے شروع ہوتا ہے جنہیں “حروفِ اتین” کہتے ہیں۔'),
      m('قرآنِ مجید میں “لَا تَقْرَبَا” کس صیغے اور فعل کی مثال ہے؟', ['فعلِ ماضی مجہول', 'فعلِ امر', 'فعلِ نہی (ممانعت)', 'اسمِ فاعل'], 2, 'جب “لَا” فعلِ مضارع کو جزم دے کر کسی کام سے روکے تو اسے فعلِ نہی کہتے ہیں (“تم دونوں قریب نہ جاؤ”)۔'),
      m('“مُسْلِمُونَ” اور “مُؤْمِنَاتٌ” عربی قواعد میں جمع کی کون سی اقسام ہیں؟', ['جمع مذکر سالم اور جمع مؤنث سالم', 'واحد مذکر اور تثنیہ مؤنث', 'فعلِ ماضی اور فعلِ مضارع', 'حروفِ جارہ اور اسمائے موصولہ'], 0, 'آخر میں “ونَ / یْنَ” جمع مذکر سالم اور “اتٌ / اتٍ” جمع مؤنث سالم کی واضح علامات ہیں۔'),
      m('جو عربی جملہ “اسم” سے شروع ہو (جیسے اَللہُ عَلِیمٌ) اسے نحو کی اصطلاح میں کیا کہتے ہیں؟', ['جملۂ فعلیہ', 'جملۂ اسمیہ', 'مرکبِ عطفی', 'فعلِ متعدی'], 1, 'اسم سے شروع ہونے والا جملہ جملۂ اسمیہ (مبتدا اور خبر پر مشتمل) کہلاتا ہے، جبکہ فعل سے شروع ہونے والا جملۂ فعلیہ ہوتا ہے۔'),
      m('مصحفِ قرآن میں وقف کی علامت “م” کا کیا مطلب ہے؟', ['یہاں ٹھہرنا منع ہے', 'یہاں وقفِ لازم ہے (ٹھہرنا ضروری ہے)', 'مختصر سانس لیے بغیر آگے بڑھیں', 'صرف سورت کے آخر پر رکیں'], 1, '“م” وقفِ لازم کی علامت ہے جہاں نہ رکنے سے آیت کے معنی بدلنے یا الجھنے کا اندیشہ ہوتا ہے۔'),
      m('“اِقْرَأْ بِاسْمِ رَبِّکَ” میں پہلا لفظ “اِقْرَأْ” قواعد کے مطابق کون سا فعل ہے؟', ['فعلِ ماضی', 'فعلِ مضارع', 'فعلِ امر (حکم)', 'فعلِ نہی'], 2, '“اِقْرَأْ” (پڑھ!) مخاطب کو حکم دینے کا صیغہ یعنی فعلِ امر ہے۔'),
    ],
    shortQ: [
      'عربی میں کلمہ کی تینوں اقسام (اسم، فعل، حرف) کی تعریف اور ہر ایک کی دو قرآنی مثالیں لکھیں۔',
      'معرفہ اور نکرہ اسم کی پہچان “الـ” اور تنوین کی مدد سے واضح کریں (مثلاً اَلْکِتَابُ بمقابلہ کِتَابٌ)۔',
      'متصل ضمائر (ـہُ، ـھُمْ، ـکَ، ـکُمْ، ـنَا) کو کسی ایک اسم مثلاً “رَبّ” کے ساتھ ملا کر معنی لکھیں۔',
      'عربی میں واحد، تثنیہ اور جمع میں فرق دو مثالوں سے واضح کریں۔',
      'فعلِ ماضی، فعلِ مضارع اور فعلِ امر کی پہچان کی ایک ایک نشانی تحریر کریں۔',
    ],
    longQ: [
      'قرآنی عربی ترجمے میں حروفِ جر (بِ، لِ، فِی، عَلٰی، مِنْ، اِلٰی، عَنْ) اور ضمائرِ متصلہ کا کردار قرآنی مثالوں کی مدد سے تفصیل سے بیان کریں۔',
      'جملۂ اسمیہ (مبتدا و خبر) اور جملۂ فعلیہ (فعل و فاعل) کا تقابلی جائزہ لیں اور سورۃ الحجرات یا سورۃ النساء کی آیات سے مرکبِ اضافی اور افعال کی مثالیں پیش کریں۔',
    ],
    extraPoints: {
      0: [
        'عربی قواعد کا اصول: اسم کے ساتھ جڑی ہوئی ضمیر (رَبُّکَ) ملکیت (“تیرا رب”) بتاتی ہے جبکہ فعل کے ساتھ جڑی ضمیر (خَلَقَکُمْ) مفعول (“تمہیں پیدا کیا”) بنتی ہے۔',
        'حروفِ اتین (ا، ت، ی، ن) فعلِ مضارع کی ابتدا میں آتے ہیں جن سے ترجمہ “میں / تو / وہ / ہم” کے ساتھ حال یا مستقبل میں ہوتا ہے۔',
      ],
    },
  },
  pakstudies: {
    mcqs: [
      m('Which 1949 constitutional document declared that sovereignty over the entire universe belongs to Almighty Allah alone?', ['Nehru Report', 'Objectives Resolution', '1956 Constitution Act', 'Cabinet Mission Plan'], 1, 'Passed by the Constituent Assembly on 12 March 1949, the Objectives Resolution became the foundational preamble of Pakistan’s constitutions.'),
      m('According to Pakistan’s mountain geography, in which range is the world’s second-highest peak K2 located?', ['Hindu Kush Range', 'Sulaiman Range', 'Karakoram Range', 'Salt Range'], 2, 'K2 (8,611 m, Godwin-Austen) rises in the Karakoram Range in Gilgit-Baltistan.'),
      m('Which mountain pass connects Peshawar in Pakistan with Jalalabad in Afghanistan?', ['Khunjerab Pass', 'Bolan Pass', 'Khyber Pass', 'Lowari Pass'], 2, 'The historic Khyber Pass cuts through the Spin Ghar mountains between Peshawar and Afghanistan, whereas Khunjerab connects to China.'),
      m('Under the 1973 Constitution, which fundamental right specifically mandates free and compulsory education for ages 5–16?', ['Article 2', 'Article 19', 'Article 25-A', 'Article 41'], 2, 'Inserted through the 18th Amendment, Article 25-A obliges the State to provide free and compulsory education to all children aged five to sixteen.'),
      m('Which irrigation method in arid Balochistan uses gentle sloping underground channels to prevent evaporation?', ['Tubewell pumping', 'Karez irrigation', 'Drip sprinkler grid', 'Inundation bunds'], 1, 'Traditional Karez tunnels channel mountain-foot groundwater horizontally underground to villages with minimal evaporation loss.'),
      m('When did Pakistan become a member of the United Nations?', ['14 August 1947', '30 September 1947', '23 March 1948', '12 March 1949'], 1, 'Pakistan was admitted as a full member of the United Nations on 30 September 1947, about six weeks after independence.'),
    ],
    shortQ: [
      'Differentiate briefly between the three eastern and three western rivers under the 1960 Indus Waters Treaty.',
      'List four Fundamental Rights guaranteed to citizens under the 1973 Constitution of Pakistan.',
      'Explain why Karez irrigation is suited to arid valleys of Balochistan.',
    ],
    longQ: [
      'Trace Pakistan’s constitutional timeline from the Objectives Resolution (1949) through 1956, 1962, and the 1973 Constitution including its federal parliamentary structure.',
      'Analyse Pakistan’s major natural resources, irrigation challenges (waterlogging and salinity), and practical conservation measures.',
    ],
    extraPoints: {
      0: [
        'Timeline Anchor: 1906 Muslim League → 1930 Allahabad → 1940 Lahore Resolution → 1947 Independence → 1949 Objectives Resolution → 1973 Constitution.',
        'Geography Anchor: Karakoram (K2 / Khunjerab), Hindu Kush (Tirich Mir / Lowari), Khyber (Peshawar route), Bolan (Quetta route).',
      ],
    },
  },
};
