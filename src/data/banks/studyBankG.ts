// NOVA v2.8 — original supplementary HSSC-II practice.
// Not official FBISE past-paper material. Confirm all scope with the current
// FBISE syllabus/SLOs, prescribed NBF edition and teacher-issued coverage.
import type { Mcq } from '../subjects/study';
import type { BankEntry } from './studyBankA';

const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

export const BANK_G: Record<string, BankEntry> = {
  cs: {
    mcqs: [
      m('Which Python data structure stores unique elements without a guaranteed positional order?', ['List', 'Tuple', 'Set', 'String'], 2, 'A set stores distinct hashable elements and is useful for membership tests and removing duplicates.'),
      m('What does a primary key ensure in a relational table?', ['Every row can be uniquely identified', 'All fields contain text', 'Rows are automatically sorted', 'The table has no foreign keys'], 0, 'A primary key uniquely identifies each record and cannot contain duplicate or NULL values.'),
      m('Which SQL command changes existing values in selected rows?', ['INSERT', 'UPDATE', 'CREATE', 'SELECT'], 1, 'UPDATE modifies existing records; a WHERE clause should be used when only selected rows are intended.'),
      m('In algorithm analysis, what does O(n) commonly describe?', ['Constant time', 'Linear growth with input size', 'Quadratic growth', 'No termination'], 1, 'Linear time means the amount of work grows approximately in proportion to the number of input items.'),
      m('Which practice best reduces the risk of SQL injection?', ['Build SQL by joining raw strings', 'Use parameterised queries', 'Disable database indexes', 'Store passwords in plain text'], 1, 'Parameterised queries keep data separate from SQL instructions so user input is not interpreted as executable query syntax.'),
    ],
    shortQ: [
      'Differentiate between a list, tuple and set in Python. Give one suitable use for each.',
      'Explain the role of a primary key and a foreign key in a relational database.',
      'Why should a program be tested with normal, boundary and invalid inputs?',
    ],
    longQ: [
      'Design a simple relational database for a college library. Identify at least two tables, suitable fields, primary keys and a relationship between the tables.',
      'Write an algorithm or Python function to count the frequency of each item in a list. Explain how you would test it with repeated values and an empty list.',
    ],
    extraPoints: { 3: ['Database safety: validate input, use parameterised queries, apply least-privilege access, protect credentials and keep recoverable backups.'] },
  },
  physics: {
    mcqs: [
      m('The SI unit of magnetic flux is:', ['Tesla', 'Weber', 'Henry', 'Ampere'], 1, 'Magnetic flux is measured in weber (Wb); magnetic flux density is measured in tesla (T).'),
      m('According to Faraday’s law, induced emf depends on the:', ['Resistance only', 'Rate of change of magnetic flux', 'Mass of the conductor', 'Length of the battery'], 1, 'The magnitude of induced emf is proportional to the rate at which magnetic flux linkage changes.'),
      m('In an ideal transformer, if the secondary turns are twice the primary turns, the secondary voltage is:', ['Half the primary voltage', 'Equal to primary voltage', 'Twice the primary voltage', 'Four times the primary voltage'], 2, 'For an ideal transformer, Vs/Vp = Ns/Np, so doubling the turns doubles the secondary voltage.'),
      m('Which property of a photon is directly proportional to its frequency?', ['Wavelength', 'Momentum only inversely', 'Energy', 'Electric charge'], 2, 'Photon energy is E = hf, where h is Planck’s constant and f is frequency.'),
      m('A radioactive sample has a half-life of 4 hours. What fraction remains after 8 hours?', ['1/2', '1/4', '1/8', '1/16'], 1, 'Eight hours is two half-lives: (1/2)² = 1/4 remains.'),
    ],
    shortQ: [
      'State Faraday’s law of electromagnetic induction and explain the meaning of the negative sign in Lenz’s law.',
      'Differentiate between magnetic flux and magnetic flux density, including their SI units.',
      'Define half-life and explain why it does not depend on the initial number of undecayed nuclei.',
    ],
    longQ: [
      'An ideal transformer has 500 turns in its primary coil and 1000 turns in its secondary coil. If the primary voltage is 120 V, calculate the secondary voltage and explain whether it is step-up or step-down.',
      'A radioactive sample has an initial mass of 80 mg and a half-life of 6 hours. Determine the remaining mass after 18 hours, showing the number of half-lives and each step.',
    ],
    extraPoints: { 0: ['For induction questions, identify the changing flux, state the direction using Lenz’s law, and distinguish emf from current. Induced current requires a closed conducting path.'] },
  },
  math: {
    mcqs: [
      m('If y = sin x, then dy/dx is:', ['−sin x', 'cos x', 'tan x', '−cos x'], 1, 'The derivative of sin x with respect to x is cos x when x is measured in radians.'),
      m('The value of the determinant of [[2, 1], [4, 3]] is:', ['2', '4', '6', '10'], 0, 'For a 2×2 matrix, ad − bc = (2)(3) − (1)(4) = 2.'),
      m('For independent events A and B, which relation is true?', ['P(A ∩ B) = P(A) + P(B)', 'P(A ∩ B) = P(A)P(B)', 'P(A ∪ B) = 0', 'P(A) = 1 − P(B)'], 1, 'Independence means the occurrence of one event does not change the probability of the other.'),
      m('The gradient of the tangent to y = x² at x = 3 is:', ['3', '6', '9', '12'], 1, 'Differentiate to obtain dy/dx = 2x, then substitute x = 3 to get 6.'),
      m('An antiderivative of 3x² is:', ['x² + C', 'x³ + C', '6x + C', '3x³ + C'], 1, 'Integrating 3x² gives x³ + C because the derivative of x³ is 3x².'),
    ],
    shortQ: [
      'Differentiate y = 4x³ − 5x + 2 and show each term separately.',
      'Evaluate the determinant of [[5, 2], [3, 1]] and state the determinant rule used.',
      'Explain the difference between mutually exclusive and independent events.',
    ],
    longQ: [
      'A function is defined by f(x) = x² − 4x + 1. Find its derivative, determine the stationary point and use the second derivative to classify it.',
      'A bag contains 3 red and 2 blue balls. Two balls are drawn without replacement. Construct the possible colour outcomes and calculate the probability that both balls are red.',
    ],
    extraPoints: { 0: ['Calculus checklist: state the rule, show substitution, simplify carefully and include units when the variables represent physical quantities.'] },
  },
  english: {
    mcqs: [
      m('Choose the sentence with correct subject–verb agreement:', ['The list of items are on the desk.', 'The list of items is on the desk.', 'The list of items were on the desk.', 'The list of items have on the desk.'], 1, 'The head subject is the singular noun “list”; the intervening plural noun “items” does not control the verb.'),
      m('Which transition best signals a contrast?', ['Furthermore', 'Consequently', 'Nevertheless', 'For example'], 2, '“Nevertheless” introduces a contrasting or qualifying point.'),
      m('Choose the correctly punctuated direct quotation:', ['She asked “Are you ready”?', 'She asked, “Are you ready?”', 'She asked “Are you ready.”', 'She asked; “Are you ready?”'], 1, 'The reporting clause is followed by a comma, and the question mark belongs inside the quoted question.'),
      m('Which word is closest in meaning to “concise”?', ['Brief', 'Unclear', 'Repetitive', 'Unrelated'], 0, 'Concise writing communicates the necessary meaning clearly without unnecessary words.'),
      m('Which is the strongest thesis statement for an argumentative essay?', ['Education is important.', 'This essay is about education.', 'Schools should teach digital literacy because it improves research, safety and responsible communication.', 'Many people attend schools.'], 2, 'A strong thesis presents a focused, arguable position and indicates the main reasons that will be developed.'),
    ],
    shortQ: [
      'Correct the sentence and explain the error: “Neither of the students have submitted their assignment.”',
      'Write a topic sentence and two supporting points for a paragraph about responsible use of technology.',
      'Explain how a transition word improves cohesion between two paragraphs.',
    ],
    longQ: [
      'Write an argumentative essay on whether digital literacy should be a compulsory part of secondary education. Include a clear thesis, supporting evidence, a counterargument and a conclusion.',
      'Write a formal application to your principal requesting permission to organise a subject-focused revision session. Use a suitable format and respectful tone.',
    ],
    extraPoints: { 0: ['Editing sequence: check task fulfilment, paragraph order, tense consistency, subject–verb agreement, punctuation, spelling and word choice.'] },
  },
  pakstudies: {
    mcqs: [
      m('In which year was the State Bank of Pakistan inaugurated by Quaid-e-Azam Muhammad Ali Jinnah?', ['1947', '1948', '1951', '1956'], 1, 'Quaid-e-Azam inaugurated the State Bank of Pakistan in Karachi on 1 July 1948 as an early pillar of economic sovereignty.'),
      m('The One Unit scheme was introduced in:', ['1949', '1955', '1962', '1970'], 1, 'The One Unit scheme merged the provinces and princely states of West Pakistan into one administrative unit in 1955.'),
      m('Under the 1956 Constitution of Pakistan, the federal legislature was:', ['Bicameral (Senate + Assembly)', 'Unicameral (single house)', 'Advisory only', 'Abolished'], 1, 'Pakistan’s 1956 Constitution established a single-chamber National Assembly; bicameralism began in 1973.'),
      m('The 1973 Constitution established which form of government?', ['Presidential', 'Parliamentary', 'Absolute monarchy', 'Confederal'], 1, 'The 1973 Constitution provides for a parliamentary system with the Prime Minister as head of government.'),
      m('The principal purpose of a census is to:', ['Set court judgments', 'Count and describe the population', 'Determine school examination marks', 'Issue currency'], 1, 'A census provides population and demographic information used in planning and representation.'),
    ],
    shortQ: [
      'What was the significance of the Objectives Resolution of 1949 in Pakistan’s constitutional history?',
      'State two important features of the 1956 Constitution.',
      'Why is reliable census data important for public planning?',
    ],
    longQ: [
      'Describe the major constitutional milestones of Pakistan from 1947 to 1973 in chronological order. Explain the significance of each milestone.',
      'Discuss how population growth affects education, health, employment and infrastructure planning in Pakistan. Support each point with a clear explanation.',
    ],
    extraPoints: { 0: ['Historical answer framework: give the date, identify the institution or event, describe the immediate context and explain its constitutional or social significance.'] },
  },
  urdu: {
    mcqs: [
      m('قواعد میں لفظ “سعادت” کی درست جمع مکسر کون سی ہے؟', ['سعادتیں', 'سعادات', 'مسعود', 'اسعاد'], 1, 'عربی قواعد سے اردو میں مستعمل لفظ سعادت کی جمع “سعادات” ہے۔'),
      m('قواعد میں وہ لفظ جو دو اسموں یا جملوں کو آپس میں جوڑے (مثلاً “اور”، “لیکن”)، کیا کہلاتا ہے؟', ['اسمِ ضمیر', 'حرفِ عطف', 'صفت', 'فعلِ ناقص'], 1, 'حرفِ عطف (جیسے اور، یا، مگر) الفاظ، ترکیبوں یا جملوں کو ملانے کا کام کرتا ہے۔'),
      m('درج ذیل میں درست محاورہ کون سا ہے؟', ['آنکھوں کا تارا', 'آنکھ کا کتاب', 'کان کا پانی', 'ہاتھ کی ہوا'], 0, 'آنکھوں کا تارا ایک معروف محاورہ ہے، جس سے بہت عزیز شخص مراد ہوتا ہے۔'),
      m('کسی تحریر کے بنیادی خیال کو کیا کہا جاتا ہے؟', ['مرکزی خیال', 'حاشیہ', 'عنوانی خط', 'فہرست'], 0, 'مرکزی خیال تحریر کا بنیادی پیغام یا اصل نکتہ ہوتا ہے۔'),
      m('خط کے آخر میں مؤدبانہ اختتام کے لیے کیا استعمال کیا جا سکتا ہے؟', ['بے ربط جملہ', 'والسلام', 'غیر متعلقہ شعر', 'صرف تاریخ'], 1, 'رسمی اور غیر رسمی خطوط میں مناسب اختتامی کلمات خط کے انداز اور مخاطب کے مطابق منتخب کیے جاتے ہیں۔'),
    ],
    shortQ: [
      'اسم، فعل اور ضمیر کی تعریف مثالوں کے ساتھ لکھیے۔',
      'محاورہ "آنکھوں کا تارا" کو ایک بامعنی جملے میں استعمال کیجیے۔',
      'مرکزی خیال اور خلاصے میں فرق واضح کیجیے۔',
    ],
    longQ: [
      'تعلیم میں مطالعے کی اہمیت پر ایک مربوط مضمون لکھیے۔ تمہید، دلائل، مثالیں اور نتیجہ شامل کیجیے۔',
      'اپنے ادارے کے سربراہ کے نام کتاب خانے میں مفید کتب کے اضافے کی درخواست لکھیں۔ خط کا مناسب رسمی انداز اختیار کریں۔',
    ],
    extraPoints: { 0: ['اردو جواب لکھتے وقت املا، درست محاورے، جملوں کی ساخت، رموزِ اوقاف اور پیراگراف کی ترتیب پر توجہ دیں۔'] },
  },
  tarjuma: {
    mcqs: [
      m('قرآن مجید کے ترجمے میں کسی لفظ کا مفہوم سمجھنے کے لیے کس چیز کو اہمیت دینی چاہیے؟', ['صرف الگ تھلگ لفظ', 'سیاق و سباق اور مستند ترجمہ', 'ذاتی اندازہ', 'غیر مصدقہ سوشل میڈیا مواد'], 1, 'الفاظ کا مفہوم سیاق و سباق، مستند ترجمے اور مقررہ نصابی تشریح کی روشنی میں سمجھنا چاہیے۔'),
      m('اسلامی تعلیمات میں امانت کا بنیادی تقاضا کیا ہے؟', ['ذمہ داری میں خیانت', 'سپرد کی گئی چیز یا ذمہ داری کی حفاظت', 'وعدہ توڑنا', 'دوسروں کا حق روکنا'], 1, 'امانت میں سپرد کی گئی چیز، ذمہ داری اور حق کی دیانت داری سے حفاظت شامل ہے۔'),
      m('عدل کے ساتھ احسان کا مفہوم کس بات پر زور دیتا ہے؟', ['صرف ذاتی مفاد', 'انصاف کے ساتھ بھلائی اور حسنِ سلوک', 'ناانصافی', 'ذمہ داری سے فرار'], 1, 'احسان نیکی اور حسنِ سلوک کے مفہوم کو نمایاں کرتا ہے؛ اسے مقررہ نصابی سیاق میں سمجھنا چاہیے۔'),
      m('مقررہ آیات کی تیاری میں طالب علم کو سب سے پہلے کس چیز کی پابندی کرنی چاہیے؟', ['غیر متعلقہ حوالوں کی', 'مقررہ نصاب اور مستند متن کی', 'ذاتی قیاس کی', 'نامعلوم تراجم کی'], 1, 'امتحانی تیاری مقررہ آیات، prescribed translation اور استاد کی مستند رہنمائی کے مطابق ہونی چاہیے۔'),
      m('قرآنی تعلیمات پر مبنی جواب میں غیر مصدقہ روایت شامل کرنے سے کیا مسئلہ پیدا ہو سکتا ہے؟', ['جواب لازماً درست ہو جاتا ہے', 'مفہوم میں غلطی اور نسبت کا خطرہ بڑھتا ہے', 'نصاب مکمل ہو جاتا ہے', 'حوالے کی ضرورت ختم ہو جاتی ہے'], 1, 'غیر مصدقہ مواد غلط نسبت یا مفہوم پیدا کر سکتا ہے؛ مستند ماخذ اختیار کرنا ضروری ہے۔'),
    ],
    shortQ: [
      'امانت اور دیانت کے مفاہیم مختصر طور پر بیان کیجیے۔',
      'مقررہ آیات کے ترجمے اور تشریح میں سیاق و سباق کیوں ضروری ہے؟',
      'عدل اور احسان کے درمیان تعلق ایک مختصر مثال سے واضح کیجیے۔',
    ],
    longQ: [
      'اپنی مقررہ نصابی آیات میں سے متعلقہ آیت کا مرکزی مضمون، ترجمہ اور کتاب میں دی گئی تشریح اپنے الفاظ میں بیان کریں۔',
      'مقررہ نصابی مواد کی روشنی میں امانت، دیانت اور عدل کی اہمیت پر مربوط جواب لکھیے۔ صرف مستند نصابی تشریح استعمال کریں۔',
    ],
    extraPoints: { 0: ['اس مضمون کی تیاری میں مقررہ آیات، درست ترجمہ، اہم الفاظ، مرکزی مضمون اور کتاب کی تشریح الگ الگ دہرائیں۔ غیر مقررہ آیات یا غیر مصدقہ روایات شامل نہ کریں۔'] },
  },
};
