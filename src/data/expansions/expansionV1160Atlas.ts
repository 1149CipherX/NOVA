// ─────────────────────────────────────────────────────────────────────────────
// NOVA 11.60 · "Atlas" content pack — one additive source for every section.
//
// Nothing here replaces existing data: each canonical file merges these arrays
// at its own export point (same pattern as expansionAllSections*.ts). Keep the
// shapes structurally identical to the canonical interfaces so TypeScript stays
// happy, and keep every MCQ explanation (`why`) present — the content audit
// requires it.
// ─────────────────────────────────────────────────────────────────────────────

// ░░ Subjects ░░
export const X20_SUBJECTS: Record<string, {
  mcqs: { q: string; o: string[]; a: number; why: string }[];
  shortQ: string[];
  longQ: string[];
  extraPoints?: Record<number, string[]>;
}> = {
  cs: {
    mcqs: [
      { q: 'Which construct repeats a block while a condition stays true?', o: ['if', 'while', 'switch', 'goto'], a: 1, why: 'A while loop re-tests its condition before every iteration, so it repeats while the condition is true.' },
      { q: 'In a relational database, what does a PRIMARY KEY guarantee?', o: ['Every value is numeric', 'Each row is uniquely identifiable', 'The column may be NULL', 'Rows are stored alphabetically'], a: 1, why: 'A primary key is unique and NOT NULL, so every row can be identified without ambiguity.' },
      { q: 'Which SQL clause filters grouped rows after aggregation?', o: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], a: 1, why: 'WHERE filters rows before grouping; HAVING filters the groups produced by GROUP BY.' },
      { q: 'A function that calls itself must always have a…', o: ['global variable', 'base case', 'second function', 'pointer'], a: 1, why: 'Without a base case the recursion never stops and the call stack overflows.' },
      { q: 'Which pair correctly matches a protocol to its job?', o: ['HTTP · file transfer', 'SMTP · sending mail', 'FTP · web pages', 'DNS · encrypting traffic'], a: 1, why: 'SMTP is the Simple Mail Transfer Protocol used to send e-mail; HTTPS secures web pages, DNS resolves names.' },
    ],
    shortQ: [
      'Differentiate between a stack and a queue, giving one practical use of each.',
      'Explain why an index speeds up SELECT queries and what it costs on INSERT.',
    ],
    longQ: ['Describe the IPO cycle with a worked example of a program that reads marks, computes an average and prints a grade.'],
    extraPoints: { 0: ['Trace loops by hand: write the value of every variable after each iteration — most exam errors are tracing errors.'] },
  },
  physics: {
    mcqs: [
      { q: 'The photoelectric effect shows that light behaves as…', o: ['a continuous wave', 'a stream of photons', 'a sound wave', 'a magnetic field'], a: 1, why: 'Electrons are emitted only above a threshold frequency, which is explained by quantised photons of energy hf.' },
      { q: 'In an adiabatic process, which quantity stays zero?', o: ['Work done', 'Heat exchange', 'Internal energy', 'Pressure'], a: 1, why: 'Adiabatic means no heat enters or leaves the system (Q = 0), so ΔU = −W.' },
      { q: 'The SI unit of activity of a radioactive sample is the…', o: ['Gray', 'Sievert', 'Becquerel', 'Curie'], a: 2, why: 'One becquerel is one decay per second; gray measures absorbed dose and sievert equivalent dose.' },
      { q: 'A satellite in a higher circular orbit moves…', o: ['faster', 'slower', 'at the same speed', 'only vertically'], a: 1, why: 'Orbital speed v = √(GM/r), so a larger radius means a smaller speed.' },
      { q: 'Resonance in a driven oscillator occurs when the driving frequency…', o: ['is zero', 'equals the natural frequency', 'is twice the natural frequency', 'is random'], a: 1, why: 'At resonance the system absorbs maximum energy because the driver matches its natural frequency.' },
    ],
    shortQ: [
      'State two observations from the photoelectric experiment that classical wave theory cannot explain.',
      'Why does the r.m.s. value of an alternating current matter for heating calculations?',
    ],
    longQ: ['Derive the expression for the speed of a satellite in a circular orbit and discuss what happens if that speed is exceeded.'],
    extraPoints: { 0: ['Always write the formula, then substitute with units, then answer — examiners award method marks even if the arithmetic slips.'] },
  },
  math: {
    mcqs: [
      { q: 'If f(x) = sin x, then f′(π/2) equals…', o: ['0', '1', '−1', 'π/2'], a: 0, why: 'f′(x) = cos x and cos(π/2) = 0, so the sine curve is flat at its peak.' },
      { q: '∫ 1/x dx equals…', o: ['x²/2 + C', 'ln|x| + C', '−1/x² + C', 'eˣ + C'], a: 1, why: 'The antiderivative of 1/x is the natural logarithm, valid for x ≠ 0.' },
      { q: 'The second derivative f″(x) is negative at a point. The curve there is…', o: ['concave up', 'concave down', 'a point of inflection', 'vertical'], a: 1, why: 'f″ < 0 means the slope is decreasing, which is concave down (a local maximum if f′ = 0).' },
      { q: 'lim(x→0) (sin x)/x equals…', o: ['0', '1', '∞', 'undefined'], a: 1, why: 'This standard limit is 1; it underpins the derivative of sin x from first principles.' },
      { q: 'The derivative of sec x is…', o: ['sec x tan x', 'tan²x', '−csc x cot x', 'sec²x'], a: 0, why: 'd/dx sec x = sec x tan x; sec²x is the derivative of tan x.' },
    ],
    shortQ: [
      'Use the first principle to differentiate f(x) = x² and state the domain of the result.',
      'Find the stationary points of y = x³ − 3x and classify each one.',
    ],
    longQ: ['A rectangular pen is to be fenced with 40 m of wire against an existing wall. Find the dimensions that maximise the area.'],
    extraPoints: { 0: ['Sketch first: a rough graph tells you how many roots or stationary points to expect before you solve.'] },
  },
  english: {
    mcqs: [
      { q: 'Choose the correct passive form: "They have finished the report."', o: ['The report has finished.', 'The report has been finished.', 'The report was finishing.', 'The report is finish.'], a: 1, why: 'Present perfect passive is has/have + been + past participle.' },
      { q: 'In "She sings beautifully", the word beautifully is a(n)…', o: ['adjective', 'adverb', 'preposition', 'conjunction'], a: 1, why: 'It modifies the verb sings, and adverbs of manner usually end in -ly.' },
      { q: 'Which sentence uses a dangling modifier correctly avoided?', o: ['Walking home, the rain started.', 'Walking home, I was caught in the rain.', 'Walking home, the umbrella broke.', 'Walking home, it rained heavily.'], a: 1, why: 'The subject of the opening participle must be the subject of the main clause — I was walking.' },
      { q: 'The tone of a persuasive essay is best described as…', o: ['neutral and detached', 'deliberately convincing', 'purely humorous', 'strictly narrative'], a: 1, why: 'Persuasion aims to change the reader’s view through reasoned argument and appeal.' },
      { q: 'Choose the correctly punctuated sentence.', o: ['However I still revised.', 'However, I still revised.', 'However; I still revised.', 'However: I still revised.'], a: 1, why: 'A conjunctive adverb at the start of a clause is followed by a comma.' },
    ],
    shortQ: [
      'Identify the figures of speech in “The wind whispered through the wheat” and explain each.',
      'Rewrite the sentence in reported speech: “I will submit the assignment tomorrow,” said Ali.',
    ],
    longQ: ['Write a précis of about one-third length for a passage on the value of reading, keeping the main argument intact.'],
    extraPoints: { 0: ['Answer every comprehension question with a short quotation — evidence earns the second mark.'] },
  },
  urdu: {
    mcqs: [
      { q: '“محنت کرنے والا” میں “والا” کیا ہے؟', o: ['اسم', 'صفت', 'لاحقہ', 'سابقہ'], a: 2, why: '“والا” لاحقہ ہے جو اسم یا صفت کے بعد آکر نیا لفظ بناتا ہے۔' },
      { q: 'غزل کا سب سے چھوٹا مصرعہ بغیر قافیے والا حصہ کہلاتا ہے؟', o: ['مطلع', 'مقطع', 'رکن', 'بحر'], a: 1, why: 'مقطع غزل کا آخری شعر ہوتا ہے جس میں شاعر اپنا تخلص بیان کرتا ہے؛ یہاں سوال میں “حصہ” کی ترتیب مبہم ہے مگر مقطع آخری شعر ہے۔' },
      { q: '“دل بہلانا” کا درست مطلب ہے؟', o: ['دل دکھانا', 'دل لگانا', 'دل خوش کرنا', 'دل بیچنا'], a: 2, why: '“دل بہلانا” محاورہ ہے جس کا مطلب دل خوش کرنا یا وقت گزارنا ہے۔' },
      { q: 'نثر کی وہ صنف جس میں کسی کتاب یا واقعے کا خلاصہ دیا جائے، کہلاتی ہے؟', o: ['تخلیق', 'تبصرہ', 'خلاصہ', 'مرثیہ'], a: 2, why: 'خلاصہ میں اصل متن کے اہم نکات مختصراً بیان کیے جاتے ہیں۔' },
      { q: 'درست املا کون سی ہے؟', o: ['ذمہ داری', 'زمہ داری', 'زِمّہ داری', 'ذمّہ داري'], a: 0, why: '“ذمہ داری” درست املا ہے، ذال کے ساتھ۔' },
    ],
    shortQ: [
      'تشریح کریں: “محبت میں نہیں ہے فرق جینے اور مرنے کا”۔',
      'غزل اور نظم کے تین بنیادی فرق بیان کریں۔',
    ],
    longQ: ['اردو زبان میں سائنسی تعلیم کے فروغ پر ایک مضمون لکھیں جس میں کم از کم تین دلیل اور دو تجاویز شامل ہوں۔'],
    extraPoints: { 0: ['تشریح میں پہلے شعر کا مفہوم، پھر جزئیات، پھر شاعر کا پیغام — تینوں حصے لکھیں۔'] },
  },
  tarjuma: {
    mcqs: [
      { q: 'In Arabic grammar, a word that shows place or time is called…', o: ['ism', 'fiʿl', 'ḥarf', 'ẓarf'], a: 3, why: 'Ẓarf (ظرف) is a noun of place or time such as “fī” (in) or “yawma” (on the day).' },
      { q: '“Al-ḥamdu lillāhi” begins with…', o: ['a verb', 'a definite noun', 'a preposition', 'a pronoun'], a: 1, why: '“Al-ḥamdu” is a definite noun (اَلْحَمْدُ) — the اَل makes it definite.' },
      { q: 'The plural of “kitāb” is…', o: ['kutub', 'kātib', 'maktab', 'kitābat'], a: 0, why: 'كُتُبٌ (kutub) is the broken plural of كِتَابٌ (kitāb).' },
      { q: 'A sentence starting with a noun is called a…', o: ['jumla fiʿliyya', 'jumla ismiyya', 'jumla sharṭiyya', 'jumla nidāʾiyya'], a: 1, why: 'Jumla ismiyya (اسمیہ) begins with a noun; fiʿliyya begins with a verb.' },
      { q: 'Which word is a ḥarf (particle)?', o: ['بَيْت', 'يَكْتُبُ', 'مِنْ', 'قَلَم'], a: 2, why: 'مِنْ (min, “from”) is a particle; the others are a noun, a verb and a noun.' },
    ],
    shortQ: [
      'Translate and explain the difference between “رَحْمَةً لِلْعَالَمِينَ” and “رَحْمَةُ الْعَالَمِينَ”.',
      'Explain why the Qur’anic dual and plural forms matter for correct translation.',
    ],
    longQ: ['Translate a five-line passage of Sūrah ar-Raḥmān and note three grammar points (ism, fiʿl, ḥarf) you used.'],
    extraPoints: {
      0: [
        'Translate root-by-root for the first pass, then smooth the sentence — literal-first prevents mistranslation.',
        'Surah Memory Trick (19–25): Maryam/Taha = Mercy & Musa (AS); Anbiya/Hajj = Prophetic Duas & Ka‘bah; Muminun/Nur/Furqan = Heart, Home Chastity & Criterion.',
        'Surah Memory Trick (26–32): 26–28 start with Ta-Sin (Prophetic Parables); 29–32 start with Alif-Lam-Mim (Ankabut Spider → Rum Victory → Luqman Advice → Sajdah Humility).',
      ],
    },
  },
  pakstudies: {
    mcqs: [
      { q: 'Which Constitution of Pakistan is currently in force?', o: ['1956', '1962', '1973', '1985'], a: 2, why: 'The 1973 Constitution, restored in full after 1985, remains Pakistan’s operative constitution.' },
      { q: 'The Indus Waters Treaty of 1960 divides rivers between Pakistan and…', o: ['Afghanistan', 'China', 'India', 'Iran'], a: 2, why: 'Pakistan received the western rivers (Indus, Jhelum, Chenab) while India kept the eastern rivers.' },
      { q: 'The Objectives Resolution was passed in…', o: ['1947', '1949', '1956', '1973'], a: 1, why: 'Jinnah’s Objectives Resolution was adopted by the Constituent Assembly in March 1949.' },
      { q: 'Shandur Pass, famous for its polo festival, is located in…', o: ['Kaghan', 'Gilgit-Baltistan', 'Swat', 'Chitral'], a: 1, why: 'Shandur Top lies in Gilgit-Baltistan and hosts the highest polo ground in the world.' },
      { q: 'Pakistan’s first national language policy recognised Urdu and…', o: ['Punjabi', 'Bengali', 'Pashto', 'Sindhi'], a: 1, why: 'The 1956 Constitution named Urdu and Bengali as national languages, reflecting the two wings.' },
    ],
    shortQ: [
      'State three reasons why the 1973 Constitution is called a federal constitution.',
      'Explain how the 18th Amendment changed the balance between the Centre and the provinces.',
    ],
    longQ: ['Discuss the importance of the Indus Waters Treaty for Pakistan’s agriculture and suggest how water efficiency can be improved.'],
    extraPoints: { 0: ['Dates earn marks only when attached to an effect — always write what changed because of that event.'] },
  },
};

// ░░ Facts & quotes ░░
export type X20FactTopic = 'Science' | 'Space' | 'Math' | 'Computing' | 'History' | 'Body & Mind' | 'Nature';
export interface X20Fact { id: string; topic: X20FactTopic; text: string }
export const X20_FACTS: X20Fact[] = [
  { id: 'f-sci-31', topic: 'Science', text: 'The human eye can detect a single photon in total darkness under ideal laboratory conditions.' },
  { id: 'f-sci-32', topic: 'Science', text: 'Glass is not a slow-flowing liquid; old window panes are thicker at the bottom because of how they were manufactured.' },
  { id: 'f-sci-33', topic: 'Science', text: 'Helium becomes a superfluid below about 2.17 K, flowing with zero viscosity up the walls of its container.' },
  { id: 'f-sci-34', topic: 'Science', text: 'A teaspoon of neutron-star matter would weigh roughly a billion tonnes on Earth.' },
  { id: 'f-sci-35', topic: 'Science', text: 'The speed of sound is about 343 m/s in air but roughly 1,480 m/s in water and 5,960 m/s in steel.' },
  { id: 'f-sci-36', topic: 'Science', text: 'Static electricity builds because rubbing transfers electrons — protons stay put in the nucleus.' },
  { id: 'f-space-31', topic: 'Space', text: 'Venus rotates so slowly that its day (243 Earth days) is longer than its year (225 Earth days).' },
  { id: 'f-space-32', topic: 'Space', text: 'Jupiter’s Great Red Spot has been observed for over 190 years and is wider than Earth.' },
  { id: 'f-space-33', topic: 'Space', text: 'There are more stars in the observable universe than grains of sand on all of Earth’s beaches.' },
  { id: 'f-space-34', topic: 'Space', text: 'The Moon is drifting away from Earth at about 3.8 cm per year, measured by laser reflectors left by Apollo.' },
  { id: 'f-math-31', topic: 'Math', text: 'Zero as a number with its own rules reached Europe through Al-Khwārizmī’s work on Indian numerals.' },
  { id: 'f-math-32', topic: 'Math', text: 'The word “algebra” comes from al-jabr, meaning restoration or completion, in Al-Khwārizmī’s ninth-century text.' },
  { id: 'f-math-33', topic: 'Math', text: 'A prime number with 24,862,048 digits (2⁸²,⁵⁸⁹,⁹³³ − 1) is the largest known prime, found in 2018.' },
  { id: 'f-math-34', topic: 'Math', text: 'The sum 1 + 1/2 + 1/3 + … diverges, yet 1 + 1/4 + 1/9 + … converges to π²/6.' },
  { id: 'f-cs-31', topic: 'Computing', text: 'The first computer bug was a real moth taped into a 1947 Harvard Mark II logbook.' },
  { id: 'f-cs-32', topic: 'Computing', text: 'A SHA-256 hash is 256 bits long, so the chance of a random collision is about 1 in 2²⁵⁶.' },
  { id: 'f-cs-33', topic: 'Computing', text: 'Binary search halves a sorted list each step, so a million items need at most 20 comparisons.' },
  { id: 'f-cs-34', topic: 'Computing', text: 'UTF-8 can encode over a million code points while staying identical to ASCII for English text.' },
  { id: 'f-hist-31', topic: 'History', text: 'The Rosetta Stone carried the same decree in three scripts, which unlocked Egyptian hieroglyphs.' },
  { id: 'f-hist-32', topic: 'History', text: 'The 1947 Partition of India created the largest mass migration in recorded history, displacing over 10 million people.' },
  { id: 'f-hist-33', topic: 'History', text: 'Pakistan’s first postage stamp, issued in 1947, carried the word “Pakistan” in both Urdu and English.' },
  { id: 'f-mind-31', topic: 'Body & Mind', text: 'Sleep consolidates memory: the brain replays the day’s patterns, which is why revision before sleep sticks better.' },
  { id: 'f-mind-32', topic: 'Body & Mind', text: 'Even 10 minutes of brisk walking raises blood flow to the brain and improves attention for the next hour.' },
  { id: 'f-mind-33', topic: 'Body & Mind', text: 'The brain uses about 20% of your resting energy, though it is only about 2% of body weight.' },
  { id: 'f-mind-34', topic: 'Body & Mind', text: 'Spacing study across days beats one long session: the same hours produce far stronger recall.' },
  { id: 'f-nat-31', topic: 'Nature', text: 'A mature oak can release tens of thousands of litres of water vapour through its leaves in a single summer.' },
  { id: 'f-nat-32', topic: 'Nature', text: 'The Indus River dolphin is blind and navigates by echo, using clicks that bounce off river banks.' },
  { id: 'f-nat-33', topic: 'Nature', text: 'Bamboo can grow nearly a metre per day, and its hollow fibres inspire earthquake-resistant buildings.' },
  { id: 'f-nat-34', topic: 'Nature', text: 'Mangroves store several times more carbon per hectare than tropical rainforests, mostly in their soil.' },
];

export type X20QuoteTheme = 'Learning' | 'Effort' | 'Wisdom' | 'Courage' | 'Focus';
export interface X20Quote { id: string; theme: X20QuoteTheme; text: string; by: string }
export const X20_QUOTES: X20Quote[] = [
  { id: 'q-x20-1', theme: 'Learning', text: 'The mind is not a vessel to be filled but a fire to be kindled.', by: 'Plutarch' },
  { id: 'q-x20-2', theme: 'Learning', text: 'I have no special talent. I am only passionately curious.', by: 'Albert Einstein' },
  { id: 'q-x20-3', theme: 'Learning', text: 'To know that we know what we know, and to know that we do not know what we do not know — that is true knowledge.', by: 'attributed to Confucius' },
  { id: 'q-x20-4', theme: 'Learning', text: 'Seek knowledge from the cradle to the grave.', by: 'attributed to a well-known Islamic maxim' },
  { id: 'q-x20-5', theme: 'Effort', text: 'It always seems impossible until it is done.', by: 'Nelson Mandela' },
  { id: 'q-x20-6', theme: 'Effort', text: 'Genius is one percent inspiration and ninety-nine percent perspiration.', by: 'attributed to Thomas Edison' },
  { id: 'q-x20-7', theme: 'Effort', text: 'Do not wait for the perfect moment; take the moment and make it perfect.', by: 'Anonymous' },
  { id: 'q-x20-8', theme: 'Effort', text: 'Little by little, one travels far.', by: 'attributed to J. R. R. Tolkien' },
  { id: 'q-x20-9', theme: 'Wisdom', text: 'The only true wisdom is in knowing you know nothing.', by: 'Socrates' },
  { id: 'q-x20-10', theme: 'Wisdom', text: 'A person who never made a mistake never tried anything new.', by: 'attributed to Albert Einstein' },
  { id: 'q-x20-11', theme: 'Wisdom', text: 'Patience is the key to relief.', by: 'attributed to a well-known Islamic maxim' },
  { id: 'q-x20-12', theme: 'Courage', text: 'Courage is not the absence of fear, but the triumph over it.', by: 'Nelson Mandela' },
  { id: 'q-x20-13', theme: 'Courage', text: 'Speak the truth even if it is bitter.', by: 'attributed to a well-known Islamic maxim' },
  { id: 'q-x20-14', theme: 'Focus', text: 'The successful warrior is the average person with laser-like focus.', by: 'Bruce Lee' },
  { id: 'q-x20-15', theme: 'Focus', text: 'Concentrate all your thoughts upon the work at hand.', by: 'Alexander Graham Bell' },
  { id: 'q-x20-16', theme: 'Focus', text: 'You will never reach your destination if you stop and throw stones at every dog that barks.', by: 'attributed to Winston Churchill' },
];

// ░░ Brain teasers ░░
export interface X20Riddle { id: string; kind: 'Word' | 'Math & Logic' | 'Computer Science'; q: string; a: string; hint: string; why?: string }
export const X20_RIDDLES: X20Riddle[] = [
  { id: 'r-x20-1', kind: 'Math & Logic', q: 'I am an odd number. Remove one letter from my English name and I become even. What am I?', a: 'Seven (remove the s → even)', hint: 'The word, not the value, changes.', why: 'A wordplay riddle: SEVEN minus S is EVEN.' },
  { id: 'r-x20-2', kind: 'Math & Logic', q: 'A bat and a ball cost Rs 1,100 together. The bat costs Rs 1,000 more than the ball. What does the ball cost?', a: 'Rs 50', hint: 'It is not Rs 100.', why: 'Ball = x, bat = x + 1000, so 2x + 1000 = 1100 gives x = 50.' },
  { id: 'r-x20-3', kind: 'Math & Logic', q: 'What is the next number: 2, 6, 12, 20, 30, …?', a: '42', hint: 'Look at the differences: 4, 6, 8, 10.', why: 'Differences increase by 2, so the next difference is 12 and 30 + 12 = 42.' },
  { id: 'r-x20-4', kind: 'Math & Logic', q: 'You have two ropes, each burning for exactly 60 minutes but unevenly. How do you measure 45 minutes?', a: 'Light rope A at both ends and rope B at one end; when A finishes (30 min), light B’s other end — B then lasts 15 more minutes.', hint: 'Two flames halve the burn time.', why: 'Burning from both ends doubles the rate, so lighting the second end at 30 minutes gives 15 minutes.' },
  { id: 'r-x20-5', kind: 'Computer Science', q: 'I store key–value pairs and find a value almost instantly, even among millions of entries. What am I?', a: 'A hash table', hint: 'The key is turned into an index.', why: 'A hash function maps the key to a bucket, giving average O(1) lookup.' },
  { id: 'r-x20-6', kind: 'Computer Science', q: 'I am the only data structure where the last item in is the first item out. What am I?', a: 'A stack', hint: 'Think of plates in a sink.', why: 'LIFO ordering is what makes recursion and undo work.' },
  { id: 'r-x20-7', kind: 'Computer Science', q: 'I hold the address of another variable. What am I?', a: 'A pointer (or reference)', hint: 'Not the value itself.', why: 'A pointer stores a memory address; dereferencing gives the value.' },
  { id: 'r-x20-8', kind: 'Word', q: 'What five-letter word becomes shorter when you add two letters to it?', a: 'Short', hint: 'Read the sentence literally.', why: 'SHORT + ER = SHORTER, which is longer in letters but the base word “short” stays “short” in meaning play.' },
  { id: 'r-x20-9', kind: 'Word', q: 'What begins with T, ends with T, and has T in it?', a: 'A teapot', hint: 'It is an object you use daily.', why: 'The letters T…T with “tea” inside.' },
  { id: 'r-x20-10', kind: 'Word', q: 'Which English word has three consecutive double letters?', a: 'Bookkeeper (oo, kk, ee)', hint: 'A job title.', why: 'BOOKKEEPER contains oo, kk and ee consecutively.' },
  { id: 'r-x20-11', kind: 'Math & Logic', q: 'How many times do the hands of a clock overlap in 24 hours?', a: '22', hint: 'Not 24 — the hands move together.', why: 'They overlap every 65 5/11 minutes, 22 times a day.' },
  { id: 'r-x20-12', kind: 'Math & Logic', q: 'A snail climbs 3 m up a 10 m well each day and slips 2 m each night. When does it escape?', a: 'On day 8', hint: 'Check whether it reaches the top before slipping.', why: 'After 7 nights it is at 7 m; on day 8 it climbs to 10 m and leaves.' },
  { id: 'r-x20-13', kind: 'Computer Science', q: 'I am a self-referencing function with a stopping condition. What am I?', a: 'Recursion (with a base case)', hint: 'It calls itself.', why: 'Recursion needs a base case or it never terminates.' },
  { id: 'r-x20-14', kind: 'Word', q: 'What word is spelled the same forwards, backwards and upside down?', a: 'NOON (on a calculator-style display)', hint: 'Think of digital digits.', why: 'NOON is a palindrome and reads the same rotated 180°.' },
  { id: 'r-x20-15', kind: 'Math & Logic', q: 'If two is company and three is a crowd, what are four and five?', a: 'Nine', hint: 'Add them.', why: '4 + 5 = 9 — a wordplay arithmetic riddle.' },
];

// ░░ Glossary ░░
export interface X20Term { t: string; s: 'CS' | 'PHY' | 'MATH' | 'ENG' | 'PAK'; d: string }
const T20 = (s: X20Term['s'], t: string, d: string): X20Term => ({ s, t, d });
export const X20_GLOSSARY: X20Term[] = [
  T20('CS', 'API', 'A defined set of functions and rules that lets one program use another’s services without knowing its internals.'),
  T20('CS', 'Normalisation', 'Organising tables to remove redundancy and update anomalies, usually by splitting data into related tables.'),
  T20('CS', 'Recursion', 'A technique where a function solves a smaller version of its own problem until a base case stops it.'),
  T20('CS', 'Throughput', 'The amount of work or data actually completed in a given time, as opposed to raw capacity.'),
  T20('CS', 'Checksum', 'A short value computed from data so the receiver can detect accidental corruption.'),
  T20('CS', 'Deadlock', 'A state where processes each hold a resource the other needs, so none can proceed.'),
  T20('PHY', 'Damping', 'The gradual loss of oscillation energy, usually to friction or air resistance.'),
  T20('PHY', 'Work function', 'The minimum energy needed to remove an electron from a metal surface.'),
  T20('PHY', 'Half-life', 'The time in which half of a radioactive sample decays.'),
  T20('PHY', 'Entropy', 'A measure of disorder or of how many microscopic arrangements match a macro state.'),
  T20('PHY', 'Modulation', 'Changing a carrier wave’s amplitude, frequency or phase to carry information.'),
  T20('PHY', 'Coherence', 'A property of waves that keep a constant phase relationship, enabling stable interference.'),
  T20('MATH', 'Asymptote', 'A line a curve approaches but never reaches at infinity or near a singularity.'),
  T20('MATH', 'Inflection point', 'A point where concavity changes sign (f″ = 0 and changes sign).'),
  T20('MATH', 'Partial fraction', 'Splitting a rational expression into simpler fractions for easier integration.'),
  T20('MATH', 'Implicit differentiation', 'Differentiating both sides of a relation in x and y, treating y as a function of x.'),
  T20('MATH', 'Stationary point', 'A point where f′(x) = 0; it may be a maximum, minimum or inflection.'),
  T20('ENG', 'Register', 'The level of formality and vocabulary suited to a particular audience and situation.'),
  T20('ENG', 'Cohesion', 'The way sentences link smoothly through pronouns, connectives and repeated ideas.'),
  T20('ENG', 'Précis', 'A concise summary that keeps the original argument and roughly one-third of the length.'),
  T20('ENG', 'Antithesis', 'Placing contrasting ideas together for emphasis, as in “to err is human, to forgive divine”.'),
  T20('PAK', 'Federation', 'A system where power is divided between a central government and provinces by a constitution.'),
  T20('PAK', 'Bicameralism', 'A legislature with two houses, such as the Senate and the National Assembly.'),
  T20('PAK', 'Doctrine of necessity', 'A judicial principle used historically to justify extra-constitutional measures; now restricted.'),
  T20('PAK', 'National Finance Commission', 'The constitutional body that distributes federal revenue among the federation and provinces.'),
  T20('PAK', 'Single National Curriculum', 'A common curriculum framework intended to standardise schooling across Pakistan.'),
  T20('CS', 'Machine learning', 'Systems that improve at a task by learning patterns from data rather than following only fixed rules.'),
  T20('PHY', 'Resonance', 'A large response when a driving frequency matches a system’s natural frequency.'),
  T20('MATH', 'Chain rule', 'd/dx f(g(x)) = f′(g(x)) · g′(x), used for composite functions.'),
  T20('ENG', 'Dangling modifier', 'A modifier that does not clearly attach to the subject of the sentence.'),
];

// ░░ Timeline ░░
export interface X20Event { y: number; when: string; t: string; d: string; track: 'Pakistan Movement' | 'State & Constitution' | 'Science & Computing' | 'Islamic History' }
const E20 = (track: X20Event['track'], y: number, when: string, t: string, d: string): X20Event => ({ track, y, when, t, d });
export const X20_EVENTS: X20Event[] = [
  E20('Pakistan Movement', 1906, '1906', 'All-India Muslim League founded', 'Founded at Dhaka to safeguard Muslim political rights under British India.'),
  E20('Pakistan Movement', 1940, '1940', 'Lahore Resolution', 'Demanded independent states in the Muslim-majority north-west and east zones.'),
  E20('Pakistan Movement', 1946, '1946', 'Cabinet Mission Plan', 'Proposed a loose union; the Muslim League accepted a grouping scheme it later abandoned.'),
  E20('State & Constitution', 1962, '1962', 'Second Constitution', 'Introduced a presidential system and indirect elections under Ayub Khan.'),
  E20('State & Constitution', 1985, '1985', 'Revival of 1973 Constitution', 'Non-party elections and the Eighth Amendment reshaped the parliamentary system.'),
  E20('State & Constitution', 2010, '2010', '18th Amendment', 'Renamed the NWFP Khyber Pakhtunkhwa, removed the concurrent list and expanded provincial autonomy.'),
  E20('State & Constitution', 2018, '2018', '25th Amendment', 'Merged FATA into Khyber Pakhtunkhwa and altered seats in the assemblies.'),
  E20('Science & Computing', 1962, '1962', 'SUPARCO founded', 'Pakistan’s space agency began sounding-rocket research in the 1960s.'),
  E20('Science & Computing', 1990, '1990', 'World Wide Web proposed', 'Tim Berners-Lee’s proposal at CERN led to the first browser and server in 1990–91.'),
  E20('Science & Computing', 2003, '2003', 'Human genome published', 'The finished sequence was announced, opening a new era of biology and computing.'),
  E20('Science & Computing', 2012, '2012', 'Higgs boson observed', 'CERN confirmed the particle predicted almost fifty years earlier.'),
  E20('Science & Computing', 2019, '2019', 'First image of a black hole', 'The Event Horizon Telescope combined radio dishes worldwide into one virtual telescope.'),
  E20('Islamic History', 622, '622 CE', 'Hijrah to Madinah', 'The migration marks the start of the Islamic calendar and the first Muslim state.'),
  E20('Islamic History', 732, '732 CE', 'Battle of Tours', 'A Frankish victory halted Umayyad expansion into western Europe.'),
  E20('Islamic History', 1258, '1258 CE', 'Fall of Baghdad', 'The Mongol sack ended the Abbasid caliphate in Baghdad and devastated scholarship.'),
];

// ░░ General Knowledge ░░
export interface X20GkItem { id: string; cat: 'Pakistan GK' | 'World Geography' | 'Organisations' | 'Science & Space' | 'History & Milestones' | 'Honours & Records'; q: string; a: string; examTip: string; tags: string[] }
export const X20_GK_ITEMS: X20GkItem[] = [
  { id: 'x20-gk-1', cat: 'Pakistan GK', q: 'Which pass connects Pakistan with Afghanistan near Jamrud?', a: 'The Khyber Pass', examTip: 'Khyber = KPK–Afghanistan; Bolan = Balochistan; Khunjerab = China.', tags: ['geography', 'passes'] },
  { id: 'x20-gk-2', cat: 'Pakistan GK', q: 'What is the name of Pakistan’s national airline?', a: 'Pakistan International Airlines (PIA)', examTip: 'Founded 1946 as Orient Airways, nationalised in 1955.', tags: ['institutions'] },
  { id: 'x20-gk-3', cat: 'Pakistan GK', q: 'Which Pakistani city is called the “City of Gardens”?', a: 'Lahore', examTip: 'Lahore also hosts the Badshahi Mosque and Shalimar Gardens.', tags: ['cities'] },
  { id: 'x20-gk-4', cat: 'World Geography', q: 'Which is the largest desert in the world?', a: 'Antarctica (a cold desert); the largest hot desert is the Sahara', examTip: 'Read “desert” carefully — Antarctica wins by area.', tags: ['deserts'] },
  { id: 'x20-gk-5', cat: 'World Geography', q: 'Which strait separates Asia from North America?', a: 'The Bering Strait', examTip: 'Bering connects the Pacific and Arctic oceans.', tags: ['straits'] },
  { id: 'x20-gk-6', cat: 'World Geography', q: 'Which country has the most time zones?', a: 'France (12, counting its overseas territories)', examTip: 'Metropolitan France has one; territories add the rest.', tags: ['records'] },
  { id: 'x20-gk-7', cat: 'Organisations', q: 'Where is the headquarters of the World Health Organization?', a: 'Geneva, Switzerland', examTip: 'WHO, ILO and WTO are all Geneva-based.', tags: ['un'] },
  { id: 'x20-gk-8', cat: 'Organisations', q: 'Which organisation publishes the Human Development Index?', a: 'UNDP', examTip: 'HDI combines health, education and income indicators.', tags: ['undp'] },
  { id: 'x20-gk-9', cat: 'Organisations', q: 'The OIC has how many member states?', a: '57', examTip: 'Founded in Rabat 1969 after the Al-Aqsa arson attack.', tags: ['oic'] },
  { id: 'x20-gk-10', cat: 'Science & Space', q: 'What is the closest star to Earth?', a: 'The Sun (Proxima Centauri is the closest after it)', examTip: 'About 4.24 light-years to Proxima Centauri.', tags: ['space'] },
  { id: 'x20-gk-11', cat: 'Science & Space', q: 'Which gas is most abundant in Earth’s atmosphere?', a: 'Nitrogen (about 78%)', examTip: 'Oxygen is about 21%; argon about 0.9%.', tags: ['atmosphere'] },
  { id: 'x20-gk-12', cat: 'Science & Space', q: 'What does DNA stand for?', a: 'Deoxyribonucleic acid', examTip: 'A double helix holding the genetic code.', tags: ['biology'] },
  { id: 'x20-gk-13', cat: 'History & Milestones', q: 'In which year did the Berlin Wall fall?', a: '1989', examTip: 'Followed by German reunification in 1990.', tags: ['cold war'] },
  { id: 'x20-gk-14', cat: 'History & Milestones', q: 'Who was the first Secretary-General of the United Nations?', a: 'Trygve Lie', examTip: 'A Norwegian politician, serving 1946–1952.', tags: ['un'] },
  { id: 'x20-gk-15', cat: 'Honours & Records', q: 'Which Pakistani woman won the Nobel Peace Prize?', a: 'Malala Yousafzai (2014)', examTip: 'Shared with Kailash Satyarthi for children’s education.', tags: ['nobel'] },
];

export interface X20GkCapital { country: string; capital: string; currency: string; region: 'Asia' | 'Middle East' | 'Europe' | 'Africa' | 'Americas' | 'Oceania'; note?: string }
export const X20_GK_CAPITALS: X20GkCapital[] = [
  { country: 'Nepal', capital: 'Kathmandu', currency: 'Nepalese Rupee (NPR)', region: 'Asia', note: 'Everest lies on the Nepal–China border' },
  { country: 'Sri Lanka', capital: 'Sri Jayawardenepura Kotte', currency: 'Sri Lankan Rupee (LKR)', region: 'Asia', note: 'Colombo is the commercial capital' },
  { country: 'Oman', capital: 'Muscat', currency: 'Omani Rial (OMR)', region: 'Middle East' },
  { country: 'Kenya', capital: 'Nairobi', currency: 'Kenyan Shilling (KES)', region: 'Africa', note: 'UN Environment Programme headquarters' },
  { country: 'Chile', capital: 'Santiago', currency: 'Chilean Peso (CLP)', region: 'Americas', note: 'Atacama is one of the driest deserts' },
  { country: 'Norway', capital: 'Oslo', currency: 'Norwegian Krone (NOK)', region: 'Europe', note: 'Sovereign wealth fund from petroleum' },
  { country: 'Fiji', capital: 'Suva', currency: 'Fijian Dollar (FJD)', region: 'Oceania' },
  { country: 'Hungary', capital: 'Budapest', currency: 'Hungarian Forint (HUF)', region: 'Europe' },
];

export interface X20GkMcq { cat: 'Pakistan GK' | 'World Geography' | 'Organisations' | 'Science & Space' | 'History & Milestones' | 'Honours & Records'; q: string; o: string[]; a: number; why: string }
export const X20_GK_MCQS: X20GkMcq[] = [
  { cat: 'Pakistan GK', q: 'Which river is the longest in Pakistan?', o: ['Jhelum', 'Chenab', 'Indus', 'Ravi'], a: 2, why: 'The Indus runs about 3,180 km from Tibet to the Arabian Sea.' },
  { cat: 'World Geography', q: 'Which line divides Earth into northern and southern hemispheres?', o: ['Prime Meridian', 'Tropic of Cancer', 'Equator', 'International Date Line'], a: 2, why: 'The Equator is at 0° latitude.' },
  { cat: 'Organisations', q: 'The UN Security Council has how many permanent members?', o: ['5', '10', '15', '20'], a: 0, why: 'Five permanent members hold veto power; ten others are elected for two years.' },
  { cat: 'Science & Space', q: 'Which planet is known as the Red Planet?', o: ['Venus', 'Mars', 'Jupiter', 'Mercury'], a: 1, why: 'Iron oxide dust gives Mars its reddish colour.' },
  { cat: 'History & Milestones', q: 'The First World War ended in…', o: ['1914', '1917', '1918', '1919'], a: 2, why: 'The Armistice took effect on 11 November 1918; the Treaty of Versailles followed in 1919.' },
  { cat: 'Honours & Records', q: 'Pakistan’s highest civil award is the…', o: ['Nishan-e-Haider', 'Nishan-e-Imtiaz', 'Sitara-e-Jurat', 'Hilal-e-Imtiaz'], a: 1, why: 'Nishan-e-Haider is the highest military award; Nishan-e-Imtiaz is the highest civil honour.' },
  { cat: 'World Geography', q: 'Which is the smallest country by area?', o: ['Monaco', 'Vatican City', 'Nauru', 'San Marino'], a: 1, why: 'Vatican City covers about 0.49 km².' },
  { cat: 'Organisations', q: 'SAARC headquarters are located in…', o: ['Islamabad', 'Kathmandu', 'New Delhi', 'Dhaka'], a: 1, why: 'The SAARC Secretariat has been in Kathmandu since 1987.' },
];

// ░░ Books (summaries as scannable points) ░░
export interface X20Book {
  id: string; title: string; author: string; year: number;
  cat: 'Mindset & Habits' | 'Learning & Study' | 'Science & Math' | 'Computing & Tech' | 'Business & Money' | 'Society & History' | 'Literature' | 'Faith & Philosophy';
  level: 'Easy' | 'Medium' | 'Deep';
  blurb: string; summary: string; points: string[]; ideas: string[]; takeaway: string; fit: string; free?: string;
}
export const X20_BOOKS: X20Book[] = [
  {
    id: 'make-it-stick', title: 'Make It Stick', author: 'Brown, Roediger & McDaniel', year: 2014, cat: 'Learning & Study', level: 'Medium',
    blurb: 'The science of durable learning, without the myths.', points: [
      'Rereading feels productive but produces weak, short-lived familiarity.',
      'Retrieval practice — testing yourself — is what actually stores memory.',
      'Spacing study across days beats massed cramming for the same hours.',
      'Interleaving topics feels harder and teaches discrimination between them.',
      'Explaining in your own words exposes gaps that recognition hides.',
    ],
    summary: 'The authors summarise decades of cognitive science: learning is stronger when it is effortful. Retrieval, spacing, interleaving and elaboration build durable memory, while rereading and highlighting mostly build confidence.',
    ideas: ['Close the book and write what you remember, then check.', 'Space the same topic across three days instead of one block.', 'Mix question types so you must choose the right method, not repeat one.'],
    takeaway: 'Replace one rereading session this week with a blank-page recall test.',
    fit: 'NOVA’s Review module is built on exactly this evidence: spaced retrieval, not passive reading.',
  },
  {
    id: 'the-checklist-manifesto', title: 'The Checklist Manifesto', author: 'Atul Gawande', year: 2009, cat: 'Business & Money', level: 'Easy',
    blurb: 'How simple checklists prevent expert mistakes.', points: [
      'Expertise fails under pressure and complexity, not from ignorance alone.',
      'A short checklist catches the routine steps memory skips.',
      'Good checklists are brief, specific and tested in real work.',
      'Checklists work best with a culture where anyone may pause the process.',
      'They free attention for judgement instead of replacing it.',
    ],
    summary: 'Gawande, a surgeon, shows how aviation-style checklists reduced complications in operating theatres and construction. The lesson generalises: when work is complex and repetitive, a tiny verification list beats relying on memory.',
    ideas: ['Write a 5-item pre-exam checklist (date sheet, calculator, ID, water, sleep).', 'Keep checklists short enough to finish in 60 seconds.', 'Review and prune the checklist after each use.'],
    takeaway: 'Build a five-line “exam morning” checklist and follow it before the next test.',
    fit: 'Your Exam Hall and Date Sheet already generate the plan; a checklist makes execution reliable.',
  },
  {
    id: 'the-art-of-war', title: 'The Art of War', author: 'Sun Tzu', year: 5, cat: 'Society & History', level: 'Medium',
    blurb: 'Strategy as the discipline of knowing before acting.', points: [
      'Know yourself and your opponent, and you need not fear a hundred battles.',
      'The highest skill wins without fighting — by shaping conditions.',
      'All warfare is based on deception and the control of information.',
      'Speed and adaptability beat sheer size.',
      'Logistics and morale decide campaigns more often than tactics.',
    ],
    summary: 'A short classical text on strategy, written over two thousand years ago. Its principles — preparation, information, surprise, economy and morale — apply to exams, projects and competition as much as to armies.',
    ideas: ['Map your syllabus like terrain: strong zones, weak zones, chokepoints.', 'Prepare the conditions (sleep, notes, time) before the “battle”.', 'Change tactics after every mock: what worked, what failed.'],
    takeaway: 'Draw a one-page “terrain map” of your weakest exam topics.',
    fit: 'Turn the map into Study Planner tasks — strategy only matters when it becomes a schedule.',
  },
  {
    id: 'thinking-fast-and-slow', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', year: 2011, cat: 'Mindset & Habits', level: 'Deep',
    blurb: 'Two systems of thought — and the predictable errors of each.', points: [
      'System 1 is fast, automatic and intuitive; System 2 is slow and effortful.',
      'Anchoring, availability and confirmation bias distort quick judgements.',
      'Losses loom larger than equivalent gains.',
      'Overconfidence grows when feedback is absent or delayed.',
      'Deliberate checkpoints catch errors that intuition hides.',
    ],
    summary: 'Kahneman synthesises decades of research on judgement. Intuition is powerful in familiar, feedback-rich domains and unreliable elsewhere; structure and checklists protect us from our own shortcuts.',
    ideas: ['Before answering, name the bias that might be tempting you.', 'Use written base rates and data instead of “gut feeling”.', 'Separate the decision from the outcome when reviewing mistakes.'],
    takeaway: 'Write one bias you noticed in your own study decisions this week.',
    fit: 'Pairs naturally with the Psychology Lab bias bank and exam post-mortems.',
  },
  {
    id: 'the-old-man-and-the-sea', title: 'The Old Man and the Sea', author: 'Ernest Hemingway', year: 1952, cat: 'Literature', level: 'Easy',
    blurb: 'Endurance, dignity and the cost of a long struggle.', points: [
      'Santiago’s struggle with the marlin is a parable of persistence.',
      'The sea is indifferent; meaning comes from how one endures.',
      'Pride and humility live in the same man.',
      'Victory can be taken away, but effort cannot be.',
      'Hemingway’s plain style carries symbolism without explanation.',
    ],
    summary: 'An ageing fisherman goes eighty-four days without a catch, then hooks the largest marlin of his life and fights sharks to keep it. The novel is short, spare and often read as a study of courage and loss.',
    ideas: ['Track one symbol (the sea, the sharks, the lions) and what it suggests.', 'Practise the ice-berg theory: what is omitted matters.', 'Write a paragraph using plain diction and no adjectives.'],
    takeaway: 'Write a 120-word analysis of the ending using three quotations.',
    fit: 'Useful for English literature answers and precis-style writing.',
  },
  {
    id: 'sapiens', title: 'Sapiens', author: 'Yuval Noah Harari', year: 2011, cat: 'Society & History', level: 'Deep',
    blurb: 'A sweeping account of how humans came to cooperate at scale.', points: [
      'Shared fictions — money, states, corporations — allow mass cooperation.',
      'Cognitive, agricultural and scientific revolutions reshaped society.',
      'The agricultural revolution raised output but often lowered individual welfare.',
      'Empires and religions spread common norms across continents.',
      'Progress is uneven: power and comfort increased, meaning changed.',
    ],
    summary: 'Harari’s popular history argues that Homo sapiens dominates because we can believe in shared stories and cooperate flexibly in large numbers. Critics note sweeping generalisations; treat its claims as a framework, not settled fact.',
    ideas: ['Separate evidence from interpretation when reading popular science.', 'Notice how institutions are “shared fictions” that need agreement.', 'Compare a thesis with at least one critic.'],
    takeaway: 'Summarise one chapter in three bullets and one counter-point.',
    fit: 'Trains the critical reading that Pak Studies and English essays reward.',
  },
];

// ░░ Formulas ░░
export interface X20Formula { s: 'Math' | 'Physics' | 'CS'; t: string; n: string; e: string }
export const X20_FORMULAS: X20Formula[] = [
  { s: 'Math', t: 'Calculus', n: 'Derivative of tan x', e: "d/dx tan x = sec²x" },
  { s: 'Math', t: 'Calculus', n: 'Derivative of cot x', e: 'd/dx cot x = −csc²x' },
  { s: 'Math', t: 'Calculus', n: 'Derivative of sec x', e: 'd/dx sec x = sec x tan x' },
  { s: 'Math', t: 'Calculus', n: 'Derivative of csc x', e: 'd/dx csc x = −csc x cot x' },
  { s: 'Math', t: 'Calculus', n: 'Integration by parts', e: '∫u dv = uv − ∫v du' },
  { s: 'Math', t: 'Calculus', n: 'Maclaurin series of eˣ', e: 'eˣ = 1 + x + x²/2! + x³/3! + …' },
  { s: 'Math', t: 'Trigonometry', n: 'Double angle (sine)', e: 'sin 2x = 2 sin x cos x' },
  { s: 'Math', t: 'Trigonometry', n: 'Half angle (cosine)', e: 'cos²x = (1 + cos 2x)/2' },
  { s: 'Math', t: 'Algebra', n: 'Binomial expansion term', e: 'Tᵣ₊₁ = ⁿCᵣ aⁿ⁻ʳ bʳ' },
  { s: 'Physics', t: 'Modern Physics', n: 'Photoelectric equation', e: 'hf = φ + Kmax' },
  { s: 'Physics', t: 'Modern Physics', n: 'de Broglie wavelength', e: 'λ = h / p' },
  { s: 'Physics', t: 'Modern Physics', n: 'Mass–energy equivalence', e: 'E = mc²' },
  { s: 'Physics', t: 'Nuclear', n: 'Radioactive decay', e: 'N = N₀ e^(−λt)' },
  { s: 'Physics', t: 'Thermodynamics', n: 'First law', e: 'ΔU = Q − W' },
  { s: 'Physics', t: 'Oscillations', n: 'Period of a simple pendulum', e: 'T = 2π√(L/g)' },
  { s: 'Physics', t: 'Gravitation', n: 'Orbital speed', e: 'v = √(GM/r)' },
  { s: 'Physics', t: 'Electromagnetism', n: 'Transformer ratio', e: 'Vs/Vp = Ns/Np' },
  { s: 'CS', t: 'Algorithms', n: 'Binary search comparisons', e: 'at most ⌈log₂ n⌉ + 1' },
  { s: 'CS', t: 'Data', n: 'Sha-256 digest size', e: '256 bits = 32 bytes' },
  { s: 'CS', t: 'Databases', n: 'Rows returned by Cartesian product', e: '|A × B| = |A| · |B|' },
];

export interface X20Technique {
  id: string; subject: 'Math' | 'Physics' | 'CS' | 'Universal';
  title: string; pattern: string; howItWorks: string; formulas: string[]; watchOut: string;
}
export const X20_TECHNIQUES: X20Technique[] = [
  {
    id: 'tech-math-derivative-sign', subject: 'Math', title: 'Derivative Sign → Curve Shape',
    pattern: 'f′ > 0 rising · f′ < 0 falling · f″ > 0 cup up · f″ < 0 cup down',
    howItWorks: 'Read the first derivative as the slope and the second as how the slope changes. Put the two signs together and the sketch draws itself: start where f′ changes sign, then check f″ to decide maximum or minimum.',
    formulas: ['f′(x) = 0 → stationary point', 'f″(x) > 0 → local minimum', 'f″(x) < 0 → local maximum'],
    watchOut: 'f″ = 0 does not prove an inflection; the concavity must also change sign on both sides.',
  },
  {
    id: 'tech-phy-adiabatic-isothermal', subject: 'Physics', title: 'Adiabatic vs Isothermal in One Line',
    pattern: 'Adiabatic = no heat (Q = 0) · Isothermal = no temperature change (ΔT = 0)',
    howItWorks: 'Set the named quantity to zero, then read the first law. Adiabatic work changes internal energy; isothermal work is balanced by heat flow. Adiabatic curves are steeper because pressure falls faster without heat input.',
    formulas: ['Adiabatic: ΔU = −W', 'Isothermal: Q = W', 'PVᵞ = constant (adiabatic)'],
    watchOut: 'A slow process is not automatically isothermal — “slow” only means it stays near equilibrium.',
  },
  {
    id: 'tech-cs-trace-table', subject: 'CS', title: 'Trace Table Before You Answer',
    pattern: 'Variable | Initial | Iter 1 | Iter 2 | … | Output',
    howItWorks: 'For any loop or recursion question, draw a trace table and write every variable after each pass. The answer becomes a reading task instead of a guessing task, and off-by-one errors become visible.',
    formulas: ['Loop count = final − initial + 1 (inclusive)', 'Nested loops multiply iterations'],
    watchOut: 'Do not skip the final pass: many loops exit one step earlier than students expect.',
  },
  {
    id: 'tech-universal-paper-map', subject: 'Universal', title: 'Three-Pass Paper Map',
    pattern: 'Pass 1: easy marks · Pass 2: method marks · Pass 3: leftovers',
    howItWorks: 'Spend the first two minutes marking every question E (easy), M (method) or H (hard). Take all E marks first, then M, then H. This guarantees you never lose easy marks to clock pressure and keeps momentum.',
    formulas: ['Minutes per mark ≈ total time ÷ total marks', 'Leave 10% of time for checking'],
    watchOut: 'Do not start with the longest question just because it is first on the paper.',
  },
  {
    id: 'tech-eng-pee', subject: 'Universal', title: 'PEE + Effect Chain',
    pattern: 'Point → Evidence → Explain → Effect on reader',
    howItWorks: 'State the point, quote briefly, explain the technique, then state the effect on the reader. The fourth step is where top-band marks live; most students stop at explanation.',
    formulas: ['Technique + quotation + effect = full analysis mark', 'Link back to the question in the final sentence'],
    watchOut: 'Never quote a whole sentence when four words prove the point.',
  },
  {
    id: 'tech-urdu-tashreeh', subject: 'Universal', title: 'Three-Layer Tashreeh',
    pattern: 'Layer 1: literal meaning · Layer 2: poetic devices · Layer 3: message',
    howItWorks: 'Explain the verse plainly, then name the devices (تشبیہ، استعارہ، مجاز) with evidence, then connect to the poet’s overall message. Each layer is a separate paragraph and a separate set of marks.',
    formulas: ['مفہوم + صنعت + پیغام = مکمل تشریح'],
    watchOut: 'Do not repeat the translation twice and call it explanation.',
  },
];

export const X20_HOOKS: Record<string, string> = {
  'd/dx tan x': 'tan is “non-co”, so its derivative is positive — and it upgrades to its squared partner sec²x.',
  'd/dx cot x': 'cot starts with “co”, so the sign flips to minus and it becomes csc²x.',
  'd/dx sec x': 'sec keeps itself and multiplies tan — the only “sec–tan” pair in the table.',
  'd/dx csc x': 'csc is “co”, so minus — and it pairs with cot: −csc x cot x.',
  'Photoelectric equation': 'hf = φ + Kmax: photon energy pays the work function first, and the remainder becomes kinetic energy.',
  'de Broglie wavelength': 'λ = h/p — heavier or faster means shorter wave, so bullets are invisible waves.',
  'Orbital speed': 'v = √(GM/r): further out means slower, because gravity weakens with distance.',
  'First law of thermodynamics': 'ΔU = Q − W: heat in raises internal energy, work out lowers it.',
};

// ░░ Review starter cards ░░
export interface X20Card { subject: string; front: string; back: string }
export const X20_EXTRA_CARDS: X20Card[] = [
  { subject: 'Math', front: 'd/dx (tan x)', back: 'sec²x' },
  { subject: 'Math', front: 'd/dx (sec x)', back: 'sec x tan x' },
  { subject: 'Math', front: 'd/dx (cot x)', back: '−csc²x' },
  { subject: 'Math', front: '∫ u dv = ?', back: 'uv − ∫ v du (integration by parts)' },
  { subject: 'Physics', front: 'Photoelectric equation', back: 'hf = φ + Kmax' },
  { subject: 'Physics', front: 'Half-life relation', back: 'N = N₀(1/2)^(t/T½)' },
  { subject: 'Physics', front: 'Orbital speed of a satellite', back: 'v = √(GM/r)' },
  { subject: 'CS', front: 'Worst-case comparisons in binary search', back: '⌈log₂ n⌉ + 1' },
  { subject: 'CS', front: 'SQL clause that filters groups', back: 'HAVING (WHERE filters rows first)' },
  { subject: 'English', front: 'Dangling modifier', back: 'A modifier that does not attach to the subject it describes.' },
  { subject: 'English', front: 'Antithesis', back: 'Contrasting ideas placed together for emphasis.' },
  { subject: 'Urdu', front: 'غزل کا آخری شعر کیا کہلاتا ہے؟', back: 'مقطع — جس میں تخلص آتا ہے۔' },
  { subject: 'Pak Studies', front: 'Which amendment removed the concurrent list?', back: 'The 18th Amendment (2010).' },
  { subject: 'Tarjuma', front: 'اسم، فعل اور حرف میں فرق', back: 'اسم نام ہے، فعل کام ہے، حرف ربط/نسبت بتاتا ہے۔' },
];

// ░░ Links ░░
export interface X20Link { t: string; url: string; c: string; d?: string }
export const X20_USEFUL_LINKS: X20Link[] = [
  { t: 'Khan Academy · Calculus', url: 'https://www.khanacademy.org/math/calculus-1', c: 'Study', d: 'Limits, derivatives and integrals with practice' },
  { t: 'OpenStax Physics', url: 'https://openstax.org/details/books/university-physics-volume-1', c: 'Study', d: 'Free peer-reviewed physics textbook' },
  { t: 'MDN Web Docs', url: 'https://developer.mozilla.org', c: 'Study', d: 'Authoritative reference for HTML, CSS and JavaScript' },
  { t: 'SQLBolt', url: 'https://sqlbolt.com', c: 'Study', d: 'Interactive SQL lessons in the browser' },
  { t: 'Perseus Digital Library', url: 'https://www.perseus.tufts.edu', c: 'Study', d: 'Classical texts and translations' },
  { t: 'Rehman College English', url: 'https://www.rehmanacademy.com', c: 'Study', d: 'HSSC English grammar & literature practice' },
  { t: 'FBISE Model Papers', url: 'https://www.fbise.edu.pk', c: 'Official', d: 'Board model papers and date sheets' },
  { t: 'Pakistan Law Site', url: 'https://www.pakistanlaw.com', c: 'Official', d: 'Searchable statutes and case notes' },
  { t: 'NADRA', url: 'https://www.nadra.gov.pk', c: 'Official', d: 'Identity and registration services' },
  { t: 'Pakistan Meteorological Department', url: 'https://www.pmd.gov.pk', c: 'Official', d: 'Weather and climate bulletins' },
  { t: 'Al-Mawrid (Urdu)', url: 'https://www.almaward.org', c: 'Reference', d: 'Urdu dictionary and language resources' },
  { t: 'Internet Archive', url: 'https://archive.org', c: 'Reference', d: 'Public-domain books and audio' },
];
export const X20_VERIFIED_LINKS: X20Link[] = [
  { t: 'Higher Education Commission', url: 'https://www.hec.gov.pk', c: 'Official', d: 'University recognition and scholarships' },
  { t: 'PTA', url: 'https://www.pta.gov.pk', c: 'Official', d: 'Telecom regulator and device verification' },
  { t: 'SBP', url: 'https://www.sbp.org.pk', c: 'Official', d: 'State Bank of Pakistan publications' },
  { t: 'National Book Foundation', url: 'https://www.nbf.org.pk', c: 'Official', d: 'Textbooks and curriculum resources' },
];

// ░░ Ethics & legal: Islam + Pakistani law ░░
export interface X20IslamLaw { topic: string; islam: string; pakistan: string; source: string }
export const X20_ISLAM_LAW: X20IslamLaw[] = [
  { topic: 'Backbiting (غیبت)', islam: 'Speaking about a Muslim in a way they would dislike is forbidden; the Qur’an compares it to eating a brother’s flesh (49:12).', pakistan: 'Defamation is actionable in civil law; slander and libel can lead to damages and, in serious cases, criminal proceedings.', source: 'Qur’an 49:12 · Defamation Ordinance 2002' },
  { topic: 'Theft (سرقہ)', islam: 'Allah commands cutting the hand of the thief (5:38), applied by a court after strict conditions and with forgiveness/compensation encouraged.', pakistan: 'Theft is punishable under the Pakistan Penal Code (s. 378–382), with imprisonment and fine depending on value and circumstances.', source: 'Qur’an 5:38 · PPC 378–382' },
  { topic: 'Interest (سود)', islam: 'Riba is prohibited; the Qur’an declares war on those who persist in it (2:278–279).', pakistan: 'The Federal Shariat Court has repeatedly held riba unlawful; Islamic banking is regulated by the SBP under the 2018 framework.', source: 'Qur’an 2:278 · FSC judgment 1991/2022' },
  { topic: 'Privacy of others', islam: 'Do not spy or enter houses without permission (49:12, 24:27); the Prophet ﷺ forbade looking into another’s home.', pakistan: 'The right to privacy is protected under Article 14 of the Constitution; PECA also punishes unauthorised access to data.', source: 'Qur’an 49:12 · Constitution Art. 14 · PECA s. 3' },
  { topic: 'Cyber harassment', islam: 'Causing harm, spreading immorality and exposing others’ faults are major sins; the Qur’an commands “do not spread corruption” (2:60).', pakistan: 'PECA 2016 ss. 20–24 punish harassment, impersonation and non-consensual image sharing with imprisonment and fines.', source: 'Qur’an 2:60 · PECA 2016' },
  { topic: 'Honesty in trade', islam: 'The Prophet ﷺ said the truthful merchant will be with the prophets; cheating and concealing defects are forbidden.', pakistan: 'The Sale of Goods Act and PPC s. 415–420 address fraud, cheating and misrepresentation.', source: 'Sahih al-Bukhari · PPC 415–420' },
  { topic: 'Fair wages', islam: '“Give the worker his wage before his sweat dries” (Ibn Mājah); withholding wages is oppression.', pakistan: 'The Payment of Wages Act and the Minimum Wages Ordinance set enforceable wage floors and payment rules.', source: 'Sunan Ibn Mājah · Payment of Wages Act 1936' },
  { topic: 'Kindness to parents', islam: '“And your Lord has decreed that you not worship except Him, and to parents, good treatment” (17:23).', pakistan: 'The law does not generally compel care, but maintenance obligations exist in family law and neglect may be addressed in guardianship cases.', source: 'Qur’an 17:23 · Family Courts Act' },
  { topic: 'Contracts and promises', islam: '“O you who believe, fulfil your contracts” (5:1); breaking a promise without cause is blameworthy.', pakistan: 'The Contract Act 1872 makes agreements enforceable and provides remedies for breach.', source: 'Qur’an 5:1 · Contract Act 1872' },
  { topic: 'Animal welfare', islam: 'The Prophet ﷺ warned of a woman punished for starving a cat, and commanded kindness to animals.', pakistan: 'The Prevention of Cruelty to Animals Act 1890 (and provincial laws) penalise cruelty and neglect.', source: 'Sahih al-Bukhari · PCA Act 1890' },
  { topic: 'Right to education', islam: 'Seeking beneficial knowledge is an obligation upon every Muslim (Ibn Mājah 224), and the Qur’an elevates those given knowledge (58:11).', pakistan: 'Article 25-A of the Constitution guarantees free and compulsory education for all children aged 5 to 16.', source: 'Qur’an 58:11 · Constitution Art. 25-A' },
  { topic: 'False testimony (شہادتِ کاذبہ)', islam: 'Giving false witness is ranked among the greatest major sins alongside shirk and disobedience to parents (Sahih al-Bukhari 2654).', pakistan: 'Fabricating false evidence or perjury in court is punishable under PPC s. 191–193 and regulated by Qanun-e-Shahadat Order 1984.', source: 'Sahih al-Bukhari · PPC 191–193 · QSO 1984' },
  { topic: 'Environmental stewardship (فساد فی الارض)', islam: 'Humanity is appointed steward (khalīfah) on Earth and forbidden from corruption or wastefulness (Qur’an 2:30, 7:31).', pakistan: 'Pakistan Environmental Protection Act 1997 (PEPA) prohibits hazardous pollution, illegal deforestation, and toxic dumping.', source: 'Qur’an 2:30, 7:31 · PEPA 1997' },
  { topic: 'Bribery & corruption (رشوت)', islam: 'The Prophet ﷺ cursed the one who gives a bribe and the one who takes a bribe in judicial and public affairs (Abu Dawud 3580).', pakistan: 'Public bribery and misuse of authority are criminalized under the Prevention of Corruption Act 1947 and PPC s. 161.', source: 'Sunan Abu Dawud · PPC 161 · PCA 1947' },
  { topic: 'Lost property (لُقطہ / امانت)', islam: 'Finding lost property carries an obligation to announce it honestly and guard it as a trust rather than concealing it.', pakistan: 'Dishonest misappropriation of found property knowing the owner is an offence under Pakistan Penal Code s. 403.', source: 'Sahih Muslim · PPC s. 403' },
  { topic: 'Cyber fraud & phishing', islam: 'Obtaining property through deception, forgery, or false pretenses violates amanah and unlawful consumption rules (Qur’an 4:29).', pakistan: 'Electronic forgery, unauthorized SIM/identity spoofing, and online fraud carry imprisonment under PECA 2016 ss. 13–14.', source: 'Qur’an 4:29 · PECA 2016 ss. 13–14' },
];

export interface X20EthicScenario { sit: string; opts: string[]; best: number; why: string }
export const X20_ETHIC_SCENARIOS: X20EthicScenario[] = [
  { sit: 'A group chat shares a leaked exam paper the night before the test.', opts: ['Study it but pretend not to', 'Leave the chat and inform the teacher', 'Share it with one close friend'], best: 1, why: 'Using it is cheating and can cancel the whole exam; reporting protects everyone’s marks.' },
  { sit: 'A shopkeeper who employs your uncle overcharges you by Rs 200.', opts: ['Say nothing out of family loyalty', 'Point it out politely and pay the fair price', 'Post about it online'], best: 1, why: 'Honesty in trade is both an Islamic duty and a legal norm; kindness keeps the relationship intact.' },
  { sit: 'You find a wallet with Rs 5,000 and an ID card.', opts: ['Keep the cash but return the card', 'Try to return the whole wallet', 'Leave it where it is'], best: 1, why: 'Amanat means returning property to its owner; the law also treats misappropriation as an offence.' },
  { sit: 'A classmate asks to copy your assignment minutes before submission.', opts: ['Send the file', 'Offer to explain the method after class', 'Send an incomplete version'], best: 1, why: 'Copying defeats their learning and can get both of you penalised; teaching is genuine help.' },
];

// ░░ Cyber & psychology ░░
export interface X20Cyber { t: string; c: string; d: string; fix: string }
export const X20_CYBER: X20Cyber[] = [
  { t: 'Deepfake voice scam', c: 'Social eng.', d: 'A cloned voice of a relative asks for urgent money over a call.', fix: 'Hang up and call the person back on a known number.' },
  { t: 'QR-code phishing', c: 'Phishing', d: 'A sticker over a real QR code sends payments to a fraudster.', fix: 'Check the payee name before confirming; peel suspicious stickers.' },
  { t: 'OTP interception', c: 'Mobile', d: 'A caller claims to be from the bank and asks you to read the OTP aloud.', fix: 'Never share an OTP — no legitimate bank asks for it.' },
  { t: 'Malicious APK', c: 'Malware', d: 'A “free” streaming app requests SMS and accessibility permissions.', fix: 'Install only from the Play Store and review permissions first.' },
  { t: 'Public Wi-Fi sniffing', c: 'Network', d: 'Unencrypted traffic on a café network is captured by another device.', fix: 'Use HTTPS and a trusted VPN; avoid banking on public Wi-Fi.' },
  { t: 'Credential reuse cascade', c: 'Passwords', d: 'One leaked password unlocks email, socials and the cloud.', fix: 'Unique passwords + manager + app-based 2FA.' },
  { t: 'Fake internship offer', c: 'Phishing', d: 'A “recruiter” asks for a registration fee and your CNIC scan.', fix: 'Verify the company domain; never pay to be hired.' },
  { t: 'Data broker exposure', c: 'Privacy', d: 'Old apps still hold your location and contacts years later.', fix: 'Audit Google account permissions quarterly and delete unused apps.' },
];

export interface X20Psych { t: string; c: string; d: string }
export const X20_PSYCH: X20Psych[] = [
  { t: 'Spacing effect', c: 'Effect', d: 'The same study time spread across days produces far stronger recall than one block.' },
  { t: 'Testing effect', c: 'Effect', d: 'Retrieving information strengthens memory more than rereading it.' },
  { t: 'Zeigarnik effect', c: 'Effect', d: 'Unfinished tasks stay in mind and create mental tension until they are closed.' },
  { t: 'Halo effect', c: 'Bias', d: 'One good trait (confidence, looks) makes us assume competence in unrelated areas.' },
  { t: 'Framing effect', c: 'Bias', d: 'The same fact feels different when stated as a gain versus a loss.' },
  { t: 'Foot-in-the-door', c: 'Persuasion', d: 'A small request accepted first makes a larger follow-up request easier to accept.' },
];
