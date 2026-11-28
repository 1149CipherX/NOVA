// NOVA v2.7 — additional original HSSC-II revision material.
// Supplementary practice, not official FBISE past-paper questions.
// Confirm examinable scope with the current NBF edition, FBISE SLOs and teacher guidance.
import type { Mcq } from '../subjects/study';
import type { BankEntry } from './studyBankA';
const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

export const BANK_F_V27: Record<string, BankEntry> = {
  cs: {
    mcqs: [
      m('Which Python expression checks whether x is between 1 and 10 inclusive?', ['1 < x < 10', '1 <= x <= 10', 'x == 1 or 10', '1 >= x >= 10'], 1, 'Chained comparisons allow both inclusive bounds to be checked in one expression.'),
      m('Which SQL clause sorts the rows returned by a query?', ['GROUP BY', 'ORDER BY', 'HAVING', 'WHERE'], 1, 'ORDER BY sorts the result set by one or more columns.'),
      m('What is the main purpose of a function parameter?', ['To store the operating system', 'To provide input to a function', 'To stop a loop', 'To create a database'], 1, 'Parameters let a function receive values so the same logic can work with different inputs.'),
    ],
    shortQ: [
      'Explain the difference between a parameter and an argument in a function call.',
      'What is the purpose of ORDER BY in SQL? Give a simple example query.',
    ],
    longQ: ['Write a Python function that receives a list of numbers and returns the largest value. Explain how you would test an empty list and a list containing negative values.'],
    extraPoints: { 2: ['Function checklist: define a clear name, identify parameters, document the expected return value, handle boundary cases and test with more than one input.'] },
  },
  physics: {
    mcqs: [
      m('A resistor of 6 Ω carries a current of 2 A. What is the potential difference across it?', ['3 V', '8 V', '12 V', '24 V'], 2, 'Ohm’s law gives V = IR = 2 × 6 = 12 V.'),
      m('What is the equivalent capacitance of two 6 μF capacitors connected in series?', ['12 μF', '3 μF', '6 μF', '1.5 μF'], 1, 'In series, 1/Ceq = 1/6 + 1/6 = 2/6, giving Ceq = 3 μF (smaller than either single capacitor).'),
      m('If the wavelength of a wave is halved while its speed remains constant, its frequency:', ['Halves', 'Doubles', 'Remains the same', 'Becomes zero'], 1, 'From v = fλ, constant speed means frequency is inversely proportional to wavelength.'),
    ],
    shortQ: [
      'State Ohm’s law and identify the conditions under which it applies to an ohmic conductor.',
      'Define capacitance and state its SI unit.',
    ],
    longQ: ['A 12 V battery is connected to two resistors of 4 Ω and 8 Ω in series. Calculate the equivalent resistance, circuit current and potential difference across each resistor, showing every step.'],
    extraPoints: { 0: ['For a series circuit, current is the same through each component, equivalent resistance is the sum, and supply voltage is shared. Check that individual voltage drops add to the supply voltage.'] },
  },
  math: {
    mcqs: [
      m('If f(x) = 2x² − 3x, then f′(x) is:', ['2x − 3', '4x − 3', '4x² − 3', '2x − 3x²'], 1, 'Apply the power rule term by term: d(2x²)/dx = 4x and d(−3x)/dx = −3.'),
      m('The determinant of [[a, b], [c, d]] is:', ['ab − cd', 'ad − bc', 'ac − bd', 'a + d − b − c'], 1, 'For a 2×2 matrix, determinant = ad − bc.'),
      m('If two events A and B are mutually exclusive, then:', ['P(A ∩ B) = 0', 'P(A ∪ B) = 0', 'P(A) = P(B)', 'P(A|B) = 1'], 0, 'Mutually exclusive events cannot occur together, so their intersection is empty and has probability zero.'),
    ],
    shortQ: [
      'Differentiate y = 5x³ − 4x² + 7 with respect to x.',
      'Find the determinant of the matrix [[3, 2], [5, 4]] and show the calculation.',
    ],
    longQ: ['A fair die is rolled once. Define events A = “an even number occurs” and B = “a number greater than 4 occurs”. Find P(A), P(B), P(A ∩ B) and P(A ∪ B), explaining the sample space.'],
    extraPoints: { 0: ['Differentiation accuracy: rewrite roots and reciprocals as powers when useful, apply the power rule, and remember that the derivative of a constant is zero.'] },
  },
  english: {
    mcqs: [
      m('Choose the correct indirect speech: She said, “I have been waiting for an hour.”', ['She said that I had been waiting for an hour.', 'She said that she had been waiting for an hour.', 'She said that she has waited an hour.', 'She says she was waiting for an hour.'], 1, 'Present perfect continuous (“have been waiting”) shifts back to past perfect continuous (“had been waiting”).'),
      m('Which sentence uses a defining relative clause?', ['My brother, who lives in Lahore, is a doctor.', 'Students who submit the form will be registered.', 'The exam, which was difficult, has ended.', 'Ali, whose car is new, arrived.'], 1, 'The clause identifies which students are meant; it is not separated by commas.'),
      m('Select the correctly punctuated sentence.', ['Although it rained we continued.', 'Although it rained, we continued.', 'Although, it rained we continued.', 'Although it rained; we continued,'], 1, 'A dependent introductory clause is normally followed by a comma before the main clause.'),
    ],
    shortQ: [
      'Change into reported speech: Sara said, “I have completed my assignment.”',
      'Explain the difference between a defining and a non-defining relative clause, with one example of each.',
    ],
    longQ: ['Write a coherent formal letter to a college principal requesting a student study resource facility. Use an appropriate salutation, clear paragraphs, a respectful tone and a formal closing.'],
    extraPoints: { 0: ['Writing check: address the task, organise ideas into paragraphs, use accurate tense and agreement, punctuate carefully, and proofread names and dates.'] },
  },
  pakstudies: {
    mcqs: [
      m('The Lahore Resolution was adopted in:', ['1930', '1940', '1947', '1956'], 1, 'The Lahore Resolution was adopted on 23 March 1940.'),
      m('Which constitutional body coordinates shared federal-provincial policy matters such as water and electricity?', ['Election Commission', 'Council of Common Interests', 'Public Accounts Committee', 'State Bank'], 1, 'Under Articles 153–154 of the 1973 Constitution, the Council of Common Interests coordinates shared matters.'),
      m('Which institution is primarily responsible for interpreting the Constitution in constitutional cases?', ['Supreme Court', 'Election Commission', 'State Bank', 'Council of Common Interests'], 0, 'The Supreme Court is the apex court and has constitutional jurisdiction; the precise forum depends on the nature of the case.'),
    ],
    shortQ: [
      'State the historical significance of the Lahore Resolution of 1940.',
      'Identify two major features of the 1973 Constitution of Pakistan.',
    ],
    longQ: ['Explain the importance of constitutional development in Pakistan. Organise your answer chronologically and distinguish constitutional milestones from political events.'],
    extraPoints: { 0: ['For chronology questions, write the date, event, immediate context and historical significance. Avoid treating a political announcement and a constitutional enactment as the same type of event.'] },
  },
  urdu: {
    mcqs: [
      m('اردو میں "واحد" کی جمع بنانے کے عمل کو کیا کہتے ہیں؟', ['تذکیر', 'جمع سازی', 'ترکیب', 'محاورہ'], 1, 'واحد اسم کی جمع بنانے کے عمل کو جمع سازی کہا جاتا ہے۔'),
      m('جملے میں کسی اسم کی خوبی یا خامی بیان کرنے والا لفظ کیا کہلاتا ہے؟', ['فعل', 'حرف', 'صفت', 'ضمیر'], 2, 'صفت اسم کی کیفیت، خوبی یا خامی بیان کرتی ہے۔'),
      m('کسی واقعے یا خیال کو ترتیب کے ساتھ بیان کرنے والی نثر کیا کہلاتی ہے؟', ['بیانیہ', 'خطابت', 'لغت', 'مراسلہ'], 0, 'بیانیہ نثر میں واقعات یا خیالات کو مربوط انداز میں بیان کیا جاتا ہے۔'),
    ],
    shortQ: [
      'اسم، فعل اور صفت کی تعریف ایک ایک مثال کے ساتھ لکھیے۔',
      'محاورے اور ضرب المثل میں فرق واضح کیجیے۔',
    ],
    longQ: ['کسی تعلیمی موضوع پر مربوط مضمون لکھیے۔ تمہید، مرکزی نکات، مثالوں اور نتیجے کو مناسب ترتیب سے شامل کیجیے۔'],
    extraPoints: { 0: ['اردو تحریر کی جانچ میں املا، رموزِ اوقاف، جملوں کی روانی، پیراگراف کی ترتیب اور موضوع سے مطابقت ضرور دیکھیں۔'] },
  },
  tarjuma: {
    mcqs: [
      m('قرآن مجید کے ترجمے کا مطالعہ کرتے وقت سب سے بنیادی احتیاط کیا ہے؟', ['صرف لفظی معنی پر اصرار', 'سیاق و سباق اور مستند تشریح کو سامنے رکھنا', 'آیت کو سیاق سے الگ کرنا', 'غیر مستند حوالوں پر اعتماد'], 1, 'درست فہم کے لیے آیت کا سیاق، معتبر ترجمہ اور مستند تفسیر اہم ہیں۔'),
      m('اخلاقی تعلیمات کے مطالعے میں "عدل" سے بنیادی طور پر کیا مراد ہے؟', ['ناانصافی', 'حق دار کو اس کا حق دینا', 'صرف ذاتی فائدہ', 'وعدہ خلافی'], 1, 'عدل کا مفہوم انصاف اور ہر حق دار کو اس کا حق دینا ہے۔'),
      m('ترجمۃ القرآن کے امتحانی جواب میں آیت کی تشریح کس بنیاد پر ہونی چاہیے؟', ['ذاتی قیاس', 'مقررہ نصاب اور مستند تشریح', 'غیر متعلقہ اقتباس', 'سوشل میڈیا پوسٹ'], 1, 'تشریح مقررہ آیات، نصابی سیاق اور مستند ماخذ کے مطابق ہونی چاہیے۔'),
    ],
    shortQ: [
      'عدل اور احسان کے مفاہیم میں فرق مختصر طور پر بیان کیجیے۔',
      'قرآنی آیات کی تشریح میں سیاق و سباق کی اہمیت کیوں ہے؟',
    ],
    longQ: ['اپنی مقررہ نصابی آیات میں سے کسی ایک کے مرکزی مضمون کو اپنے الفاظ میں بیان کریں۔ جواب میں صرف اپنے مقررہ NBF متن اور مستند استاد کی تشریح سے مدد لیں۔'],
    extraPoints: { 0: ['ترجمۃ القرآن کی تیاری میں مقررہ آیات کے الفاظ، ترجمہ، مرکزی مضمون اور کتاب میں دی گئی تشریح الگ الگ یاد کریں۔ غیر مقررہ آیات یا غیر مصدقہ روایات کو جواب میں شامل نہ کریں۔'] },
  },
};
