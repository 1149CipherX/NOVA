// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · "HOW TO..." MASTERY GUIDES (`src/data/howToGuides.ts`)
// Practical, visual blueprints for learning fast, staying productive, staying
// ahead in exams & skills — each wired to direct in-app section links.
// ═════════════════════════════════════════════════════════════════════════════

export interface HowToLink {
  moduleId: string;
  target?: string;
  label: string;
}

export interface HowToGuide {
  id: string;
  title: string;
  tagline: string;
  category?: 'Study & Exams' | 'Tech & Skills' | 'Mind & Focus';
  iconKey: 'zap' | 'timer' | 'crown' | 'book' | 'heart' | 'sigma' | 'code' | 'shield' | 'chart';
  accent: string;
  minutes: number;
  steps: { heading: string; detail: string }[];
  pitfall: string;
  links: HowToLink[];
}

export const HOW_TO_GUIDES: HowToGuide[] = [
  {
    id: 'learn-fast',
    title: 'How to Learn Fast',
    tagline: 'Replace passive re-reading with active retrieval & spaced recall.',
    iconKey: 'zap',
    accent: '#8b5cf6',
    minutes: 3,
    steps: [
      { heading: 'Skim the skeleton first', detail: 'Spend 2 minutes scanning headings, formulas, and key diagrams before reading line by line.' },
      { heading: 'Close the page & recall', detail: 'Write or explain the main idea from blank memory before checking notes — struggle builds memory traces.' },
      { heading: 'Interleave + Space reviews', detail: 'Mix 2 related topics (e.g. Physics numericals + Calculus) and revisit hard cards right before forgetting.' },
    ],
    pitfall: 'Highlighting every line feels productive while creating an illusion of competence on exam day.',
    links: [
      { moduleId: 'review', label: 'SRS Review' },
      { moduleId: 'subjects', label: 'ICS Subjects' },
      { moduleId: 'books', label: 'Book Ideas' },
      { moduleId: 'skills', label: 'Skills Studio' },
    ],
  },
  {
    id: 'stay-productive',
    title: 'How to Be Productive',
    tagline: 'Deep single-task sprints without burnout or context-switch tax.',
    iconKey: 'timer',
    accent: '#22d3ee',
    minutes: 3,
    steps: [
      { heading: 'Pick ONE anchor task', detail: 'Write the single most important outcome for the next 25–50 minutes before starting a timer.' },
      { heading: 'Protect uninterrupted blocks', detail: 'Turn on Quiet Study Alerts & Study Mode to hide non-study feeds during focus sprints.' },
      { heading: 'Reset between blocks', detail: 'Use the 5-minute break to hydrate, stretch eyes away from screen, and log completion cleanly.' },
    ],
    pitfall: 'Checking messages mid-problem cuts concentration depth by up to 20 minutes per interruption.',
    links: [
      { moduleId: 'system', label: 'Pomodoro & Habits' },
      { moduleId: 'planner', label: 'Smart Planner' },
      { moduleId: 'lifeos', label: 'Life OS' },
      { moduleId: 'notes', label: 'Sticky Notes' },
    ],
  },
  {
    id: 'stay-ahead',
    title: 'How to Stay Ahead',
    tagline: 'Compete on execution: fix weak areas early & compound daily skills.',
    iconKey: 'crown',
    accent: '#f59e0b',
    minutes: 4,
    steps: [
      { heading: 'Attack weak marks first', detail: 'Check Weak-Topic Smart Radar instead of repeating chapters you already score 90% on.' },
      { heading: 'Convert errors into SRS cards', detail: 'Every missed MCQ is free future marks if captured immediately into spaced repetition.' },
      { heading: 'Keep streaks & speed sharp', detail: 'Spend 3 minutes daily on mental math speed, Python logic, or clean typing accuracy.' },
    ],
    pitfall: 'Waiting until 2 weeks before exams forces panic cramming instead of calm mastery.',
    links: [
      { moduleId: 'examprep', label: 'Exam Strategy' },
      { moduleId: 'exam', label: 'Mock Exam Hall' },
      { moduleId: 'speedcalc', label: 'Speed Math' },
      { moduleId: 'pythonlab', label: 'Python Lab' },
    ],
  },
  {
    id: 'books-retain',
    title: 'How to Remember What You Read',
    tagline: 'Turn great books into permanent mental models and sharp writing.',
    iconKey: 'book',
    accent: '#10b981',
    minutes: 3,
    steps: [
      { heading: 'Ask 2 questions before chapter 1', detail: 'Decide what problem this book solves so your brain filters for actionable insights.' },
      { heading: 'Distill 3 ideas per book', detail: 'Capture concise quotes or principles in your own words — brevity proves understanding.' },
      { heading: 'Revisit saved quotes weekly', detail: 'NOVA tracks your saved themes and surfaces high-signal insights when motivation dips.' },
    ],
    pitfall: 'Collecting dozens of unfinished summaries without applying even one idea this week.',
    links: [
      { moduleId: 'books', label: 'Open Books Section' },
      { moduleId: 'inspire', target: 'saved', label: 'Saved Quotes & Facts' },
      { moduleId: 'writinglab', label: 'Writing Lab' },
    ],
  },
  {
    id: 'health-focus',
    title: 'How to Protect Energy, Sleep & Focus',
    tagline: 'Cognitive stamina starts with hydration, sleep rhythm & micro-breaks.',
    iconKey: 'heart',
    accent: '#fb7185',
    minutes: 3,
    steps: [
      { heading: 'Anchor consistent sleep hours', detail: 'Same wake window stabilizes memory consolidation far better than random weekend catch-up sleep.' },
      { heading: 'Hydrate & move every hour', detail: 'Even mild dehydration measurably slows working memory and mental math speed.' },
      { heading: 'Follow 20-20-20 eye recovery', detail: 'Every 20 minutes look 20 feet away for 20 seconds to prevent study headaches.' },
    ],
    pitfall: 'Sacrificing 2 hours of sleep for late-night cramming erases next-day recall accuracy.',
    links: [
      { moduleId: 'health', label: 'Open Health Section' },
      { moduleId: 'system', label: 'Habit Matrix' },
      { moduleId: 'lifeos', label: 'Daily Routines' },
    ],
  },
  {
    id: 'speed-math',
    title: 'How to Calculate 2× Faster',
    tagline: 'Break hard arithmetic into instant Vedic & factor shortcuts.',
    iconKey: 'sigma',
    accent: '#38bdf8',
    minutes: 3,
    steps: [
      { heading: 'Split percentages around 10% & 1%', detail: 'Compute 15%, 18%, or 25% mentally by combining easy 10%, 5%, and half/quarter chunks.' },
      { heading: 'Memorize squares to 30 & powers of 2', detail: 'Instant recognition turns algebra factoring & CS binary conversions into 1-second lookups.' },
      { heading: 'Sprint daily with a timer', detail: 'Practice 60-second timed rounds in Speed Calculations to lock reflexes under pressure.' },
    ],
    pitfall: 'Reaching for a calculator on trivial 2-digit steps slows physics & math exam pacing.',
    links: [
      { moduleId: 'speedcalc', label: 'Open Speed Math' },
      { moduleId: 'mathlab', label: 'Math Lab' },
      { moduleId: 'formulas', label: 'Formula Vault' },
      { moduleId: 'physicslab', label: 'Physics Lab' },
    ],
  },
  {
    id: 'python-debug',
    title: 'How to Think Like a Programmer',
    tagline: 'Trace state on paper, test boundary cases & write clean small functions.',
    iconKey: 'code',
    accent: '#a855f7',
    minutes: 3,
    steps: [
      { heading: 'Predict output BEFORE running', detail: 'Dry-run variables on paper step-by-step to catch off-by-one and loop errors early.' },
      { heading: 'Test empty, 1-item & negative inputs', detail: 'Edge cases reveal fragile assumptions long before complex logic does.' },
      { heading: 'Build muscle memory via typing', detail: 'Fast symbol accuracy keeps your train of thought flowing while coding.' },
    ],
    pitfall: 'Randomly editing syntax without understanding why the previous trace failed.',
    links: [
      { moduleId: 'pythonlab', label: 'Open Python Lab' },
      { moduleId: 'typing', label: 'Typing Tutor' },
      { moduleId: 'terminal', label: 'Terminal' },
    ],
  },
  {
    id: 'cyber-backup',
    title: 'How to Safeguard Data & Security',
    tagline: 'Keep local backups verified, passphrases strong, and habits sharp.',
    iconKey: 'shield',
    accent: '#34d399',
    minutes: 2,
    steps: [
      { heading: 'Keep encrypted offline backups', detail: 'Export an AES-256-GCM passphrase backup before major device resets or APK updates.' },
      { heading: 'Verify before restoring', detail: 'Use NOVA’s Verify preview to inspect key counts, XP & diffs prior to overwriting storage.' },
      { heading: 'Spot phishing & SQLi patterns', detail: 'Check sender domains, HTTPS certificates, and parameterized queries every time.' },
    ],
    pitfall: 'Assuming local storage lasts forever across OS cleanups without an exported backup file.',
    links: [
      { moduleId: 'settings', target: 'backup', label: 'Backup & Restore' },
      { moduleId: 'cyber', label: 'Cyber Hub' },
      { moduleId: 'network', label: 'Network Tools' },
    ],
  },
  {
    id: 'read-explain-graphs',
    title: 'How to Read & Explain With Graphs',
    tagline: 'Decode axes, slopes, area under curves & asymptotes in 60 seconds.',
    category: 'Study & Exams',
    iconKey: 'chart',
    accent: '#22d3ee',
    minutes: 3,
    steps: [
      { heading: 'Inspect axes, units & origin first', detail: 'Check what quantity sits on x and y, its SI unit, and whether the scale starts at 0 before judging steepness.' },
      { heading: 'Read slope = rate, area = total', detail: 'On v–t graphs, gradient gives acceleration while area gives displacement; on calculus curves, f′(x) gives slope and ∫f dx gives signed area.' },
      { heading: 'Mark peaks, intercepts & limits', detail: 'Spot equilibrium zeros, resonance maxima, half-life drops, and asymptotes before quoting formulas.' },
    ],
    pitfall: 'Assuming a steeper-looking visual line always has a larger rate without checking the y-axis scale.',
    links: [
      { moduleId: 'graphexplainer', label: 'Open Concept Graphs' },
      { moduleId: 'mathlab', label: 'Math Lab' },
      { moduleId: 'physicslab', label: 'Physics Lab' },
    ],
  },
  {
    id: 'solve-numericals',
    title: 'How to Solve Physics Numericals Cleanly',
    tagline: 'A repeatable 4-step workflow that prevents unit & sign traps.',
    category: 'Study & Exams',
    iconKey: 'sigma',
    accent: '#8b5cf6',
    minutes: 3,
    steps: [
      { heading: 'Extract GIVEN + convert to SI first', detail: 'Change cm → m (×10⁻²), km/h → m/s (÷3.6), mA → A (×10⁻³), °C → K (+273.15) before touching equations.' },
      { heading: 'Pick the law with 1 unknown', detail: 'Write the clean symbolic formula (e.g. Q = CV or T = 2π√(L/g)) and rearrange before substituting numbers.' },
      { heading: 'Sanity-check units & scale', detail: 'Compare your answer magnitude with physical reality (e.g. refractive index > 1, car speed < c).' },
    ],
    pitfall: 'Plugging micro-farads (µF) or Celsius directly into SI formulas turns an easy 5-mark problem wrong.',
    links: [
      { moduleId: 'physicslab', label: 'Physics Lab' },
      { moduleId: 'formulas', label: 'Formula Vault' },
      { moduleId: 'graphexplainer', target: 'physics', label: 'Physics Graphs' },
    ],
  },
  {
    id: 'write-essays-precis',
    title: 'How to Write Top-Scoring Essays & Précis',
    tagline: 'Strong thesis claims, tight PEEL paragraphs, and crisp 1/3 compression.',
    category: 'Study & Exams',
    iconKey: 'book',
    accent: '#10b981',
    minutes: 3,
    steps: [
      { heading: 'Build a 1-sentence thesis first', detail: 'State your main position + 2–3 supporting pillars in the opening paragraph so every paragraph stays on track.' },
      { heading: 'Use PEEL inside each body block', detail: 'Point → Evidence/Example → Explain link → mini Link to thesis keeps arguments disciplined.' },
      { heading: 'Précis: strip adjectives, keep tense', detail: 'Write in third person past/present indirect form (~1/3 length) with a short noun-phrase title.' },
    ],
    pitfall: 'Writing long decorative introductions that delay answering the prompt until page 2.',
    links: [
      { moduleId: 'english', label: 'English Course' },
      { moduleId: 'writinglab', label: 'Writing Lab' },
      { moduleId: 'subjects', target: 'english', label: 'English Units' },
    ],
  },
  {
    id: 'think-ahead-chess',
    title: 'How to Spot Tactics & Think Ahead in Chess',
    tagline: 'Check Captures-Checks-Threats before touching any piece.',
    category: 'Tech & Skills',
    iconKey: 'crown',
    accent: '#f59e0b',
    minutes: 3,
    steps: [
      { heading: 'Scan CCT on every turn', detail: 'Look for all forcing Checks first, then Captures, then Threats — forcing moves shrink opponent options.' },
      { heading: 'Guard the back rank & king safety', detail: 'Give your king a breathing pawn (“luft”) early and never leave rooks disconnected behind closed pawns.' },
      { heading: 'Drill 1-move & 2-move patterns daily', detail: 'Train back-rank mates, smothered knights, pins, and batteries until tactical patterns trigger reflexively.' },
    ],
    pitfall: 'Moving the fastest capture on impulse while missing a hidden mate threat on your own king.',
    links: [
      { moduleId: 'chess', target: 'puzzles', label: 'Chess Puzzles' },
      { moduleId: 'chess', label: 'Play Engine' },
      { moduleId: 'brainteasers', label: 'Logic Riddles' },
    ],
  },
  {
    id: 'master-tarjuma-urdu',
    title: 'How to Master Tarjuma-tul-Quran & Urdu',
    tagline: 'Connect Arabic root triplets, sentence markers & Urdu tashreeh structure.',
    category: 'Study & Exams',
    iconKey: 'book',
    accent: '#34d399',
    minutes: 4,
    steps: [
      { heading: 'Break Arabic words to 3-letter roots', detail: 'Spotting roots like ع-ل-م or ش-ك-ر unlocks whole word families in Quranic verses immediately.' },
      { heading: 'Track pronouns & prepositions', detail: 'Spot attached pronouns (ـہٗ، ـہم) and prepositions (ب، لِ، فِی، مِنْ) to keep translation word order crystal clear.' },
      { heading: 'Structure Urdu tashreeh cleanly', detail: 'Open with Hawala-e-Matn/Poet context, write plain accessible meaning, then add thematic depth.' },
    ],
    pitfall: 'Memorising translated lines mechanically without recognising recurring Arabic particles.',
    links: [
      { moduleId: 'subjects', target: 'tarjuma', label: 'Tarjuma Vault' },
      { moduleId: 'subjects', target: 'urdu', label: 'Urdu Vault' },
      { moduleId: 'quran', label: 'Quran & Hadith' },
    ],
  },
  {
    id: 'master-sql-oop',
    title: 'How to Master SQL Normalisation & OOP',
    tagline: 'Design 3NF database tables & clean C++/Python classes without confusion.',
    category: 'Tech & Skills',
    iconKey: 'code',
    accent: '#38bdf8',
    minutes: 3,
    steps: [
      { heading: 'Verify 1NF → 2NF → 3NF sequentially', detail: 'Atomic cells (1NF) → eliminate partial dependency on composite PK (2NF) → eliminate non-key to non-key dependency (3NF).' },
      { heading: 'Remember WHERE before GROUP BY', detail: 'Use WHERE to filter rows early, GROUP BY to bucket, and HAVING strictly for aggregate totals.' },
      { heading: 'Trace Encapsulation vs Polymorphism', detail: 'Keep data fields private (encapsulation) and expose virtual overrides so shared base references adapt cleanly.' },
    ],
    pitfall: 'Putting aggregate COUNT(*) conditions inside SQL WHERE instead of HAVING.',
    links: [
      { moduleId: 'studyhub', label: 'ICS SQL & Logic' },
      { moduleId: 'graphexplainer', target: 'cs', label: 'CS Visual Graphs' },
      { moduleId: 'subjects', target: 'cs', label: 'CS Vault' },
    ],
  },
  {
    id: 'beat-procrastination',
    title: 'How to Start Studying When Motivation Is Zero',
    tagline: 'Lower the startup friction until starting takes less energy than delaying.',
    category: 'Mind & Focus',
    iconKey: 'timer',
    accent: '#fb7185',
    minutes: 2,
    steps: [
      { heading: 'Run the 5-minute honesty contract', detail: 'Promise yourself just 5 minutes on 1 clear micro-step — momentum after minute 3 usually carries you to 25.' },
      { heading: 'Park distractions physically away', detail: 'Turn on NOVA Study Mode + Zen Chrome so only your active subject tools appear on screen.' },
      { heading: 'End sessions mid-clarity', detail: 'Leave a 1-line note of the exact first step for tomorrow so restarting feels effortless.' },
    ],
    pitfall: 'Waiting to “feel inspired” before opening the book—action creates motivation, not the reverse.',
    links: [
      { moduleId: 'system', target: 'pomodoro', label: 'Pomodoro Timer' },
      { moduleId: 'learningpaths', label: '5-Min Courses' },
      { moduleId: 'lifeos', label: 'Life OS Routines' },
    ],
  },
  {
    id: 'verify-claims-sift',
    title: 'How to Verify Info & Think Critically',
    tagline: 'Use the 4-move SIFT check before trusting or forwarding any claim.',
    category: 'Mind & Focus',
    iconKey: 'shield',
    accent: '#a855f7',
    minutes: 2,
    steps: [
      { heading: 'Stop & Investigate the source', detail: 'Pause emotional headlines; ask who published the claim and what evidence or data backs it.' },
      { heading: 'Find better coverage (lateral check)', detail: 'Cross-check reputable encyclopedias (like World Desk Wikipedia) or official educational notices.' },
      { heading: 'Trace back to primary data', detail: 'Look for original papers, official dates, or direct statutes before forming a conclusion.' },
    ],
    pitfall: 'Assuming confident presentation or viral screenshots equal verified accuracy.',
    links: [
      { moduleId: 'worlddesk', label: 'World Desk' },
      { moduleId: 'ethics', label: 'Ethics & Myths' },
      { moduleId: 'cyber', label: 'Cyber Defence' },
    ],
  },
];
