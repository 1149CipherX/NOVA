// NOVA HSSC-II ICS Comprehensive FBISE Board Exam Mastery Bank N.
// Covers all 7 ICS subjects subject-by-subject: SLO MCQs, shortQs, longQs & high-yield unit exam rubrics.
// Original curriculum-aligned exam aids; confirm latest board model papers on fbise.edu.pk.
import type { Mcq } from '../subjects/study';
import type { BankEntry } from './studyBankA';

const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

export const BANK_N: Record<string, BankEntry> = {
  // ── 1. COMPUTER SCIENCE ──────────────────────────────────────────────────
  cs: {
    mcqs: [
      m('Which SQL Data Definition Language (DDL) command deletes an entire table schema and its stored rows permanently?', ['DELETE FROM TableName', 'REMOVE TABLE TableName', 'DROP TABLE TableName', 'TRUNCATE COLUMN TableName'], 2, 'DROP TABLE removes both rows and table definition, whereas DELETE removes specific rows (DML).'),
      m('In SDLC models, which model repeats short iterative sprints producing working increments after each cycle?', ['Waterfall sequential model', 'Agile iterative model', 'Big-Bang integration model', 'Ad-hoc prototype throwaway'], 1, 'Agile delivers working software incrementally in short sprints with continuous stakeholder feedback.'),
      m('What is the valid subnet mask in dotted-decimal form corresponding to CIDR prefix /26?', ['255.255.255.128', '255.255.255.192', '255.255.255.224', '255.255.255.240'], 1, '/26 borrows 2 bits in the fourth octet: 128 + 64 = 192, yielding 255.255.255.192 (62 usable hosts).'),
      m('Which SQL aggregate function ignores NULL values when counting non-empty entries in a specific column?', ['COUNT(*)', 'COUNT(column_name)', 'SUM(*)', 'FIRST(column_name)'], 1, 'COUNT(column_name) counts only non-NULL values in that column, whereas COUNT(*) counts all rows including NULLs.'),
      m('Which sorting algorithm repeatedly swaps adjacent out-of-order elements and finishes in O(n²) worst-case time?', ['Merge sort', 'Quick sort best case', 'Bubble sort', 'Binary search'], 2, 'Bubble sort compares adjacent pairs over passes, giving O(n²) worst-case comparisons.'),
      m('In OOP (C++/Python/Java), a special method invoked automatically when an object is instantiated to initialise fields is a:', ['Destructor', 'Constructor', 'Operator overload', 'Friend interface'], 1, 'Constructors share object creation responsibility, ensuring attributes start in a valid initial state.'),
      m('Which cybersecurity control uses a one-way cryptographic hash (never decrypted back to plaintext) to store user passwords?', ['Base64 URL encoding', 'Salted SHA-256 / Argon2 digest', 'ECB Caesar shift', 'Plaintext CSV indexing'], 1, 'Cryptographic hashes are one-way digests; adding a unique per-user salt stops precomputed rainbow-table attacks.'),
      m('What does the logical operator NOT(A OR B) simplify to when applied cleanly via De Morgan’s law?', ['Ā + B̄', 'Ā · B̄', 'A · B̄', 'Ā + B'], 1, 'Split the overbar and flip OR (+) to AND (·): NOT(A + B) = Ā · B̄ (NOR equivalence).'),
    ],
    shortQ: [
      'Differentiate between DDL (Data Definition Language) and DML (Data Manipulation Language) in SQL with two commands each.',
      'State two practical differences between symmetric AES encryption and asymmetric RSA encryption in HTTPS.',
      'Compare Waterfall and Agile software development life cycles (SDLC) in a crisp two-point table.',
      'Explain the difference between constructor and destructor methods in Object-Oriented Programming.',
    ],
    longQ: [
      'Explain the 4 layers of the TCP/IP suite alongside one representative protocol per layer (HTTP/DNS, TCP/UDP, IP, Ethernet) and show how encapsulation wraps data from Application to Link.',
      'Write complete SQL statements to CREATE a Student table with a PRIMARY KEY and NOT NULL constraints, INSERT two rows, and SELECT students sorted by marks with HAVING/WHERE usage explained.',
    ],
    extraPoints: {
      1: ['FBISE Trace Rule: Always label column headers (i, sum, condition) in a dry-run table before stating final printed output.'],
      2: ['FBISE OOP Key: Define Class vs Object first, then illustrate Encapsulation, Inheritance, and Polymorphism concisely.'],
      5: ['Cyber Board Trap: Never confuse confidentiality (encryption), integrity (hashes/signatures), and availability (backups/DDoS resilience).'],
    },
  },

  // ── 2. PHYSICS ───────────────────────────────────────────────────────────
  physics: {
    mcqs: [
      m('What is the ratio of Earth’s escape velocity v_e to low circular orbital speed v_o just above the surface?', ['1 : 2', '√2 : 1', '2 : 1', '1 : √2'], 1, 'Since v_e = √(2GM/R) and v_o = √(GM/R), their ratio is v_e / v_o = √2.'),
      m('A heat engine absorbs 800 J from a hot reservoir and rejects 500 J to a cold sink. What is its thermal efficiency?', ['62.5%', '37.5%', '50.0%', '25.0%'], 1, 'Work W = Qh − Qc = 800 − 500 = 300 J; η = W / Qh = 300 / 800 = 0.375 = 37.5%.'),
      m('In a simple harmonic oscillator, what is the phase difference between displacement x and acceleration a = −ω²x?', ['0 rad', 'π/2 rad', 'π rad (180°)', 'π/4 rad'], 2, 'Acceleration always acts opposite to displacement (− sign), representing an exact π radian (180°) phase opposition.'),
      m('In Young’s double-slit experiment, if screen distance L is doubled and slit separation d is halved, fringe spacing Δy = λL/d becomes:', ['Half (Δy/2)', 'Double (2Δy)', 'Four times (4Δy)', 'Unchanged'], 2, 'Doubling numerator L (×2) and halving denominator d (÷½) multiplies fringe width by 2 × 2 = 4.'),
      m('Which core material and lamination practice reduces hysteresis and eddy-current power losses in an AC transformer core?', ['Solid cast iron block', 'Thin laminated soft-iron silicon steel sheets insulated from one another', 'Hollow copper tubing', 'Plastic polymer bar'], 1, 'Soft iron narrows the hysteresis loop, while thin insulated laminations break swirling eddy-current loops.'),
      m('What is the time constant τ = RC of a 10 kΩ resistor charging a 50 μF capacitor?', ['0.50 s', '5.0 s', '0.05 s', '500 s'], 0, 'τ = (10 × 10³ Ω) × (50 × 10⁻⁶ F) = 500 × 10⁻³ s = 0.50 s (reaches ~63.2% of full charge).'),
      m('In Compton scattering of X-rays off a nearly free electron, the scattered photon’s wavelength ALWAYS:', ['Decreases regardless of angle', 'Increases by Δλ = (h / m_e c)(1 − cosθ)', 'Becomes infinite at 90°', 'Stays strictly equal to incident λ'], 1, 'Photon transfers energy to the recoil electron, losing energy E = hc/λ and emerging with longer wavelength λ′ > λ.'),
      m('According to Hubble’s empirical law v = H₀d, the recessional speed of distant galaxies directly supports:', ['Static unchanging cosmos', 'Metric expansion of space from an early Big Bang state', 'Earth at fixed centre of Milky Way', 'Zero cosmic microwave background'], 1, 'Linearly greater redshift velocity with proper distance d evidences ongoing cosmic expansion.'),
    ],
    shortQ: [
      'State the First and Second Laws of Thermodynamics and explain why a Carnot engine cannot achieve 100% efficiency unless Tc = 0 K.',
      'Define RC time constant τ = RC and state the fraction of maximum charge reached after one time constant.',
      'Differentiate between nuclear fission and nuclear fusion regarding binding energy per nucleon and ignition temperature.',
      'Compare X-ray CT scans and MRI scans regarding ionising radiation risk and soft-tissue contrast.',
    ],
    longQ: [
      'Derive an expression for orbital velocity and escape velocity of a satellite/body of mass m near planet Earth (mass M, radius R), and calculate escape speed using g = 9.8 m s⁻² and R = 6.4×10⁶ m.',
      'Explain Series RLC AC resonance with phasor/impedance diagram (Z = √(R² + (XL − XC)²)), derive resonant frequency f₀, and sketch current vs frequency.',
    ],
    extraPoints: {
      0: ['FBISE Numerical Tip: Convert km → m (×10³) before using orbital radius r = R_earth + h; never forget planet radius R!'],
      3: ['Interference Check: Bright fringes use d sinθ = mλ; single-slit DARK minima use a sinθ = mλ — watch the swap!'],
      5: ['AC Board Trap: Peak voltage V₀ = Vrms × √2 (e.g. 220 V RMS household supply has V₀ ≈ 311 V peak).'],
    },
  },

  // ── 3. MATHEMATICS ───────────────────────────────────────────────────────
  math: {
    mcqs: [
      m('Evaluate lim(x→0) [ sin(5x) / (3x) ]:', ['1', '3/5', '5/3', '0'], 2, 'Rewrite as (5/3) · [sin(5x)/(5x)]; as x → 0, sin(u)/u → 1, leaving 5/3.'),
      m('What is the derivative of f(x) = tan⁻¹(2x) with respect to x?', ['1 / (1 + 4x²)', '2 / (1 + 4x²)', '2 / √(1 − 4x²)', 'sec²(2x)'], 1, 'Using d/dx[tan⁻¹(u)] = u′ / (1 + u²) with u = 2x gives 2 / (1 + 4x²).'),
      m('Using integration by parts on ∫ x eˣ dx, which choice of u follows the ILATE priority rule?', ['u = eˣ', 'u = x', 'u = x eˣ', 'Either choice fails'], 1, 'Algebraic (x) precedes Exponential (eˣ) in ILATE, so take u = x, dv = eˣ dx → (x − 1)eˣ + C.'),
      m('What is the eccentricity and latus rectum length of the ellipse x²/25 + y²/9 = 1?', ['e = 4/5, LR = 18/5', 'e = 3/5, LR = 50/3', 'e = 5/4, LR = 9/5', 'e = 4/5, LR = 32/5'], 0, 'With a = 5, b = 3, c = √(25−9) = 4 → e = c/a = 4/5 and LR = 2b²/a = 18/5.'),
      m('Find the equation of a straight line passing through (2, −3) parallel to 4x − 2y + 7 = 0:', ['2x − y − 7 = 0', 'x + 2y + 4 = 0', '2x + y − 1 = 0', '4x − 2y + 10 = 0'], 0, 'Parallel lines share slope m = 2; point-slope y + 3 = 2(x − 2) simplifies to 2x − y − 7 = 0.'),
      m('If f(x) = x³ − 3x + 2, at which x-values do local maximum and local minimum occur respectively?', ['Max at x = −1, Min at x = +1', 'Max at x = +1, Min at x = −1', 'Max at x = 0 only', 'No extrema exist'], 0, 'f′(x) = 3(x² − 1) = 0 gives x = ±1; f″(−1) = −6 < 0 (local max) and f″(1) = +6 > 0 (local min).'),
      m('Find the general solution of trigonometric equation 2 cos x − 1 = 0:', ['x = 2nπ ± π/3', 'x = nπ + (−1)ⁿ π/6', 'x = nπ ± π/4', 'x = 2nπ ± π/6'], 0, 'cos x = 1/2 gives reference angle π/3 in Q1/Q4, so general solution is 2nπ ± π/3 (n ∈ Z).'),
      m('If bisection method brackets a root inside [1, 2] and we perform 3 halving steps, what is the maximum error bound?', ['1/2', '1/4', '1/8', '1/16'], 2, 'Each step halves width (b − a) = 1: after 3 steps, interval width is 1/2³ = 1/8.'),
    ],
    shortQ: [
      'Differentiate y = (x² + 1)^x or y = x^x using logarithmic differentiation.',
      'Find the centre, foci, and equations of asymptotes of the hyperbola x²/16 − y²/9 = 1.',
      'Evaluate ∫ (1 / (x² − 4)) dx using partial fractions.',
      'Prove the trigonometric identity sin⁻¹(x) + cos⁻¹(x) = π/2 for −1 ≤ x ≤ 1.',
    ],
    longQ: [
      'Find the point(s) on the circle x² + y² = 25 where the tangent line is parallel to 3x + 4y = 10, and write the equations of both tangents.',
      'Using 3 iterations of the Bisection or Newton–Raphson method, approximate a positive root of f(x) = x³ − 2x − 5 = 0 starting near x₀ = 2 (to 4 decimal places).',
    ],
    extraPoints: {
      1: ['FBISE Derivative Rule: When differentiating ln(f(x)), write f′(x)/f(x) immediately with brackets to avoid fraction slips.'],
      2: ['Definite Integral Trap: Whenever doing u-substitution on ∫ₐᵇ, MUST convert limits x = a, b into new u-limits (or substitute back before evaluating).'],
      6: ['Conics Board Shortcut: Standard parabola y²=4ax opens right; x²=4ay opens up; compare signs to avoid swapping focus (a,0) vs (0,a).'],
    },
  },

  // ── 4. ENGLISH ───────────────────────────────────────────────────────────
  english: {
    mcqs: [
      m('Choose the sentence demonstrating correct Subject–Verb concord with a collective/compound subject:', ['Neither the captain nor the players was ready for rain.', 'Neither the captain nor the players were ready for rain.', 'Each of the notebooks were checked carefully.', 'The team of researchers are presenting tomorrow.'], 1, 'With “neither…nor”, the verb agrees with the closer noun (“players” → plural “were”).'),
      m('Identify the figure of speech in “The waves danced playfully along the rocky shore” (from poetry analysis):', ['Oxymoron', 'Personification', 'Alliteration only', 'Synecdoche'], 1, 'Giving human action (“danced playfully”) to non-human waves is personification.'),
      m('Which rule is strictly required when writing an FBISE examination Précis of a passage?', ['Add two personal supporting quotations to lengthen it', 'Write in third person and indirect/past narration, condensing to ~1/3 of original word count with a clear title', 'Copy the opening and closing topic sentences verbatim', 'Write it strictly as bulleted fragments without finite verbs'], 1, 'An academic précis uses one’s own words in third-person objective style (~33% length) anchored by a concise title.'),
      m('Select the grammatically accurate Type-3 (unreal past) conditional sentence:', ['If he had revised Chapter 4, he would score full marks yesterday.', 'If he had revised Chapter 4, he would have scored full marks.', 'If he would have revised Chapter 4, he scored full marks.', 'If he revises Chapter 4 yesterday, he would have passed.'], 1, 'Third conditional follows: If + Past Perfect (had + V3), Main Clause = would/could have + V3.'),
      m('In O. Henry’s story “After Twenty Years”, why does Jimmy Wells send a plainclothes colleague instead of arresting Bob himself?', ['Jimmy forgot Bob’s face', 'Personal loyalty to their old friendship kept Jimmy from making the arrest with his own hands while upholding civic duty', 'Jimmy resigned from the police force earlier that night', 'Bob escaped before 10 p.m.'], 1, 'The situational irony balances friendship and moral/civic integrity — Jimmy honours the promise yet enforces the law.'),
      m('Correct the dangling modifier: “Walking down the corridor, the trophy case caught her eye.”', ['Walking down the corridor, she noticed the trophy case.', 'The trophy case walking down the corridor caught her eye.', 'Down the corridor, walking caught her eye by the trophy case.', 'Catching her eye, the trophy case walked down the corridor.'], 0, 'The subject immediately following the opening participle phrase must be the person doing the walking (“she”).'),
      m('Which closing salutation properly matches a formal application beginning “Dear Sir/Madam,”?', ['Yours lovingly,', 'Yours sincerely,', 'Yours faithfully / Yours obediently,', 'Best regards, my friend'], 2, 'Formal British/FBISE convention pairs unnamed “Sir/Madam” with “Yours faithfully/obediently” (named recipients take “Yours sincerely”).'),
      m('In John Steinbeck’s novel “The Pearl”, what does the pearl come to symbolise as the plot progresses?', ['Effortless harmony without conflict', 'From hope of liberation and education to greed, corruption, and tragedy', 'Only ocean navigation techniques', 'Agricultural irrigation reform'], 1, 'Initially symbolising Kino’s dream for Coyotito’s future, the pearl exposes colonial exploitation, greed, and moral ruin.'),
    ],
    shortQ: [
      'State the four mandatory rules of writing a high-scoring HSSC-II Précis (length, point of view, tense, and title).',
      'What is the irony in William Wordsworth’s “The Solitary Reaper” or O. Henry’s “After Twenty Years” (pick one and explain in 4 lines)?',
      'Rewrite in Indirect Speech: He said to his friend, “Please check whether the lab opens at 8 a.m. tomorrow.”',
      'Identify and correct the error in: “Scarcely had the bell rang than the students left the hall.”',
    ],
    longQ: [
      'Write a structured HSSC-II formal Report to the College Principal evaluating causes of digital distraction among ICS students and recommending three realistic, measurable campus study-club reforms.',
      'Draft an essay outline + complete 350-word model essay on “Artificial Intelligence and Human Responsibility in Education” featuring a thesis statement, three topic-sentenced body paragraphs, and a strong conclusion.',
    ],
    extraPoints: {
      13: ['Poetry Paraphrase Key: Write stanza paraphrase in plain modern prose without “I think” or rhyming, followed by central idea & poetic devices.'],
      14: ['The Pearl Board Focus: Prepare 5-line character sketches of Kino, Juana, the Doctor, and the Pearl Buyers plus the symbolic "Song of the Family vs Song of Evil".'],
    },
  },

  // ── 5. PAKISTAN STUDIES ──────────────────────────────────────────────────
  pakstudies: {
    mcqs: [
      m('Who presented the famous 1930 Allahabad Presidential Address outlining a separate Muslim homeland in North-West India?', ['Quaid-e-Azam Muhammad Ali Jinnah', 'Allama Muhammad Iqbal', 'Sir Syed Ahmad Khan', 'Liaquat Ali Khan'], 1, 'Allama Iqbal’s December 1930 Allahabad Address envisioned Punjab, NWFP, Sindh, and Balochistan amalgamated into a self-governing Muslim state.'),
      m('Under the Objectives Resolution (12 March 1949), sovereignty over the entire universe belongs solely to:', ['The Federal Parliament', 'The Supreme Court', 'Almighty Allah, exercised by the people of Pakistan as a sacred trust within His prescribed limits', 'The Provincial Governors'], 2, 'Moved by Liaquat Ali Khan, the Objectives Resolution anchored Pakistan’s constitutional Islamic–democratic foundation.'),
      m('Which 2010 Constitutional Amendment abolished the Concurrent Legislative List, shifting health, education, and local governance largely to provinces?', ['8th Amendment', '13th Amendment', '18th Amendment', '25th Amendment'], 2, 'The 18th Amendment (2010) strengthened provincial autonomy, renamed NWFP to Khyber Pakhtunkhwa, and empowered the Council of Common Interests.'),
      m('Where do Pakistan’s Changa Manga, Chichawatni, and Wan Bachran irrigated plantations primarily lie?', ['High Karakoram valleys', 'Indus plains of Punjab', 'Coastal Indus Delta creeks', 'Western Chagai plateau'], 1, 'Developed since the late 19th century along canal networks in Punjab, these man-made irrigated forests supply timber and fuelwood.'),
      m('Which river hosts Pakistan’s Tarbela Dam, the world’s largest earth-filled dam?', ['River Jhelum', 'River Indus', 'River Chenab', 'River Kabul'], 1, 'Tarbela Dam stands across the Indus River (Haripur/Swabi), whereas Mangla Dam spans the River Jhelum.'),
      m('Which regional organisation, founded in December 1985 in Dhaka with Islamabad among its eight members, seeks South Asian socio-economic cooperation?', ['OIC', 'SAARC', 'NATO', 'ASEAN'], 1, 'SAARC (South Asian Association for Regional Cooperation) was launched in 1985 with headquarters in Kathmandu.'),
      m('What was the central administrative challenge caused by the 1947 unfair division of British Indian military and financial assets?', ['Excess surplus locomotives blocking Karachi port', 'Delay and withholding of Pakistan’s rightful ₹750 million cash balance share and ordnance stores', 'Complete absence of rivers in West Pakistan', 'Zero refugee arrivals in Punjab'], 1, 'Pakistan initially received only ₹200M of its agreed ₹750M Reserve Bank share and scant military equipment while absorbing millions of refugees.'),
      m('Which mountain pass connects Pakistan’s northern Gilgit-Baltistan region with China’s Xinjiang province along the Karakoram Highway?', ['Khyber Pass', 'Khunjerab Pass', 'Bolan Pass', 'Tochi Pass'], 1, 'At ~4,693 m altitude, Khunjerab Pass serves as the highest paved border crossing linking Pakistan and China.'),
    ],
    shortQ: [
      'State three core provisions of the Objectives Resolution passed on 12 March 1949.',
      'Differentiate between Mangrove forests (coastal delta) and Alpine/Coniferous forests in Pakistan regarding region and ecological value.',
      'List four fundamental rights guaranteed to every citizen under Articles 8–28 of the 1973 Constitution.',
      'Explain why Pakistan joined the OIC (1969) and SCO (full member 2017) in terms of diplomatic and regional trade objectives.',
    ],
    longQ: [
      'Trace constitutional development in Pakistan across the 1956, 1962, and 1973 Constitutions, contrasting presidential vs parliamentary features and explaining why 1973 proved durable.',
      'Analyse Pakistan’s energy crisis and propose a practical 4-pillar energy mix transition (Hydel, Solar/Wind corridors, Thar coal clean tech, Nuclear power) with environmental safeguards.',
    ],
    extraPoints: {
      0: ['Date Anchor: 1906 Muslim League (Dhaka) → 1930 Allahabad → 1940 Lahore Resolution → 3 June 1947 Partition Plan → 14 Aug 1947.'],
      3: ['Geography Key: Link Ch. 4 forests directly to flood control, soil binding, mangrove fish nurseries, and climate carbon sinks.'],
      4: ['1973 Constitution Headings: Sovereignty of Allah, Federal Bicameral Parliament (NA + Senate), Fundamental Rights, Independent Judiciary, Council of Islamic Ideology.'],
    },
  },

  // ── 6. URDU ──────────────────────────────────────────────────────────────
  urdu: {
    mcqs: [
      m('تشبیہ کے کتنے بنیادی ارکان ہوتے ہیں (مشبہ، مشبہ بہ، وجہِ شبہ، غرضِ تشبیہ اور حرفِ تشبیہ)؟', ['دو ارکان', 'تین ارکان', 'پانچ ارکان', 'سات ارکان'], 2, 'تشبیہ کے پانچ ارکان ہیں: مشبہ، مشبہ بہ (جنہیں طرفینِ تشبیہ کہتے ہیں)، حرفِ تشبیہ، وجہِ شبہ اور غرضِ تشبیہ۔'),
      m('وہ رموزِ اوقاف کی علامت کون سی ہے جو دو یا زیادہ مختصر جملوں یا ناموں کے درمیان ہلکے ٹھہراؤ کے لیے لگائی جاتی ہے (،)؟', ['ختمہ (۔)', 'سکتہ (،)', 'سوالیہ (؟)', 'فجائیہ (!)'], 1, 'سکتہ (،) عبارت میں سب سے مختصر ٹھہراؤ کو ظاہر کرتا ہے، جبکہ وقفہ (؛) اس سے قدرے زیادہ ٹھہراؤ کے لیے آتا ہے۔'),
      m('اگر کسی غزل میں مطلع کے فوراً بعد والا دوسرا شعر بھی ہم قافیہ و ہم ردیف ہو تو اُسے اصطلاح میں کیا کہتے ہیں؟', ['مقطع', 'حُسنِ مطلع / مطلعِ ثانی', 'فرد', 'تضمین'], 1, 'پہلا ہم قافیہ شعر مطلع اور اگر دوسرا شعر بھی ہم قافیہ ہو تو اسے حُسنِ مطلع یا مطلعِ ثانی کہا جاتا ہے۔'),
      m('کسی لفظ کو اس کے حقیقی معنی کے بجائے جزو و کل، سبب و مسبب یا ظرف و مظروف کے تعلق سے مجازی معنی میں استعمال کرنا کیا کہلاتا ہے؟', ['تشبیہ', 'مجازِ مرسل', 'تضاد', 'قافیہ'], 1, 'مجازِ مرسل میں حقیقی اور مجازی معنی کے درمیان تشبیہ کے بجائے کوئی عقلی تعلق (جیسے گلاس پی لیا یعنی پانی پی لیا) پایا جاتا ہے۔'),
      m('شعر یا نثر میں کسی مشہور تاریخی، مذہبی یا تہذیبی واقعے کی طرف مختصر اشارہ کرنا کون سی صنعت ہے؟', ['تلمیح', 'مبالغہ', 'تجنیس', 'ردیف'], 0, 'مثلاً “ابنِ مریم” یا “آتشِ نمرود” کا ذکر تلمیح کہلاتا ہے جو پورے واقعے کی یاد تازہ کر دیتا ہے۔'),
      m('کسی ایسے موضوع پر بالمشافہ دیکھی ہوئی ادبی، سچی اور تاثراتی تحریر جو اخباری رپورٹ سے زیادہ دلکش ہو، کیا کہلاتی ہے؟', ['غزل', 'رپورتاژ', 'مرثیہ', 'رباعی'], 1, 'رپورتاژ عینی مشاہدے پر مبنی ادبی انداز کی حقیقت نگاری ہے (جیسے سفر یا کسی اہم اجتماع کی روداد)۔'),
      m('اردو مضمون “تشریحِ اقتباس” حل کرتے وقت سب سے پہلے کیا لکھنا ضروری ہے؟', ['صرف آخری نتیجہ', 'حوالۂ متن (سبق کا عنوان اور مصنف کا نام) اور سیاق و سباق', 'شعر کے اوزان', 'انگریزی خلاصہ'], 1, 'ایف بی آئی ایس ای کے پرچے میں حوالۂ متن (مصنف و سبق) اور سیاق و سباق کے الگ نمبر مقرر ہوتے ہیں۔'),
      m('درست محاورے کی تکمیل کیجیے: “چراغ تلے …”', ['روشنی پھیلنا', 'اندھیرا ہونا', 'تیل جلنا', 'شام ڈھلنا'], 1, '“چراغ تلے اندھیرا ہونا” کا مطلب اپنے آس پاس کی خامی یا خرابی سے بے خبر رہنا ہے جبکہ دور والوں کو نصیحت کی جائے۔'),
    ],
    shortQ: [
      'تشبیہ کے پانچوں ارکان کے نام لکھ کر ایک سادہ جملے یا شعر سے ان کی وضاحت کیجیے۔',
      'سکتہ (،)، وقفہ (؛)، رابطہ (:) اور واوین (“ ”) کا درست امتحانی استعمال ایک ایک مثال کے ساتھ لکھیے۔',
      'صنعتِ تلمیح اور صنعتِ تضاد کی تعریف مع ایک ایک شعری/نثری مثال بیان کیجیے۔',
      'امتحانی پرچے میں “نظم کا خلاصہ” اور “مرکزی خیال” لکھتے وقت حجم اور اسلوب کا کیا بنیادی فرق ہوتا ہے؟',
    ],
    longQ: [
      'درخواست اور رسمی خط (مکتوب) کے امتحانی ڈھانچے (مخاطب، القاب، نفسِ مضمون، اختتام، تاریخ و دستخط) کو مکمل نمونے کے ساتھ واضح کیجیے۔',
      'اردو ادب میں “افسانہ” اور “ناول” کی اہم خصوصیات (پلاٹ، کردار نگاری، مکالمہ، وحدتِ تاثر) کا تقابلی جائزہ پیش کیجیے۔',
    ],
    extraPoints: {
      0: ['امتحانی نکتہ: اقتباس کی تشریح میں خط کشیدہ الفاظ کے معانی پہلے الگ واضح کریں پھر پورے پیراگراف کی سلیس تشریح لکھیں۔'],
      1: ['شاعری پرچہ ٹپ: نظم کے عنوان اور شاعر کا نام ہوبہو کتاب کے مطابق یاد رکھیں — غلط املا سے حوالۂ متن کا نمبر کٹ جاتا ہے۔'],
      2: ['غزل اصول: مطلع اور مقطع سمیت ہر شعر کے نیچے “مرکزی نکتہ” یا “شعری حسن” کی دو سطریں اضافی نمبر دلانے میں مدد دیتی ہیں۔'],
    },
  },

  // ── 7. TARJUMA-TUL-QURAN ──────────────────────────────────────────────────
  tarjuma: {
    mcqs: [
      m('قرآنِ مجید کی سورتوں میں “مکی سورتوں” کا سب سے نمایاں بنیادی موضوع کون سا ہوتا ہے؟', ['ریاستی مالیات اور وراثت کی تفصیلی دفعات', 'توحید، رسالت اور آخرت کے بنیادی عقائد اور صبر و استقامت کی دعوت', 'فوجی معاہدوں کے ضوابط', 'عدالتی شہادت کے قواعد'], 1, 'مکی دور میں بنیادی عقائد (توحید، وحی، آخرت) اور اخلاقی تربیت پر زور دیا گیا جبکہ مدنی سورتوں میں معاشرتی و قانونی احکام تفصیل سے آئے۔'),
      m('مقررہ نصاب کی کس سورت میں غیبت، تجسس، بدگمانی، تمسخر اور غلط ناموں سے پکارنے سے سختی سے منع کیا گیا ہے؟', ['سورۃ الصف', 'سورۃ الحجرات', 'سورۃ الفتح', 'سورۃ التحریم'], 1, 'سورۃ الحجرات کو “سورۃ الاخلاق و الآداب” بھی کہا جاتا ہے جس میں معاشرتی احترام، تحقیقِ خبر اور غیبت سے بچنے کے احکام ہیں۔'),
      m('سورۃ المائدہ کی ابتدائی آیات میں ایمان والوں کو سب سے پہلے کس اہم ذمہ داری کی تلقین کی گئی ہے؟', ['تجارت بند کرنے کی', 'اپنے معاہدوں اور وعدوں (عقود) کو پورا کرنے اور عدل پر قائم رہنے کی', 'سفر ترک کرنے کی', 'صرف خاموشی اختیار کرنے کی'], 1, '“یا ایها الذین آمنوا اوفوا بالعقود” میں تمام دینی و معاشرتی عہد و پیمان کی پاسداری کا حکم دیا گیا ہے۔'),
      m('سورۃ الجمعة میں جمعہ کی اذان سن کر ایمان والوں کو کیا عملی حکم دیا گیا ہے؟', ['کاروبار تیز کرنے کا', 'خرید و فروخت چھوڑ کر فوراً اللہ کے ذکر (نمازِ جمعہ) کی طرف دوڑنے کا', 'مسجد سے باہر نکل جانے کا', 'سفر ملتوی نہ کرنے کا'], 1, 'جمعہ کی ندا (اذان) کے بعد تجارت عارضی طور پر بند کر کے خطبہ و نماز میں حاضر ہونا فرض ہے۔'),
      m('سورۃ الصف میں اللہ تعالیٰ نے کس طرزِ عمل پر سخت ناپسندیدگی ظاہر فرمائی ہے؟', ['مشورہ کرنے پر', 'ایسی بات کہنے پر جو انسان خود عملی طور پر نہ کرے (قول و فعل کا تضاد)', 'صدقہ دینے پر', 'سفرِ ہجرت پر'], 1, 'سورۃ الصف کی ابتدا میں قول و عمل کی یکسانیت اور باطل کے مقابلے میں مضبوط صف بندی کی تلقین فرمائی گئی ہے۔'),
      m('سورۃ النور میں گھر میں داخل ہونے سے پہلے کس معاشرتی ادب کو لازمی قرار دیا گیا ہے؟', ['زور سے دروازہ کھولنا', 'اجازت لینا (استئذان) اور گھر والوں کو سلام کرنا', 'بغیر آواز دیے اندر چلے جانا', 'صرف رات کو ملاقات کرنا'], 1, 'استئذان اور سلام سے گھریلو رازداری، حیا اور باہمی احترام محفوظ رہتا ہے۔'),
      m('رموزِ اوقاف میں “م” (وقفِ لازم) کی علامت کا تلاوت و ترجمہ میں کیا مطلب ہے؟', ['یہاں ہرگز نہیں ٹھہرنا چاہیے', 'یہاں ٹھہرنا ضروری ہے ورنہ کلام کا مفہوم بدل سکتا ہے', 'یہ صرف سورت کے آخر میں آتی ہے', 'یہ سجدۂ تلاوت کی علامت ہے'], 1, 'وقفِ لازم (م) پر نہ رکنے سے دو جملوں کا مفہوم آپس میں خلط ملط ہو سکتا ہے، اس لیے وہاں وقف ضروری ہے۔'),
      m('امتحان میں کسی سورت کا “وجہِ تسمیہ” بیان کرنے سے کیا مراد ہے؟', ['سورت کے کل صفحات گننا', 'یہ واضح کرنا کہ سورت کا یہ نام اس میں کس مرکزی واقعے یا نمایاں لفظ کی مناسبت سے رکھا گیا ہے', 'عربی قواعد کے تمام حروف لکھنا', 'سورت کے الفاظ الٹی ترتیب میں لکھنا'], 1, 'وجہِ تسمیہ بتاتی ہے کہ سورت کا عنوان (مثلاً الحجرات، الصف، الجمعہ، النساء) کس موضوع یا آیت کے حوالے سے ہے۔'),
    ],
    shortQ: [
      'مکی اور مدنی سورتوں کے درمیان دو نمایاں موضوعاتی و اسلوبیاتی فرق واضح کیجیے۔',
      'سورۃ الحجرات میں بیان کردہ چار اہم معاشرتی آداب (جیسے خبر کی تحقیق، غیبت سے اجتناب) تحریر کیجیے۔',
      'قرآن مجید میں رموزِ اوقاف “م” (وقفِ لازم)، “ط” (وقفِ مطلق) اور “لا” (نہیں ٹھہرنا) میں فرق مختصراً بیان کیجیے۔',
      'سورۃ المائدہ اور سورۃ النساء کے بنیادی معاشرتی موضوعات میں سے دو دو نکات لکھیں۔',
    ],
    longQ: [
      'سورۃ الحجرات کے مرکزی مضمون اور معاشرتی اصلاح کے سنہری اصولوں (آدابِ رسالت ﷺ، خبر کی تحقیق، صلح، غیبت و بدگمانی کی ممانعت، تقویٰ بطورِ معیارِ شرف) پر جامع امتحانی نوٹ تحریر کیجیے۔',
      'ترجمۃ القرآن کی امتحانی تیاری کے لیے سورتوں کے تعارف (مکی/مدنی، وجہِ تسمیہ)، متکرر الفاظ کے معانی اور بامحاورہ ترجمے کا ایک منظم 4-مرحلہ لائحۂ عمل بیان کیجیے۔',
    ],
    extraPoints: {
      9: ['سورۃ الحجرات نکتہ: “ان اکرمکم عند اللہ اتقاکم” — شرف و عزت کا معیار نسب یا مال نہیں بلکہ تقویٰ ہے۔'],
      15: ['سورۃ الجمعہ نکتہ: جمعہ کی اذان پر کاروبار چھوڑنا اور نماز کے بعد دوبارہ تلاشِ رزق کے لیے نکلنا توازنِ دین و دنیا کی تعلیم ہے۔'],
      21: ['اوقاف ٹپ: “م” پر رکنا لازم، “ط/ج” پر ٹھہرنا بہتر/جائز، جبکہ “لا” پر وقف نہ کرنا بہتر ہوتا ہے۔'],
    },
  },
};
