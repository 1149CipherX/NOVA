// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · v11.49 EXPANSION PACK — Multi-Section Knowledge, Study & Reference
// Rich additive, deduplicated content across Books, Careers, Timelines, Facts,
// Quotes, Riddles, GK, Cyber & Psychology, Faith, Ethics, World Atlas,
// Formulas, Writing, Urdu Dictionary, and Worked Answers.
// ═════════════════════════════════════════════════════════════════════════════
import type { Book } from '../knowledge/books';
import type { Career } from '../knowledge/careers';
import type { Ev } from '../knowledge/timeline';
import type { Fact, Quote } from '../knowledge/dailyInspire';
import type { Riddle } from '../knowledge/riddles';
import type { GkCapital, GkEntry, GkMcq } from '../knowledge/generalKnowledge';
import type { PsychItem } from '../knowledge/knowledge';
import type { HalalItem } from '../knowledge/faith';
import type { WorldPlace } from '../knowledge/worldMap';
import type { WorldFlagSpec, WorldNatureEntry } from '../knowledge/worldFlags';
import type { FormulaTechnique } from '../subjects/formulaLearning';
import type { WTemplate } from '../knowledge/writing';
import type { VedicTrick } from '../subjects/learn';
import type { UrduWord } from '../knowledge/toolsData';
import type { SolvedAnswer } from '../subjects/solvedAnswers';

// ── 1. Books (+10) ───────────────────────────────────────────────────────────
export const X6_BOOKS: Book[] = [
  {
    id: 'godel-escher-bach',
    title: 'Gödel, Escher, Bach',
    author: 'Douglas Hofstadter',
    year: 1979,
    cat: 'Computing & Tech',
    level: 'Deep',
    blurb: 'An exploration of recursion, formal systems, symmetry and how meaning emerges from rules.',
    summary: 'Connecting mathematical logic (Kurt Gödel), visual tessellations (M. C. Escher), and fugues (J. S. Bach), Hofstadter shows how self-reference and layered symbols turn simple formal rules into surprisingly rich computation and thought.',
    ideas: ['Recursion and self-reference create expressiveness in logic and code.', 'Formal systems balance syntax rules with semantic meaning.', 'Levels of abstraction let hardware gates act as programs.'],
    takeaway: 'Trace one recursive function (like factorial or binary search) step-by-step on paper.',
    fit: 'Deepens CS logic, recursion intuition, and formal mathematical proofs.',
  },
  {
    id: 'sicp-cs',
    title: 'Structure and Interpretation of Computer Programs',
    author: 'Harold Abelson & Gerald Jay Sussman',
    year: 1985,
    cat: 'Computing & Tech',
    level: 'Deep',
    blurb: 'Classic text on abstraction, modularity and controlling software complexity.',
    summary: 'Teaches programming not as memorising syntax for one language, but as a craft of building abstractions: combining simple primitives, composing procedures, framing data barriers and interpreting languages.',
    ideas: ['Good abstractions hide messy details behind simple contracts.', 'Wishful thinking: design callers assuming helpers already exist.', 'Data and procedures are deeply interchangeable.'],
    takeaway: 'Refactor one repeated calculation into a reusable helper function with clear inputs.',
    fit: 'Supports OOP, procedural design, and problem-solving in Python & C++.',
    free: 'mitpress.mit.edu / SICP web edition',
  },
  {
    id: 'calculus-made-easy',
    title: 'Calculus Made Easy',
    author: 'Silvanus P. Thompson',
    year: 1910,
    cat: 'Science & Math',
    level: 'Easy',
    blurb: 'Demystifies derivatives and integrals as tiny steps of change and summed slices.',
    summary: 'Originally written to cut through intimidating textbook jargon, Thompson explains dx as “a tiny bit of x” and ∫ as “the sum of all tiny pieces,” turning differentiation rules and simple integration into common sense.',
    ideas: ['dy/dx simply measures rate of change per unit step.', 'Higher derivatives measure curvature and acceleration.', 'Integration reverses differentiation to accumulate area or distance.'],
    takeaway: 'Draw the tangent slope of y = x² at x = 1, 2, 3 to feel why the derivative is 2x.',
    fit: 'Directly supports HSSC-II Mathematics Chapters 2 & 3 (Differentiation & Integration).',
    free: 'Project Gutenberg / calculusmadeeasy.org',
  },
  {
    id: 'brief-answers-big-questions',
    title: 'Brief Answers to the Big Questions',
    author: 'Stephen Hawking',
    year: 2018,
    cat: 'Science & Math',
    level: 'Easy',
    blurb: 'Clear reflections on gravity, black holes, cosmology and the future of science.',
    summary: 'Hawking addresses fundamental questions—how gravity shapes the cosmos, what time dilation implies, how black holes radiate energy, and why scientific literacy matters for society and young students.',
    ideas: ['Physical laws remain consistent across scales yet reveal surprises.', 'Curiosity about fundamental questions drives technological breakthroughs.', 'Science communicates best when clarity outweighs jargon.'],
    takeaway: 'Write a 3-sentence plain-language explanation of escape velocity or nuclear binding.',
    fit: 'Broadens Modern Physics & Astronomy context cleanly alongside board topics.',
  },
  {
    id: 'bang-e-dara',
    title: 'Bang-e-Dara (Call of the Marching Bell)',
    author: 'Allama Muhammad Iqbal',
    year: 1924,
    cat: 'Literature',
    level: 'Medium',
    blurb: 'Iqbal’s landmark Urdu poetry collection exploring youth, selfhood (khudi) and purpose.',
    summary: 'Spanning poems for children, historical reflections, Tarana-e-Milli, Shikwa and Jawab-e-Shikwa summaries in verse, this foundational Urdu classic urges self-discovery, purposeful action and ethical awakening.',
    ideas: ['Khudi (selfhood) develops through discipline and high purpose.', 'History teaches nations to renew intellectual effort.', 'Poetry can unify beauty of metre (behr) with civic vision.'],
    takeaway: 'Read Lab Pe Aati Hai Dua or Shikwa with notes on radif, qafiya and central theme.',
    fit: 'Essential cultural and literary enrichment for Urdu & Pakistan Studies.',
    free: 'Iqbal Academy / Rekhta public archives',
  },
  {
    id: 'musaddas-e-hali',
    title: 'Musaddas-e-Hali (Madd-o-Jazr-e-Islam)',
    author: 'Maulana Altaf Hussain Hali',
    year: 1879,
    cat: 'Society & History',
    level: 'Medium',
    blurb: 'Six-line stanza Urdu classic reflecting on knowledge, moral decline and revival.',
    summary: 'Commissioned on the encouragement of Sir Syed Ahmad Khan, Hali contrasts the heights of early Islamic scholarship with stagnation caused by neglecting science, ethics and education—sparking reform across South Asia.',
    ideas: ['Honest self-critique precedes genuine educational reform.', 'Character and scientific learning rise or fall together.', 'Simple direct Urdu prose and poetry reach ordinary readers.'],
    takeaway: 'Connect Hali’s message to the Aligarh educational movement in Pakistan Studies.',
    fit: 'Strengthens Urdu literature context and Pakistan Movement history.',
    free: 'Public domain Urdu archives',
  },
  {
    id: 'elements-of-style',
    title: 'The Elements of Style',
    author: 'William Strunk Jr. & E. B. White',
    year: 1959,
    cat: 'Learning & Study',
    level: 'Easy',
    blurb: 'Compact timeless manual on clear English grammar, active verbs and omitting clutter.',
    summary: 'In fewer than a hundred crisp pages, Strunk and White teach writers to use definite concrete language, prefer active voice over limp passives, keep parallel ideas parallel and remove needless words.',
    ideas: ['Omit needless words so every sentence carries weight.', 'Use active voice and specific nouns over vague modifiers.', 'Keep coordinate elements in parallel grammatical form.'],
    takeaway: 'Take any essay paragraph you wrote and cut 15% of its filler words without losing meaning.',
    fit: 'Direct boost for HSSC-II English essays, précis, reports and correction exercises.',
  },
  {
    id: 'show-your-work',
    title: 'Show Your Work!',
    author: 'Austin Kleon',
    year: 2014,
    cat: 'Mindset & Habits',
    level: 'Easy',
    blurb: 'Share learning notes, experiments and progress openly rather than waiting for perfection.',
    summary: 'Kleon argues that students and builders grow faster when they treat learning as an open process: document small daily breakthroughs, teach one helpful tip you just discovered and keep a neat portfolio of projects.',
    ideas: ['Sharing small daily notes builds clarity and accountability.', 'Teaching beginners what you recently learned cements memory.', 'A consistent portfolio speaks louder than empty claims.'],
    takeaway: 'Keep one tidy folder of your Python programs, formula sheets and solved derivations.',
    fit: 'Encourages project documentation and teaching-to-learn study habits.',
  },
  {
    id: 'ihya-knowledge',
    title: 'Book of Knowledge (Ihya Ulum al-Din)',
    author: 'Imam Abu Hamid al-Ghazali',
    year: 1097,
    cat: 'Faith & Philosophy',
    level: 'Deep',
    blurb: 'Classical treatise on sincerity of intention, teacher-student etiquette and useful learning.',
    summary: 'Opening his monumental Ihya, Imam al-Ghazali outlines why seeking knowledge is elevated in Islam, the shared responsibilities of students and teachers, and how sincere intention purifies intellect and conduct.',
    ideas: ['Knowledge is honourable when paired with humility and good character.', 'Sincere intention protects study from arrogance and show.', 'Distinguish essential core duties from vain arguments.'],
    takeaway: 'Pause before each study block to renew a calm, beneficial purpose.',
    fit: 'Deepens Tarjuma & Islamic ethics themes around adab and ilm.',
    free: 'Classical translations archive',
  },
  {
    id: 'moonwalking-with-einstein',
    title: 'Moonwalking with Einstein',
    author: 'Joshua Foer',
    year: 2011,
    cat: 'Learning & Study',
    level: 'Medium',
    blurb: 'How deliberate spatial imagery and retrieval turn ordinary memory into structured recall.',
    summary: 'Journalist Joshua Foer investigates memory champions and cognitive scientists, learning that top recall relies not on innate genius but on vivid mental hooks, spaced review and attaching unfamiliar facts to familiar routes.',
    ideas: ['Visual and spatial stories stick far better than bare lists.', 'Meaningful associations beat brute repetition.', 'Deliberate practice pushes past effortless plateaus.'],
    takeaway: 'Link five tough physics constants to rooms along your walk from home to college.',
    fit: 'Pairs with NOVA’s Formula Memory Tricks and SRS Flashcards.',
  },
];

// ── 2. Careers (+8) ──────────────────────────────────────────────────────────
export const X6_CAREERS: Career[] = [
  {
    id: 'sre',
    title: 'Site Reliability Engineer (SRE)',
    tags: ['build', 'secure', 'data'],
    what: 'Keep production web services, databases and APIs fast, observable and resilient through automation and fault testing.',
    skills: ['Linux internals & networking', 'Scripting (Python / Bash)', 'Monitoring metrics & logs', 'Incident post-mortems'],
    path: ['BS CS / SE', 'Linux & scripting practice', 'Build automated health checks & CI', 'Junior Cloud / SRE internship'],
    prepNow: ['Learn TCP/IP ports, DNS & HTTP status codes', 'Practise shell pipelines and Python automation'],
    tests: ['NET', 'FAST Entry', 'NTS NAT'],
  },
  {
    id: 'biomed-eng',
    title: 'Biomedical & Medical Device Engineer',
    tags: ['hardware', 'research', 'people'],
    what: 'Design, calibrate and maintain diagnostic sensors, imaging machines and assistive electronics for hospitals.',
    skills: ['Electronics & Physics (AC, EM, optics)', 'Embedded microcontrollers', 'Signal filtering', 'Safety compliance'],
    path: ['BE/BS Biomedical or Electrical Eng.', 'Hospital instrumentation internship', 'R&D or clinical engineering role'],
    prepNow: ['Master Physics electromagnetism, waves and semiconductor basics', 'Document small Arduino/sensor builds carefully'],
    tests: ['NET (NUST)', 'ECAT', 'NED Test'],
  },
  {
    id: 'data-eng',
    title: 'Data Pipeline & Analytics Engineer',
    tags: ['data', 'build'],
    what: 'Design reliable ETL pipelines, normalised warehouses and clean datasets so analysts and models never read garbage.',
    skills: ['SQL & schema normalisation', 'Python data processing', 'Data validation & quality checks', 'Distributed storage basics'],
    path: ['BS CS / Data Science', 'Strong SQL + Python projects', 'Open dataset cleaning portfolio', 'Data engineering role'],
    prepNow: ['Nail 1NF–3NF normalisation and SQL JOIN/GROUP BY queries', 'Build clean CSV-to-SQLite summary scripts in Python'],
    tests: ['NET', 'FAST Entry', 'IBA / LUMS LCAT'],
  },
  {
    id: 'network-arch',
    title: 'Network & Telecom Engineer',
    tags: ['hardware', 'secure', 'build'],
    what: 'Architect fibre backbones, campus LANs, wireless links and routing security across ISPs and enterprises.',
    skills: ['Subnetting & IPv4/IPv6', 'Switching, VLANs & BGP/OSPF routing', 'Fibre optics & wireless Physics', 'Firewall hardening'],
    path: ['BS CS / Telecom / Electrical', 'Lab routing/switching practice', 'CCNA / industry certifications', 'Network Ops / Architecture'],
    prepNow: ['Practise binary-to-decimal subnet masks until automatic', 'Study OSI/TCP-IP layers cleanly'],
    tests: ['NET', 'ECAT', 'COMSATS NAT'],
  },
  {
    id: 'mlops-eng',
    title: 'Machine Learning Systems Engineer',
    tags: ['build', 'data', 'research'],
    what: 'Package trained AI/ML models into reproducible APIs, track dataset drift and optimise latency and cost.',
    skills: ['Linear algebra & probability', 'Python packaging & APIs', 'Evaluation benchmarks & reproducibility', 'Hardware acceleration basics'],
    path: ['BS CS / AI / Data Science', 'Calculus + Linear Algebra mastery', 'Deploy small end-to-end model project', 'MLOps / AI Engineer'],
    prepNow: ['Connect HSSC-II vectors, matrices and derivatives to gradient descent', 'Learn clean Python functions and testing'],
    tests: ['NET', 'FAST Entry', 'GIKI Test'],
  },
  {
    id: 'digital-forensics',
    title: 'Digital Forensics & Incident Responder',
    tags: ['secure', 'research'],
    what: 'Preserve digital evidence, inspect system logs, trace intrusions and prepare verified forensic reports.',
    skills: ['Chain-of-custody & cryptographic hashing', 'File systems & volatile memory', 'Network packet analysis', 'Cyber laws (PECA) & clear reporting'],
    path: ['BS Cyber Security / CS', 'Capture-the-Flag (DFIR) labs', 'CERT / SOC analyst track', 'Forensics Specialist'],
    prepNow: ['Understand SHA-256 integrity vs encryption confidentiality', 'Practise factual, non-speculative technical writing'],
    tests: ['NET', 'AIR University CBT', 'FAST Entry'],
  },
  {
    id: 'edtech-designer',
    title: 'Educational Technology & Learning Engineer',
    tags: ['design', 'people', 'build'],
    what: 'Combine curriculum science, UI design and interactive software to help millions of students learn clearly.',
    skills: ['UI/UX accessibility', 'Curriculum decomposition', 'Frontend & interactive visualisations', 'Assessment design'],
    path: ['BS CS / Cognitive & Education Tech', 'Build small study apps or visualizers', 'EdTech product or research studio'],
    prepNow: ['Study spacing effect, retrieval practice and clear UX writing', 'Build interactive quiz or formula helper pages'],
    tests: ['LCAT', 'NET', 'PU / ITU Test'],
  },
  {
    id: 'systems-analyst',
    title: 'Enterprise Systems & Product Analyst',
    tags: ['business', 'people', 'data'],
    what: 'Translate real organisational workflows into clear database schemas, software requirements and rollout plans.',
    skills: ['Requirement interviews & BPMN', 'SQL reporting & KPI metrics', 'Stakeholder communication', 'SDLC testing cycles'],
    path: ['BS CS / Software Eng. / Business & IT', 'Campus club/ERP workflow projects', 'Business / Systems Analyst'],
    prepNow: ['Master CS SDLC stages and Entity-Relationship Diagrams', 'Practise concise report writing in English Lab'],
    tests: ['IBA Test', 'LCAT', 'FAST / COMSATS'],
  },
];

// ── 3. Timeline Events (+16) ─────────────────────────────────────────────────
export const X6_EVENTS: Ev[] = [
  { y: 1906, when: '1 Oct 1906', t: 'Simla Deputation', d: 'Muslim leaders led by Aga Khan III presented separate-electorate demands to Viceroy Minto.', track: 'Pakistan Movement' },
  { y: 1906, when: '30 Dec 1906', t: 'All-India Muslim League founded', d: 'Established in Dhaka to safeguard Muslim political rights across British India.', track: 'Pakistan Movement' },
  { y: 1929, when: 'Mar 1929', t: 'Fourteen Points of Quaid-e-Azam', d: 'Muhammad Ali Jinnah articulated constitutional safeguards in response to the Nehru Report.', track: 'Pakistan Movement' },
  { y: 1933, when: '28 Jan 1933', t: 'Name “Pakistan” coined', d: 'Chaudhry Rehmat Ali published the pamphlet Now or Never in Cambridge proposing the name Pakistan.', track: 'Pakistan Movement' },
  { y: 1948, when: '1 Jul 1948', t: 'State Bank of Pakistan inaugurated', d: 'Quaid-e-Azam inaugurated Pakistan’s central bank in Karachi, stressing equitable economics.', track: 'State & Constitution' },
  { y: 1960, when: '19 Sep 1960', t: 'Indus Waters Treaty signed', d: 'Brokered in Karachi by the World Bank allocating Indus, Jhelum and Chenab to Pakistan.', track: 'State & Constitution' },
  { y: 2010, when: 'Apr 2010', t: '18th Constitutional Amendment', d: 'Restored parliamentary balance and devolved significant administrative subjects to the provinces.', track: 'State & Constitution' },
  { y: 2018, when: 'May 2018', t: '25th Constitutional Amendment', d: 'Constitutionally integrated the former FATA districts into Khyber Pakhtunkhwa.', track: 'State & Constitution' },
  { y: 1021, when: '1021 CE', t: 'Ibn al-Haytham’s Book of Optics', d: 'Kitab al-Manazir established experimental verification in optics and vision.', track: 'Science & Computing' },
  { y: 1687, when: '1687', t: 'Newton’s Principia published', d: 'Unified terrestrial motion and universal gravitation using laws of motion and calculus.', track: 'Science & Computing' },
  { y: 1865, when: '1865', t: 'Maxwell’s electromagnetic equations', d: 'James Clerk Maxwell unified electricity and magnetism and showed light is an EM wave.', track: 'Science & Computing' },
  { y: 1897, when: '1897', t: 'Discovery of the electron', d: 'J. J. Thomson measured charge-to-mass ratio of cathode rays, proving subatomic particles exist.', track: 'Science & Computing' },
  { y: 1952, when: '1952', t: 'First compiler (Grace Hopper)', d: 'Grace Hopper built A-0, turning symbolic instructions into machine code automatically.', track: 'Science & Computing' },
  { y: 636, when: '636 CE', t: 'Battle of al-Qadisiyyah', d: 'Decisive early Muslim victory under Sa‘d ibn Abi Waqqas opening Iraq during Umar (RA)’s caliphate.', track: 'Islamic History' },
  { y: 859, when: '859 CE', t: 'Al-Qarawiyyin founded in Fez', d: 'Founded by Fatima al-Fihri; recognised as one of the oldest continuously operating universities.', track: 'Islamic History' },
  { y: 1187, when: '1187 CE', t: 'Salahuddin recovers Jerusalem', d: 'Following Hattin, Salahuddin Ayyubi entered Jerusalem peacefully and protected civilians.', track: 'Islamic History' },
];

// ── 4. Daily Inspire — Facts (+24) & Quotes (+14) ───────────────────────────
export const X6_FACTS: Fact[] = [
  { id: 'xf6-1', topic: 'Space', text: 'Light takes about 8 minutes and 20 seconds to travel the ~150 million km from the Sun to Earth.' },
  { id: 'xf6-2', topic: 'Computing', text: 'In IEEE-754 floating point arithmetic, 0.1 + 0.2 does not equal 0.3 exactly because neither 0.1 nor 0.2 has a finite binary fraction.' },
  { id: 'xf6-3', topic: 'Science', text: 'Diamond and graphite are both pure carbon atoms; only the crystal bonding geometry differs completely.' },
  { id: 'xf6-4', topic: 'Math', text: 'Euclid proved around 300 BCE that there are infinitely many prime numbers by showing any finite list misses N = p₁p₂…pₙ + 1.' },
  { id: 'xf6-5', topic: 'Body & Mind', text: 'Consolidation of daytime memories into long-term neocortical storage occurs heavily during deep slow-wave and REM sleep.' },
  { id: 'xf6-6', topic: 'Nature', text: 'Mangrove roots filter out much of the salt from brackish seawater while trapping sediment that shields deltas from storm surges.' },
  { id: 'xf6-7', topic: 'History', text: 'Al-Khwarizmi’s 9th-century treatise on balancing equations gave both “algebra” (al-jabr) and “algorithm” (from his Latinised name) to the world.' },
  { id: 'xf6-8', topic: 'Space', text: 'Voyager 1, launched in 1977, is the farthest human-made spacecraft from Earth and still transmits telemetry across over 24 billion km.' },
  { id: 'xf6-9', topic: 'Science', text: 'Below a material’s critical temperature, Type-I superconductors exhibit zero DC electrical resistance and expel magnetic fields (Meissner effect).' },
  { id: 'xf6-10', topic: 'Computing', text: 'Sixty-four bits can represent 2⁶⁴ distinct patterns—over 1.8 × 10¹⁹ unsigned integers.' },
  { id: 'xf6-11', topic: 'Math', text: 'A convex polygon’s exterior angles always sum to 360°, regardless of whether it has 3 sides or 1,000 sides.' },
  { id: 'xf6-12', topic: 'Nature', text: 'Northern Pakistan’s Karakoram hosts more than 7,000 glaciers, forming the largest non-polar glacier belt on Earth.' },
  { id: 'xf6-13', topic: 'Space', text: 'One day on Venus (its sidereal rotation) takes about 243 Earth days—longer than Venus’s own 225-day orbit around the Sun.' },
  { id: 'xf6-14', topic: 'Body & Mind', text: 'Human red blood cells have no nucleus, allowing more room for haemoglobin and flexible passage through narrow capillaries.' },
  { id: 'xf6-15', topic: 'History', text: 'Taxila near Islamabad served for centuries as a major South Asian centre of learning linking Gandhara, Central Asia and Mediterranean trade.' },
  { id: 'xf6-16', topic: 'Science', text: 'Sound waves travel roughly four times faster in water (~1,480 m/s) and fifteen times faster in steel than in air (~343 m/s).' },
  { id: 'xf6-17', topic: 'Computing', text: 'Binary search locates an item among one billion sorted entries in at most 30 comparisons because 2³⁰ ≈ 1.07 billion.' },
  { id: 'xf6-18', topic: 'Math', text: 'Zero is the only real number that is neither positive nor negative, and adding zero acts as the additive identity.' },
  { id: 'xf6-19', topic: 'Nature', text: 'Bees measure sun angle relative to the hive and communicate flower direction and distance via their waggle dance.' },
  { id: 'xf6-20', topic: 'History', text: 'Before mechanical clocks, astrolabes refined across Baghdad and Al-Andalus measured star altitude to compute local prayer times and latitude.' },
  { id: 'xf6-21', topic: 'Space', text: 'Because of lower surface gravity (~1/6 Earth’s g), an astronaut who weighs 600 N on Earth would weigh about 100 N on the Moon while keeping the same mass.' },
  { id: 'xf6-22', topic: 'Computing', text: 'Modern CPUs use multi-level SRAM caches (L1/L2/L3) measured in nanoseconds so cores do not stall waiting on slower DRAM.' },
  { id: 'xf6-23', topic: 'Body & Mind', text: 'Even mild dehydration of 1–2% body water can measurably raise perceived effort and reduce sustained attention during exams.' },
  { id: 'xf6-24', topic: 'Math', text: 'Every even integer ≥ 4 tested up to 4 × 10¹⁸ is a sum of two primes (Goldbach’s conjecture)—yet a general proof remains open after 280+ years.' },
];

export const X6_QUOTES: Quote[] = [
  { id: 'xq6-1', theme: 'Learning', text: 'Who turns back from difficulty before starting never discovers what calm persistence builds.', by: 'Arabic proverb' },
  { id: 'xq6-2', theme: 'Effort', text: 'Do not despise small consistent steps; steady water carves channels through stone.', by: 'Classical saying' },
  { id: 'xq6-3', theme: 'Wisdom', text: 'Knowledge is not what is memorised alone; knowledge is what brings benefit.', by: 'Imam al-Shafi‘i (attributed)' },
  { id: 'xq6-4', theme: 'Focus', text: 'To do two things at once is to do neither.', by: 'Publilius Syrus' },
  { id: 'xq6-5', theme: 'Courage', text: 'Difficulties strengthen the mind, just as labour strengthens the body.', by: 'Seneca' },
  { id: 'xq6-6', theme: 'Learning', text: 'Imagination without sound method drifts; method without curiosity dries up.', by: 'Ada Lovelace (paraphrased spirit)' },
  { id: 'xq6-7', theme: 'Focus', text: 'Clarity comes from writing down the problem cleanly, not staring harder at the answer.', by: 'Richard Hamming' },
  { id: 'xq6-8', theme: 'Effort', text: 'Great works are performed not by strength alone, but by perseverance.', by: 'Samuel Johnson' },
  { id: 'xq6-9', theme: 'Wisdom', text: 'Doubt the shortcut that hides your ignorance; trust the check that proves your reasoning.', by: 'NOVA Study Maxims' },
  { id: 'xq6-10', theme: 'Courage', text: 'Begin before you feel completely ready; skill meets confidence along the road.', by: 'Epictetus (theme)' },
  { id: 'xq6-11', theme: 'Learning', text: 'An investment in knowledge always pays the clearest lifelong dividend.', by: 'Benjamin Franklin' },
  { id: 'xq6-12', theme: 'Effort', text: 'Compare yourself today only against who you were yesterday, not someone else’s highlight reel.', by: 'Modern study principle' },
  { id: 'xq6-13', theme: 'Focus', text: 'Silence notifications first; focus is fragile at the start and deep after twenty minutes.', by: 'Cal Newport (Deep Work theme)' },
  { id: 'xq6-14', theme: 'Wisdom', text: 'True eloquence is saying what needs to be said cleanly without drowning the point.', by: 'Blaise Pascal (theme)' },
];

// ── 5. Riddles (+12) ─────────────────────────────────────────────────────────
export const X6_RIDDLES: Riddle[] = [
  { id: 'r-x6-w1', kind: 'Word', q: 'I have cities, houses and forests on me, yet no real people, bricks or trees. What am I?', a: 'A map', hint: 'Check World Atlas!', why: 'Maps represent cities and terrain without containing physical buildings.' },
  { id: 'r-x6-w2', kind: 'Word', q: 'What five-letter English word keeps the exact same pronunciation when its last four letters are removed?', a: 'Queue', hint: 'Think of waiting in line.', why: 'Removing “ueue” leaves “Q”, pronounced identically to “queue”.' },
  { id: 'r-x6-w3', kind: 'Word', q: 'I speak without a mouth and hear without ears; I have no body yet come alive with wind. What am I?', a: 'An echo', hint: 'Shout toward a canyon wall.', why: 'Sound waves reflect off surfaces to return an echo.' },
  { id: 'r-x6-w4', kind: 'Word', q: 'What fills a room completely yet takes up zero physical space?', a: 'Light', hint: 'Flip a switch at night.', why: 'Photons illuminate every corner without displacing furniture.' },
  { id: 'r-x6-m1', kind: 'Math & Logic', q: 'Two fathers and two sons go fishing and catch three fish—yet each goes home with one whole fish. How?', a: 'Three people: grandfather, father and son', hint: 'One person wears two family labels.', why: 'The father is simultaneously a son (to the grandfather) and a father (to his child).' },
  { id: 'r-x6-m2', kind: 'Math & Logic', q: 'What is the smallest positive integer divisible by every whole number from 1 to 6?', a: '60', hint: 'Compute LCM(1, 2, 3, 4, 5, 6).', why: 'LCM = 2² × 3 × 5 = 60.' },
  { id: 'r-x6-m3', kind: 'Math & Logic', q: 'I double every minute on a pond and cover the whole pond at 12:00 noon. When was it half-covered?', a: '11:59 AM', hint: 'Work one minute backward.', why: 'Doubling once from half at 11:59 covers 100% at 12:00.' },
  { id: 'r-x6-m4', kind: 'Math & Logic', q: 'What is the next prime number after 47?', a: '53', hint: 'Check odd numbers: 49 = 7×7, 51 = 3×17.', why: '53 has no divisors other than 1 and itself.' },
  { id: 'r-x6-c1', kind: 'Computer Science', q: 'What is the hexadecimal representation of decimal 255?', a: 'FF', hint: '255 = 15×16 + 15.', why: '15 maps to F in base 16, giving 0xFF (binary 11111111).' },
  { id: 'r-x6-c2', kind: 'Computer Science', q: 'Which SQL clause filters rows AFTER GROUP BY aggregation?', a: 'HAVING', hint: 'WHERE filters rows first; this filters groups.', why: 'HAVING evaluates aggregate conditions like HAVING COUNT(*) > 3.' },
  { id: 'r-x6-c3', kind: 'Computer Science', q: 'If 8-bit two’s complement represents −128 to +127, what bit pattern represents −1?', a: '11111111', hint: 'Invert 00000001 and add 1.', why: 'All eight bits set to 1 equals −128 + 127 = −1 in two’s complement.' },
  { id: 'r-x6-c4', kind: 'Computer Science', q: 'I resolve hostnames, cache records locally and run over UDP/TCP port 53 by default. What am I?', a: 'DNS server', hint: 'Turns domains into IPs.', why: 'DNS listens on port 53 (or port 853/443 for encrypted DoT/DoH).' },
];

// ── 6. General Knowledge (+10 Items, +10 Capitals, +8 MCQs) ──────────────────
export const X6_GK_ITEMS: GkEntry[] = [
  {
    id: 'pk-lakes-plateaus', cat: 'Pakistan GK',
    q: 'Famous natural lakes and plateaus of Pakistan',
    a: 'Lakes: Saif-ul-Muluk (Kaghan), Attabad (Hunza), Sheosar (Deosai), Manchar (largest freshwater lake in Sindh), Keenjhar & Haleji (Thatta), Hanna (Quetta). Plateaus: Potohar Plateau (Punjab/Islamabad) and Balochistan Plateau.',
    examTip: 'Manchar Lake in Jamshoro District is Pakistan’s largest natural freshwater lake; Deosai (Skardu) is the second-highest plateau (~4,114 m) after Tibet.',
    tags: ['lakes', 'manchar', 'deosai', 'potohar'],
  },
  {
    id: 'pk-institutions', cat: 'Pakistan GK',
    q: 'Key constitutional offices & houses under the 1973 Constitution',
    a: 'President (Head of State), Prime Minister (Head of Government), Bicameral Majlis-e-Shoora (National Assembly lower house + Senate upper house with equal provincial representation), Supreme Court (Article 175+), Council of Common Interests (Article 153).',
    examTip: 'Remember: Senate is a permanent house (6-year terms, half retiring every 3 years) so it cannot be dissolved like the National Assembly.',
    tags: ['senate', 'parliament', '1973', 'constitution'],
  },
  {
    id: 'pk-climate-monsoon', cat: 'Pakistan GK',
    q: 'Climate regions & rainfall systems of Pakistan',
    a: 'Summer Monsoon (July–Sept, Bay of Bengal / Arabian Sea humid winds hitting northern Punjab & KP), Western Disturbances (Dec–March winter rain/snow from Mediterranean bringing vital wheat rains), arid coastal/desert southwest (Nokkundi/Sibi extremes).',
    examTip: 'Western disturbances supply crucial winter snow in the Himalayas/Karakoram that feeds spring glacial melt in the Indus basin.',
    tags: ['climate', 'monsoon', 'western disturbances', 'agriculture'],
  },
  {
    id: 'wg-mountains', cat: 'World Geography',
    q: 'Longest and highest mountain ranges across continents',
    a: 'Longest continental range: Andes (~7,000 km, South America). Highest system: Himalayas + Karakoram (Asia, Mt. Everest 8,849 m & K2 8,611 m). Europe: Alps & Caucasus (Mt. Elbrus). Africa: Atlas & Kilimanjaro (5,895 m free-standing volcano). North America: Rockies & Denali.',
    examTip: 'Undersea Mid-Ocean Ridge (~65,000 km) is longest overall; Andes is longest continental chain above sea level.',
    tags: ['andes', 'himalayas', 'alps', 'mountain ranges'],
  },
  {
    id: 'wg-seas-straits', cat: 'World Geography',
    q: 'Strategic seas, gulfs & chokepoints in world trade',
    a: 'Strait of Hormuz (Persian Gulf ↔ Gulf of Oman); Bab-el-Mandeb (Red Sea ↔ Gulf of Aden); Bosporus & Dardanelles (Black Sea ↔ Aegean); Bering Strait (Asia ↔ North America); Suez Canal (Mediterranean ↔ Red Sea); Panama Canal (Atlantic ↔ Pacific).',
    examTip: 'Match sea pairs carefully: Suez joins Mediterranean to Red Sea (no locks); Panama uses locks to cross the Isthmus of Panama.',
    tags: ['hormuz', 'suez', 'panama', 'bosporus', 'bering'],
  },
  {
    id: 'sci-si-units', cat: 'Science & Space',
    q: 'The 7 SI Base Units (since the 2019 redefinition)',
    a: 'Metre (m, length — via c), Kilogram (kg, mass — via Planck h), Second (s, time — via Cs-133), Ampere (A, current — via elementary charge e), Kelvin (K, temperature — via Boltzmann k), Mole (mol, amount — via Avogadro Nₐ), Candela (cd, luminous intensity).',
    examTip: 'Every derived Physics unit (N = kg·m·s⁻², J = kg·m²·s⁻², V = kg·m²·s⁻³·A⁻¹) simplifies back to these 7 base units!',
    tags: ['si units', 'physics', 'base units', 'constants'],
  },
  {
    id: 'sci-space-missions', cat: 'Science & Space',
    q: 'Landmark space observatories & Pakistan’s space milestones',
    a: 'Sputnik 1 (1957), Apollo 11 Moon landing (1969), Hubble Space Telescope (1990), James Webb Space Telescope (JWST, launched Dec 2021 at L2 in infrared), Badr-1 (1990, Pakistan’s first satellite), PakSat-1R (2011), PRSS-1 & PakTES-1A (2018), iCube-Qamar (2024 lunar cubesat).',
    examTip: 'SUPARCO was founded in 1961 under Dr. Abdus Salam’s leadership as one of Asia’s earliest space agencies.',
    tags: ['suparco', 'badr-1', 'jwst', 'icube-qamar'],
  },
  {
    id: 'org-specialized', cat: 'Organisations',
    q: 'Key UN specialised agencies and their headquarters',
    a: 'WHO (Health — Geneva), ILO (Labour — Geneva), WTO (Trade — Geneva), UNESCO (Education/Science/Culture — Paris), FAO (Food/Agriculture — Rome), IMF & World Bank (Washington, D.C.), IAEA (Atomic Energy — Vienna), ICJ (Court — The Hague).',
    examTip: 'Notice Geneva hosts WHO, ILO, WTO, UNHCR & ITU; Vienna hosts IAEA & OPEC.',
    tags: ['unesco', 'who', 'iaea', 'geneva', 'vienna'],
  },
  {
    id: 'his-computing-pioneers', cat: 'History & Milestones',
    q: 'Foundational computing & internet pioneers',
    a: 'Muhammad ibn Musa al-Khwarizmi (algorithms), Charles Babbage (Analytical Engine), Ada Lovelace (first published algorithm), Alan Turing (Turing machine & computability), John von Neumann (stored-program architecture), Grace Hopper (compilers), Tim Berners-Lee (HTTP/HTML/WWW, 1989).',
    examTip: 'Remember von Neumann architecture stores both data and program instructions in the same main memory.',
    tags: ['turing', 'von neumann', 'lovelace', 'berners-lee'],
  },
  {
    id: 'rec-pak-milestones', cat: 'Honours & Records',
    q: 'Memorable Pakistan national firsts & civil recognitions',
    a: '1st Governor-General: Quaid-e-Azam M. Ali Jinnah (1947). 1st PM: Liaquat Ali Khan. 1st Woman PM in Muslim world: Benazir Bhutto (1988). 1st Nobel Laureate: Prof. Abdus Salam (Physics, 1979). Youngest Nobel Laureate: Malala Yousafzai (Peace, 2014). Highest peak in Pakistan: K2 (8,611 m).',
    examTip: 'Keep the distinction between Pakistan’s national tree (Deodar), animal (Markhor), bird (Chukar), flower (Jasmine), and sport (Field Hockey).',
    tags: ['pakistan', 'firsts', 'nobel', 'national symbols'],
  },
];

export const X6_GK_CAPITALS: GkCapital[] = [
  { country: 'Italy', capital: 'Rome', currency: 'Euro (EUR)', region: 'Europe', note: 'Hosts Vatican City & FAO headquarters' },
  { country: 'Spain', capital: 'Madrid', currency: 'Euro (EUR)', region: 'Europe', note: 'Iberian Peninsula kingdom; UNWTO HQ' },
  { country: 'Austria', capital: 'Vienna', currency: 'Euro (EUR)', region: 'Europe', note: 'Hosts IAEA, OPEC & UN Vienna hub' },
  { country: 'Norway', capital: 'Oslo', currency: 'Norwegian Krone (NOK)', region: 'Europe', note: 'Nobel Peace Prize awarded in Oslo' },
  { country: 'Poland', capital: 'Warsaw', currency: 'Polish Złoty (PLN)', region: 'Europe', note: 'Birthplace of Nicolaus Copernicus & Marie Curie' },
  { country: 'Morocco', capital: 'Rabat', currency: 'Moroccan Dirham (MAD)', region: 'Africa', note: 'Casablanca is largest city; Fez holds Al-Qarawiyyin' },
  { country: 'Oman', capital: 'Muscat', currency: 'Omani Rial (OMR)', region: 'Middle East', note: 'Borders the Strait of Hormuz & Arabian Sea' },
  { country: 'Jordan', capital: 'Amman', currency: 'Jordanian Dinar (JOD)', region: 'Middle East', note: 'Home to ancient Nabataean site Petra' },
  { country: 'Singapore', capital: 'Singapore', currency: 'Singapore Dollar (SGD)', region: 'Asia', note: 'City-state at southern tip of Malay Peninsula' },
  { country: 'Argentina', capital: 'Buenos Aires', currency: 'Argentine Peso (ARS)', region: 'Americas', note: 'Second-largest country in South America' },
];

export const X6_GK_MCQS: GkMcq[] = [
  {
    cat: 'Pakistan GK',
    q: 'Which is the largest natural freshwater lake in Pakistan?',
    o: ['Saif-ul-Muluk', 'Keenjhar Lake', 'Manchar Lake', 'Hanna Lake'],
    a: 2,
    why: 'Manchar Lake in Jamshoro District, Sindh is Pakistan’s largest natural freshwater lake, fed by canals from the Indus and hill torrents.',
  },
  {
    cat: 'Pakistan GK',
    q: 'In which year did Pakistan launch its first lunar cubesat mission iCube-Qamar aboard Chang’e-6?',
    o: ['2018', '2021', '2024', '2025'],
    a: 2,
    why: 'Developed by IST/SUPARCO students and engineers, iCube-Qamar launched on 3 May 2024 and captured images of the Moon’s surface.',
  },
  {
    cat: 'World Geography',
    q: 'Which strait connects the Red Sea to the Gulf of Aden and Indian Ocean?',
    o: ['Strait of Malacca', 'Bab-el-Mandeb', 'Strait of Gibraltar', 'Bering Strait'],
    a: 1,
    why: 'Bab-el-Mandeb links the Red Sea (from Suez) to the Gulf of Aden between Yemen and Djibouti/Eritrea.',
  },
  {
    cat: 'World Geography',
    q: 'Which city hosts the headquarters of the International Atomic Energy Agency (IAEA) and OPEC?',
    o: ['Geneva', 'Paris', 'Vienna', 'Brussels'],
    a: 2,
    why: 'Vienna, Austria is the headquarters for both the IAEA and OPEC.',
  },
  {
    cat: 'Science & Space',
    q: 'Which NASA/ESA/CSA infrared space observatory operates near the Sun–Earth L2 point (1.5 million km away)?',
    o: ['Hubble Space Telescope', 'James Webb Space Telescope', 'Chandra X-ray Observatory', 'Voyager 2'],
    a: 1,
    why: 'JWST (launched December 2021) orbits near Lagrange point L2 to keep its segmented gold mirror shaded for infrared cosmology.',
  },
  {
    cat: 'History & Milestones',
    q: 'Who built the first compiler (A-0) and championed English-like high-level programming languages?',
    o: ['Grace Hopper', 'Ada Lovelace', 'Margaret Hamilton', 'Tim Berners-Lee'],
    a: 0,
    why: 'Rear Admiral Grace Hopper pioneered compiler construction (A-0 and FLOW-MATIC, influencing COBOL).',
  },
  {
    cat: 'Organisations',
    q: 'Where is the headquarters of the International Court of Justice (ICJ)?',
    o: ['Geneva, Switzerland', 'The Hague, Netherlands', 'New York, USA', 'Strasbourg, France'],
    a: 1,
    why: 'The ICJ sits at the Peace Palace in The Hague, Netherlands; most other main UN organs are in New York.',
  },
  {
    cat: 'Honours & Records',
    q: 'In which city is the Nobel Peace Prize awarded each December (unlike the other five Nobel categories in Stockholm)?',
    o: ['Zurich', 'Oslo', 'Geneva', 'Copenhagen'],
    a: 1,
    why: 'Per Alfred Nobel’s will, the Norwegian Nobel Committee awards the Peace Prize in Oslo while Physics, Chemistry, Medicine, Literature and Economics are awarded in Stockholm.',
  },
];

// ── 7. Knowledge — Cyber, Psychology, Virtues, Vices, Legal, Ethics, Unis, Aid
export const X6_CYBER: { t: string; c: string; d: string; fix: string }[] = [
  { t: 'Passkeys / WebAuthn phishing resistance', c: 'Passwords', d: 'Public-key hardware/device credentials bound strictly to the real site domain.', fix: 'Prefer FIDO2/Passkeys where supported; they refuse look-alike URLs' },
  { t: 'Credential reuse cascade', c: 'Passwords', d: 'One leaked forum password unlocks your email, bank or portal because you reused it.', fix: 'Unique passphrase per account + password manager' },
  { t: 'Consent-link OAuth abuse', c: 'Phishing', d: 'Malicious app tricks you into granting “Read mail & drive” permissions via official OAuth.', fix: 'Audit connected third-party apps quarterly and revoke unknown tokens' },
  { t: 'CORS wildcard misconfiguration', c: 'Web', d: 'API returns Access-Control-Allow-Origin: * alongside cookies or private data.', fix: 'Allow only trusted origins and keep credentials off wildcard endpoints' },
  { t: 'Dependency confusion / supply chain', c: 'Web', d: 'Malicious package mimics an internal library name and executes install scripts.', fix: 'Lock package hashes, pin versions and verify repository owners' },
  { t: 'DNS over HTTPS / TLS gaps', c: 'Network', d: 'Unencrypted DNS queries reveal every domain name you visit to local Wi-Fi observers.', fix: 'Enable DNS over HTTPS/TLS in browser/OS network settings' },
  { t: 'Full-disk encryption skipped', c: 'Privacy', d: 'A stolen laptop or phone without drive encryption leaks all local notes and browser sessions.', fix: 'Enable BitLocker / FileVault / Android storage encryption with strong PIN' },
  { t: 'Unsalted or fast password hashing', c: 'Defence', d: 'Plain MD5/SHA-256 lets GPUs crack leaked password tables billions of times per second.', fix: 'Use salted Argon2id or bcrypt with adequate work factor' },
  { t: 'Clipboard history leaking secrets', c: 'Privacy', d: 'Copied OTPs, passwords and private addresses stay readable to OS clipboard tools.', fix: 'Use password manager auto-clear or clear clipboard immediately after pasting' },
  { t: 'Unverified APK sideloading', c: 'Mobile', d: 'Modded apps outside trusted stores often bundle hidden adware or accessibility abuse.', fix: 'Install only signed packages from official stores or verified F-Droid releases' },
];

export const X6_PSYCH: PsychItem[] = [
  { t: 'Dual-coding theory', c: 'Effect', d: 'Combining brief verbal notes with a clean visual sketch gives memory two independent retrieval cues.' },
  { t: 'Generation effect', c: 'Effect', d: 'You remember answers far better when you generate or try them yourself than when passively reading.' },
  { t: 'Attention residue', c: 'Effect', d: 'Quickly checking messages mid-study leaves mental bandwidth stuck on the message for ~15–20 minutes.' },
  { t: 'Hyperbolic discounting', c: 'Bias', d: 'We irrationally trade a larger tomorrow reward (strong board grade) for tiny immediate comfort (scrolling now).' },
  { t: 'Curse of knowledge', c: 'Bias', d: 'Once we understand a formula, it becomes hard to remember how confusing the steps felt to a beginner.' },
  { t: 'Overconfidence calibration', c: 'Bias', d: 'Timed mock tests expose false familiarity earlier so actual exam confidence matches real performance.' },
  { t: 'Feedback timing effect', c: 'Effect', d: 'Immediate corrective explanations after an MCQ error prevent the wrong choice from consolidating.' },
  { t: 'Zeigarnik-closure planning', c: 'Effect', d: 'Writing down tomorrow’s top 3 tasks before sleep quiets intrusive mental loops.' },
  { t: 'Asymmetric transfer', c: 'Persuasion', d: 'Publicly explaining “why my solution works” forces clearer reasoning than silent nodding.' },
  { t: 'Hawthorne observation effect', c: 'Experiment', d: 'Merely tracking daily study minutes honestly often improves consistency in the first two weeks.' },
];

export const X6_VIRTUES: { t: string; d: string }[] = [
  { t: 'Altruism (Ithar)', d: 'Preferring someone else’s real need over your own convenience when choosing what is right.' },
  { t: 'Curiosity with Adab', d: 'Asking honest questions to learn truth rather than to show off or trap others.' },
  { t: 'Foresight (Basirah)', d: 'Weighing long-term consequences of actions instead of reacting blindly to emotion.' },
  { t: 'Cleanliness (Taharah)', d: 'Keeping body, workspace, digital files and speech neat and free from harm.' },
  { t: 'Fairness in disagreement', d: 'Quoting the other person’s actual view accurately even when you strongly disagree.' },
];

export const X6_VICES: { t: string; d: string }[] = [
  { t: 'Doomscrolling distraction', d: 'Trading peak mental hours for endless short clips that leave fatigue without satisfaction.' },
  { t: 'Show-off learning (Riya)', d: 'Studying or answering only for applause rather than deep understanding and usefulness.' },
  { t: 'Defensive excuse-making', d: 'Blaming syllabus, teachers or luck first instead of checking your own revision method.' },
  { t: 'Hasty sharing', d: 'Forwarding screenshots, memes or claims without verifying source, consent or truth.' },
  { t: 'Perfectionist paralysis', d: 'Waiting for “perfect four free hours” so you never start even a solid 20-minute sprint.' },
];

export const X6_LEGAL_MYTHS: { myth: string; fact: string }[] = [
  { myth: 'Using “anonymous” or VPN hides cyber harassment completely.', fact: 'Billing trails, device telemetry, account recovery links and correlational logs still leave investigative footprints.' },
  { myth: 'Adding a friend’s university assignment file as “template” is fine if you rename variables.', fact: 'Code plagiarism detectors compare syntax trees and logic flow regardless of renamed identifiers.' },
  { myth: 'Installing pirated cracks on a student laptop only affects software companies.', fact: 'Cracks are a top vector for info-stealers that steal saved browser passwords, cookies and personal documents.' },
  { myth: 'Recording someone privately and mocking it in a closed WhatsApp group is purely private.', fact: 'Any group member can forward or screenshot it, and non-consensual distribution carries PECA exposure.' },
  { myth: 'Writing “no copyright infringement intended” makes re-uploading full textbooks legal.', fact: 'A disclaimer does not grant copyright permission; share only authorised notes or open-licensed works.' },
  { myth: 'Public scholarship data forms do not need real accuracy because nobody verifies small fields.', fact: 'Misrepresentation on admission or scholarship affidavits can lead to cancellation of admission and disqualification.' },
];

export const X6_ETHIC_SCENARIOS: { sit: string; opts: [string, string, string]; best: number; why: string }[] = [
  {
    sit: 'A classmate drops their flash drive in the computer lab and you know it has a folder named “NET Prep”.',
    opts: ['Copy the folder first, then return the drive', 'Hand it straight to the lab in-charge or owner unopened', 'Leave it on the floor'],
    best: 1,
    why: 'Returning lost property unopened upholds amanat and respects digital privacy.',
  },
  {
    sit: 'You notice an arithmetic marking bonus mistake that gave you +8 undeserved marks on a paper.',
    opts: ['Keep quiet — board luck!', 'Politely ask the teacher to re-verify the total honestly', 'Brag to friends about it'],
    best: 1,
    why: 'Honesty in small tests trains integrity for university and engineering practice where accuracy matters.',
  },
  {
    sit: 'A junior asks you to write their entire practical journal copy for Rs 1,000.',
    opts: ['Accept for quick pocket money', 'Decline writing it for them, and offer a 15-minute walkthrough so they learn', 'Ghost them'],
    best: 1,
    why: 'Completing graded work in someone else’s name is academic deception; coaching them creates genuine skill.',
  },
  {
    sit: 'Someone creates a parody Instagram account impersonating a quiet teacher using edited photos.',
    opts: ['Follow and comment laughing emojis', 'Report the impersonation in-app and avoid engaging or sharing', 'Share it to warn friends'],
    best: 1,
    why: 'Impersonation and mockery harm dignity and may violate cyber harassment law; reporting stops amplification.',
  },
  {
    sit: 'Your team builds a small student utility app using an open-source MIT-licensed library.',
    opts: ['Remove the author credit to look like you built everything', 'Keep the required licence attribution and clearly credit open-source work', 'Claim it is proprietary'],
    best: 1,
    why: 'Honouring open-source licences builds professional ethics and respects other developers’ work.',
  },
];

export const X6_UNIVERSITIES: { name: string; city: string; test: string; fee: string; note: string }[] = [
  { name: 'MUET (Mehran UET)', city: 'Jamshoro', test: 'MUET Pre-Admission Test', fee: 'Low–moderate (public)', note: 'Flagship Sindh engineering university for CS, Telecom & Software.' },
  { name: 'UET Peshawar', city: 'Peshawar', test: 'ETEA', fee: 'Low (public)', note: 'Major KP public engineering university (CS, Electrical, Mechatronics).' },
  { name: 'IIUI', city: 'Islamabad', test: 'IIUI Entry Test / NAT', fee: 'Moderate (public)', note: 'Separate campuses; affordable CS, SE & Islamic Studies degrees.' },
  { name: 'BZU Multan', city: 'Multan', test: 'Merit / Entry Test', fee: 'Low (public)', note: 'Largest public university in southern Punjab with BS CS, Physics & Math.' },
  { name: 'UOK (Karachi Univ.)', city: 'Karachi', test: 'UOK / UBIT Entry Test', fee: 'Low (public)', note: 'UBIT department well known for affordable BSCS / BSSE in Karachi.' },
];

export const X6_AID_CHECKLIST: string[] = [
  'Fee waiver / merit renewal GPA conditions checked in university prospectus',
  'Backup PDF & hard copy of father/guardian bank statement or pension slip prepared',
  'All attested copies verified by a Grade-17+ gazetted officer with stamp & date',
  'Separate email address created purely for university portals and roll-number slips',
  'Past papers downloaded for target tests (NET / ECAT / NTS NAT / IBA)',
];

// ── 8. Faith (+6 Verses, +6 Hadith, +5 Duas, +5 Halal, +4 Topics) ────────────
export const X6_VERSES: { ref: string; ar: string; tr: string; en: string }[] = [
  { ref: 'Al-Baqarah 2:45', ar: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ', tr: 'Wasta‘inu bis-sabri was-salah', en: 'And seek help through patience and prayer.' },
  { ref: 'Al-Imran 3:159', ar: 'فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ', tr: 'Fa-iza azamta fa-tawakkal alallah', en: 'And when you have decided, then rely upon Allah.' },
  { ref: 'At-Talaq 65:3', ar: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ', tr: 'Wa man yatawakkal alallahi fahuwa hasbuh', en: 'And whoever relies upon Allah — then He is sufficient for him.' },
  { ref: 'Al-Ankabut 29:69', ar: 'وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا', tr: 'Wallazina jahadu fina lanahdiyannahum subulana', en: 'And those who strive for Us — We will surely guide them to Our ways.' },
  { ref: 'Luqman 31:17', ar: 'وَاصْبِرْ عَلَىٰ مَا أَصَابَكَ ۖ إِنَّ ذَٰلِكَ مِنْ عَزْمِ الْأُمُورِ', tr: 'Wasbir ala ma asabaka inna zalika min azmil-umoor', en: 'And be patient over what befalls you. Indeed, all that is of the matters requiring determination.' },
  { ref: 'Az-Zumar 39:9', ar: 'قُلْ هَلْ يَسْتَوِي الَّذِينَ يَعْلَمُونَ وَالَّذِينَ لَا يَعْلَمُونَ', tr: 'Qul hal yastawil-lazina ya‘lamuna wallazina la ya‘lamun', en: 'Say, “Are those who know equal to those who do not know?”' },
];

export const X6_HADITH: { ar?: string; en: string; src: string }[] = [
  { ar: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ', en: 'Whoever follows a path in pursuit of knowledge, Allah makes easy for him a path to Paradise.', src: 'Sahih Muslim 2699' },
  { ar: 'الدِّينُ النَّصِيحَةُ', en: 'Religion is sincere well-wishing and honest counsel (nasihah).', src: 'Sahih Muslim 55' },
  { ar: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ', en: 'None of you truly believes until he loves for his brother what he loves for himself.', src: 'Sahih al-Bukhari 13 · Muslim 45' },
  { ar: 'المُؤْمِنُ القَوِيُّ خَيْرٌ وَأَحَبُّ إِلَى اللَّهِ مِنَ المُؤْمِنِ الضَّعِيفِ وَفِي كُلٍّ خَيْرٌ', en: 'The strong believer is better and more beloved to Allah than the weak believer, while there is good in both.', src: 'Sahih Muslim 2664' },
  { ar: 'إِنَّ اللَّهَ يُحِبُّ إِذَا عَمِلَ أَحَدُكُمْ عَمَلًا أَنْ يُتْقِنَهُ', en: 'Allah loves that when one of you does a task, he performs it with excellence and diligence (itqan).', src: 'Al-Mu‘jam al-Awsat 897 / Shu‘ab al-Iman' },
  { ar: 'الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ', en: 'A good, kind word is charity (sadaqah).', src: 'Sahih al-Bukhari 2989 · Muslim 1009' },
];

export const X6_DUAS: { name: string; ar: string; tr: string; en: string }[] = [
  { name: 'Upon entering the masjid', ar: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', tr: 'Allahummaf-tah li abwaba rahmatik', en: 'O Allah, open for me the gates of Your mercy. (Sahih Muslim 713)' },
  { name: 'Upon leaving the masjid', ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ', tr: 'Allahumma inni as-aluka min fadlik', en: 'O Allah, I ask You from Your bounty. (Sahih Muslim 713)' },
  { name: 'When rain falls', ar: 'اللَّهُمَّ صَيِّبًا نَافِعًا', tr: 'Allahumma sayyiban nafi‘a', en: 'O Allah, make it a beneficial, life-giving rain. (Sahih al-Bukhari 1032)' },
  { name: 'For gratitude & ease', ar: 'رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ', tr: 'Rabbi awzi‘ni an ashkura ni‘matak', en: 'My Lord, enable me to be grateful for Your favour. (Quran 27:19)' },
  { name: 'Seeking guidance & soundness', ar: 'اللَّهُمَّ اهْدِنِي وَسَدِّدْنِي', tr: 'Allahummah-dini wa saddidni', en: 'O Allah, guide me and keep me upright on the right path. (Sahih Muslim 2725)' },
];

export const X6_HALAL_GUIDE: HalalItem[] = [
  { t: 'Pirated or cracked paid software', status: 'haram', note: 'Violates property agreements and carries security risks; use free student licences or open source.' },
  { t: 'Zakat on eligible savings (Nisab)', status: 'halal', note: 'Obligatory 2.5% yearly purification on wealth held above nisab for one lunar year.' },
  { t: 'Honest hourly or milestone billing', status: 'halal', note: 'Reporting real hours worked, fair deadlines and transparent scope.' },
  { t: 'Short-selling / high-leverage margin trades', status: 'haram', note: 'Involves riba-linked borrowing and excessive speculation (gharar); consult qualified mufti.' },
  { t: 'Sadaqah Jariyah (ongoing benefit)', status: 'halal', note: 'Planting trees, sharing clean textbooks/notes, or contributing to water wells.' },
];

export const X6_ISLAMIC_TOPICS: { t: string; points: string[] }[] = [
  { t: 'Adab of seeking knowledge', points: ['Start with Bismillah and a sincere intention to benefit others.', 'Respect teachers, textbooks and study time as an amanat.', 'Ask questions politely after thinking through the material first.'] },
  { t: 'Rights of classmates & neighbours', points: ['Smile, greet warmly (Assalam-o-Alaikum) and protect others’ privacy.', 'Do not mock mistakes or spread unverified rumours in chat groups.', 'Share class notes generously with absent peers.'] },
  { t: 'Barakah in daily routine', points: ['Start early after Fajr when focus and clarity are highest.', 'Pray five daily salah on time to structure work into calm intervals.', 'Avoid israf (waste) of time, food, electricity and water.'] },
  { t: 'Itqan (craft & excellence)', points: ['Verify calculations, citations and code rather than submitting sloppy drafts.', 'True excellence means consistency even when nobody is grading you.'] },
];

// ── 9. World Atlas (+8 Places, +6 Flags, +6 Global Nature) ───────────────────
export const X6_WORLD_PLACES: WorldPlace[] = [
  { id: 'gilgit-hunza', name: 'Hunza & Gilgit Valley', kind: 'landmark', region: 'south-asia', continent: 'Asia', lat: 36.32, lon: 74.65, tag: 'Karakoram Pass & Rakaposhi', summary: 'High mountain valleys along the Karakoram Highway near Attabad Lake and Khunjerab Pass.', examRelevance: 'Key Pakistan geography hub linking Gilgit-Baltistan and China trade.' },
  { id: 'oman', name: 'Oman (Muscat)', kind: 'country', region: 'middle-east', continent: 'Asia', lat: 23.59, lon: 58.38, capital: 'Muscat', currency: 'OMR', tag: 'Strait of Hormuz neighbour', summary: 'Southeastern Arabian Peninsula sultanate bordering the Arabian Sea and Gulf of Oman.', examRelevance: 'Co-controls coastal edge of the Strait of Hormuz; historical maritime links to Gwadar.' },
  { id: 'morocco', name: 'Morocco', kind: 'country', region: 'africa-oceania', continent: 'Africa', lat: 34.02, lon: -6.83, capital: 'Rabat', currency: 'MAD', tag: 'Atlantic–Mediterranean corner', summary: 'Northwestern Africa facing the Strait of Gibraltar across from Spain.', examRelevance: 'Rabat is the capital (often confused with Casablanca); Fez hosts historic Al-Qarawiyyin.' },
  { id: 'norway', name: 'Norway', kind: 'country', region: 'europe', continent: 'Europe', lat: 59.91, lon: 10.75, capital: 'Oslo', currency: 'NOK', tag: 'Nordic fjords & Nobel Peace', summary: 'Scandinavian nation famed for deep glacial fjords and clean hydroelectric power.', examRelevance: 'Oslo is the seat of the Nobel Peace Prize.' },
  { id: 'italy', name: 'Italy', kind: 'country', region: 'europe', continent: 'Europe', lat: 41.90, lon: 12.50, capital: 'Rome', currency: 'EUR', tag: 'Mediterranean peninsula', summary: 'Southern European peninsula spanning the Alps to Sicily; Rome hosts UN FAO.', examRelevance: 'Rome is capital of Italy and surrounds Vatican City.' },
  { id: 'singapore', name: 'Singapore', kind: 'country', region: 'east-asia', continent: 'Asia', lat: 1.35, lon: 103.82, capital: 'Singapore', currency: 'SGD', tag: 'Malacca Strait hub', summary: 'Island city-state at the southern end of the Strait of Malacca.', examRelevance: 'Major global port connecting Indian Ocean and South China Sea lanes.' },
  { id: 'thailand', name: 'Thailand', kind: 'country', region: 'east-asia', continent: 'Asia', lat: 13.75, lon: 100.50, capital: 'Bangkok', currency: 'THB', tag: 'Chao Phraya & ASEAN core', summary: 'Southeast Asian kingdom linking mainland Indochina and the Malay Peninsula.', examRelevance: 'Founding member of ASEAN; Mekong & Chao Phraya river plains.' },
  { id: 'argentina', name: 'Argentina', kind: 'country', region: 'americas', continent: 'South America', lat: -34.60, lon: -58.38, capital: 'Buenos Aires', currency: 'ARS', tag: 'Andes & Patagonia', summary: 'Extends from subtropical Iguazu down through the Pampas to Tierra del Fuego.', examRelevance: 'Aconcagua (6,961 m) on its western border is the highest peak outside Asia.' },
];

export const X6_WORLD_FLAGS: WorldFlagSpec[] = [
  { id: 'ireland', country: 'Ireland', region: 'Europe', capital: 'Dublin', type: 'tri-v', colors: ['#169B62', '#FFFFFF', '#FF883E'], symbolism: 'Vertical tricolour of green, white (peace) and orange.' },
  { id: 'belgium', country: 'Belgium', region: 'Europe', capital: 'Brussels', type: 'tri-v', colors: ['#000000', '#FAE042', '#ED2939'], symbolism: 'Vertical black–yellow–red bands drawn from the historic Duchy of Brabant arms.' },
  { id: 'poland', country: 'Poland', region: 'Europe', capital: 'Warsaw', type: 'bi-h', colors: ['#FFFFFF', '#DC143C'], symbolism: 'Two equal horizontal bands of white above crimson adopted in 1919.' },
  { id: 'austria', country: 'Austria', region: 'Europe', capital: 'Vienna', type: 'tri-h', colors: ['#ED2939', '#FFFFFF', '#ED2939'], symbolism: 'One of the world’s oldest continuous national designs: red–white–red horizontal triband.' },
  { id: 'hungary', country: 'Hungary', region: 'Europe', capital: 'Budapest', type: 'tri-h', colors: ['#CD2A3E', '#FFFFFF', '#436F4D'], symbolism: 'Horizontal red, white and green bands representing strength, fidelity and hope.' },
  { id: 'estonia', country: 'Estonia', region: 'Europe', capital: 'Tallinn', type: 'tri-h', colors: ['#0072CE', '#000000', '#FFFFFF'], symbolism: 'Blue sky, dark fertile soil/forests and winter snow of northern Europe.' },
];

export const X6_WORLD_NATURE: WorldNatureEntry[] = [
  { id: 'nat-chukar', name: 'Chukar Partridge (Pakistan National Bird)', kind: 'animal', lat: 34.4, lon: 71.8, region: 'south-asia', biome: 'Rocky Hills & Mountain Scrub', regionsSummary: 'Balochistan plateaus, Potohar hills, KP & Gilgit valleys', note: 'Famed for agile uphill running across rocky slopes across Pakistan.' },
  { id: 'nat-komodo', name: 'Komodo Dragon & Coral Triangle', kind: 'animal', lat: -8.5, lon: 119.5, region: 'east-asia', biome: 'Tropical Volcanic Savanna & Reefs', regionsSummary: 'Komodo, Rinca & Flores islands, Indonesia', note: 'Earth’s largest living lizard alongside the planet’s richest coral reef biodiversity.' },
  { id: 'nat-kinnow', name: 'Sargodha Kinnow Mandarin', kind: 'fruit', lat: 32.1, lon: 72.7, region: 'south-asia', biome: 'Canal-Irrigated Indus Plains', regionsSummary: 'Sargodha & Bhalwal citrus belt, Punjab, Pakistan', note: 'Sunny winter days and cool nights produce sweet vitamin-C-rich citrus exports.' },
  { id: 'nat-pomegranate', name: 'Kandahari & Quetta Pomegranate', kind: 'fruit', lat: 30.2, lon: 66.9, region: 'south-asia', biome: 'Semi-Arid Orchard Valleys', regionsSummary: 'Quetta, Mastung, Loralai (Balochistan) & Iran–Afghanistan orchards', note: 'Ruby-red arils adapted to dry highland sunlight and crisp autumn air.' },
  { id: 'nat-juniper', name: 'Ziarat Juniper Forest', kind: 'tree', lat: 30.4, lon: 67.7, region: 'south-asia', biome: 'Dry Montane Woodland', regionsSummary: 'Ziarat Valley, Balochistan (~2,400 m elevation)', note: 'Among the world’s oldest slow-growing juniper stands, some trees over 1,500 years old.' },
  { id: 'nat-cork-oak', name: 'Mediterranean Cork Oak', kind: 'tree', lat: 39.2, lon: -8.2, region: 'europe', biome: 'Savanna Oak Woodland (Montado)', regionsSummary: 'Portugal, Spain, Morocco & Algeria highlands', note: 'Thick outer bark regenerates smoothly after harvesting without felling the tree.' },
];

// ── 10. Formula Learning (+12 hooks, +4 techniques) ──────────────────────────
export const X6_FORMULA_HOOKS: Record<string, string> = {
  'coulomb-law': 'Gravity twins: replace G m₁m₂ with k q₁q₂ over r² — always inverse-square!',
  'electric-flux': 'EA cosθ: θ is with the area NORMAL vector, NOT the surface itself (max when field hits face-on, θ=0°).',
  'kirchhoff-laws': 'Junction = charge conserved (ΣI = 0); Loop = energy conserved around closed loop (ΣV = 0).',
  'magnetic-flux': 'BA cosθ mirrors Φₑ = EA cosθ; changing Φ triggers Faraday EMF −N ΔΦ/Δt.',
  'de-broglie': 'Matter wave λ = h / p = h / (mv): heavier or faster → shorter wavelength!',
  'half-life': 'After n half-lives, remaining N = N₀ / 2ⁿ; λ · T½ = ln 2 ≈ 0.693.',
  'mass-energy': '1 amu ≈ 931.5 MeV shortcut saves multiplying 1.66×10⁻²⁷ by c² every nuclear Q-value!',
  'derivative-product': 'Product rule: “First·d(Second) + Second·d(First)” — plus sign between halves.',
  'derivative-quotient': 'Quotient rule: “Lo d(Hi) minus Hi d(Lo), square the bottom and away we go!”',
  'integration-parts': 'Order u by ILATE (Inverse-trig, Log, Algebraic, Trig, Exponential): ∫u dv = uv − ∫v du.',
  'distance-2d': 'Just Pythagoras on differences: √((x₂−x₁)² + (y₂−y₁)²).',
  'dot-product': 'Scalar result: a·b = |a||b|cosθ = a₁b₁ + a₂b₂ + a₃b₃ (zero ↔ perpendicular!).',
};

export const X6_FORMULA_TECHNIQUES: FormulaTechnique[] = [
  {
    id: 'tech-phy-wave-opt',
    subject: 'Physics',
    title: 'Young’s Slits vs Diffraction Grating (d sinθ)',
    pattern: 'Both use path difference = nλ for bright fringes, ONLY the slit spacing “d” definition swaps!',
    howItWorks: 'In Double Slit (small θ): y = n λ L / d where d is slit separation directly. In a Diffraction Grating given N lines per mm or cm: NEVER plug N straight into d — invert first: d = 1 / N (converted to metres)!',
    formulas: ['Δy = λ L / d (Young slits)', 'd sinθ = nλ with d = 1/N (Grating)'],
    watchOut: 'Always convert lines/cm to lines/m (multiply by 100) BEFORE taking d = 1/N.',
  },
  {
    id: 'tech-math-vector-prod',
    subject: 'Math',
    title: 'Dot vs Cross Product Checklist (Perpendicular vs Parallel)',
    pattern: 'Dot has cosθ (0 at 90°); Cross has sinθ (0 at 0°/180°).',
    howItWorks: 'To test perpendicular vectors or project one vector onto another → DOT product (scalar). To build a normal vector, triangle/parallelogram area, or torque r × F → CROSS product (vector using 3×3 i-j-k determinant).',
    formulas: ['a ⊥ b ⇔ a · b = 0', '|a × b| = parallelogram area', '½|a × b| = triangle area'],
    watchOut: 'Cross product reverses sign when swapped: a × b = −(b × a); dot product is commutative.',
  },
  {
    id: 'tech-math-conic-ecc',
    subject: 'Math',
    title: 'Conics Eccentricity Dial (e = 0 → 1 → >1)',
    pattern: 'One single number e sorts every conic section instantly.',
    howItWorks: 'Remember the dial: e = 0 is a Circle; 0 < e < 1 is an Ellipse (stays closed); e = 1 is a Parabola (opens just once); e > 1 is a Hyperbola (two open branches). Check sign inside √(a² ± b²) accordingly: minus for ellipse (c² = a² − b²), plus for hyperbola (c² = a² + b²).',
    formulas: ['Ellipse: c² = a² − b², e = c/a < 1', 'Hyperbola: c² = a² + b², e = c/a > 1'],
    watchOut: 'In standard ellipse x²/a² + y²/b² = 1, the larger denominator identifies the major axis!',
  },
  {
    id: 'tech-cs-sql-order',
    subject: 'CS',
    title: 'SQL Execution vs Writing Order Mnemonic',
    pattern: 'Write S-F-W-G-H-O, Engine runs F-W-G-H-S-O.',
    howItWorks: 'You write SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY, but the SQL engine reads FROM tables first, filters raw rows with WHERE, forms GROUP BY buckets, filters buckets with HAVING, picks SELECT columns, and finally sorts with ORDER BY.',
    formulas: ['SELECT cols FROM tbl WHERE row_cond GROUP BY k HAVING agg_cond ORDER BY col'],
    watchOut: 'Because SELECT runs after WHERE, you cannot use a column alias created in SELECT inside WHERE!',
  },
];

// ── 11. Writing, Learn (Vocab & Vedic), Urdu Dict (+4, +14, +4, +18) ──────────
export const X6_WRITING_TEMPLATES: WTemplate[] = [
  {
    id: 'lab-report',
    name: 'Physics / CS Practical Lab Report',
    kind: 'Report',
    purpose: 'Clear experimental write-up for HSSC-II practical notebooks.',
    steps: ['Aim: one crisp sentence stating what is measured or verified.', 'Apparatus / Tools listed cleanly.', 'Brief procedure + observation table with units.', 'Formula, sample calculation & percentage error.', 'Two practical precautions.'],
    phrases: ['The objective of this experiment is to determine…', 'Taking mean of three trials reduces random error.', 'Within experimental uncertainty, results confirm…'],
    checklist: ['SI units on every column header', 'Mean value calculated clearly', 'Precautions tied to real error sources'],
    mistakes: ['Fudging readings to match textbook constant exactly', 'Omitting scale least count'],
  },
  {
    id: 'scholarship-statement',
    name: 'Scholarship Personal Statement (Short)',
    kind: 'Essay',
    purpose: '300-word statement for HEC, PEEF, NOP or university merit-cum-need aid.',
    steps: ['Hook: genuine academic curiosity or problem you care about.', 'Evidence: ICS projects, grades, tutoring or responsibilities.', 'Why this university programme fits specifically.', 'Future contribution & gratitude.'],
    phrases: ['Studying ICS sparked my curiosity in…', 'Beyond coursework, I taught myself…', 'Receiving this scholarship will enable me to…'],
    checklist: ['Specific projects mentioned honestly', 'No dramatic clichés or begged sympathy', 'Clean grammar and ≤ target word limit'],
    mistakes: ['Listing life story before explaining academic goals', 'Exaggerating achievements'],
  },
  {
    id: 'student-cv',
    name: 'First-Year College / Internship Résumé',
    kind: 'Other',
    purpose: 'Single-page factual CV for internships, hackathons or tutoring.',
    steps: ['Header: Name, city, email, GitHub/portfolio (no full home street address or CNIC).', 'Education: HSSC-II ICS subjects & board percentages.', 'Skills: Python, C++, SQL, technical writing.', '2–3 real mini-projects with 1-line outcome each.'],
    phrases: ['Built an offline study tool handling…', 'Documented and tested…', 'Collaborated with a 3-student team to…'],
    checklist: ['One page max', 'No sensitive IDs (CNIC/B-Form)', 'Action verbs starting project bullets'],
    mistakes: ['Rating skills with meaningless “90% progress bars”', 'Typos in email or dates'],
  },
  {
    id: 'precis-checklist',
    name: 'Board Paragraph Summary & Title',
    kind: 'Other',
    purpose: 'Refine English comprehension summaries to exactly one-third length.',
    steps: ['Count words of original passage and divide by 3.', 'Highlight topic sentences; drop metaphors and repetitions.', 'Write in indirect (third-person) tense cleanly.', 'Craft a short 2–5 word noun-phrase title capturing the central idea.'],
    phrases: ['The passage examines how…', 'In essence, the writer argues that…', 'Consequently, lasting progress depends on…'],
    checklist: ['Title stays concise (≤ 5 words)', 'Word count within ±10% of 1/3 limit', 'Zero new opinions added'],
    mistakes: ['Copying full sentences verbatim', 'Leaving out the title'],
  },
];

export const X6_VOCAB: { w: string; m: string; ex: string }[] = [
  { w: 'lucid', m: 'clear and easy to understand', ex: 'Her lucid explanation settled the whole class’s confusion about Lenz’s law.' },
  { w: 'cogent', m: 'logical, convincing and well-structured', ex: 'Present three cogent reasons in an argumentative essay.' },
  { w: 'pragmatic', m: 'focused on practical results rather than mere theory', ex: 'Taking two timed past papers a week is a pragmatic exam strategy.' },
  { w: 'meticulous', m: 'showing careful attention to small details', ex: 'Meticulous unit conversion prevents silly marks lost in numericals.' },
  { w: 'mitigate', m: 'make something severe less harmful or less serious', ex: 'Early revision and steady sleep mitigate last-week exam panic.' },
  { w: 'ambiguous', m: 'open to more than one interpretation', ex: 'Rewrite ambiguous pronoun references so your essay stays crisp.' },
  { w: 'corroborate', m: 'confirm with independent evidence', ex: 'Multiple lab trials corroborate the linear graph.' },
  { w: 'diligent', m: 'steady, earnest and persistent in work', ex: 'Diligent daily practice outperforms sporadic cramming.' },
  { w: 'succinct', m: 'brief and clearly expressed without wasted words', ex: 'Board examiners reward succinct definitions that hit every keyword.' },
  { w: 'tenacious', m: 'holding firmly; refusing to give up easily', ex: 'Tenacious problem solvers trace bugs line by line instead of guessing.' },
  { w: 'ubiquitous', m: 'seeming to appear everywhere at once', ex: 'Microcontrollers have become ubiquitous in modern appliances.' },
  { w: 'veracity', m: 'truthfulness and factual accuracy', ex: 'Always check the veracity of a viral forward before sharing it.' },
  { w: 'salient', m: 'most noticeable, central or important', ex: 'List the three salient clauses of the 1973 Constitution first.' },
  { w: 'equitable', m: 'fair and impartial to everyone involved', ex: 'Equitable distribution of river water strengthens national unity.' },
];

export const X6_VEDIC: VedicTrick[] = [
  { name: 'Near-base multiply above 100', how: 'Add both excesses over 100 for the left part; multiply excesses (2 digits) for the right.', example: '104 × 107 → (104+7)=111 | 4×7=28 → 11128' },
  { name: 'Multiply by 25 fast', how: 'Divide the number by 4 and multiply by 100 (or shift two zeroes with remainder × 25).', example: '48 × 25 = (48/4) × 100 = 1200' },
  { name: 'Multiply by 125 fast', how: 'Divide the number by 8 and append three zeroes (remainder × 125).', example: '64 × 125 = (64/8) × 1000 = 8000' },
  { name: 'Percentage swap (A% of B = B% of A)', how: 'Swap percentage and base whenever the swapped percent is effortless!', example: '16% of 25 = 25% of 16 = ¼ × 16 = 4' },
];

export const X6_URDU_DICT: UrduWord[] = [
  { u: 'استقامت', r: 'istiqamat', e: 'steadfastness / perseverance' },
  { u: 'تدبر', r: 'tadabbur', e: 'deep reflection / deliberation' },
  { u: 'تحقیق', r: 'tahqeeq', e: 'research / verification' },
  { u: 'تنقید', r: 'tanqeed', e: 'literary criticism / evaluation' },
  { u: 'تخلیق', r: 'takhleeq', e: 'creation / creativity' },
  { u: 'تہذیب', r: 'tehzeeb', e: 'civilisation / refinement' },
  { u: 'تشریح', r: 'tashreeh', e: 'explanation / exposition' },
  { u: 'خلاصہ', r: 'khulasa', e: 'summary / précis' },
  { u: 'استدلال', r: 'istidlal', e: 'logical reasoning / inference' },
  { u: 'بصیرت', r: 'baseerat', e: 'insight / foresight' },
  { u: 'رواداری', r: 'rawadari', e: 'tolerance / mutual respect' },
  { u: 'مقصد', r: 'maqsad', e: 'purpose / objective' },
  { u: 'احساس', r: 'ehsaas', e: 'feeling / awareness' },
  { u: 'مشاہدہ', r: 'mushahida', e: 'observation' },
  { u: 'تجربہ', r: 'tajurba', e: 'experiment / experience' },
  { u: 'فصاحت', r: 'fasahat', e: 'clarity / eloquence of speech' },
  { u: 'بلاغت', r: 'balaghat', e: 'rhetorical beauty & precision' },
  { u: 'اصلاح', r: 'islah', e: 'reform / improvement' },
];

// ── 12. Extra Worked Answers (+7 across all 7 ICS Subjects) ──────────────────
export const X6_SOLVED_ANSWERS: Record<string, SolvedAnswer[]> = {
  cs: [
    {
      id: 'cs-pointer-ref',
      title: 'Pointers vs references in C++',
      kind: 'Short answer',
      question: 'Differentiate between a pointer and a reference variable in C++ with a brief code example.',
      answer: [
        'A pointer is a variable that stores the memory address of another variable (e.g., int* p = &x;), uses * for dereferencing, can be reassigned to another address, and may hold nullptr.',
        'A reference is an alias to an existing variable (int& ref = x;). It must be initialised at declaration, cannot be null, and stays bound to that original variable permanently.',
        'Use references when passing objects safely without null checks; use pointers when dynamic memory (new/delete) or rebinding is needed.',
      ],
      selfCheck: ['Defines pointer as address-holding variable.', 'States reference cannot be null or rebound.', 'Includes accurate C++ syntax.'],
    },
  ],
  physics: [
    {
      id: 'phy-transformer-ratio',
      title: 'Ideal transformer turns & current',
      kind: 'Worked solution',
      question: 'An ideal step-down transformer has 1,000 primary turns and 100 secondary turns. If Vp = 220 V and secondary current Is = 2 A, calculate Vs and Ip.',
      answer: [
        'Given: Np = 1000, Ns = 100, Vp = 220 V, Is = 2 A (ideal transformer → 100% efficiency, Pin = Pout).',
        'Voltage ratio: Vs / Vp = Ns / Np ⇒ Vs = 220 × (100 / 1000) = 22 V.',
        'Power conservation: Vp Ip = Vs Is ⇒ Ip = (22 × 2) / 220 = 44 / 220 = 0.2 A.',
        'Check: voltage stepped down 10×, so current stepped up 10× (2 A vs 0.2 A).',
      ],
      selfCheck: ['Applies Vs/Vp = Ns/Np accurately.', 'Uses VpIp = VsIs for ideal transformer.', 'Verifies inverse voltage-current scaling.'],
    },
  ],
  math: [
    {
      id: 'math-slope-tangent',
      title: 'Equation of tangent and normal to a curve',
      kind: 'Worked solution',
      question: 'Find the equations of the tangent and normal to y = x² − 3x + 2 at x = 3.',
      answer: [
        'Point on curve at x = 3: y = 3² − 3(3) + 2 = 2, so the point is (3, 2).',
        'Slope of tangent m = dy/dx = 2x − 3. At x = 3, m = 2(3) − 3 = 3.',
        'Tangent equation: y − 2 = 3(x − 3) ⇒ y = 3x − 7 (or 3x − y − 7 = 0).',
        'Normal slope m_n = −1/m = −1/3. Normal: y − 2 = −(1/3)(x − 3) ⇒ x + 3y − 9 = 0.',
      ],
      selfCheck: ['Computes y-coordinate at x = 3 first.', 'Evaluates dy/dx at x = 3.', 'Uses negative reciprocal slope −1/m for normal.'],
    },
  ],
  english: [
    {
      id: 'eng-correction-rules',
      title: 'Common HSSC-II sentence correction rules',
      kind: 'Short answer',
      question: 'State four high-frequency subject–verb and preposition rules tested in HSSC-II sentence correction.',
      answer: [
        '1. Compound subjects joined by “neither…nor” / “either…or” agree with the nearer noun (Neither the students nor the teacher WAS present).',
        '2. Phrases like “along with”, “as well as”, and “besides” do not make a singular subject plural (Ali, along with his friends, IS coming).',
        '3. Conditional Type-III uses Past Perfect in the if-clause and “would have + V₃” in the main clause (If he HAD worked hard, he WOULD HAVE succeeded).',
        '4. Transitive verbs like “discuss”, “enter”, “resemble”, and “comprise” take direct objects without redundant prepositions (discuss the topic, NOT discuss about).',
      ],
      selfCheck: ['Explains nearer-subject agreement clearly.', 'Distinguishes as well as from and.', 'Gives clean Type-III conditional pattern.'],
    },
  ],
  pakstudies: [
    {
      id: 'pak-three-constitutions-compare',
      title: 'Comparing Pakistan’s 1956, 1962 and 1973 Constitutions',
      kind: 'Long answer',
      question: 'Compare the parliamentary and presidential structures of Pakistan’s 1956, 1962 and 1973 Constitutions.',
      answer: [
        '1956 Constitution (23 March 1956): Introduced a parliamentary system with a unicameral National Assembly, named the country the Islamic Republic of Pakistan, and recognised both Urdu and Bengali as national languages.',
        '1962 Constitution (8 June 1962): Replaced the parliamentary system with a strong presidential system under General Ayub Khan, relying on Basic Democracies (indirect electoral college) and a unicameral legislature.',
        '1973 Constitution (14 August 1973): Established a federal bicameral parliamentary system—National Assembly (population-based) and Senate (equal provincial seats)—with Islam as State Religion and strong fundamental rights guarantees.',
        'All three constitutions incorporated the Objectives Resolution (1949), which became Article 2A of the 1973 Constitution.',
      ],
      selfCheck: ['Correct enactment dates stated.', 'Distinguishes unicameral vs bicameral.', 'Contrasts parliamentary vs presidential authority.'],
    },
  ],
  urdu: [
    {
      id: 'urdu-talmih-kinaya',
      title: 'تلمیح اور کنایہ کا مفہوم اور مثالیں',
      kind: 'Short answer',
      question: 'اردو قواعد و بلاغت میں تلمیح اور کنایہ کی تعریف مثال کے ساتھ بیان کریں۔',
      answer: [
        'تلمیح سے مراد کلام میں کسی مشہور تاریخی، مذہبی یا ادبی واقعے کی طرف مختصر اشارہ کرنا ہے تاکہ پورا پس منظر ذہن میں تازہ ہو جائے؛ مثلاً طوفانِ نوح، کوہِ طور یا آتشِ نمرود کا ذکر۔',
        'کنایہ وہ لفظ یا جملہ ہے جس کے ظاہری معنی بھی درست ہوں، لیکن بولنے والے کا اصل مقصود اس کے پیچھے چھپا ہوا لازمی مفہوم ہو؛ مثلاً کسی کو “سفید ریش” کہنا بزرگ یا معزز ہونے کی طرف اشارہ ہے۔',
        'دونوں صنعتیں نظم و نثر میں اختصار، تاثیر اور ادبی حسن پیدا کرتی ہیں۔',
      ],
      selfCheck: ['تلمیح کی تعریف اور تاریخی/مذہبی مثال موجود ہے۔', 'کنایہ میں حقیقی و مجازی معنی کی گنجائش واضح ہے۔', 'دونوں میں فرق صاف بیان ہے۔'],
    },
  ],
  tarjuma: [
    {
      id: 'quran-shukr-sabr',
      title: 'شکر اور صبر کا باہمی تعلق',
      kind: 'Short answer',
      question: 'قرآنی تعلیمات کی روشنی میں مومن کی زندگی میں شکر اور صبر کی اہمیت بیان کریں۔',
      answer: [
        'شکر کا مفہوم یہ ہے کہ انسان اللہ تعالیٰ کی دی ہوئی نعمتوں—علم، صحت، وقت اور والدین—کو دل سے تسلیم کرے، زبان سے حمد بیان کرے اور انہیں جائز مصرف میں لائے۔',
        'صبر کا مفہوم مشکل حالات، امتحانات اور آزمائشوں میں گھبرانے کے بجائے ثابت قدم رہنا اور نافرمانی سے بچنا ہے۔',
        'قرآن و سنت کی تعلیم کے مطابق نعمت پر شکر نعمتوں میں اضافے کا سبب بنتا ہے اور آزمائش پر صبر انسان کو بلند درجات اور ذہنی سکون عطا کرتا ہے۔',
      ],
      selfCheck: ['شکر کے تین پہلو (دل، زبان، عمل) شامل ہیں۔', 'صبر کا مثبت عملی مفہوم بیان ہے۔', 'مستند مفہوم تک محدود اور واضح زبان استعمال ہے۔'],
    },
  ],
};
