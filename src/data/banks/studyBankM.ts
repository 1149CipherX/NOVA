// NOVA v11.49 HSSC-II High-Yield Board Practice Bank M (FBISE Exam Point of View).
// Original supplementary practice, not official FBISE/NBF questions or marking schemes.
// Confirm exact syllabus scope against current FBISE assessment frameworks and teacher guidance.
// Tarjuma items focus on safe syllabus/composition literacy; they do not provide verse translations or religious rulings.
import type { Mcq } from '../subjects/study';
import type { BankEntry } from './studyBankA';

const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

export const BANK_M: Record<string, BankEntry> = {
  cs: {
    mcqs: [
      m('Which database constraint guarantees that every foreign-key value in a child table either matches an existing primary key in the parent table or is NULL?', ['Check constraint', 'Referential integrity constraint', 'Unique index rule', 'Default value trigger'], 1, 'Referential integrity prevents orphan child records by keeping foreign-key links consistent with parent primary keys.'),
      m('In Python, what is the output of slicing text = "FBISE2026" with text[0:5]?', ['FBISE2', 'BISE2', 'FBISE', 'ISE20'], 2, 'Python slice start:stop includes index 0 through stop − 1 (indices 0, 1, 2, 3, 4), producing "FBISE".'),
      m('Which network device reads MAC addresses at the Data Link Layer to forward frames only out of the destination port?', ['Repeater', 'Passive hub', 'Network switch', 'Analog modem'], 2, 'Switches maintain a MAC address table to send Ethernet frames only to the intended port instead of flooding all ports.'),
      m('What is the main advantage of indexing a frequently queried non-key column in a large relational table?', ['It shrinks the hard disk size of every row', 'It speeds up SELECT lookups without scanning every row sequentially', 'It automatically converts the table into 3NF', 'It removes all duplicate values across unrelated tables'], 1, 'Indexes create ordered lookup structures so queries locate matching rows far faster than a full table scan, though inserts/updates pay maintenance cost.'),
      m('Why is parameterized SQL recommended over concatenating raw user input strings into query text?', ['It prevents SQL injection by separating SQL structure from data values', 'It eliminates the need for primary keys', 'It allows unauthenticated access to backup files', 'It converts floating-point values into integers'], 0, 'Parameterized queries treat user input strictly as bound data rather than executable SQL syntax.'),
    ],
    shortQ: [
      'State two practical differences between primary key and candidate key in a relational database table.',
      'Write a Python function count_vowels(s) that returns the count of vowels in a string ignoring letter case.',
    ],
    longQ: [
      'Design a small Library Management relational schema (Book, Member, Loan) up to 3NF, list primary/foreign keys, and write three SQL queries using JOIN, WHERE, and ORDER BY.',
    ],
  },
  physics: {
    mcqs: [
      m('According to Gauss’s law, the total electric flux emerging from a closed surface depends solely on:', ['The radius and shape of the Gaussian surface', 'The net electric charge enclosed inside the surface', 'External charges placed far outside the surface', 'The surface colour and roughness'], 1, 'Gauss’s law states Φₑ = Q_enclosed / ε₀; only enclosed net charge and permittivity determine total flux.'),
      m('Which physical quantity remains invariant (unchanged) when monochromatic light refracts from air into glass?', ['Wavelength', 'Speed of propagation', 'Frequency', 'Ray angle with the normal'], 2, 'Frequency is fixed by the source; speed and wavelength both decrease inside the denser medium while ν stays constant.'),
      m('In the photoelectric effect, increasing the intensity of monochromatic radiation above threshold frequency directly increases:', ['Maximum kinetic energy of emitted electrons', 'Stopping potential required', 'The photoelectric current (number of electrons per second)', 'Work function of the emitter plate'], 2, 'Higher intensity delivers more photons per second, ejecting more photoelectrons per second without changing individual photon energy hf.'),
      m('A transformer steps down 240 V AC to 12 V AC. If the primary coil has 1,000 turns (ideal core), how many turns does the secondary have?', ['50 turns', '200 turns', '20,000 turns', '120 turns'], 0, 'Using V_s / V_p = N_s / N_p gives N_s = 1000 × (12 / 240) = 50 turns.'),
      m('What happens to the terminal potential difference V_t of a cell (with internal resistance r) when a larger current I is drawn?', ['V_t increases linearly above EMF', 'V_t = E − Ir decreases as I rises', 'V_t stays strictly equal to E regardless of I', 'Internal resistance r becomes negative'], 1, 'As load current I increases, internal potential drop Ir rises, so terminal voltage V_t = E − Ir falls.'),
    ],
    shortQ: [
      'Define work function and threshold frequency for a metallic surface, and write Einstein’s photoelectric equation.',
      'Distinguish between diamagnetic, paramagnetic, and ferromagnetic materials using one concise property and example each.',
    ],
    longQ: [
      'State Ampere’s circuital law and apply it to derive the magnetic flux density B inside a long current-carrying solenoid; list two practical devices using solenoids.',
    ],
  },
  math: {
    mcqs: [
      m('What is the derivative of f(x) = ln(3x + 2) with respect to x?', ['1 / (3x + 2)', '3 / (3x + 2)', '3 ln(3x + 2)', '1 / 3'], 1, 'By the chain rule, d/dx[ln(u)] = u′/u = 3 / (3x + 2).'),
      m('Evaluate the definite integral ∫₀² 3x² dx:', ['6', '8', '12', '4'], 1, 'An antiderivative of 3x² is x³; evaluating x³ from 0 to 2 yields 2³ − 0³ = 8.'),
      m('What is the radius of the circle x² + y² − 6x + 4y − 12 = 0?', ['5', '√12', '7', '25'], 0, 'With g = −3, f = 2, c = −12, r = √(g² + f² − c) = √(9 + 4 + 12) = √25 = 5.'),
      m('If vectors u = 2i − j + 2k and v = i + 4j + k are compared, what is their dot product u · v?', ['4', '0', '−2', '6'], 1, 'u · v = (2)(1) + (−1)(4) + (2)(1) = 2 − 4 + 2 = 0, so u and v are perpendicular.'),
      m('For what value(s) of k is the 2×2 matrix [[k, 3], [4, 6]] singular (non-invertible)?', ['k = 2', 'k = 12', 'k = −2', 'k = 18'], 0, 'A matrix is singular when determinant ad − bc = 0: 6k − 12 = 0 gives k = 2.'),
    ],
    shortQ: [
      'Find the equation of the tangent line to the curve y = x³ − 4x at the point (2, 0).',
      'Check whether the lines 3x − 2y + 5 = 0 and 4x + 6y − 7 = 0 are parallel, perpendicular, or neither, justifying via slopes.',
    ],
    longQ: [
      'Find all local maxima, local minima, and inflection points of f(x) = x³ − 6x² + 9x + 1 using the first and second derivative tests.',
    ],
  },
  english: {
    mcqs: [
      m('In formal paragraph writing, which sentence states the central claim of that single body paragraph?', ['Concluding anecdote', 'Topic sentence', 'Bibliographic citation', 'Salutation'], 1, 'A topic sentence opens or anchors a paragraph by announcing its unifying idea before supporting evidence.'),
      m('Choose the sentence that correctly fixes a comma splice between two independent clauses:', ['The lab closed early, we finished the titration next morning.', 'The lab closed early; therefore, we finished the titration next morning.', 'The lab closed early therefore we finished next morning.', 'The lab, closed early we finished the titration next morning.'], 1, 'Joining two independent clauses with a semicolon before a conjunctive adverb and a comma avoids a comma splice.'),
      m('When paraphrasing a source text for a comprehension summary, which practice is mandatory?', ['Replace only two adjectives with synonyms while keeping sentence structure identical', 'Restate the original idea accurately in fresh wording while preserving meaning without personal opinion', 'Add extra statistics not present in the passage', 'Copy the opening sentence verbatim without attribution'], 1, 'Effective summary/paraphrasing uses original sentence structure and diction to convey the passage objectively.'),
      m('Which cohesive device best signals a contrast between two empirical observations in an essay?', ['Consequently', 'Furthermore', 'Conversely', 'Specifically'], 2, 'Conversely marks direct contrast, whereas consequently shows result and furthermore adds supporting points.'),
      m('In reported speech, how does “She said, ‘I am revising chemistry today.’” shift with a past reporting verb?', ['She said that she is revising chemistry today.', 'She said that she was revising chemistry that day.', 'She asked if she revised chemistry tomorrow.', 'She said that I was revising chemistry today.'], 1, 'Past reporting verbs backshift present continuous (“am revising”) to past continuous (“was revising”) and “today” to “that day”.'),
    ],
    shortQ: [
      'Define “coherence” and “cohesion” in formal composition, giving two transitional markers for each relationship (addition and contrast).',
      'Rewrite a short noisy announcement paragraph in tight, formal precis style (reducing word count by at least half while keeping key facts).',
    ],
    longQ: [
      'Draft a formal application/letter to a municipal authority proposing shaded solar study benches and safe pedestrian crossings near an examination centre, following standard HSSC formatting.',
    ],
  },
  urdu: {
    mcqs: [
      m('اردو شاعری میں جس غزل یا نظم کے تمام اشعار ہم وزن اور ہم قافیہ ہوں مگر ردیف نہ رکھتے ہوں، اُسے کیا کہتے ہیں؟', ['مقطع', 'غیر مردف غزل', 'مسدس', 'مرثیہ'], 1, 'ردیف کی پابندی ضروری نہیں؛ جس غزل میں قافیہ ہو مگر ردیف نہ ہو وہ غیر مردف غزل کہلاتی ہے۔'),
      m('نثر میں وہ مختصر ادبی تحریر جو کسی شخص کی ظاہری و باطنی شخصیت کو دلکش مگر متوازن انداز میں پیش کرے، کیا کہلاتی ہے؟', ['آپ بیتی', 'خاکہ نگاری', 'رپورتاژ', 'مکتوب نگاری'], 1, 'خاکہ نگاری میں کسی حقیقی شخصیت کے نمایاں اوصاف، عادات اور کردار کو مختصر اور مؤثر انداز میں بیان کیا جاتا ہے۔'),
      m('عبارت میں استعارہ اور تشبیہ کا بنیادی فرق کون سا ہے؟', ['تشبیہ میں دو چیزوں کو مشابہ ٹھہراتے ہیں جبکہ استعارے میں ایک شے کو بعینہ دوسری قرار دے دیا جاتا ہے', 'تشبیہ صرف نثر میں آتی ہے اور استعارہ صرف مثنوی میں', 'استعارے میں حروفِ تشبیہ جیسے “کی طرح” کا استعمال لازمی ہے', 'دونوں الفاظ بالکل مترادف ہیں'], 0, 'تشبیہ میں “طرح/جیسا/مانند” کے ذریعے مشابہت دکھائی جاتی ہے، جبکہ استعارے میں مشبہ کو مشبہ بہ کا نام ہی دے دیا جاتا ہے۔'),
      m('غزل کے آخری شعر کو جس میں شاعر اپنا تخلص استعمال کرے، اصطلاح میں کیا کہا جاتا ہے؟', ['مطلع', 'ردیف', 'مقطع', 'تضمین'], 2, 'مطلع غزل کا پہلا ہم قافیہ و ہم ردیف شعر ہوتا ہے، جبکہ تخلص والا آخری شعر مقطع کہلاتا ہے۔'),
      m('امتحانی تلخیص نگاری میں سب سے اہم اصول کون سا ہے؟', ['اپنی طرف سے نیا مشورہ شامل کرنا', 'اصل عبارت کا مرکزی مفہوم محفوظ رکھتے ہوئے الفاظ کو تقریباً ایک تہائی تک سمیٹنا', 'ہر جملے کے آخر میں شعر کا اضافہ کرنا', 'پیراگراف کے صرف پہلے اور آخری جملے نقل کرنا'], 1, 'تلخیص کا مقصد اصل اقتباس کے بنیادی نکات کو اپنے سادہ الفاظ میں تقریباً ایک تہائی حجم میں پیش کرنا ہے۔'),
    ],
    shortQ: [
      'غزل کے مطلع، حُسنِ مطلع اور مقطع میں مختصر مثال کے ساتھ فرق بیان کیجیے۔',
      'امتحانی پرچے میں “سیاق و سباق کے ساتھ تشریح” لکھتے وقت کن چار نکات کی ترتیب ضروری ہوتی ہے؟',
    ],
    longQ: [
      'ایک مثالی امتحانی مضمون کے تین حصوں (تمہید، نفسِ مضمون، اختتامیہ) کی ساخت بیان کرتے ہوئے “وقت کی پابندی اور تعلیمی کامیابی” پر جامع مضمون کا خاکہ تحریر کیجیے۔',
    ],
  },
  pakstudies: {
    mcqs: [
      m('Why did the 1940 Lahore Resolution hold foundational importance in South Asian constitutional history?', ['It abolished provincial legislatures across India', 'It formally demanded independent Muslim-majority states in north-western and eastern zones', 'It merged the Muslim League with the Cabinet Mission plan', 'It established the Radcliffe Boundary Commission in 1940'], 1, 'Passed on 23 March 1940, the Lahore Resolution articulated the constitutional demand for separate Muslim-majority homelands.'),
      m('Under the 1973 Constitution of Pakistan, which house represents all federating units (provinces and capital) equally?', ['National Assembly', 'Provincial Assembly', 'Senate', 'Federal Shariat Court'], 2, 'The Senate (Upper House) provides equal representation to provinces regardless of population size to safeguard federalism.'),
      m('Which river system agreement, brokered in 1960, allocated the three western rivers (Indus, Jhelum, Chenab) primarily to Pakistan?', ['Simla Accord', 'Indus Waters Treaty', 'Tashkent Declaration', 'Karachi Ceasefire Agreement'], 1, 'The Indus Waters Treaty (1960) divided eastern rivers (Ravi, Beas, Sutlej) and western rivers (Indus, Jhelum, Chenab) to manage water sharing.'),
      m('Which principle in Pakistan’s Principles of Policy promotes balanced socio-economic development across less-developed regions?', ['Concentrating all industry in a single coastal port', 'Removing economic disparities between provinces and rural-urban areas', 'Suspending local government councils indefinitely', 'Ending agricultural irrigation projects'], 1, 'Constitutional Principles of Policy direct the state to promote social justice and reduce regional economic disparities.'),
      m('In foreign-policy analysis, Pakistan’s long-standing diplomatic emphasis on UN Charter principles prioritises:', ['Unilateral border changes', 'Sovereign equality, peaceful dispute settlement, and non-interference', 'Elimination of bilateral trade treaties', 'Withdrawal from multilateral peacekeeping'], 1, 'Pakistan emphasises sovereign equality, self-determination, and peaceful conflict resolution under UN Charter norms.'),
    ],
    shortQ: [
      'State two administrative problems faced by Pakistan immediately after August 1947 (e.g. refugee rehabilitation, asset division).',
      'Give two reasons why regional connectivity corridors and agricultural modernisation are crucial to Pakistan’s economy.',
    ],
    longQ: [
      'Outline the major Islamic and federal features of the 1973 Constitution of Pakistan and explain how parliamentary oversight operates through both Houses.',
    ],
  },
  tarjuma: {
    mcqs: [
      m('ترجمۃ القرآن کے امتحانی پرچے میں “سیاق و سباق” سمجھنے کا سب سے بڑا فائدہ کیا ہوتا ہے؟', ['صرف عربی اعراب یاد ہو جاتے ہیں', 'آیت کا مرکزی مضمون، مخاطب اور صحیح مفہوم واضح ہو جاتا ہے', 'لفظی معنی لکھنے کی ضرورت نہیں رہتی', 'سورۃ کا ترتیب نمبر بدل جاتا ہے'], 1, 'سیاق و سباق جاننے سے آیت کا پس منظر اور باہم ربط واضح ہوتا ہے جس سے مفہوم درست طور پر بیان کیا جا سکتا ہے۔'),
      m('امتحان میں کسی سورت کا “مرکزی مضمون” لکھتے وقت کون سا انداز سب سے بہتر شمار ہوتا ہے؟', ['سورت کے تمام احکام کو بے ترتیب فہرست میں لکھ دینا', 'سورت کے مجموعی پیغام اور اہم موضوعات کو مختصر، منظم اور واضح نکات میں بیان کرنا', 'صرف پہلے دو الفاظ کا ترجمہ نقل کرنا', 'موضوع سے ہٹ کر عمومی واقعات شامل کرنا'], 1, 'مرکزی مضمون میں سورت کے اصل ہدف اور نمایاں تعلیمات کو مربوط اور جامع انداز میں بیان کیا جاتا ہے۔'),
      m('تلاوت اور ترجمے کی مشق میں رموزِ اوقاف (مثلاً م، ط، ج، لا) پر توجہ کیوں ضروری ہے؟', ['تاکہ صحیح جگہ ٹھہراؤ اور ابتدا ہو اور عبارت کا مفہوم نہ بدلے', 'تاکہ قاری ہر لفظ پر رک جائے', 'یہ صرف خطاطی کی سجاوٹ کے لیے ہوتے ہیں', 'ان کا تعلق صرف ریاضی کی علامات سے ہے'], 0, 'درست وقف و ابتدا سے تلاوت میں جملوں کی معنوی حدود برقرار رہتی ہیں اور غلط معنی پیدا نہیں ہوتا۔'),
      m('قرآنی الفاظ کے معانی یاد کرنے کے لیے کون سا امتحانی طریقہ زیادہ پائیدار ثابت ہوتا ہے؟', ['بغیر سمجھے الٹی ترتیب میں رٹنا', 'مقررہ آیات کے ہم مادہ اور متکرر الفاظ کو جملے میں دیکھ کر دہرانا', 'صرف آخری حرف یاد رکھنا', 'ہر لفظ کا اندازے سے معنی گھڑ لینا'], 1, 'متکرر قرآنی الفاظ کو آیت کے سیاق میں دہرانے سے لفظی معنی اور بامحاورہ ترجمہ دونوں مضبوط ہوتے ہیں۔'),
      m('سبق کے اختتام پر دیے گئے “حاصلِ مطالعہ” (Learning Outcomes) طلبہ کی کس طرح مدد کرتے ہیں؟', ['یہ صرف مصنف کا تعارف بیان کرتے ہیں', 'یہ واضح کرتے ہیں کہ طالب علم کو تلاوت، الفاظِ معنی، ترجمہ اور سوالات میں کیا مہارت حاصل کرنی ہے', 'یہ امتحان میں نقل کی اجازت دیتے ہیں', 'یہ نصاب کی آیات کم کر دیتے ہیں'], 1, 'حاصلِ مطالعہ سے طالب علم خود جانچ سکتا ہے کہ اس نے مقررہ سورت کے تمام علمی و امتحانی پہلو تیار کر لیے ہیں یا نہیں۔'),
    ],
    shortQ: [
      'ترجمۃ القرآن کی تیاری میں “لفظی ترجمہ” اور “بامحاورہ ترجمہ” کے درمیان عملی فرق دو جملوں میں واضح کیجیے۔',
      'کسی مقررہ سورت کی امتحانی دہرائی کے لیے تین مرحلوں پر مشتمل ایک مختصر مطالعہ جاتی ترتیب تحریر کیجیے۔',
    ],
    longQ: [
      'قرآنِ مجید کی تلاوت و ترجمہ پڑھتے وقت ادب، تلفظ، الفاظ کے معانی اور سورت کے مرکزی مضمون کے باہمی ربط پر ایک جامع امتحانی رہنما نوٹ تحریر کیجیے۔',
    ],
  },
};
