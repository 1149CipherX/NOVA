// NOVA v2.6 — expanded HSSC-II practice bank.
// Original supplementary practice material; not official FBISE past-paper content.
// Check exact chapter scope and terminology against the student's current NBF edition,
// teacher-issued SLO list and the latest FBISE model paper.
import type { Mcq } from '../subjects/study';
import type { BankEntry } from './studyBankA';
const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

export const BANK_E: Record<string, BankEntry> = {
  cs: {
    mcqs: [
      m('Which search method repeatedly halves a sorted search interval?', ['Linear search', 'Binary search', 'Depth-first search', 'Bubble sort'], 1, 'Binary search compares the middle item and discards half the remaining interval each step. The data must be sorted.'),
      m('What is the main purpose of database normalization?', ['Increase duplicate records', 'Reduce redundancy and update anomalies', 'Encrypt every column', 'Sort all rows permanently'], 1, 'Normalization organises relations to reduce unnecessary duplication and insertion, update and deletion anomalies.'),
      m('A function that calls itself is using:', ['Iteration only', 'Recursion', 'Compilation', 'Encryption'], 1, 'A recursive function calls itself and must have a base case that stops further calls.'),
      m('In SQL, which clause filters groups after GROUP BY?', ['WHERE', 'ORDER BY', 'HAVING', 'VALUES'], 2, 'WHERE filters rows before grouping; HAVING filters groups after aggregate calculations.'),
      m('If an algorithm examines each item once in a list of n items, its time complexity is commonly:', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 2, 'A single pass performs work proportional to the number of items, giving linear time O(n).'),
    ],
    shortQ: [
      'Explain why binary search requires sorted data. Trace its first two comparisons on a small sorted list of your choice.',
      'Define database normalization and describe one update anomaly it helps prevent.',
      'What is a recursive function? Explain the roles of its base case and recursive case.',
      'Differentiate WHERE and HAVING in SQL, using a grouped query as an example.',
    ],
    longQ: [
      'Compare linear and binary search in terms of preconditions, method and time complexity. Demonstrate both on the same list.',
      'Design a normalized database for students, courses and enrolments. Identify primary keys, foreign keys and the relationships between tables.',
    ],
    extraPoints: {
      1: ['Binary search outline: set low and high bounds; inspect the middle item; if it is not the target, keep only the half that can contain it; stop when found or the interval is empty.', 'Complexity reminder: O(1) is constant, O(log n) grows slowly, O(n) is linear and O(n²) often comes from two nested full passes. State the assumptions behind a complexity claim.'],
      3: ['Normalization exam structure: identify repeating groups, choose a key, explain functional dependencies, then show how decomposition reduces duplication while preserving relationships.', 'SQL order-of-work idea: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY. This logical order helps explain aggregate queries.'],
    },
  },
  physics: {
    mcqs: [
      m('At the equilibrium position in ideal simple harmonic motion, the speed is:', ['Zero', 'Maximum', 'Always negative', 'Equal to acceleration'], 1, 'At equilibrium displacement and acceleration are zero, while kinetic energy and speed are maximum.'),
      m('For an ideal transformer, the ratio of secondary to primary voltage equals:', ['The inverse turns ratio', 'The secondary-to-primary turns ratio', 'The current ratio only', 'The resistance ratio'], 1, 'For an ideal transformer, Vs/Vp = Ns/Np.'),
      m('The threshold frequency in the photoelectric effect is the minimum frequency needed to:', ['Heat the metal', 'Eject electrons from the surface', 'Create a magnetic field', 'Produce X-rays'], 1, 'Below threshold frequency, photons do not have enough energy to overcome the work function.'),
      m('The SI unit of capacitance is:', ['Weber', 'Farad', 'Tesla', 'Henry'], 1, 'Capacitance is charge per potential difference; one farad equals one coulomb per volt.'),
      m('When two coherent waves meet in phase, the resulting interference is:', ['Destructive', 'Constructive', 'Random', 'Always zero'], 1, 'In-phase waves have a path difference equal to an integer multiple of wavelength and reinforce.'),
    ],
    shortQ: [
      'Explain why speed is maximum and acceleration is zero at the equilibrium position in ideal SHM.',
      'State the transformer turns-ratio relation and explain why a transformer requires changing magnetic flux.',
      'Define work function and threshold frequency in the photoelectric effect.',
      'Distinguish constructive and destructive interference using path difference.',
    ],
    longQ: [
      'Describe the energy changes during one complete cycle of a mass-spring oscillator and relate them to displacement, speed and acceleration.',
      'Explain the photoelectric effect and discuss how changing light intensity and frequency affect emission, using the photon model.',
    ],
    extraPoints: {
      2: ['SHM energy exchange: at an extreme, displacement and potential energy are maximum and speed is zero; at equilibrium, speed and kinetic energy are maximum.', 'For SHM, a = −ω²x. The minus sign means acceleration is directed toward equilibrium, not that acceleration is always negative.'],
      5: ['Transformer principle: alternating primary current produces changing magnetic flux in the core; this changing flux induces an emf in the secondary coil.', 'Photoelectric observations: emission requires threshold frequency; increasing frequency above threshold raises maximum electron kinetic energy, while increasing intensity mainly raises the number of emitted electrons.'],
    },
  },
  math: {
    mcqs: [
      m('The derivative of x² with respect to x is:', ['x', '2x', 'x³/3', '2'], 1, 'Apply the power rule: d(xⁿ)/dx = nxⁿ⁻¹.'),
      m('An antiderivative of 3x² is:', ['6x', 'x³ + C', '3x³ + C', 'x² + C'], 1, 'Integrating 3x² gives x³ + C; the constant of integration is required.'),
      m('The magnitude of vector (3, 4) is:', ['5', '7', '12', '25'], 0, 'Magnitude = √(3² + 4²) = √25 = 5.'),
      m('The principal argument of the complex number 1 + i is:', ['0', 'π/4', 'π/2', 'π'], 1, 'The point (1,1) lies in the first quadrant and tan θ = 1, so θ = π/4.'),
      m('If P(A) = 0.6 and conditional probability P(B|A) = 0.5, what is P(A ∩ B)?', ['0.1', '0.3', '0.8', '1.1'], 1, 'By the general multiplication rule, P(A ∩ B) = P(A) · P(B|A) = 0.6 × 0.5 = 0.3.'),
    ],
    shortQ: [
      'Differentiate y = 4x³ − 5x + 2 using the power rule.',
      'Evaluate the indefinite integral of 6x − 4 and include the constant of integration.',
      'Find the magnitude and direction angle of vector (3, 4).',
      'Explain the difference between mutually exclusive and independent events.',
    ],
    longQ: [
      'Use differentiation to find and classify the stationary point of a suitable quadratic function. Show the derivative and second-derivative tests.',
      'Solve a probability problem involving two independent events, clearly stating the multiplication rule and interpreting the result.',
    ],
    extraPoints: {
      0: ['Power rule: bring the exponent down as a coefficient, then reduce the exponent by one. For a constant multiple, keep the constant as a factor.', 'For an indefinite integral, increase the power by one and divide by the new power; always add + C.'],
      4: ['Vector components: for v = (a,b), |v| = √(a²+b²). The direction angle is measured from the positive x-axis and must be placed in the correct quadrant.', 'Probability language matters: mutually exclusive events cannot occur together; independent events do not affect each other’s probabilities. These are different properties.'],
    },
  },
  english: {
    mcqs: [
      m('Choose the grammatically correct sentence:', ['Neither of the answers are correct.', 'Neither of the answers is correct.', 'Neither answers is correct.', 'Neither of answer are correct.'], 1, 'Neither is conventionally treated as singular in formal examination grammar.'),
      m('A sentence that gives a command or request is:', ['Declarative', 'Interrogative', 'Imperative', 'Exclamatory'], 2, 'Imperative sentences express commands, instructions, requests or advice.'),
      m('The word “meticulous” most nearly means:', ['Careless', 'Very careful and precise', 'Extremely loud', 'Uncertain'], 1, 'Meticulous describes great attention to detail.'),
      m('In a formal report, the findings section should mainly present:', ['Unsupported personal opinions', 'Relevant observations and evidence', 'A fictional story', 'Only greetings'], 1, 'Findings report what was observed or established; interpretation and recommendations should be clearly distinguished.'),
      m('The literary device that gives human qualities to non-human things is:', ['Personification', 'Alliteration', 'Hyperbole', 'Onomatopoeia'], 0, 'Personification attributes human actions or qualities to non-human subjects.'),
    ],
    shortQ: [
      'Rewrite a short informal message as a concise, polite formal email, preserving its purpose.',
      'Explain the difference between a topic sentence and supporting evidence in a paragraph.',
      'Identify personification and imagery in a short passage of your own choice and explain their effects.',
      'Write a 100–120 word objective summary without adding your personal opinion.',
    ],
    longQ: [
      'Write a formal report on a school event with a title, purpose, findings, conclusion and practical recommendations.',
      'Write an argumentative essay on responsible use of digital technology, presenting a clear thesis, evidence, counterargument and conclusion.',
    ],
  },
  pakstudies: {
    mcqs: [
      m('The Constitution of 1973 establishes Pakistan as a:', ['Presidential one-party state', 'Federal parliamentary republic', 'Confederation of provinces', 'Absolute monarchy'], 1, 'The 1973 Constitution provides a federal parliamentary constitutional framework.'),
      m('The Indus Waters Treaty between Pakistan and India was signed in:', ['1947', '1956', '1960', '1973'], 2, 'The treaty was signed in 1960 with the World Bank playing a facilitating role.'),
      m('Which factor most directly supports irrigation in the Indus Basin?', ['Glaciers and river flows', 'Volcanic ash', 'Tidal forests alone', 'Desert winds'], 0, 'The Indus river system receives flows from rainfall and snow/glacier melt and supports an extensive irrigation network.'),
      m('The principal purpose of a constitution is to:', ['Replace all laws with customs', 'Define state institutions, powers and citizens’ rights', 'Set daily market prices', 'Control weather patterns'], 1, 'A constitution establishes the framework of government, distributes powers and sets fundamental rules and rights.'),
      m('Sustainable development aims to:', ['Use all resources immediately', 'Meet present needs without undermining future generations', 'Stop all economic activity', 'Ignore environmental effects'], 1, 'Sustainable development balances economic, social and environmental needs over time.'),
    ],
    shortQ: [
      'Explain two ways the Indus river system contributes to Pakistan’s economy.',
      'Differentiate federal and provincial responsibilities in a federation, using a general example.',
      'State two causes of water stress in Pakistan and suggest one practical response to each.',
      'Explain why constitutional rights and rule of law matter for national cohesion.',
    ],
    longQ: [
      'Discuss the opportunities and challenges of water and energy management in Pakistan, linking geography, infrastructure and sustainable development.',
      'Explain the main features of a federal parliamentary system and how constitutional institutions can provide checks and balances.',
    ],
  },
  urdu: {
    mcqs: [
      m('لفظ “مترادف” سے کیا مراد ہے؟', ['الٹ معنی رکھنے والے الفاظ', 'ہم معنی الفاظ', 'ایک جیسے حروف', 'غیر متعلق الفاظ'], 1, 'مترادف الفاظ کے معنی ایک جیسے یا قریب المعنی ہوتے ہیں۔'),
      m('جملے میں فاعل کس کو کہتے ہیں؟', ['جس پر کام ہو', 'کام کرنے والے کو', 'کام کے وقت کو', 'جملے کے آخر کو'], 1, 'فاعل وہ ہوتا ہے جو فعل انجام دیتا ہے۔'),
      m('“آسمان سر پر اٹھانا” کس نوعیت کا استعمال ہے؟', ['محاورہ', 'واحد', 'اسمِ ذات', 'حرفِ جار'], 0, 'محاورہ اپنے ظاہری معنی کے بجائے رائج مجازی مفہوم میں استعمال ہوتا ہے۔'),
      m('قواعد کی رو سے وہ اسم جو کسی مخصوص شخص، جگہ یا چیز کا خاص نام ہو، کیا کہلاتا ہے؟', ['اسمِ نکرہ', 'اسمِ معرفہ (اسمِ خاص)', 'اسمِ ضمیر', 'حرفِ ربط'], 1, 'اسمِ معرفہ کسی خاص شخصیت، مقام یا شے کی پہچان ظاہر کرتا ہے، جیسے علامہ اقبال یا لاہور۔'),
      m('کسی عبارت کا خلاصہ لکھتے وقت کیا ضروری ہے؟', ['ہر مثال نقل کرنا', 'مرکزی نکات مختصر اور درست رکھنا', 'نئی کہانی شامل کرنا', 'اصل مفہوم بدل دینا'], 1, 'خلاصہ اصل عبارت کے بنیادی مفہوم کو غیر ضروری تفصیل کے بغیر پیش کرتا ہے۔'),
    ],
    shortQ: [
      'واحد اور جمع کی تعریف دو مثالوں کے ساتھ لکھیں۔',
      'محاورہ اور ضرب المثل میں فرق واضح کریں اور ایک ایک مثال دیں۔',
      'کسی سبق کا مرکزی خیال تین سے پانچ جملوں میں بیان کریں۔',
      'تشبیہ اور استعارہ میں فرق اپنی مثالوں سے واضح کریں۔',
    ],
    longQ: [
      'کسی مقررہ نثری سبق کا خلاصہ، مرکزی خیال اور مصنف کا پیغام مربوط انداز میں تحریر کریں۔',
      'منتخب نظم یا غزل کی تشریح کرتے ہوئے موضوع، لہجہ، ادبی صنعتوں اور پیغام کی وضاحت کریں۔',
    ],
  },
  tarjuma: {
    mcqs: [
      m('قرآن مجید کے ترجمے کا مطالعہ کرتے ہوئے کس چیز کو ملحوظ رکھنا چاہیے؟', ['صرف الگ لفظ کا ممکنہ معنی', 'سیاق و سباق اور مستند ترجمہ', 'اپنی طرف سے مفہوم بنانا', 'متن سے غیر متعلق مثالیں'], 1, 'درست فہم کے لیے آیت کا سیاق، عربی متن اور مستند ترجمہ اہم ہیں۔'),
      m('تلاوت میں وقف و ابتدا کی علامات کا بنیادی فائدہ کیا ہے؟', ['الفاظ حذف کرنا', 'درست ٹھہراؤ اور آغاز میں رہنمائی', 'آواز بلند کرنا', 'ترجمہ تبدیل کرنا'], 1, 'علاماتِ وقف قاری کو مناسب مقام پر ٹھہرنے یا ملانے میں مدد دیتی ہیں۔'),
      m('سورۃ الحجرات میں معاشرتی تعلقات کے ضمن میں کس رویے سے اجتناب کی تعلیم دی گئی ہے؟', ['اصلاحِ ذات البین', 'تمسخر اور غیبت', 'احترام', 'انصاف'], 1, 'سورۃ الحجرات میں تمسخر، بدگمانی اور غیبت سے منع کیا گیا ہے۔'),
      m('لفظی ترجمہ اور بامحاورہ ترجمہ میں بنیادی فرق کیا ہے؟', ['دونوں ہمیشہ یکساں ہوتے ہیں', 'لفظی ترجمہ الفاظ کی ترتیب و معنی کے قریب، بامحاورہ ترجمہ رواں مفہوم ادا کرتا ہے', 'بامحاورہ ترجمہ میں معنی نہیں ہوتے', 'لفظی ترجمہ صرف نظم ہوتا ہے'], 1, 'لفظی ترجمہ لفظی مطابقت پر اور بامحاورہ ترجمہ زبان کے فطری اور رواں اظہار پر توجہ دیتا ہے۔'),
      m('قرآنی آیات کی تشریح میں کس چیز سے گریز کرنا چاہیے؟', ['مستند ماخذ سے رجوع', 'سیاق کا لحاظ', 'بغیر دلیل اپنی طرف سے معنی منسوب کرنا', 'درست تلفظ کی مشق'], 2, 'تشریح میں معتبر علمی ماخذ اور سیاق کی پابندی ضروری ہے؛ غیر مستند مفہوم منسوب نہیں کرنا چاہیے۔'),
    ],
    shortQ: [
      'لفظی اور بامحاورہ ترجمے میں فرق مثال کے ساتھ واضح کریں۔',
      'مقررہ آیات کے مطالعے میں سیاق و سباق کی اہمیت بیان کریں۔',
      'رموزِ اوقاف اور وقف کی علامات تلاوت میں کس طرح مدد دیتی ہیں؟',
      'سورۃ الحجرات کی مقررہ آیات سے حاصل ہونے والے معاشرتی آداب اپنی کتاب کے مطابق لکھیں۔',
    ],
    longQ: [
      'اپنے مقررہ نصابی حصے کی روشنی میں قرآنی تعلیمات کے عملی اطلاق پر جامع جواب تحریر کریں، اور ہر نکتے کو اصل آیات اور مستند ترجمے سے مربوط کریں۔',
      'کسی مقررہ سورت کے مرکزی مضمون اور اخلاقی رہنمائی کا خلاصہ صرف اپنی نصابی کتاب اور استاد کے مقررہ متن کی بنیاد پر لکھیں۔',
    ],
  },
};
