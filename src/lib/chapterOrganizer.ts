// Deterministic chapter-wise mapper connecting canonical units (`SUBJECTS[i].units`),
// MCQs, Short Questions, Long Questions, Solved Answers, and Concept Graphs.
import type { ChapterGraph } from '@/data/subjects/chapterGraphs';
import type { SolvedAnswer } from '@/data/subjects/solvedAnswers';
import type { Mcq, Subject } from '@/data/subjects/study';

export interface ChapterBucket {
  key: string; // '0'..'N-1' matching subject.units[i], or 'extra'
  index: number; // 0..N-1 or -1 for 'extra'
  title: string;
  shortTitle: string;
}

const EXTRA_LABEL: Record<string, string> = {
  physics: 'Core Optics, Current, EM & Solids (Cross-Unit)',
  math: 'Vectors, Algebra & Probability (Cross-Unit)',
  english: 'Grammar, Précis, Essays & Writing Skills (Cross-Unit)',
  urdu: 'قواعد، مضمون نویسی و انشاء (Grammar & Writing)',
  tarjuma: 'قرآنی قواعد، مطالعہ و عمومی سوالات (General & Revision)',
};

// Ordered chapter keyword rules per subject mapping questions accurately to `subject.units` indexes.
const UNIT_MATCHERS: Record<string, { key: string; re: RegExp }[]> = {
  cs: [
    // Unit 0: Computer Systems
    { key: '0', re: /\b(hci|usability|accessibility|affordance|user interface|ux|ui design|human[- ]computer|cpu|central processing|alu|control unit|register|cache memory|ram\b|rom\b|virtual memory|primary storage|secondary storage|ssd|hdd|hardware|operating system|system software|device driver|input device|output device|fetch[- ]decode|sdlc|waterfall|agile|prototype|feasibility|system development|embedded system)\b/i },
    // Unit 1: Computational Thinking & Algorithms
    { key: '1', re: /\b(computational thinking|decompos|abstract|pattern recognition|algorithm|flowchart|pseudocode|trace table|dry[- ]run|big[- ]?o|time complexity|space complexity|o\(1\)|o\(log n\)|o\(n\)|o\(n\^?2\)|binary search|linear search|bubble sort|merge sort|quick ?sort|stack|queue|lifo|fifo|linked list|tree\b|graph traversal|recursion|recursive|greedy|divide and conquer)\b/i },
    // Unit 2: Programming Fundamentals (C++, Python, OOP, SQL/DB)
    { key: '2', re: /\b(python|c\+\+|oop|object[- ]oriented|class\b|inheritance|polymorphism|encapsulat|constructor|destructor|pointer|reference|variable|data type|integer|float|string|boolean|list|tuple|dictionary|loop|for loop|while loop|function|parameter|return value|scope|sql|select |insert |update |delete |create table|primary key|foreign key|candidate key|1nf|2nf|3nf|normali[sz]|relational|erd|entity|tuple|cardinality|degree|acid|transaction|rollback|group by|having|where clause|join|boundary[- ]value|regression test|unit test|syntax error|logic error|runtime error|file handling|exception)\b/i },
    // Unit 3: Data and Analysis
    { key: '3', re: /\b(data analysis|data clean|missing value|outlier|sample bias|visuali[sz]|bar chart|line chart|scatter plot|histogram|dashboard|dataset|descriptive statistic|mean\b|median\b|mode\b|standard deviation|machine learning|supervised|unsupervised|overfitting|train.?test|training data|two.?s complement|binary\b|hexadecimal|octal|ascii|unicode|logic gate|boolean algebra|de morgan|truth table|and gate|or gate|xor|nand|nor|half adder|bit\b|byte|lossless|compression)\b/i },
    // Unit 4: Applications of Computer Science
    { key: '4', re: /\b(iot|internet of things|sensor|actuator|cloud computing|saas|paas|iaas|blockchain|distributed ledger|smart contract|neural network|deep learning|artificial intelligence|\bai\b|robotics|automation|smart home|edge computing|nlp|computer vision|big data)\b/i },
    // Unit 5: Impacts of Computing
    { key: '5', re: /\b(cybersecurity|cia triad|confidentiality|integrity|availability|encrypt|decrypt|aes|rsa|symmetric|asymmetric|public key|hash|sha[- ]?256|salt|two[- ]factor|2fa|authentication|phishing|malware|ransomware|sql injection|firewall|tls|ssl|https|vpn|peca|cyber ?crime|privacy|consent|data minimi|digital wellbeing|bias in ai|ethical|copyright|open source|digital divide)\b/i },
    // Unit 6: Digital Literacy
    { key: '6', re: /\b(digital literacy|research artefact|citation|cite source|plagiarism|credib|misinformation|fact[- ]check|search operator|search engine|academic integrity|evaluate source|primary source|bias|netiquette|digital footprint|creative commons)\b/i },
    // Unit 7: Entrepreneurship in Digital Age
    { key: '7', re: /\b(entrepreneur|mvp|minimum viable|startup|value proposition|business model|customer segment|revenue stream|pitch|pivot|hypothesis|market research|e[- ]commerce|freemium|monetiz|stakeholder|competitive advantage)\b/i },
  ],
  physics: [
    // Unit 0: Gravitation
    { key: '0', re: /\b(gravitat|newton.?s law of gravitation|escape velocity|orbital|geostationary|kepler|apparent weight|weightlessness|satellit|g = gm|gravitational potential|g_h|g_d)\b/i },
    // Unit 1: Statistical Mechanics and Thermodynamics
    { key: '1', re: /\b(thermodynam|statistical mechanics|carnot|entropy|isothermal|adiabatic|isobaric|isochoric|ideal gas|boyle|charles|kinetic theory|rms speed|internal energy|first law|second law|heat engine|kelvin|specific heat|latent heat|thermal expansion|molar heat)\b|ΔU = Q/i },
    // Unit 2: Simple Harmonic Motion
    { key: '2', re: /\b(shm|simple harmonic|pendulum|spring[- ]mass|hooke.?s law oscillation|restoring force|phase difference|angular frequency|ω²x|mean position|extreme position|damped oscillation|forced oscillation|mechanical resonance)\b/i },
    // Unit 3: Diffraction and Interference
    { key: '3', re: /\b(diffraction|interference|young.?s double|fringe|coherent|superposition|constructive|destructive|path difference|single slit|grating|bragg|polariz|polaris|malus|brewster|michelson|huygen|wave optics|double slit)\b/i },
    // Unit 4: Electric Potential and Capacitor
    { key: '4', re: /\b(electric potential|potential difference|equipotential|capacit|farad|dielectric|parallel[- ]plate|time constant|rc circuit|rc charging|coulomb|gauss|electric field|electrostatic|electric flux|volt per metre|potential gradient)\b/i },
    // Unit 5: Alternating Current
    { key: '5', re: /\b(alternating current|\bac\b|vrms|irms|r\.m\.s\.|sinusoidal ac|sinusoidal voltage|reactance|inductive|capacitive|impedance|rlc|phase angle|power factor|choke|transformer|step[- ]up|step[- ]down|eddy current|three[- ]phase|electromagnetic induction|faraday|lenz|motional emf|mutual induction|self induction|generator)\b/i },
    // Unit 6: Quantum Physics
    { key: '6', re: /\b(quantum|photon|planck|photoelectric|work function|threshold frequency|stopping potential|compton|de broglie|matter wave|wave[- ]particle|heisenberg|uncertainty principle|blackbody|wien|stefan[- ]boltzmann|pair production|annihilation|laser)\b/i },
    // Unit 7: Nuclear Physics
    { key: '7', re: /\b(nuclear|nucleus|isotope|radioactiv|half[- ]life|decay constant|alpha particle|beta[- ]minus|beta decay|gamma ray|mass defect|binding energy|fission|fusion|moderator|geiger|wilson cloud|quark|lepton|hadron|absorbed dose|gray|sievert|becquerel)\b/i },
    // Unit 8: Cosmology
    { key: '8', re: /\b(cosmology|big bang|hubble|redshift|doppler shift of galax|cosmic microwave|cmb|dark matter|dark energy|critical density|universe|stellar|supernova|black hole|luminosity distance)\b/i },
    // Unit 9: Earth's Climate
    { key: '9', re: /\b(climate|albedo|greenhouse|coriolis|solar constant|radiation balance|radiative|troposphere|carbon dioxide|global warming|ice core|weather vs climate|surface heat balance)\b/i },
    // Unit 10: Medical Imaging
    { key: '10', re: /\b(medical imag|x[- ]ray|ultrasound|sonography|piezoelectric|mri|magnetic resonance|ct scan|computed tomography|tomography|acoustic impedance|attenuation coefficient|tracer|pet scan|barium|radiography|duane[- ]hunt|x ray)\b/i },
    // Unit 11: Nature of Science: A Debate
    { key: '11', re: /\b(nature of science|scientific method|hypothesis|peer review|falsif|correlation.*causation|control group|paradigm|scientific model|ethics in science|reproducibility|pseudoscience)\b/i },
    // Cross-unit standard Physics (Current Electricity, Electromagnetism, Ray Optics, Electronics, Solids, Mechanics)
    { key: 'extra', re: /\b(ohm.?s law|kirchhoff|wheatstone|potentiometer|resistiv|drift|internal resistance|conventional current|lorentz|solenoid|galvanometer|ammeter|voltmeter|concave mirror|convex mirror|convex lens|concave lens|snell|critical angle|total internal reflection|prism|young.?s modulus|stress|strain|bulk modulus|transistor|rectifier|p[- ]n junction|zener|op[- ]amp|newton.?s|projectile|momentum|kinetic energy|si unit|si base|uncertainty|vernier|screw gauge|magnetic field|dip angle)\b/i },
  ],
  math: [
    // Unit 0: Functions and Graphs
    { key: '0', re: /\b(domain|range|composite function|f ∘ g|inverse function|one[- ]to[- ]one|onto|bijective|even function|odd function|piecewise|vertical line test|horizontal line test|graph shift|inside[- ]outside|quadratic function|vertex of parabola|logarithmic function|exponential function)\b/i },
    // Unit 1: Limit, Continuity and Derivative
    { key: '1', re: /\b(limit|lim\b|continuity|continuous|discontinu|l.?hopital|first principle|derivative|differenti|dy\/dx|f′\(|f'\(|power rule|product rule|quotient rule|chain rule|implicit|logarithmic differentiation|tangent|normal to curve|stationary point|critical point|maxima|minima|second derivative|inflection|maclaurin|taylor|rolle|mean value)\b|\bd\/dx\b/i },
    // Unit 2: Integration
    { key: '2', re: /\b(integr|antiderivative|indefinite|definite|by parts|ilate|liate|substitution|partial fraction|area under|fundamental theorem of calculus|average value of a function)\b|∫/i },
    // Unit 3: Differential Equations
    { key: '3', re: /\b(differential equation|ode|order of.*equation|degree of.*equation|separable|initial condition|boundary condition|general solution|particular solution|integrating factor|exponential growth|half[- ]life ode|dy\/dx =)\b/i },
    // Unit 4: Kinematics of Motion in a Straight Line
    { key: '4', re: /\b(kinematics|straight line|displacement|instantaneous velocity|acceleration|suvat|starts from rest|v = u \+ at|s = ut|v-t graph|velocity[- ]time|displacement[- ]time|rectilinear)\b/i },
    // Unit 5: Analytical Geometry
    { key: '5', re: /\b(analytical geometry|analytic geometry|distance formula|midpoint|section formula|centroid|slope of|gradient of line|point[- ]slope|slope[- ]intercept|two[- ]point form|normal form of line|parallel line|perpendicular line|angle between two lines|point[- ]line distance|parallel lines|area of triangle.*vertices|concurrent lines|homogeneous second degree|linear programming|feasible region|corner[- ]point|objective function)\b/i },
    // Unit 6: Conic Section
    { key: '6', re: /\b(conic|circle\b|radius|centre|parabola|ellipse|hyperbola|eccentricity|focus|foci|directrix|latus rectum|major axis|minor axis|transverse axis|conjugate|asymptote|b²\s*[−-]\s*4ac|tangent to circle|equation of circle|chord)\b/i },
    // Unit 7: Inverse Trigonometric Functions and Their Graphs
    { key: '7', re: /\b(?:inverse trig|arcsin|arccos|arctan|principal range|principal value|restricted domain)\b|\b(?:sin|cos|tan|cosec|sec|cot)⁻¹/i },
    // Unit 8: Solution of Trigonometric Equations
    { key: '8', re: /\b(trigonometric equation|general solution|periodicity|solve.*sin|solve.*cos|solve.*tan|cos 0|sin 30|sin²θ \+ cos²θ|double[- ]angle|half[- ]angle|magic hexagon|astc|sum[- ]to[- ]product|product[- ]to[- ]sum|reference angle)\b/i },
    // Unit 9: Numerical Methods
    { key: '9', re: /\b(numerical method|numerical analysis|bisection|newton[-– ]raphson|regula falsi|false position|secant method|trapezoidal|simpson|quadrature|iteration|tolerance|bracketing|root finding)\b/i },
    // Extra: Vectors, Matrices, Series & Probability
    { key: 'extra', re: /\b(vector|dot product|cross product|scalar triple|coplanar|orthogonal|unit vector|projection|determinant|matrix|matrices|cramer|arithmetic progression|geometric progression|binomial|permutation|combination|probability|bayes|mutually exclusive|independent events|discriminant|roots of)\b/i },
  ],
  pakstudies: [
    // Section 0: History of Pakistan (Ch 1-2)
    { key: '0', re: /\b(ideology|two[- ]nation|sir syed|aligarh|iqbal|allahabad|jinnah|quaid[- ]e[- ]azam|fourteen points|lucknow pact|khilafat|nehru report|lahore resolution|1940|cabinet mission|mountbatten|radcliffe|partition|refugee|initial problem|early statehood|1947|liaquat|bogra|ayub|yahya|bhutto|1971|dhaka|political development|simla|kashmir|princely state|state bank)\b/i },
    // Section 1: Geography of Pakistan (Ch 3-4)
    { key: '1', re: /\b(geography|physical feature|mountain|karakoram|k2|hindukush|himalaya|pass|khunjerab|khyber pass|bolan|lowari|plateau|potohar|indus plain|river|indus waters treaty|tarbela|mangla|barrage|canal|irrigation|karez|monsoon|climate|environmental hazard|flood|earthquake|waterlogging|salinity|forest|vegetation|juniper|mangrove|changa manga|deforestation|longest river|largest province|border|durand|coastline|makran)\b/i },
    // Section 2: Resources and Economic Development of Pakistan (Ch 5-6)
    { key: '2', re: /\b(mineral|sui gas|coal|thar|khewra|salt|copper|reko diq|gold|iron ore|power resource|energy|hydel|thermal|nuclear power|solar|wind energy|load[- ]shedding|cpec|gwadar|telecommunication|industry|industrial|textile|sugar mill|cement|cotton|wheat|rice|cash crop|agriculture|livestock|dairy|fish farming|fisheries|sustainable development|economic|trade|nfc award|gdp)\b/i },
    // Section 3: Cultural Diversity in Pakistan (Ch 7-8)
    { key: '3', re: /\b(cultural diversity|culture|heritage|mohenjo[- ]daro|taxila|harappa|gandhara|language|urdu|punjabi|sindhi|pashto|balochi|saraiki|hindko|national integration|social cohesion|minority|pluralism|festival|craft|tourism|recreation|tourist|kaghan|swat|hunza|skardu|ziarat|historical site|hafeez jalandhari|national anthem|census)\b/i },
    // Section 4: Constitution of Pakistan (Ch 9-10)
    { key: '4', re: /\b(constitution|objectives resolution|1949|1956|1962|1973|amendment|8th|13th|18th|article|parliament|national assembly|senate|upper house|lower house|prime minister|president|judiciary|supreme court|federal|provincial autonomy|council of common|islamic provisions|fundamental right|article 25[- ]?a|citizen|civic responsibility|rule of law|equality|one unit|state religion)\b/i },
    // Section 5: Pakistan and International Affairs (Ch 11-12)
    { key: '5', re: /\b(foreign policy|international affair|international organization|united nations|\bun\b|oic|saarc|eco\b|sco\b|china|saudi|turkey|iran|afghanistan|india|diplomacy|bilateral|security|peacekeeping|human rights|regional cooperation)\b/i },
  ],
  english: [
    // Units 0-14 matching 15 English lessons/poems/novel
    { key: '0', re: /\b(lingkuan|tu peng|cheng yu|snowstorm|gorge|bridge guard|little red scarf)\b/i },
    { key: '1', re: /\b(population explosion|population growth|birth rate|overpopulation|demographic)\b/i },
    { key: '2', re: /\b(income[- ]tax|mark twain|collector|assess|declaration of truth)\b/i },
    { key: '3', re: /\b(rubaiyat|omar khayyam|fitzgerald|moving finger|tavern|fleeting time)\b/i },
    { key: '4', re: /\b(the blanket|floyd dell|petey|granddad|dad|finest blanket|cut it in two|gonna be married)\b/i },
    { key: '5', re: /\b(stay hungry|stay foolish|steve jobs|stanford|calligraphy|connecting the dots)\b/i },
    { key: '6', re: /\b(tobacco|nicotine|smoking|cigarette|tar\b|cancer report)\b/i },
    { key: '7', re: /\b(the sea\b|james reeves|hungry dog|giant and grey|sea is a|rolling bones|rumbling)\b/i },
    { key: '8', re: /\b(harrow|churchill|winston|latin prose|mr\.?\s*somervell|english parsing|entrance exam)\b/i },
    { key: '9', re: /\b(new planet|catherine clark fox|pluto|eris|dwarf planet|kuiper belt|clyde tombaugh|solar system)\b/i },
    { key: '10', re: /\b(harvest hymn|betjeman|scythe|combine harvester|lord of the harvest|golden grain)\b/i },
    { key: '11', re: /\b(kaghan|tahir jahangir|saiful muluk|kunhar|shogran|naran|babusar)\b/i },
    { key: '12', re: /\b(after twenty years|o\.?\s*henry|jimmy wells|silky bob|big joe brady|patrolman|twenty years ago)\b/i },
    { key: '13', re: /\b(solitary reaper|wordsworth|highland lass|reaping and singing|melancholy strain|cuckoo[- ]bird|hebrides)\b/i },
    { key: '14', re: /\b(the pearl|steinbeck|kino|juana|coyotito|scorpion|la paz|pearl buyers|song of the family)\b/i },
    // Extra: Grammar, Composition, Writing, Précis, Comprehension & Vocabulary
    { key: 'extra', re: /\b(grammar|tense|passive voice|active voice|indirect speech|direct speech|narration|subjunctive|conditional|gerund|infinitive|participle|clause|phrase|conjunction|preposition|punctuation|semicolon|parallelism|dangling modifier|simile|metaphor|personification|alliteration|hyperbole|irony|oxymoron|essay|pr[ée]cis|letter to|application|formal letter|formal email|report writing|paragraph|topic sentence|thesis statement|comprehension|inference|antonym|synonym|idiom|phrasal verb|tag question)\b/i },
  ],
  urdu: [
    // Unit 1: Nazm / Hamd / Naat
    { key: '1', re: /(نظم|حمد|نعت|مرکزی خیال|بند کی تشریح|پابند نظم|آزاد نظم|نظمِ معرا|مرثیہ|قصیدہ|مثنوی|رباعی|شاعر کا پیغام)/i },
    // Unit 2: Ghazal
    { key: '2', re: /(غزل|مطلع|مقطع|قافیہ|ردیف|تخلص|اشعار کی تشریح|شعر کی تشریح|دیوان|میر تقی|غالب کے اشعار|فیض|فراق|ناصر کاظمی)/i },
    // Unit 3: Novel & Literary Terms
    { key: '3', re: /(ناول|افسانہ|کردار نگاری|پلاٹ|مکالمہ نگاری|نقطۂ نظر|ادبی اصطلاحات|تشبیہ|استعارہ|کنایہ|تلمیح|مجازِ مرسل|صنعتِ تضاد|مراعاۃ النظیر|علمِ بیان|علمِ بدیع)/i },
    // Unit 0: Nasr / Prose Lessons 1–10
    { key: '0', re: /(نثر|سبق|خلاصہ|سیاق و سباق|مصنف|سوانح|مکتوب|خطوطِ غالب|رپورتاژ|سفرنامہ|خاکہ|مضامینِ سرسید|محاسنِ کلام|پیراگراف کی تشریح)/i },
    // Extra: Urdu Grammar, Composition, Letters, Applications & Idioms
    { key: 'extra', re: /(قواعد|اسم|فعل|حرف|صفت|ضمیر|مترادف|متضاد|واحد|جمع|مذکر|مؤنث|محاورہ|محاورے|ضرب المثل|سابقہ|لاحقہ|مرکب|رموزِ اوقاف|سکتہ|وقفہ|ختمہ|معروف|مجہول|درخواست|مضمون|خط نویسی|روداد|مکالمہ|اصلاحِ جملات|جملہ|غلط فقرات)/i },
  ],
  tarjuma: [
    { key: '21', re: /(رموزِ اوقاف|علاماتِ وقف|وقفِ لازم|وقفِ مطلق|وقفِ جائز|لا پر وقف)/i },
    { key: '22', re: /(ترکیب|ترکیبیں|نحوی|اسمائے|ضمائر|حروفِ جر|فعلِ ماضی|فعلِ مضارع|جملہ اسمیہ|جملہ فعلیہ|مبتدأ|خبر|مضاف)/i },
    { key: '20', re: /(ماڈل پیپر|پرچہ کا خاکہ|سیکشن اے|نمبر تقسیم)/i },
    { key: '1', re: /(عمومی ہدایات|ہدایات برائے طلبہ)/i },
    { key: '2', re: /(حاصلِ مطالعہ|مقاصدِ تدریس)/i },
    { key: '3', re: /(سورۃ النساء|النساء|یتیموں کے حقوق)/i },
    { key: '4', re: /(سورۃ المائدہ|المائدہ|اوفوا بالعقود|حلال و حرام)/i },
    { key: '5', re: /(سورۃ النور|النور|استیذان|غضِ بصر|آیتِ نور)/i },
    { key: '6', re: /(سورۃ الاحزاب|الاحزاب|اسوۂ حسنہ|خاتم النبیین)/i },
    { key: '7', re: /(سورۃ محمد|سورہ محمد|القتال)/i },
    { key: '8', re: /(سورۃ الفتح|الفتح|صلح حدیبیہ|بیعتِ رضوان)/i },
    { key: '9', re: /(سورۃ الحجرات|الحجرات|تبین|تَبَیُّن|تحقیقِ خبر|غیبت|تجسس|بدگمانی)/i },
    { key: '10', re: /(سورۃ الحديد|سورۃ الحدید|الحدید|لوہا|انفاق فی سبیل اللہ)/i },
    { key: '11', re: /(سورۃ المجادلة|سورۃ المجادلہ|المجادلہ|خفیہ مشورہ|مجلس کے آداب)/i },
    { key: '12', re: /(سورۃ الحشر|الحشر|بنو نضیر|لَوْ اَنْزَلْنَا هٰذَا الْقُرْاٰنَ|اسمائے حسنیٰ)/i },
    { key: '13', re: /(سورۃ الممتحنة|سورۃ الممتحنہ|الممتحنہ|دوستی و دشمنی|ہجرت والی خواتین)/i },
    { key: '14', re: /(سورۃ الصف|الصف|بنیانٌ مرصوص|قول و فعل کی مطابقت)/i },
    { key: '15', re: /(سورۃ الجمعة|سورۃ الجمعہ|الجمعہ|نمازِ جمعہ|تلاوتِ آیات و تزکیہ)/i },
    { key: '16', re: /(سورۃ المنافقون|المنافقون|منافقین کی علامات)/i },
    { key: '17', re: /(سورۃ التغابن|التغابن|ہار جیت کا دن|مال و اولاد کی آزمائش)/i },
    { key: '18', re: /(سورۃ الطلاق|الطلاق|عدت|مخرج و رزق من حیث لا یحتسب)/i },
    { key: '19', re: /(سورۃ التحريم|سورۃ التحریم|التحریم|قُوا اَنْفُسَکُمْ وَ اَهْلِیْکُمْ نَارًا|توبۂ نصوح)/i },
    { key: '0', re: /(تلاوت و ترجمہ|آدابِ تلاوت|تلاوت کے آداب|وضو|تعوذ و تسمیہ)/i },
    { key: 'extra', re: /(لفظی معنی|بامحاورہ ترجمہ|سیاق و سباق|عدل و احسان|شکر و صبر|مشاورت|شوریٰ|اخلاقی تعلیم|قرآنی الفاظ)/i },
  ],
};

function cleanUnitTitle(t: string): string {
  return t.replace(/^\d+\.\s*/, '').trim();
}

function normTitle(t: string): string {
  return t
    .toLowerCase()
    .replace(/ة/g, 'ہ')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .trim();
}

export function getCanonicalChapterBuckets(subject: Subject): ChapterBucket[] {
  const buckets: ChapterBucket[] = subject.units.map((u, i) => ({
    key: String(i),
    index: i,
    title: u.title,
    shortTitle: cleanUnitTitle(u.title).slice(0, 36),
  }));
  if (EXTRA_LABEL[subject.id]) {
    buckets.push({
      key: 'extra',
      index: -1,
      title: EXTRA_LABEL[subject.id],
      shortTitle: EXTRA_LABEL[subject.id].split(' (')[0],
    });
  }
  return buckets;
}

export function resolveTextChapterKey(subject: Subject, rawText: string, explicitChapter?: string): string {
  const expLower = normTitle(explicitChapter ?? '');
  const rawLower = normTitle(rawText);

  // 1a. Exact explicit match against canonical unit title
  if (expLower) {
    for (let i = 0; i < subject.units.length; i++) {
      const uTitle = normTitle(cleanUnitTitle(subject.units[i].title));
      const fullTitle = normTitle(subject.units[i].title);
      if (expLower === uTitle || expLower === fullTitle) {
        return String(i);
      }
    }
    if (EXTRA_LABEL[subject.id] && (expLower.includes('cross-unit') || expLower.includes('extra'))) {
      return 'extra';
    }
  }

  // 1b. Direct "Section X" or "Unit title" mention in question/explicit prefix
  if (subject.id === 'pakstudies') {
    const secMatch = `${explicitChapter ?? ''} ${rawText}`.match(/\bSection\s+([1-6])\b/i);
    if (secMatch) {
      return String(Number(secMatch[1]) - 1);
    }
  }
  for (let i = 0; i < subject.units.length; i++) {
    const uTitle = normTitle(cleanUnitTitle(subject.units[i].title));
    if (uTitle.length > 4 && (expLower.includes(uTitle) || rawLower.includes(uTitle))) {
      return String(i);
    }
  }

  // 2. Deterministic keyword matcher rules on rawText first (avoids umbrella label collisions), then combined haystack
  const matchers = UNIT_MATCHERS[subject.id];
  if (matchers) {
    for (const rule of matchers) {
      if (rule.re.test(rawText)) return rule.key;
    }
    if (explicitChapter) {
      for (const rule of matchers) {
        if (rule.re.test(explicitChapter)) return rule.key;
      }
    }
  }

  // 3. Explicit cross-unit bucket when supported; otherwise safe Unit 0 fallback (never random modulo!)
  return EXTRA_LABEL[subject.id] ? 'extra' : '0';
}

export function resolveMcqChapterKey(subject: Subject, mcq: Mcq): string {
  return resolveTextChapterKey(
    subject,
    `${mcq.q} ${mcq.o[mcq.a] ?? ''} ${mcq.why ?? ''}`,
    mcq.confirmedChapter ?? mcq.chapter ?? mcq.topic,
  );
}

export function resolveGraphChapterKey(subject: Subject, graph: ChapterGraph): string {
  return resolveTextChapterKey(subject, `${graph.title} ${graph.subtitle}`, graph.chapter);
}

export function resolveSolvedChapterKey(subject: Subject, item: SolvedAnswer): string {
  return resolveTextChapterKey(subject, `${item.title} ${item.question}`, item.chapter);
}

export function buildSubjectChapterIndex(
  subject: Subject,
  graphs: ChapterGraph[],
  solved: SolvedAnswer[],
) {
  const buckets = getCanonicalChapterBuckets(subject);
  const byKey = new Map<
    string,
    {
      bucket: ChapterBucket;
      mcqs: Mcq[];
      shortQ: string[];
      longQ: string[];
      solved: SolvedAnswer[];
      graphs: ChapterGraph[];
    }
  >();

  for (const b of buckets) {
    byKey.set(b.key, { bucket: b, mcqs: [], shortQ: [], longQ: [], solved: [], graphs: [] });
  }
  const ensure = (k: string) => byKey.get(k) ?? byKey.get('0')!;

  for (const m of subject.mcqs) ensure(resolveMcqChapterKey(subject, m)).mcqs.push(m);
  for (const q of subject.shortQ) ensure(resolveTextChapterKey(subject, q)).shortQ.push(q);
  for (const q of subject.longQ) ensure(resolveTextChapterKey(subject, q)).longQ.push(q);
  for (const s of solved) ensure(resolveSolvedChapterKey(subject, s)).solved.push(s);
  for (const g of graphs) ensure(resolveGraphChapterKey(subject, g)).graphs.push(g);

  return { buckets, byKey };
}
