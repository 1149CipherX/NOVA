// NOVA v2.8 additive practice pack: original revision prompts for existing HSSC-II subjects.
// Not official past-paper content. Check the assigned NBF edition, teacher SLOs and current model paper.
import type { BankEntry } from './studyBankA';
import { m } from './studyBankA';

export const BANK_F: Record<string, BankEntry> = {
  cs: {
    mcqs: [
      m('A program should reject a negative age value. Which test is most useful for the boundary?', ['A typical valid age such as 18', 'The smallest valid age and one value below it', 'A random unrelated word only', 'The largest file size'], 1, 'Boundary tests check the edge of the valid range and just beyond it, where validation errors often occur.'),
      m('Why should a database table have a primary key?', ['To identify each row uniquely', 'To encrypt every value', 'To force every column to be text', 'To remove all relationships'], 0, 'A primary key uniquely identifies each record and supports reliable references between tables.'),
      m('Which statement about a software test is best?', ['One passing example proves the program is flawless', 'Tests provide evidence about selected cases and should include edge cases', 'Testing is unnecessary if code compiles', 'Only invalid data should ever be tested'], 1, 'Testing samples expected behavior; diverse normal, boundary and invalid cases improve confidence but cannot prove all inputs correct.'),
      m('A site stores only the minimum information needed to create an account. This is an example of:', ['Data minimisation', 'Data duplication', 'Packet switching', 'Lossy compression'], 0, 'Data minimisation limits collection to information needed for a defined purpose.'),
    ],
    shortQ: ['Give one normal, one boundary and one invalid test case for a program that accepts marks from 0 to 100.', 'Explain how a primary key and a foreign key can connect two relational database tables.', 'State two checks a student should make before sharing an online news claim.'],
    longQ: ['Design a small test plan for a marks-entry program accepting whole numbers from 0 to 100. Include expected results and explain the purpose of each case.', 'Explain how data minimisation, access control and secure backups can work together to protect a school database.'],
    extraPoints: { 1: ['A compact test set often includes typical valid input, lower and upper boundaries, values just outside the boundaries, and malformed input. Record expected and actual results.', 'A primary key identifies a row; a foreign key refers to a key in another table. Referential integrity prevents references to records that do not exist.'] },
  },
  physics: {
    mcqs: [
      m('Two resistors of 2 Ω and 3 Ω are connected in series. Their equivalent resistance is:', ['1 Ω', '1.2 Ω', '5 Ω', '6 Ω'], 2, 'Series resistances add: R = 2 Ω + 3 Ω = 5 Ω.'),
      m('A wave has frequency 5 Hz and wavelength 2 m. Its speed is:', ['2.5 m s⁻¹', '7 m s⁻¹', '10 m s⁻¹', '25 m s⁻¹'], 2, 'Use v = fλ: (5 s⁻¹)(2 m) = 10 m s⁻¹.'),
      m('If the frequency of a photon doubles, its energy:', ['Halves', 'Doubles', 'Stays the same', 'Becomes zero'], 1, 'Photon energy is E = hf, so energy is directly proportional to frequency.'),
      m('A capacitor stores 6 C at a potential difference of 3 V. Its capacitance is:', ['0.5 F', '2 F', '9 F', '18 F'], 1, 'C = Q/V = 6 C / 3 V = 2 F.'),
    ],
    shortQ: ['Calculate the equivalent resistance of 4 Ω and 7 Ω in series and state the rule used.', 'A wave has wavelength 0.5 m and frequency 12 Hz. Find its speed, showing units.', 'Explain why doubling photon frequency doubles photon energy.'],
    longQ: ['Compare series and parallel resistor combinations. Explain how equivalent resistance and current paths differ, and include a simple numerical example.', 'A student investigates how string length affects the period of a pendulum. Describe a fair method, variables to control, measurements to take and one safety consideration.'],
    extraPoints: { 4: ['Dimensional check: in v = fλ, hertz is s⁻¹ and wavelength is metres, so the result is m s⁻¹.', 'For capacitors use C = Q/V. Keep charge in coulombs and voltage in volts; one farad equals one coulomb per volt.'] },
  },
  math: {
    mcqs: [
      m('The derivative of 3x² − 4x is:', ['6x − 4', '3x − 4', '6x', 'x³ − 2x²'], 0, 'Differentiate each term: d(3x²)/dx = 6x and d(−4x)/dx = −4.'),
      m('The definite integral ∫₀² 3 dx equals:', ['3', '5', '6', '9'], 2, 'The area is constant height 3 over width 2, so ∫₀²3 dx = 3(2 − 0) = 6.'),
      m('The distance between (1, 2) and (4, 6) is:', ['4', '5', '7', '25'], 1, 'Distance = √((4−1)²+(6−2)²) = √(9+16) = 5.'),
      m('If P(A)=0.4 and P(B)=0.5 for independent events, P(A and B) is:', ['0.1', '0.2', '0.4', '0.9'], 1, 'For independent events, P(A∩B)=P(A)P(B)=0.4×0.5=0.2.'),
    ],
    shortQ: ['Differentiate y = 5x³ + 2x² − 7 and show each term’s derivative.', 'Evaluate ∫₁³ 2x dx and verify the result using an antiderivative.', 'Find the gradient of the line through (2, 1) and (6, 9).'],
    longQ: ['A rectangular garden has perimeter 40 m. Express its area in terms of one side, find the dimensions that maximise the area, and explain your method.', 'Solve a two-event probability problem of your own using independent events. Define the events, show the multiplication rule and interpret the result.'],
    extraPoints: { 1: ['For a definite integral, find an antiderivative F and evaluate F(b) − F(a). Include brackets to avoid sign mistakes.', 'A useful final check is to differentiate an antiderivative or substitute coordinates back into a distance or gradient calculation.'] },
  },
  english: {
    mcqs: [
      m('Choose the sentence with correct subject–verb agreement:', ['The list of topics are on the desk.', 'The list of topics is on the desk.', 'The lists of topic is on the desk.', 'The list of topics were on the desk.'], 1, 'The subject is singular “list”; the phrase “of topics” does not change its number.'),
      m('Which transition best signals a contrast?', ['Furthermore', 'For example', 'However', 'Therefore'], 2, '“However” introduces a contrast; the other options add support, illustrate or show a consequence.'),
      m('A concise summary should primarily:', ['Copy every sentence in order', 'State the central ideas in new words without adding opinions', 'Add new evidence not in the source', 'Replace the main claim with a personal story'], 1, 'A summary condenses the main ideas accurately and neutrally, usually in the writer’s own words.'),
      m('Which is the most suitable opening for a formal request email?', ['Hey, do this for me now!', 'Dear Ms Khan, I am writing to request…', 'Yo, quick favour.', 'What’s up?'], 1, 'A clear salutation and courteous statement of purpose suit a formal request.'),
    ],
    shortQ: ['Combine two short sentences into one clear compound sentence using an appropriate conjunction.', 'Write a neutral two-sentence summary of a short article you have read.', 'Replace one repeated word in a paragraph with a precise synonym without changing the meaning.'],
    longQ: ['Write a formal email to a school office requesting information. Use a clear subject, courteous tone, concise details and an appropriate closing.', 'Write a balanced paragraph on a school-level issue. State a topic sentence, support it with evidence or examples, and end with a link to the main idea.'],
  },
  pakstudies: {
    mcqs: [
      m('In a federal system, constitutional powers are:', ['Concentrated permanently in one local council', 'Distributed between national and regional levels of government', 'Held only by courts', 'Unrelated to the constitution'], 1, 'Federal arrangements allocate authority between a central government and constituent units under a constitutional framework.'),
      m('A useful way to assess a development policy is to examine:', ['Only its announcement', 'Its economic, social and environmental effects', 'Only the name of the department', 'Whether it avoids all measurement'], 1, 'A broad assessment considers who benefits, costs, implementation and longer-term social and environmental effects.'),
      m('A map scale helps a reader determine:', ['The exact age of a place', 'The relationship between map distance and ground distance', 'A region’s language', 'The direction of every river’s flow'], 1, 'Map scale expresses how distances represented on the map relate to real-world distances.'),
      m('Why compare more than one historical source?', ['To avoid examining evidence', 'To identify perspective, context and corroboration', 'To guarantee every source agrees', 'To replace dates with guesses'], 1, 'Comparing sources can reveal perspective and help assess claims against other evidence and context.'),
    ],
    shortQ: ['Explain one benefit and one challenge of sharing responsibilities between levels of government.', 'State two factors to consider when evaluating a water-management proposal.', 'Describe how comparing historical sources can improve an explanation.'],
    longQ: ['Discuss how a development project can be evaluated for economic, social and environmental sustainability. Use a clearly stated example.', 'Explain the value and limitations of maps and written sources when studying a region’s historical development.'],
  },
  urdu: {
    mcqs: [
      m('لفظ “آغاز” کا متضاد کیا ہے؟', ['ابتدا', 'شروع', 'اختتام', 'روانگی'], 2, 'آغاز شروع ہونے کو کہتے ہیں جبکہ اختتام کسی کام یا سلسلے کے ختم ہونے کو کہتے ہیں۔'),
      m('جملے میں فعل کس چیز کو ظاہر کرتا ہے؟', ['کام یا حالت کو', 'صرف نام کو', 'صرف جگہ کو', 'ہمیشہ صفت کو'], 0, 'فعل کام، ہونے یا کسی حالت کو ظاہر کرتا ہے۔'),
      m('“خوشی” کس قسم کا اسم ہے؟', ['اسمِ کیفیت', 'اسمِ اشارہ', 'ضمیر', 'حرفِ جار'], 0, 'خوشی ایک کیفیت یا احساس کا نام ہے، اس لیے اسے اسمِ کیفیت کہا جاتا ہے۔'),
      m('کسی تحریر کا مرکزی خیال کیا ہوتا ہے؟', ['تحریر کا بنیادی پیغام', 'صرف آخری لفظ', 'ہر جملے کا الگ عنوان', 'مصنف کا نام'], 0, 'مرکزی خیال وہ بنیادی بات یا پیغام ہے جس کے گرد تحریر کی وضاحت بنتی ہے۔'),
    ],
    shortQ: ['“علم” کے دو ہم معنی الفاظ لکھیں اور ہر ایک کو جملے میں استعمال کریں۔', 'کسی مختصر عبارت کا مرکزی خیال اپنے الفاظ میں بیان کریں۔', 'ایک رسمی درخواست کے لیے مناسب آغاز اور اختتام کی مثال لکھیں۔'],
    longQ: ['تعلیم کی اہمیت پر ایک مربوط پیراگراف لکھیں۔ موضوعی جملہ، دو وجوہات اور نتیجہ شامل کریں۔', 'اپنی پسندیدہ کتاب یا سبق کا خلاصہ اپنے الفاظ میں لکھیں اور مرکزی خیال واضح کریں۔'],
  },
  tarjuma: {
    mcqs: [
      m('عربی حرفِ جر “مِنْ” کا عام ترجمہ کیا ہے؟', ['سے', 'پر', 'تک', 'اور'], 0, '“مِنْ” عام طور پر “سے” یا کسی آغاز کے معنی دیتا ہے؛ درست ترجمہ سیاق کے مطابق ہوتا ہے۔'),
      m('عربی “إِلَى” عام طور پر کس معنی میں آتا ہے؟', ['کی طرف / تک', 'کی وجہ سے', 'کے بغیر', 'اوپر'], 0, '“إِلَى” سمت یا انتہا ظاہر کرتا ہے، اور عبارت میں اس کا موزوں ترجمہ سیاق کے مطابق طے کیا جاتا ہے۔'),
      m('کسی آیت کا ترجمہ پڑھتے وقت پہلے کس بات پر توجہ دینی چاہیے؟', ['سیاق اور عبارت کے بنیادی الفاظ', 'صرف آخری لفظ', 'صرف ایک الگ لفظ کا معنی', 'اپنی پسند کا مفہوم'], 0, 'سیاق اور عبارت کے باہمی تعلق کو دیکھنے سے لفظی معنی کو درست مفہوم کے ساتھ پڑھنے میں مدد ملتی ہے۔'),
      m('مشکل عربی لفظ کی دہرائی کے لیے کون سا طریقہ مفید ہے؟', ['لفظ، معنی اور سیاق کی مثال نوٹ کرنا', 'معنی دیکھے بغیر بار بار نقل کرنا', 'سیاق کو نظر انداز کرنا', 'صرف اندازہ لگانا'], 0, 'لفظ کے معنی کے ساتھ سیاقی مثال محفوظ کرنے سے یادداشت اور درست فہم میں مدد ملتی ہے۔'),
    ],
    shortQ: ['عربی حرف “مِنْ” اور “إِلَى” کے عام معنی لکھیں اور اپنی کتاب سے سیاقی مثال تلاش کریں۔', 'کسی مقررہ عبارت کے تین مشکل الفاظ، معنی اور سیاق نوٹ کریں۔', 'لفظی ترجمہ اور بامحاورہ ترجمہ میں فرق ایک مثال سے واضح کریں۔'],
    longQ: ['اپنی مقررہ کتاب کے ایک مختصر حصے کا ترجمہ تیار کرنے کا مرحلہ وار طریقہ بیان کریں: الفاظ، سیاق، رواں ترجمہ اور نظرثانی۔', 'کسی منتخب عبارت کے مرکزی مضمون کو بیان کرتے ہوئے واضح کریں کہ سیاق الفاظ کے معنی کے انتخاب میں کیسے مدد دیتا ہے۔'],
  },
};
