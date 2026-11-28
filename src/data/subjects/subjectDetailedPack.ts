// Deep, exam-focused companion kits for all 7 HSSC-II subjects (2026–27 Session):
// Practical Lab & Viva checklists (CS 25m, Physics 15m), Math SRQ/ERQ templates,
// English "The Pearl" + Figures of Speech + Section C Editing/Transitions,
// Urdu Tashreeh/Khulasa structures, PakStudies Chronology & Rivers, and 20-Surah Matrix.

export interface SubjectDeepSection {
  title: string;
  badge: string;
  summary: string;
  points: { heading: string; detail: string; keyLine?: string }[];
}

export const SUBJECT_DEEP_PACK: Record<string, SubjectDeepSection[]> = {
  cs: [
    {
      title: 'Practical Lab & Viva Mastery (25 Marks)',
      badge: 'Lab Exam',
      summary: 'Covers coding/SQL practical execution, printed/written algorithm trace, and examiner viva.',
      points: [
        {
          heading: 'Python / Programming Task Rubric',
          detail: 'Read prompt constraints first (input types, loops, conditionals, functions). Write clean indentation, validate edge inputs (0, negative, empty list), and print labeled output.',
          keyLine: 'Viva favorite: Explain difference between `==` (equality) and `is` (identity), `for` vs `while`, list vs tuple.',
        },
        {
          heading: 'Relational SQL & DB Practical',
          detail: 'Practice `CREATE TABLE` with `PRIMARY KEY`/`FOREIGN KEY`, `INSERT INTO`, `SELECT ... WHERE ... ORDER BY`, and `GROUP BY ... HAVING` aggregate queries (`COUNT`, `SUM`, `AVG`).',
          keyLine: 'Rule: `WHERE` filters rows BEFORE grouping; `HAVING` filters groups AFTER `GROUP BY`.',
        },
        {
          heading: 'Dry-Run Trace Tables',
          detail: 'Write a column for every loop variable (`i`, `total`, condition boolean, output) and trace step by step without guessing.',
          keyLine: 'Flowchart Trap: Small Circle = Connector (links distant branches); Oval = Terminal (Start/Stop). Plan via IPO (Input → Process → Output).',
        },
      ],
    },
    {
      title: 'Section B (3m × 14) & Section C (5m × 4) Focus',
      badge: '75 Theory',
      summary: 'High-frequency definitions, normal forms, SDLC phases, and cybersecurity scenarios.',
      points: [
        {
          heading: '1NF → 2NF → 3NF Normalization',
          detail: '1NF: atomic cells, no repeating groups. 2NF: no partial dependency on part of a composite PK. 3NF: no transitive non-key → non-key dependency.',
        },
        {
          heading: 'Symmetric vs Asymmetric Encryption & 2FA',
          detail: 'Symmetric (AES): single shared key, fast for bulk data. Asymmetric (RSA): public encrypts, private decrypts, used for key exchange & signatures. 2FA pairs Knowledge + Possession/Biometric.',
        },
      ],
    },
  ],
  physics: [
    {
      title: 'Practical Lab & Graph Extraction (15 Marks)',
      badge: 'Lab Exam',
      summary: '15 separate lab marks reward neat apparatus tables, SI units, best-fit linear graphs, and % error checks.',
      points: [
        {
          heading: 'Least Count & Zero Error Check',
          detail: 'Always state least count first (Vernier Callipers: `0.01 cm` / `0.1 mm`; Screw Gauge: `0.01 mm`) and note zero correction (`+` if zero lags behind, `−` if ahead) before recording 3 mean trials.',
        },
        {
          heading: 'Pendulum / Resistance Linear Graphs',
          detail: 'Plot manipulated quantity on x-axis (`L`, `I`) and responding on y-axis (`T²`, `V`). Pick two non-data points far apart on the best-fit straight line to find slope `Δy/Δx` with units.',
          keyLine: 'For Simple Pendulum `T² = (4π²/g)L`, slope `= 4π²/g`, so `g = 4π² / slope`.',
        },
        {
          heading: 'Viva Voce Rapid Answers',
          detail: 'Be ready to explain why amplitude of pendulum stays small (`sin θ ≈ θ` only below `15°`), why potentiometer beats voltmeter (draws zero current at null point), and how parallax error is avoided.',
        },
      ],
    },
    {
      title: 'Section C (2 × 13 Marks) Derivation Blueprint',
      badge: '85 Theory',
      summary: 'Each 13-mark long question combines concept law + full derivation + connected SI numerical.',
      points: [
        {
          heading: '6-Step Full-Credit Derivation Layout',
          detail: '1) Definition & vector/scalar statement → 2) Labelled diagram → 3) Assumptions → 4) Stepwise calculus/algebra derivation → 5) Special cases (`θ = 0°, 90°`) → 6) Companion SI numerical.',
        },
        {
          heading: 'SI Prefix Quick Trap Guard',
          detail: 'Convert `μC/μF = 10⁻⁶`, `nC = 10⁻⁹`, `pF = 10⁻¹²`, `mA/mm = 10⁻³`, `MeV = 1.6×10⁻¹³ J` at Step 1 under Given Data before touching any calculator.',
          keyLine: '5-Line Official Layout: 1) Given (SI, km/h ÷ 3.6 = m/s) · 2) Required · 3) Formula · 4) Substitution · 5) Boxed Answer + Sanity Check.',
        },
      ],
    },
  ],
  math: [
    {
      title: 'SRQ (12 × 4m = 48m) & ERQ (4 × 8m = 32m) Execution',
      badge: '100 Theory',
      summary: 'Mathematics is 80% descriptive written steps (20 MCQs = 20m, 12 SRQs = 48m, 4 ERQs = 32m).',
      points: [
        {
          heading: 'Calculus Checkpoints (+C & Rules)',
          detail: 'State Chain Rule `[d/dx f(g(x)) = f′(g(x))·g′(x)]`, ILATE order for Integration by Parts (`Inverse, Log, Alg, Trig, Exp`), and never omit `+ C` on indefinite integrals.',
        },
        {
          heading: 'Conics Comparison Cheat-Card',
          detail: 'Circle `(x−h)²+(y−k)²=r²` (`e = 0`) · Parabola `y²=4ax` (`e = 1`, focus `(a,0)`, directrix `x=−a`) · Ellipse `x²/a²+y²/b²=1` (`e < 1`, `c²=a²−b²`) · Hyperbola `x²/a²−y²/b²=1` (`e > 1`, `c²=a²+b²`).',
        },
        {
          heading: 'Calculator Radian Mode Rule',
          detail: 'Switch calculator strictly to **RAD** before numerical roots (Bisection / Newton–Raphson involving `sin x`, `cos x`, `eˣ`) and limits like `lim (sin x)/x = 1`.',
          keyLine: 'Golden Five Chapters Priority: Ch 2 (6 SQ + 3 MCQ) & Ch 3 (4 SQ + 4 MCQ) carry top exam weight alongside Ch 4, Ch 5, and Ch 6.',
        },
      ],
    },
  ],
  english: [
    {
      title: 'Section A (20 MCQs) Complete Breakdown',
      badge: '30K · 50U · 20A',
      summary: 'Remember: MCQs test Grammar, Vocabulary/Idioms, Figures of Speech, AND Elements of Fiction (The Pearl).',
      points: [
        {
          heading: 'Novel: The Pearl (John Steinbeck) Elements of Fiction',
          detail: 'Setting: La Paz coastal village & mountains. Characters: Kino (pearl diver driven from contentment to obsession), Juana (faithful voice of caution), Coyotito (infant bitten by scorpion), The Doctor & Pearl Buyers (colonial exploitation).',
          keyLine: 'Key Symbols: The Pearl transforms from hope/education to greed & ruin; The Canoe = heritage & survival; Song of Family vs Song of Evil.',
        },
        {
          heading: 'Figures of Speech MCQ Toolkit',
          detail: 'Simile (`as/like` comparison) · Metaphor (direct equivalence) · Personification (human traits on non-human objects: "The sea gnaws") · Alliteration (repeated initial consonant) · Irony (contrast between expectation & outcome in After Twenty Years).',
        },
        {
          heading: 'Vocabulary, Synonyms & Contextual Clues',
          detail: 'Eliminate wrong parts of speech first (noun vs adjective/verb match), inspect prefixes/suffixes (`un-`, `in-`, `-less`, `-ous`), and re-read the whole sentence to verify collocation.',
        },
      ],
    },
    {
      title: 'Section B (~40m) & Section C (Essay 12m + Editing ~28m)',
      badge: '80 Written',
      summary: 'Practical templates for comprehension, poetry paraphrase, editing errors, and transitional devices.',
      points: [
        {
          heading: '12-Mark Essay & Summary Rules',
          detail: 'Essay: 1) Hook + clear Thesis statement → 2–4) Three organized PEEL paragraphs with a concrete Pakistani example (280–300w) → 5) Concise Conclusion. Summary/Précis: write in third person, ~1/3 word length, add a crisp Title.',
          keyLine: 'Literature/Fiction Qs: Use PEE (Point + Evidence quote + Explanation). Unseen Comp: Use CARS (Cite line → Own words → Reason → Short).',
        },
        {
          heading: 'Section C Editing, Prepositions & Transitions',
          detail: 'Check 5 common edits: Subject-Verb agreement (`each/neither` = singular), Tense sequence, Prepositions (`comply with`, `prefer A to B`, `abstain from`), Word Formation (noun/adj/adverb shift), and Transitions (`However` = contrast, `Consequently` = effect, `Furthermore` = addition).',
        },
      ],
    },
  ],
  urdu: [
    {
      title: 'حصہ معروضی (20 MCQs) اور انشائی (80 نمبر) رہنمائی',
      badge: '100 تحریری',
      summary: '2026–27 کے معیاری طرز کے مطابق 20 معروضی (25 منٹ) اور 80 انشائی نمبروں کا مکمل خاکہ۔',
      points: [
        {
          heading: 'نثری اقتباس کی تشریح کا معیاری ڈھانچہ',
          detail: '1) حوالۂ متن (سبق کا درست عنوان اور مصنف کا نام) → 2) سیاق و سباق (مختصر 4–5 سطور: اقتباس سے قبل و بعد کا واقعہ) → 3) مشکل الفاظ کے معانی → 4) مربوط و سلیس تشریح۔',
        },
        {
          heading: 'نظم بمقابلہ غزل کی تشریح میں بنیادی فرق',
          detail: 'نظم کے تمام اشعار ایک ہی مرکزی خیال سے جڑے ہوتے ہیں؛ غزل کا ہر شعر عموماً ایک مستقل اکائی ہوتا ہے اس لیے ہر شعر کی سہ سطحی تشریح (لفظی مفہوم ← صنعت مع وجہِ استعمال ← مرکزی خیال) واضح کریں۔',
          keyLine: 'صنائع اصول: لفظی (ت ت ت ر) آواز/توازن سے جبکہ معنوی (م ت ح) سوچ و معنی سے پہچانیں۔ خط و درخواست میں 40–50٪ نمبر محض درست فارمیٹ کے ہیں۔',
        },
        {
          heading: 'خلاصہ، تفہیم اور مضمون (100/100 تیاری)',
          detail: 'خلاصہ اصل سبق کے تقریباً ایک تہائی حصے پر مشتمل اور ترتیب وار ہو؛ تفہیم کے جوابات عبارت سے نقل کرنے کے بجائے اپنے سادہ الفاظ میں لکھیں؛ مضمون میں آغاز، دلیل، مثال/حوالہ اور اختتامیہ لازم رکھیں۔',
        },
      ],
    },
  ],
  pakstudies: [
    {
      title: '50-Mark Paper Breakdown (10 + 24 + 16) Mastery',
      badge: '50 Theory (~2h)',
      summary: '10 compulsory MCQs · 8 short questions (3m each = 24m) · 2 long analytical questions (8m each = 16m).',
      points: [
        {
          heading: 'High-Yield Chronology & Constitutional Milestones',
          detail: '“I-O-O-L-L 7-3”: Independence Act (1947) · Objectives Res (1949) · One Unit (1955) · LFO (1970) · 1973 Constitution. Amendments “1–8–13–18”: 1st (1974), 8th (1985 Art. 58-2b President), 13th (1997 Removed), 18th (2010 Parliament & KP).',
          keyLine: 'Long Q “B-I-F-P”: Bicameral · Islamic Provisions · Federal · Parliamentary (2 marks per heading on 8m questions).',
        },
        {
          heading: 'Indus Water Treaty (1960) & Geography Anchor',
          detail: 'Western Rivers allocated to Pakistan: Indus (Tarbela Dam), Jhelum (Mangla Dam), Chenab. Eastern Rivers allocated to India: Ravi, Beas, Sutlej. Karez = underground channels in Balochistan.',
        },
        {
          heading: 'Scoring Full 3/3 (Sec B) & 8/8 (Sec C)',
          detail: 'For 3-mark short Qs: state exact definition/date + 2 clean factual bullets (do not waste a whole page). For 8-mark analytical Qs: write brief Intro → 5–6 bold subheadings with dates/examples → 2-line Conclusion.',
        },
      ],
    },
  ],
  tarjuma: [
    {
      title: '50 نمبر پرچہ: حصہ الف (10) · ب (24) · ج (16) رہنمائی',
      badge: '50 تحریری (~2 گھنٹے)',
      summary: '10 لازمی MCQs · 8 میں سے 6 مختصر سوالات (24 نمبر) · 3 میں سے 2 تفصیلی سوالات (16 نمبر)۔',
      points: [
        {
          heading: 'اہم مدنی سورتوں کا مرکزی مضمون (النساء تا التحریم)',
          detail: 'النساء: عائلی و وراثتی حقوق اور یتیموں کی کفالت · المائدہ: وفائے عہد، عدل و گواہی اور حلال و حرام · النور: پاک دامنی، استئذان (اجازت طلبی) اور تہمت سے بچاؤ · الاحزاب: ادبِ نبوی ﷺ اور اسوۂ حسنہ · الحجرات: خبر کی تحقیق (تَبَیُّن)، غیبت/بدگمانی کی ممانعت اور تقویٰ۔',
        },
        {
          heading: 'آگے کی سورتوں کے کلیدی احکام (الحدید تا التحریم)',
          detail: 'الحدید: انفاق فی سبیل اللہ · الحشر: غنیمت، مہاجرین و انصار کا ایثار · الصف: قول و فعل میں مطابقت اور صف بندی · الجمعہ: خطبہ و نمازِ جمعہ کی اہمیت · المنافقون: نفاق کی علامات سے تحفظ · التغابن و الطلاق و التحریم: گھریلو ذمہ داریاں، توبہ و تقویٰ۔',
        },
        {
          heading: 'مختصر (4/3 نمبر) اور تفصیلی (8 نمبر) سوالات کا فارمولا',
          detail: 'مختصر سوال میں سورت کا نام، پس منظر اور ایک مصدقہ Q-E یونٹ (حوالہ + وضاحت) لکھیں۔ تفصیلی سوال (8 نمبر) میں: 1) سورت کا تعارف ← 2) دو مصدقہ Q-E یونٹس یا اسباب، واقعات، نتائج کی واضح ہیڈنگز ← 3) عملی زندگی کا سبق۔',
          keyLine: 'اہم فرق: ارکانِ اسلام (SSZSH) = عمل/عبادات (5)  |  ارکانِ ایمان (AABPDQ) = عقائد (6)۔',
        },
      ],
    },
  ],
};
