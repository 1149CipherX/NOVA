// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · FBISE HSSC-II EXAM PLAYBOOK (2026–27 Subject Blueprints)
// ═════════════════════════════════════════════════════════════════════════════
// Aligned to the 2026–27 descriptive-heavy pattern (20% MCQ / 80% Descriptive
// baseline; the 50% MCQ format is only piloted ahead of 2027 First Annual).
// Confirm final notices on fbise.edu.pk.

export interface FbiseOfficialRef {
  label: string;
  url: string;
  note: string;
}

export interface FbiseSectionRow {
  section: string;
  questionType: string;
  details: string;
  marks: string;
}

export interface FbisePaperBlueprint {
  sessionNote: string;
  totalMarks: number;
  theoryMarks: number;
  practicalMarks: number;
  durationLabel: string;
  recommendedMockMinutes: number;
  mcqCount: number;
  shortCount: number;
  shortAttemptCount?: number;
  shortMarksEach: number;
  longCount: number;
  longAttemptCount?: number;
  longMarksEach: number;
  sections: FbiseSectionRow[];
  cognitiveSplit?: string;
}

export interface FbiseSubjectFocus {
  paperSplit: string;
  paperBlueprint: FbisePaperBlueprint;
  prescribedText: string;
  highYieldChapters: string[];
  examinerTraps: string[];
  presentationTips: string[];
  officialRefs: FbiseOfficialRef[];
}

export const FBISE_2026_27_SESSION_NOTE =
  '2026–27 Session Pattern: Follow the standard descriptive-heavy (20% MCQ / 80% Descriptive) pattern below. The 50% MCQ format is currently being piloted and is scheduled for full implementation from the 2027 First Annual Examination.';

export const FBISE_SUBJECT_FOCUS: Record<string, FbiseSubjectFocus> = {
  cs: {
    paperSplit:
      'Total 100 Marks (75 Theory + 25 Practical · 2h 40m Theory): Section A = 13 compulsory MCQs (13 marks, 20 min) · Section B = 14 short questions × 3 marks (42 marks) · Section C = 4 long questions × 5 marks (20 marks) · Separate Practical Lab = 25 marks.',
    paperBlueprint: {
      sessionNote: 'Standard 2026–27 pattern · 75 Theory + 25 Lab Practical',
      totalMarks: 100,
      theoryMarks: 75,
      practicalMarks: 25,
      durationLabel: '2h 40m Theory + Practical',
      recommendedMockMinutes: 45,
      mcqCount: 13,
      shortCount: 14,
      shortMarksEach: 3,
      longCount: 4,
      longMarksEach: 5,
      sections: [
        { section: 'A', questionType: 'Objective (MCQs)', details: '13 compulsory MCQs (20 min)', marks: '13' },
        { section: 'B', questionType: 'Short Questions', details: '14 questions (3 marks each)', marks: '42' },
        { section: 'C', questionType: 'Long Questions', details: '4 questions (5 marks each)', marks: '20' },
        { section: 'Practical', questionType: 'Lab Assessment', details: 'Separate practical exam (code/SQL/viva)', marks: '25' },
      ],
    },
    prescribedText: 'National Book Foundation (NBF) Computer Science HSSC-II + FBISE SLO Assessment Framework.',
    highYieldChapters: [
      'Unit 2 — Computational Thinking & Algorithms (flowcharts, dry-run trace tables, searching/sorting comparisons)',
      'Unit 3 — Programming Fundamentals & Databases (Python/OOP, 1NF/2NF/3NF, Primary vs Foreign Keys, SQL SELECT/WHERE/JOIN)',
      'Unit 4–6 — Data Analysis, IoT/Cloud, Security Controls (CIA triad, 2FA, symmetric vs asymmetric encryption, PECA)',
    ],
    examinerTraps: [
      'Writing code syntax without tracing variable states across loop iterations when asked for dry-run output.',
      'Confusing 2NF (removing partial dependency on composite keys) with 3NF (removing transitive non-key dependencies).',
      'Missing WHERE clauses or mixing GROUP BY vs HAVING / ORDER BY in SQL short questions.',
    ],
    presentationTips: [
      'Always include a small input → process → output trace table for algorithm & loop questions.',
      'For normalisation (1NF–3NF), show the unnormalised table splitting step by step with underlined primary keys.',
      'For 25-mark Practical Lab, practice clean SQL queries, trace tables, flowcharts & concise viva answers.',
    ],
    officialRefs: [
      { label: 'FBISE HSSC-II Syllabus & Past/Model Papers', url: 'https://www.fbise.edu.pk/syllabusHSSC-II.php', note: 'Verify current Computer Science & Entrepreneurship chapter weightage and lab rubrics.' },
      { label: 'FBISE Assessment Frameworks & Rubrics', url: 'https://www.fbise.edu.pk/curriculum_model_paper.php', note: 'Inspect SLO-aligned model question papers and marking scheme rubrics.' },
    ],
  },
  physics: {
    paperSplit:
      'Total 100 Marks (85 Theory + 15 Practical · 2h 35m Theory): Section A = 17 compulsory MCQs (17 marks, 25 min) · Section B = 14 short questions × 3 marks (42 marks) · Section C = 2 long questions × 13 marks (26 marks) · Separate Practical Lab = 15 marks.',
    paperBlueprint: {
      sessionNote: 'Standard 2026–27 pattern · 85 Theory + 15 Lab Practical',
      totalMarks: 100,
      theoryMarks: 85,
      practicalMarks: 15,
      durationLabel: '2h 35m Theory + Practical',
      recommendedMockMinutes: 45,
      mcqCount: 17,
      shortCount: 14,
      shortMarksEach: 3,
      longCount: 2,
      longMarksEach: 13,
      sections: [
        { section: 'A', questionType: 'Objective (MCQs)', details: '17 compulsory MCQs (25 min)', marks: '17' },
        { section: 'B', questionType: 'Short Questions', details: '14 questions (3 marks each)', marks: '42' },
        { section: 'C', questionType: 'Long Questions', details: '2 questions (13 marks each — derivation + numerical)', marks: '26' },
        { section: 'Practical', questionType: 'Lab Assessment', details: 'Separate practical exam (readings/graph/viva)', marks: '15' },
      ],
    },
    prescribedText: 'NBF / KPKTB Physics HSSC-II (FBISE Notification SLO Alignment) & Numerical Standards.',
    highYieldChapters: [
      'SHM & Waves (a = −ω²x, pendulum/spring T, Young’s double-slit & diffraction grating, Doppler shifts)',
      'Electrostatics, Current & Capacitors (V = kQ/r, C = εA/d, U = ½CV², Kirchhoff’s rules, Wheatstone bridge)',
      'EMI & Alternating Current (Faraday/Lenz’s laws, Transformers, RLC resonance & impedance phasors)',
      'Quantum & Nuclear Physics (Photoelectric equation, de Broglie, Mass–energy E = Δmc², Half-life decay curves)',
    ],
    examinerTraps: [
      'Forgetting to convert μF (10⁻⁶), mA (10⁻³), cm (10⁻²), or eV (1.6×10⁻¹⁹ J) to base SI units before substituting.',
      'Leaving out the negative sign in Lenz’s law / SHM restoring acceleration without explaining its physical meaning.',
      'Omitting final SI units in numerical answers — examiners routinely deduct 0.5–1 mark per numerical.',
    ],
    presentationTips: [
      'Use the 4-step numerical layout: Given Data (SI converted) → Required → Formula → Substitution & Answer with Unit.',
      'Section C carries 13 marks per question — pair clean derivations with labelled circuit/phasor/ray diagrams.',
      'For the 15-mark Practical, label graph axes with units and calculate slope from two distant points on the best-fit line.',
    ],
    officialRefs: [
      { label: 'FBISE Physics HSSC-II SLOs & Model Papers', url: 'https://www.fbise.edu.pk/curriculum_model_paper.php', note: 'Official numerical constant values, cognitive level splits (K/U/A), and practical rubrics.' },
      { label: 'FBISE Scheme of Studies & Notifications', url: 'https://www.fbise.edu.pk/syllabusHSSC-II.php', note: 'Confirm any reduced-syllabus or 85 Theory / 15 Practical rubrics.' },
    ],
  },
  math: {
    paperSplit:
      'Total 100 Marks (Theory only · 2h 35m + 25m MCQs · 20% MCQ / 80% Descriptive): Section A = 20 compulsory MCQs × 1 mark (20 marks) · Section B = 12 Short Response Questions × 4 marks (48 marks) · Section C = 4 Extended Response Questions × 8 marks (32 marks).',
    paperBlueprint: {
      sessionNote: '2026–27 Session · 20% MCQ / 80% Descriptive (Theory Only)',
      totalMarks: 100,
      theoryMarks: 100,
      practicalMarks: 0,
      durationLabel: '2h 35m + 25m MCQs',
      recommendedMockMinutes: 60,
      mcqCount: 20,
      shortCount: 12,
      shortMarksEach: 4,
      longCount: 4,
      longMarksEach: 8,
      sections: [
        { section: 'A', questionType: 'Objective (MCQs)', details: '20 compulsory MCQs (1 mark each · 25 min)', marks: '20' },
        { section: 'B', questionType: 'Short Response (SRQs)', details: '12 questions (4 marks each)', marks: '48' },
        { section: 'C', questionType: 'Extended Response (ERQs)', details: '4 questions (8 marks each)', marks: '32' },
      ],
    },
    prescribedText: 'NBF / PCTB Mathematics HSSC-II (Calculus, Analytical Geometry, Conics, Trig & Numerical Methods).',
    highYieldChapters: [
      'Limits, Continuity & Differentiation (first principles, Chain/Product/Quotient rules, maxima/minima & tangents)',
      'Integration & Differential Equations (substitution, by parts ILATE, partial fractions, area under curves, separable ODEs)',
      'Analytical Geometry & Conic Sections (point–line distance, circle tangent/normal, parabola/ellipse/hyperbola focus & eccentricity)',
      'Inverse Trig, Trig Equations & Numerical Methods (Bisection & Newton–Raphson iteration tables)',
    ],
    examinerTraps: [
      'Forgetting the constant of integration +C on indefinite integrals.',
      'Confusing principal value ranges of arcsin [−π/2, π/2] vs arccos [0, π], or writing 1/sin x instead of sin⁻¹ x.',
      'Applying differentiation quotient rule backwards (writing uv′ − u′v instead of u′v − uv′).',
      'Keeping calculator in Degrees during calculus/trig differentiation instead of Radians.',
    ],
    presentationTips: [
      'Each SRQ is worth 4 marks and each ERQ 8 marks — show every intermediate formula substitution rather than skipping algebra steps.',
      'For Numerical Methods (Newton–Raphson / Bisection), present iterations cleanly in a 4-column table to 4 decimal places.',
      'In definite integrals & differential equations, check initial conditions clearly and box the final simplified result.',
    ],
    officialRefs: [
      { label: 'FBISE Mathematics HSSC-II Assessment Framework', url: 'https://www.fbise.edu.pk/curriculum_model_paper.php', note: 'Review SRQ (4 marks) & ERQ (8 marks) expectations and theorem proofs.' },
      { label: 'FBISE HSSC-II Syllabus Portal', url: 'https://www.fbise.edu.pk/syllabusHSSC-II.php', note: 'Confirm non-programmable scientific calculator rules and curriculum notices.' },
    ],
  },
  english: {
    paperSplit:
      'Total 100 Marks (Theory only · 2026–27 Descriptive Pattern): Section A = 20 MCQs (20 marks · 25 min across Grammar, Vocab/Idioms, Figures of Speech & Elements of Fiction in The Pearl) · Section B = Short Written (~40 marks: summary, comprehension, poetry & fiction) · Section C = Extended Writing (Essay 12 marks + editing, prepositions, verbs, word formation & transitional devices ~28 marks).',
    paperBlueprint: {
      sessionNote: '2026–27 Descriptive Pattern · Theory Only',
      totalMarks: 100,
      theoryMarks: 100,
      practicalMarks: 0,
      durationLabel: '3 Hours (25m Obj + 2h 35m Subj)',
      recommendedMockMinutes: 45,
      mcqCount: 20,
      shortCount: 8,
      shortMarksEach: 5,
      longCount: 3,
      longMarksEach: 12,
      cognitiveSplit: 'MCQs: ~30% Knowledge · 50% Understanding · 20% Application (Grammar, Vocab, Figures of Speech & The Pearl)',
      sections: [
        { section: 'A', questionType: 'Objective (MCQs)', details: '20 MCQs (Grammar, Vocab, Figures of Speech & The Pearl · 25 min)', marks: '20' },
        { section: 'B', questionType: 'Short Written', details: 'Summary, comprehension, poetry & fiction questions', marks: '40' },
        { section: 'C', questionType: 'Extended Writing', details: 'Essay (12 marks) + Editing, Prepositions, Verbs, Word Formation & Transitions (~28 marks)', marks: '40' },
      ],
    },
    prescribedText: 'NBF English Compulsory HSSC-II (Prose, Poetry, Novel: The Pearl & Grammar/Composition Framework).',
    highYieldChapters: [
      'MCQs Breakdown — Grammar (tenses, agreement, prepositions) · Vocabulary (synonyms, antonyms, idioms) · Figures of Speech & The Pearl',
      'Novel: The Pearl (John Steinbeck) — Kino, Juana, Coyotito, greed vs dignity symbolism, Songs of Family & Evil',
      'Section B — Stanza Paraphrase, Prose Comprehension, Poem Figures (personification, simile, imagery, irony)',
      'Section C — Essay (12 marks), Passage Editing, Prepositions, Phrasal/Verb Forms, Word Formation & Transitional Devices',
    ],
    examinerTraps: [
      'Treating English MCQs as pure grammar drills while neglecting Vocabulary/Idioms, Poetic Devices & Fiction elements of The Pearl.',
      'Copying whole sentences directly from the comprehension/précis passage instead of paraphrasing concisely in third person.',
      'Leaving Section C Editing / Transitional Devices / Word Formation items unattempted or forgetting title in Summary/Précis.',
    ],
    presentationTips: [
      'Structure the 12-mark Essay cleanly: Hook & Thesis → 3 focused Topic-Sentence paragraphs with examples → Synthesis Conclusion.',
      'In Summary/Comprehension, target ~1/3 length in your own words with an accurate title.',
      'Notice the 30% K / 50% U / 20% A MCQ split — read sentence context clues carefully before picking synonyms or prepositions.',
    ],
    officialRefs: [
      { label: 'FBISE English HSSC-II Model Paper & Rubrics', url: 'https://www.fbise.edu.pk/curriculum_model_paper.php', note: 'Official SLO-based marking rubrics for Essay (12m), Editing, Précis & The Pearl fiction Qs.' },
      { label: 'FBISE HSSC-II English Syllabus', url: 'https://www.fbise.edu.pk/syllabusHSSC-II.php', note: 'Verify unseen passage & Section B/C marks distribution.' },
    ],
  },
  pakstudies: {
    paperSplit:
      'Total 50 Marks (Theory only · ~2 hours): Section A = 10 compulsory MCQs (10 marks) · Section B = 8 Short Questions × 3 marks (24 marks) · Section C = 2 Long/Analytical Questions × 8 marks (16 marks).',
    paperBlueprint: {
      sessionNote: 'Standard 50-Mark Compulsory Pattern · ~2 Hours',
      totalMarks: 50,
      theoryMarks: 50,
      practicalMarks: 0,
      durationLabel: '~2 Hours',
      recommendedMockMinutes: 30,
      mcqCount: 10,
      shortCount: 8,
      shortMarksEach: 3,
      longCount: 2,
      longMarksEach: 8,
      sections: [
        { section: 'A', questionType: 'Objective (MCQs)', details: '10 compulsory MCQs', marks: '10' },
        { section: 'B', questionType: 'Short Questions', details: '8 questions (3 marks each)', marks: '24' },
        { section: 'C', questionType: 'Long / Analytical', details: '2 questions (8 marks each)', marks: '16' },
      ],
    },
    prescribedText: 'NBF Pakistan Studies HSSC-II (Constitutional History, Physical & Human Geography, Economy & Foreign Relations).',
    highYieldChapters: [
      'Ch. 1–2 — Ideology, Initial Administrative/Refugee/Water Problems & Constitutional Milestones (1949–1973)',
      'Ch. 3–6 — Physical Regions, Glaciers/Dams, Forests & Conservation, Mineral/Energy Mix & Agriculture',
      'Ch. 9–12 — 1973 Constitution (Federalism, Fundamental Rights) & Foreign Policy (UN, OIC, SAARC, China)',
    ],
    examinerTraps: [
      'Writing vague paragraphs without specific dates, constitutional articles, treaties (e.g. 1960 IWT), or geographical names.',
      'Swapping Tarbela Dam (Indus) with Mangla Dam (Jhelum) or mixing Western vs Eastern Indus Treaty rivers.',
      'Under-developing the 2 × 8-mark Analytical Long Questions by listing bullets without historical cause-and-effect explanation.',
    ],
    presentationTips: [
      'Use 3 crisp factual sentences for every 3-mark Short Question (24 marks total) to save time for Section C.',
      'Each 8-mark Analytical Question should have 5–6 clear subheadings with exact dates (1940, 1949, 1956, 1960 IWT, 1962, 1973).',
      'End geography/resource answers with 3 practical sustainable development recommendations.',
    ],
    officialRefs: [
      { label: 'FBISE Pakistan Studies HSSC-II Syllabus', url: 'https://www.fbise.edu.pk/syllabusHSSC-II.php', note: 'Confirm 50-mark paper breakdown (10 + 24 + 16) and SLO scope.' },
      { label: 'FBISE Assessment Frameworks', url: 'https://www.fbise.edu.pk/curriculum_model_paper.php', note: 'Inspect sample 3-mark short & 8-mark analytical rubrics.' },
    ],
  },
  urdu: {
    paperSplit:
      'کل نمبر 100 (تحریری پرچہ · 2026–27 معیاری طرز): حصہ الف (معروضی) = 20 MCQs (20 نمبر · وقت 25 منٹ) · حصہ ب و ج (انشائی) = تفہیمِ عبارت، قواعد، خلاصہ، نظم/غزل و نثر کی تشریح اور مضمون۔',
    paperBlueprint: {
      sessionNote: '2026–27 معیاری انشائی طرز · کل 100 نمبر (تحریری)',
      totalMarks: 100,
      theoryMarks: 100,
      practicalMarks: 0,
      durationLabel: '3 گھنٹے (25 منٹ معروضی)',
      recommendedMockMinutes: 45,
      mcqCount: 20,
      shortCount: 8,
      shortMarksEach: 5,
      longCount: 3,
      longMarksEach: 12,
      sections: [
        { section: 'الف (A)', questionType: 'معروضی (MCQs)', details: '20 لازمی کثیر الانتخابی سوالات (وقت 25 منٹ)', marks: '20' },
        { section: 'ب و ج (B & C)', questionType: 'مختصر و تفصیلی انشائی', details: 'تفہیم، قواعد، خلاصہ، نثر و نظم/غزل کی تشریح اور مضمون', marks: '80' },
      ],
    },
    prescribedText: 'نیشنل بک فاؤنڈیشن (NBF) اردو لازمی برائے جماعت بارہویں (حصہ نثر، نظم، غزل اور قواعد و انشا)۔',
    highYieldChapters: [
      'حصۂ نثر — اقتباس کی تشریح (مصنف و سبق کا نام، سیاق و سباق، آسان مفہوم اور ادبی حسن) اور اسباق کا خلاصہ',
      'حصۂ نظم و غزل — تشریحِ اشعار (شاعر کا نام، مرکزی خیال، صنعتیں: تشبیہ، استعارہ، تلمیح، قافیہ و ردیف)',
      'تفہیم، قواعد و انشا — محاورات، رموزِ اوقاف، مضمون نویسی اور ناول کے کردار و پلاٹ',
    ],
    examinerTraps: [
      'اشعار یا اقتباس کی تشریح میں سبق/شاعر کا درست حوالہ اور سیاق و سباق چھوڑ دینا۔',
      'نظم کے خلاصے یا مرکزی خیال میں غیر ضروری طوالت — مرکزی خیال عموماً 4 تا 6 مربوط سطور میں واضح ہونا چاہیے۔',
      'غزل کے ہر شعر کا الگ الگ مفہوم بیان کرنے کے بجائے سب کو یکجا کر دینا (غزل کا ہر شعر عموماً ایک مستقل اکائی ہوتا ہے)۔',
    ],
    presentationTips: [
      'ہر تشریح سے پہلے الگ عنوان لکھیں: حوالۂ شاعر/مصنف، سیاق و سباق، مشکل الفاظ کے معانی، اور پھر تشریح۔',
      'املا اور رموزِ اوقاف (سکتہ، وقفہ، ختمہ، واوین) کا خاص خیال رکھیں؛ صاف خوش خطی نمبروں پر گہرا اثر ڈالتی ہے۔',
      'مضمون میں متعلقہ قرآنی آیت، حدیث یا دو موزوں اشعار شامل کرنے سے تحریر مؤثر ہو جاتی ہے۔',
    ],
    officialRefs: [
      { label: 'FBISE Urdu HSSC-II Syllabus & Model Papers', url: 'https://www.fbise.edu.pk/syllabusHSSC-II.php', note: 'مقررہ نثری اسباق، نظموں، غزلیات اور 100 نمبروں کے پرچے کی تقسیم کی تصدیق کریں۔' },
      { label: 'FBISE Assessment Rubrics', url: 'https://www.fbise.edu.pk/curriculum_model_paper.php', note: 'تشریح، خلاصہ، تفہیم اور مضمون کے نمبروں کی تقسیم دیکھیں۔' },
    ],
  },
  tarjuma: {
    paperSplit:
      'کل نمبر 50 (تحریری پرچہ · وقت تقریباً 2 گھنٹے): حصہ الف = 10 لازمی MCQs (10 نمبر) · حصہ ب = 8 مختصر سوالات میں سے 6 (24 نمبر) · حصہ ج = 3 تفصیلی سوالات میں سے 2 × 8 نمبر (16 نمبر)۔',
    paperBlueprint: {
      sessionNote: 'معیاری 50 نمبر اسلامی تعلیم / ترجمۃ القرآن پرچہ · تقریباً 2 گھنٹے',
      totalMarks: 50,
      theoryMarks: 50,
      practicalMarks: 0,
      durationLabel: 'تقریباً 2 گھنٹے',
      recommendedMockMinutes: 30,
      mcqCount: 10,
      shortCount: 8,
      shortAttemptCount: 6,
      shortMarksEach: 4,
      longCount: 3,
      longAttemptCount: 2,
      longMarksEach: 8,
      sections: [
        { section: 'A', questionType: 'معروضی (MCQs)', details: '10 لازمی کثیر الانتخابی سوالات', marks: '10' },
        { section: 'B', questionType: 'مختصر سوالات', details: '8 میں سے کوئی سے 6 سوالات (مجموعی 24 نمبر)', marks: '24' },
        { section: 'C', questionType: 'تفصیلی سوالات', details: '3 میں سے کوئی سے 2 سوالات (ہر سوال 8 نمبر)', marks: '16' },
      ],
    },
    prescribedText: 'نیشنل بک فاؤنڈیشن / فیڈرل بورڈ ترجمۃ القرآن المجید / اسلامی تعلیم برائے جماعت بارہویں (منتخب مدنی سورتیں و مقررہ آیات)۔',
    highYieldChapters: [
      'سورتوں کا اجمالی تعارف، وجہِ تسمیہ اور مرکزی مضامین (النساء، المائدہ، النور، الاحزاب، الحجرات)',
      'اخلاقی و معاشرتی احکام (المائدہ: وفاءِ عہد و عدل، النور: پاک دامنی و استئذان، الحجرات: غیبت، تجسس، بدگمانی اور تقویٰ)',
      'منتخب قرآنی الفاظ کے درست معانی اور مقررہ آیات کا بامحاورہ ترجمہ (کتاب و استاد کی فہرست کے مطابق)',
    ],
    examinerTraps: [
      'لفظی ترجمہ اتنا خشک لکھنا کہ اردو جملے کا ربط ٹوٹ جائے، یا مفہوم سے ہٹ کر اپنی طرف سے لمبی تفسیر شامل کر دینا۔',
      'سورتوں کے مکی/مدنی ہونے، رکوع/آیات اور وجہِ تسمیہ کو آپس میں گڈمڈ کر دینا۔',
    ],
    presentationTips: [
      'عربی الفاظ کے معانی میں درست صیغہ اور زمانہ (ماضی/مضارع/امر/جمع) مدنظر رکھیں۔',
      '8 نمبر کے تفصیلی سوال (Section C) میں تعارف، مرکزی مضامین اور عملی پیغام الگ عنوانات کے ساتھ لکھیں۔',
    ],
    officialRefs: [
      { label: 'FBISE Tarjuma-tul-Quran HSSC-II Framework', url: 'https://www.fbise.edu.pk/syllabusHSSC-II.php', note: 'مقررہ سورتوں، آیاتِ ترجمہ اور الفاظ معانی کی سرکاری فہرست سے تصدیق کریں۔' },
      { label: 'FBISE Model Papers & Marking Scheme', url: 'https://www.fbise.edu.pk/curriculum_model_paper.php', note: '50 نمبروں کے پرچے (10 + 24 + 16) کے معروضی و انشائی حصوں کی جانچ کریں۔' },
    ],
  },
};
