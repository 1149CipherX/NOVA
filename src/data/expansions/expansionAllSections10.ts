// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXPANSION WAVE 10 — Comprehensive Multi-Section Knowledge Pack
// Quotes, STEM/History Facts, HSSC-II Glossary, Logic Riddles, Books,
// Careers, Cyber Defence, Psychology Insights, Ethics, GK Atlas & Urdu Dict.
// ═════════════════════════════════════════════════════════════════════════════
import type { Book } from '../knowledge/books';
import type { Career } from '../knowledge/careers';
import type { Fact, Quote } from '../knowledge/dailyInspire';
import type { GkCapital, GkEntry, GkMcq } from '../knowledge/generalKnowledge';
import type { Term } from '../subjects/glossary';
import type { CyberTechnique, PsychItem } from '../knowledge/knowledge';
import type { Riddle } from '../knowledge/riddles';

export const X15_QUOTES: Quote[] = [
  { id: 'q15_1', text: 'Discipline is choosing between what you want now and what you want most.', by: 'Abraham Lincoln (attributed)', theme: 'Focus' },
  { id: 'q15_2', text: 'It does not matter how slowly you go as long as you do not stop.', by: 'Confucius', theme: 'Effort' },
  { id: 'q15_3', text: 'First, solve the problem. Then, write the code.', by: 'John Johnson', theme: 'Learning' },
  { id: 'q15_4', text: 'Simplicity is prerequisite for reliability.', by: 'Edsger W. Dijkstra', theme: 'Wisdom' },
  { id: 'q15_5', text: 'An investment in knowledge pays the best interest.', by: 'Benjamin Franklin', theme: 'Learning' },
  { id: 'q15_6', text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', by: 'Will Durant', theme: 'Effort' },
  { id: 'q15_7', text: 'Amateurs sit and wait for inspiration; the rest of us just get up and go to work.', by: 'Stephen King', theme: 'Focus' },
  { id: 'q15_8', text: 'Somewhere, something incredible is waiting to be known.', by: 'Carl Sagan', theme: 'Learning' },
  { id: 'q15_9', text: 'Pure mathematics is, in its way, the poetry of logical ideas.', by: 'Albert Einstein', theme: 'Wisdom' },
  { id: 'q15_10', text: 'The secret of getting ahead is getting started.', by: 'Mark Twain', theme: 'Courage' },
  { id: 'q15_11', text: 'Success is the sum of small efforts, repeated day in and day out.', by: 'Robert Collier', theme: 'Effort' },
  { id: 'q15_12', text: 'Reading furnishes the mind only with materials of knowledge; it is thinking that makes what we read ours.', by: 'John Locke', theme: 'Wisdom' },
  { id: 'q15_13', text: 'What we learn with pleasure we never forget.', by: 'Alfred Mercier', theme: 'Learning' },
  { id: 'q15_14', text: 'Education is not the filling of a pail, but the lighting of a fire.', by: 'W. B. Yeats (attributed)', theme: 'Learning' },
  { id: 'q15_15', text: 'Courage is not the absence of fear, but rather the assessment that something else is more important than fear.', by: 'Franklin D. Roosevelt', theme: 'Courage' },
  { id: 'q15_16', text: 'Well done is better than well said.', by: 'Benjamin Franklin', theme: 'Effort' },
  { id: 'q15_17', text: 'He who asks a question is a fool for five minutes; he who does not ask remains a fool forever.', by: 'Chinese Proverb', theme: 'Courage' },
  { id: 'q15_18', text: 'Knowing is not enough; we must apply. Willing is not enough; we must do.', by: 'Johann Wolfgang von Goethe', theme: 'Effort' },
  { id: 'q15_19', text: 'Do not confuse motion and progress. A rocking horse keeps moving but does not make any progress.', by: 'Alfred A. Montapert', theme: 'Focus' },
  { id: 'q15_20', text: 'The more I read, the more I acquire, the more certain I am that I know nothing.', by: 'Voltaire', theme: 'Wisdom' },
];

export const X15_FACTS: Fact[] = [
  { id: 'f15_1', text: 'A single red blood cell completes one full circuit around the human body in roughly 60 seconds.', topic: 'Body & Mind' },
  { id: 'f15_2', text: 'Gottfried Wilhelm Leibniz formally published modern binary arithmetic in 1703, paving the mathematical foundation for digital logic.', topic: 'Computing' },
  { id: 'f15_3', text: 'Olympus Mons on Mars stands roughly 21.9 km tall — nearly three times the elevation of Mount Everest above sea level.', topic: 'Space' },
  { id: 'f15_4', text: 'Every prime number greater than 3 lies within 1 of a multiple of 6 (expressible as 6k ± 1).', topic: 'Math' },
  { id: 'f15_5', text: 'TCP uses a three-way handshake (SYN → SYN-ACK → ACK) to verify bidirectional reachability before reliable data streaming begins.', topic: 'Computing' },
  { id: 'f15_6', text: 'GPS satellites adjust their onboard atomic clocks by ~38 microseconds per day to compensate for special and general relativistic time dilation.', topic: 'Science' },
  { id: 'f15_7', text: 'Human short-term working memory holds roughly four cohesive chunks of information at once, making structured grouping vital for study.', topic: 'Body & Mind' },
  { id: 'f15_8', text: 'QuickSort averages O(n log n) comparisons using divide-and-conquer partitioning around a chosen pivot element.', topic: 'Computing' },
  { id: 'f15_9', text: 'Challenger Deep in the Mariana Trench reaches nearly 10,925 metres below sea level under pressures above 1,000 atmospheres.', topic: 'Nature' },
  { id: 'f15_10', text: 'Sleep spindles during non-REM sleep transfer newly learned patterns from temporary hippocampal buffers into long-term neocortical networks.', topic: 'Body & Mind' },
  { id: 'f15_11', text: 'Fibonacci ratios frequently govern leaf spiral phyllotaxis in plants, maximizing sunlight exposure with minimal shadowing.', topic: 'Math' },
  { id: 'f15_12', text: 'The Baghdadi House of Wisdom translated, preserved, and advanced Greek, Indian, and Persian astronomy, algebra, and optics from the 9th century onward.', topic: 'History' },
  { id: 'f15_13', text: 'Optical fibre cables transmit data pulses using total internal reflection inside ultra-pure silica glass cores.', topic: 'Science' },
  { id: 'f15_14', text: 'Euler’s identity e^(iπ) + 1 = 0 links five foundational constants (0, 1, e, i, π) inside one exact equation.', topic: 'Math' },
  { id: 'f15_15', text: 'Voyager 1, launched in 1977, is the farthest human-made spacecraft from Earth, sending radio signals across over 24 billion kilometres.', topic: 'Space' },
  { id: 'f15_16', text: 'NAND and NOR are called universal logic gates because any Boolean expression can be built exclusively from either gate alone.', topic: 'Computing' },
  { id: 'f15_17', text: 'Mangrove forests along coastal deltas protect shorelines from storm surges while sequestering up to four times more carbon per hectare than inland forests.', topic: 'Nature' },
  { id: 'f15_18', text: 'Taxila near Islamabad flourished from roughly the 6th century BCE to 5th century CE as one of ancient South Asia’s great centres of scholarship.', topic: 'History' },
  { id: 'f15_19', text: 'Superconductors cooled below their critical temperature exhibit zero electrical resistance and expel internal magnetic flux lines (the Meissner effect).', topic: 'Science' },
  { id: 'f15_20', text: 'Unicode UTF-8 encodes common ASCII English letters in 1 byte while seamlessly supporting Urdu, Arabic, and emojis in 2 to 4 bytes.', topic: 'Computing' },
];

export const X15_GLOSSARY: Term[] = [
  { s: 'CS', t: 'Three-way handshake', d: 'TCP connection setup sequence (SYN, SYN-ACK, ACK) establishing synchronized initial sequence numbers cleanly.' },
  { s: 'CS', t: 'Polymorphism', d: 'OOP principle allowing a unified interface or base pointer to invoke derived implementations at runtime (via virtual dispatch).' },
  { s: 'CS', t: 'ACID properties', d: 'Atomicity, Consistency, Isolation, and Durability guarantees ensuring reliable database transactions even after failures.' },
  { s: 'CS', t: 'Hash collision', d: 'Condition where two distinct keys map to the same hash bucket, resolved via chaining or open addressing.' },
  { s: 'CS', t: 'Race condition', d: 'Concurrency defect where final output depends unpredictably on the interleaving timing of competing threads or processes.' },
  { s: 'CS', t: 'Deadlock', d: 'State where two or more processes wait permanently for resources held by one another with no external release.' },
  { s: 'PHY', t: 'Capacitance', d: 'Ratio of electric charge stored per unit potential difference across conductors (C = Q/V, measured in farads).' },
  { s: 'PHY', t: 'Work function', d: 'Minimum photon energy needed to eject an electron from a metal surface in the photoelectric effect (Φ = hf₀).' },
  { s: 'PHY', t: 'Resonant frequency', d: 'Natural oscillation frequency at which a driven system or RLC circuit transfers maximum amplitude/power.' },
  { s: 'PHY', t: 'Lenz’s Law', d: 'Direction of an induced EMF always opposes the change in magnetic flux that produces it (conservation of energy).' },
  { s: 'PHY', t: 'Schwarzschild radius', d: 'Critical radius inside which an object’s escape velocity exceeds the speed of light, forming a black hole horizon.' },
  { s: 'MATH', t: 'Gradient vector', d: 'Multivariable derivative vector pointing along the steepest rate of increase of a scalar field.' },
  { s: 'MATH', t: 'Eigenvalue', d: 'Scalar factor λ by which a linear transformation scales an associated nonzero eigenvector (Av = λv).' },
  { s: 'MATH', t: 'Inflection point', d: 'Point along a curve where concavity reverses sign (often where f″(x) = 0 and changes sign).' },
  { s: 'MATH', t: 'Asymptote', d: 'Line approached arbitrarily closely by a curve as x or y tends toward infinity.' },
  { s: 'ENG', t: 'Thesis statement', d: 'Focused sentence in an essay introduction asserting the central arguable claim and direction cleanly.' },
  { s: 'ENG', t: 'Oxymoron', d: 'Figure of speech juxtaposing two seemingly contradictory terms for rhetorical sharpness (e.g., “deafening silence”).' },
  { s: 'ENG', t: 'Anaphora', d: 'Deliberate repetition of a word or phrase at the start of successive clauses for rhythm and emphasis.' },
  { s: 'PAK', t: 'Bicamerality', d: 'Two-house legislature (National Assembly by population + Senate with equal provincial seats in the 1973 Constitution).' },
  { s: 'PAK', t: 'Objectives Resolution', d: '1949 constitutional resolution stating sovereignty belongs to Allah and guaranteeing Islamic principles, democracy & minority rights.' },
];

export const X15_RIDDLES: Riddle[] = [
  { id: 'r15_1', kind: 'Computer Science', q: 'I work even when nobody calls me first, yet if you forget my base case I run forever until memory snaps. What am I?', a: 'A recursive function', hint: 'A function that invokes itself.' },
  { id: 'r15_2', kind: 'Computer Science', q: 'Last to enter my narrow room is always first out of the door, yet browsers love me for Undo and Back buttons. What data structure am I?', a: 'A stack (LIFO)', hint: 'Last-In, First-Out.' },
  { id: 'r15_3', kind: 'Computer Science', q: 'I split a sorted shelf in half on every guess so checking a billion names takes only 30 peeks. What algorithm am I?', a: 'Binary search', hint: 'Time complexity O(log n).' },
  { id: 'r15_4', kind: 'Computer Science', q: 'I look like a question on your webpage and wear a trusted name, yet my invisible characters steal passwords via input boxes. What attack am I?', a: 'SQL injection / XSS (form injection)', hint: 'Never concatenate untrusted user input straight into queries or HTML.' },
  { id: 'r15_5', kind: 'Math & Logic', q: 'A ladder sits at 5 m length with its base 3 m from a vertical wall. How high up the wall does its top reach?', a: '4 metres', hint: 'Notice the classic 3-4-5 right triangle.' },
  { id: 'r15_6', kind: 'Math & Logic', q: 'If two trains 120 km apart head straight toward each other at 40 km/h and 20 km/h, in how many hours do they meet?', a: '2 hours', hint: 'Add their closing speeds together.' },
  { id: 'r15_7', kind: 'Math & Logic', q: 'I am an odd number. Take away just one letter from my English spelling and I become even. What number am I?', a: 'Seven (remove s → even)', hint: 'Spell numbers from one to nine.' },
  { id: 'r15_8', kind: 'Math & Logic', q: 'A lily pond doubles in leaf area every day and fills the whole pond on day 24. On which day was it half full?', a: 'Day 23', hint: 'Work backwards one doubling step.' },
  { id: 'r15_9', kind: 'Word', q: 'I bind a whole essay around one central promise without repeating the title word-for-word. What sentence am I?', a: 'A thesis statement', hint: 'Found near the end of your opening paragraph.' },
  { id: 'r15_10', kind: 'Word', q: 'What five-letter word becomes shorter when you add two letters to the end of it?', a: 'Short (+ “er” = shorter)', hint: 'Think literally about the word itself.' },
];

export const X15_BOOKS: Book[] = [
  {
    id: 'make-it-stick-w10', title: 'Make It Stick: The Science of Successful Learning', author: 'Peter C. Brown, Henry L. Roediger III & Mark A. McDaniel', year: 2014, cat: 'Learning & Study', level: 'Easy',
    blurb: 'Cognitive psychology proof that active retrieval, spacing, and interleaving outperform rereading.',
    summary: 'Three researchers synthesize decades of memory studies to overturn popular study myths. Re-reading notes feels fluent and effortless, yet testing yourself cold, spacing practice across days, and mixing varied problem types (interleaving) builds far stronger exam retention.',
    ideas: ['Frequent low-stakes self-testing doubles durable recall vs passive rereading.', 'Mixing related topic types forces discrimination before picking a formula.', 'Generation (trying before reading the hint) primes deeper neural encoding.', 'Calibration quizzes reveal false overconfidence early.'],
    takeaway: 'Quiz yourself on blank paper after finishing every single chapter before moving on.',
    fit: 'Scientific blueprint behind NOVA’s SRS flashcards and mixed Quick Quiz.',
  },
  {
    id: 'structures-gordon-w10', title: 'Structures: Or Why Things Don’t Fall Down', author: 'J. E. Gordon', year: 1978, cat: 'Science & Math', level: 'Medium',
    blurb: 'Accessible physics of stress, strain, elasticity, torque, and why bridges and bones hold weight.',
    summary: 'Gordon brings mechanics to life without dense equations, showing how tension, compression, shear, bending moments, and Young’s modulus govern buildings, airplanes, trees, and human tendons alike.',
    ideas: ['Stress = force per unit area; Strain = fractional deformation.', 'Triangles resist shear deformation without flexing—why trusses dominate bridges.', 'Crack propagation concentrates stress sharply at sharp corners (why portholes are rounded).', 'Resonance must be damped in structures to survive rhythmic wind gusts.'],
    takeaway: 'Connect Hooke’s law and Young’s modulus directly to real trusses and springs around you.',
    fit: 'Deepens Physics mechanics, elasticity, and resonance intuition.',
  },
  {
    id: 'ultralearning-young-w10', title: 'Ultralearning', author: 'Scott H. Young', year: 2019, cat: 'Learning & Study', level: 'Medium',
    blurb: 'Nine tactical principles for mastering demanding technical skills quickly through direct practice.',
    summary: 'Drawing on accelerated learning experiments, Young highlights metalearning (mapping sub-skills first), directness (doing the real task early instead of circling tutorials), ruthless feedback loops, and targeted drills on the single step slowing you down.',
    ideas: ['Draw a concise concept map of facts, concepts, and procedures before starting.', 'Directness: practice solving actual problems rather than only watching lectures.', 'Drill your weakest bottleneck sub-skill separately until fluent.', 'Invite fast corrective feedback instead of avoiding mistakes.'],
    takeaway: 'Spend 5 minutes mapping a subject into Facts vs Visual Graphs vs Drills before studying.',
    fit: 'Complements NOVA Concept Graphs, Learning Paths, and Weak-Topic Radar.',
  },
  {
    id: 'code-petzold-w10', title: 'Code: The Hidden Language of Computer Hardware and Software', author: 'Charles Petzold', year: 1999, cat: 'Computing & Tech', level: 'Easy',
    blurb: 'Builds seamlessly from telegraph relays and binary switches all the way to logic gates and CPUs.',
    summary: 'Starting from flashlights and Morse code, Petzold guides readers cleanly through binary numbers, AND/OR/XOR gates, half-adders, flip-flop memory latches, clocks, assembly instructions, and high-level languages.',
    ideas: ['Two states (high/low voltage) encode all numbers, text, and instructions reliably.', 'Combining XOR and AND creates a Binary Half-Adder circuit.', 'Feedback loops in flip-flop gates hold persistent 1-bit memory.', 'Operating systems abstract hardware registers cleanly for programmers.'],
    takeaway: 'Sketch the truth table of a Half-Adder (Sum = A ⊕ B, Carry = A · B) by hand.',
    fit: 'Unifies ICS Digital Logic Gates, Binary Systems, and Computer Architecture.',
  },
];

export const X15_CAREERS: Career[] = [
  {
    id: 'bioinformatics', title: 'Bioinformatics / Computational Biologist', tags: ['data', 'research', 'build'],
    what: 'Uses Python, algorithms, and statistics to analyse DNA sequences, protein structures, and genomic medicine.',
    skills: ['Python / R & biological databases', 'Probability & statistical inference', 'Sequence alignment algorithms', 'Clear scientific writing'],
    path: ['BS Bioinformatics / Computational Biology / CS', 'Wet-lab or computational research internship', 'MS / Genomics analyst role'],
    prepNow: ['Master string slicing and dictionaries in Python', 'Study probability & exponential growth models'], tests: ['University entry tests; confirm Biology/ICS subject rules'],
  },
  {
    id: 'renewable-energy-eng', title: 'Renewable Energy & Power Systems Specialist', tags: ['hardware', 'research', 'design'],
    what: 'Designs solar PV microgrids, smart inverters, battery storage systems, and efficient power distribution.',
    skills: ['AC circuits, power factor & transformers', 'Thermodynamics & solar geometry', 'Systems modelling & telemetry', 'Safety standards'],
    path: ['BS Electrical / Energy Systems Engineering or Physics', 'Solar / grid telemetry project', 'Engineering accreditation & fieldwork'],
    prepNow: ['Master Physics AC, Transformers, Capacitors & Climate units', 'Explore electricity cost/load calculations'], tests: ['ECAT / NET / NUST / PIEAS tests — verify ICS vs FSc engineering rules per university'],
  },
  {
    id: 'edtech-designer', title: 'EdTech Product & Learning Experience Designer', tags: ['design', 'people', 'build'],
    what: 'Builds interactive educational apps, visual explainers, and adaptive spaced-repetition tools for students.',
    skills: ['UI/UX accessibility & micro-interactions', 'Cognitive science (SRS, active recall)', 'Frontend HTML/CSS/TS + SVG diagrams', 'Curriculum mapping'],
    path: ['BS CS / HCI / Media Design', 'Build interactive learning mini-apps', 'EdTech product internship'],
    prepNow: ['Study NOVA’s SRS + Graph Explainer layouts and design 1 concept diagram on paper', 'Practise clear visual hierarchy'], tests: ['University entry tests + design portfolio'],
  },
  {
    id: 'mobile-app-dev', title: 'Offline-First Mobile App Developer', tags: ['build', 'design', 'secure'],
    what: 'Creates fast Android/iOS apps with local databases, biometric security, and responsive touch interfaces.',
    skills: ['TypeScript / Kotlin / Swift', 'IndexedDB / SQLite local persistence', 'Encryption & keystore basics', 'Battery & memory profiling'],
    path: ['BS CS / Software Engineering', 'Ship offline utility apps & open-source tools', 'Mobile engineering internship'],
    prepNow: ['Build small TypeScript or Python utilities and test edge cases systematically', 'Learn APK security & permissions hygiene'], tests: ['FAST / COMSATS / NUST NET / university entry tests'],
  },
];

export const X15_CYBER: CyberTechnique[] = [
  { t: 'BGP route hijacking', c: 'Network', d: 'Malicious autonomous systems advertise unauthorized IP prefixes to divert Internet traffic paths.', fix: 'RPKI route origin validation & end-to-end TLS encryption' },
  { t: 'Lockfile integrity tampering', c: 'Web', d: 'Edited dependency lockfiles silently swap vetted libraries for Trojanized mirrors on build.', fix: 'Audit lockfile diffs & verify cryptographic package hashes' },
  { t: 'SIM-PIN & carrier port lock', c: 'Mobile', d: 'Default 0000 SIM PIN lets thieves read OTP SMS even if they extract your SIM card.', fix: 'Enable a custom SIM PIN + ask carrier for port-out lock' },
  { t: 'Stale Wi-Fi saved networks', c: 'Network', d: 'Phones broadcast probe requests for old café SSIDs, letting rogue APs impersonate them.', fix: 'Forget public networks after use & keep MAC randomization on' },
  { t: 'Shadow backup tokens', c: 'Privacy', d: 'Exported cloud API keys or session dumps sit unencrypted in Downloads folders.', fix: 'Use encrypted passphrases & shred temporary unencrypted exports' },
  { t: 'Localhost DNS rebinding', c: 'Web', d: 'Short-TTL attacker DNS swings a browser domain onto 127.0.0.1 to poke unauthenticated local dev APIs.', fix: 'Validate Host headers strictly & bind dev tools carefully' },
  { t: 'Zero-trust device posture', c: 'Defence', d: 'Assuming LAN Wi-Fi is safe lets lateral attackers probe unauthenticated ports.', fix: 'Encrypt backups, enable OS firewall & verify TLS certificates' },
  { t: 'Memory dumping on unlocked PC', c: 'Forensics', d: 'Leaving unlocked laptops lets passersby capture hibernation/RAM secrets in seconds.', fix: 'Win+L / Ctrl+Cmd+Q lock every single time you step away' },
  { t: 'Fake captive portal splash', c: 'Network', d: 'Rogue hotspot asks for your social/email password to grant “free Wi-Fi”.', fix: 'Legitimate Wi-Fi logins never require your personal Google or bank password' },
  { t: 'Split-tunnel DNS leak', c: 'Privacy', d: 'Misconfigured VPNs route web pages through tunnels while leaking plain DNS queries to local routers.', fix: 'Enable encrypted DNS-over-HTTPS & strict VPN kill-switch rules' },
];

export const X15_PSYCH: PsychItem[] = [
  { t: 'Dual-coding memory advantage', c: 'Effect', d: 'Combining concise verbal notes with visual graphs activates two separate recall pathways simultaneously.' },
  { t: 'Zeigarnik interrupted-task tension', c: 'Effect', d: 'Unfinished tasks stay active in working memory, explaining why starting a tiny step eases procrastination.' },
  { t: 'Method of Loci memory palace', c: 'Effect', d: 'Anchoring ordered lists along familiar physical rooms dramatically accelerates sequential recall.' },
  { t: 'Desirable difficulty principle', c: 'Effect', d: 'Conditions that feel slightly effortful during learning (testing, varied sets) yield superior long-term mastery.' },
  { t: 'State-dependent retrieval cue', c: 'Effect', d: 'Rehearsing calmly in exam-like quiet conditions aligns mental context closely with the real test hall.' },
  { t: 'Pygmalion expectation boost', c: 'Experiment', d: 'High, constructive expectations backed by specific feedback measurably lift learner persistence and outcomes.' },
  { t: 'Serial position edge bias', c: 'Bias', d: 'Recall stays sharpest for the very first and last items in a sequence (primacy & recency) while middles blur.' },
  { t: 'Overjustification external reward trap', c: 'Effect', d: 'Heavy focus solely on external rewards can undermine intrinsic curiosity unless tied to genuine skill mastery.' },
];

export const X15_LEGAL_MYTHS: { myth: string; fact: string }[] = [
  { myth: 'Forwarding an unverified screenshot about someone carries zero legal responsibility because you didn’t create it.', fact: 'Re-publishing defamatory, harassing, or manipulated private media knowingly can trigger PECA/defamation liability.' },
  { myth: 'Using “Private/Incognito” browser mode makes traffic invisible to school Wi-Fi or your ISP.', fact: 'Incognito only prevents saving local browser history; routers, DNS resolvers, and websites still observe network requests.' },
  { myth: 'Deleting a file from Recycle Bin immediately erases every trace from storage.', fact: 'Standard deletion removes directory pointers first; sensitive files remain recoverable until overwritten or encrypted.' },
];

export const X15_ETHIC_SCENARIOS: { sit: string; opts: string[]; best: number; why: string }[] = [
  {
    sit: 'A classmate asks for your entire assignment file 10 minutes before submission because they didn’t start.',
    opts: ['Email the whole file so they submit your work verbatim', 'Share a quick 3-bullet outline & guide them on one example to write their own', 'Mock them in the class group chat'],
    best: 1,
    why: 'Helping a peer learn the structure maintains academic honesty while still showing genuine kindness.',
  },
  {
    sit: 'You discover an open college portal URL exposing other students’ marks sheets without login.',
    opts: ['Download everyone’s sheets for fun', 'Report the URL responsibly once to the IT/admin coordinator and close it', 'Post the link on public social media'],
    best: 1,
    why: 'Coordinated disclosure to the system owner protects fellow students without unauthorized data access.',
  },
  {
    sit: 'An AI assistant writes a confident citation for your essay, but you haven’t opened or checked the original paper.',
    opts: ['Paste the citation blindly into the bibliography', 'Verify the actual primary source or remove any unverified citation cleanly', 'Change two words and assume the citation is real'],
    best: 1,
    why: 'Fabricated citations undermine credibility; always verify every reference against the primary source.',
  },
];

export const X15_GK_ITEMS: GkEntry[] = [
  {
    id: 'gk15_cpec_gwadar', cat: 'Pakistan GK',
    q: 'Deep-water Arabian Sea port in Balochistan central to regional maritime trade',
    a: 'Gwadar Port sits on the Makran coast near the mouth of the Strait of Hormuz, linking western China/CPEC overland corridors with sea lanes.',
    examTip: 'Remember: Gwadar transferred administratively from Oman to Pakistan on 8 September 1958 during PM Feroz Khan Noon’s tenure.',
    tags: ['gwadar', 'balochistan', 'cpec', 'port'],
  },
  {
    id: 'gk15_pak_dams', cat: 'Pakistan GK',
    q: 'Major multi-purpose hydroelectric & irrigation reservoirs of Pakistan',
    a: 'Tarbela Dam (world’s largest earth-filled dam, Indus River, KPK); Mangla Dam (Jhelum River, Azad Kashmir/Punjab); Warsak Dam (Kabul River); Hub Dam (Hub River, Sindh/Balochistan).',
    examTip: 'Pair rivers accurately: Tarbela → Indus; Mangla → Jhelum; Warsak → Kabul.',
    tags: ['dams', 'tarbela', 'mangla', 'warsak'],
  },
  {
    id: 'gk15_noble_abdus', cat: 'Science & Space',
    q: 'First Pakistani Nobel Laureate & field of discovery',
    a: 'Prof. Dr. Abdus Salam won the 1979 Nobel Prize in Physics (shared with Sheldon Glashow & Steven Weinberg) for unifying the weak nuclear and electromagnetic forces.',
    examTip: 'Dr. Abdus Salam also founded the International Centre for Theoretical Physics (ICTP) in Trieste, Italy (1964) for developing-world scientists.',
    tags: ['abdus salam', 'nobel', 'physics', '1979'],
  },
  {
    id: 'gk15_layers_atmos', cat: 'Science & Space',
    q: 'Order of Earth’s atmospheric layers from surface upward',
    a: 'Troposphere (weather occurs here, ~0–12 km) → Stratosphere (ozone layer O₃, ~12–50 km) → Mesosphere (meteors burn, ~50–85 km) → Thermosphere (aurora & ISS, ~85–600 km) → Exosphere.',
    examTip: 'Mnemonic downward-up: “The Smart Man Takes Exams” (Troposphere, Stratosphere, Mesosphere, Thermosphere, Exosphere).',
    tags: ['atmosphere', 'ozone', 'troposphere', 'stratosphere'],
  },
  {
    id: 'gk15_un_organs', cat: 'Organisations',
    q: 'Six principal organs of the United Nations (1945)',
    a: '1) General Assembly, 2) Security Council (15 members: 5 permanent P5 + 10 elected), 3) Economic & Social Council (ECOSOC), 4) Trusteeship Council (suspended 1994), 5) International Court of Justice (ICJ, The Hague), 6) Secretariat.',
    examTip: 'Five organs sit in New York; only the ICJ (International Court of Justice) sits in The Hague, Netherlands.',
    tags: ['un', 'security council', 'icj', 'the hague'],
  },
  {
    id: 'gk15_pakistan_census', cat: 'Pakistan GK',
    q: 'Provinces, federating units & major borders of Pakistan',
    a: 'Provinces: Punjab, Sindh, Khyber Pakhtunkhwa, Balochistan · Units: Islamabad Capital Territory, Azad Jammu & Kashmir, Gilgit-Baltistan · Borders: India (east), Afghanistan (north-west/Durand Line), Iran (south-west), China (north-east), Arabian Sea (south).',
    examTip: 'Pakistan coastline stretches ~1,046 km along Sindh (~300 km) and Balochistan (~746 km Makran coast).',
    tags: ['provinces', 'coastline', 'borders', 'geography'],
  },
];

export const X15_GK_CAPITALS: GkCapital[] = [
  { country: 'Norway', capital: 'Oslo', currency: 'Norwegian Krone (NOK)', region: 'Europe' },
  { country: 'Sweden', capital: 'Stockholm', currency: 'Swedish Krona (SEK)', region: 'Europe' },
  { country: 'Denmark', capital: 'Copenhagen', currency: 'Danish Krone (DKK)', region: 'Europe' },
  { country: 'Austria', capital: 'Vienna', currency: 'Euro (EUR)', region: 'Europe', note: 'Hosts OPEC & IAEA headquarters' },
  { country: 'Belgium', capital: 'Brussels', currency: 'Euro (EUR)', region: 'Europe', note: 'EU & NATO headquarters' },
  { country: 'Morocco', capital: 'Rabat', currency: 'Moroccan Dirham (MAD)', region: 'Africa', note: 'Trap: Rabat is capital, not Casablanca or Marrakech' },
  { country: 'Jordan', capital: 'Amman', currency: 'Jordanian Dinar (JOD)', region: 'Middle East' },
  { country: 'Oman', capital: 'Muscat', currency: 'Omani Rial (OMR)', region: 'Middle East' },
  { country: 'Azerbaijan', capital: 'Baku', currency: 'Azerbaijani Manat (AZN)', region: 'Asia', note: 'Caspian Sea hub; OIC & ECO member' },
  { country: 'Uzbekistan', capital: 'Tashkent', currency: 'Uzbekistani Som (UZS)', region: 'Asia', note: 'Tashkent Declaration signed 1966' },
];

export const X15_GK_MCQS: GkMcq[] = [
  { cat: 'Organisations', q: 'How many permanent veto-holding members (P5) sit on the UN Security Council?', o: ['3', '5', '7', '15'], a: 1, why: 'The Security Council has 15 total members: 5 permanent (China, France, Russia, UK, USA) plus 10 elected two-year members.' },
  { cat: 'Science & Space', q: 'In which atmospheric layer is the protective Ozone Layer primarily concentrated?', o: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Exosphere'], a: 1, why: 'Roughly 90% of atmospheric ozone resides in the Stratosphere (~15–35 km), absorbing harmful UV-B/UV-C radiation.' },
  { cat: 'Pakistan GK', q: 'In which year was Gwadar transferred from Oman to Pakistan?', o: ['1947', '1958', '1965', '1973'], a: 1, why: 'Pakistan purchased and formally took administrative control of Gwadar enclave on 8 September 1958.' },
  { cat: 'World Geography', q: 'What is the capital city of Morocco?', o: ['Casablanca', 'Marrakech', 'Rabat', 'Fez'], a: 2, why: 'Rabat is Morocco’s political capital, whereas Casablanca is the largest commercial port.' },
  { cat: 'History & Milestones', q: 'Which city hosted the 1966 peace declaration following the 1965 Indo-Pak War?', o: ['Almaty', 'Tashkent', 'Ankara', 'Jeddah'], a: 1, why: 'The Tashkent Declaration was signed in Tashkent, Uzbekistan (then USSR) on 10 January 1966.' },
];

export const X15_URDU_DICT: { u: string; r: string; e: string }[] = [
  { u: 'تدبر', r: 'tadabbur', e: 'deep reflection / deliberation' },
  { u: 'استقامت', r: 'istiqamat', e: 'steadfastness / perseverance' },
  { u: 'توازن', r: 'tawazun', e: 'balance / equilibrium' },
  { u: 'تجزیہ', r: 'tajziya', e: 'analysis / breakdown' },
  { u: 'مشاہدہ', r: 'mushahida', e: 'observation' },
  { u: 'موازنہ', r: 'muwazna', e: 'comparison' },
  { u: 'استدلال', r: 'istidlal', e: 'logical reasoning / deduction' },
  { u: 'تفہیم', r: 'tafheem', e: 'comprehension / understanding' },
  { u: 'تحقیق', r: 'tahqeeq', e: 'research / verification' },
  { u: 'شعور', r: 'shaoor', e: 'awareness / consciousness' },
  { u: 'اختراع', r: 'ikhtira', e: 'invention / innovation' },
  { u: 'پائیداری', r: 'paedari', e: 'durability / sustainability' },
];
