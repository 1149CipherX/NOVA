// ─────────────────────────────────────────────────────────────────────────────
// NOVA 11.60 · "Study Pack 1161" additive content expansion.
//
// Nothing here replaces existing data: each canonical file merges these arrays
// at its own export point (same pattern as expansionV1160Atlas.ts). Shapes and
// export names mirror the X20 template so merges stay additive; every MCQ has
// four unique options and a full explanation for the content audit.
// ─────────────────────────────────────────────────────────────────────────────

// ░░ Subjects ░░
export const X21_SUBJECTS: Record<string, {
  mcqs: { q: string; o: string[]; a: number; why: string }[];
  shortQ: string[];
  longQ: string[];
  extraPoints?: Record<number, string[]>;
}> = {
  cs: {
    mcqs: [
      { q: 'Which computational-thinking skill involves spotting similarities between problems so a known solution can be reused?', o: ['Abstraction', 'Decomposition', 'Pattern recognition', 'Debugging'], a: 2, why: 'Pattern recognition identifies shared structure between problems so a familiar solution can be adapted instead of starting from zero.' },
      { q: 'In a flowchart, which shape represents a process or calculation step?', o: ['Oval', 'Rectangle', 'Diamond', 'Parallelogram'], a: 1, why: 'A rectangle is the standard process symbol, while a diamond marks a decision and a parallelogram marks input or output.' },
      { q: 'Which search method works only on a sorted list and discards half of the remaining items at every step?', o: ['Binary search', 'Linear search', 'Hashing', 'Bubble sort'], a: 0, why: 'Binary search compares the target with the middle item and keeps only the half that can still contain it, so each step removes half the list.' },
      { q: 'What is the decimal value of the binary number 1101?', o: ['11', '15', '13', '9'], a: 2, why: 'The place values are 8, 4, 2 and 1, so 1101 equals 8 + 4 + 0 + 1 = 13.' },
      { q: 'Which network protocol translates a human-readable domain name into an IP address?', o: ['DHCP', 'DNS', 'FTP', 'SMTP'], a: 1, why: 'DNS (Domain Name System) resolves domain names to IP addresses so browsers can reach servers; DHCP assigns addresses and FTP and SMTP transfer files and mail.' },
      { q: 'A foreign key in a relational table is used to…', o: ['Make every column unique', 'Reference a key in another table', 'Encrypt stored values', 'Sort rows automatically'], a: 1, why: 'A foreign key stores a value that must match a candidate key in another table, which is how relationships between tables are enforced.' },
      { q: 'What is the main purpose of cache memory in a computer?', o: ['Permanently store user files', 'Replace the hard disk', 'Hold recently used data close to the CPU', 'Convert analog signals to digital'], a: 2, why: 'Cache is small, fast memory that keeps recently used instructions and data near the processor to reduce average access time.' },
      { q: 'Which data structure removes the most recently added item first?', o: ['Stack', 'Queue', 'Linked list', 'Array'], a: 0, why: 'A stack is last-in-first-out: the item pushed most recently is the first one popped, like a pile of plates.' },
      { q: 'How many bits are there in an IPv4 address?', o: ['16', '64', '128', '32'], a: 3, why: 'An IPv4 address is 32 bits long and is normally written as four decimal octets separated by dots.' },
      { q: 'In HTML, which element creates a clickable hyperlink?', o: ['<img>', '<a>', '<p>', '<table>'], a: 1, why: 'The anchor element <a> with an href attribute creates a link to another page, file or location.' },
    ],
    shortQ: [
      'Differentiate between a compiler and an interpreter, giving one advantage of each.',
      'Explain why a database index speeds up a search but can slow down an insert.',
      'Describe how a queue differs from a stack and name one real use of a queue.',
      'State three rules that a well-formed relational table should follow.',
      'Explain the difference between system software and application software with one example each.',
    ],
    longQ: [
      'Describe the stages of the software development life cycle and explain what is produced at the end of each stage.',
      'Explain how data is represented in binary inside a computer, and convert the decimal number 45 to binary and hexadecimal with working.',
    ],
    extraPoints: { 0: ['When a question asks for the output of a loop, trace every variable by hand before choosing an option.'] },
  },
  physics: {
    mcqs: [
      { q: 'Which of these is a scalar quantity?', o: ['Force', 'Velocity', 'Energy', 'Acceleration'], a: 2, why: 'Energy has magnitude but no direction, so it is a scalar; force, velocity and acceleration are all vectors.' },
      { q: 'According to Newton’s third law, when body A pushes body B, then…', o: ['B pushes A with a smaller force', 'B pushes A with an equal and opposite force', 'A stops moving', 'Both bodies move in the same direction'], a: 1, why: 'Action and reaction are equal in magnitude, opposite in direction and act on different bodies, so neither force cancels the other.' },
      { q: 'The work–energy theorem states that the net work done on a body equals its change in…', o: ['Kinetic energy', 'Potential energy', 'Momentum', 'Power'], a: 0, why: 'The net work done by all forces equals the change in kinetic energy, which is why stopping distance grows with the square of speed.' },
      { q: 'At the highest point of its path, the vertical component of a projectile’s velocity is…', o: ['Maximum', 'Equal to its horizontal component', 'Negative', 'Zero'], a: 3, why: 'Gravity decelerates the vertical motion until it momentarily stops at the peak, while the horizontal component continues unchanged.' },
      { q: 'While ice melts at its melting point, the heat supplied is used to…', o: ['Raise the temperature', 'Break the bonds between molecules', 'Increase pressure', 'Do no work at all'], a: 1, why: 'Latent heat of fusion weakens the bonds holding the solid lattice, so temperature stays constant until all the ice has melted.' },
      { q: 'The pressure at a point inside a liquid at rest depends on…', o: ['The shape of the container', 'The volume of liquid', 'The depth below the surface', 'The area of the surface'], a: 2, why: 'Liquid pressure equals density × gravity × depth, so it increases with depth and is independent of the container shape.' },
      { q: 'In a series circuit, which quantity is the same through every component?', o: ['Current', 'Voltage', 'Power', 'Resistance'], a: 0, why: 'There is only one path for charge in a series circuit, so the same current flows through each component in turn.' },
      { q: 'An echo is produced when sound is…', o: ['Absorbed by a soft surface', 'Refracted by warm air', 'Polarised by a slit', 'Reflected from a hard surface'], a: 3, why: 'A hard, distant surface reflects the sound back to the listener after a measurable delay, which we hear as an echo.' },
      { q: 'The half-life of a radioactive sample is the time in which…', o: ['All nuclei decay', 'Half of the undecayed nuclei decay', 'The mass doubles', 'The activity becomes zero'], a: 1, why: 'Half-life is the time for half of the radioactive nuclei present to decay, so the count rate falls to half its initial value.' },
      { q: 'The efficiency of a machine is calculated as…', o: ['Input energy × output energy', 'Output energy ÷ input energy × 100', 'Input power ÷ output power', 'Work done × time taken'], a: 1, why: 'Efficiency compares useful output with total input and is expressed as a percentage, so it can never exceed 100 percent.' },
    ],
    shortQ: [
      'State the difference between distance and displacement with one example of each.',
      'Explain why the temperature of a liquid stays constant while it boils.',
      'Describe how the current and voltage behave in a parallel circuit.',
      'Define power and state its relation to work and time.',
      'Explain why a body in uniform circular motion accelerates even when its speed is constant.',
    ],
    longQ: [
      'State Newton’s three laws of motion and give one everyday example of each law.',
      'Explain the conservation of energy with a worked example of a ball dropped from a height, including the energy at three points.',
    ],
    extraPoints: { 0: ['Draw the free-body diagram first; most force errors come from missing a contact force.'] },
  },
  math: {
    mcqs: [
      { q: 'The period of the function y = sin(2x) is…', o: ['π ÷ 2', 'π', '2π', '4π'], a: 1, why: 'For y = sin(bx), the period is 2π ÷ |b|; with b = 2 the period is 2π ÷ 2 = π.' },
      { q: 'The integral ∫ (1/x) dx is equal to…', o: ['x² ÷ 2 + C', '−1 ÷ x² + C', 'ln |x| + C', '1 ÷ x + C'], a: 2, why: 'The antiderivative of 1/x is the natural logarithm of the absolute value of x, plus an arbitrary constant.' },
      { q: 'The value of lim (x → 0) sin x ÷ x is…', o: ['0', '1', 'Infinity', 'Undefined'], a: 1, why: 'For very small angles sin x is almost equal to x in radians, so the ratio approaches 1.' },
      { q: 'The sum of the interior angles of a polygon with n sides is…', o: ['n × 180°', '(n − 2) × 90°', '(n + 2) × 180°', '(n − 2) × 180°'], a: 3, why: 'A polygon can be split into n − 2 triangles, each contributing 180°, so the interior angles add to (n − 2) × 180°.' },
      { q: 'The area of a sector of radius r and central angle θ (in radians) is…', o: ['½ r² θ', 'r θ', '2πr θ', 'πr² θ'], a: 0, why: 'A sector is the fraction θ ÷ 2π of the whole circle, and multiplying that fraction by πr² gives ½ r² θ.' },
      { q: 'The circle (x − h)² + (y − k)² = r² has its centre at…', o: ['(r, r)', '(h, −k)', '(h, k)', '(−h, −k)'], a: 2, why: 'The standard form subtracts the centre coordinates, so the centre is (h, k) and the radius is r.' },
      { q: 'For composite functions, the chain rule states that dy ÷ dx equals…', o: ['dy ÷ du + du ÷ dx', 'dy ÷ du × du ÷ dx', 'dy ÷ dx × du ÷ dx', 'du ÷ dy × dx ÷ du'], a: 1, why: 'The chain rule multiplies the outer derivative by the inner derivative, so dy ÷ dx = dy ÷ du × du ÷ dx.' },
      { q: 'If f′(x) is positive on an interval, then f is…', o: ['Decreasing', 'Constant', 'Concave down', 'Increasing'], a: 3, why: 'A positive first derivative means the tangent slope is positive, so the function rises as x increases across that interval.' },
      { q: 'If two straight lines are perpendicular and one has slope m, the other has slope…', o: ['−1 ÷ m', 'm', '1 ÷ m', '−m'], a: 0, why: 'Perpendicular slopes multiply to −1, so the second slope is the negative reciprocal of the first.' },
      { q: 'For any angle θ, sin²θ + cos²θ equals…', o: ['0', '2', '1', 'sin 2θ'], a: 2, why: 'This Pythagorean identity follows from the point (cos θ, sin θ) lying on the unit circle x² + y² = 1.' },
    ],
    shortQ: [
      'Define a function and explain the difference between its domain and its range.',
      'State the product rule for differentiation and apply it to x² sin x.',
      'Explain what a stationary point is and how the second derivative helps classify it.',
      'Convert 150° to radians and explain the conversion factor used.',
      'Describe the effect of the constants a, b and c on the graph of y = a sin(bx) + c.',
    ],
    longQ: [
      'Explain the concept of a limit, state three limit laws and evaluate a rational limit that needs factorisation.',
      'Derive the equation of a tangent to the curve y = x² at a general point and use it to find the tangent at x = 3.',
    ],
    extraPoints: { 0: ['Write the formula you intend to use before substituting numbers; it keeps method marks safe.'] },
  },
  english: {
    mcqs: [
      { q: 'Choose the correct verb: “Each of the students ___ a new workbook.”', o: ['have', 'has', 'are having', 'were having'], a: 1, why: 'The subject “each” is singular even though it is followed by a plural noun, so the singular verb “has” is required.' },
      { q: 'Which sentence is the correct passive form of “The teacher marked the papers”?', o: ['The papers marked the teacher.', 'The papers are marking by the teacher.', 'The papers were marked by the teacher.', 'The teacher was marked the papers.'], a: 2, why: 'The object becomes the subject, the verb becomes past participle with “were”, and the doer is introduced by “by”.' },
      { q: 'Report this sentence: He said, “I am tired.”', o: ['He said that I am tired.', 'He said that he was tired.', 'He says that he is tired.', 'He said that he is tired.'], a: 1, why: 'In reported speech the present tense shifts back to the past and the pronoun changes to match the speaker.' },
      { q: 'The idiom “hit the nail on the head” means…', o: ['To describe exactly the right thing', 'To hurt someone badly', 'To avoid a difficult question', 'To finish work late'], a: 0, why: 'To hit the nail on the head is to say or do exactly the right thing, matching the target precisely.' },
      { q: 'A metaphor differs from a simile because a metaphor…', o: ['Always uses “like”', 'Compares two unlike things without “like” or “as”', 'Repeats the first sound of words', 'Addresses an absent person'], a: 1, why: 'A simile compares with “like” or “as”, while a metaphor states the comparison directly without those words.' },
      { q: 'A semicolon is best used to…', o: ['End a question', 'Join two closely related independent clauses', 'Introduce a list after a verb', 'Mark a possessive noun'], a: 1, why: 'A semicolon links two complete clauses that are closely related, showing the connection without starting a new sentence.' },
      { q: 'The prefix “mis-” in “misunderstand” means…', o: ['Again', 'Before', 'Wrongly', 'Together'], a: 2, why: 'The prefix “mis-” adds the idea of error or wrongly, so “misunderstand” means to understand incorrectly.' },
      { q: 'The third conditional describes a situation that is…', o: ['Unreal in the past', 'Certain in the future', 'Habitual in the present', 'A direct command'], a: 0, why: 'The third conditional uses “had + past participle” with “would have” to imagine a different outcome in the past.' },
      { q: 'A gerund is a verb form that functions as a…', o: ['Preposition', 'Noun', 'Conjunction', 'Adverb of time'], a: 1, why: 'The -ing form used as the name of an activity, such as “Swimming is healthy”, acts as a noun.' },
      { q: 'The thesis statement of an essay should…', o: ['List every example', 'Ask the reader a question', 'Quote a dictionary', 'State the main claim clearly'], a: 3, why: 'A thesis states the central claim that the rest of the essay supports, giving the writing a single clear direction.' },
    ],
    shortQ: [
      'Define a dangling modifier and rewrite one faulty sentence to correct it.',
      'Explain the difference between direct and indirect speech with one example of each.',
      'Identify the figure of speech in “The wind whispered through the trees” and justify your answer.',
      'State three rules for writing a clear topic sentence.',
      'Differentiate between a phrase and a clause, giving one example of each.',
    ],
    longQ: [
      'Write a précis of a passage about the importance of reading, keeping it to about one third of the original length.',
      'Discuss how a writer uses tone, imagery and sentence structure to create suspense, referring to any prose text you have studied.',
    ],
    extraPoints: { 0: ['Underline the subject before choosing a verb form; agreement errors are the most common lost mark.'] },
  },
  urdu: {
    mcqs: [
      { q: 'محاورہ ”آنکھ کا تارا“ کے معنی ہیں:', o: ['بہت پیارا', 'بہت دور', 'بہت بڑا', 'بہت تیز'], a: 0, why: 'یہ محاورہ کسی عزیز یا پیارے شخص کے لیے استعمال ہوتا ہے، یعنی وہ آنکھوں کا نور ہے۔' },
      { q: 'درج ذیل میں اسمِ نکرہ کون سا ہے؟', o: ['لڑکا', 'یہ لڑکا', 'محمد', 'لاہور'], a: 0, why: 'نکرہ کسی عام یا غیر معین چیز کے لیے آتا ہے، جبکہ ”یہ لڑکا“، ”محمد“ اور ”لاہور“ معرفہ ہیں۔' },
      { q: 'فعلِ لازم کی مثال کون سی ہے؟', o: ['سونا', 'لکھنا', 'پڑھنا', 'کھانا'], a: 0, why: 'لازم فعل کا اثر صرف فاعل تک رہتا ہے اور مفعول کی ضرورت نہیں ہوتی، جیسے ”وہ سو گیا“۔' },
      { q: 'تشبیہ کے ارکان میں شامل نہیں ہے:', o: ['مشبہ', 'مشبہ بہ', 'وجہِ شبہ', 'مقطع'], a: 3, why: 'مقطع غزل کے آخری شعر کو کہتے ہیں، جبکہ تشبیہ کے ارکان مشبہ، مشبہ بہ، وجہِ شبہ اور اداتِ تشبیہ ہیں۔' },
      { q: 'غزل میں تخلص عام طور پر کس شعر میں آتا ہے؟', o: ['پہلے شعر', 'دوسرے شعر', 'آخری شعر', 'ہر شعر'], a: 2, why: 'غزل کا آخری شعر مقطع کہلاتا ہے اور اسی میں شاعر اپنا تخلص بیان کرتا ہے۔' },
      { q: 'ضرب المثل ”نو دو گیارہ ہونا“ کا مطلب ہے:', o: ['بھاگ جانا', 'حساب کرنا', 'جیت جانا', 'سو جانا'], a: 0, why: 'یہ ضرب المثل موقع دیکھ کر فوراً غائب ہو جانے یا بھاگ جانے کے معنی میں بولتے ہیں۔' },
      { q: '”کتاب“ کی جمع ہے:', o: ['کاتب', 'کتب', 'مکتوب', 'کتابیں پڑھنا'], a: 1, why: 'عربی قاعدے کے مطابق ”کتاب“ کی جمع ”کتب“ ہے، جس کا استعمال اردو میں بھی رائج ہے۔' },
      { q: '”روشنی“ کا متضاد لفظ ہے:', o: ['چمک', 'اجالا', 'اندھیرا', 'سورج'], a: 2, why: 'روشنی کے معنی اجالے کے ہیں، اس لیے اس کا متضاد ”اندھیرا“ ہے۔' },
      { q: 'اردو میں علامت ”؛“ کو کیا کہا جاتا ہے؟', o: ['سکتہ', 'وقفِ تام', 'سوالیہ نشان', 'نیم وقفہ'], a: 3, why: 'یہ علامت نیم وقفہ کہلاتی ہے اور دو قریبی جملوں کے درمیان مختصر توقف کے لیے استعمال ہوتی ہے۔' },
      { q: '”خوش“ کا مترادف لفظ ہے:', o: ['غمگین', 'مسرور', 'تھکا', 'پریشان'], a: 1, why: '”مسرور“ کے معنی خوش یا شادمان کے ہیں، اس لیے یہ ”خوش“ کا مترادف ہے۔' },
    ],
    shortQ: [
      'اسمِ معرفہ اور اسمِ نکرہ میں فرق مثالوں کے ساتھ واضح کریں۔',
      'محاورہ اور ضرب المثل میں کیا فرق ہے؟ دونوں کی ایک ایک مثال دیں۔',
      'تشبیہ اور استعارہ کے فرق کو مثالوں سے سمجھائیں۔',
      'غزل اور نظم کے بنیادی فرق بیان کریں۔',
      'رموزِ اوقاف کے پانچ نشانات لکھیں اور ہر ایک کا استعمال بتائیں۔',
    ],
    longQ: [
      'اردو زبان میں سابقوں اور لاحقوں کے استعمال پر نوٹ لکھیں اور پانچ نئے الفاظ بنا کر دکھائیں۔',
      'کسی ایک غزل کے مقطع کی تشریح کریں اور اس میں استعمال ہونے والی صنعتوں کی نشاندہی کریں۔',
    ],
    extraPoints: { 0: ['تشریح میں پہلے مفہوم، پھر صنعتیں اور آخر میں پیغام لکھیں؛ ہر حصے کے الگ نشانات ہوتے ہیں۔'] },
  },
  tarjuma: {
    mcqs: [
      { q: 'عربی میں ”الـ“ کو کیا کہا جاتا ہے؟', o: ['حرفِ جر', 'حرفِ تعریف', 'حرفِ عطف', 'حرفِ نفی'], a: 1, why: '”الـ“ اسم کو معرفہ بناتا ہے، اسی لیے اسے حرفِ تعریف کہا جاتا ہے۔' },
      { q: 'جملہ اسمیہ کی پہچان کیا ہے؟', o: ['مبتدا اور خبر سے شروع ہونا', 'فعل سے شروع ہونا', 'حرفِ جر سے شروع ہونا', 'سوالیہ نشان پر ختم ہونا'], a: 0, why: 'جملہ اسمیہ اسم سے شروع ہوتا ہے اور اس میں مبتدا و خبر ہوتے ہیں، جبکہ جملہ فعلیہ فعل سے شروع ہوتا ہے۔' },
      { q: 'فعلِ مضارع کا زمانہ کیا ہے؟', o: ['صرف ماضی', 'صرف ماضی بعید', 'حال یا مستقبل', 'صرف امر'], a: 2, why: 'فعلِ مضارع حال اور مستقبل دونوں زمانوں کے لیے آتا ہے، سیاق و سباق سے زمانہ متعین ہوتا ہے۔' },
      { q: 'ضمیرِ منفصل کی مثال کون سی ہے؟', o: ['کِتَابُهُ', 'هُوَ', 'بِهِ', 'لَهُمْ'], a: 1, why: '”هُوَ“ الگ لفظ کے طور پر آتا ہے، اس لیے منفصل ضمیر ہے؛ باقی مثالیں متصل ضمیروں کی ہیں۔' },
      { q: 'درج ذیل میں حرفِ جر کون سا ہے؟', o: ['کَتَبَ', 'کِتَاب', 'هُوَ', 'مِنْ'], a: 3, why: '”مِنْ“ کا معنی ”سے“ ہے اور یہ اسم کو مجرور کرتا ہے، اس لیے یہ حرفِ جر ہے۔' },
      { q: '”کِتَاب“ کی جمع ہے:', o: ['کُتُب', 'کَاتِب', 'مَکْتَب', 'کِتَابَة'], a: 0, why: '”کُتُب“ ”کِتَاب“ کی جمع ہے، جبکہ باقی الفاظ مختلف معانی کے لیے آتے ہیں۔' },
      { q: 'مؤنث اسم کی نشاندہی کریں:', o: ['طَالِب', 'طَالِبَة', 'مُعَلِّم', 'کَاتِب'], a: 1, why: 'آخر میں ”ة“ آنے سے اسم مؤنث بن جاتا ہے، اس لیے ”طَالِبَة“ مؤنث ہے۔' },
      { q: 'فعلِ امر کی مثال کون سی ہے؟', o: ['کَتَبَ', 'یَکْتُبُ', 'اِقْرَأْ', 'لَمْ یَکْتُبْ'], a: 2, why: '”اِقْرَأْ“ کے معنی ”پڑھو“ ہیں، یعنی یہ حکم یا درخواست کے لیے آتا ہے، اس لیے فعلِ امر ہے۔' },
      { q: 'قرآن کریم کے اعجاز میں شامل پہلو کون سا ہے؟', o: ['فصاحت و بلاغت', 'طویل الفاظ', 'غیر واضح معانی', 'صرف شاعری'], a: 0, why: 'قرآن کا کلام اپنی فصاحت و بلاغت اور معانی کی گہرائی میں عربی زبان کے ماہرین کو بھی عاجز کرتا ہے۔' },
      { q: 'سورۃ الفاتحہ میں کتنی آیات ہیں؟', o: ['پانچ', 'چھ', 'نو', 'سات'], a: 3, why: 'سورۃ الفاتحہ مکی سورت ہے اور اس میں سات آیات ہیں؛ یہ نماز کے ہر رکعت میں پڑھی جاتی ہے۔' },
    ],
    shortQ: [
      'اسم، فعل اور حرف میں فرق مثالوں کے ساتھ بیان کریں۔',
      'حروفِ جر کے معانی اور ان کے اثر کو دو مثالوں سے واضح کریں۔',
      'ضمیرِ متصل اور ضمیرِ منفصل میں فرق لکھیں۔',
      'جملہ اسمیہ اور جملہ فعلیہ کی پہچان اور دو دو مثالیں دیں۔',
      'قرآن کریم کے ترجمے میں سیاق و سباق کی اہمیت پر مختصر نوٹ لکھیں۔',
    ],
    longQ: [
      'سورۃ الفاتحہ کا ترجمہ لکھیں اور اس میں بیان کردہ توحید و رحمت کے پیغام پر نوٹ لکھیں۔',
      'عربی میں واحد، تثنیہ اور جمع کے قواعد کو مثالوں کے ساتھ بیان کریں اور تین اسماء کی تبدیلی دکھائیں۔',
    ],
    extraPoints: { 0: ['ترجمہ کرتے وقت پہلے جملے کی قسم (اسمیہ یا فعلیہ) پہچانیں، پھر الفاظ کے معانی لگائیں۔'] },
  },
  pakstudies: {
    mcqs: [
      { q: 'Which institution was inaugurated in 1948 to serve as Pakistan’s central bank?', o: ['National Bank of Pakistan', 'State Bank of Pakistan', 'Federal Board of Revenue', 'Pakistan Stock Exchange'], a: 1, why: 'The State Bank of Pakistan was inaugurated in July 1948 as the central bank responsible for issuing currency and regulating banks.' },
      { q: 'The Lahore Resolution was passed in…', o: ['1940', '1930', '1946', '1906'], a: 0, why: 'The Lahore Resolution of 23 March 1940 demanded independent states in the Muslim-majority regions of the subcontinent.' },
      { q: 'Pakistan’s first constitution came into force in…', o: ['1947', '1956', '1962', '1973'], a: 1, why: 'The Constitution of 1956 was the first constitution of Pakistan and declared the country an Islamic republic.' },
      { q: 'Benazir Bhutto became the first woman Prime Minister of Pakistan in…', o: ['1977', '1985', '1988', '1990'], a: 2, why: 'She took office in December 1988 after the general elections held following the end of General Zia-ul-Haq’s rule.' },
      { q: 'Pakistan became a member of the United Nations in…', o: ['1945', '1948', '1950', '1947'], a: 3, why: 'Pakistan joined the United Nations in September 1947, shortly after independence.' },
      { q: 'Which amendment to the Constitution removed the concurrent legislative list?', o: ['18th Amendment', '8th Amendment', '13th Amendment', '21st Amendment'], a: 0, why: 'The 18th Amendment of 2010 devolved many subjects to the provinces and abolished the concurrent list.' },
      { q: 'Allama Iqbal presented his idea of a separate Muslim state in his Allahabad Address of…', o: ['1928', '1929', '1930', '1933'], a: 2, why: 'In the 1930 Allahabad Address Iqbal argued for a consolidated Muslim state in the north-west of the subcontinent.' },
      { q: 'The Simla Deputation met the Viceroy in…', o: ['1905', '1906', '1909', '1916'], a: 1, why: 'In 1906 a Muslim delegation led by Sir Aga Khan presented demands for separate representation, leading to the founding of the Muslim League.' },
      { q: 'K2 lies in which mountain range?', o: ['Himalaya', 'Hindu Kush', 'Karakoram', 'Sulaiman'], a: 2, why: 'K2, the second-highest peak in the world, stands in the Karakoram range on the Pakistan–China border.' },
      { q: 'Tarbela Dam is built on which river?', o: ['Indus', 'Jhelum', 'Chenab', 'Ravi'], a: 0, why: 'Tarbela Dam is built on the Indus River and is one of the largest earth-filled dams in the world.' },
    ],
    shortQ: [
      'Discuss the role of the Senate in Pakistan’s federal legislature.',
      'Explain why the Lahore Resolution is considered a turning point in the freedom movement.',
      'Explain how the Eighteenth Amendment changed the balance of powers between the federation and the provinces.',
      'Write a note on the importance of the Indus Waters Treaty for Pakistan’s agriculture.',
      'Identify three factors that affect the climate of Pakistan.',
    ],
    longQ: [
      'Trace the constitutional development of Pakistan from 1947 to 1973, mentioning the main obstacles at each stage.',
      'Discuss the role of agriculture in Pakistan’s economy and suggest three measures to improve crop yields.',
    ],
    extraPoints: { 0: ['Learn the four constitutional dates 1949, 1956, 1962 and 1973 as one chain; exam questions rarely ask only one.'] },
  },
};

// ░░ Facts ░░
export type X21FactTopic = 'Science' | 'Space' | 'Math' | 'Computing' | 'History' | 'Body & Mind' | 'Nature';
export interface X21Fact { id: string; topic: X21FactTopic; text: string }
export const X21_FACTS: X21Fact[] = [
  { id: 'f-sci-37', topic: 'Science', text: 'A teaspoon of neutron-star material would weigh billions of tonnes on Earth because its matter is packed far more tightly than anything on our planet.' },
  { id: 'f-space-37', topic: 'Space', text: 'Venus spins so slowly that one rotation takes longer than its whole trip around the Sun, so its day is longer than its year.' },
  { id: 'f-math-37', topic: 'Math', text: 'The repeating decimal 0.999… is not almost 1; it is exactly equal to 1, which can be shown by subtracting one third from one.' },
  { id: 'f-cs-37', topic: 'Computing', text: 'The first recorded computer bug was a moth taped into a 1947 logbook by engineers working on the Harvard Mark II.' },
  { id: 'f-hist-37', topic: 'History', text: 'The Rosetta Stone carried one decree in three scripts, which gave scholars the key to reading ancient Egyptian hieroglyphs.' },
  { id: 'f-mind-37', topic: 'Body & Mind', text: 'The adult brain is only about two percent of body weight yet uses roughly twenty percent of the energy burned at rest.' },
  { id: 'f-nat-37', topic: 'Nature', text: 'Some species of bamboo can grow close to a metre in a single day, making them among the fastest-growing plants on Earth.' },
  { id: 'f-sci-38', topic: 'Science', text: 'Water expands as it freezes, so ice is less dense than liquid water and floats instead of sinking to the bottom.' },
  { id: 'f-space-38', topic: 'Space', text: 'A single day on Mercury lasts about 59 Earth days, while its year lasts only 88 Earth days.' },
  { id: 'f-math-38', topic: 'Math', text: 'Any triangle with sides in the ratio 3 : 4 : 5 is always a right triangle, which builders used long before Pythagoras wrote it down.' },
  { id: 'f-cs-38', topic: 'Computing', text: 'One byte can hold 256 different bit patterns, which is why pixel colour values and many file formats stop at 255.' },
  { id: 'f-hist-38', topic: 'History', text: 'The Silk Road carried mathematics, paper and religions between Asia and Europe as well as silk and spices.' },
  { id: 'f-mind-38', topic: 'Body & Mind', text: 'The human body contains more than 600 skeletal muscles, and the smallest of them sit inside the middle ear.' },
  { id: 'f-nat-38', topic: 'Nature', text: 'Underground fungal threads can link the roots of different trees and move water and nutrients between them.' },
  { id: 'f-sci-39', topic: 'Science', text: 'Sound travels roughly fifteen times faster through steel than through air because steel is far stiffer and less compressible.' },
];

// ░░ Quotes ░░
export type X21QuoteTheme = 'Learning' | 'Effort' | 'Wisdom' | 'Courage' | 'Focus';
export interface X21Quote { id: string; theme: X21QuoteTheme; text: string; by: string }
export const X21_QUOTES: X21Quote[] = [
  { id: 'q-x21-1', theme: 'Learning', text: 'I am still learning.', by: 'Michelangelo' },
  { id: 'q-x21-2', theme: 'Effort', text: 'Little by little, one travels far.', by: 'attributed to J. R. R. Tolkien' },
  { id: 'q-x21-3', theme: 'Wisdom', text: 'Knowing yourself is the beginning of all wisdom.', by: 'Aristotle' },
  { id: 'q-x21-4', theme: 'Courage', text: 'Courage is resistance to fear, mastery of fear, not absence of fear.', by: 'Mark Twain' },
  { id: 'q-x21-5', theme: 'Focus', text: 'Concentrate all your thoughts upon the work at hand.', by: 'Alexander Graham Bell' },
  { id: 'q-x21-6', theme: 'Wisdom', text: 'The only true wisdom is in knowing you know nothing.', by: 'Socrates' },
  { id: 'q-x21-7', theme: 'Effort', text: 'Great things are done by a series of small things brought together.', by: 'Vincent van Gogh' },
  { id: 'q-x21-8', theme: 'Courage', text: 'It is not death that a man should fear, but he should fear never beginning to live.', by: 'Marcus Aurelius' },
  { id: 'q-x21-9', theme: 'Focus', text: 'Do the hard jobs first. The easy jobs will take care of themselves.', by: 'Dale Carnegie' },
  { id: 'q-x21-10', theme: 'Learning', text: 'A capacity and taste for reading gives access to whatever has already been discovered by others.', by: 'Abraham Lincoln' },
  { id: 'q-x21-11', theme: 'Wisdom', text: 'Turn your wounds into wisdom.', by: 'Oprah Winfrey' },
  { id: 'q-x21-12', theme: 'Courage', text: 'You gain strength, courage and confidence by every experience in which you really stop to look fear in the face.', by: 'Eleanor Roosevelt' },
];

// ░░ Riddles ░░
export interface X21Riddle { id: string; kind: 'Word' | 'Math & Logic' | 'Computer Science'; q: string; a: string; hint: string; why?: string }
export const X21_RIDDLES: X21Riddle[] = [
  { id: 'r-x21-1', kind: 'Computer Science', q: 'I am the smallest unit of data a computer can store, and I hold only a zero or a one. What am I?', a: 'A bit.', hint: 'Eight of me make a byte.', why: 'A bit is one binary digit, the smallest distinct unit of information in computing.' },
  { id: 'r-x21-2', kind: 'Computer Science', q: 'I am a named storage box whose value can change while a program runs. What am I?', a: 'A variable.', hint: 'A constant is my stubborn cousin.', why: 'A variable pairs a name with a memory location whose stored value can be updated.' },
  { id: 'r-x21-3', kind: 'Math & Logic', q: 'I am the square of a number whose square root is nine. What number am I?', a: '81.', hint: 'Work from the square root outwards.', why: 'The square root is 9, and 9 squared equals 81.' },
  { id: 'r-x21-4', kind: 'Math & Logic', q: 'I am the slope of a perfectly horizontal line. What number am I?', a: 'Zero.', hint: 'The line neither rises nor falls.', why: 'Slope is rise over run; a horizontal line has no rise, so its slope is zero.' },
  { id: 'r-x21-5', kind: 'Word', q: 'I am a three-letter word. Add two letters to me and I mean fewer. What am I?', a: 'Few.', hint: 'The two letters are a common comparative ending.', why: 'Adding -er to “few” gives “fewer”, which means a smaller number.' },
  { id: 'r-x21-6', kind: 'Word', q: 'I am the letter that sits at the end of every rainbow. What am I?', a: 'The letter W.', hint: 'Look at the spelling, not the sky.', why: 'The word “rainbow” ends with the letter w, so the answer is a letter trick.' },
  { id: 'r-x21-7', kind: 'Math & Logic', q: 'I am an odd number between 20 and 30. My two digits add up to five. What am I?', a: '23.', hint: 'Try the odd candidates one by one.', why: '2 + 3 = 5 and 23 is odd and lies between 20 and 30.' },
  { id: 'r-x21-8', kind: 'Math & Logic', q: 'A farmer has 17 sheep and all but 9 run away. How many sheep are left?', a: 'Nine.', hint: 'Read “all but 9” literally.', why: '“All but 9” means every sheep except nine left, so nine remain.' },
  { id: 'r-x21-9', kind: 'Computer Science', q: 'I am the work of finding, reproducing and repairing faults in a program. What am I?', a: 'Debugging.', hint: 'The name comes from removing an insect.', why: 'Debugging is the systematic process of locating and fixing defects in software.' },
  { id: 'r-x21-10', kind: 'Word', q: 'Radar and level read the same in both directions. What is the name for a word like this?', a: 'A palindrome.', hint: 'It comes from Greek words for running back again.', why: 'A palindrome reads identically forwards and backwards, at the level of letters or words.' },
  { id: 'r-x21-11', kind: 'Math & Logic', q: 'Divide the degrees in a right angle by the number of sides of a triangle. What is the result?', a: '30.', hint: '90 divided by 3.', why: 'A right angle is 90 degrees and a triangle has 3 sides, so 90 ÷ 3 = 30.' },
  { id: 'r-x21-12', kind: 'Computer Science', q: 'I am a loop whose condition never becomes false, so the program never leaves me. What am I?', a: 'An infinite loop.', hint: 'It usually freezes the screen.', why: 'An infinite loop repeats forever because its exit condition can never be satisfied.' },
];

// ░░ Glossary ░░
export interface X21Term { t: string; s: 'CS' | 'PHY' | 'MATH' | 'ENG' | 'PAK'; d: string }
const T21 = (s: X21Term['s'], t: string, d: string): X21Term => ({ s, t, d });
export const X21_GLOSSARY: X21Term[] = [
  T21('CS', 'Thread', 'The smallest sequence of programmed instructions that a scheduler can run independently inside a process.'),
  T21('CS', 'Garbage collection', 'Automatic reclamation of memory that a program can no longer reach, so the programmer does not free it by hand.'),
  T21('CS', 'Semaphore', 'A shared counter used to coordinate threads, allowing a fixed number of them into a critical section at once.'),
  T21('CS', 'Load balancing', 'Distributing incoming work across several servers so that no single machine becomes the bottleneck.'),
  T21('CS', 'Zero-day vulnerability', 'A software flaw that is exploited before the vendor has released a patch or even knows about it.'),
  T21('CS', 'Packet', 'A small unit of data carrying addresses and control information that is routed independently across a network.'),
  T21('PHY', 'Projectile', 'A body thrown into the air that moves under gravity alone after launch, following a curved path.'),
  T21('PHY', 'Free fall', 'Motion in which gravity is the only force acting, so every body falls with the same acceleration in a vacuum.'),
  T21('PHY', 'Moment of inertia', 'A body’s resistance to a change in its rotation, depending on mass and how that mass is spread around the axis.'),
  T21('PHY', 'Latent heat of fusion', 'The energy needed to change a unit mass of solid into liquid at its melting point without changing temperature.'),
  T21('PHY', 'Specific heat capacity', 'The energy required to raise the temperature of one kilogram of a substance by one kelvin.'),
  T21('PHY', 'Thermal equilibrium', 'The state in which two bodies in contact exchange no net heat because they are at the same temperature.'),
  T21('MATH', 'Absolute value', 'The distance of a number from zero on the number line, written with vertical bars and never negative.'),
  T21('MATH', 'Composite function', 'A function formed by applying one function to the output of another, written as f(g(x)).'),
  T21('MATH', 'Even and odd functions', 'An even function satisfies f(−x) = f(x); an odd function satisfies f(−x) = −f(x).'),
  T21('MATH', 'Sigma notation', 'A compact way of writing a sum using the Greek capital letter sigma with an index and its limits.'),
  T21('MATH', 'Unit circle', 'The circle of radius one centred at the origin, used to define sine and cosine for every angle.'),
  T21('ENG', 'Metonymy', 'Naming something by a closely associated object, as when “the crown” stands for the monarchy.'),
  T21('ENG', 'Synecdoche', 'A figure in which a part stands for the whole or the whole for a part, such as “all hands on deck”.'),
  T21('ENG', 'Assonance', 'The repetition of similar vowel sounds inside nearby words, often used to create a musical effect.'),
  T21('ENG', 'Consonance', 'The repetition of consonant sounds, especially at the ends of words, for rhythm or emphasis.'),
  T21('ENG', 'Soliloquy', 'A speech in which a character alone on stage reveals private thoughts to the audience.'),
  T21('ENG', 'Cliché', 'An expression so overused that it has lost its freshness and much of its meaning.'),
  T21('PAK', 'Khilafat Movement', 'A mass campaign of 1919–1924 that defended the Ottoman caliphate and helped politicise Indian Muslims.'),
  T21('PAK', 'Lucknow Pact', 'The 1916 agreement between the Muslim League and Congress on separate electorates and shared demands.'),
  T21('PAK', 'Partition of Bengal', 'The 1905 division of Bengal, reversed in 1911, which stirred Muslim political organisation in the east.'),
  T21('PAK', 'Fiscal deficit', 'The gap between government spending and government revenue in a year, usually covered by borrowing.'),
  T21('PAK', 'Special Economic Zone', 'A designated area with tax and trade incentives intended to attract industry and foreign investment.'),
];

// ░░ Timeline events ░░
export interface X21Event { y: number; when: string; t: string; d: string; track: 'Pakistan Movement' | 'State & Constitution' | 'Science & Computing' | 'Islamic History' }
const E21 = (track: X21Event['track'], y: number, when: string, t: string, d: string): X21Event => ({ track, y, when, t, d });
export const X21_EVENTS: X21Event[] = [
  E21('Pakistan Movement', 1905, '1905', 'Partition of Bengal', 'Viceroy Curzon divided Bengal in 1905, stirring political organisation that later shaped Muslim politics in the east.'),
  E21('Pakistan Movement', 1911, '1911', 'Annulment of Partition of Bengal', 'The partition was reversed in 1911, which many Muslim leaders saw as a broken promise and a spur to separate representation.'),
  E21('Pakistan Movement', 1931, '1931', 'Second Round Table Conference', 'Held in London with Gandhi attending as the sole Congress representative while the Muslim League delegation pressed its demands.'),
  E21('Pakistan Movement', 1946, '1946', 'Interim Government formed', 'An interim government took office in September 1946 while the Muslim League initially declined to join it.'),
  E21('State & Constitution', 1947, '15 Aug 1947', 'First cabinet of Pakistan sworn in', 'Liaquat Ali Khan became the first Prime Minister and led the first cabinet of the new state.'),
  E21('State & Constitution', 1977, '5 Jul 1977', 'General elections and martial law', 'Elections were followed by a military takeover in July 1977, opening a period of martial law under Zia-ul-Haq.'),
  E21('State & Constitution', 1997, '1997', 'Thirteenth Amendment passed', 'The amendment removed the president’s power to dismiss the National Assembly, strengthening the Prime Minister’s office.'),
  E21('State & Constitution', 2013, '2013', 'First democratic transfer of power', 'The 2013 general elections marked the first peaceful transfer of power from one elected civilian government to another.'),
  E21('State & Constitution', 2007, '3 Nov 2007', 'National Emergency proclaimed', 'Emergency rule was imposed in November 2007 and lifted after the general elections of early 2008.'),
  E21('Science & Computing', 1752, '1752', 'Franklin’s kite experiment', 'Benjamin Franklin used a kite in a thunderstorm to show that lightning carries the same kind of electricity as sparks.'),
  E21('Science & Computing', 1926, '1926', 'Baird demonstrates television', 'John Logie Baird gave the first public demonstration of a mechanical television system transmitting moving images.'),
  E21('Science & Computing', 1975, '1975', 'Altair 8800 kit launched', 'The Altair 8800 microcomputer kit sparked the hobbyist computing movement and inspired early software firms.'),
  E21('Science & Computing', 2008, '2008', 'Bitcoin whitepaper published', 'A pseudonymous author published the design of a peer-to-peer electronic cash system secured by proof of work.'),
  E21('Islamic History', 680, '680', 'Battle of Karbala', 'The battle at Karbala in 680 CE ended with the martyrdom of Imam Husayn ibn Ali and became a defining event in Islamic history.'),
  E21('Islamic History', 1492, '1492', 'Fall of Granada', 'Granada surrendered in 1492, ending nearly eight centuries of Muslim rule in the Iberian Peninsula.'),
];

// ░░ General knowledge ░░
export interface X21GkItem { id: string; cat: 'Pakistan GK' | 'World Geography' | 'Organisations' | 'Science & Space' | 'History & Milestones' | 'Honours & Records'; q: string; a: string; examTip: string; tags: string[] }
export const X21_GK_ITEMS: X21GkItem[] = [
  { id: 'x21-gk-1', cat: 'Pakistan GK', q: 'Which Pakistani city is known as the “City of Textiles”?', a: 'Faisalabad', examTip: 'Faisalabad was earlier called Lyallpur and remains a major textile manufacturing hub.', tags: ['cities', 'industry'] },
  { id: 'x21-gk-2', cat: 'Pakistan GK', q: 'Which mountain range runs along the border between Pakistan and China near the Khunjerab Pass?', a: 'The Karakoram range', examTip: 'Connect Karakoram with K2, Khunjerab and the Karakoram Highway in one mental map.', tags: ['mountains', 'geography'] },
  { id: 'x21-gk-3', cat: 'Pakistan GK', q: 'What is the name of Pakistan’s national flower?', a: 'Jasmine (Chambeli)', examTip: 'Jasmine appears on national symbols lists alongside the national tree and animal.', tags: ['national symbols'] },
  { id: 'x21-gk-4', cat: 'World Geography', q: 'Which country is the world’s largest archipelago by number of islands?', a: 'Indonesia', examTip: 'Indonesia spans more than 17,000 islands and sits on the Pacific Ring of Fire.', tags: ['islands', 'asia'] },
  { id: 'x21-gk-5', cat: 'World Geography', q: 'Which is the largest island in the Mediterranean Sea?', a: 'Sicily', examTip: 'Sicily belongs to Italy and lies just off its toe; Sardinia is the second largest.', tags: ['islands', 'europe'] },
  { id: 'x21-gk-6', cat: 'World Geography', q: 'Which desert is often called the driest non-polar desert on Earth?', a: 'The Atacama Desert', examTip: 'The Atacama stretches along the Pacific coast of northern Chile and Peru.', tags: ['deserts', 'climate'] },
  { id: 'x21-gk-7', cat: 'Organisations', q: 'Which organisation publishes the annual World Development Report?', a: 'The World Bank', examTip: 'The World Bank is headquartered in Washington, DC and focuses on development finance and research.', tags: ['economics', 'development'] },
  { id: 'x21-gk-8', cat: 'Organisations', q: 'Where is the headquarters of the International Court of Justice located?', a: 'The Peace Palace in The Hague, Netherlands', examTip: 'The ICJ is the principal judicial organ of the United Nations and sits in The Hague.', tags: ['united nations', 'law'] },
  { id: 'x21-gk-9', cat: 'Science & Space', q: 'Which is the largest moon of Saturn?', a: 'Titan', examTip: 'Titan is larger than the planet Mercury and has a thick nitrogen atmosphere.', tags: ['space', 'planets'] },
  { id: 'x21-gk-10', cat: 'Science & Space', q: 'Which blood type is called the universal donor?', a: 'O negative', examTip: 'O-negative red cells lack A, B and Rh antigens, so they can be given to many patients in emergencies.', tags: ['biology', 'health'] },
  { id: 'x21-gk-11', cat: 'Science & Space', q: 'Which planet has the shortest day in our Solar System?', a: 'Jupiter', examTip: 'Jupiter rotates once in under ten hours despite being the largest planet.', tags: ['space', 'planets'] },
  { id: 'x21-gk-12', cat: 'History & Milestones', q: 'In which year did the Chernobyl nuclear disaster occur?', a: '1986', examTip: 'Reactor 4 at the Chernobyl plant in Ukraine exploded in April 1986.', tags: ['disasters', 'nuclear'] },
  { id: 'x21-gk-13', cat: 'History & Milestones', q: 'In which year did the First World War begin?', a: '1914', examTip: 'It started in 1914 and ended with the armistice of 11 November 1918.', tags: ['world wars', 'dates'] },
  { id: 'x21-gk-14', cat: 'Honours & Records', q: 'Which country has won the most FIFA World Cups?', a: 'Brazil', examTip: 'Brazil has five titles and is the only team to have played in every World Cup.', tags: ['sports', 'records'] },
  { id: 'x21-gk-15', cat: 'Honours & Records', q: 'Which country had the largest population in the world in 2024?', a: 'India', examTip: 'India overtook China as the most populous country in 2023, according to United Nations estimates.', tags: ['population', 'current affairs'] },
];

export interface X21GkCapital { country: string; capital: string; currency: string; region: 'Asia' | 'Middle East' | 'Europe' | 'Africa' | 'Americas' | 'Oceania'; note?: string }
export const X21_GK_CAPITALS: X21GkCapital[] = [
  { country: 'Greenland', capital: 'Nuuk', currency: 'Danish krone (DKK)', region: 'Americas', note: 'Autonomous territory of Denmark; Nuuk is the world’s smallest capital by population among capitals.' },
  { country: 'Puerto Rico', capital: 'San Juan', currency: 'United States dollar (USD)', region: 'Americas', note: 'United States commonwealth in the Caribbean.' },
  { country: 'Hong Kong', capital: 'Hong Kong', currency: 'Hong Kong dollar (HKD)', region: 'Asia', note: 'Special Administrative Region of China.' },
  { country: 'Macau', capital: 'Macau', currency: 'Pataca (MOP)', region: 'Asia', note: 'Special Administrative Region of China and a major gaming centre.' },
  { country: 'Taiwan', capital: 'Taipei', currency: 'New Taiwan dollar (TWD)', region: 'Asia', note: 'Island polity in East Asia.' },
  { country: 'Kosovo', capital: 'Pristina', currency: 'Euro (EUR)', region: 'Europe', note: 'Declared independence in 2008; uses the euro unilaterally.' },
  { country: 'Bermuda', capital: 'Hamilton', currency: 'Bermudian dollar (BMD)', region: 'Americas', note: 'British Overseas Territory in the North Atlantic.' },
  { country: 'Gibraltar', capital: 'Gibraltar', currency: 'Gibraltar pound (GIP)', region: 'Europe', note: 'British Overseas Territory guarding the entrance to the Mediterranean.' },
];

export interface X21GkMcq { cat: 'Pakistan GK' | 'World Geography' | 'Organisations' | 'Science & Space' | 'History & Milestones' | 'Honours & Records'; q: string; o: string[]; a: number; why: string }
export const X21_GK_MCQS: X21GkMcq[] = [
  { cat: 'Pakistan GK', q: 'Which Pakistani city is traditionally called the “City of Textiles”?', o: ['Multan', 'Faisalabad', 'Quetta', 'Hyderabad'], a: 1, why: 'Faisalabad, formerly Lyallpur, grew around textile mills and is still the country’s main textile centre.' },
  { cat: 'Pakistan GK', q: 'What is the national flower of Pakistan?', o: ['Rose', 'Tulip', 'Jasmine', 'Sunflower'], a: 2, why: 'Jasmine, locally called chambeli, is listed among Pakistan’s national symbols.' },
  { cat: 'World Geography', q: 'Which is the largest island in the Mediterranean Sea?', o: ['Sardinia', 'Cyprus', 'Crete', 'Sicily'], a: 3, why: 'Sicily is the largest Mediterranean island; Sardinia is second and Cyprus third.' },
  { cat: 'World Geography', q: 'Which desert is known as the driest non-polar desert on Earth?', o: ['Atacama', 'Sahara', 'Gobi', 'Kalahari'], a: 0, why: 'Parts of the Atacama in Chile receive almost no rainfall for years because of cold coastal air and rain-shadow effects.' },
  { cat: 'World Geography', q: 'Which country is the largest archipelago in the world by number of islands?', o: ['Philippines', 'Indonesia', 'Japan', 'Maldives'], a: 1, why: 'Indonesia consists of more than 17,000 islands, the largest count of any country.' },
  { cat: 'Organisations', q: 'Which organisation publishes the World Development Report?', o: ['IMF', 'WTO', 'World Bank', 'OECD'], a: 2, why: 'The World Bank issues the annual World Development Report, while the IMF publishes the World Economic Outlook.' },
  { cat: 'Organisations', q: 'In which city is the International Court of Justice seated?', o: ['Geneva', 'The Hague', 'New York', 'Vienna'], a: 1, why: 'The ICJ sits at the Peace Palace in The Hague, Netherlands, the same city as the International Criminal Court.' },
  { cat: 'Science & Space', q: 'Which is the largest moon of Saturn?', o: ['Europa', 'Titan', 'Ganymede', 'Triton'], a: 1, why: 'Titan is Saturn’s largest moon and is bigger than Mercury; Ganymede is Jupiter’s moon and the largest in the Solar System.' },
  { cat: 'Science & Space', q: 'Which blood group is called the universal donor for red cells?', o: ['AB positive', 'A negative', 'O negative', 'B positive'], a: 2, why: 'O-negative blood lacks A, B and Rh antigens, so it can be transfused to patients of any ABO and Rh type in emergencies.' },
  { cat: 'History & Milestones', q: 'In which year did the Chernobyl disaster take place?', o: ['1979', '1986', '1991', '1995'], a: 1, why: 'The Chernobyl reactor explosion occurred in April 1986 and spread radioactive material over Europe.' },
  { cat: 'History & Milestones', q: 'In which year did the First World War start?', o: ['1914', '1918', '1939', '1945'], a: 0, why: 'The First World War began in 1914 after the July Crisis and ended in November 1918.' },
  { cat: 'Honours & Records', q: 'Which country has won the most FIFA World Cup titles?', o: ['Germany', 'Italy', 'Argentina', 'Brazil'], a: 3, why: 'Brazil has won the tournament five times, one more than Germany and Italy at the time of writing.' },
];

// ░░ Books ░░
export interface X21Book {
  id: string; title: string; author: string; year: number;
  cat: 'Mindset & Habits' | 'Learning & Study' | 'Science & Math' | 'Computing & Tech' | 'Business & Money' | 'Society & History' | 'Literature' | 'Faith & Philosophy';
  level: 'Easy' | 'Medium' | 'Deep';
  blurb: string; summary: string; points: string[]; ideas: string[]; takeaway: string; fit: string; free?: string;
}
export const X21_BOOKS: X21Book[] = [
  {
    id: 'short-history-nearly-everything', title: 'A Short History of Nearly Everything', author: 'Bill Bryson', year: 2003, cat: 'Science & Math', level: 'Medium',
    blurb: 'A lively tour of how science discovered the age of the Earth, atoms, life and the cosmos.',
    points: [
      'Science advances through careful measurement, argument and correction rather than brilliant guesses alone.',
      'The age of the Earth was settled only after radioactive dating replaced estimates from cooling rocks.',
      'Most of the universe is made of dark matter and dark energy whose nature is still unknown.',
      'Life depends on a surprisingly narrow range of temperatures, pressures and chemical conditions.',
      'Many discoveries came from people who pursued a small puzzle far longer than seemed reasonable.',
    ],
    summary: 'Bryson traces the big questions of science from the Big Bang to the human brain, explaining how evidence replaced guesswork. The story is less a list of facts than a portrait of how scientists measure the unmeasurable and correct their own mistakes.',
    ideas: ['Pick one scientific constant from the chapter and write down how it was measured.', 'Turn a textbook fact into a “how do we know?” question before memorising it.', 'Keep a list of experiments that changed accepted ideas.'],
    takeaway: 'Read one chapter and note the one experiment that settled the question it describes.',
    fit: 'Pairs naturally with Physics and Math units where the method behind a formula matters as much as the result.',
  },
  {
    id: 'power-of-habit', title: 'The Power of Habit', author: 'Charles Duhigg', year: 2012, cat: 'Mindset & Habits', level: 'Easy',
    blurb: 'How cue, routine and reward loops shape behaviour, and how they can be redesigned.',
    points: [
      'Every habit runs on a loop: a cue triggers a routine that delivers a reward.',
      'Old habits are rarely erased; they are replaced by keeping the cue and reward but changing the routine.',
      'Keystone habits such as daily exercise or planning can set off improvements in other areas.',
      'Small wins build the confidence that sustains larger changes.',
      'Willpower behaves like a muscle that tires under constant use and strengthens with practice.',
    ],
    summary: 'Duhigg explains the neuroscience and stories behind habitual behaviour, from individuals to organisations. The central idea is that you can change a habit only by understanding its cue and reward, then substituting a better routine.',
    ideas: ['Write down the cue and reward of one study habit you want to change.', 'Replace “open social media after dinner” with “review three flashcards after dinner”.', 'Track a single keystone habit for two weeks.'],
    takeaway: 'Pick one study cue and attach a five-minute review routine to it for a week.',
    fit: 'Feeds directly into NOVA’s Review streaks and Planner routines.',
  },
  {
    id: 'outliers', title: 'Outliers', author: 'Malcolm Gladwell', year: 2008, cat: 'Society & History', level: 'Easy',
    blurb: 'Why extraordinary success is tied to opportunity, timing, culture and sustained practice.',
    points: [
      'High achievement usually combines talent with unusually favourable opportunities and timing.',
      'Sustained practice of roughly 10,000 hours appears in many stories of world-class expertise.',
      'Cultural legacies and birth dates can shape who gets access to opportunities.',
      'Success is rarely a solitary act; families, schools and communities provide the platform.',
      'Recognising hidden advantages helps us design fairer systems and better practice.',
    ],
    summary: 'Gladwell examines the backgrounds of successful people and argues that outliers are not self-made alone. Their rise depends on practice, opportunity, cultural inheritance and timing, which is why smart policy matters as much as individual effort.',
    ideas: ['Audit your own week for hidden opportunities you could use better.', 'Design a practice routine that protects uninterrupted time.', 'When you compare yourself to a topper, look at the conditions as well as the effort.'],
    takeaway: 'List one opportunity around you and plan how to use it this month.',
    fit: 'Encourages Pak Studies students to connect individual achievement with social and historical context.',
  },
  {
    id: 'soul-of-a-new-machine', title: 'The Soul of a New Machine', author: 'Tracy Kidder', year: 1981, cat: 'Computing & Tech', level: 'Deep',
    blurb: 'A Pulitzer-winning account of an engineering team racing to build a new minicomputer.',
    points: [
      'Real engineering projects are shaped by deadlines, team culture and trade-offs as much as by theory.',
      'Small teams with clear ownership can move faster than large committees.',
      'Debugging complex hardware demands systematic isolation of faults.',
      'Managers motivate engineers by giving them a meaningful problem to own.',
      'Burnout is a real risk when a project demands prolonged crunch.',
    ],
    summary: 'Kidder follows a Data General team racing to design a new 32-bit minicomputer in the late 1970s. The book reveals the human side of hardware design: a “microcode” team working late, rivalries between groups, and the stubborn problem-solving that turns sketches into working machines.',
    ideas: ['Give each member of a group project one clearly owned component.', 'Keep a simple bug log during practical work.', 'Set a fixed finish time to avoid unhealthy crunch.'],
    takeaway: 'In your next lab project, assign one module per person and review progress every two days.',
    fit: 'Useful background for the Computer Science practical project and any team-based practical exam.',
  },
  {
    id: 'the-prophet', title: 'The Prophet', author: 'Kahlil Gibran', year: 1923, cat: 'Literature', level: 'Easy',
    blurb: 'Poetic essays on love, work, freedom, joy and sorrow delivered by a departing sage.',
    points: [
      'The book is a sequence of poetic reflections in answer to questions from townspeople.',
      'Its style relies on imagery, paradox and balanced sentences rather than argument.',
      'Work is treated as love made visible rather than a mere duty.',
      'Joy and sorrow are presented as inseparable companions.',
      'The prose poems model how figurative language can carry abstract ideas.',
    ],
    summary: 'Almustafa, a prophet about to leave the city of Orphalese, answers questions on topics from marriage and children to work and death. The short pieces are prose poetry, admired for their musical rhythm and memorable images.',
    ideas: ['Choose one passage and identify the images and paradoxes.', 'Write a short prose-poem paragraph answering “What is study?”', 'Compare its tone with a poem you study in English or Urdu.'],
    takeaway: 'Read the chapter “On Work” and note three images that make an abstract idea concrete.',
    fit: 'Supports English literature analysis of tone, imagery and figurative language.',
  },
  {
    id: 'wealth-of-nations', title: 'The Wealth of Nations', author: 'Adam Smith', year: 1776, cat: 'Business & Money', level: 'Deep',
    blurb: 'The founding classic on division of labour, markets and the role of government.',
    points: [
      'Division of labour raises productivity by letting each worker specialise.',
      'Prices coordinate activity through signals of scarcity and demand.',
      'Competition directs self-interest toward goods and services others value.',
      'Smith did not claim markets need no rules; he supported defence, justice and public works.',
      'Excessive monopolies and restrictions can harm consumers.',
    ],
    summary: 'Smith explains how nations grow wealthy through productivity and exchange rather than gold hoarding. His famous “invisible hand” is a metaphor for how market prices coordinate production, set within a legal framework that protects property and competition.',
    ideas: ['Explain the pin-factory example in three sentences.', 'Find one market in your town and describe the competition it faces.', 'Debate one public good the state should provide.'],
    takeaway: 'Learn one historical example of specialisation and connect it to Pakistan’s export industries.',
    fit: 'Links to Pakistan Studies economics topics on trade, industry and public finance.',
  },
  {
    id: 'guns-germs-steel', title: 'Guns, Germs, and Steel', author: 'Jared Diamond', year: 1997, cat: 'Society & History', level: 'Deep',
    blurb: 'Why geography and environment shaped the rise of different societies and technologies.',
    points: [
      'Continental axes affected how easily crops and livestock spread.',
      'Domesticable plants and animals made food surpluses and specialisation possible.',
      'Surpluses supported writing, bureaucracy and armies.',
      'Disease resistance grew from long contact with livestock.',
      'The book argues against racial explanations of history and emphasises environment.',
    ],
    summary: 'Diamond asks why some societies developed guns, steel and states earlier than others. His answer is geographic: where useful crops and animals could spread easily along similar latitudes, populations grew dense, technology advanced and states emerged.',
    ideas: ['Map the Fertile Crescent and note where its crops travelled.', 'List three environmental factors that shape population density.', 'Critically evaluate one weakness of the geographic argument.'],
    takeaway: 'Use one map in your answer to a world history or geography question.',
    fit: 'Broadens context for Pakistan Studies themes of agriculture, trade routes and geography.',
  },
  {
    id: 'origin-of-species', title: 'On the Origin of Species', author: 'Charles Darwin', year: 1859, cat: 'Science & Math', level: 'Deep',
    blurb: 'Darwin’s argument for natural selection supported by decades of observations.',
    points: [
      'Individuals vary, and some variations are heritable.',
      'More offspring are produced than can survive, so competition is inevitable.',
      'Traits that improve survival and reproduction become common over generations.',
      'Fossils, island species and selective breeding provide lines of evidence.',
      'Scientific writing can persuade through patiently collected examples and objections.',
    ],
    summary: 'Darwin presents evolution by natural selection as a gradual process driven by variation and differential survival. He anticipates counterarguments and supports the theory with evidence from pigeons, fossils and island finches.',
    ideas: ['Summarise natural selection in four numbered steps.', 'Compare Darwin’s argumentative style with a modern textbook page.', 'Sketch an example of adaptation in a local species.'],
    takeaway: 'Be ready to explain natural selection as a four-step mechanism rather than a slogan.',
    fit: 'Builds scientific reasoning and evidence evaluation useful in every science MCQ.',
  },
];

// ░░ Formulas ░░
export interface X21Formula { s: 'Math' | 'Physics' | 'CS'; t: string; n: string; e: string }
export const X21_FORMULAS: X21Formula[] = [
  { s: 'Math', t: 'Series', n: 'Sum of first n odd numbers', e: '1 + 3 + … + (2n − 1) = n²' },
  { s: 'Math', t: 'Series', n: 'Finite geometric series sum', e: 'Sₙ = a(1 − rⁿ)/(1 − r), r ≠ 1' },
  { s: 'Math', t: 'Geometry', n: 'Interior angle sum of an n-gon', e: 'S = (n − 2) × 180°' },
  { s: 'Math', t: 'Calculus', n: '∫ ln x dx', e: '∫ ln x dx = x ln x − x + C' },
  { s: 'Math', t: 'Geometry', n: 'Area of a rhombus', e: 'A = ½ d₁ d₂' },
  { s: 'Physics', t: 'Mechanics', n: 'Kinetic energy (½mv²)', e: 'KE = ½ m v²' },
  { s: 'Physics', t: 'Mechanics', n: 'Work by a constant force', e: 'W = F d cos θ' },
  { s: 'Physics', t: 'Mechanics', n: 'Weight', e: 'W = m g' },
  { s: 'Physics', t: 'Circular motion', n: 'Centripetal acceleration', e: 'a꜀ = v² / r = ω² r' },
  { s: 'Physics', t: 'Gravitation', n: 'Gravitation force law', e: 'F = G m₁ m₂ / r²' },
  { s: 'CS', t: 'Data structures', n: 'Edges in a tree with n nodes', e: 'E = n − 1' },
  { s: 'CS', t: 'Graph theory', n: 'Maximum edges in a simple graph', e: 'Eₘₐₓ = n(n − 1) / 2' },
  { s: 'CS', t: 'Number systems', n: 'Sum of first n powers of 2', e: '1 + 2 + 4 + … + 2ⁿ⁻¹ = 2ⁿ − 1' },
  { s: 'CS', t: 'Networking', n: 'Usable hosts in a /24 subnet', e: '2⁸ − 2 = 254' },
];

// ░░ Formula techniques ░░
export interface X21Technique {
  id: string; subject: 'Math' | 'Physics' | 'CS' | 'Universal';
  title: string; pattern: string; howItWorks: string; formulas: string[]; watchOut: string;
}
export const X21_TECHNIQUES: X21Technique[] = [
  {
    id: 'tech-math-log-diff', subject: 'Math', title: 'Logarithmic Differentiation in Three Lines',
    pattern: 'ln y = ln u + ln v − ln w → differentiate → multiply by y',
    howItWorks: 'When a function is a product, quotient or power of several factors, take the natural log of both sides first. Logs turn products into sums, quotients into differences and powers into multipliers, so the derivative follows cleanly, then multiply by y to finish.',
    formulas: ['ln(uv) = ln u + ln v', 'ln(u/v) = ln u − ln v', 'd/dx ln u = u′/u'],
    watchOut: 'Include the factor y on the right at the end; forgetting it leaves the derivative incomplete.',
  },
  {
    id: 'tech-phy-graph-slope', subject: 'Physics', title: 'Graph Straightening: Slope Tells the Constant',
    pattern: 'Pick axes so the equation becomes y = m x + c',
    howItWorks: 'Compare the theoretical relation with the straight-line form. For T = 2π√(L/g), plot T² against L so the slope is 4π²/g. Identify what the gradient and intercept represent before calculating anything.',
    formulas: ['T² = (4π²/g) L', 'v² = u² + 2as → v² vs s has slope 2a', 'y-intercept often reveals a systematic error'],
    watchOut: 'Do not quote the gradient as the physical constant without checking the powers and units on each axis.',
  },
  {
    id: 'tech-cs-dry-run', subject: 'CS', title: 'Dry-Run Three Inputs Before Choosing',
    pattern: 'Smallest input → typical input → edge case (empty, zero or duplicate)',
    howItWorks: 'Trace an algorithm or SQL query on three deliberately chosen inputs. The smallest valid input reveals off-by-one errors, a typical input confirms the logic and an edge case exposes missing guards. This works for loops, recursion, conditions and query clauses.',
    formulas: ['Iterations = floor((final − start) / step) + 1', 'Empty or zero input tests guards first'],
    watchOut: 'A trace that works for only the typical case can still fail completely on empty or single-element inputs.',
  },
  {
    id: 'tech-eng-peel', subject: 'Universal', title: 'PEEL Paragraph Builder',
    pattern: 'Point → Evidence → Explain → Link back',
    howItWorks: 'Open with a clear point that answers the question, support it with a short quotation or fact, explain how the evidence proves the point, then link the sentence back to the question. The explanation carries most of the analysis marks, so spend two sentences there.',
    formulas: ['Point + Evidence + Explanation + Link = complete paragraph', 'One paragraph = one idea'],
    watchOut: 'Retelling the story is not explanation; every quotation needs a reason it supports the point.',
  },
  {
    id: 'tech-pak-cause-chain', subject: 'Universal', title: 'Cause → Date → Effect Chain for History',
    pattern: 'Cause → Event (with date) → Immediate effect → Long-term effect',
    howItWorks: 'For any Pakistan Studies or history question, write the chain in four boxes. The date anchors the answer, the immediate effect shows you know what happened, and the long-term effect earns the higher-order marks that simple narration misses.',
    formulas: ['Cause + Event + Date + Consequence = full-mark answer', 'Compare two events by placing their chains side by side'],
    watchOut: 'Never list dates without linking each one to its cause and consequence.',
  },
  {
    id: 'tech-uni-answer-verbs', subject: 'Universal', title: 'Command-Word Decoder (Describe vs Explain vs Evaluate)',
    pattern: 'Describe = what · Explain = why/how · Evaluate = judgement + evidence',
    howItWorks: 'Underline the command word before planning. Describe questions need accurate facts, explain questions need mechanisms or reasons, and evaluate questions need a balanced judgement supported by evidence and a conclusion.',
    formulas: ['Describe: state features', 'Explain: give reasons or steps', 'Evaluate: weigh both sides and decide'],
    watchOut: 'Answering “evaluate” with a list of facts loses the judgement marks even if the facts are correct.',
  },
];

export const X21_HOOKS: Record<string, string> = {
  'Kinetic energy (½mv²)': 'KE = ½mv² — double the speed and the energy multiplies by four, which is why stopping distance grows so quickly.',
  'Work by a constant force': 'W = Fd cos θ — only the part of the force along the displacement does work; a perpendicular force does none.',
  'Weight': 'W = mg — weight is a force in newtons and changes with location, while mass in kilograms stays the same.',
  'Centripetal acceleration': 'a = v²/r — speed squared over radius, always pointing toward the centre of the circular path.',
  'Gravitation force law': 'F = Gm₁m₂/r² — gravity weakens with the square of the distance and is always attractive.',
  'Sum of first n odd numbers': 'The first n odd numbers add to n²: one odd gives 1, two give 4, three give 9.',
  '∫ ln x dx': 'Integrate ln x to get x ln x − x: differentiate it back and the ln terms cancel leaving ln x.',
  'Edges in a tree with n nodes': 'A tree with n nodes always has n − 1 edges — every new node arrives attached by exactly one edge.',
};

// ░░ Review starter cards ░░
export interface X21Card { subject: string; front: string; back: string }
export const X21_EXTRA_CARDS: X21Card[] = [
  { subject: 'CS', front: 'Define a hash collision.', back: 'Two different keys produce the same hash index in a hash table.' },
  { subject: 'CS', front: 'What does a compiler do?', back: 'Translates the whole high-level program into machine code before execution and reports all syntax errors together.' },
  { subject: 'Physics', front: 'Define impulse and give its SI unit.', back: 'Impulse is the change in momentum caused by a force acting over time; SI unit is the newton second (N·s).' },
  { subject: 'Physics', front: 'State the work–energy theorem.', back: 'The net work done on a body equals the change in its kinetic energy.' },
  { subject: 'Physics', front: 'What is the SI unit of pressure?', back: 'The pascal (Pa), equal to one newton per square metre.' },
  { subject: 'Math', front: 'State the formula for the area of a sector.', back: 'A = ½ r² θ when θ is measured in radians.' },
  { subject: 'Math', front: 'What is an asymptote?', back: 'A line that a curve approaches ever more closely but does not meet at a finite point.' },
  { subject: 'English', front: 'Define a thesis statement.', back: 'The sentence that states the main claim an essay will develop and support.' },
  { subject: 'English', front: 'What is a semicolon used for?', back: 'To join two closely related independent clauses without a conjunction.' },
  { subject: 'Urdu', front: 'ضرب المثل اور محاورے میں کیا فرق ہے؟', back: 'محاورہ روزمرہ کے معنی میں ڈھلا ہوتا ہے جبکہ ضرب المثل کوئی مقولہ یا کہاوت ہوتی ہے جو نصیحت یا تجربہ بیان کرتی ہے۔' },
  { subject: 'Pak Studies', front: 'What was the Khilafat Movement?', back: 'A 1919–1924 campaign to defend the Ottoman caliphate that drew Indian Muslims into mass politics.' },
  { subject: 'Tarjuma', front: 'فعلِ مضارع کا زمانہ کیا ہے؟', back: 'حال یا مستقبل — سیاق و سباق سے متعین ہوتا ہے۔' },
  { subject: 'Tarjuma', front: 'عربی میں ”کُتُب“ کس اسم کی جمع ہے؟', back: '”کِتَاب“ کی جمع — واحد کتاب، جمع کتب۔' },
];

// ░░ Web links ░░
export interface X21Link { t: string; url: string; c: string; d?: string }
export const X21_USEFUL_LINKS: X21Link[] = [
  { t: 'Stanford Encyclopedia of Philosophy', url: 'https://plato.stanford.edu', c: 'Reference', d: 'Peer-reviewed articles on logic, ethics, science and the history of ideas.' },
  { t: 'Nobel Prize official site', url: 'https://www.nobelprize.org', c: 'Reference', d: 'Award citations, biographies and lectures for Physics, Peace and Literature.' },
  { t: 'US National Archives', url: 'https://www.archives.gov', c: 'History', d: 'Primary documents, photographs and teaching resources from United States history.' },
  { t: 'OpenStax College Algebra 2e', url: 'https://openstax.org/details/books/college-algebra-2e', c: 'Math', d: 'Free peer-reviewed textbook covering functions, polynomials and equations.' },
  { t: 'OpenStax Chemistry 2e', url: 'https://openstax.org/details/books/chemistry-2e', c: 'Science', d: 'Free textbook for reference on atomic structure and chemical bonding.' },
  { t: 'OpenStax Biology 2e', url: 'https://openstax.org/details/books/biology-2e', c: 'Science', d: 'Free textbook covering cells, genetics, ecology and evolution.' },
  { t: 'Gapminder Tools', url: 'https://www.gapminder.org', c: 'Data', d: 'Interactive bubble charts comparing income, health and education across countries.' },
  { t: 'TypingClub', url: 'https://www.typingclub.com', c: 'Practice', d: 'Structured touch-typing lessons with progress tracking.' },
  { t: 'The National Archives (UK) Education', url: 'https://www.nationalarchives.gov.uk/education/', c: 'History', d: 'Primary sources and lesson packs on British and world history.' },
  { t: 'Almaany Arabic dictionary', url: 'https://www.almaany.com', c: 'Language', d: 'Arabic–Arabic and Arabic–English dictionary for Quran translation study.' },
  { t: 'HowStuffWorks', url: 'https://www.howstuffworks.com', c: 'Reference', d: 'Plain-language explanations of science, technology and engineering.' },
  { t: 'Collins English Dictionary', url: 'https://www.collinsdictionary.com', c: 'Language', d: 'Definitions, synonyms and example sentences for English vocabulary.' },
  { t: 'Longman Dictionary of Contemporary English', url: 'https://www.ldoceonline.com', c: 'Language', d: 'Learner-friendly definitions with pronunciation and collocations.' },
  { t: 'Pakistan Post', url: 'https://www.pakpost.gov.pk', c: 'Official', d: 'Postal services, tracking and stamp information.' },
];

export const X21_VERIFIED_LINKS: X21Link[] = [
  { t: 'WAPDA — wapda.gov.pk', url: 'https://www.wapda.gov.pk', c: 'Official', d: 'Water and Power Development Authority: dams, hydel stations and water resources.' },
  { t: 'NHA — nha.gov.pk', url: 'https://www.nha.gov.pk', c: 'Official', d: 'National Highway Authority: motorways, highways and road projects.' },
  { t: 'NEPRA — nepra.org.pk', url: 'https://www.nepra.org.pk', c: 'Official', d: 'National Electric Power Regulatory Authority: tariffs, licences and reports.' },
  { t: 'OGRA — ogra.org.pk', url: 'https://www.ogra.org.pk', c: 'Official', d: 'Oil and Gas Regulatory Authority: petroleum prices and licensing.' },
];

// ░░ Islam & Pakistan law ░░
export interface X21IslamLaw { topic: string; islam: string; pakistan: string; source: string }
export const X21_ISLAM_LAW: X21IslamLaw[] = [
  { topic: 'Interest-free loan (قرضِ حسن)', islam: 'Islam encourages lending to someone in need without any increase on repayment and promises reward for the lender.', pakistan: 'The State Bank and commercial banks offer interest-free Qarz-e-Hasna schemes for students, farmers and small businesses.', source: 'Quran 2:245 and 64:17; Pakistan’s interest-free banking framework.' },
  { topic: 'Rights of neighbours', islam: 'A neighbour has rights to kindness, help and protection from harm regardless of their faith or background.', pakistan: 'Pakistan’s legal framework treats harassment or encroachment on a neighbour’s property as a civil and criminal wrong.', source: 'Hadith in Sahih al-Bukhari on the rights of neighbours; Pakistan Penal Code provisions on nuisance and trespass.' },
  { topic: 'Truthfulness (صدق)', islam: 'Truthfulness is a core moral virtue, and false statements in speech or trade are condemned.', pakistan: 'False evidence and cheating are punishable offences, while the Constitution requires honest conduct in public affairs.', source: 'Quran 9:119; Sahih al-Bukhari; Pakistan Penal Code sections on perjury and cheating.' },
  { topic: 'Care of orphans', islam: 'Believers are urged to treat orphans with kindness, protect their property and never oppress them.', pakistan: 'The state runs orphanages and has laws on guardianship and child protection, including the Juvenile Justice System Act 2018.', source: 'Quran 93:9–10 and 4:6; Juvenile Justice System Act 2018.' },
  { topic: 'Moderation in spending', islam: 'Islam teaches a balanced approach to wealth: neither extravagance nor miserliness.', pakistan: 'The Constitution and fiscal policy include zakat and social welfare measures intended to reduce inequality and support the poor.', source: 'Quran 17:29 and 25:67; Zakat and Ushr Ordinance 1980.' },
  { topic: 'Seeking knowledge', islam: 'Seeking beneficial knowledge is an obligation on every Muslim, men and women alike.', pakistan: 'Article 25-A of the Constitution guarantees free and compulsory education for children aged five to sixteen.', source: 'Hadith in Sunan Ibn Majah; Constitution of Pakistan Article 25-A.' },
  { topic: 'Prohibition of intoxicants (خمر)', islam: 'Intoxicants that cloud the mind are forbidden because they harm health, judgement and society.', pakistan: 'The Prohibition (Enforcement of Hadd) Order 1979 restricts the manufacture, sale and use of intoxicants.', source: 'Quran 5:90–91; Prohibition (Enforcement of Hadd) Order 1979.' },
  { topic: 'Sanctity of life', islam: 'Islam treats human life as sacred and forbids taking it unjustly.', pakistan: 'The Constitution guarantees the right to life and liberty under Article 9, and murder is a serious offence under the Pakistan Penal Code.', source: 'Quran 5:32; Constitution of Pakistan Article 9.' },
];

// ░░ Ethics scenarios ░░
export interface X21EthicScenario { sit: string; opts: string[]; best: number; why: string }
export const X21_ETHIC_SCENARIOS: X21EthicScenario[] = [
  { sit: 'You find a classmate’s lost student ID card on the corridor floor and a friend suggests hiding it as a prank.', opts: ['Hide it to laugh with your friend', 'Hand it to the school office or return it to the owner', 'Leave it where it is', 'Post a photo of it online'], best: 1, why: 'Returning the card or handing it to staff respects the owner’s property and privacy, while hiding or posting it causes harm and embarrassment.' },
  { sit: 'A shop offers you a student discount even though your student card expired last month.', opts: ['Take the discount and say nothing', 'Explain that your card has expired and pay the full price', 'Ask the cashier to backdate the card', 'Borrow a friend’s card'], best: 1, why: 'Honest dealing means not claiming a benefit you are no longer entitled to, even when nobody would easily notice.' },
  { sit: 'Your project group wants to copy a diagram from a website without citing the source.', opts: ['Copy it and add no credit', 'Include it and credit the source properly, or draw your own version', 'Change one colour and claim it as original', 'Ask the website owner to write the whole project'], best: 1, why: 'Using someone else’s work requires acknowledgement; redrawing or attributing the source avoids plagiarism and respects intellectual property.' },
  { sit: 'While using a shared library computer, a saved password prompt for a classmate’s email appears on screen.', opts: ['Log in to check their messages', 'Close the browser and report it to the librarian', 'Save the password to your own phone', 'Change the password out of curiosity'], best: 1, why: 'Accessing another person’s account without permission is a privacy violation and a crime; reporting it protects the owner.' },
  { sit: 'A friend forwards a leaked test paper and asks you to pass it on to the class group.', opts: ['Forward it to everyone', 'Delete it and encourage your friend not to share it', 'Sell the paper to classmates', 'Keep it and also forward it'], best: 1, why: 'Circulating a leaked paper is dishonest and harms fair assessment; refusing and deleting it is the ethical choice.' },
  { sit: 'Your cousin asks you to write a glowing five-star review for a shop that never delivered his order.', opts: ['Write the review as asked', 'Refuse, because it would mislead other customers', 'Write it but ask for payment', 'Ask classmates to post reviews too'], best: 1, why: 'A false review deceives buyers and damages trust in online feedback, so refusing is the honest response.' },
];

// ░░ Cyber defence entries ░░
export interface X21Cyber { t: string; c: string; d: string; fix: string }
export const X21_CYBER: X21Cyber[] = [
  { t: 'Browser-in-the-Browser (BitB) login popup', c: 'Phishing', d: 'A webpage draws a fake browser window with an address bar so the login form looks like a real single sign-on popup.', fix: 'Drag or resize the login window; a real window can leave the browser frame, and always check the URL by opening the site directly.' },
  { t: 'ClickFix fake CAPTCHA command', c: 'Phishing', d: 'A page claims “verify you are human” and tricks you into pasting a command into the Run dialog or terminal.', fix: 'Never paste commands from a webpage; close the tab and share the warning with friends.' },
  { t: 'Wi-Fi deauthentication attack', c: 'Network', d: 'An attacker sends forged management frames to disconnect devices from Wi-Fi, often to push them onto a rogue hotspot.', fix: 'Use WPA3 or 802.11w protected management frames and avoid auto-joining open networks.' },
  { t: 'UPnP port exposure on home router', c: 'Network', d: 'Universal Plug and Play can open inbound ports to the internet without the owner knowing, exposing cameras or game consoles.', fix: 'Disable UPnP in router settings unless a specific app needs it, and keep router firmware updated.' },
  { t: 'Recovery email takeover', c: 'Account', d: 'If an attacker gains access to the recovery mailbox they can reset passwords for the main account.', fix: 'Protect the recovery address with its own strong password and two-factor authentication.' },
  { t: 'Seed phrase stored in a screenshot', c: 'Crypto', d: 'A screenshot of a wallet recovery phrase leaks to cloud photo backup, gallery apps or anyone who sees the phone.', fix: 'Write recovery words on paper and store them offline; never keep them in screenshots or notes apps.' },
  { t: 'Fake browser update popup', c: 'Malware', d: 'A malicious ad or page shows a fake “update Chrome” dialog that downloads an installer containing malware.', fix: 'Update browsers only through the official menu or app store, and block pop-ups on untrusted sites.' },
  { t: 'Cloud IAM over-privileged key', c: 'Cloud', d: 'An application key granted administrator rights can expose every resource if it leaks in code or logs.', fix: 'Apply least privilege to every key, rotate secrets and never hard-code keys in source files.' },
  { t: 'Malicious npm postinstall script', c: 'Supply chain', d: 'A package can run arbitrary code automatically during installation through a postinstall script.', fix: 'Review dependencies before installing, use lockfiles and run installs with scripts disabled where possible.' },
  { t: 'Session replay script leak', c: 'Web privacy', d: 'Replay analytics tools can record keystrokes and session tokens if forms are not masked.', fix: 'Mask sensitive fields and avoid loading third-party replay scripts on pages with private data.' },
  { t: 'AI-generated phishing email', c: 'Phishing', d: 'Language models write fluent, personalised emails that lack the spelling errors people used to spot.', fix: 'Verify unexpected requests through a known phone number or official portal instead of links in the message.' },
  { t: 'Unencrypted HTTP camera feed', c: 'Network', d: 'A home or shop camera stream served over plain HTTP can be viewed or altered by anyone on the same network path.', fix: 'Put cameras behind an encrypted VPN or HTTPS proxy and change default passwords.' },
];

// ░░ Psychology effects ░░
export interface X21Psych { t: string; c: string; d: string }
export const X21_PSYCH: X21Psych[] = [
  { t: 'Ben Franklin effect', c: 'Social psychology', d: 'A person who does you a small favour is more likely to help again because their brain justifies the first act as liking you.' },
  { t: 'Endowment effect', c: 'Decision making', d: 'People value an object more once they own it, so they demand more to give it up than they would pay to acquire it.' },
  { t: 'Cheerleader effect', c: 'Perception', d: 'Individuals appear more attractive when seen in a group than when judged alone.' },
  { t: 'Peak–end rule', c: 'Memory', d: 'People judge an experience mainly by its most intense moment and how it ended, not by its average or duration.' },
  { t: 'False consensus effect', c: 'Social cognition', d: 'We overestimate how many other people share our beliefs, habits and choices.' },
  { t: 'Functional fixedness', c: 'Problem solving', d: 'A mental block that stops us seeing an object as useful for anything other than its usual purpose.' },
  { t: 'Einstellung effect', c: 'Problem solving', d: 'A familiar solution pattern blocks us from noticing a simpler or better method for a new problem.' },
  { t: 'Hedonic adaptation', c: 'Well-being', d: 'People return toward their usual happiness baseline after major positive or negative life changes.' },
  { t: 'Bikeshedding (law of triviality)', c: 'Group decisions', d: 'Groups spend disproportionate time on small, easy-to-understand details while rushing important complex decisions.' },
  { t: 'Self-reference effect', c: 'Memory', d: 'Information connected to oneself is remembered better than material processed without a personal link.' },
  { t: 'Cognitive dissonance', c: 'Attitudes', d: 'The discomfort felt when beliefs and actions conflict, which motivates people to change one of them.' },
];

