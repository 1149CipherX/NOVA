// NOVA v4.2.0 content expansion — Study Bank K.
// Original supplementary practice, not official FBISE/NBF questions or marking schemes.
// Check chapter scope and terminology against the student's current prescribed textbook,
// syllabus/SLOs and teacher guidance. Tarjuma items focus on safe study/translation literacy;
// they do not provide verse translations or religious rulings.
import type { Mcq } from '../subjects/study';
import type { BankEntry } from './studyBankA';

const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

export const BANK_K: Record<string, BankEntry> = {
  cs: {
    mcqs: [
      m('Which data structure follows First-In, First-Out (FIFO) ordering?', ['Queue', 'Stack', 'Binary tree', 'Hash table'], 0, 'A queue removes items in the order they arrived, just like a waiting line.'),
      m('In a relational table, what does Second Normal Form (2NF) eliminate?', ['Partial dependencies on a composite primary key', 'All primary keys', 'Every foreign key', 'All text columns'], 0, 'After satisfying 1NF, 2NF removes non-key attributes that depend on only part of a composite key.'),
      m('Which Python expression produces [0, 2, 4, 6]?', ['list(range(0, 7, 2))', 'list(range(0, 6, 2))', 'list(range(2, 8, 2))', 'list(range(0, 8, 3))'], 0, 'range(0, 7, 2) starts at 0, steps by 2, and stops before 7, yielding 0, 2, 4 and 6.'),
      m('What sequence does range(1, 10, 3) generate in Python?', ['1, 3, 5, 7', '1, 4, 7', '1, 4, 7, 10', '0, 3, 6, 9'], 1, 'Starting at 1 and stepping by 3 stays strictly below 10, yielding 1, 4 and 7.'),
      m('Which protocol translates a known IP address into a hardware MAC address on a local network?', ['DNS', 'SMTP', 'ARP', 'HTTP'], 2, 'Address Resolution Protocol (ARP) maps an IPv4 address to a local link-layer MAC address.'),
      m('What is the main advantage of lossless compression over lossy compression for source code or text?', ['It always creates smaller files for photos', 'It discards unused comments automatically', 'It encrypts the file with a password', 'It allows exact bit-for-bit reconstruction'], 3, 'Lossless compression preserves every symbol so text and executables remain unchanged after decompression.'),
      m('Why is boundary-value testing important when validating an input range of 1 to 100?', ['Middle values cannot be entered by users', 'Errors frequently occur at the edges such as 0, 1, 100 and 101', 'Boundary values skip conditional checks', 'It removes the need for normal test cases'], 1, 'Off-by-one defects (< vs <=) show up right at the limits of an interval.'),
      m('In software engineering, regression testing checks that:', ['The user interface uses bright colours', 'The database has no indexes', 'New changes have not broken existing working behaviour', 'Only one user can log in'], 2, 'Re-running existing tests after an edit catches unintended side effects.'),
      m('Which relational constraint ensures every foreign-key value matches a valid row in the referenced table?', ['Referential integrity', 'Data compression', 'Lexical scoping', 'Polymorphism'], 0, 'Referential integrity prevents orphaned child records pointing to non-existent parent keys.'),
      m('Which sorting algorithm repeatedly divides an array in half, sorts each half, and merges them?', ['Selection sort', 'Bubble sort', 'Insertion sort', 'Merge sort'], 3, 'Merge sort uses divide-and-conquer to achieve O(n log n) worst-case time.'),
      m('In Python, what does my_dict.get("k", 0) return if "k" is not in my_dict?', ['0', 'None', 'KeyError', '"k"'], 0, 'The second argument to dict.get() specifies a safe default value when the key is absent.'),
      m('Which HTTP status code indicates a resource was not found?', ['404', '200', '301', '500'], 0, '404 Not Found means the server could not locate the requested resource.'),
      m('What is the decimal value of hexadecimal 1F?', ['31', '15', '16', '32'], 0, 'In base 16, 1F equals 1×16 + 15 = 31 in decimal.'),
      m('Why is parameterised SQL preferred over concatenating user input into query strings?', ['It prevents SQL injection attacks', 'It deletes empty rows automatically', 'It avoids creating primary keys', 'It converts integers to images'], 0, 'Prepared statements separate SQL command structure from user-supplied data values.'),
    ],
    shortQ: [
      'Compare a stack and a queue with one everyday computing example of each.',
      'Explain what an SQL WHERE clause does and distinguish it from ORDER BY.',
      'Describe two benefits of modularising a program into small functions.',
    ],
    longQ: [
      'Explain the stages of the software development life cycle (analysis, design, implementation, testing and maintenance) using a small school utility as an example.',
      'Compare linear search and binary search in terms of preconditions, average behaviour, worst-case steps and suitability for frequently updated data.',
    ],
    extraPoints: {
      0: ['Check system bottlenecks across CPU, memory, storage I/O and network latency rather than optimising one part blindly.'],
      1: ['Trace loop invariants and termination conditions on paper with a three-element trace table before coding.'],
      2: ['Prefer clear parameter names and early returns over deeply nested conditional blocks.'],
    },
  },
  physics: {
    mcqs: [
      m('Which physical quantity is measured in henries (H)?', ['Self-inductance', 'Capacitance', 'Electric flux', 'Magnetic field strength'], 0, 'One henry corresponds to an induced emf of one volt when current changes at one ampere per second.'),
      m('In an AC circuit containing only a pure capacitor, the current:', ['Leads the voltage by 90°', 'Lags the voltage by 90°', 'Is in phase with the voltage', 'Remains constant and non-zero'], 0, 'Current flows fastest while voltage changes most rapidly, giving a π/2 phase lead.'),
      m('At the resonance frequency of a series RLC circuit, the impedance equals:', ['The resistance R', 'Zero', 'XL + XC', 'XL × XC'], 0, 'Inductive and capacitive reactances cancel (XL = XC), leaving pure resistance R.'),
      m('Which phenomenon demonstrates the transverse nature of light waves?', ['Polarisation', 'Refraction', 'Diffraction', 'Dispersion'], 0, 'Only transverse waves can be restricted to oscillate in a single plane.'),
      m('In nuclear physics, beta-minus decay increases the atomic number Z by:', ['1', '2', '0', '−1'], 0, 'A neutron converts into a proton, electron and antineutrino, raising Z by 1 while A stays constant.'),
      m('Which type of radiation has the greatest ionising power in air at typical decay energies?', ['Alpha particles', 'Beta particles', 'Gamma rays', 'Infrared photons'], 0, 'Double-charged, massive alpha particles interact strongly over a short track.'),
      m('When light travels from glass into air at an angle greater than the critical angle, what happens?', ['Total internal reflection', 'Complete absorption', 'Constructive interference only', 'Polarisation into circular light'], 0, 'Beyond the critical angle in the denser medium, no refracted ray enters the rarer medium.'),
      m('According to Wien’s displacement law, as the surface temperature of a blackbody increases, its peak emission wavelength:', ['Shifts to shorter wavelengths', 'Shifts to longer wavelengths', 'Remains fixed', 'Drops to zero'], 0, 'λmax · T = constant, so hotter objects emit peak radiation at shorter wavelengths.'),
      m('Which law states that the direction of an induced emf opposes the change in magnetic flux that produced it?', ['Lenz’s law', 'Coulomb’s law', 'Hooke’s law', 'Snell’s law'], 0, 'Lenz’s law reflects conservation of energy in electromagnetic induction.'),
      m('What is the SI unit of electric potential difference?', ['Volt', 'Ampere', 'Coulomb', 'Tesla'], 0, 'One volt equals one joule of work per coulomb of charge.'),
      m('In a standing wave, points that always remain at zero displacement are called:', ['Nodes', 'Antinodes', 'Crests', 'Harmonics'], 0, 'Destructive interference fixes nodes at zero amplitude while antinodes vibrate maximally.'),
      m('Which particle carries no net electric charge?', ['Neutron', 'Proton', 'Electron', 'Alpha particle'], 0, 'Neutrons are electrically neutral nucleons.'),
    ],
    shortQ: [
      'Explain why transformers operate on alternating current rather than steady direct current.',
      'State the difference between spontaneous emission and stimulated emission.',
      'Explain why an alpha particle has a much shorter range in air than a gamma ray.',
    ],
    longQ: [
      'Derive the relation for energy stored in a charged capacitor and show how total capacitance changes for series and parallel combinations.',
      'Explain Young’s double-slit experiment and discuss how fringe spacing depends on wavelength, slit separation and screen distance.',
    ],
    extraPoints: {
      4: ['Always check whether a capacitor remains connected to a battery (constant V) or isolated (constant Q) before inserting a dielectric.'],
      5: ['Sketch phasor diagrams for R, L and C components to keep phase leads and lags consistent.'],
      6: ['Keep energy units consistent: convert electron-volts (eV) to joules (× 1.602 × 10⁻¹⁹) before computing speeds or frequencies.'],
    },
  },
  math: {
    mcqs: [
      m('What is the derivative of ln(3x) with respect to x (for x > 0)?', ['1/x', '3/x', '1/(3x)', '3 ln x'], 0, 'By the chain rule, (1/(3x)) · 3 = 1/x, or write ln(3x) = ln 3 + ln x.'),
      m('What is ∫ sec x tan x dx?', ['sec x + C', 'tan x + C', '−sec x + C', 'ln|sec x| + C'], 0, 'Because d/dx(sec x) = sec x tan x, its antiderivative is sec x + C.'),
      m('For the circle (x − 3)² + (y + 2)² = 16, the centre and radius are:', ['(3, −2) and 4', '(−3, 2) and 4', '(3, −2) and 16', '(−3, 2) and 16'], 0, 'Comparing with (x − h)² + (y − k)² = r² gives h = 3, k = −2 and r = √16 = 4.'),
      m('If f(x) = x³ − 6x² + 9x, at which x-values does f′(x) = 0?', ['x = 1 and x = 3', 'x = 0 and x = 3', 'x = 2 and x = 3', 'x = −1 and x = 3'], 0, 'f′(x) = 3x² − 12x + 9 = 3(x − 1)(x − 3), which vanishes at 1 and 3.'),
      m('Which vector is perpendicular to v = 2i − 3j?', ['3i + 2j', '2i + 3j', '−2i + 3j', '3i − 2j'], 0, 'Dot product (2)(3) + (−3)(2) = 6 − 6 = 0.'),
      m('In the Newton–Raphson method, iteration fails immediately if at some step:', ['f′(xₙ) = 0', 'f(xₙ) < 0', 'xₙ is negative', 'f″(xₙ) > 0'], 0, 'The update formula divides by f′(xₙ), so a horizontal tangent causes division by zero.'),
      m('What is the general solution of dy/dx = 2y?', ['y = Ce^(2x)', 'y = 2x + C', 'y = Ce^(x/2)', 'y = x² + C'], 0, 'Separating variables gives ∫(1/y)dy = ∫2 dx ⇒ ln|y| = 2x + k ⇒ y = Ce^(2x).'),
      m('What is the principal value of cos⁻¹(−1/2)?', ['2π/3', 'π/3', '−π/3', '5π/6'], 0, 'The principal range of cos⁻¹ is [0, π], and cos(2π/3) = −1/2.'),
      m('What is the derivative of e^(3x) with respect to x?', ['3e^(3x)', 'e^(3x)', '3xe^(3x−1)', 'e^(3x)/3'], 0, 'Applying the chain rule multiplies e^(3x) by the derivative of 3x, which is 3.'),
      m('What is ∫₀¹ 3x² dx?', ['1', '3', '9', '1/3'], 0, '[x³]₀¹ = 1³ − 0³ = 1.'),
      m('For the ellipse x²/25 + y²/9 = 1, the semi-major axis length a is:', ['5', '3', '25', '4'], 0, 'Since 25 > 9, a² = 25, giving a = 5.'),
      m('If two lines have slopes m₁ = 2 and m₂ = −1/2, they are:', ['Perpendicular', 'Parallel', 'Coincident', 'Horizontal'], 0, 'm₁ · m₂ = 2 × (−1/2) = −1, the perpendicular condition.'),
    ],
    shortQ: [
      'Find the equation of the tangent to y = x² + 2x at the point where x = 1.',
      'Evaluate ∫₀^(π/2) cos x dx and interpret the result geometrically.',
      'Determine the centre and radius of the circle x² + y² − 4x + 6y − 3 = 0.',
    ],
    longQ: [
      'Use the second-derivative test to find and classify all local extrema of f(x) = 2x³ − 9x² + 12x − 4.',
      'Solve the separable differential equation dy/dx = x(1 + y²) with initial condition y(0) = 1.',
    ],
    extraPoints: {
      1: ['Check both left-hand and right-hand limits at piecewise boundaries before claiming continuity.'],
      2: ['Differentiate your indefinite integral mentally as a quick check on constants and chain-rule factors.'],
      9: ['Always state the stopping tolerance (e.g., |xₙ₊₁ − xₙ| < 10⁻⁴) when reporting numerical roots.'],
    },
  },
  english: {
    mcqs: [
      m('Which sentence uses the subjunctive mood correctly for a formal recommendation?', ['The committee recommended that she submit the report on time.', 'The committee recommended that she submits the report on time.', 'The committee recommended that she submitted the report on time.', 'The committee recommended her to submits the report on time.'], 0, 'Verbs of recommendation take a that-clause with the base form of the verb.'),
      m('Identify the figure of speech in “The wind whispered through the pines.”', ['Personification', 'Hyperbole', 'Oxymoron', 'Pun'], 0, 'Giving a human action (“whispered”) to wind is personification.'),
      m('Which option correctly punctuates a non-restrictive relative clause?', ['My elder sister, who lives in Lahore, is an engineer.', 'My elder sister who lives in Lahore, is an engineer.', 'My elder sister, who lives in Lahore is an engineer.', 'My elder sister; who lives in Lahore; is an engineer.'], 0, 'Non-essential extra information is enclosed with commas on both sides.'),
      m('What does the idiom “to burn bridges” mean?', ['To destroy relationships or options so return becomes impossible', 'To build a shortcut across a river', 'To work late into the night', 'To solve a dispute peacefully'], 0, 'It warns against severing ties or goodwill that you may later need.'),
      m('Choose the correct reported form of: He asked, “Where have you kept the notes?”', ['He asked where I had kept the notes.', 'He asked where have I kept the notes.', 'He asked where did I keep the notes.', 'He asked where I have kept the notes.'], 0, 'Reported questions use statement word order and shift present perfect back to past perfect.'),
      m('Which transition signals a consequence or result?', ['Consequently', 'Nevertheless', 'Similarly', 'Meanwhile'], 0, '“Consequently” introduces an effect following from a cause.'),
      m('In précis writing, what should you normally exclude?', ['Examples, repetitions and personal commentary', 'The central theme of the passage', 'Logical links between main points', 'Clear third-person phrasing'], 0, 'A précis condenses the core meaning in about one-third of the length without extra illustrations.'),
      m('Which word is closest in meaning to “pragmatic”?', ['Practical and realistic', 'Overly emotional', 'Unpredictable', 'Secretive'], 0, 'A pragmatic approach focuses on what works in practice.'),
      m('Choose the correct tag question: She hasn’t arrived yet, ___?', ['has she', 'hasn’t she', 'did she', 'is she'], 0, 'A negative clause takes a positive auxiliary tag matching “has”.'),
      m('Which literary device compares two unlike things directly without using “like” or “as”?', ['Metaphor', 'Simile', 'Alliteration', 'Onomatopoeia'], 0, 'Metaphor equates two concepts directly, whereas simile uses “like” or “as”.'),
      m('Identify the tense in: “By June, they will have completed the syllabus.”', ['Future perfect', 'Future continuous', 'Present perfect', 'Past perfect'], 0, 'will have + past participle expresses an action completed before a future point.'),
      m('Which word is an antonym of “scarce”?', ['Abundant', 'Rare', 'Sparse', 'Limited'], 0, 'Abundant means plentiful, the opposite of scarce.'),
    ],
    shortQ: [
      'Distinguish between a restrictive clause and a non-restrictive clause using one example of each.',
      'Rewrite in passive voice: “The librarian has arranged all the reference books on the shelf.”',
      'Explain three qualities of an effective précis.',
    ],
    longQ: [
      'Write a formal letter to the editor of a local newspaper about the importance of public libraries and quiet study spaces for students.',
      'Write a well-structured essay (250–300 words) on “Digital Literacy as a Core Life Skill for Pakistani Youth”.',
    ],
    extraPoints: {
      0: ['Support character inferences with specific actions or dialogue from the text rather than broad labels.'],
      6: ['When analysing an informational report, separate measured statistics from policy recommendations.'],
      14: ['Trace how each major turning point in The Pearl changes Kino’s priorities and relationships.'],
    },
  },
  pakstudies: {
    mcqs: [
      m('Which mountain pass connects Quetta with the Kachhi plain towards Sindh?', ['Bolan Pass', 'Khyber Pass', 'Khunjerab Pass', 'Lowari Pass'], 0, 'The Bolan Pass has historically linked Balochistan’s highlands around Quetta with the Indus plains.'),
      m('In Pakistan’s 1973 Constitution, which body resolves disputes over revenue sharing between the federation and provinces?', ['National Finance Commission (NFC)', 'Supreme Judicial Council', 'State Bank Board', 'Federal Public Service Commission'], 0, 'The NFC recommends the distribution formula for the divisible tax pool.'),
      m('Which international pass links Gilgit-Baltistan with China along the Karakoram Highway?', ['Khunjerab Pass', 'Bolan Pass', 'Gomal Pass', 'Khyber Pass'], 0, 'Khunjerab Pass is the high-altitude border crossing connecting Pakistan and China.'),
      m('What is the primary cause of waterlogging and salinity in irrigated plains?', ['Seepage from unlined canals combined with poor drainage', 'Excessive snowfall in winter', 'High altitude wind erosion', 'Volcanic soil activity'], 0, 'Rising water tables bring dissolved salts to the root zone when drainage is inadequate.'),
      m('Who served as the first President of Pakistan under the 1956 Constitution?', ['Iskander Mirza', 'Ayub Khan', 'Ghulam Muhammad', 'Khawaja Nazimuddin'], 0, 'Iskander Mirza transitioned from Governor-General to President when the 1956 Constitution came into force.'),
      m('Which organisation did Pakistan join as a founding member in 1969 following the Rabat Summit?', ['OIC', 'SAARC', 'ASEAN', 'SCO'], 0, 'Pakistan helped establish the Organisation of Islamic Cooperation in 1969.'),
      m('Under the 1973 Constitution, a Money Bill must originate in the:', ['National Assembly', 'Senate', 'Council of Common Interests', 'Provincial Assembly'], 0, 'Financial bills originate in the directly elected lower house (National Assembly).'),
      m('Which gas field in Balochistan has historically been one of Pakistan’s largest natural gas sources?', ['Sui', 'Saindak', 'Thar', 'Dhodak'], 0, 'Discovered in the 1950s, Sui became a cornerstone of Pakistan’s domestic gas network.'),
      m('Which plateau lies between the Indus River and the Jhelum River in northern Punjab?', ['Potohar Plateau', 'Balochistan Plateau', 'Deccan Plateau', 'Chagai Hills'], 0, 'The Potohar Plateau spans Rawalpindi, Chakwal, Jhelum and Attock districts.'),
      m('Which coastal port in Balochistan is a deep-water hub of CPEC?', ['Gwadar', 'Karachi Port', 'Port Qasim', 'Pasni'], 0, 'Gwadar lies on the Makran coast along the Arabian Sea.'),
      m('Which mountain range separates Pakistan’s northern regions from Afghanistan and Central Asia alongside the Karakoram and Himalayas?', ['Hindu Kush', 'Sulaiman Range', 'Kirthar Range', 'Salt Range'], 0, 'The Hindu Kush, Karakoram and Himalayas converge in northern Pakistan.'),
      m('Under the 1973 Constitution, Urdu is designated as Pakistan’s:', ['National language', 'Only provincial language', 'Judicial code', 'Economic policy'], 0, 'Article 251 designates Urdu as the national language of Pakistan.'),
    ],
    shortQ: [
      'Explain two causes of waterlogging and salinity and mention one practical remedy.',
      'Distinguish between the roles of the National Assembly and the Council of Common Interests (CCI).',
      'State two factors that affect the distribution of natural vegetation in Pakistan.',
    ],
    longQ: [
      'Evaluate the geographical importance of Pakistan’s location in South, Central and West Asia, highlighting trade corridors and ports.',
      'Analyse the main causes and consequences of rapid urbanisation in Pakistan and suggest three sustainable policy responses.',
    ],
    extraPoints: {
      1: ['Relate Pakistan’s climate zones (arid, semi-arid, highland, coastal) directly to agriculture and disaster preparedness.'],
      2: ['Compare renewable energy potential (solar, wind, hydro) against transmission losses and seasonal variation.'],
      4: ['Keep constitutional bodies distinct: Parliament legislates, CCI coordinates federal-provincial subjects, and the judiciary interprets law.'],
    },
  },
  urdu: {
    mcqs: [
      m('“تشبیہ” کے بنیادی ارکان کتنے ہوتے ہیں؟', ['پانچ', 'دو', 'تین', 'سات'], 0, 'تشبیہ کے پانچ ارکان ہیں: مشبہ، مشبہ بہ، وجہِ شبہ، حرفِ تشبیہ اور غرضِ تشبیہ۔'),
      m('“تلمیح” کس ادبی صنعت کو کہتے ہیں؟', ['کسی مشہور تاریخی، مذہبی یا ادبی واقعے کی طرف مختصر اشارہ', 'ایک ہی لفظ کو بار بار دہرانا', 'دو متضاد الفاظ ساتھ لانا', 'شعر کے آخر میں ردیف لگانا'], 0, 'تلمیح مختصر لفظ میں ایک پورا معروف واقعہ یا روایت یاد دلا دیتی ہے۔'),
      m('“آسمان سے باتیں کرنا” کس قسم کی ترکیب ہے؟', ['محاورہ', 'ضرب المثل', 'اسمِ ظرف', 'مرکبِ اضافی'], 0, 'یہ اپنے لغوی معنی کے بجائے بلندی یا غرور کے مجازی مفہوم میں محاورے کے طور پر مستعمل ہے۔'),
      m('مرکبِ توصیفی کن دو اجزا سے مل کر بنتا ہے؟', ['صفت اور موصوف', 'مضاف اور مضاف الیہ', 'فعل اور فاعل', 'حرف اور ضمیر'], 0, 'جیسے “نیک طالب علم” میں “نیک” صفت اور “طالب علم” موصوف ہے۔'),
      m('“مضمون” اور “انشائیہ” میں ایک اہم فرق کیا ہے؟', ['انشائیہ میں ذاتی تاثر، شگفتگی اور بے تکلفی نمایاں ہوتی ہے', 'انشائیہ صرف نظم میں لکھا جاتا ہے', 'مضمون میں عنوان نہیں ہوتا', 'انشائیہ میں صرف اعداد و شمار ہوتے ہیں'], 0, 'مضمون علمی یا معلوماتی ترتیب رکھتا ہے جبکہ انشائیہ ہلکے پھلکے ذاتی اسلوب میں لکھا جاتا ہے۔'),
      m('وہ اسم جو کسی جگہ یا وقت کو ظاہر کرے، کہلاتا ہے:', ['اسمِ ظرف', 'اسمِ آلہ', 'اسمِ تصغیر', 'اسمِ صوت'], 0, 'جیسے “مدرسہ” (ظرفِ مکاں) اور “صبح” (ظرفِ زماں)۔'),
      m('“چاند سا چہرہ” میں “سا” کیا ہے؟', ['حرفِ تشبیہ', 'ردیف', 'مقطع', 'استعارہ'], 0, 'جو لفظ دو چیزوں میں مشابہت ظاہر کرے وہ حرفِ تشبیہ کہلاتا ہے۔'),
      m('کسی تحریر میں “خطِ واوین” (“ ”) عموماً کب استعمال ہوتا ہے؟', ['کسی کا قول یا اقتباس بعینہٖ نقل کرتے وقت', 'جملے کے اختتام پر سوال پوچھنے کے لیے', 'دو اعداد کو جمع کرنے کے لیے', 'مصرعوں کو الگ کرنے کے لیے'], 0, 'واوین کسی کے الفاظ یا خاص عنوان کو نمایاں کرنے کے لیے لگائے جاتے ہیں۔'),
      m('وہ اسم جو کسی اوزار یا ہتھیار کا نام ظاہر کرے، کہلاتا ہے:', ['اسمِ آلہ', 'اسمِ ظرف', 'اسمِ صفت', 'اسمِ ضمیر'], 0, 'جیسے قلم، قینچی، ہتھوڑا اسمِ آلہ کی مثالیں ہیں۔'),
      m('“جملۂ فعلیہ” میں بنیادی طور پر کن اجزا کا ہونا ضروری ہے؟', ['فاعل اور فعل', 'صرف صفت', 'مبتدا اور حرفِ جار', 'صرف ردیف'], 0, 'فعل اور اس کے کرنے والے (فاعل) سے جملۂ فعلیہ کی بنیاد بنتی ہے۔'),
      m('لفظ “خوشی” کا درست متضاد کیا ہے؟', ['غم', 'مسرت', 'شادمانی', 'امید'], 0, 'خوشی اور غم معنی کے اعتبار سے متضاد ہیں۔'),
      m('مرکبِ اضافی میں “کا، کے، کی” کا تعلق کن دو اسموں کے درمیان ہوتا ہے؟', ['مضاف اور مضاف الیہ', 'مبتدا اور خبر', 'فعل اور مفعول', 'صفت اور موصوف'], 0, 'جیسے “احمد کی کتاب” میں احمد مضاف الیہ اور کتاب مضاف ہے۔'),
      m('جب کوئی شاعر اپنی غزل کے آخری شعر میں اپنا مختصر نام شامل کرے تو اسے کہتے ہیں:', ['تخلص', 'قافیہ', 'ردیف', 'مطلع'], 0, 'تخلص شاعر کا وہ قلمی نام ہوتا ہے جو مقطع میں آتا ہے۔'),
      m('“نیک لڑکا” قواعد کی رو سے کون سا مرکب ہے؟', ['مرکبِ توصیفی', 'مرکبِ اضافی', 'مرکبِ عطفی', 'مرکبِ عددی'], 0, '“نیک” صفت اور “لڑکا” موصوف ہے، اس لیے یہ مرکبِ توصیفی ہے۔'),
    ],
    shortQ: [
      'تشبیہ کے پانچ ارکان مثال کے ساتھ تحریر کریں۔',
      'صنعتِ تلمیح کی تعریف کریں اور ایک معروف مثال لکھیں۔',
      'اسمِ ظرف (ظرفِ مکاں اور ظرفِ زماں) کی تعریف دو دو مثالوں کے ساتھ لکھیں۔',
      'اسمِ آلہ اور اسمِ مصغر میں فرق مثالوں سے واضح کریں۔',
      'مقطع اور مطلع میں فرق اور تخلص کا استعمال بیان کریں۔',
    ],
    longQ: [
      'اردو قواعد میں مرکبِ اضافی اور مرکبِ توصیفی کا فرق مثالوں کے ساتھ واضح کریں۔',
      'نثری سبق کا تنقیدی خلاصہ اور مرکزی خیال لکھنے کے اصول بیان کریں۔',
      'اردو نثر میں مضمون نویسی کے بنیادی حصوں (تمہید، نفسِ مضمون، اختتام) کی اہمیت بیان کریں۔',
    ],
    extraPoints: {
      0: ['اقتباس کی تشریح میں سبق کا حوالہ، مصنف کا نام، سیاق و سباق اور سادہ مفہوم الگ الگ عنوانات سے لکھیں۔'],
      1: ['نظم کے بند کی تشریح میں شعری صنعتوں (تشبیہ، استعارہ، تلمیح) کی نشاندہی مختصر مثال کے ساتھ کریں۔'],
      3: ['رموزِ اوقاف کی مشق میں ختمہ، سکتہ، وقفہ، سوالیہ اور واوین کا استعمال مثالوں سے دہرائیں۔'],
    },
  },
  tarjuma: {
    mcqs: [
      m('عربی میں وہ کلمہ جو اپنا معنی خود نہ دے بلکہ دوسرے کلموں کو جوڑنے کے کام آئے، کہلاتا ہے:', ['حرف', 'اسم', 'فعلِ ماضی', 'صفت'], 0, 'اسم اور فعل کے برعکس حرف کا مکمل مفہوم دوسرے الفاظ کے ساتھ جڑنے سے واضح ہوتا ہے۔'),
      m('“مُضَاف” اور “مُضَاف اِلَیہ” کی ترکیب عموماً کس تعلق کو ظاہر کرتی ہے؟', ['نسبت یا ملکیت (کا، کے، کی)', 'صرف زمانۂ مستقبل', 'سوالیہ جملہ', 'نفی اور نہی'], 0, 'مرکبِ اضافی دو اسموں کے درمیان تعلق ظاہر کرتا ہے، جیسے کتابُ اللہ۔'),
      m('قرآنِ مجید کی سورتوں کے مطالعے میں “مکی” اور “مدنی” تقسیم کی عمومی بنیاد کیا ہے؟', ['ہجرتِ مدینہ سے پہلے یا بعد کا نزول', 'سورت کے الفاظ کی تعداد', 'صرف سورت کا پہلا حرف', 'تلاوت کا وقت'], 0, 'علما کے ہاں ہجرت سے پہلے نازل ہونے والی سورتیں مکی اور ہجرت کے بعد مدنی کہلاتی ہیں۔'),
      m('“إِنَّ” جیسے حروفِ مشبہ بالفعل جملۂ اسمیہ پر آ کر عموماً کس معنی میں اضافہ کرتے ہیں؟', ['تاکید اور مضبوطی', 'سوال', 'ماضی کا انکار', 'مماثلت'], 0, '“إِنَّ” بات میں یقین اور تاکید پیدا کرتا ہے۔'),
      m('ترجمۃ القرآن کی تیاری میں “لفظی معنی” اور “بامحاورہ ترجمہ” دونوں سیکھنے کا فائدہ کیا ہے؟', ['الفاظ کی پہچان کے ساتھ جملے کا درست اور رواں مفہوم سمجھ آتا ہے', 'سیاق کی ضرورت ختم ہو جاتی ہے', 'صرف ایک لفظ یاد کرنا کافی ہو جاتا ہے', 'کتاب کی ترتیب بدل جاتی ہے'], 0, 'لفظی معنی بنیادی ڈھانچہ واضح کرتے ہیں جبکہ بامحاورہ ترجمہ اردو اسلوب میں درست معنی منتقل کرتا ہے۔'),
      m('عربی میں “جمعِ مکسر” کی مثال کون سی ہے؟', ['کُتُب (کتاب کی جمع)', 'مُسْلِمُوْنَ', 'مُسْلِمَاتٌ', 'کِتَابَانِ'], 0, 'جمعِ مکسر میں واحد لفظ کی اصل ساخت ٹوٹ کر بدل جاتی ہے، جیسے کتاب سے کُتُب۔'),
      m('امتحانی تیاری میں کسی آیت کا ترجمہ لکھتے وقت سب سے اہم احتیاط کیا ہے؟', ['مستند درسی ترجمے کے مطابق درست مفہوم لکھنا اور اندازے سے اضافہ نہ کرنا', 'صرف طویل کہانی لکھ دینا', 'آیت کا سیاق چھوڑ دینا', 'مترادف الفاظ سے اصل حکم بدل دینا'], 0, 'قرآنی ترجمے میں الفاظ و مفہوم کی امانت داری اور مستند ماخذ کی پابندی بنیادی تقاضا ہے۔'),
      m('“فعلِ نہی” کس مقصد کے لیے آتا ہے؟', ['کسی کام سے روکنے یا منع کرنے کے لیے', 'کسی گزرے ہوئے واقعے کی خبر دینے کے لیے', 'کسی چیز کا نام رکھنے کے لیے', 'تعداد گننے کے لیے'], 0, 'نہی میں “لا” کے ساتھ مخاطب کو کسی عمل سے باز رہنے کا حکم دیا جاتا ہے۔'),
      m('عربی میں “مثنیٰ” (تثنیہ) کتنی تعداد کے لیے استعمال ہوتا ہے؟', ['دو کے لیے', 'ایک کے لیے', 'تین یا زیادہ کے لیے', 'غیر معین کے لیے'], 0, 'عربی قواعد میں واحد ایک، تثنیہ دو اور جمع تین یا اس سے زائد کے لیے آتا ہے۔'),
      m('“مبتدا” اور “خبر” کس قسم کے عربی جملے کے دو بنیادی اجزا ہیں؟', ['جملۂ اسمیہ', 'جملۂ فعلیہ', 'حرفِ ندا', 'مرکبِ اضافی'], 0, 'جو جملہ اسم سے شروع ہو وہ جملۂ اسمیہ کہلاتا ہے اور مبتدا و خبر سے بنتا ہے۔'),
      m('عربی قواعد میں “ضمیرِ متصل” سے کیا مراد ہے؟', ['وہ ضمیر جو اسم، فعل یا حرف کے ساتھ جڑ کر آئے', 'وہ ضمیر جو الگ لکھی جائے', 'صرف فعلِ ماضی', 'صرف سوالیہ لفظ'], 0, 'جیسے کتابُہٗ یا ربُّنَا میں آخر میں جڑی ہوئی ضمیر متصل کہلاتی ہے۔'),
      m('تلاوت میں “وقف” کی علامتوں کو جاننے کا بنیادی فائدہ کیا ہے؟', ['آیت کے معنی خراب ہوئے بغیر درست جگہ ٹھہرنا اور آگے پڑھنا', 'صرف تیز پڑھنا', 'الفاظ بدل دینا', 'سورتوں کی ترتیب بدلنا'], 0, 'درست وقف و ابتدا سے مفہوم محفوظ رہتا ہے اور قراءت واضح ہوتی ہے۔'),
      m('کسی سورت کے مطالعے میں “حفظِ الفاظ” کے لیے کون سا طریقہ زیادہ مؤثر ہے؟', ['الفاظ کو جملے کے سیاق میں پڑھنا اور مختصر فلیش کارڈز سے دہرانا', 'بغیر معنی دیکھے جلدی پڑھ جانا', 'صرف پہلی سطر یاد کرنا', 'حوالے مٹا دینا'], 0, 'سیاق اور بار بار کی دہرائی سے عربی الفاظ کے معنی دیرپا یاد رہتے ہیں۔'),
      m('قرآنی آیات سے کوئی اخلاقی اصول اخذ کرتے وقت طالب علم کو کیا کرنا چاہیے؟', ['درسی کتاب کی تشریح اور مستند ترجمے کی پابندی کرے', 'اپنی مرضی سے نیا حکم بنا لے', 'سیاق کا حوالہ چھوڑ دے', 'صرف ایک لفظ پر قیاس کرے'], 0, 'مستند نصابی رہنمائی اور سیاق کی رعایت درست فہم کی ضمانت ہے۔'),
    ],
    shortQ: [
      'مرکبِ اضافی اور مرکبِ توصیفی میں فرق بیان کرتے ہوئے اپنی درسی کتاب سے مثالوں کی تصدیق کا طریقہ لکھیں۔',
      'جمعِ سالم اور جمعِ مکسر میں فرق مثالوں کے ساتھ واضح کریں۔',
      'لفظی ترجمہ اور بامحاورہ ترجمہ تیار کرتے وقت کن تین باتوں کا خیال رکھنا چاہیے؟',
      'ضمیرِ متصل اور ضمیرِ منفصل میں فرق اپنی نصابی مثالوں کے حوالے سے واضح کریں۔',
      'رموزِ اوقاف میں وقفِ لازم اور وقفِ مطلق کی اہمیت بیان کریں۔',
    ],
    longQ: [
      'مکی اور مدنی سورتوں کے عمومی موضوعاتی اور اسلوبیاتی پہلوؤں کا مطالعہ کرنے کا منظم خاکہ تیار کریں۔',
      'امتحان میں ترجمۃ القرآن کے پرچے (تلاوت، لفظی معنی، ترجمہ اور مختصر سوالات) کی تیاری کے لیے ایک جامع لائحۂ عمل بیان کریں۔',
      'عربی جملۂ اسمیہ اور جملۂ فعلیہ کی پہچان، اجزا اور ترجمہ سمجھنے میں ان کے کردار پر مفصل نوٹ لکھیں۔',
    ],
    extraPoints: {
      1: ['ہر سبق کے آخر میں دی گئی مشق کے مطابق مشکل عربی الفاظ کی فہرست بنائیں اور درسی ترجمے سے ملائیں۔'],
      2: ['حاصلاتِ تعلّم (learning outcomes) کو پڑھ کر خود جانچیں کہ آیا آپ ہر آیت کا سیاق اور بنیادی پیغام بیان کر سکتے ہیں۔'],
      20: ['ماڈل پیپر حل کرتے وقت وقت کی تقسیم مقرر کریں: لفظی معنی، ترجمہ اور فہم کے سوالات پر متوازن توجہ دیں۔'],
    },
  },
};
