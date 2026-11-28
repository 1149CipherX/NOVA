// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · ENGLISH & URDU GRAMMAR BANK — HSSC-II Board Grammar Mastery Pack
// Merged cleanly into src/data/study.ts for Subjects, Exam Hall, Study Library & Revision.
// Confirm exact board paper marks split on fbise.edu.pk.
// ═════════════════════════════════════════════════════════════════════════════
import type { Mcq } from './study';
import type { BankEntry } from '../banks/studyBankA';

const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

export const GRAMMAR_BANK: Record<string, BankEntry> = {
  english: {
    mcqs: [
      m('Identify the underlined verbal in “Swimming every morning improves stamina”:', ['Present participle', 'Gerund', 'Finite verb', 'Past participle'], 1, '“Swimming” ends in -ing and acts as a noun (subject of the sentence), so it is a gerund.'),
      m('Choose the correct verb form after “had better”: “You had better ___ on time tomorrow.”', ['to arrive', 'arriving', 'arrive', 'arrived'], 2, 'The semi-modal idiom “had better” is followed directly by a bare infinitive (without “to”).'),
      m('Complete the subjunctive wish: “I wish I ___ taller so I could reach the top shelf.”', ['am', 'was', 'were', 'had been'], 2, 'Unreal present wishes use “were” across all subjects in formal standard grammar.'),
      m('Choose the correct correlative pair: “No sooner had the bell rung ___ the students stood up.”', ['when', 'than', 'then', 'while'], 1, '“No sooner” strictly pairs with “than” (whereas “Hardly / Scarcely” pairs with “when”).'),
      m('Choose the correct tag question: “Nobody called while I was away, ___?”', ['did he', 'didn’t they', 'did they', 'was it'], 2, 'Negative indefinite pronouns (“nobody”, “no one”) require a positive tag with “they”: “did they?”.'),
      m('Choose the correct question tag for an inclusive proposal: “Let us revise the chapter now, ___?”', ['will we', 'shall we', 'don’t we', 'aren’t we'], 1, 'Proposals beginning with “Let us / Let’s” take the standard tag question “shall we?”.'),
      m('Convert the imperative into Passive Voice: “Submit the assignment before Friday.”', ['The assignment is submit before Friday.', 'Let the assignment be submitted before Friday.', 'You are submitting the assignment.', 'The assignment submitted by you.'], 1, 'Imperative passive follows “Let + object + be + past participle (V3)”.'),
      m('Convert the modal sentence into Passive Voice: “Candidates must follow all rules.”', ['All rules must followed by candidates.', 'All rules must be followed by candidates.', 'All rules should following by candidates.', 'All rules have been follow.'], 1, 'Modal passive pattern is “modal + be + past participle (V3)”: “must be followed”.'),
      m('Reported speech with a scientific fact: The teacher said, “Water boils at 100 °C.”', ['The teacher said that water boiled at 100 °C.', 'The teacher said that water boils at 100 °C.', 'The teacher asked water to boil.', 'The teacher said water has boiled.'], 1, 'Universal truths and scientific laws remain in present simple even after a past reporting verb.'),
      m('Convert the optative sentence into Indirect Speech: She said, “May you succeed!”', ['She wished that I might succeed.', 'She told that may I succeed.', 'She asked if I succeeded.', 'She exclaimed I will succeed.'], 0, 'Optative wishes backshift “may” to “might” introduced by “wished/prayed that”.'),
      m('Select the grammatically correct sentence without a dangling modifier:', ['Walking through the gate, the tall minaret caught our eye.', 'Walking through the gate, we saw the tall minaret.', 'Walking through the gate, looking at the tall minaret.', 'Having walked the gate, the minaret saw us.'], 1, 'The subject immediately following the introductory participial phrase must perform the action (“we”).'),
      m('Choose the correct preposition: “Every employee must comply ___ safety regulations.”', ['to', 'on', 'with', 'over'], 2, 'The verb “comply” takes the fixed preposition “with”.'),
      m('Identify the correct usage between “fewer” and “less”:', ['There are less students present today.', 'There are fewer students present today.', 'She spent fewer water than yesterday.', 'We need fewer sugar in tea.'], 1, 'Use “fewer” with countable plural nouns (“students”) and “less” with uncountable nouns (“water”, “sugar”).'),
      m('Choose the sentence using an inverted third conditional correctly:', ['Had she studied harder, she would have topped the class.', 'Had she studied harder, she would top earlier.', 'Were she studied harder, she will top.', 'Did she study harder, she would have topped.'], 0, '“Had + subject + V3” omits “if” in formal third conditional clauses paired with “would have + V3”.'),
      m('Which phrasal verb means “to postpone to a later time”?', ['Call off', 'Put off', 'Look after', 'Give in'], 1, '“Put off” means postpone; “call off” means cancel; “look after” means care for; “give in” means yield.'),
      m('Choose the correct relative pronoun: “The student ___ essay won the prize is in HSSC-II.”', ['who', 'whom', 'whose', 'which'], 2, '“Whose” shows possessive ownership linking “student” to “essay”.'),
      m('Select the sentence with correct verb agreement for “a number of” vs “the number of”:', ['The number of applicants are rising.', 'A number of applicants has arrived.', 'The number of applicants is rising.', 'A number of applicant is here.'], 2, '“The number of + plural noun” takes a singular verb (“is”), whereas “A number of” takes a plural verb.'),
      m('Choose the correct verb after a “neither … nor” compound subject: “Neither the captain nor his teammates ___ satisfied.”', ['was', 'is', 'were', 'has been'], 2, 'With “neither … nor”, the verb agrees with the closer subject (“teammates” → plural “were”).'),
      m('Which sentence correctly distinguishes “affect” and “effect”?', ['Lack of sleep can effect exam performance.', 'Lack of sleep has a strong affect on focus.', 'Lack of sleep can negatively affect exam performance.', 'How does this affect has changed?'], 2, '“Affect” is ordinarily a verb (to influence), while “effect” is ordinarily a noun (result).'),
      m('Identify the figure of speech: “Speech is silver, but silence is golden.”', ['Onomatopoeia', 'Antithesis', 'Apostrophe', 'Synecdoche'], 1, 'Antithesis places contrasting ideas in parallel balanced grammatical structures for rhetorical impact.'),
    ],
    shortQ: [
      'Differentiate between a gerund and a present participle with one clear sentence example for each.',
      'Rewrite the following in Passive Voice: (a) “Open the laboratory window.” (b) “Students must submit journals on Monday.”',
      'Change into Indirect Speech: (a) He said, “Honesty is the best policy.” (b) She said to Ali, “Please lend me your notes.”',
      'Spot and correct the error in: (a) “Scarcely had he reached the hall than it started raining.” (b) “One of my friend live in Quetta.”',
      'Explain the rule distinguishing “The number of …” from “A number of …” with one original example each.',
      'Construct one sentence each illustrating Zero Conditional, First Conditional, Second Conditional, and Third Conditional.',
      'Distinguish between a bare infinitive and a full “to”-infinitive, naming three verbs that take bare infinitives.',
      'Rewrite cleanly to fix the dangling modifier: “Driving past the campus, the new library building looked impressive.”',
      'Explain the difference in meaning between the phrasal verbs “put off”, “call off”, and “carry out” using brief sentences.',
      'Differentiate between defining and non-defining relative clauses in terms of comma punctuation and essential meaning.',
    ],
    longQ: [
      'Explain the four main types of English Conditional Sentences (Zero, First, Second, Third) including their tense structures, communicative functions, and inverted formal variants.',
      'Write a comprehensive revision guide on Direct and Indirect Narration covering statements, universal truths, yes/no and WH-questions, commands/requests, and exclamatory sentences.',
      'Discuss the rules of Active and Passive Voice transformation across simple, continuous, perfect, modal, and imperative constructions, noting when a passive cannot be formed (intransitive verbs).',
      'Explain Verbals in English Grammar (Infinitives, Gerunds, and Participles), showing how each differs from a finite verb in function and tense.',
      'Analyse five common HSSC-II sentence-correction pitfalls (subject–verb agreement, correlative conjunctions, dangling modifiers, misplaced adverbs, and tense sequence) with corrected examples.',
      'Compare Simple, Compound, Complex, and Compound-Complex sentences, explaining coordinating vs subordinating conjunctions and punctuation rules (comma vs semicolon).',
    ],
    extraPoints: {
      0: [
        'Grammar Rule (Agreement): Words joined to a singular subject by “with, along with, as well as, in addition to” do NOT change the singular verb (“The principal, along with teachers, is inspecting the hall”).',
        'Conditionals Check: Never use “would” inside the “if”-clause in standard board grammar (“If I had studied” ✓, NOT “If I would have studied” ✗).',
      ],
      1: [
        'Verbals Tip: Test `-ing` words by replacing them with “it”. If “it” fits grammatically, it is a Gerund (noun); if it modifies a noun like an adjective, it is a Participle.',
        'Modals + Passive: Keep tense cues clean — Present necessity (“must obey → must be obeyed”), Past regret (“should have checked → should have been checked”).',
      ],
      2: [
        'Correlative Pairs: `Hardly / Scarcely ... when` | `No sooner ... than` | `Both ... and` | `Not only ... but also` | `Though / Although ... yet` (never “but”).',
        'Narration Time Shifts: `now → then`, `today → that day`, `yesterday → the previous day`, `tomorrow → the next day`, `ago → before`, `here → there`.',
      ],
      3: [
        'Punctuation Precision: Use a semicolon (`;`) before conjunctive adverbs (`however`, `therefore`, `moreover`) joining two independent clauses: “He studied hard; therefore, he succeeded.”',
      ],
      4: [
        'Phrasal Verbs Watch: `abide by` (rule), `accuse of` (crime), `comply with` (order), `prohibit from` (-ing), `prefer ... to` (never “than”), `senior/junior/inferior to`.',
      ],
    },
  },

  urdu: {
    mcqs: [
      m('وہ بے معنی لفظ جو کلام میں باقاعدہ لفظ (کلمہ) کے ساتھ بطور تکرار بول دیا جائے، مثلاً “روٹی ووٹی” میں “ووٹی” کیا کہلاتا ہے؟', ['اسمِ معرفہ', 'مہمل', 'حرفِ عطف', 'مصدر'], 1, 'بامعنی لفظ کو کلمہ اور اس کے ساتھ بے معنی بولے جانے والے لفظ کو مہمل کہتے ہیں (جیسے پانی وانی میں وانی)۔'),
      m('وہ اسمِ نکرہ جو کسی چیز کا چھوٹا پن یا حقارت ظاہر کرے (جیسے “باغ سے بغیچہ” یا “صندوق سے صندوقچہ”)، کیا کہلاتا ہے؟', ['اسمِ مکبر', 'اسمِ مصغر', 'اسمِ آلہ', 'اسمِ ظرف'], 1, 'اسمِ مصغر کسی اسم کی چھوٹی صورت ظاہر کرتا ہے، جبکہ اسمِ مکبر بڑائی ظاہر کرتا ہے (جیسے بات سے بتنگڑ، شاہ سے شہسوار)۔'),
      m('درج ذیل میں سے “اسمِ مکبر” کی درست مثال کون سی ہے؟', ['ڈبیا', 'بغیچہ', 'شہسوار', 'کھٹولا'], 2, '“شہسوار” اور “شاہراہ” بڑائی و عظمت کے معنی میں اسمِ مکبر ہیں، جبکہ باقی تین اسمِ مصغر ہیں۔'),
      m('وہ اسمِ نکرہ جو کسی اوزار یا ہتھیار کا نام بتائے (جیسے قلم، چاقو، ہتھوڑا)، کیا کہلاتا ہے؟', ['اسمِ ظرف', 'اسمِ آلہ', 'اسمِ کیفیت', 'اسمِ صوت'], 1, 'جس اسم سے کام کرنے کا آلہ یا اوزار ظاہر ہو وہ اسمِ آلہ کہلاتا ہے۔'),
      m('“بچپن”، “خوبصورتی” اور “گرمی” قواعد کی رو سے اسم کی کس قسم میں آتے ہیں؟', ['اسمِ آلہ', 'اسمِ عدد', 'اسمِ کیفیت (حاصل مصدر/مجرد)', 'اسمِ صوت'], 2, 'ایسے اسماء جو کسی حالت، احساس یا کیفیت کو ظاہر کریں (جنہیں چھوا نہ جا سکے) اسمِ کیفیت کہلاتے ہیں۔'),
      m('“جو محنت کرے گا، کامیاب ہوگا” میں لفظ “جو” کون سی ضمیر ہے؟', ['ضمیرِ استفہامیہ', 'ضمیرِ موصولہ', 'ضمیرِ تنکیری', 'ضمیرِ اشارہ'], 1, 'ضمیرِ موصولہ (جو، جس، جن) دو جملوں یا صفت و موصوف کا ربط جوڑتی ہے۔'),
      m('وہ فعل جس کا فاعل جملے میں معلوم اور موجود نہ ہو بلکہ مفعول فاعل کی جگہ لے لے (جیسے “خط لکھا گیا”)، کیا کہلاتا ہے؟', ['فعلِ معروف', 'فعلِ مجہول', 'فعلِ لازم', 'فعلِ امر'], 1, 'فعلِ مجہول (Passive) میں فاعل غائب رہتا ہے اور فعل کی نسبت مفعول کی طرف ہوتی ہے، جبکہ “احمد نے خط لکھا” فعلِ معروف ہے۔'),
      m('“احمد نے کھانا کھایا” اور “بچہ رویا” میں بالترتیب کون سے افعال استعمال ہوئے ہیں؟', ['لازم اور متعدی', 'متعدی اور لازم', 'ناقص اور مجہول', 'امر اور نہی'], 1, '“کھایا” کو مفعول (کھانا) کی ضرورت پڑی اس لیے متعدی ہے؛ “رویا” فاعل (بچہ) پر پورا ہو گیا اس لیے فعلِ لازم ہے۔'),
      m('وہ فعل جو کسی کام کے کرنے سے روکے یا منع کرے (مثلاً “جھوٹ مت بولو”)، کیا کہلاتا ہے؟', ['فعلِ امر', 'فعلِ نہی', 'فعلِ ماضی بعید', 'فعلِ استمراری'], 1, 'کسی کام کا حکم دینا فعلِ امر اور “مت/نہ” کے ساتھ منع کرنا فعلِ نہی کہلاتا ہے۔'),
      m('“وہ دوڑتا رہا ہے” یا “بارش ہو رہی تھی” زمانے اور ساخت کے اعتبار سے کس فعل کی مثالیں ہیں؟', ['ماضی بعید', 'فعلِ استمراری / جاری', 'فعلِ شکیہ', 'فعلِ مستقبل مطلق'], 1, 'جو فعل کسی کام کے مسلسل یا جاری رہنے کو ظاہر کرے وہ استمراری یا جاری کہلاتا ہے۔'),
      m('دو یا دو سے زیادہ الفاظ کا ایسا مجموعہ جس سے پورا مطلب سمجھ نہ آئے (جیسے “نیک لڑکا” یا “تختِ لاہور”)، کیا کہلاتا ہے؟', ['مرکبِ تام (جملہ)', 'مرکبِ ناقص', 'صنعتِ تضاد', 'قافیہ'], 1, 'مرکبِ ناقص نامکمل بات ہوتا ہے، جبکہ مرکبِ تام سے پورا مفہوم واضح ہو جاتا ہے۔'),
      m('“سُرخ گلاب” اور “ذہین طالب علم” قواعد میں کس مرکبِ ناقص کی مثالیں ہیں؟', ['مرکبِ اضافی', 'مرکبِ توصیفی', 'مرکبِ عطفی', 'مرکبِ عددی'], 1, 'صفت اور موصوف کے ملنے سے بننے والا مرکب، مرکبِ توصیفی کہلاتا ہے۔'),
      m('“باغِ جناح” اور “شاعرِ مشرق” میں “زیرِ اضافت” کی وجہ سے کون سا مرکب بنا ہے؟', ['مرکبِ جاری', 'مرکبِ عطفی', 'مرکبِ اضافی', 'مرکبِ امتزاجی'], 2, 'مضاف اور مضاف الیہ (کا، کے، کی یا زیرِ اضافت کے ساتھ) مل کر مرکبِ اضافی بناتے ہیں۔'),
      m('“شب و روز” اور “علم و ادب” میں حرف “و” کے ذریعے دو اسموں کو جوڑا گیا ہے؛ یہ کون سا مرکب ہے؟', ['مرکبِ توصیفی', 'مرکبِ عطفی', 'مرکبِ اشاری', 'مرکبِ تابع مہمل'], 1, 'حرفِ عطف (“و” یا “اور”) سے جڑے ہوئے اسم مرکبِ عطفی کہلاتے ہیں۔'),
      m('الفاظ سازی میں کسی بامعنی لفظ کے شروع میں لگائے جانے والے ٹکڑے (جیسے “ان پڑھ” میں “ان” یا “باادب” میں “با”) کو کیا کہتے ہیں؟', ['لاحقہ', 'سابقہ', 'تخلص', 'متعلق فعل'], 1, 'جو جز لفظ کے پہلے لگے وہ سابقہ (Prefix) اور جو آخر میں لگے (جیسے دار، مند، گر) وہ لاحقہ (Suffix) کہلاتا ہے۔'),
      m('مندرجہ ذیل میں سے کس لفظ میں “لاحقہ” استعمال ہوا ہے؟', ['بے خبر', 'لاعلم', 'ذمہ دار', 'ناسمجھ'], 2, '“ذمہ دار” میں “دار” لفظ کے آخر میں بطور لاحقہ آیا ہے؛ باقی تینوں میں “بے، لا، نا” سابقے ہیں۔'),
      m('رموزِ اوقاف میں جملے کے بیچ مختصر ترین توقف یا سلسلہ وار اسموں کو الگ کرنے کے لیے کون سی علامت لگائی جاتی ہے؟', ['ختمہ (۔)', 'سکتہ (،)', 'سوالیہ (؟)', 'ندائیہ (!)'], 1, 'سکتہ (Comma `،`) سب سے مختصر ٹھہراؤ کو ظاہر کرتا ہے، جبکہ وقفہ (`؛`) اس سے کچھ طویل ہوتا ہے۔'),
      m('کسی قول، کتاب کے عنوان یا اہم اقتباس کو بعینہ نقل کرتے وقت اس کے دونوں طرف کون سی علامت لگائی جاتی ہے؟', ['قوسین ( )', 'واوین (“ ”)', 'خط (—)', 'تفصیلیہ (:-)'], 1, 'کسی کی کہی ہوئی اصل بات یا اقتباس کو نمایاں کرنے کے لیے واوین (“ ”) استعمال ہوتے ہیں۔'),
      m('جب کوئی شاعر یا ادیب دو الفاظ استعمال کرے جن کا ظاہری مفہوم بھی ممکن ہو مگر اس سے مراد کوئی پوشیدہ یا غیر حقیقی معنی ہوں (جیسے “گھر کا چراغ بجھنا” بمعنی وفات)، اسے علمِ بیان میں کیا کہتے ہیں؟', ['تشبیہ', 'کنایہ', 'مبالغہ', 'سجع'], 1, 'کنایہ میں الفاظ کے حقیقی معنی مراد لیے جا سکتے ہیں، مگر اصل مقصد اس سے جڑا ہوا علامتی مفہوم ہوتا ہے۔'),
      m('“پورا شہر خوشی سے جھوم اٹھا” (جبکہ مراد شہر کے لوگ ہیں) — اس جملے میں حقیقی و مجازی معنوں کے درمیان تشبیہ کے بجائے غیر تشبیہی تعلق ہے؛ یہ علمِ بیان کی کون سی قسم ہے؟', ['تشبیہ', 'استعارہ', 'مجازِ مرسل', 'تلمیح'], 2, 'مجازِ مرسل میں لفظ حقیقی معنوں کے بجائے کسی تعلق (جیسے مکان بول کر مکین، یا جز بول کر کل مراد لینا) سے مجازی معنی میں آتا ہے۔'),
      m('شعر میں ایسے دو متضاد الفاظ اکٹھے لانا جن کے معنی ایک دوسرے کی ضد ہوں (مثلاً “صبح و شام” یا “آگ و پانی”)، کون سی صنعت ہے؟', ['صنعتِ تضاد (طباق)', 'صنعتِ حسنِ تعلیل', 'صنعتِ تکرار', 'لف و نشر'], 0, 'کلام میں متضاد یا الٹ معنی الفاظ کا خوبصورت اجتماع صنعتِ تضاد کہلاتا ہے۔'),
      m('شعر یا نثر میں ایک ہی مناسبت و تعلق سے کئی الفاظ جمع کرنا (مثلاً گل، بلبل، چمن، بہار اکٹھے بیان کرنا) کیا کہلاتا ہے؟', ['صنعتِ تضاد', 'مراعاۃ النظیر', 'صنعتِ ایہام', 'مبالغہ'], 1, 'ایسے الفاظ جمع کرنا جن میں تضاد کے بجائے باہمی مناسبت اور ربط ہو، صنعتِ مراعاۃ النظیر کہلاتا ہے۔'),
    ],
    shortQ: [
      'کلمہ اور مہمل میں فرق واضح کریں اور کلمہ کی تینوں بنیادی اقسام (اسم، فعل، حرف) کی ایک ایک مثال لکھیں۔',
      'اسمِ مصغر اور اسمِ مکبر کی تعریف لکھیں اور ہر ایک کی دو دو مثالیں دیں۔',
      'فعلِ معروف اور فعلِ مجہول میں کیا فرق ہے؟ دو جملوں کو معروف سے مجہول میں تبدیل کریں۔',
      'فعلِ لازم اور فعلِ متعدی کی تعریف مثالوں کے ساتھ لکھیں۔',
      'مرکبِ ناقص اور مرکبِ تام میں فرق واضح کرتے ہوئے مرکبِ اضافی اور مرکبِ توصیفی کی دو دو مثالیں دیں۔',
      'سابقے اور لاحقے سے کیا مراد ہے؟ “با”، “بے” کے سابقوں اور “مند”، “دار” کے لاحقوں سے دو دو الفاظ بنائیں۔',
      'رموزِ اوقاف میں سکتہ (،)، وقفہ (؛)، رابطہ (:) اور واوین (“ ”) کا استعمال مختصر مثالوں سے واضح کریں۔',
      'کنایہ اور مجازِ مرسل کی تعریف لکھیں اور دونوں کی ایک ایک روزمرہ مثال پیش کریں۔',
      'تذکیر و تانیث کے اعتبار سے ان الفاظ کو درست جملوں میں استعمال کریں: قلم، خبر، دہی، سانس۔',
      'ان غلط جملوں کی اصلاح کریں: (الف) “اس نے جھوٹ بولا اور شرمندہ نہ ہوا” کی جگہ بامحاورہ اصلاح، (ب) “میں نے لاہور جانا ہے”۔',
    ],
    longQ: [
      'اسمِ نکرہ کی اہم اقسام (اسمِ ذات، اسمِ مکبر، اسمِ مصغر، اسمِ آلہ، اسمِ ظرف، اسمِ صوت، اسمِ صفت) مفصل تعریف اور مثالوں کے ساتھ بیان کریں۔',
      'فعل کی اقسام بلحاظِ زمانہ و ساخت (ماضی کی چھ صورتیں، حال، مستقبل، امر، نہی، معروف اور مجہول) مثالوں سمیت تفصیل سے تحریر کریں۔',
      'اردو میں مرکبات کی درجہ بندی کریں؛ مرکبِ اضافی، مرکبِ توصیفی، مرکبِ عطفی اور مرکبِ جاری کو امتحانی مثالوں سے واضح کریں۔',
      'علمِ بیان کے چار بنیادی ارکان (تشبیہ، استعارہ، کنایہ اور مجازِ مرسل) کا تقابلی جائزہ پیش کریں اور ہر ایک کے لیے دو دو شعری یا نثری مثالیں لکھیں۔',
      'رموزِ اوقاف کی اہمیت بیان کرتے ہوئے آٹھ اہم علامات (ختمہ، سکتہ، وقفہ، رابطہ، تفصیلیہ، سوالیہ، فجائیہ/ندائیہ، واوین اور قوسین) کا استعمال مثالوں سے واضح کریں۔',
      'امتحانی پرچے میں جملوں کی درستی (اصلاحِ جملات) اور املا کے دس بنیادی اصول (تذکیر و تانیث، واحد جمع، حروفِ جار اور ہمزہ/نون غنہ) واضح کریں۔',
    ],
    extraPoints: {
      0: [
        'املا و قواعد یادداشت: اردو میں “میں نے لاہور جانا ہے” غلط اور “مجھے لاہور جانا ہے” درست محاورہ ہے؛ اسی طرح “برائے مہربانی” غلط اور “براہِ مہربانی” درست ترکیب ہے۔',
        'اصلاحِ جملات: “کو” اور “نے” کا استعمال فعلِ متعدی اور ماضی کے صیغوں میں خاص احتیاط سے دیکھیں؛ فاعلی “نے” عموماً فعلِ متعدی ماضی کے ساتھ آتا ہے۔',
      ],
      1: [
        'مرکبِ اضافی کا اصول: دو اردو الفاظ کے درمیان “زیرِ اضافت” لگانے کے بجائے “کا/کے/کی” استعمال ہوتا ہے؛ زیرِ اضافت عربی و فارسی اسماء کی تراکیب میں آتی ہے (مثلاً کتابِ علم، شہرِ لاہور)۔',
        'صنعتِ مراعاۃ النظیر اور تضاد میں فرق: تضاد میں الٹ الفاظ (رات و دن) ہوتے ہیں جبکہ مراعاۃ النظیر میں ہم رشتہ الفاظ (چاند، ستارے، آسمان) آتے ہیں۔',
      ],
      2: [
        'تذکیر و تانیث ٹرک: اردو میں “دہی” مذکر (“دہی کھٹا ہے”)، “سائیکل” مؤنث، “خبر” مؤنث (“تازہ خبر آئی”)، اور “قلم” بطور آلہ عام طور پر مذکر بولا جاتا ہے۔',
      ],
      3: [
        'علمِ بیان چارٹ: تشبیہ (حرفِ تشبیہ لازم) ← استعارہ (بعینہ وہی شے قرار دینا) ← کنایہ (ظاہری معنی کے ساتھ پوشیدہ مراد) ← مجازِ مرسل (تشبیہ کے بغیر جز/کل یا سبب/مسبب کا تعلق)۔',
      ],
    },
  },
};
