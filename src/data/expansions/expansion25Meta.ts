// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · +25% GLOSSARY DEFINITIONS & STARTER FLASHCARDS ACROSS ALL SUBJECTS
// ═════════════════════════════════════════════════════════════════════════════
import type { Term } from '../subjects/glossary';
import type { ExtraCard } from '../subjects/studyCards';

const T = (s: Term['s'], t: string, d: string): Term => ({ s, t, d });
const c = (subject: string, front: string, back: string): ExtraCard => ({ subject, front, back });

export const SCALE25_GLOSSARY: Term[] = [
  // CS (+14)
  T('CS', 'Referential integrity', 'A relational rule requiring every non-null foreign key value to match an existing primary key in the parent table.'),
  T('CS', 'De Morgan’s laws', 'Boolean theorems stating NOT(A·B) = Ā + B̄ and NOT(A+B) = Ā·B̄.'),
  T('CS', 'Half-adder', 'A combinational logic circuit using XOR and AND gates to add two single binary bits into Sum and Carry.'),
  T('CS', 'Overfitting', 'When an ML model fits training noise too closely and loses predictive accuracy on unseen test data.'),
  T('CS', 'Confusion matrix', 'An evaluation table tabulating True/False Positives and Negatives for a classifier.'),
  T('CS', 'Prepared statement', 'A precompiled SQL query template that binds parameters separately from code to prevent SQL injection.'),
  T('CS', 'DDoS attack', 'Distributed Denial of Service — flooding a target server with traffic from compromised hosts to disrupt access.'),
  T('CS', 'Method overriding', 'Redefining an inherited parent method inside a child class to specialise polymorphic behaviour.'),
  T('CS', 'Polymorphism', 'Ability for objects of different classes to respond to the same method name with class-specific actions.'),
  T('CS', 'Encapsulation', 'Bundling data fields and methods together while restricting direct external access to internal state.'),
  T('CS', 'ARP', 'Address Resolution Protocol — resolves a local IPv4 address into its hardware MAC address on a LAN.'),
  T('CS', 'MQTT', 'Lightweight publish/subscribe messaging protocol widely used in IoT sensor networks.'),
  T('CS', 'Two’s complement', 'Signed binary integer representation formed by inverting all bits of a magnitude and adding 1.'),
  T('CS', 'Algorithmic bias', 'Systematic unfair prediction errors caused by unrepresentative training data or flawed feature design.'),

  // Physics (+14)
  T('PHY', 'Carnot efficiency', 'Theoretical maximum thermal efficiency η = 1 − T_c/T_h of a reversible engine operating between Kelvin reservoirs.'),
  T('PHY', 'Adiabatic process', 'A thermodynamic change with zero heat exchange (Q = 0) between system and surroundings.'),
  T('PHY', 'Isobaric process', 'A thermodynamic process occurring at constant pressure where work equals P ΔV.'),
  T('PHY', 'Potentiometer', 'A null-balance instrument measuring true EMF without drawing current from the test source.'),
  T('PHY', 'Wheatstone bridge', 'A four-resistor bridge network measuring unknown resistance accurately when galvanometer current balances to zero.'),
  T('PHY', 'Eddy currents', 'Swirling induced currents inside bulk conductors exposed to changing magnetic flux, reduced by laminating cores.'),
  T('PHY', 'Power factor', 'Cosine of phase angle (cos θ = R/Z) measuring the fraction of apparent AC power converted into real work.'),
  T('PHY', 'Compton scattering', 'Wavelength increase of X-ray/gamma photons scattering off electrons, proving photon linear momentum p = h/λ.'),
  T('PHY', 'Pair production', 'Conversion of a high-energy photon (≥ 1.022 MeV) near a nucleus into an electron–positron pair.'),
  T('PHY', 'Population inversion', 'Condition where more atoms occupy a higher metastable state than a lower state, enabling laser amplification.'),
  T('PHY', 'Heisenberg uncertainty', 'Fundamental quantum limit Δx·Δp ≥ ℏ/2 preventing simultaneous exact position and momentum knowledge.'),
  T('PHY', 'Radiative forcing', 'Net imbalance between absorbed incoming solar radiation and outgoing infrared radiation at the top of the atmosphere.'),
  T('PHY', 'Albedo', 'Fraction (0 to 1) of incoming solar radiation reflected by a surface such as snow, cloud, or ocean.'),
  T('PHY', 'Zero error', 'A constant systematic instrument offset when a gauge does not read exactly zero at rest.'),

  // Mathematics (+14)
  T('MATH', 'Bijection', 'A function that is both injective (one-to-one) and surjective (onto), guaranteeing an inverse function exists.'),
  T('MATH', 'Implicit differentiation', 'Differentiating an equation containing both x and y term by term while multiplying y-derivatives by dy/dx.'),
  T('MATH', 'Maclaurin series', 'A Taylor power-series expansion of a smooth function centred around x = 0.'),
  T('MATH', 'Inflection point', 'A point where a continuous curve changes concavity (from concave up to down or vice versa).'),
  T('MATH', 'Partial fractions', 'Algebraic decomposition of a proper rational polynomial fraction into simpler integrable terms.'),
  T('MATH', 'Separable differential equation', 'An ODE expressible as g(y) dy = f(x) dx so both sides integrate independently.'),
  T('MATH', 'Latus rectum', 'Focal chord of a conic section perpendicular to its principal axis (length 4a for parabola y² = 4ax).'),
  T('MATH', 'Trapezoidal rule', 'Numerical integration approximating the area under a curve via summed linear trapezium strips.'),
  T('MATH', 'Simpson’s 1/3 rule', 'High-accuracy numerical integration using parabolic arcs over an even number of equal strips.'),
  T('MATH', 'Singular matrix', 'A square matrix whose determinant equals zero and therefore possesses no multiplicative inverse.'),
  T('MATH', 'Cross product', 'Vector product a × b perpendicular to both operands with magnitude |a||b| sin θ equal to parallelogram area.'),
  T('MATH', 'Collinear points', 'Three or more points lying on a single straight line (forming zero enclosed triangle area).'),
  T('MATH', 'Extraneous root', 'A candidate algebraic solution introduced by squaring or clearing denominators that fails the original equation.'),
  T('MATH', 'Order of a differential equation', 'The order of the highest derivative appearing anywhere in the differential equation.'),

  // English (+10)
  T('ENG', 'Imperative sentence', 'A sentence issuing a command, request, or instruction with an understood subject “you”.'),
  T('ENG', 'Antithesis', 'Placing contrasting words or ideas in balanced parallel phrases for sharp rhetorical contrast.'),
  T('ENG', 'Reported speech', 'Conveying a speaker’s words indirectly, applying appropriate pronoun, tense, and adverb adjustments.'),
  T('ENG', 'Subordinating conjunction', 'Word such as although, because, or while joining a dependent clause to an independent clause.'),
  T('ENG', 'Coordinating conjunction', 'Word (for, and, nor, but, or, yet, so — FANBOYS) linking grammatically equal elements.'),
  T('ENG', 'Idiom', 'An established expression whose figurative meaning cannot be deduced literally from its individual words.'),
  T('ENG', 'Euphemism', 'A mild or indirect phrase substituted for a harsh, blunt, or unpleasant expression.'),
  T('ENG', 'Optative sentence', 'A sentence expressing a heartfelt wish or prayer (e.g. “May you prosper!”).'),
  T('ENG', 'Question tag', 'A brief interrogative clause appended to a statement to invite confirmation (e.g. “isn’t it?”).'),
  T('ENG', 'Simplicity vs Redundancy', 'Prose style principle favouring clear active verbs while eliminating repetitive filler phrases.'),

  // Pakistan Studies (+10)
  T('PAK', 'Simla Agreement', '1972 bilateral accord between Pakistan and India committing to resolve disputes peacefully following the 1971 conflict.'),
  T('PAK', 'Radcliffe Award', 'August 1947 boundary demarcation partitioning Punjab and Bengal provinces between Pakistan and India.'),
  T('PAK', '18th Amendment', '2010 constitutional reform abolishing the Concurrent List, increasing provincial autonomy, and renaming NWFP Khyber Pakhtunkhwa.'),
  T('PAK', 'ECO', 'Economic Cooperation Organisation — regional bloc of ten Asian/Eurasian states including Pakistan, Iran, and Türkiye.'),
  T('PAK', 'SCO', 'Shanghai Cooperation Organisation — Eurasian security and economic bloc which Pakistan joined as full member in 2017.'),
  T('PAK', 'Western rivers (IWT)', 'Indus, Jhelum, and Chenab rivers whose primary water use was allocated to Pakistan under the 1960 treaty.'),
  T('PAK', 'Barani agriculture', 'Rain-fed crop farming practiced in upland areas like the Potohar plateau without canal irrigation.'),
  T('PAK', 'Karez irrigation', 'Traditional subterranean water channels used in arid Balochistan to prevent surface evaporation.'),
  T('PAK', 'Mangrove forests', 'Salt-tolerant coastal ecosystems in the Indus Delta protecting shorelines and breeding fisheries.'),
  T('PAK', 'Youm-e-Takbeer', 'Commemoration of 28 May 1998 when Pakistan conducted nuclear tests at Chagai, Balochistan.'),
];

export const SCALE25_CARDS: ExtraCard[] = [
  // CS (+5)
  c('CS', 'What is 2NF vs 3NF?', '2NF removes partial dependencies on a composite key; 3NF removes transitive dependencies between non-key columns.'),
  c('CS', 'TCP vs UDP?', 'TCP guarantees reliable ordered delivery; UDP is connectionless and lower-latency for live audio/video.'),
  c('CS', 'CIA Triad in cybersecurity?', 'Confidentiality (authorised secrecy), Integrity (unaltered accuracy), Availability (reliable uptime).'),
  c('CS', 'SQL WHERE vs HAVING?', 'WHERE filters individual rows before GROUP BY; HAVING filters aggregated groups after GROUP BY.'),
  c('CS', 'Prepared statements prevent what?', 'SQL injection attacks — by separating query structure from bound user input values.'),

  // Physics (+5)
  c('PHY', 'Carnot efficiency formula?', 'η = 1 − T_c / T_h (both temperatures strictly in Kelvin).'),
  c('PHY', 'At what SHM x does KE = PE?', 'x = x₀ / √2 ≈ 0.707 x₀.'),
  c('PHY', 'Why laminate transformer cores?', 'Thin insulated sheets break eddy-current loops and sharply cut I²R core heat loss.'),
  c('PHY', 'Pair production threshold energy?', '1.022 MeV (= 2 m_e c²) to create an electron–positron pair.'),
  c('PHY', 'RLC impedance & resonance?', 'Z = √(R² + (X_L − X_C)²); at resonance X_L = X_C, Z = R, phase θ = 0°.'),

  // Math (+5)
  c('MATH', 'Derivative of aˣ and tan⁻¹ x?', 'd/dx(aˣ) = aˣ ln a; d/dx(tan⁻¹ x) = 1 / (1 + x²).'),
  c('MATH', 'ILATE order for parts?', 'Inverse trig, Logarithmic, Algebraic, Trigonometric, Exponential (pick first available as u).'),
  c('MATH', 'Circle centre & radius from general form?', 'x²+y²+2gx+2fy+c=0 has centre (−g, −f) and radius √(g² + f² − c).'),
  c('MATH', 'Simpson’s 1/3 subinterval rule?', 'Requires an EVEN number of equal subintervals n because it fits quadratic arcs in pairs.'),
  c('MATH', 'det(kA) for an n × n matrix?', 'det(kA) = kⁿ · det(A).'),

  // English (+5)
  c('ENG', 'Gerund vs Present Participle?', 'Both end in -ing: Gerund acts as a noun (“Swimming helps”); Participle acts as an adjective/tense verb.'),
  c('ENG', 'Correlative pair rules?', 'No sooner…than | Hardly/Scarcely…when | Although…yet | Neither…nor (verb agrees with nearer noun).'),
  c('ENG', 'Imperative & Modal Passive?', 'Imperative: Let + object + be + V3. Modal: modal + be + V3 (“Rules must be obeyed”).'),
  c('ENG', 'Dangling modifier fix?', 'Ensure the subject immediately after an introductory -ing/-ed phrase performs that action.'),
  c('ENG', 'Universal truth in Indirect Speech?', 'Keep present tense unchanged inside the reported clause (“She said water boils at 100 °C”).'),

  // Pak Studies (+5)
  c('PAK', '3 June 1947 Plan?', 'Mountbatten’s partition plan outlining boundaries, legislatures, and referendum procedures for independence.'),
  c('PAK', 'Radcliffe Award flaw?', 'Unjust boundary demarcation awarding Muslim-majority border tehsils (like Gurdaspur) and triggering refugee crises.'),
  c('PAK', 'Karez vs Barani agriculture?', 'Karez uses underground gravity channels in Balochistan; Barani depends on rainfall in Potohar uplands.'),
  c('PAK', 'Article 2 & Articles 8–28 (1973)?', 'Article 2 declares Islam the state religion; Part II Chapter 1 (Articles 8–28) guarantees Fundamental Rights.'),
  c('PAK', 'ECO vs SCO membership?', 'ECO links 10 regional economic partners (founder Pakistan-Iran-Türkiye); Pakistan joined SCO fully in 2017.'),

  // Urdu (+5)
  c('اردو', 'کلمہ اور مہمل میں فرق؟', 'بامعنی لفظ کلمہ (چائے)، جبکہ اس کے ساتھ بولا جانے والا بے معنی لفظ مہمل کہلاتا ہے (وائے)۔'),
  c('اردو', 'فعلِ معروف اور مجہول؟', 'معروف میں فاعل معلوم (احمد نے خط لکھا)؛ مجہول میں فاعل غائب (خط لکھا گیا)۔'),
  c('اردو', 'مرکبِ توصیفی بمقابلہ مرکبِ اضافی؟', 'توصیفی میں صفت و موصوف (نیک لڑکا)؛ اضافی میں مضاف و مضاف الیہ (شہرِ لاہور، علی کا قلم)۔'),
  c('اردو', 'سابقہ اور لاحقہ؟', 'شروع میں جڑنے والا جز سابقہ (باادب، بے خبر)؛ آخر میں جڑنے والا جز لاحقہ (ذمہ دار، عقلمند)۔'),
  c('اردو', 'کنایہ اور مجازِ مرسل؟', 'کنایہ میں ظاہری کے بجائے علامتی مفہوم مراد ہو؛ مجازِ مرسل میں غیر تشبیہی تعلق (جز/کل) سے مجازی معنی لیا جائے۔'),

  // Tarjuma (+5)
  c('قرآن', 'سورۃ الحدید کا مرکزی مضمون؟', 'توحید، انفاق فی سبیل اللہ، عاجزی اور اللہ کے ذکر سے دلوں کا نرم ہونا (29 آیات)۔'),
  c('قرآن', 'سورۃ الحشر میں کن بنیادی موضوعات کا بیان؟', 'مدینہ سے بنو نضیر کا جلاوطن ہونا، مالِ فے کی تقسیم اور قرآن کی عظمتِ شان (24 آیات)۔'),
  c('قرآن', 'سورۃ الصف کی اہم تعلیم؟', 'قول و فعل میں یکسانیت (جو کہو وہ کرو) اور اللہ کی راہ میں سیسہ پلائی ہوئی دیوار بن کر جدوجہد۔'),
  c('قرآن', 'سورۃ التغابن کا مفہوم؟', 'قیامت کے دن حق و باطل اور نفع و نقصان کی اصل حقیقت کا کھل جانا (18 آیات)۔'),
  c('قرآن', 'مدنی سورتوں کی نمایاں پہچان؟', 'معاشرتی قوانین، عائلی احکام، عبادات کی تفصیل، جہاد اور اہلِ کتاب و منافقین سے خطاب۔'),
];
