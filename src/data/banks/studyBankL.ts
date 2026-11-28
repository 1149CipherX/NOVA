// NOVA HSSC-II High-Yield Board Exam Practice Bank L (FBISE Exam Point of View).
// Original supplementary practice, not official FBISE/NBF questions or marking schemes.
// Confirm exact syllabus scope against current FBISE assessment frameworks and teacher guidance.
// Tarjuma items focus on safe syllabus/composition literacy; they do not provide verse translations or religious rulings.
import type { Mcq } from '../subjects/study';
import type { BankEntry } from './studyBankA';

const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

export const BANK_L: Record<string, BankEntry> = {
  cs: {
    mcqs: [
      m('Which normal form specifically resolves transitive functional dependencies between non-key attributes?', ['3NF (Third Normal Form)', '1NF (First Normal Form)', '2NF (Second Normal Form)', '0NF (Unnormalised)'], 0, '3NF requires 2NF plus no transitive dependencies (every non-key column depends directly on the primary key).'),
      m('What is the two’s-complement 8-bit representation shortcut for a negative integer like −12?', ['Invert all bits of 00001100 and ignore carry', 'Keep bits up to the rightmost 1 (00001100 → 11110100)', 'Flip only the leftmost sign bit to 1', 'Shift all bits one position left'], 1, 'Copying right-to-left up to the first 1 (..100) and flipping left bits yields 11110100 (−128+64+32+16+4 = −12).'),
      m('In SQL, which keyword sorts query output rows in ascending or descending sequence?', ['GROUP BY', 'ORDER BY', 'WHERE', 'DISTINCT'], 1, 'ORDER BY sorts the final result set; GROUP BY aggregates rows and WHERE filters rows before grouping.'),
      m('If an IPv4 network uses prefix /27 (5 host bits), how many usable host addresses exist?', ['32', '62', '30', '14'], 2, 'Usable hosts = 2^(32 − 27) − 2 = 32 − 2 = 30 (reserving network and broadcast addresses).'),
      m('In a dry-run trace of an algorithm with 1,024 sorted elements, how many comparisons does binary search take at most (~log₂ N)?', ['About 10–11', '512', '1024', '256'], 0, '2¹⁰ = 1024, so halving the interval narrows 1,024 items down in about 10–11 comparisons.'),
      m('Which OSI/TCP-IP principle allows a child class in OOP to override a base-class method while keeping the same signature?', ['Encapsulation', 'Normalization', 'Polymorphism', 'Concatenation'], 2, 'Polymorphism lets subclasses provide specialised implementations behind a shared method interface.'),
      m('Which Boolean simplification comes directly from De Morgan’s theorem for NOT(A · B)?', ['Ā · B̄', 'A + B', 'Ā + B̄', 'A · B̄'], 2, 'Remember: break the bar, flip the operator — NOT(A · B) becomes Ā + B̄.'),
      m('In software testing, checking inputs just below, at, and just above an allowed interval [1..100] is called:', ['Soak testing', 'Boundary-value analysis', 'Alpha compilation', 'Code obfuscation'], 1, 'Boundary values (0, 1, 100, 101) catch common off-by-one comparison defects such as < vs <=.'),
    ],
    shortQ: [
      'Differentiate between partial dependency (removed in 2NF) and transitive dependency (removed in 3NF) with a short relational schema.',
      'Write an SQL SELECT query with WHERE and ORDER BY clauses for a Student(rollNo, name, marks) table to list students scoring above 80 descending.',
      'Explain why two’s complement eliminates the “negative zero” problem present in sign-magnitude representation.',
    ],
    longQ: [
      'Take an unnormalised invoice table containing repeating item columns and convert it step by step into 1NF, 2NF and 3NF, naming all primary and foreign keys.',
      'Compare SQL filtering (WHERE), pattern matching (LIKE), grouping (GROUP BY) and sorting (ORDER BY) with one runnable-style example query for each.',
    ],
    extraPoints: {
      0: ['Exam Focus: clearly distinguish usability, accessibility and affordance using real-world UI examples like ATM PIN prompts or form validation.'],
      2: ['Exam Focus: when asked for a code dry-run, draw a clean trace table showing every variable after each loop iteration before stating final output.'],
    },
  },
  physics: {
    mcqs: [
      m('A parallel-plate capacitor stores energy U when charged to V. If V is tripled while C stays fixed, the stored energy becomes:', ['3U', '9U', 'U/3', '6U'], 1, 'Because U = ½CV², tripling voltage multiplies stored energy by 3² = 9.'),
      m('When two resistors of 6 Ω each are connected in parallel, their equivalent resistance equals:', ['3 Ω', '12 Ω', '36 Ω', '1.5 Ω'], 0, 'For two equal resistors in parallel, Req = R/2 = 6/2 = 3 Ω.'),
      m('In an AC series RLC circuit at resonance (XL = XC), the total impedance Z is equal to:', ['XL + XC', 'Zero', 'Pure resistance R', 'XL − R'], 2, 'At resonance XL − XC = 0, so Z = √(R² + 0²) = R, giving maximum current in phase with voltage.'),
      m('A wire of length 0.5 m carrying 4 A lies perpendicular (θ = 90°) to a 0.2 T magnetic field. The force on the wire is:', ['0.4 N', '4.0 N', '0.04 N', '1.0 N'], 0, 'F = BIL sin90° = 0.2 × 4 × 0.5 × 1 = 0.4 N.'),
      m('In the photoelectric effect, increasing the frequency of incident light above threshold f₀ directly increases:', ['Maximum kinetic energy of photoelectrons', 'The metal work function φ', 'Planck’s constant h', 'Rest mass of electrons'], 0, 'By Einstein’s equation Kmax = hf − φ, photon frequency controls energy per electron while intensity controls photon count.'),
      m('If the length of a simple pendulum is made four times longer on Earth, its new time period T′ becomes:', ['T/2', '2T', '4T', '16T'], 1, 'Because T = 2π√(L/g), T ∝ √L; multiplying L by 4 scales T by √4 = 2.'),
      m('A photon has wavelength λ = 620 nm. Using the shortcut hc ≈ 1240 eV·nm, its approximate energy is:', ['1.0 eV', '2.0 eV', '4.0 eV', '0.5 eV'], 1, 'Using E ≈ 1240 / λ(nm) yields 1240 / 620 = 2.0 eV cleanly without unit slip-ups.'),
      m('Which quantity drops inversely as 1/r rather than 1/r² away from an isolated point charge?', ['Electric field strength E', 'Electrostatic force F', 'Electric potential V', 'Centripetal acceleration'], 2, 'In the electrostatics grid, forces/fields (F, E) divide by r² whereas potential/energy (V, U) divide by r.'),
    ],
    shortQ: [
      'A 20 μF capacitor is charged to 50 V. Showing explicit SI unit conversion, calculate the stored charge and electrical energy.',
      'Explain why an ideal step-up transformer increases voltage while decreasing current in the secondary coil.',
      'State Lenz’s law and explain briefly how the negative sign in Faraday’s law illustrates energy conservation.',
    ],
    longQ: [
      'Derive the equivalent capacitance formulas for capacitors connected in (a) series and (b) parallel, and verify which combination stores more energy at fixed voltage.',
      'Explain series resonance in an RLC AC circuit, derive the resonant frequency formula f = 1/(2π√(LC)), and sketch how impedance Z and current vary with frequency.',
    ],
    extraPoints: {
      2: ['Exam Focus: always remember T depends on mass/spring (m/k) or length/gravity (L/g) — never on pendulum bob mass or small amplitude.'],
      4: ['Exam Focus: convert μF → 10⁻⁶ F and cm → 10⁻² m in your Given Data heading before multiplying in capacitance numericals.'],
    },
  },
  math: {
    mcqs: [
      m('What is the derivative of y = sin(3x) with respect to x?', ['3 cos(3x)', 'cos(3x)', '−3 cos(3x)', '−sin(3x)'], 0, 'By the chain rule, d/dx[sin(u)] = cos(u)·du/dx = cos(3x)·3 = 3 cos(3x).'),
      m('According to the ILATE priority rule, which factor should be chosen as u in ∫ x ln(x) dx?', ['x (Algebraic)', 'dx', 'ln(x) (Logarithmic)', '1/x'], 2, 'In ILATE (Inverse, Log, Algebraic, Trig, Exponential), L comes before A, so choose u = ln(x).'),
      m('What is the exact value of tan(45°) + cos(60°)?', ['1.5 (or 3/2)', '1.0', '2.0', '0.5'], 0, 'tan(45°) = 1 and cos(60°) = 1/2, so 1 + 0.5 = 1.5 (3/2).'),
      m('For the ellipse x²/25 + y²/9 = 1, what is the focal distance c from the centre (c² = a² − b²)?', ['4', '√34', '16', '2'], 0, 'For an ellipse (+ sign in equation → − sign in focal relation), c² = a² − b² = 25 − 9 = 16, giving c = 4.'),
      m('What is the derivative of y = cot(x)?', ['csc²(x)', '−csc²(x)', '−sec²(x)', 'csc(x)cot(x)'], 1, 'Every “co-” trig function carries a negative derivative: d/dx cot(x) = −csc²(x).'),
      m('What is the principal value range of cos⁻¹(x)?', ['[−π/2, π/2]', '[0, π]', '(−∞, ∞)', '[−1, 1]'], 1, 'Unlike sin⁻¹(x) ∈ [−π/2, π/2], cos⁻¹(x) takes principal angles from 0 to π.'),
      m('Evaluate the definite integral ∫₀² (3x² + 1) dx:', ['6', '8', '10', '14'], 2, 'Antiderivative is x³ + x; evaluating from 0 to 2 gives (2³ + 2) − 0 = 8 + 2 = 10.'),
      m('If α and β are roots of 2x² − 10x + 6 = 0, what is α + β?', ['5', '−5', '3', '10'], 0, 'Sum of roots = −b/a = −(−10)/2 = 5 (Vieta: Sum flips sign, Product c/a keeps sign).'),
    ],
    shortQ: [
      'Find the centre, radius and equation of the tangent at a given point on x² + y² − 6x + 4y − 12 = 0 by completing the square.',
      'Use integration by parts (ILATE) to evaluate ∫ x cos(x) dx and verify your result by differentiating.',
      'Perform three iterations of the Bisection method for f(x) = x³ − x − 2 starting on the interval [1, 2].',
    ],
    longQ: [
      'Derive from first principles the derivatives of √x and sin(ax + b), and use the quotient rule cleanly to differentiate tan(x).',
      'Find the focus, vertex, directrix, latus rectum and eccentricity of a conic from its non-standard completed-square equation.',
    ],
    extraPoints: {
      1: ['Exam Focus: when proving limits involving √(x+h) − √x or (1 − cos x)/x², multiply numerator and denominator by the conjugate cleanly.'],
      2: ['Exam Focus: always write +C immediately on indefinite integrals and check ∫ by differentiating mentally.'],
    },
  },
  english: {
    mcqs: [
      m('Which poetic device gives human actions or emotions to non-human objects such as “the hungry sea”?', ['Onomatopoeia', 'Personification', 'Alliteration', 'Oxymoron'], 1, 'James Reeves’ poem “The Sea” extends a metaphor and personifies the sea as a giant dog.'),
      m('In formal letters beginning with “Dear Sir/Madam,” which complimentary close is standard?', ['Yours faithfully,', 'Yours sincerely,', 'Your loving friend,', 'Best wishes,'], 0, 'Exam grammar rule: unknown recipient name (“Dear Sir/Madam”) pairs with “Yours faithfully” or “Yours obediently”.'),
      m('Identify the correct passive voice of: “The examiner gave clear instructions.”', ['Clear instructions were given by the examiner.', 'Clear instructions was given by the examiner.', 'Clear instructions are given by the examiner.', 'The examiner was given clear instructions.'], 0, 'Past simple passive requires plural “were” + past participle “given” to agree with “instructions”.'),
      m('In O. Henry’s story “After Twenty Years”, the twist ending relies primarily on:', ['Dramatic and situational irony', 'Pure slapstick comedy', 'Chronological prophecy', 'Science fiction'], 0, 'Jimmy Wells realises his old friend “Silky” Bob is a wanted criminal and sends a plainclothes officer to arrest him.'),
      m('What should you ALWAYS exclude when writing an exam précis of a passage?', ['The central idea in third person', 'Personal opinions, examples and verbatim sentences', 'A concise relevant title', 'Cohesive linking transitions'], 1, 'A précis compresses only the author’s main points to about one-third length in third-person indirect speech.'),
      m('Choose the correct conditional sentence for an unreal past situation:', ['If he had worked harder, he would have passed.', 'If he works harder, he would have passed.', 'If he had worked harder, he will pass.', 'If he worked harder, he would have passed now.'], 0, 'Type-3 (third conditional) uses “If + had + V3, … would have + V3”.'),
      m('In “The Solitary Reaper”, what haunts the speaker long after leaving the Scottish valley?', ['A noisy festival crowd', 'The lingering music carried in his heart', 'A lost map', 'The captain’s warning'], 1, 'Wordsworth closes with “The music in my heart I bore, Long after it was heard no more.”'),
      m('Which punctuation error occurs when two independent clauses are joined with only a comma?', ['Split infinitive', 'Comma splice', 'Dangling participle', 'Double negative'], 1, 'Join independent clauses with a period, semicolon, or comma + coordinating conjunction (FANBOYS), not a bare comma.'),
    ],
    shortQ: [
      'Distinguish between verbal irony and situational irony using “After Twenty Years” as a textual illustration.',
      'Paraphrase any four-line stanza cleanly without using first-person “I” unless quoting the speaker’s reflection directly.',
      'Convert five direct-speech sentences (covering statement, question, command and exclamation) into indirect narration.',
    ],
    longQ: [
      'Write a structured 350-word argumentative essay on “Artificial Intelligence and Academic Integrity” with thesis statement, three body paragraphs and balanced conclusion.',
      'Write a formal letter to the Editor of a national newspaper highlighting urban water conservation and practical citizen solutions.',
    ],
    extraPoints: {
      12: ['Exam Focus: in “After Twenty Years”, remember both time setting (10 p.m., twenty years later) and the note handed to Bob explain the duty-vs-friendship conflict.'],
      14: ['Exam Focus: for “The Pearl”, trace how the pearl transforms from a symbol of education/freedom (Coyotito) into greed, isolation and tragedy.'],
    },
  },
  pakstudies: {
    mcqs: [
      m('Which landmark 1949 document later became a substantive enforceable part of Pakistan’s 1973 Constitution under Article 2A?', ['Lucknow Pact', 'Objectives Resolution', 'Nehru Report', '1962 Basic Democracies Order'], 1, 'Passed by the Constituent Assembly on 12 March 1949, the Objectives Resolution was incorporated as Article 2A in 1985.'),
      m('Under the 1973 Constitution, Pakistan’s federal Parliament (Majlis-e-Shoora) is:', ['Unicameral (National Assembly only)', 'Bicameral (National Assembly + Senate)', 'Purely nominated by governors', 'Tri-cameral'], 1, 'The 1973 Constitution introduced a bicameral legislature pairing population-based NA seats with equal provincial representation in the Senate.'),
      m('Which river system treaty settled trans-boundary water allocation between Pakistan and India in September 1960?', ['Tashkent Declaration', 'Indus Waters Treaty', 'Simla Agreement', 'Lahore Declaration'], 1, 'Brokered by the World Bank and signed in Karachi (19 Sep 1960), assigning Indus, Jhelum & Chenab to Pakistan.'),
      m('Which pass in Balochistan links the Quetta plateau with Sibi and the Kachhi plain?', ['Khunjerab Pass', 'Bolan Pass', 'Babusar Pass', 'Lowari Pass'], 1, 'The Bolan Pass connects Quetta through the Central Brahui/Toba Kakar corridor to Sibi and Sindh plains.'),
      m('At least what percentage of total land area is commonly targeted for healthy national forest cover in Pakistan environmental planning?', ['5%', '12%', '25%', '60%'], 2, 'Standard geographical planning benchmarks cite 20–25% forest cover, whereas Pakistan currently stands far lower (~5%), stressing afforestation.'),
      m('In which city did Pakistan host the Second Islamic Summit Conference of the OIC in February 1974?', ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi'], 1, 'Lahore hosted heads of state/delegations from Muslim-majority nations at the historic 1974 OIC Summit.'),
      m('Which major canal-link infrastructure connects Jhelum, Chenab and Indus flows to feed areas affected by eastern-river diversion?', ['Link canals under IWT', 'Panama lock gates', 'Qanat tunnels only', 'Suez trenches'], 0, 'Massive barrages and link canals (such as Rasul–Qadirabad, Qadirabad–Balloki, Chashma–Jhelum) transferred western water eastward.'),
      m('Which fundamental principle guides Pakistan’s constitutional foreign policy relations with international organisations?', ['Sovereign equality & peaceful dispute settlement (UN Charter)', 'Zero diplomatic trade treaties', 'Exclusive isolationism', 'Abolition of embassies'], 0, 'Chapter 11–12 emphasises sovereign equality, non-interference, peace, trade, and active participation in UN, OIC, SAARC & ECO/SCO.'),
    ],
    shortQ: [
      'State three immediate administrative and refugee settlement challenges faced by Pakistan in 1947–48.',
      'Explain why forest conservation in northern mountainous watersheds protects downstream dams like Tarbela and Mangla from siltation.',
      'List four differences between the 1962 Presidential Constitution and the 1973 Parliamentary Constitution.',
    ],
    longQ: [
      'Discuss Pakistan’s water and energy challenges alongside sustainable hydroelectric, solar and conservation strategies.',
      'Evaluate Pakistan’s role in international and regional organisations (UN, OIC, SAARC, ECO and SCO) with specific historical milestones.',
    ],
    extraPoints: {
      0: ['Exam Focus: always pair Quaid-e-Azam’s 11 August 1947 Constituent Assembly address and Objectives Resolution (12 March 1949) when discussing foundational principles.'],
      4: ['Exam Focus: clearly separate Fundamental Rights (Articles 8–28) from Principles of Policy (Articles 29–40) in Constitution answers.'],
    },
  },
  urdu: {
    mcqs: [
      m('وہ نظم جو اللہ تعالیٰ کی تعریف و توصیف پر مبنی ہو، کیا کہلاتی ہے؟', ['حمد', 'نعت', 'مرثیہ', 'قصیدہ'], 0, 'اللہ تعالیٰ کی تعریف میں لکھی جانے والی نظم حمد اور حضور اکرم ﷺ کی مدح میں لکھی جانے والی نظم نعت کہلاتی ہے۔'),
      m('غزل کے پہلے شعر کو جس کے دونوں مصرعے ہم قافیہ و ہم ردیف ہوں، کیا کہتے ہیں؟', ['مطلع', 'مقطع', 'تخلص', 'بیت الغزل'], 0, 'غزل یا قصیدے کا پہلا شعر مطلع ہوتا ہے اور شاعر کے تخلص والا آخری شعر مقطع کہلاتا ہے۔'),
      m('اس شعر میں “چاند سا چہرہ” ادبی اصطلاح کے لحاظ سے کس کی مثال ہے؟', ['تشبیہ', 'استعارہ', 'مبالغہ', 'تضاد'], 0, 'حرفِ تشبیہ “سا” کی موجودگی اور دو چیزوں میں مشترک صفت ظاہر کرنے کی وجہ سے یہ تشبیہ ہے۔'),
      m('کلام میں کسی مشہور تاریخی یا مذہبی واقعے کی طرف مختصر اشارہ کرنا کیا کہلاتا ہے؟', ['تلمیح', 'جناس', 'ردیف', 'سجع'], 0, 'جیسے “آتشِ نمرود” یا “کوہِ طور” جیسے اشارے تلمیح کہلاتے ہیں۔'),
      m('اقتباس یا شعر کی تشریح لکھتے وقت سب سے پہلے کیا تحریر کرنا امتحانی اصول کے مطابق ضروری ہے؟', ['حوالۂ متن / شاعر و سبق کا نام', 'صرف اپنی رائے', 'آخری نتیجہ', 'اشعار کی تعداد'], 0, 'حوالۂ متن (سبق/نظم اور مصنف/شاعر کا درست نام) اور سیاق و سباق تشریح کے لازمی نمبروں میں شامل ہوتے ہیں۔'),
      m('لکھتے وقت دو مختصر متعلقہ جملوں کے درمیان ہلکے توقف کے لیے کون سی علامت استعمال ہوتی ہے؟', ['سکتہ (،)', 'ختمہ (۔)', 'ندائیہ (!)', 'سوالیہ (؟)'], 0, 'سکتہ (،) سب سے مختصر ٹھہراؤ کو ظاہر کرتا ہے جبکہ جملے کے اختتام پر ختمہ (۔) آتا ہے۔'),
      m('کسی تحریر کے اصل مرکزی نکات کو تقریباً ایک تہائی اختصار سے اپنے الفاظ میں بیان کرنا کیا کہلاتا ہے؟', ['خلاصہ / تلخیص', 'مضمون', 'آپ بیتی', 'رپورتاژ'], 0, 'خلاصے میں غیر ضروری تفصیلات چھوڑ کر مصنف کے اصل پیغام کو مربوط ترتیب سے پیش کیا جاتا ہے۔'),
      m('شعر کا وہ آخری لفظ جو قافیے کے بعد ہر شعر میں جوں کا توں دہرایا جائے، کیا کہلاتا ہے؟', ['ردیف', 'بحر', 'مطلع', 'استعارہ'], 0, 'ہم آواز الفاظ قافیہ ہوتے ہیں اور قافیے کے بعد ہو بہو دہرائے جانے والے الفاظ ردیف کہلاتے ہیں۔'),
    ],
    shortQ: [
      'تشبیہ اور استعارہ میں بنیادی فرق ایک ایک سادہ مثال کے ساتھ واضح کریں۔',
      'نظم کے “مرکزی خیال” اور “خلاصے” میں امتحانی طوالت اور اسلوب کا فرق بیان کریں۔',
      'مطلع اور مقطع کی تعریف مثالوں کے ساتھ تحریر کریں۔',
    ],
    longQ: [
      'نثر کے کسی سبق کے اقتباس کی تشریح کے معیاری حصوں (حوالہ، سیاق و سباق، مشکل الفاظ، مفہوم و ادبی محاسن) کو مثال سے واضح کریں۔',
      '“وقت کی پابندی اور طالب علم کی ذمہ داریاں” کے موضوع پر مربوط مضمون کا مکمل خاکہ اور تعارفی و اختتامی پیراگراف تحریر کریں۔',
    ],
    extraPoints: {
      1: ['امتحانی نکتہ: نظم یا غزل کی تشریح میں شاعر کا پورا نام اور ممکن ہو تو ملتا جلتا ایک شعر حوالہ کے طور پر لکھنے سے جواب معیاری بنتا ہے۔'],
      3: ['امتحانی نکتہ: رموزِ اوقاف (سکتہ، وقفہ، رابطہ، واوین، قوسین) کی تعریف اور درست استعمال لازمی دہرائیں۔'],
    },
  },
  tarjuma: {
    mcqs: [
      m('امتحان میں کسی مقررہ قرآنی آیت کا ترجمہ لکھتے وقت کس اصول کو مدنظر رکھنا چاہیے؟', ['الفاظ کے درست معانی کے ساتھ بامحاورہ اردو ربط برقرار رکھنا', 'عربی جملوں کی ترتیب بدل کر نئی داستان گھڑنا', 'صرف ایک لفظ لکھ کر باقی چھوڑ دینا', 'حوالہ یا مضمون سے ہٹ جانا'], 0, 'درست لفظی مفہوم اور صاف بامحاورہ اردو ترجمہ دونوں پر توجہ ضروری ہے اور اپنی طرف سے غیر مصدقہ بات شامل نہیں کرنی چاہیے۔'),
      m('قرآنِ مجید کی سورتوں کے مطالعے میں “وجہِ تسمیہ” سے کیا مراد ہے؟', ['سورت کے اس نام کی وجہ یا نسبت', 'سورت کے کل صفحات', 'صرف آخری حرف', 'ترجمہ نگار کا نام'], 0, 'ہر سورت کے تعارف میں اس کا نام رکھنے کی وجہ اور اس کے اہم مضامین امتحان میں کثرت سے پوچھے جاتے ہیں۔'),
      m('سورۃ الحجرات میں کن معاشرتی برائیوں سے بچنے کی واضح اخلاقی تعلیم دی گئی ہے؟', ['تمسخر، عیب جوئی، بدگمانی، تجسس اور غیبت', 'صرف تجارتی حساب کتاب', 'صرف فلکیاتی مشاہدات', 'صرف زراعت کے طریقے'], 0, 'سورۃ الحجرات اسلامی معاشرتی آداب (حُسنِ ظن، غیبت سے اجتناب اور تقویٰ) کی بنیادی سورتوں میں شمار ہوتی ہے۔'),
      m('تلاوتِ قرآنِ مجید میں “وقف” کی علامات سیکھنے کا بنیادی مقصد کیا ہے؟', ['آیات کو درست مقام پر روک کر معنی کی حفاظت کرنا', 'تلاوت کو محض تیز کرنا', 'اعراب حذف کرنا', 'سورت کا نام بدلنا'], 0, 'درست وقف و ابتدا سے آیت کا مفہوم واضح رہتا ہے اور غلط مفہوم پیدا ہونے سے بچاؤ ہوتا ہے۔'),
      m('قرآنی اصطلاح “حقوق العباد” میں بنیادی طور پر کیا شامل ہے؟', ['انسانوں کے باہمی حقوق، عدل، امانت اور حسنِ سلوک', 'صرف مادی جائیداد کی تقسیم', 'صرف سفر کے قواعد', 'صرف موسمی معلومات'], 0, 'امانت، وعدہ پورا کرنا اور انصاف قائم رکھنا مقررہ سورتوں کے نمایاں اخلاقی مضامین ہیں۔'),
      m('سورۃ المائدہ کی ابتدا میں مؤمنوں کو سب سے پہلے کس بنیادی اخلاقی حکم کی تلقین ملتی ہے؟', ['عہد و پیمان (معاہدوں) کو پورا کرنا', 'صرف خاموش رہنا', 'سفر ترک کرنا', 'مباحثہ چھوڑ دینا'], 0, '“اَوْفُوْا بِالْعُقُوْدِ” یعنی عہد و پیمان کی پاسداری اس سورت کے اہم ترین مضامین میں سے ہے۔'),
      m('قرآنِ مجید کی تعلیمات کے مطابق حقیقی برتری اور عزت کا معیار کیا بیان کیا گیا ہے؟', ['تقویٰ اور پرہیزگاری', 'صرف دولت و نسب', 'صرف جسمانی طاقت', 'شہر کی آبادی'], 0, 'سورۃ الحجرات کے مطابق اللہ کے نزدیک سب سے معزز وہ ہے جو سب سے زیادہ متقی ہے۔'),
      m('امتحان میں کسی سورت کا “مرکزی مضمون” لکھتے وقت بہترین طریقہ کیا ہے؟', ['تعین کردہ نکات کو مختصر، واضح اور مربوط سرخیوں میں بیان کرنا', 'بغیر ترتیب لمبا غیر متعلق مضمون لکھنا', 'الفاظ کے معانی بالکل چھوڑ دینا', 'سورت کی ترتیب بدل دینا'], 0, 'تعین کردہ کتاب اور استاد کی ہدایات کے مطابق سورت کا پس منظر اور اہم تعلیمات نکتہ وار لکھنا مؤثر رہتا ہے۔'),
    ],
    shortQ: [
      'سورۃ الحجرات میں بیان کردہ باہمی احترام کے تین بنیادی معاشرتی آداب مختصراً تحریر کریں۔',
      'تلاوتِ قرآن میں رموزِ اوقاف (وقف اور سکتہ) کی اہمیت دو نکات میں واضح کریں۔',
      'قرآنی الفاظ کے معانی یاد کرتے وقت سیاق و سباق اور لفظی ربط کیوں ضروری ہے؟',
    ],
    longQ: [
      'سورۃ النور اور سورۃ الحجرات کی روشنی میں پاک دامنی، سچائی کی تحقیق (تبین) اور معاشرتی امن کے اصول بیان کریں۔',
      'مقررہ نصاب میں شامل کسی ایک سورت کا جامع تعارف، وجہِ تسمیہ اور اہم مضامین کتاب کے مطابق تحریر کریں۔',
    ],
    extraPoints: {
      2: ['امتحانی نکتہ: ہر سورت کے آخر میں دیے گئے مقررہ الفاظِ قرآنی کے معانی اور مشقی سوالات لازماً تحریری شکل میں دہرائیں۔'],
      9: ['امتحانی نکتہ: سورۃ الحجرات کی آدابِ معاشرت والی آیات کے مرکزی نکات (خبر کی تحقیق، بدگمانی اور غیبت سے بچاؤ) امتحان کے لیے نہایت اہم ہیں۔'],
    },
  },
};
