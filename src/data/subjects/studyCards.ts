import { X5_CARDS } from '../expansions/contentPack5';
import { SCALE25_CARDS } from '../expansions/expansion25Meta';

// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXTRA STARTER FLASHCARDS (appended to STARTER_DECK in study.ts)
// `subject` must match a subject `short` code: CS · PHY · MATH · ENG · PAK · اردو · قرآن
// (or ETH for the Ethics cards). The Review module de-duplicates by `front`.
// ═════════════════════════════════════════════════════════════════════════════
export interface ExtraCard { subject: string; front: string; back: string }
const c = (subject: string, front: string, back: string): ExtraCard => ({ subject, front, back });

export const EXTRA_CARDS: ExtraCard[] = [
  // ── Computer Science ──
  c('CS', 'Four parts of computational thinking?', 'Decomposition, pattern recognition, abstraction, algorithm design.'),
  c('CS', 'Flowchart symbol for a decision?', 'Diamond (with yes/no branches).'),
  c('CS', 'Syntax vs logic vs runtime error?', 'Syntax = broken language rules; runtime = crashes while running; logic = runs but gives wrong results.'),
  c('CS', 'RAM vs secondary storage?', 'RAM is fast and volatile (active data); secondary storage (SSD/HDD) keeps data without power.'),
  c('CS', 'What is a boundary test value?', 'A value at the edge of the allowed range, e.g. 0 and 100 for percentage marks.'),
  c('CS', 'Binary of decimal 13?', '1101 (8 + 4 + 1).'),
  c('CS', 'Define IoT.', 'Physical devices with sensors and connectivity that collect and exchange data over a network.'),
  c('CS', 'Cloud service models?', 'IaaS (infrastructure), PaaS (platform), SaaS (software) — rent progressively more finished layers.'),
  c('CS', 'What is machine learning?', 'Models that learn patterns from data to make predictions or decisions instead of following only hand-written rules.'),
  c('CS', 'What is phishing?', 'A deceptive message (email/SMS/site) that tricks you into revealing passwords or personal data.'),
  c('CS', 'What does 2FA add?', 'A second, different proof (e.g. a one-time code) on top of your password.'),
  c('CS', 'What is an MVP?', 'Minimum Viable Product — the smallest useful version used to learn from real users.'),
  c('CS', 'CRAAP test stands for?', 'Currency, Relevance, Authority, Accuracy, Purpose — for judging sources.'),
  c('CS', '3-2-1 backup rule?', '3 copies, on 2 different media, with 1 stored offsite/offline.'),

  // ── Physics ──
  c('PHY', 'Newton’s law of gravitation?', 'F = Gm₁m₂/r² — attractive, along the line joining the masses.'),
  c('PHY', 'Orbital speed (circular)?', 'v = √(GM/r).'),
  c('PHY', 'Escape velocity formula?', 'v = √(2GM/R) (≈ 11.2 km/s for Earth).'),
  c('PHY', 'SHM defining condition?', 'Acceleration ∝ displacement and directed toward equilibrium (a = −ω²x).'),
  c('PHY', 'Period of spring–mass system?', 'T = 2π√(m/k).'),
  c('PHY', 'Period of simple pendulum?', 'T = 2π√(L/g) for small angles.'),
  c('PHY', 'Double-slit fringe spacing?', 'Δy = λL/d.'),
  c('PHY', 'Diffraction grating condition?', 'd sin θ = nλ.'),
  c('PHY', 'Capacitance & energy stored?', 'C = Q/V; U = ½CV² = ½QV = Q²/2C.'),
  c('PHY', 'Capacitors: series vs parallel?', 'Series: 1/C = Σ1/Cᵢ. Parallel: C = ΣCᵢ.'),
  c('PHY', 'r.m.s. value of AC?', 'V_rms = V₀/√2 ≈ 0.707 V₀; I_rms = I₀/√2.'),
  c('PHY', 'LC resonance frequency?', 'f₀ = 1/(2π√(LC)); at resonance X_L = X_C.'),
  c('PHY', 'Photoelectric equation?', 'KE_max = hf − φ.'),
  c('PHY', 'de Broglie wavelength?', 'λ = h/p = h/(mv).'),
  c('PHY', 'Half-life relation?', 'T½ = 0.693/λ; N = N₀e^(−λt).'),
  c('PHY', 'Hubble’s law?', 'v = H₀d — galaxies recede at speeds proportional to their distance.'),
  c('PHY', 'First law of thermodynamics?', 'ΔU = Q − W (heat in minus work done by the system).'),

  // ── Mathematics ──
  c('MATH', 'd/dx of xⁿ?', 'n·xⁿ⁻¹.'),
  c('MATH', 'Product rule?', '(uv)′ = u′v + uv′.'),
  c('MATH', 'Quotient rule?', '(u/v)′ = (u′v − uv′)/v².'),
  c('MATH', 'Chain rule?', 'dy/dx = dy/du · du/dx.'),
  c('MATH', '∫xⁿ dx (n ≠ −1)?', 'xⁿ⁺¹/(n + 1) + C.'),
  c('MATH', '∫ 1/x dx?', 'ln|x| + C.'),
  c('MATH', 'lim sin x / x as x → 0?', '1.'),
  c('MATH', 'Eccentricities of conics?', 'Circle 0 · ellipse <1 · parabola 1 · hyperbola >1.'),
  c('MATH', 'Circle equation?', '(x − h)² + (y − k)² = r².'),
  c('MATH', 'Parabola y² = 4ax: focus & directrix?', 'Focus (a, 0); directrix x = −a.'),
  c('MATH', 'Principal range of sin⁻¹, cos⁻¹, tan⁻¹?', '[−π/2, π/2]; [0, π]; (−π/2, π/2).'),
  c('MATH', 'Newton–Raphson formula?', 'xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ).'),
  c('MATH', 'SUVAT equations?', 'v = u + at; s = ut + ½at²; v² = u² + 2as.'),
  c('MATH', 'Separable DE steps?', 'Separate variables → integrate both sides → add C → apply initial condition.'),

  // ── English ──
  c('ENG', 'Who wrote ‘After Twenty Years’ and what is its twist?', 'O. Henry; the policeman is Bob’s old friend Jimmy, who has Bob (a wanted man) arrested by another officer.'),
  c('ENG', 'What are the central symbols in ‘The Pearl’?', 'The pearl (hope → greed → destruction), the scorpion (danger), the sea (nature’s indifference), the family ‘song’.'),
  c('ENG', 'What is a quatrain?', 'A four-line stanza; the Rubaiyat uses rhymed quatrains (usually AABA).'),
  c('ENG', 'Simile vs metaphor?', 'Simile compares using ‘like/as’; metaphor states one thing is another.'),
  c('ENG', 'Passive voice formula?', 'Object + be (in the tense) + past participle (+ by agent).'),
  c('ENG', 'Reported speech: tense shift?', 'Present → past (is → was), will → would, can → could, here → there, now → then.'),
  c('ENG', 'Second conditional?', 'If + past simple, would + base verb (unreal present): “If I were you, I would study.”'),
  c('ENG', 'Alliteration?', 'Repeating the same initial consonant sound: ‘wild waves wash’.'),
  c('ENG', 'Parts of a formal report?', 'Title, introduction, findings, conclusion, recommendations.'),
  c('ENG', 'Three stories in Steve Jobs’ Stanford speech?', 'Connecting the dots, love and loss, and death.'),
  c('ENG', 'Who wrote ‘The Solitary Reaper’?', 'William Wordsworth — about a Highland girl’s song heard while she reaps alone.'),
  c('ENG', 'Present perfect vs simple past?', 'Present perfect links past to now (I have finished); simple past is a finished time (I finished yesterday).'),

  // ── Pakistan Studies ──
  c('PAK', 'Pakistan Resolution: date, place, mover?', '23 March 1940, Minto Park Lahore; moved by A. K. Fazlul Huq.'),
  c('PAK', 'Allahabad Address 1930?', 'Allama Iqbal’s presidential address to the Muslim League proposing a Muslim state in the north-west of India.'),
  c('PAK', 'Quaid’s Fourteen Points?', 'Jinnah’s 1929 constitutional demands protecting Muslim political rights.'),
  c('PAK', 'Objectives Resolution?', '12 March 1949; moved by Liaquat Ali Khan; later made a preamble/substantive part of the constitution.'),
  c('PAK', 'Pakistan’s three constitutions?', '1956, 1962 and 1973 (current; enforced 14 Aug 1973).'),
  c('PAK', '18th Amendment (2010)?', 'Greater provincial autonomy; abolished the Concurrent List.'),
  c('PAK', 'Indus Waters Treaty?', '1960 treaty (World Bank mediated) dividing the eastern rivers to India and western rivers to Pakistan.'),
  c('PAK', 'Tarbela vs Mangla dams?', 'Tarbela on the Indus (KP); Mangla on the Jhelum (AJK).'),
  c('PAK', 'K2 facts?', '8,611 m; second-highest mountain on Earth; Karakoram range.'),
  c('PAK', 'Pakistan’s provinces & capitals?', 'Punjab–Lahore, Sindh–Karachi, KP–Peshawar, Balochistan–Quetta; federal capital Islamabad.'),
  c('PAK', 'Simla Agreement?', '1972 agreement between Z. A. Bhutto and Indira Gandhi after the 1971 war.'),
  c('PAK', 'Important national days?', '23 Mar Pakistan Day · 14 Aug Independence · 6 Sep Defence · 9 Nov Iqbal · 25 Dec Quaid.'),

  // ── Urdu ──
  c('اردو', 'مطلع کیا ہے؟', 'غزل کا پہلا شعر جس کے دونوں مصرعوں میں قافیہ و ردیف ہوتے ہیں۔'),
  c('اردو', 'مقطع کیا ہے؟', 'غزل کا آخری شعر جس میں شاعر اپنا تخلص استعمال کرتا ہے۔'),
  c('اردو', 'قافیہ اور ردیف میں فرق؟', 'قافیہ ہم آواز الفاظ؛ ردیف قافیے کے بعد دہرائے جانے والے مکمل الفاظ۔'),
  c('اردو', 'اسم کی تعریف؟', 'کسی شخص، جگہ، چیز یا صفت کا نام۔'),
  c('اردو', 'فعل کی تعریف؟', 'ایسا لفظ جو کسی کام کے ہونے یا کرنے کو ظاہر کرے۔'),
  c('اردو', 'علامہ اقبال کا لقب؟', 'شاعرِ مشرق اور حکیم الامت۔'),
  c('اردو', 'غالب کا اصل نام؟', 'مرزا اسد اللہ خان۔'),
  c('اردو', 'رموزِ اوقاف کی چند علامات؟', 'ختمہ (۔)، سوالیہ (؟)، تعجبیہ (!)، وقفہ (،)، سکتہ (؛)۔'),

  // ── Tarjuma-tul-Quran ──
  c('قرآن', 'قرآن میں سورتوں اور پاروں کی تعداد؟', '114 سورتیں اور 30 پارے۔'),
  c('قرآن', 'پہلی وحی کس سورت کی؟', 'سورۃ العلق کی ابتدائی آیات (غارِ حرا)۔'),
  c('قرآن', 'سورۃ النساء: نوعیت و آیات؟', 'مدنی، 176 آیات؛ عورتوں، یتیموں، وراثت اور خاندانی حقوق۔'),
  c('قرآن', 'سورۃ المائدہ: نوعیت و آیات؟', 'مدنی، 120 آیات؛ عہد و پیمان، حلال و حرام اور عدل۔'),
  c('قرآن', 'سورۃ النور: نوعیت و آیات؟', 'مدنی، 64 آیات؛ حیا، پاکیزہ معاشرت اور تہمت سے بچاؤ۔'),
  c('قرآن', 'سورۃ الاحزاب کا پس منظر؟', 'غزوۂ احزاب/خندق اور نبی ﷺ کی اطاعت کے احکام۔'),
  c('قرآن', 'سورۃ الفتح کا پس منظر؟', 'صلحِ حدیبیہ کے بعد کھلی فتح کی بشارت۔'),
  c('قرآن', 'سورۃ الحجرات کے آداب؟', 'بڑوں کا ادب، خبر کی تصدیق، غیبت و بدگمانی سے بچنا، اخوت اور تقویٰ۔'),
  c('قرآن', 'سورۃ الجمعہ کا بنیادی حکم؟', 'جمعہ کی اذان پر خرید و فروخت چھوڑ کر ذکرِ الٰہی کی طرف جانا۔'),
  c('قرآن', 'سورۃ المنافقون کا موضوع؟', 'منافقین کی علامات اور مال و اولاد کے سبب ذکرِ الٰہی سے غفلت سے تنبیہ۔'),

  // ── Ethics (extra) ──
  c('ETH', 'Deontology in one line?', 'Actions are right or wrong by duties and rules, regardless of consequences.'),
  c('ETH', 'What is amanah?', 'Trust — safeguarding what has been entrusted to you (money, secrets, responsibility).'),
  c('ETH', 'What is a conflict of interest?', 'When personal gain could influence a duty you owe to others.'),
  c('ETH', 'Whistleblowing?', 'Reporting wrongdoing to protect others, usually at personal risk.'),
];
EXTRA_CARDS.push(...X5_CARDS.filter(x => !EXTRA_CARDS.some(y => y.front.toLowerCase() === x.front.toLowerCase())));
EXTRA_CARDS.push(...SCALE25_CARDS.filter(x => !EXTRA_CARDS.some(y => y.front.toLowerCase() === x.front.toLowerCase())));
