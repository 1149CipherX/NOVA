// NOVA HSSC-II ICS Comprehensive Exam Bank O — Balanced Mastery Across All 7 Subjects.
// Brings Urdu & Tarjuma to parity (~120+ MCQs) alongside fresh CS, Physics, Math, English & PakStudies board SLOs.
import type { Mcq } from '../subjects/study';
import type { BankEntry } from './studyBankA';

const m = (q: string, o: string[], a: number, why: string): Mcq => ({ q, o, a, why });

export const BANK_O: Record<string, BankEntry> = {
  cs: {
    mcqs: [
      m('Which SQL aggregate keyword removes duplicate values INSIDE a column before averaging or counting?', ['UNIQUE', 'DISTINCT', 'PRIMARY', 'FILTER'], 1, 'SELECT COUNT(DISTINCT dept) counts each unique department value only once.'),
      m('In Python OOP, what special parameter explicitly refers to the current object instance inside a class method?', ['this', 'self', 'super', 'cls'], 1, 'By convention, instance methods take self as the first parameter to read/update instance attributes.'),
      m('If an unsigned 8-bit integer stores binary 11111111, what is its decimal value?', ['127', '128', '255', '256'], 2, '2⁸ − 1 = 255 (weights 128+64+32+16+8+4+2+1).'),
      m('Which network topology connects every device through a single central switch, isolating single-cable failures?', ['Bus', 'Ring', 'Star', 'Daisy-chain'], 2, 'In a star topology, a broken branch cable affects only that single host while all other links stay active.'),
      m('What happens when a recursive function lacks an unreachable or missing base case?', ['It compiles twice faster', 'Infinite recursion triggers a RecursionError / stack overflow', 'It converts automatically into SQL', 'It clears RAM silently'], 1, 'Every valid recursive routine needs at least one base case that stops self-calls and returns cleanly.'),
      m('Which testing technique executes the program as a whole with realistic end-user workflows before release?', ['Unit testing', 'Acceptance / system testing', 'Lexical scanning', 'Minification'], 1, 'System and User Acceptance Testing (UAT) validate end-to-end requirements against user expectations.'),
      m('In machine learning, predicting continuous numeric exam scores or house prices from labelled features is called:', ['Clustering', 'Regression', 'Hashing', 'Normalisation'], 1, 'Regression models continuous numerical targets, whereas classification predicts discrete labels.'),
      m('Which IPv4 address class reserves default subnet mask 255.255.0.0 (/16)?', ['Class A', 'Class B', 'Class C', 'Class D multicast'], 1, 'Class B (128.0.0.0–191.255.255.255) defaults to 16 network bits (255.255.0.0).'),
      m('Which HTML/HTTP security practice verifies that a remote server certificate truly belongs to the requested domain?', ['Plaintext HTTP caching', 'TLS certificate verification in HTTPS', 'Disabling DNS lookups', 'Sharing passwords in URLs'], 1, 'HTTPS validates server identity via CA-signed X.509 certificates before encrypting traffic.'),
      m('In Boolean algebra, what does the Absorption Law simplify A + (A · B) to?', ['B', 'A', 'A · B', '0'], 1, 'Factoring A(1 + B) = A(1) = A leaves A directly regardless of B.'),
    ],
    shortQ: [
      'Differentiate between Stack Overflow and Underflow with one push/pop example.',
      'What is an associative (bridge) entity in an ER diagram? Give a Library/Student example.',
      'Explain two causes of data redundancy in unnormalised spreadsheets.',
    ],
    longQ: [
      'Explain supervised vs unsupervised machine learning, giving two real-world datasets/examples each plus two ethical bias risks.',
    ],
    extraPoints: {
      4: ['ML Exam Note: Always separate training data from unseen test data so model accuracy is measured without memorisation leakage.'],
    },
  },
  physics: {
    mcqs: [
      m('What happens to the electrostatic force F between two point charges if both charges are doubled and distance r is doubled?', ['Doubles', 'Becomes one-fourth', 'Stays unchanged (F)', 'Becomes four times'], 2, 'From F = k q₁q₂ / r², numerator scales by 2×2 = 4 and denominator by 2² = 4 → net factor 4/4 = 1.'),
      m('Inside a hollow uniformly charged spherical conducting shell in electrostatic equilibrium, the electric field E is:', ['Infinite at centre', 'Zero everywhere inside the cavity', 'Equal to σ/ε₀ outward', 'Inversely proportional to r² inside'], 1, 'Gauss’s law with Q_enclosed = 0 gives E = 0 inside any hollow conductor (Faraday cage shielding).'),
      m('Which colour of visible light bends LEAST when dispersing through a glass prism (lowest refractive index)?', ['Violet', 'Blue', 'Green', 'Red'], 3, 'Red has the longest wavelength (~680 nm) and highest speed inside glass, giving the smallest deviation angle.'),
      m('If the frequency of an incident photon is BELOW the metal’s threshold frequency f₀, increasing beam intensity tenfold will:', ['Eject faster photoelectrons', 'Emit ZERO photoelectrons', 'Lower work function φ to zero', 'Turn DC into AC'], 1, 'Below threshold f₀, individual photons lack energy hf < φ to free any electron regardless of intensity.'),
      m('What is the binding energy equivalent (in MeV) of 1 unified atomic mass unit (1 u ≈ 1.66×10⁻²⁷ kg)?', ['0.511 MeV', '931.5 MeV', '13.6 MeV', '1022 MeV'], 1, 'Using E = Δmc² yields 1 u × c² ≈ 931.5 MeV — standard shortcut for nuclear Q-value numericals.'),
      m('In a damped mechanical oscillator (like car shock absorbers), what is the primary goal of critical damping?', ['Keep bouncing for 10 minutes', 'Return to equilibrium fastest without oscillating past it', 'Double resonance amplitude', 'Eliminate restoring stiffness k'], 1, 'Critical damping dissipates oscillatory energy smoothly in minimum time without overshoot.'),
      m('Why do step-up transformers raise voltage from 11 kV to 220 kV before long-distance power transmission?', ['To increase wire temperature', 'To reduce transmission current I = P/V and slash I²R line heat loss', 'To convert 50 Hz into DC', 'To eliminate magnetic flux'], 1, 'Increasing V 20× cuts current I by 20×, dropping resistive heat loss I²R by 400×!'),
      m('What is the impedance of an ideal pure inductor (R = 0) of reactance XL = 40 Ω connected across AC?', ['0 Ω', '40 Ω with current lagging voltage by 90°', '40 Ω with current in phase', 'Infinite at all frequencies'], 1, 'With zero resistance, Z = XL = 40 Ω and voltage leads current by π/2 (ELI).'),
      m('Which thermodynamic process occurs at constant temperature (ΔU = 0 for an ideal gas, so Q = W)?', ['Adiabatic', 'Isothermal', 'Isochoric', 'Isobaric'], 1, 'For an ideal gas, internal energy U depends solely on T; constant T means ΔU = 0 and heat supplied Q equals work done W.'),
      m('Which isotope tracer is commonly used in nuclear medicine PET/thyroid diagnostics because of its short ~6 h or 8 d half-life?', ['U-238 (4.5 billion years)', 'Technetium-99m / Iodine-131', 'C-14 (5730 years)', 'Pb-206 stable'], 1, 'Medical tracers require short half-lives (hours to days) so radioactivity clears rapidly after imaging.'),
    ],
    shortQ: [
      'Explain why an ideal ammeter has near-zero resistance whereas an ideal voltmeter has very high resistance.',
      'Calculate the energy (in eV) of a visible photon of wavelength λ = 620 nm using hc ≈ 1240 eV·nm.',
      'What is cosmic microwave background radiation (CMBR) and why does it support Big Bang cosmology?',
    ],
    longQ: [
      'State Gauss’s law and use it to derive electric field intensity E between two oppositely charged parallel conducting plates (σ/ε₀), connecting to parallel-plate capacitance C = ε₀A/d.',
    ],
    extraPoints: {
      1: ['Thermo Formula Check: In ΔU = Q − W, heat INTO gas is +Q and work BY expanding gas is +W.'],
      7: ['Nuclear Exam Shortcut: Convert mass defect Δm (in u) straight to MeV via Δm × 931.5 MeV before dividing by mass number A.'],
    },
  },
  math: {
    mcqs: [
      m('If f(x) = 3x − 5 and g(x) = x² + 1, what is the composite value (f ∘ g)(2)?', ['1', '10', '12', '2'], 1, 'First g(2) = 2² + 1 = 5; then f(5) = 3(5) − 5 = 10.'),
      m('What is the derivative of y = sin(3x² + 1) with respect to x?', ['cos(3x² + 1)', '6x cos(3x² + 1)', '−6x cos(3x² + 1)', '3x cos(3x² + 1)'], 1, 'Chain rule: cos(3x² + 1) × d/dx(3x² + 1) = 6x cos(3x² + 1).'),
      m('Evaluate the definite integral ∫₁ᵉ (1 / x) dx:', ['0', '1', 'e', 'e − 1'], 1, '[ln|x|]₁ᵉ = ln(e) − ln(1) = 1 − 0 = 1.'),
      m('For what value of λ are the vectors u = 3i − 6j and v = 2i + λj perpendicular?', ['1', '−1', '4', '−4'], 0, 'Perpendicular vectors satisfy u · v = 0 ⇒ (3)(2) + (−6)(λ) = 0 ⇒ 6 − 6λ = 0 ⇒ λ = 1.'),
      m('What is the length of the perpendicular from the point (3, 4) to the line 3x + 4y − 5 = 0?', ['4 units', '5 units', '20 units', '2 units'], 0, 'Distance d = |3(3) + 4(4) − 5| / √(3² + 4²) = |9 + 16 − 5| / 5 = 20 / 5 = 4.'),
      m('What is the centre and radius of the circle x² + y² + 4x − 8y + 11 = 0?', ['Centre (−2, 4), r = 3', 'Centre (2, −4), r = 3', 'Centre (−2, 4), r = 9', 'Centre (4, −8), r = 11'], 0, 'With 2g = 4 (g=2), 2f = −8 (f=−4), c = 11: centre (−g, −f) = (−2, 4) and r = √(4 + 16 − 11) = √9 = 3.'),
      m('Which substitution simplifies integrating √(a² − x²) algebraically?', ['x = a sec θ', 'x = a sin θ', 'x = a tan θ', 'x = e^θ'], 1, 'Putting x = a sin θ uses 1 − sin²θ = cos²θ to turn √(a² − x²) cleanly into a cos θ.'),
      m('What is the equation of the directrix of the standard parabola y² = −8x?', ['x = −2', 'x = +2', 'y = 2', 'x = 8'], 1, 'Comparing y² = −4ax gives 4a = 8 ⇒ a = 2; parabola opens left, so directrix sits right at x = +2.'),
      m('If A = [[2, 5], [1, 3]], what is det(A⁻¹)?', ['1', '−1', '11', '0'], 0, 'det(A) = (2)(3) − (5)(1) = 1, and det(A⁻¹) = 1 / det(A) = 1.'),
      m('Evaluate ∫₀^(π/2) cos(x) dx:', ['0', '1', '−1', 'π/2'], 1, '[sin x]₀^(π/2) = sin(π/2) − sin(0) = 1 − 0 = 1.'),
    ],
    shortQ: [
      'Find the inverse function f⁻¹(x) of f(x) = (2x + 1)/(x − 3) for x ≠ 3, stating its domain.',
      'Evaluate ∫ x cos(x) dx using integration by parts.',
      'Find the point of intersection and acute angle between lines x − y = 1 and √3 x − y = 2.',
    ],
    longQ: [
      'Show that the circle x² + y² − 6x − 4y + 9 = 0 touches the x-axis, and find the equation of the tangent drawn at the point (3, 4).',
    ],
    extraPoints: {
      5: ['Line Formula Tip: Point–line distance |ax₁ + by₁ + c| / √(a² + b²) is one of the highest-yield 4-mark formulas in Analytical Geometry.'],
    },
  },
  english: {
    mcqs: [
      m('Choose the correct preposition: “Students are urged to abide ___ the examination hall instructions.”', ['with', 'by', 'on', 'for'], 1, 'Standard formal collocation is “abide by” (a rule, policy, or decision).'),
      m('Identify the literary device in “Ten thousand saw I at a glance” or “a deafening silence”:', ['Simile', 'Oxymoron (contradictory paired terms)', 'Onomatopoeia', 'Euphemism'], 1, 'Pairing opposing concepts like “deafening” and “silence” creates an oxymoron for dramatic emphasis.'),
      m('In William Wordsworth’s “The Solitary Reaper”, what captivates the speaker along the Highland valley?', ['A thunderous waterfall', 'A lone girl singing a plaintive harvest song in Gaelic that echoes in his memory', 'A bustling London train station', 'A military parade'], 1, 'Though he cannot understand her dialect, her haunting melody fills the valley and stays in his heart long after.'),
      m('Convert into Passive Voice: “The examiners check every script carefully.”', ['Every script was checked by the examiners.', 'Every script is checked carefully by the examiners.', 'The examiners are checked carefully.', 'Every script has checking carefully.'], 1, 'Present simple active (“check”) becomes Present simple passive (“is/are + V3” → “is checked”).'),
      m('Which sentence uses the semicolon (;) correctly?', ['Because it rained; we postponed the match.', 'She revised all seven modules; consequently, her confidence soared.', 'He bought; apples, oranges, and pears.', 'Wait until; five o’clock.'], 1, 'A semicolon links two complete independent clauses (often before a conjunctive adverb like “consequently”).'),
      m('What does the idiom “to cut corners” mean in formal comprehension?', ['To draw geometry neatly', 'To save time or money by doing work carelessly or below standard', 'To cross a street safely', 'To finish first fairly'], 1, 'Cutting corners implies compromising quality or safety just to speed up or reduce cost.'),
      m('In Floyd Dell’s “The Blanket”, why does Petey insist on cutting the double blanket in half?', ['It is too short for one bed', 'To remind Dad subtly that Dad himself may one day be sent away with half a blanket', 'Because the cloth was torn', 'To sell one piece'], 1, 'Petey’s innocent remark exposes Dad’s harsh treatment of Granddad and awakens Dad’s conscience.'),
      m('Which modal verb correctly expresses polite formal request in an official application?', ['Could / Would you kindly grant leave…', 'Must you grant me leave!', 'Shouldn’t you give me leave now.', 'Might you have gave me leave.'], 0, 'Modal “Could/Would + base verb” maintains respectful formal register in letters and applications.'),
    ],
    shortQ: [
      'Explain the moral transformation at the heart of Floyd Dell’s short story “The Blanket”.',
      'Rewrite the sentence using “No sooner … than”: “As soon as the invigilator entered, silence fell over the hall.”',
      'Distinguish between a formal Business/Official Letter and an Application to an Institutional Head in layout.',
    ],
    longQ: [
      'Write a balanced argumentative essay (300–350 words) on “Self-Discipline Outweighs Luck in Board Examination Success” with clear thesis, topic sentences, and examples.',
    ],
    extraPoints: {
      10: ['Essay Hook Tip: Open Essays with a crisp 2-sentence scenario or contrast, state your thesis clearly in sentence 3, and avoid slang.'],
    },
  },
  pakstudies: {
    mcqs: [
      m('Which 1947 boundary commission delimited the borders of Punjab and Bengal?', ['Cripps Mission', 'Radcliffe Boundary Commission', 'Simon Commission', 'Hunter Committee'], 1, 'Chaired by Sir Cyril Radcliffe in July–August 1947, awarding several Muslim-majority border tehsils (like Gurdaspur) controversially.'),
      m('Under the 1960 Indus Waters Treaty (brokered by the World Bank), which three eastern rivers were allocated to India?', ['Indus, Jhelum, Chenab', 'Ravi, Beas, Sutlej', 'Kabul, Swat, Kurram', 'Gomal, Zhob, Hub'], 1, 'India gained the 3 eastern rivers (Ravi, Beas, Sutlej) while Pakistan retained the 3 western rivers (Indus, Jhelum, Chenab).'),
      m('In Pakistan’s 1973 Constitution, what minimum age is required to serve as a Senator (Upper House member)?', ['25 years', '30 years', '35 years', '40 years'], 1, 'Article 62 requires candidates to be at least 30 years old for the Senate (vs 25 for the National Assembly).'),
      m('Where is Pakistan’s largest coal reserve, central to domestic baseload power generation, situated?', ['Salt Range (Khewra)', 'Tharparkar (Sindh)', 'Saindak (Chagai)', 'Daudkhel'], 1, 'The Thar coalfield in Sindh holds ~175 billion tonnes of lignite reserves.'),
      m('Which international organisation’s 1974 Second Islamic Summit was hosted in Lahore, strengthening Muslim-world solidarity?', ['SAARC', 'OIC (Organisation of Islamic Cooperation)', 'ASEAN', 'Commonwealth'], 1, 'Lahore hosted the landmark 2nd OIC Summit in February 1974 uniting Muslim-majority states.'),
      m('Which environmental hazard primarily causes progressive waterlogging and salinity along poorly drained Indus Basin canals?', ['Volcanic eruptions', 'Seepage from unlined canals raising the water table without sub-surface drainage', 'Melting Antarctic icebergs', 'Noise pollution'], 1, 'Rising groundwater draws dissolved salts upward by capillary action, addressed by SCARPs and tube-well drainage.'),
      m('Under the 1973 Constitution, which institution settles federal–provincial water, power, and natural-resource disputes?', ['Election Commission only', 'Council of Common Interests (CCI)', 'State Bank Board', 'Federal Board of Revenue'], 1, 'The Council of Common Interests (Article 153–154) brings the Prime Minister and Chief Ministers together on shared federal matters.'),
      m('Why did Quaid-e-Azam urge civil servants in 1947–48 to remain neutral “servants of the people”?', ['To ban elections forever', 'So administration acts fairly without political favouritism or corruption across all citizens', 'To abolish provincial courts', 'To replace Parliament with ministries'], 1, 'Quaid emphasised impartiality, merit, and duty above partisan politics for stable state-building.'),
    ],
    shortQ: [
      'Differentiate between the Western Rivers and Eastern Rivers under the 1960 Indus Waters Treaty.',
      'Explain two major causes and two practical remedies for waterlogging and salinity in Pakistan’s agricultural plains.',
      'List three key functions of the Council of Common Interests (CCI) under the 1973 Constitution.',
    ],
    longQ: [
      'Discuss Pakistan’s foreign policy principles and explain how CPEC / regional connectivity with China, Central Asia (ECO/SCO), and Gulf states supports economic resilience.',
    ],
    extraPoints: {
      1: ['River Order Mnemonic: North-to-South Indus system = Indus → Jhelum → Chenab → Ravi → Sutlej (“I Just Checked Real Stats”).'],
    },
  },
  urdu: {
    mcqs: [
      m('علمِ بیان میں “تشبیہ” کے اندر جس خوبی یا صفت کی بنیاد پر دو چیزوں کو ملایا جائے، اُسے کیا کہتے ہیں؟', ['مشبہ', 'مشبہ بہ', 'وجہِ شبہ', 'غرضِ تشبیہ'], 2, 'وجہِ شبہ وہ مشترک صفت ہے جو مشبہ اور مشبہ بہ دونوں میں پائی جاتی ہے (مثلاً بہادری میں “شیر جیسا”)۔'),
      m('جس استعارے میں مشبہ کو چھوڑ کر صرف مشبہ بہ بیان کر دیا جائے (جیسے “میرا شیر میدان میں آ گیا”)، اس کے بنیادی ارکان کتنے ہوتے ہیں؟', ['تین: مستعار لہ، مستعار منہ اور وجہِ جامع', 'دو: مشبہ اور حرفِ تشبیہ', 'ایک: صرف قافیہ', 'پانچ: تمام ارکانِ تشبیہ'], 0, 'استعارے کے تین ارکان ہیں: مستعار لہ (جس کے لیے لفظ لیا جائے)، مستعار منہ (جس سے ادھار لیا جائے) اور وجہِ جامع (مشترک خوبی)۔'),
      m('شعر میں دو متضاد معنوں والے الفاظ (جیسے صبح و شام، حیات و موت، گل و خار) یکجا لانا کون سی صنعت کہلاتا ہے؟', ['صنعتِ تضاد / طباق', 'صنعتِ تلمیح', 'صنعتِ مراعاۃ النظیر', 'صنعتِ لف و نشر'], 0, 'ایک ہی شعر یا عبارت میں دو متضاد الفاظ کو خوبصورتی سے جمع کرنا صنعتِ تضاد کہلاتا ہے۔'),
      m('کسی شعر میں ایک لفظ یا خیال کے تعلق سے مناسب و مربوط الفاظ (جیسے باغ، پھول، بلبل، کانٹا) جمع کرنا کیا کہلاتا ہے؟', ['تضاد', 'مراعاۃ النظیر', 'تکرار', 'کنایہ'], 1, 'مراعاۃ النظیر میں بغیر تضاد کے ایک ہی ماحول یا موضوع سے جڑے ہوئے الفاظ جمع کیے جاتے ہیں تاکہ تاثر گہرا ہو۔'),
      m('جس تحریر میں کوئی مصنف خود اپنی زندگی کے حالات و واقعات ترتیب سے بیان کرے، اُسے کیا کہتے ہیں؟', ['خاکہ', 'آپ بیتی / خود نوشت سوانح', 'رپورتاژ', 'مکتوب'], 1, 'خود اپنے قلم سے لکھی گئی زندگی کی کہانی “آپ بیتی” یا خود نوشت کہلاتی ہے، جبکہ دوسرے کی زندگی پر لکھی تحریر “سوانح عمری” ہے۔'),
      m('رموزِ اوقاف کی علامت “؛” (وقفہ) کہاں استعمال کی جاتی ہے؟', ['جملے کے بالکل آخر میں', 'سکتہ سے زیادہ ٹھہراؤ کے لیے جہاں دو مربوط جملوں کو جوڑا جائے', 'سوال پوچھنے کے لیے', 'تعجب ظاہر کرنے کے لیے'], 1, 'وقفہ (؛) سکتہ (،) سے بڑا اور ختمہ (۔) سے کم ٹھہراؤ ظاہر کرتا ہے۔'),
      m('کسی بات کے لیے ایسا شاعرانہ سبب بیان کرنا جو حقیقت میں اصل سبب نہ ہو مگر دل کو بھلا لگے (مثلاً شمع کا کسی کے غم میں رونا)، کیا کہلاتا ہے؟', ['تضاد', 'حُسنِ تعلیل', 'تجنیس', 'مقطع'], 1, 'حُسنِ تعلیل میں شاعر کسی قدرتی یا معمولی بات کی نہایت لطیف تخیلاتی وجہ پیش کرتا ہے۔'),
      m('“امانت” اور “دیانت” کے الفاظ املا و قواعد میں کس قِسم کے اسماء ہیں؟', ['اسمِ ظرف', 'اسماءِ کیفیت / حاصل مصدر مفہوم', 'اسمِ آلہ', 'حروفِ جار'], 1, 'یہ دونوں کسی صفت یا حالت کے نام ہیں جو کیفیتِ کردار کو ظاہر کرتے ہیں۔'),
      m('رسمی خط (مکتوب) میں مکتوب الیہ کے نام و القاب کے بعد کون سا جملہ یا علامت لگائی جاتی ہے؟', ['فجائیہ یا خط کے آغاز میں آداب/السلام علیکم', 'صرف ختمہ (۔)', 'حرفِ استفہام (؟)', 'قوسین'], 0, 'مناسب القاب و آداب یا السلام علیکم کے بعد فجائیہ/ندائیہ (!) یا نئی سطر سے نفسِ مضمون شروع کیا جاتا ہے۔'),
      m('غزل کا وہ تنہا خوبصورت شعر جو کسی غزل کا حصہ نہ ہو بلکہ الگ سے مکمل مفہوم ادا کرے، کیا کہلاتا ہے؟', ['مطلع', 'فرد', 'مقطع', 'رباعی'], 1, 'مکمل غزل سے باہر کسی ایک موزوں و مستقل شعر کو اصطلاح میں “فرد” کہتے ہیں۔'),
      m('نثر میں “سیاق و سباق” لکھنے کا درست اور امتحانی مقصد کیا ہوتا ہے؟', ['مصنف کی تاریخِ پیدائش دہرانا', 'یہ واضح کرنا کہ زیرِ تشریح اقتباس سے پہلے اور بعد سبق میں کیا بات چل رہی تھی', 'صرف مشکل الفاظ کی فہرست بنانا', 'سبق کا پورا خلاصہ نقل کرنا'], 1, 'سیاق و سباق اقتباس کو سبق کے سلسلے سے جوڑتا ہے تاکہ پڑھنے والے کو پس منظر فوری سمجھ آ جائے۔'),
      m('امتحانی پرچے میں “حرفِ تشبیہ” کی مثال کون سی ہے؟', ['مگر، لیکن، کیونکہ', 'جیسا، مانند، طرح، گویا، سا', 'کب، کہاں، کیسے', 'اور، نیز، پس'], 1, 'وہ الفاظ جو دو چیزوں میں مشابہت قائم کرنے کے لیے آئیں (جیسے چاند سا، شیر کی طرح) حروفِ تشبیہ کہلاتے ہیں۔'),
      m('درست ضرب المثل مکمل کیجیے: “ناچ نہ جانے …”', ['بجانا مشکل', 'آنگن ٹیڑھا', 'ساز پرانا', 'وقت کم'], 1, 'جب کوئی شخص اپنی نااہلی یا کمزوری کا الزام حالات یا اوزار پر ڈالے تو یہ مثل بولی جاتی ہے۔'),
      m('کسی لفظ کے حقیقی معنی بھی مراد لیے جا سکیں اور مجازی معنی بھی، جبکہ بنیادی مقصد پوشیدہ یا لطیف اشارہ ہو، تو اسے کیا کہتے ہیں؟', ['کنایہ', 'مطلع', 'ردیف', 'قافیہ'], 0, 'کنایہ میں پوشیدہ مفہوم مقصود ہوتا ہے مگر ظاہری معنی بھی غلط نہیں ہوتے (جیسے “بال سفید ہونا” یعنی بڑھاپا/تجربہ آنا)۔'),
      m('نظم کے برعکس “غزل” کی سب سے نمایاں ساختی پہچان کیا ہے؟', ['غزل کے تمام اشعار ایک ہی تسلسل میں بندھے ہوتے ہیں', 'غزل کا ہر شعر عموماً اپنا الگ اور مکمل مفہوم رکھتا ہے اور پہلے شعر کے دونوں مصرعے ہم قافیہ ہوتے ہیں', 'غزل میں ردیف کبھی نہیں آتی', 'غزل صرف نثر میں لکھی جاتی ہے'], 1, 'غزل کا ہر شعر معنوی اعتبار سے عموماً ایک مستقل اکائی ہوتا ہے جبکہ نظم ایک مرکزی تسلسل کی پابند ہوتی ہے۔'),
      m('مضمون نویسی میں “اختتامیہ” (Conclusion) کی اہم خصوصیت کیا ہونی چاہیے؟', ['بالکل نیا موضوع شروع کر دینا', 'پورے مضمون کے نکات کا جامع نچوڑ اور مثبت/متوازن پیغام مختصر الفاظ میں پیش کرنا', 'صرف عنوان دوبارہ لکھ کر چھوڑ دینا', 'متضاد دلائل شامل کرنا'], 1, 'مؤثر اختتامیہ پورے مضمون کے دلائل کو سمیٹ کر قاری کے ذہن پر واضح تاثر چھوڑتا ہے۔'),
      m('اردو زبان میں “اسمِ آلہ” کسے ظاہر کرتا ہے؟', ['وقت اور جگہ کو', 'کسی کام کے کرنے کے اوزار یا ذریعے کو (جیسے قلم، قینچی، ہتھوڑا)', 'آواز کو', 'تعداد کو'], 1, 'وہ اسم جو کسی کام کے انجام دینے کا آلہ یا وسیلہ بتائے اسمِ آلہ کہلاتا ہے۔'),
      m('درخواست برائے رخصت یا اصلاحِ احوال میں “فدوی / آپ کا تابع فرمان / نیاز مند” کہاں لکھا جاتا ہے؟', ['سب سے اوپر عنوان میں', 'درخواست کے اختتام پر عرض گزار کے نام سے پہلے', 'الفاظ معانی کے بیچ میں', 'سوال نمبر 1 کے شروع میں'], 1, 'اختتامی سطور میں بائیں جانب “العارض” یا “آپ کا تابع فرمان/نیاز مند” لکھ کر نام یا الف ب ج تحریر کیا جاتا ہے۔'),
      m('شاعری میں “تخلص” کس چیز کو کہا جاتا ہے؟', ['شعر کے آخری لفظ کو', 'شاعر کے اس مختصر قلمی نام کو جو وہ عموماً غزل کے مقطع میں استعمال کرتا ہے (جیسے غالب، اقبال، میر)', 'نظم کے پہلے بند کو', 'حرفِ ربط کو'], 1, 'تخلص شاعر کی شعری پہچان ہوتا ہے جسے وہ آخری شعر (مقطع) میں خوبصورتی سے باندھتا ہے۔'),
      m('عبارت میں “واوین” (“ ”) کی علامت کس موقع پر لگائی جاتی ہے؟', ['جملہ مکمل ہونے پر', 'کسی کے اصل قول، اقتباس یا خاص عنوان کو جوں کا توں نقل کرتے وقت', 'سوال پوچھتے وقت', 'گنتی لکھتے وقت'], 1, 'کسی کا قولِ زریں، آیت کا ترجمہ یا کتاب/سبق کا نام نمایاں کرنے کے لیے واوین استعمال ہوتا ہے۔'),
      m('صنعتِ “لف و نشر” میں شاعر یا ادیب کیا کرتا ہے؟', ['پہلے چند چیزوں کا ذکر کرتا ہے اور پھر بالترتیب یا بلا ترتیب ان کے متعلقات بیان کرتا ہے', 'ہر شعر میں ایک ہی لفظ دہراتا ہے', 'صرف نثر میں شعر ملا دیتا ہے', 'ردیف ختم کر دیتا ہے'], 0, 'پہلے دو یا زیادہ امور ذکر کر کے ان کی تفصیل آگے ترتیب سے یا بغیر ترتیب بیان کرنا لف و نشر کہلاتا ہے۔'),
      m('ایف بی آئی ایس ای کے اردو پرچے میں “تفہیمِ عبارت” حل کرنے کا بہترین طریقہ کون سا ہے؟', ['پورا پیراگراف ہر سوال کے جواب میں جوں کا توں نقل کرنا', 'عبارت کو دو بار غور سے پڑھ کر ہر سوال کا درست اور مختصر جواب اپنے صاف الفاظ میں تحریر کرنا', 'صرف پہلی اور آخری سطر لکھ دینا', 'اپنی طرف سے نیا قصہ گھڑ لینا'], 1, 'تفہیم میں طالب علم کی فہمِ عبارت جانچی جاتی ہے اس لیے سوال کے عین مطابق مختصر اور اپنے الفاظ میں جواب بہتر نمبر دلاتا ہے۔'),
    ],
    shortQ: [
      'استعارہ کے تینوں ارکان (مستعار لہ، مستعار منہ، وجہِ جامع) مثال کے ساتھ واضح کیجیے۔',
      'صنعتِ حُسنِ تعلیل اور صنعتِ مراعاۃ النظیر میں کیا فرق ہے؟ ایک ایک مثال تحریر کیجیے۔',
      'نظم اور غزل کے درمیان تین اہم ساختی و موضوعاتی فرق بیان کیجیے۔',
      'رموزِ اوقاف میں فجائیہ (!)، سوالیہ (؟)، قوسین ( ) اور خط (—) کا ایک ایک استعمال مثال سے واضح کیجیے۔',
      'آپ بیتی (خود نوشت) اور سوانح عمری میں دو واضح فرق تحریر کیجیے۔',
      'تشریحِ اقتباس لکھتے وقت “حوالۂ متن” میں کن دو معلومات کا درست ہونا لازم ہے؟',
      '“لف و نشر مرتب” کی تعریف اور ایک سادہ مثال لکھیے۔',
      'مندرجہ ذیل محاورات کے معنی لکھ کر بامحاورہ جملوں میں استعمال کیجیے: (الف) سبز باغ دکھانا (ب) آب آب ہونا۔',
    ],
    longQ: [
      'علمِ بیان کے چاروں اہم تصورات (تشبیہ، استعارہ، کنایہ اور مجازِ مرسل) کی جامع تعریفیں، ارکان اور واضح امتحانی مثالیں تحریر کیجیے۔',
      'ایف بی آئی ایس ای کے امتحانی اصولوں کے مطابق “رسمی مضمون نویسی” کے مراحل (خاکہ، تمہید، نفسِ مضمون، شعری و قرآنی حوالے، اختتامیہ) پر مفصل رہنما تحریر لکھیے۔',
      'اردو گرامر میں رموزِ اوقاف کی اہمیت بیان کرتے ہوئے کم از کم آٹھ علامات (ختمہ، سکتہ، وقفہ، رابطہ، تفصیلیہ، واوین، قوسین، فجائیہ) کو مثالوں سمیت واضح کیجیے۔',
      'شاعری کی اہم اصناف (حمد، نعت، نظم، غزل، مرثیہ، قصیدہ) کا مختصر تعارف اور ان کے نمایاں موضوعات بیان کیجیے۔',
    ],
    extraPoints: {
      1: ['امتحانی ٹپ: نظم کی تشریح میں شاعر کے نام اور نظم کے عنوان پر پورے 1 تا 2 نمبر محفوظ ہوتے ہیں — ہر نظم کی فہرست ذہن میں پکی رکھیں۔'],
      3: ['اصطلاحات ٹپ: تشبیہ، استعارہ، تلمیح اور رموزِ اوقاف سے کم از کم 4 تا 5 مختصر و معروضی سوالات ہر سال آتے ہیں۔'],
    },
  },
  tarjuma: {
    mcqs: [
      m('قرآنِ مجید میں “مدنی سورتوں” کی ایک بنیادی پہچان کون سی ہے؟', ['انتہائی مختصر اور قسموں والی سورتیں صرف', 'معاشرتی قوانین، عبادات، وراثت، معاہدوں، عدل اور اہلِ کتاب سے خطاب کی تفصیل', 'صرف حروفِ تہجی کی مشق', 'کوئی قانونی حکم نہیں ہوتا'], 1, 'مدینہ منورہ میں اسلامی معاشرے کی تشکیل کے بعد عائلی، معاشی، قانونی اور تنظیمی احکام تفصیل سے نازل ہوئے۔'),
      m('سورۃ النساء کے مرکزی موضوعات میں سب سے نمایاں مضمون کون سا ہے؟', ['صرف فلکیاتی مشاہدات', 'یتیموں کے حقوق، وراثت کی منصفانہ تقسیم، خاندانی عدل اور مظلوموں کی حمایت', 'تجارت کے بحری راستے', 'صرف پرانی قوموں کے نام'], 1, 'سورۃ النساء میں خواتین، یتیموں، وراثت اور خاندانی نظام میں عدل و تحفظ کے واضح احکام بیان ہوئے ہیں۔'),
      m('سورۃ الحدید میں اللہ تعالیٰ نے ایمان والوں کو کس بات کی خاص ترغیب دی ہے؟', ['دنیاوی مال جمع کر کے روک رکھنے کی', 'انفاق فی سبیل اللہ، عاجزی، ذکرِ الٰہی سے دلوں کے نرم ہونے اور حق کا ساتھ دینے کی', 'صرف گوشہ نشینی اختیار کرنے کی', 'علم سے دوری کی'], 1, 'سورۃ الحدید میں خشوعِ قلب اور اللہ کی راہ میں خرچ کرنے کے عظیم اجر کا ذکر ہے۔'),
      m('سورۃ المجادلہ میں “نجویٰ” (خفیہ سرگوشی) کے بارے میں کیا اخلاقی اصول سکھایا گیا ہے؟', ['گناہ اور دشمنی کی خفیہ سازش کرنا جائز ہے', 'گناہ، زیادتی اور نافرمانی کی سرگوشی سے بچو اور نیکی و تقویٰ کی بات کرو', 'ہر مجلس میں چپ رہنا منع ہے', 'صرف تحریری پیغام بھیجنا'], 1, 'خفیہ گفتگو اگر فساد یا سازش کے لیے ہو تو ممنوع ہے؛ البتہ خیر خواہی اور تقویٰ کی بات محمود ہے۔'),
      m('سورۃ الحشر کی آخری آیات میں قرآن مجید کے کس اثر اور اللہ تعالیٰ کے کس تعارف کو بیان کیا گیا ہے؟', ['صرف تاریخی واقعات', 'قرآن کی عظمت (کہ پہاڑ پر نازل ہوتا تو لرز کر پھٹ جاتا) اور اللہ تعالیٰ کے اسماءِ حسنیٰ', 'صرف زراعت کا بیان', 'عربی شعر کی تعریف'], 1, 'سورۃ الحشر کے اختتام پر تقویٰ، محاسبۂ نفس اور اللہ کے صفاتی ناموں کا پُراثر بیان ہے۔'),
      m('سورۃ الممتحنہ میں غیر مسلم اقوام کے ساتھ تعلقات کا کیا عادلانہ اسلامی اصول بیان ہوا ہے؟', ['سب کے ساتھ بلا تفریق دشمنی رکھنا', 'جو لوگ دین کے معاملے میں تم سے جنگ نہ کریں اور تمہیں گھروں سے نہ نکالیں ان کے ساتھ احسان و انصاف کرنا', 'ہر معاہدہ توڑ دینا', 'تجارت بالکل بند کر دینا'], 1, 'اسلام غیر محارب اور پُرامن غیر مسلم شہریوں و اقوام کے ساتھ عدل اور حسنِ سلوک کی واضح تعلیم دیتا ہے۔'),
      m('سورۃ المنافقون میں منافقین کی کس نمایاں علامت کی طرف توجہ دلائی گئی ہے؟', ['سچ بولنا اور وعدہ نبھانا', 'ظاہری چکنی چپڑی باتیں اور جھوٹی قسمیں جبکہ دل ایمان و اخلاص سے خالی ہونا', 'خاموش صدقہ دینا', 'نماز کی پابندی'], 1, 'سورۃ المنافقون میں ظاہری قول اور باطنی کردار کے تضاد اور مال کی محبت میں ذکرِ الٰہی سے غفلت سے خبردار کیا گیا ہے۔'),
      m('سورۃ التغابن کے نام “التغابن” (ہار جیت کا دن) کا تعلق کس حقیقت سے ہے؟', ['تجارتی منڈی کے نفع سے', 'قیامت کے دن جب اہلِ ایمان جنت کی ابدی کامیابی پائیں گے اور انکار کرنے والوں کا خسارہ کھل جائے گا', 'موسم کی تبدیلی سے', 'سفر کی مسافت سے'], 1, 'دنیا کی عارضی چیزوں پر مغرور ہونے کے بجائے آخرت کی حقیقی کامیابی کی تیاری کا پیغام اس سورت کا مرکز ہے۔'),
      m('سورۃ الطلاق میں خاندانی معاملات اور مشکلات کے حل کے لیے اللہ تعالیٰ نے کس صفت پر سب سے بڑا انعام (مخرج و رزق من حیث لا یحتسب) وعدہ فرمایا ہے؟', ['غصہ اور جلد بازی', 'تقویٰ (اللہ کا خوف و شعور) اور توکل علی اللہ', 'قطع تعلقی', 'تکبر'], 1, '“ومن یتق اللہ یجعل لہ مخرجاً ویرزقہ من حیث لا یحتسب” سورۃ الطلاق کی معروف بشارت ہے۔'),
      m('سورۃ التحریم میں ایمان والوں کو سب سے پہلے کس بنیادی ذمہ داری کی طرف متوجہ کیا گیا ہے؟', ['دوسروں کے عیب ڈھونڈنے کی', 'خود کو اور اپنے اہلِ خانہ کو جہنم کی آگ سے بچانے (تربیت و اصلاح) کی', 'دنیاوی عمارات بنانے کی', 'بحث مباحثہ کرنے کی'], 1, '“قوا انفسکم واہلیکم ناراً” والدین اور اہلِ خانہ کی اخلاقی و دینی تربیت کی اہمیت واضح کرتی ہے۔'),
      m('سورۃ الفتح کا نزول کس عظیم تاریخی موقع کے بعد ہوا جسے قرآن نے “فتحِ مبین” قرار دیا؟', ['جنگِ بدر', 'صلحِ حدیبیہ کے بعد واپسی پر', 'غزوۂ تبوک', 'فتحِ خیبر کے کئی سال بعد'], 1, 'بظاہر صلح ہونے کے باوجود صلحِ حدیبیہ نے دعوتِ اسلام کے دروازے کھولے، اسی لیے اللہ نے اسے “فتحاً مبیناً” فرمایا۔'),
      m('سورۃ الاحزاب میں رسولِ اکرم ﷺ کی ذاتِ اقدس کو ایمان والوں کے لیے کیا قرار دیا گیا ہے؟', ['صرف ایک شاعر', 'اسوۂ حسنہ (بہترین عملی نمونہ)', 'صرف ایک بادشاہ', 'فقط تاریخی شخصیت'], 1, '“لقد کان لکم فی رسول اللہ اسوۃ حسنۃ” زندگی کے ہر شعبے میں سیرتِ نبوی ﷺ کی پیروی کا حکم دیتی ہے۔'),
      m('سورۃ محمد کا دوسرا معروف نام کون سا ہے؟', ['سورۃ النصر', 'سورۃ القتال', 'سورۃ الفجر', 'سورۃ الکوثر'], 1, 'چونکہ اس سورت میں باطل کے مقابلے میں ثابت قدمی اور جہادِ حق کا بیان آیا ہے، اسے سورۃ القتال بھی کہا جاتا ہے۔'),
      m('قرآنِ مجید کے رموزِ اوقاف میں علامت “ط” (وقفِ مطلق) کا کیا مطلب ہوتا ہے؟', ['یہاں بات ادھوری ہے، بالکل نہ رکیں', 'یہاں کلام/مفہوم مکمل ہو گیا ہے اس لیے یہاں ٹھہرنا بہتر ہے', 'صرف تلاوت بند کر دیں', 'یہ سورت کے اختتام کا نشان ہے'], 1, 'علامت “ط” پر جملے کا مفہوم پورا ہو جاتا ہے، اس لیے قاری کے لیے ٹھہرنا مستحسن ہے۔'),
      m('علامت “لا” اگر آیت کے اندر (درمیان میں) لکھی ہو تو قاری کو کیا کرنا چاہیے؟', ['ضرور رک جانا چاہیے', 'وہاں وقف نہ کرنا چاہیے کیونکہ جملے کا مفہوم ابھی آگے سے جڑا ہوتا ہے', 'آیت دوبارہ شروع کرنی چاہیے', 'سجدہ کرنا چاہیے'], 1, 'درمیانِ آیت “لا” کا مطلب “لا تقف” (نہ ٹھہرو) ہوتا ہے تاکہ مفہوم کا ربط برقرار رہے۔'),
      m('قرآنی لفظ “اُوفُوا” (سورۃ المائدہ: اوفوا بالعقود) کا درست اردو معنی کیا ہے؟', ['توڑ دو', 'پورا کرو / ایفا کرو', 'چھپا لو', 'بھول جاؤ'], 1, 'اوفوا امر کا صیغہ ہے جس کا معنی وعدوں اور عہد و پیمان کو مکمل طور پر پورا کرنا ہے۔'),
      m('قرآنی لفظ “یَسْخَرْ” (سورۃ الحجرات: لا یسخر قوم من قوم) کا درست معنی کیا ہے؟', ['مدد کرے', 'مذاق اڑائے / تمسخر کرے', 'تعریف کرے', 'معاف کرے'], 1, 'سخریہ سے مراد کسی کا مذاق اڑانا یا حقیر سمجھنا ہے جس سے قرآن نے صاف منع فرمایا ہے۔'),
      m('قرآنی لفظ “تَجَسَّسُوا” (سورۃ الحجرات: ولا تجسسوا) کا درست مفہوم کیا ہے؟', ['سفر کرو', 'دوسروں کے پوشیدہ عیب نہ ٹٹولو / ٹوہ میں نہ لگو', 'سچ بولو', 'علم سیکھو'], 1, 'تجسس سے مراد کسی کے ذاتی راز یا کمزوریاں کھوجنا ہے جو معاشرتی اعتماد کو تباہ کرتا ہے۔'),
    ],
    shortQ: [
      'سورۃ الفتح کس تاریخی موقع پر نازل ہوئی اور صلحِ حدیبیہ کو “فتحِ مبین” کیوں کہا گیا؟',
      'سورۃ الصف میں قول و فعل کے تضاد اور اللہ کی راہ میں ثابت قدمی کے بارے میں کیا پیغام دیا گیا ہے؟',
      'سورۃ التحریم کی روشنی میں “قوا انفسکم واہلیکم ناراً” کا مختصر عملی مفہوم بیان کیجیے۔',
      'سورۃ الحشر میں تقویٰ، محاسبۂ نفس اور قرآنِ مجید کی عظمت کے حوالے سے دو نکات تحریر کیجیے۔',
      'سورۃ الممتحنہ کی روشنی میں پُرامن غیر مسلم اقوام کے ساتھ عدل و احسان کا اصول بیان کیجیے۔',
      'سورۃ الاحزاب میں “اسوۂ حسنہ” سے کیا مراد ہے اور ہماری روزمرہ زندگی میں اس کی کیا اہمیت ہے؟',
      'رموزِ اوقاف “ج” (وقفِ جائز) اور “قلی/صلی” میں مختصر فرق واضح کیجیے۔',
      'سورۃ الطلاق میں تقویٰ اختیار کرنے والوں کے لیے کن دو دینی و دنیاوی انعامات کا وعدہ فرمایا گیا ہے؟',
    ],
    longQ: [
      'سورۃ النور اور سورۃ الاحزاب کی منتخب معاشرتی و اخلاقی تعلیمات (استئذان، حیا، پاک دامنی، سچائی اور اتباعِ رسول ﷺ) کا جامع خلاصہ تحریر کیجیے۔',
      'نصاب میں شامل مدنی سورتوں (المائدہ، الحجرات، الحشر، الصف اور الجمعہ) کے مرکزی موضوعات اور عملی سبق پر ایک مربوط امتحانی جائزہ پیش کیجیے۔',
      'قرآنِ مجید کی تلاوت و ترجمہ میں رموزِ اوقاف (م، ط، ج، ز، ص، قف، لا) کی مکمل پہچان اور غلط وقف سے معنی بدلنے کے نقصانات بیان کیجیے۔',
      'سورۃ الحدید اور سورۃ التغابن کے بنیادی پیغام (انفاق، خشوع، دنیا کی بے ثباتی اور آخرت کی تیاری) پر ایک مدلل نوٹ تحریر کیجیے۔',
    ],
    extraPoints: {
      4: ['سورۃ المائدہ نکتہ: “تعاونوا علی البر والتقویٰ” نیکی کے کاموں میں تعاون اور گناہ و زیادتی میں عدم تعاون کا عالمگیر اصول ہے۔'],
      10: ['سورۃ الحدید نکتہ: مال و اولاد کی آزمائش کے مقابلے میں انفاق فی سبیل اللہ اور ذکرِ الٰہی سے دل کی اصلاح بنیادی درس ہے۔'],
      19: ['سورۃ التحریم نکتہ: اجتماعی اصلاح کی بنیاد گھر سے شروع ہوتی ہے — اپنے اور اہلِ خانہ کے اخلاق و عقائد کی حفاظت اولین فرض ہے۔'],
    },
  },
};
