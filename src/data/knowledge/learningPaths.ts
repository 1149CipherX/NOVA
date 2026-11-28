// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · LEARNING PATHS & GUIDED COURSES
// Interactive mini-courses with lessons, worked examples, key takeaways,
// deep-linkable subject practice tools, and balanced mastery checkpoints.
// ═════════════════════════════════════════════════════════════════════════════
import type { Mcq } from '../subjects/study';

export type CourseCategory = 'Study Skills' | 'Sciences' | 'Languages' | 'Life & Tech';

export interface LearningStep {
  title: string;
  minutes: number;
  body: string[];
  example?: string;
  keyTakeaway?: string;
}

export interface LearningPath {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  category?: CourseCategory;
  level?: 'Foundation' | 'Core' | 'Mastery';
  tool: { id: string; label: string; target?: string };
  steps: LearningStep[];
  checkpoint: Mcq[];
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'exam-momentum',
    title: 'Exam Momentum',
    subtitle: 'Turn revision into a repeatable, data-driven FBISE system.',
    icon: '◈',
    category: 'Study Skills',
    level: 'Foundation',
    tool: { id: 'examprep', label: 'Open Exam Prep' },
    steps: [
      {
        title: 'Turn the syllabus into targets',
        minutes: 3,
        body: [
          'Split each subject into examinable headings, then label each one strong, shaky, or new.',
          'Give weak and high-mark topics earlier practice slots. A visible next action beats a vague promise to “study more.”',
        ],
        example: 'Physics Week Plan: 1) Gauss’s Law (shaky → Tue), 2) RLC Resonance (new → Thu), 3) SHM Formulas (strong → 10m Sat quiz).',
        keyTakeaway: 'Measure study by closed SLOs and fixed errors, never by passive hours spent staring at open pages.',
      },
      {
        title: 'Recall before you review',
        minutes: 3,
        body: [
          'Close the book and write or say everything you remember about one heading. This is retrieval practice.',
          'Open your notes only after the attempt; correct gaps in a different color and turn one important miss into a question.',
        ],
        example: 'Blank-sheet drill: write all 4 Maxwell/Kirchhoff/Carnot equations from memory before checking Formula Vault.',
        keyTakeaway: 'Struggling to recall strengthens neural pathways far more effectively than highlighting.',
      },
      {
        title: 'Practise under exam conditions',
        minutes: 4,
        body: [
          'Use a short timed question set before attempting a whole paper. Put away hints and check the mark scheme only after the attempt.',
          'After checking, record both the mark and the reason for each lost mark: knowledge, method, reading, or timing.',
        ],
        example: '15-minute sprint: 15 MCQs with 0 hints, then tag every miss in Exam Prep’s Mistake Log.',
        keyTakeaway: 'Timed mini-sprints expose pacing and reading-trap losses early while stakes are zero.',
      },
      {
        title: 'Close the loop on mistakes',
        minutes: 3,
        body: [
          'Convert recurring mistakes into a one-line rule or a fresh flashcard prompt.',
          'Schedule the prompt for another day. A later retrieval attempt tells you more than rereading the correction immediately.',
        ],
        example: 'Missed card: “In transformer Vs/Vp = Ns/Np, current ratio reverses (Ip/Is).” → Synced to Review SRS.',
        keyTakeaway: 'Every mistake log entry should produce one testable flashcard or formula check.',
      },
      {
        title: 'Pre-exam 48-hour taper',
        minutes: 4,
        body: [
          'Two days before a board paper, stop cramming unfamiliar derivations and switch strictly to Formula Vault, definitions, high-yield SLOs, and sleep.',
          'Pack admit card, calculator, black/blue pens, and geometry tools the night before so exam morning stays calm.',
        ],
        example: 'Evening before exam: 20m Review SRS + 10m diagram labels + 8h sleep.',
        keyTakeaway: 'Rested working memory retrieves formulas faster than an exhausted brain pulling an all-nighter.',
      },
    ],
    checkpoint: [
      { q: 'What is the most useful first step when a chapter feels too large to revise?', o: ['Reread every page without a target', 'Break it into examinable headings and identify weak areas', 'Make the longest possible notes', 'Wait until the night before the paper'], a: 1, why: 'A syllabus map turns a large chapter into visible, prioritised actions.' },
      { q: 'When should you check notes during active recall?', o: ['Before attempting to remember anything', 'Only after making an honest recall attempt', 'Every few seconds while copying', 'Never, even to correct an error'], a: 1, why: 'First retrieving from memory reveals what you know; then checking lets you correct gaps.' },
      { q: 'What should a useful mistake log capture?', o: ['Only the final mark', 'The cause of the lost mark and a concrete next action', 'A list of pages read', 'The names of classmates who scored higher'], a: 1, why: 'A diagnosed error plus a next action makes the next practice session targeted.' },
      { q: 'Why practise some questions with a timer?', o: ['To skip checking your work', 'To rehearse pacing under conditions closer to the paper', 'To guarantee every question is easy', 'To avoid learning the method'], a: 1, why: 'Timed practice helps you apply knowledge while managing the paper’s time limit.' },
      { q: 'What is the smartest approach in the final 24 hours before a board exam?', o: ['Pull an all-nighter trying brand-new chapters', 'Do light high-yield formula/SRS review and protect full sleep', 'Stop checking units in numericals', 'Ignore instructions on past papers'], a: 1, why: 'Consolidated memory and restful sleep give cleaner recall and fewer careless slips.' },
    ],
  },
  {
    id: 'python-foundations',
    title: 'Python Foundations',
    subtitle: 'Build small, predictable programs you can trace and explain.',
    icon: '⌘',
    category: 'Sciences',
    level: 'Foundation',
    tool: { id: 'pythonlab', label: 'Open Python Lab' },
    steps: [
      {
        title: 'Values, types, and clean naming',
        minutes: 4,
        body: [
          'Every value has a data type: int (whole numbers), float (decimals), str (text in quotes), bool (True/False), and list ([...]).',
          'For example, 12 supports arithmetic whereas "12" concatenates text. Name variables clearly for what they represent.',
        ],
        example: 'total_marks = 85; ratio = total_marks / 100; status = "Pass"',
        keyTakeaway: 'Knowing a variable’s exact type prevents silent string-vs-number errors.',
      },
      {
        title: 'Branch with clear conditions',
        minutes: 4,
        body: [
          'An if/elif/else chain picks exactly one branch from top to bottom based on Boolean comparisons (==, !=, <, >=) and logical operators (and, or, not).',
          'Order ranges cleanly from highest threshold downward so earlier checks do not shadow narrower ones.',
        ],
        example: 'if score >= 80: grade = "A"\nelif score >= 60: grade = "B"\nelse: grade = "Review"',
        keyTakeaway: 'Test boundary inputs like 80 and 79 to verify every inequality sign.',
      },
      {
        title: 'Repeat work with loops',
        minutes: 4,
        body: [
          'Use a for loop when iterating over a list or fixed range(start, stop, step). Remember range(3) yields 0, 1, 2.',
          'Use a while loop when repetition depends on a live condition, updating the loop variable inside so it terminates cleanly.',
        ],
        example: 'total = 0\nfor n in range(1, 6):\n    total += n  # 15',
        keyTakeaway: 'Trace every iteration row by row before trusting any loop sum or counter.',
      },
      {
        title: 'Lists, indexing, and accumulation',
        minutes: 4,
        body: [
          'Lists store ordered items indexed from 0; negative index -1 fetches the final element directly.',
          'Use built-ins like len(items), sum(items), min(), and max() alongside clear loop patterns to count or filter items.',
        ],
        example: 'scores = [68, 84, 91]\navg = sum(scores) / len(scores)',
        keyTakeaway: 'Zero-based indexing means the last index of a list of length n is always n - 1.',
      },
      {
        title: 'Package logic into pure functions',
        minutes: 4,
        body: [
          'A function turns a reusable calculation into def name(params): ... return result.',
          'Prefer returning values instead of mixing side-effect prints inside helper functions so they compose easily and pass tests.',
        ],
        example: 'def celsius_to_kelvin(c):\n    return c + 273.15',
        keyTakeaway: 'Small functions tested on normal, boundary, and empty inputs keep programs easy to debug.',
      },
    ],
    checkpoint: [
      { q: 'What is the type of the Python value "12"?', o: ['Integer', 'Float', 'String', 'Boolean'], a: 2, why: 'Quotation marks make this a string containing two characters.' },
      { q: 'What does range(3) produce when iterated in Python?', o: ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3', '3 only'], a: 1, why: 'The stop value is excluded, so the sequence begins at zero and ends at two.' },
      { q: 'What does a function parameter represent?', o: ['An input name that receives a value when the function is called', 'A comment that Python executes', 'A guaranteed global variable', 'A loop that runs forever'], a: 0, why: 'A parameter is a named input to a function.' },
      { q: 'Why test a boundary value?', o: ['It proves every possible input is safe', 'It checks behavior near an edge of the allowed input range', 'It replaces reading the function', 'It makes the code run without values'], a: 1, why: 'Boundary tests target edge cases where off-by-one and validation errors often appear.' },
      { q: 'What does nums[-1] return for nums = [10, 20, 30, 40]?', o: ['10', '20', '40', 'An empty list'], a: 2, why: 'Negative index -1 accesses the last element of any non-empty Python sequence.' },
    ],
  },
  {
    id: 'digital-citizenship',
    title: 'Digital Citizenship',
    subtitle: 'Evaluate information, protect privacy, and communicate responsibly.',
    icon: '◎',
    category: 'Life & Tech',
    level: 'Foundation',
    tool: { id: 'cyber', label: 'Open Cyber Hub' },
    steps: [
      {
        title: 'Verify before you share',
        minutes: 4,
        body: [
          'Pause on surprising screenshots or viral forwards. Trace the original announcement, verify its publication date, and check official notices.',
          'For school, FBISE, or scholarship alerts, trust only verified domain notices rather than re-shared social graphics.',
        ],
        example: 'Before sharing a “holiday notification”, inspect the official board website or verified portal directly.',
        keyTakeaway: 'A thousand forwards never convert an unverified screenshot into fact.',
      },
      {
        title: 'Protect your accounts',
        minutes: 4,
        body: [
          'Use unique 14+ character passphrases across critical accounts and enable authenticator-app 2FA instead of reusing one password.',
          'Install OS/browser updates promptly and never enter credentials after clicking links in urgent messages.',
        ],
        example: 'Strong passphrase = 4 unrelated random words + symbol + digit, unique per site.',
        keyTakeaway: 'Unique passphrases + app-based 2FA stop credential-stuffing attacks.',
      },
      {
        title: 'Share less personal data',
        minutes: 3,
        body: [
          'Practise data minimisation: grant mobile apps only permissions strictly required for their function.',
          'Avoid posting ID cards, admit slips, live home locations, or phone numbers publicly.',
        ],
        example: 'Turn off location access for flashlight or basic study apps that operate purely offline.',
        keyTakeaway: 'Data you never publish or upload cannot be leaked later.',
      },
      {
        title: 'Know legal boundaries (PECA awareness)',
        minutes: 4,
        body: [
          'Under cyber laws such as Pakistan’s PECA framework, unauthorised access, impersonation, defamatory harassment, and sharing private media carry real legal penalties.',
          'Save timestamped screenshots as evidence if anyone attempts blackmail or impersonation, and report through official cyber-crime channels.',
        ],
        example: 'Never run port scans or password guessing against systems without written authorisation.',
        keyTakeaway: 'Digital actions leave logs; treat online respect and legality seriously.',
      },
      {
        title: 'Make a thoughtful digital footprint',
        minutes: 3,
        body: [
          'Disagree constructively with ideas without attacking individuals or piling onto harassment.',
          'What you write today can remain searchable years later during university or career applications.',
        ],
        example: 'Review a message for tone and accuracy for 10 seconds before tapping Send.',
        keyTakeaway: 'Aim for helpfulness, fairness, and calm clarity in every public post.',
      },
    ],
    checkpoint: [
      { q: 'A surprising claim appears in a forwarded screenshot. What is a strong next step?', o: ['Share it quickly before it disappears', 'Trace the original source, check the date, and compare evidence', 'Assume many forwards mean it is accurate', 'Judge it by the screenshot’s colors'], a: 1, why: 'Source, date, and corroborating evidence help distinguish reliable reporting from an unsupported claim.' },
      { q: 'Which account practice offers the best protection against password reuse?', o: ['Use one memorable password everywhere', 'Use distinct strong passwords and enable multi-factor authentication', 'Write passwords in public notes', 'Turn off updates'], a: 1, why: 'Distinct passwords limit reuse risk; multi-factor authentication adds another kind of evidence.' },
      { q: 'What does data minimisation mean?', o: ['Collect or share only the data needed for a defined purpose', 'Publish all collected data', 'Keep data forever just in case', 'Use the same data for every purpose'], a: 0, why: 'Minimising data reduces unnecessary exposure and collection.' },
      { q: 'How should you respond to a heated disagreement online?', o: ['Attack the person to win', 'Pause and address the idea respectfully without revealing private information', 'Publish the other person’s details', 'Encourage others to pile on'], a: 1, why: 'Respectful discussion protects people while still allowing disagreement.' },
      { q: 'What is the safest step when encountering an exam-date rumour on social media?', o: ['Repost immediately to warn friends', 'Verify directly on the official board portal before sharing', 'Delete your study timetable', 'Reply with personal roll numbers'], a: 1, why: 'Checking the official portal prevents spreading doctored dates or fake circulars.' },
    ],
  },
  {
    id: 'math-problem-solving',
    title: 'Mathematics Problem-Solving',
    subtitle: 'Structured routines for algebra, calculus checks, and proof accuracy.',
    icon: '∑',
    category: 'Sciences',
    level: 'Core',
    tool: { id: 'mathlab', label: 'Open Math Lab' },
    steps: [
      {
        title: 'Translate the question & domain first',
        minutes: 4,
        body: [
          'Underline what is given and what must be proved or computed. Write domain restrictions (denominators ≠ 0, log inputs > 0, even roots ≥ 0) before manipulating.',
          'Sketch coordinate axes or conic orientation so signs stay visible throughout the solution.',
        ],
        example: 'Before solving log₂(x − 3) = 4, note x > 3 so any candidate ≤ 3 is rejected automatically.',
        keyTakeaway: 'Stating domain upfront stops invalid roots from sneaking into your final answer.',
      },
      {
        title: 'Choose a method and justify every line',
        minutes: 4,
        body: [
          'Name the rule explicitly (“Differentiating both sides using Chain Rule” or “Applying Integration by Parts with u = x”) before computing.',
          'Keep exact fractions, π, and surds (√2, √3) intact until the very end to avoid rounding drift.',
        ],
        example: 'Use LIATE order (Logarithmic, Inverse trig, Algebraic, Trig, Exponential) to select u in ∫ u dv.',
        keyTakeaway: 'Readable one-step-per-line working earns full method marks even if arithmetic slips.',
      },
      {
        title: 'Verify answers with inverse operations',
        minutes: 3,
        body: [
          'Differentiate any indefinite integral mentally; substitute equation roots back into the original expression; test extreme values in series.',
          'Check conic signs: for x²/a² + y²/b² = 1 with a > b, major axis lies along x-axis and c² = a² − b².',
        ],
        example: 'Proposed ∫ x cos x dx = x sin x + cos x + C → d/dx gives sin x + x cos x − sin x = x cos x ✓.',
        keyTakeaway: 'Always close an integration or equation question with a 15-second backward check.',
      },
      {
        title: 'Diagnose near misses properly',
        minutes: 3,
        body: [
          'Label each lost mark: sign error, forgotten constant +C, swapped limit bounds, wrong identity, or misread question.',
          'Redo missed problems blank-sheet style two days later rather than re-reading solutions passively.',
        ],
        example: 'Error tag: “Forgot chain factor 2 when integrating ∫ cos(2x) dx = ½ sin(2x) + C.”',
        keyTakeaway: 'Categorising mistakes eliminates repeated patterns across chapters.',
      },
      {
        title: 'Master board proof presentation',
        minutes: 4,
        body: [
          'Highlight final equations, units (sq. units for area, cubic units for volume), and domain intervals clearly.',
          'Memorise exact values for sin, cos, tan at 0, π/6, π/4, π/3, π/2 so trig simplifications never stall.',
        ],
        example: 'Definite area: if curve crosses x-axis inside [a, b], split ∫ₐᶜ and ∫ᶜᵇ with absolute values.',
        keyTakeaway: 'Clear structure, exact values, and labeled intervals turn average papers into top scores.',
      },
    ],
    checkpoint: [
      { q: 'Before choosing a method for a word problem, what is a useful first step?', o: ['Round every number immediately', 'Identify given quantities, the unknown, units, and restrictions', 'Choose the longest formula', 'Ignore the requested interval'], a: 1, why: 'A clear representation prevents solving a different problem from the one asked.' },
      { q: 'How can you check an indefinite integral?', o: ['Differentiate the proposed antiderivative', 'Add another arbitrary constant to the derivative', 'Check only its graph colour', 'Multiply it by zero'], a: 0, why: 'Differentiation reverses antidifferentiation, so it verifies the integrand.' },
      { q: 'After solving an equation that was squared, what should you do?', o: ['Assume every root is valid', 'Substitute candidates into the original equation', 'Discard all negative numbers automatically', 'Change the domain'], a: 1, why: 'Squaring can introduce extraneous solutions; verify candidates in the original equation.' },
      { q: 'A helpful response to a recurring calculation error is to:', o: ['Copy the answer without working', 'Identify the error type and retry later without the solution', 'Avoid that topic forever', 'Change the question after seeing the answer'], a: 1, why: 'Diagnosing the error and retrieving the method later helps build transferable skill.' },
      { q: 'When computing total geometric area enclosed between y = sin x and the x-axis on [0, 2π], what must you do?', o: ['Evaluate ∫₀²π sin x dx directly as zero', 'Split at x = π and sum absolute areas of each sub-interval', 'Drop the +C and multiply by 2π', 'Ignore negative y values without splitting'], a: 1, why: 'Since sin x is negative on (π, 2π), splitting at the x-intercept x = π prevents positive and negative areas from cancelling.' },
    ],
  },
  {
    id: 'physics-models-and-measurements',
    title: 'Physics: Models & Measurement',
    subtitle: 'Connect physical concepts to SI dimensions, diagrams, and experiment limits.',
    icon: '⚛',
    category: 'Sciences',
    level: 'Core',
    tool: { id: 'physicslab', label: 'Open Physics Lab' },
    steps: [
      {
        title: 'Represent the physical system',
        minutes: 4,
        body: [
          'Sketch objects, fields, and forces before writing equations. Fix a positive direction explicitly for vector quantities.',
          'Separating scalars (potential V, energy, speed) from vectors (field E, velocity, momentum) avoids wrong algebraic sums.',
        ],
        example: 'Net electric field between two equal charges can cancel to zero, whereas scalar electric potential V adds algebraically.',
        keyTakeaway: 'A clean free-body or field diagram prevents 80% of sign mistakes.',
      },
      {
        title: 'Use SI units and dimensions as checks',
        minutes: 4,
        body: [
          'Convert all prefixes (mm = 10⁻³, µC = 10⁻⁶, MeV = 1.6×10⁻¹³ J) into base SI units before calculation.',
          'Verify dimensions on both sides of any derived formula: speeds always carry [L T⁻¹], energies [M L² T⁻²].',
        ],
        example: 'Check capacitance × resistance (RC): [C·V⁻¹] × [V·A⁻¹] = C/A = seconds (time constant τ).',
        keyTakeaway: 'Dimensional mismatch immediately flags a missing constant or flipped fraction.',
      },
      {
        title: 'Design and analyse fair experiments',
        minutes: 4,
        body: [
          'Vary one independent variable, measure the dependent response, and hold control variables steady.',
          'Use repeated readings to reduce random scatter and compute gradient slopes carefully with units.',
        ],
        example: 'Pendulum experiment: plot T² vs L (not T vs L) to obtain a straight line of slope 4π²/g.',
        keyTakeaway: 'Linearising relationships makes physical constants easy to extract from graph slope.',
      },
      {
        title: 'Conservation & circuit checks',
        minutes: 4,
        body: [
          'In DC circuits, check Kirchhoff’s Current Law at junctions and Kirchhoff’s Voltage Law around closed loops.',
          'In AC resonance (XL = XC), impedance reaches its minimum Z = R and power factor cosφ = 1.',
        ],
        example: 'Step-down transformer halves voltage → ideal primary/secondary current scales by factor 2.',
        keyTakeaway: 'Energy conservation forbids any passive device from delivering more output power than input.',
      },
      {
        title: 'State simplifying assumptions clearly',
        minutes: 3,
        body: [
          'Every textbook equation rests on ideal assumptions: point masses, zero internal resistance, frictionless tracks, or monochromatic waves.',
          'When measurements diverge from prediction, inspect assumptions and instrument resolution before blaming theory.',
        ],
        example: 'Real cells drop terminal voltage V = E − Ir when current flows because internal resistance r > 0.',
        keyTakeaway: 'Explaining why a real system differs from an ideal model earns full conceptual marks.',
      },
    ],
    checkpoint: [
      { q: 'Why state a positive direction when calculating motion?', o: ['So signs consistently represent direction', 'To remove the need for units', 'To make all acceleration positive', 'So velocity and speed are always identical'], a: 0, why: 'A sign convention gives consistent meaning to positive and negative vector components.' },
      { q: 'Which is a dimensional unit for speed?', o: ['kg m s⁻²', 'm s⁻¹', 'kg m² s⁻²', 's m⁻¹'], a: 1, why: 'Speed is distance divided by time, so its SI unit is metres per second.' },
      { q: 'In a fair investigation, what should normally happen to controlled variables?', o: ['Be kept as consistent as practical', 'Be changed all at once', 'Be left unrecorded', 'Be replaced by opinions'], a: 0, why: 'Controlling other factors helps isolate the effect of the independent variable.' },
      { q: 'What should a scientist do when a model does not fit reliable observations?', o: ['Hide the observations', 'Review assumptions, method, and model against the evidence', 'Claim the model cannot ever change', 'Remove all units'], a: 1, why: 'Scientific models are evaluated and revised in light of evidence and measurement quality.' },
      { q: 'What quantity does the product RC (resistance × capacitance) represent dimensionally?', o: ['Electric charge in coulombs', 'Time constant in seconds', 'Power in watts', 'Voltage in volts'], a: 1, why: 'Since R = V/I and C = Q/V with I = Q/t, RC simplifies cleanly to t in seconds.' },
    ],
  },
];

import { X3_LEARNING_PATHS } from '../expansions/contentPack3';
LEARNING_PATHS.push(...X3_LEARNING_PATHS.filter(x => !LEARNING_PATHS.some(y => y.id === x.id)));

LEARNING_PATHS.push(
  {
    id: 'urdu-tarjuma-mastery',
    title: 'Urdu & Tarjuma Revision Flow',
    subtitle: 'Build steady accuracy in tashreeh, grammar, and Quranic vocabulary.',
    icon: '۞',
    category: 'Languages',
    level: 'Core',
    tool: { id: 'subjects', label: 'Open Tarjuma Subject', target: 'tarjuma' },
    steps: [
      {
        title: 'Separate vocabulary from prose context',
        minutes: 4,
        body: [
          'Read the assigned passage or surah portion once for overall theme, then list unfamiliar words separately.',
          'Pair each word with its textbook meaning rather than guessing from sound alone.',
        ],
        example: 'Surah Al-Hujurat keyword pair: تَبَيَّنُوا (verify news clearly) vs يَسْخَرْ (mock others).',
        keyTakeaway: 'Knowing root words prevents opposite-meaning translation slips.',
      },
      {
        title: 'Structure tashreeh cleanly',
        minutes: 4,
        body: [
          'Write the lesson or poem reference, author/poet, brief context, simple explanation, and concluding message.',
          'For ghazal couplets, identify radif, qafiya, and any clear literary device such as tashbeeh or istiara.',
        ],
        example: 'Reference heading → Siyaq (2 lines) → Tashreeh in clear prose → Moral takeaway.',
        keyTakeaway: 'Examiners award clean marks when Reference, Context, and Literary Devices stand out clearly.',
      },
      {
        title: 'Practise neat Urdu spelling & punctuation',
        minutes: 3,
        body: [
          'Check common hamza, yeh, and punctuation marks (khatma, sawaliya, waqfa) while copying short model answers.',
          'Time yourself writing one paragraph cleanly without crossing out lines.',
        ],
        example: 'Verify common pairs: مجھے جانا ہے (correct) vs میں نے جانا ہے (colloquial error).',
        keyTakeaway: 'Neat script and correct gender agreement protect easy composition marks.',
      },
      {
        title: 'Check Quranic pause signs & themes',
        minutes: 3,
        body: [
          'Notice mandatory pause marks (م وقفِ لازم) versus do-not-stop marks (لا) so sentence meaning stays whole.',
          'Connect every Madani surah’s assigned verses to its main ethical or social teaching.',
        ],
        example: 'Surah An-Nisa & Al-Ma’idah stress justice, trusts (amanah), and honouring covenants.',
        keyTakeaway: 'Grouping surahs by central theme makes short answers crisp and memorable.',
      },
      {
        title: 'Verify against textbook & past papers',
        minutes: 3,
        body: [
          'Compare your practice translation with the official NBF textbook notes before memorising.',
          'Practise at least one model paper under 2-hour exam pacing.',
        ],
        example: 'Check exact word-meanings box at the end of every NBF Tarjuma unit.',
        keyTakeaway: 'Textbook alignment guarantees accurate terminology across board papers.',
      },
    ],
    checkpoint: [
      { q: 'What should come first in an Urdu prose or poetry tashreeh?', o: ['Unrelated examples', 'Context/reference followed by clear explanation in your own words', 'Only difficult words with no meaning', 'Personal opinion unrelated to the text'], a: 1, why: 'A structured reference and context orient the examiner before the explanation.' },
      { q: 'In a ghazal, what is the radif?', o: ['The poet’s pen name', 'The exact repeated word(s) after the rhyme at the end of couplets', 'The title of the book', 'A prose summary'], a: 1, why: 'Radif repeats identically after the rhyming qafiya.' },
      { q: 'When studying Tarjuma-tul-Quran, how should you verify an unfamiliar word’s meaning?', o: ['Guess from casual usage', 'Check the prescribed textbook translation, glossary and teacher guidance', 'Skip the verse completely', 'Change the sentence order freely'], a: 1, why: 'Textbook translations and teacher verification prevent misinterpretation.' },
      { q: 'Why write short timed paragraphs in Urdu practice?', o: ['To avoid reading the textbook', 'To improve speed, clarity and spelling accuracy under exam timing', 'To skip punctuation', 'To repeat the same sentence'], a: 1, why: 'Timed writing builds fluency and catches spelling or punctuation slips early.' },
      { q: 'Why is ignoring the mandatory pause mark (م) during Quranic recitation or translation risky?', o: ['It lengthens every vowel unnecessarily', 'Stopping or joining in the wrong spot can distort the verse’s intended grammatical meaning', 'It converts a Madani surah to Makki', 'It erases root letters'], a: 1, why: 'Waqf-e-Lazim marks a grammatical boundary where continuing alters the connection between clauses.' },
    ],
  },
  {
    id: 'cyber-hygiene-routine',
    title: 'Personal Cyber Hygiene',
    subtitle: 'Practical habits to secure accounts, devices, and offline backups.',
    icon: '⛨',
    category: 'Life & Tech',
    level: 'Core',
    tool: { id: 'cyber', label: 'Open Cyber Hub' },
    steps: [
      {
        title: 'Lock down primary email first',
        minutes: 4,
        body: [
          'Your email resets passwords everywhere else. Give it a unique 14+ character passphrase and app-based 2FA.',
          'Never reuse that email password on any school forum or test site.',
        ],
        example: 'Recovery email + printed 2FA backup codes stored securely offline.',
        keyTakeaway: 'Securing primary email closes the single biggest account-takeover path.',
      },
      {
        title: 'Spot urgency traps before clicking',
        minutes: 3,
        body: [
          'Phishing messages create fake urgency (“account blocked in 2 hours”). Pause and open the official app or bookmarked URL directly.',
          'Check full domains carefully against lookalike spellings.',
        ],
        example: 'Inspect right-to-left before the first slash: login.example-secure.net is NOT example.com.',
        keyTakeaway: 'Never authenticate via an unsolicited SMS or email link.',
      },
      {
        title: 'Minimise metadata and permissions',
        minutes: 4,
        body: [
          'Review mobile app permissions monthly and turn off Bluetooth/Wi-Fi auto-join in public places.',
          'Strip EXIF location metadata before sharing photos publicly.',
        ],
        example: 'Use NOVA’s Image Inspector offline to check and strip hidden EXIF camera/GPS headers.',
        keyTakeaway: 'Photos carry hidden device and coordinate trails unless scrubbed first.',
      },
      {
        title: 'Protect Android APK & local storage',
        minutes: 4,
        body: [
          'Install apps only from trusted stores or verified hashes, and protect sensitive study vaults with NOVA’s PBKDF2 App Lock + Biometrics.',
          'Keep automatic OS security patches turned on.',
        ],
        example: 'Verify SHA-256 digests when transferring offline study archives across devices.',
        keyTakeaway: 'Local encryption and strong passcodes keep lost-device exposure near zero.',
      },
      {
        title: 'Keep a 3-2-1 backup habit',
        minutes: 3,
        body: [
          'Export important study notes, subject PDFs, and NOVA backups to a second device and an offline drive.',
          'A tested offline backup beats panicking after device loss or accidental reset.',
        ],
        example: 'Monthly export in NOVA Settings → Backup & Restore with test verification.',
        keyTakeaway: 'Untested backups are wishes; keep 3 copies across 2 media with 1 offline.',
      },
    ],
    checkpoint: [
      { q: 'Why should your primary email account have the strongest protection?', o: ['It uses the least storage', 'Password resets for most other accounts go through your email', 'It blocks all spam automatically', 'It disables Wi-Fi snooping'], a: 1, why: 'Compromising a primary email often unlocks password resets across linked services.' },
      { q: 'What is the safest response to an urgent SMS link claiming your account is suspended?', o: ['Click immediately to check', 'Reply with your OTP', 'Open the official app or bookmarked site yourself to verify', 'Forward the link to friends'], a: 2, why: 'Navigating independently avoids credential-harvesting lookalike sites.' },
      { q: 'Why strip EXIF data from public photos?', o: ['It makes colours brighter', 'Photos may embed GPS coordinates, timestamps and device details', 'It turns PNG into text', 'It speeds up mobile data'], a: 1, why: 'Removing metadata prevents unintended location and device leakage.' },
      { q: 'What does the “1” in the 3-2-1 backup rule stand for?', o: ['1 password for all apps', '1 copy stored off-site or offline', '1 backup per year', '1 screenshot only'], a: 1, why: 'One offline/off-site copy protects against local theft, ransomware or hardware failure.' },
      { q: 'Which part of https://login.portal-verify.co/auth shows the true domain owner?', o: ['https://', 'login', 'portal-verify.co', '/auth'], a: 2, why: 'The domain immediately preceding the first single forward slash (portal-verify.co) identifies the registered site owner.' },
    ],
  },
  // ── NEW EXPANDED COURSES (5 tracks · Basics + Languages + Core ICS) ─────────
  {
    id: 'english-grammar-foundations',
    title: 'English Grammar & Syntax Mastery',
    subtitle: 'Master parts of speech, clauses, 12 tenses, voice, narration, and punctuation.',
    icon: 'Aa',
    category: 'Languages',
    level: 'Foundation',
    tool: { id: 'english', label: 'Open English Course' },
    steps: [
      {
        title: 'Sentence anatomy & parts of speech',
        minutes: 4,
        body: [
          'Every complete English sentence requires at least one independent clause containing a subject and a finite verb.',
          'Recognise how adjectives modify nouns while adverbs modify verbs, adjectives, or entire clauses.',
        ],
        example: '“Although the weather was cold (dependent), the diligent candidates wrote calmly (independent).”',
        keyTakeaway: 'Spot phrases (no finite verb) vs clauses immediately to fix fragments and comma splices.',
      },
      {
        title: 'Subject–verb agreement & modifiers',
        minutes: 4,
        body: [
          'Ignore intervening prepositional phrases introduced by of, along with, or as well as when selecting singular or plural verbs.',
          'Keep introductory participial modifiers right beside the noun actually performing that action.',
        ],
        example: '“The list of board chapters is printed clearly.” / “Each of the students has an ID card.”',
        keyTakeaway: 'Always link the verb back to the true head noun, not the nearest plural word.',
      },
      {
        title: 'Conditionals, subjunctive & inversion',
        minutes: 5,
        body: [
          'Distinguish Zero (fact), First (real future), Second (unreal present: past → would + V1), and Third (unreal past: had + V3 → would have + V3).',
          'Use “were” for counterfactual wishes and keep correlative pairs exact: No sooner…than, Hardly/Scarcely…when.',
        ],
        example: '“If I were the examiner, I would reward clear headings.” / “Had she revised formulas, she would have passed.”',
        keyTakeaway: 'Check both halves of a conditional sentence together so their tense levels match.',
      },
      {
        title: 'Active/Passive & Direct/Indirect mastery',
        minutes: 5,
        body: [
          'Passive voice uses [correct tense of be] + past participle (V3). Imperatives convert via “Let + object + be + V3”.',
          'In indirect questions, drop auxiliary do/did and restore normal statement order (Subject + Verb). Keep universal truths in present simple.',
        ],
        example: 'Direct: He asked, “Where did you keep the key?” → Indirect: He asked where I had kept the key.',
        keyTakeaway: 'Indirect questions end with a period, never a question mark, and use statement word order.',
      },
      {
        title: 'Punctuation, parallelism & précis checks',
        minutes: 4,
        body: [
          'Use semicolons cleanly to join closely related independent clauses instead of comma splices; match grammatical forms across lists.',
          'Write board précis at roughly one-third length in third person and past tense without copying source sentences verbatim.',
        ],
        example: 'Parallel: “She enjoys solving integrals, writing clean code, and reading essays.”',
        keyTakeaway: 'One final pass specifically for agreement, articles, and punctuation saves easy board marks.',
      },
    ],
    checkpoint: [
      { q: 'Which sentence has NO comma splice or run-on error?', o: ['We finished Physics, now we open Math.', 'We finished Physics; now we open Math.', 'We finished Physics we open Math.', 'We finished Physics, therefore we open Math.'], a: 1, why: 'A semicolon cleanly connects two closely related independent clauses without a coordinating conjunction.' },
      { q: 'Choose the correct verb: “Neither the teacher nor the students ___ informed about the room change.”', o: ['was', 'is', 'were', 'has been'], a: 2, why: 'With neither…nor, the verb agrees with the nearer subject (“students” = plural → were).' },
      { q: 'Convert to passive voice: “Clean the laboratory apparatus.”', o: ['The laboratory apparatus cleaned.', 'Let the laboratory apparatus be cleaned.', 'You are cleaning the apparatus.', 'The apparatus has been clean.'], a: 1, why: 'Imperative active sentences change to passive with “Let + object + be + past participle”.' },
      { q: 'Identify the grammatical error in “Opening the cover, the diagram fell out of the book.”', o: ['Faulty parallelism', 'Dangling modifier', 'Wrong correlative', 'Missing apostrophe'], a: 1, why: 'No human agent appears as the main clause subject, making it sound as if the diagram opened the cover.' },
      { q: 'Which correlative pair completes “No sooner had the lecture started ___ the projector switched on”?', o: ['when', 'then', 'than', 'while'], a: 2, why: '“No sooner” strictly pairs with “than”, whereas “Hardly” and “Scarcely” pair with “when”.' },
      { q: 'Choose the correct Indirect Speech: The professor said, “Water boils at 100 °C.”', o: ['The professor said that water boiled at 100 °C.', 'The professor said that water boils at 100 °C.', 'The professor asked whether water boils at 100 °C.', 'The professor told that water boiling at 100 °C.'], a: 1, why: 'Scientific laws and universal truths keep present simple tense in indirect narration.' },
    ],
  },
  {
    id: 'urdu-qawaid-adab',
    title: 'Urdu Qawaid & Tasnif Mastery',
    subtitle: 'کلمہ و اسم، فعلِ لازم و متعدی، مرکبات، علمِ بیان اور رموزِ اوقاف کی مکمل مشق۔',
    icon: 'ا ب',
    category: 'Languages',
    level: 'Foundation',
    tool: { id: 'subjects', label: 'Open Urdu Subject', target: 'urdu' },
    steps: [
      {
        title: 'کلمہ، مہمل اور اسم کی بنیادی اقسام',
        minutes: 4,
        body: [
          'ہر بامعنی لفظ کلمہ (اسم، فعل، حرف) اور بے معنی ساتھ بولا جانے والا لفظ مہمل کہلاتا ہے (مثلاً کتاب وتاب)۔',
          'اسمِ نکرہ کی اہم صورتیں: مصغر (باغیچہ)، مکبر (شہزادہ)، آلہ (چاقو)، ظرف (مسجد، شام) اور صوت (چھن چھن)۔',
        ],
        example: 'کتابچہ = اسمِ مصغر | کتب خانہ = اسمِ ظرفِ مکان | قلم = اسمِ آلہ۔',
        keyTakeaway: 'امتحان میں آلہ (اوزار)، ظرف (وقت/جگہ) اور صفت کا فرق مثالوں سے ذہن نشین رکھیں۔',
      },
      {
        title: 'فعلِ لازم، متعدی، معروف اور مجہول',
        minutes: 4,
        body: [
          'فعلِ لازم صرف فاعل سے مکمل ہو جاتا ہے (بچہ سویا) جبکہ فعلِ متعدی مفعول کا تقاضا کرتا ہے (علی نے خط لکھا)۔',
          'فعلِ معروف میں فاعل موجود ہوتا ہے جبکہ فعلِ مجہول میں فاعل حذف کر کے مفعول پر جملہ تعمیر کیا جاتا ہے (خط لکھا گیا)۔',
        ],
        example: 'معروف: استاد نے سبق پڑھایا ← مجہول: سبق پڑھایا گیا۔',
        keyTakeaway: 'ماضی کے جملوں میں فاعلی علامت “نے” کا استعمال عموماً فعلِ متعدی کی پہچان ہوتا ہے۔',
      },
      {
        title: 'مرکباتِ ناقص: اضافی، توصیفی اور عطفی',
        minutes: 4,
        body: [
          'مرکبِ توصیفی صفت و موصوف (نیک سیرت، سرخ گلاب)، مرکبِ اضافی دو اسموں کے تعلق (علم کا نور / نورِ علم)، اور مرکبِ عطفی “و / اور” سے جڑے الفاظ (لیل و نہار) پر مشتمل ہوتا ہے۔',
          'فارسی و عربی تراکیب میں زیرِ اضافت آتی ہے، جبکہ خالص اردو الفاظ میں “کا، کے، کی” استعمال کیا جاتا ہے۔',
        ],
        example: 'غلط: ملکِ پاکستان کا ترقی | درست: ملکِ پاکستان کی ترقی / پاکستان کا پرچم۔',
        keyTakeaway: 'مضاف اور مضاف الیہ کی جنس اور عدد کو ملا کر درست فعل منتخب کریں۔',
      },
      {
        title: 'علمِ بیان اور غزل کی شعری اصطلاحات',
        minutes: 5,
        body: [
          'تشبیہ میں حرفِ تشبیہ (جیسا، مثل، مانند) موجود ہوتا ہے، استعارہ میں کسی شے کو براہِ راست وہی قرار دے دیا جاتا ہے، کنایہ میں پوشیدہ مفہوم لیا جاتا ہے، اور تلمیح تاریخی/مذہبی واقعے کی یاد دلاتی ہے۔',
          'غزل کا پہلا ہم قافیہ شعر مطلع اور تخلص والا آخری شعر مقطع کہلاتا ہے؛ قافیہ ہم آواز الفاظ اور ردیف جوں کا توں دہرایا جانے والا لفظ ہے۔',
        ],
        example: 'آتشِ نمرود (تلمیح) | میرا چاند آیا (استعارہ) | چاند سا چہرہ (تشبیہ)۔',
        keyTakeaway: 'شعر کی تشریح میں قافیہ، ردیف اور واضح شعری صنعت کا نام لکھنا نمبر بڑھاتا ہے۔',
      },
      {
        title: 'رموزِ اوقاف اور اصلاحِ جملات',
        minutes: 4,
        body: [
          'ختمہ (۔) جملہ مکمل کرتا ہے، سکتہ (،) مختصر وقفہ دیتا ہے، رابطہ (:) وضاحت سے پہلے اور واوین (“ ”) کسی کا قول نقل کرنے کے لیے آتے ہیں۔',
          'اصلاحِ جملات میں تذکیر و تانیث (دہی مذکر، خبر مؤنث، قلم مذکر) اور معیاری محاورے (“مجھے جانا ہے”) کا خاص خیال رکھیں۔',
        ],
        example: 'غلط: میں نے بازار جانا ہے اور تازہ خبر آیا ہے ← درست: مجھے بازار جانا ہے اور تازہ خبر آئی ہے۔',
        keyTakeaway: 'پرچہ جمع کرانے سے پہلے ہجے، ہمزہ، نون غنہ اور مذکر/مؤنث پر نظر ثانی لازمی کریں۔',
      },
    ],
    checkpoint: [
      { q: 'جو لفظ کسی جگہ یا وقت کو ظاہر کرے قواعد کی رو سے کیا کہلاتا ہے؟', o: ['اسمِ آلہ', 'اسمِ ظرف', 'اسمِ مصغر', 'حرفِ عطف'], a: 1, why: 'وقت بتانے والا اسم ظرفِ زمان اور جگہ بتانے والا اسم ظرفِ مکان کہلاتا ہے۔' },
      { q: 'مندرجہ ذیل میں سے فعلِ مجہول کی درست مثال کون سی ہے؟', o: ['بچہ دوڑا۔', 'سارہ نے کتاب پڑھی۔', 'امتحان کا اعلان کر دیا گیا۔', 'تم محنت کرو۔'], a: 2, why: '“اعلان کر دیا گیا” میں فاعل موجود نہیں، اس لیے یہ فعلِ مجہول ہے۔' },
      { q: '“نیک دل انسان” اور “شام و سحر” بالترتیب کن مرکبات کی مثالیں ہیں؟', o: ['اضافی اور توصیفی', 'توصیفی اور عطفی', 'جاری اور عددی', 'تام اور مجہول'], a: 1, why: '“نیک دل” صفت و موصوف (توصیفی) اور “شام و سحر” حرفِ عطف “و” کے باعث مرکبِ عطفی ہے۔' },
      { q: 'کسی تاریخی یا قرآنی واقعے کی طرف مختصر اشارہ کرنے کو علمِ بیان میں کیا کہتے ہیں؟', o: ['تلمیح', 'مقطع', 'ردیف', 'اسمِ صوت'], a: 0, why: 'مختصر لفظ میں کسی مشہور قصے یا تاریخی واقعے کی طرف اشارہ تلمیح کہلاتا ہے۔' },
      { q: 'تذکیر و تانیث اور محاورے کے لحاظ سے درست اردو جملہ منتخب کریں:', o: ['دہی بہت کھٹی ہے', 'مجھے صبح سویرے کالج جانا ہے', 'آج اہم خبر سنایا گیا', 'میرا سائیکل نیا ہے'], a: 1, why: 'معیاری اردو میں “مجھے جانا ہے” درست ترکیب ہے؛ دہی مذکر اور خبر و سائیکل مؤنث ہیں۔' },
      { q: 'کسی شخصیت کا اصل قول بعینہ لکھنے کے لیے کون سی علامت استعمال ہوتی ہے؟', o: ['ختمہ (۔)', 'سکتہ (،)', 'واوین (“ ”)', 'سوالیہ (؟)'], a: 2, why: 'کسی کی براہِ راست کہی ہوئی بات کو واوین (“ ”) میں بند کیا جاتا ہے۔' },
    ],
  },
  {
    id: 'quranic-arabic-basics',
    title: 'Quranic Arabic Grammar & Translation',
    subtitle: 'Understand Quranic nouns, pronouns, prepositions, verbs, and sentence patterns.',
    icon: 'ق',
    category: 'Languages',
    level: 'Core',
    tool: { id: 'subjects', label: 'Open Tarjuma Subject', target: 'tarjuma' },
    steps: [
      {
        title: 'Ism, Fi‘l, Harf & Definite Article (الـ)',
        minutes: 4,
        body: [
          'Every Arabic word in the Quran is either an Ism (noun/adjective), Fi‘l (verb with tense), or Harf (particle linking words).',
          'Adding “الـ” (Al-) at the start makes a noun definite (“the”) and drops the ending tanween (-un/-an/-in).',
        ],
        example: 'كِتَابٌ (a book / کوئی کتاب) → اَلْكِتَابُ (the Book / وہ خاص کتاب) | فِی (in) = Harf.',
        keyTakeaway: 'Look at the prefix “الـ” or ending tanween first to identify nouns and definiteness.',
      },
      {
        title: 'Gender, Dual (تثنیہ) & Sound Plurals',
        minutes: 4,
        body: [
          'Round taa (ـة) at a word’s end typically signals feminine gender. Arabic marks exactly two items using Dual (-āni / -ayni).',
          'Sound masculine plurals end in -ūna / -īna (مُسْلِمُونَ), while sound feminine plurals end in -ātun (مُؤْمِنَاتٌ).',
        ],
        example: 'رَجُلٌ (1 man) → رَجُلَانِ (2 men) | صَالِحَاتٌ (righteous deeds/women).',
        keyTakeaway: 'Never confuse Dual (انِ = two) with Masculine Plural (ونَ = three or more).',
      },
      {
        title: 'Attached & Detached Pronouns (ضمائر)',
        minutes: 4,
        body: [
          'Detached pronouns stand alone (ھُوَ he, ھُمْ they, اَنْتُمْ you all, نَحْنُ we). Attached pronouns hook onto nouns, prepositions, or verbs.',
          'On a noun or harf, attached pronouns show possession/reference (رَبُّـنَا = our Lord, عَلَـيْـہِمْ = upon them); on a verb they show the object.',
        ],
        example: 'ـہُ (his), ـھَا (her), ـھُمْ (their), ـکَ (your), ـکُمْ (your plural), ـنَا (our/us).',
        keyTakeaway: 'Splitting off the ending pronoun suffix immediately unlocks half of Quranic word translations.',
      },
      {
        title: 'Harf Jarr, Idafah & Arabic Tenses',
        minutes: 5,
        body: [
          'Prepositions (حروفِ جر: بِـ، لِـ، فِی، عَلٰی، مِنْ، اِلٰی، عَنْ) give the following noun a kasrah (-i) ending.',
          'Fi‘l Madi describes completed past action (خَلَقَ); Fi‘l Mudari‘ starts with ا، ت، ی، ن for present/future; Amr commands (اِقْرَأْ) and Nahi forbids (لَا تَحْزَنْ).',
        ],
        example: 'فِی قُلُوبِہِمْ = in + hearts + their (“in their hearts”) | يَعْلَمُونَ = they know.',
        keyTakeaway: 'Prefixes “ا، ت، ی، ن” signal Mudari‘ tense (“I / you / he / we”), while “سَـ / سَوْفَ” signals pure future.',
      },
      {
        title: 'Nominal vs Verbal Sentences in HSSC Surahs',
        minutes: 4,
        body: [
          'A Nominal Sentence (جملۂ اسمیہ) opens with a noun (Mubtada + Khabar) expressing steady truth: اَللہُ غَفُورٌ رَّحِیمٌ.',
          'A Verbal Sentence (جملۂ فعلیہ) opens with a verb followed by its doer and object: translate Doer → Object → Verb in smooth Urdu.',
        ],
        example: 'أَنْزَلَ اللہُ الْكِتَابَ → “اللہ نے کتاب نازل فرمائی۔”',
        keyTakeaway: 'Apply word-by-word parsing (Harf + Root + Pronoun) to verify every assigned Tarjuma ayah.',
      },
    ],
    checkpoint: [
      { q: 'What effect does prefixing “الـ” (Al-) usually have on an Arabic noun?', o: ['Turns it into a past-tense verb', 'Makes it definite (معرفہ) and removes ending tanween', 'Converts it to a preposition', 'Changes singular into dual'], a: 1, why: '“الـ” marks definiteness in Arabic and cannot coexist with ending tanween on the same word.' },
      { q: 'In Quranic Arabic, what does the suffix “ـکُمْ” in “رَبُّکُمْ” or “لَکُمْ” mean?', o: ['His', 'Our', 'Your (plural)', 'Their (feminine)'], a: 2, why: 'The attached pronoun “ـکُمْ” represents second-person plural (“you all / your”).' },
      { q: 'Which grammatical form does “مُؤْمِنَانِ” (with ending -āni) represent?', o: ['Singular masculine', 'Dual (تثنیہ — two believers)', 'Sound feminine plural', 'Imperative verb'], a: 1, why: 'The ending انِ / یْنِ marks the Arabic dual form representing two.' },
      { q: 'Which group consists strictly of Arabic prepositions (حروفِ جر)?', o: ['فِی، عَلٰی، مِنْ، اِلٰی', 'ھُوَ، ھُمْ، اَنْتَ، نَحْنُ', 'اَلَّذِی، اَلَّتِی، مَنْ، مَا', 'خَلَقَ، کَتَبَ، نَصَرَ، فَتَحَ'], a: 0, why: 'فِی، عَلٰی، مِنْ، اِلٰی are core prepositions (huroof-e-jarr) causing kasrah (jarr) on the following noun.' },
      { q: 'Which four letters begin an Arabic present/future verb (Fi‘l Mudari‘)?', o: ['م، ع، ل، ق', 'ا، ت، ی، ن (اتین)', 'ب، ل، ف، ک', 'س، ش، ص، ض'], a: 1, why: 'Every active Mudari‘ form starts with one of the four prefix letters Alif, Taa, Yaa, or Noon.' },
      { q: 'How is an Arabic Verbal Sentence (جملۂ فعلیہ) identified?', o: ['It begins with a noun subject and ends with tanween', 'It begins with a verb (فعل) followed by its subject/agent', 'It contains only prepositions', 'It must end in a question particle'], a: 1, why: 'Starting with a verb (Fi‘l) defines جملۂ فعلیہ, contrasting with noun-initial جملۂ اسمیہ.' },
    ],
  },
  {
    id: 'cs-databases-cpp-core',
    title: 'Computer Science: OOP, Logic & SQL',
    subtitle: 'Master Boolean gates, OOP principles, 1NF–3NF normalisation, and SQL queries.',
    icon: '⊞',
    category: 'Sciences',
    level: 'Core',
    tool: { id: 'studyhub', label: 'Open Study Hub' },
    steps: [
      {
        title: 'Binary, Hex & Boolean Logic Gates',
        minutes: 4,
        body: [
          'Group 4 binary bits per hex digit cleanly (1010₂ = A₁₆). Signed two’s complement negates a number by inverting bits and adding 1.',
          'NAND and NOR are universal gates capable of constructing AND, OR, NOT, and XOR circuits.',
        ],
        example: 'De Morgan’s Law: NOT (A AND B) = (NOT A) OR (NOT B).',
        keyTakeaway: 'Verify truth tables row by row for every combination of 0 and 1.',
      },
      {
        title: 'SDLC models & structured flowcharts',
        minutes: 4,
        body: [
          'Match the process to the project: Waterfall suits fixed clear specs, whereas Agile delivers iteratively when requirements evolve.',
          'Draw flowcharts before coding so loops, termination conditions, and edge-case validations are crystal clear.',
        ],
        example: 'Feasibility check precedes design to verify technical, economic, legal, and operational viability.',
        keyTakeaway: 'Finding a logic flaw at design stage costs far less than fixing it after deployment.',
      },
      {
        title: 'C++ OOP: Encapsulation, Inheritance & Polymorphism',
        minutes: 5,
        body: [
          'Encapsulation hides internal fields behind private access and exposes safe public getters/setters.',
          'Inheritance models “is-a” reuse, while virtual-function polymorphism lets a base pointer invoke derived overrides dynamically.',
        ],
        example: 'Always declare a virtual destructor in polymorphic base classes so derived cleanup runs safely.',
        keyTakeaway: 'Separate interface (public methods) from internal state (private attributes).',
      },
      {
        title: 'Relational keys & 1NF–3NF normalisation',
        minutes: 5,
        body: [
          '1NF bans repeating groups and multi-valued cells; 2NF removes partial dependencies on part of a composite key; 3NF removes transitive non-key dependencies.',
          'Foreign keys enforce referential integrity so child rows cannot point to nonexistent parent keys.',
        ],
        example: 'Moving DepartmentName (determined by DeptID rather than StudentID) into a Departments table achieves 3NF.',
        keyTakeaway: 'Every non-key column must depend on “the key, the whole key, and nothing but the key.”',
      },
      {
        title: 'Clean SQL SELECT, JOIN, GROUP BY & ACID',
        minutes: 4,
        body: [
          'Filter individual rows with WHERE before grouping; filter aggregated groups after GROUP BY using HAVING.',
          'Transactions maintain ACID properties (Atomicity, Consistency, Isolation, Durability) via COMMIT and ROLLBACK.',
        ],
        example: 'SELECT dept, COUNT(*) FROM Staff GROUP BY dept HAVING COUNT(*) >= 3;',
        keyTakeaway: 'WHERE filters rows early; HAVING filters aggregate totals after grouping.',
      },
    ],
    checkpoint: [
      { q: 'Which normal form specifically eliminates transitive dependencies between non-key attributes?', o: ['1NF', '2NF', '3NF', 'BCNF only'], a: 2, why: 'Third Normal Form (3NF) removes transitive dependencies where a non-key column determines another non-key column.' },
      { q: 'In SQL, which clause filters grouped aggregate results after GROUP BY runs?', o: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], a: 1, why: 'WHERE filters ungrouped rows first, whereas HAVING filters groups formed by GROUP BY.' },
      { q: 'What is the hexadecimal equivalent of the 8-bit binary value 1101 1010₂?', o: ['C8', 'DA', 'DB', 'E2'], a: 1, why: 'Splitting into 4-bit nibbles gives 1101 = 13 (D) and 1010 = 10 (A), yielding DA.' },
      { q: 'Why are NAND and NOR called universal logic gates?', o: ['They work only inside CPUs', 'Any Boolean function (AND, OR, NOT, XOR) can be built using only NAND or only NOR gates', 'They require three inputs always', 'They eliminate binary arithmetic'], a: 1, why: 'All fundamental Boolean operations can be implemented purely from networks of NAND or NOR gates.' },
      { q: 'Which OOP principle hides internal data fields behind controlled methods?', o: ['Encapsulation', 'Recursion', 'Referential integrity', 'Normalisation'], a: 0, why: 'Encapsulation bundles data and methods while restricting direct external mutation.' },
      { q: 'Which ACID property ensures a failed multi-step transfer rolls back completely so partial writes never remain?', o: ['Durability', 'Isolation', 'Atomicity', 'Cardinality'], a: 2, why: 'Atomicity guarantees an “all-or-nothing” transaction outcome.' },
    ],
  },
  {
    id: 'pakstudies-timeline-constitution',
    title: 'Pak Studies: Timeline & 1973 Constitution',
    subtitle: 'Connect Pakistan Movement milestones, geography, rights, and foreign policy.',
    icon: '☪',
    category: 'Study Skills',
    level: 'Core',
    tool: { id: 'subjects', label: 'Open Pak Studies', target: 'pakstudies' },
    steps: [
      {
        title: 'Ideology & 1906–1947 Anchor Dates',
        minutes: 4,
        body: [
          'Trace key milestones chronologically: All-India Muslim League (1906), Quaid’s 14 Points (1929), Allahabad Address (1930), Lahore Resolution (23 March 1940), and Independence (14 August 1947).',
          'Explain early post-1947 challenges: Radcliffe boundary award, refugee rehabilitation, administrative setup, and asset division.',
        ],
        example: 'Lahore Resolution (1940) gave clear constitutional direction; 3rd June 1947 Plan set partition mechanics.',
        keyTakeaway: 'Every date answer improves when paired with one cause and one constitutional outcome.',
      },
      {
        title: 'Physical Map, Rivers, Passes & Irrigation',
        minutes: 4,
        body: [
          'Map the northern ranges (Karakoram with K2, Himalayas, Hindu Kush), key passes (Khunjerab to China; Khyber & Bolan westward), and the five-river Indus basin.',
          'Compare Tarbela (Indus) and Mangla (Jhelum) with Balochistan Karez channels and waterlogging/salinity remedies.',
        ],
        example: 'Indus Waters Treaty (1960): western rivers (Indus, Jhelum, Chenab) secured for Pakistan.',
        keyTakeaway: 'Link every geographic feature directly to climate, irrigation, or trade corridors.',
      },
      {
        title: 'Constitutional Evolution: 1949 → 1973',
        minutes: 4,
        body: [
          'Follow constitutional growth from the Objectives Resolution (1949) through 1956 (parliamentary Islamic Republic) and 1962 (presidential) to the consensus 1973 Constitution.',
          'Note Pakistan’s bicameral Parliament: directly elected National Assembly plus Senate representing all federating units equally.',
        ],
        example: '1973 Constitution took effect on 14 August 1973 with Zulfiqar Ali Bhutto as PM and Fazal Ilahi Chaudhry as President.',
        keyTakeaway: 'The 1973 Constitution balances population representation (NA) with equal provincial voice (Senate).',
      },
      {
        title: 'Fundamental Rights, 18th Amendment & Duties',
        minutes: 4,
        body: [
          'Learn cornerstone provisions: Article 2 (Islam as State religion), Articles 8–28 (Fundamental Rights including equality, speech, and Article 25-A education for ages 5–16).',
          'Explain how the 18th Amendment devolved key subjects like education and health to provinces.',
        ],
        example: 'Distinguish enforceable rights (fair trial, expression) from civic responsibilities (paying taxes, obeying law).',
        keyTakeaway: 'Citing accurate Article numbers and balanced civic duties elevates long answers.',
      },
      {
        title: 'Foreign Policy & International Organisations',
        minutes: 4,
        body: [
          'Examine Pakistan’s guiding principles: territorial sovereignty, non-alignment in aggression, Kashmir resolution, economic corridors (CPEC), and neighbourhood ties.',
          'Review Pakistan’s membership and roles in UN (joined 30 Sep 1947), OIC (founding 1969), SAARC (1985), ECO, and SCO.',
        ],
        example: 'Pakistan contributes prominently to UN Peacekeeping Missions globally while engaging regionally via OIC and SCO.',
        keyTakeaway: 'Frame diplomacy answers around national security, trade connectivity, and multilateral cooperation.',
      },
    ],
    checkpoint: [
      { q: 'Which 1949 resolution set the foundational constitutional principles incorporated later into the 1973 Constitution?', o: ['Lucknow Pact', 'Objectives Resolution', 'Nehru Report', 'Indus Waters Treaty'], a: 1, why: 'Adopted on 12 March 1949, the Objectives Resolution anchored sovereignty, democracy, and minority safeguards.' },
      { q: 'Under the 1960 Indus Waters Treaty, which three rivers were allocated primarily for Pakistan’s use?', o: ['Ravi, Beas, Sutlej', 'Indus, Jhelum, Chenab', 'Kabul, Swat, Kurram', 'Dasht, Hingol, Porali'], a: 1, why: 'Pakistan received exclusive control of the three western rivers: Indus, Jhelum, and Chenab.' },
      { q: 'How does the Senate of Pakistan strengthen federalism under the 1973 Constitution?', o: ['By giving seats strictly by provincial population', 'By granting equal representation to all provinces regardless of population', 'By replacing the Supreme Court', 'By appointing provincial governors'], a: 1, why: 'Equal provincial seats in the Upper House protect smaller provinces against population-only majorities.' },
      { q: 'Which constitutional article guarantees free and compulsory education for children aged 5 to 16?', o: ['Article 2', 'Article 14', 'Article 25-A', 'Article 58'], a: 2, why: 'Added by the 18th Amendment, Article 25-A makes ages 5–16 education a fundamental right.' },
      { q: 'Which mountain pass links Pakistan across the Karakoram region toward western China?', o: ['Khyber Pass', 'Bolan Pass', 'Khunjerab Pass', 'Khojak Pass'], a: 2, why: 'The high-altitude Khunjerab Pass connects Gilgit-Baltistan with Xinjiang via the Karakoram Highway.' },
      { q: 'When did Pakistan formally join the United Nations?', o: ['14 August 1947', '30 September 1947', '23 March 1956', '12 March 1949'], a: 1, why: 'Pakistan was admitted as a United Nations member state on 30 September 1947.' },
    ],
  },
  {
    id: 'visual-graphs-intuition',
    title: 'Visual Graphs & Concept Intuition',
    subtitle: 'See calculus derivatives, physics waves, and Big-O complexity curves instantly.',
    icon: '📈',
    category: 'Sciences',
    level: 'Core',
    tool: { id: 'graphexplainer', label: 'Open Concept Graphs' },
    steps: [
      {
        title: 'Slope is rate of change; area is total accumulation',
        minutes: 3,
        body: [
          'Nearly every physics and calculus graph hides a two-way superpower: moving downward takes the derivative (slope = rise/run), while moving upward takes the integral (area under the curve).',
          'For example, on a Velocity–Time graph, slope gives instantaneous acceleration a = dv/dt, while total shaded area equals displacement s.',
        ],
        example: 'Constant a = 2 m/s² triangle from 0→5 s reaches v = 10 m/s: Area = ½ × 5 × 10 = 25 m (identical to s = ½at²!).',
        keyTakeaway: 'Always identify y-axis ÷ x-axis units (slope) and y-axis × x-axis units (area) first.',
      },
      {
        title: 'Turning points, inflection & asymptotes',
        minutes: 3,
        body: [
          'Where tangent slope flattens (f′(x) = 0), a smooth curve reaches a local peak or valley. Where curvature flips sign (f″(x) = 0), it hits an inflection point.',
          'Exponential decay like radioactive N(t) = N₀e⁻λt approaches the horizontal time axis asymptotically without crossing negative counts.',
        ],
        example: 'In RLC series resonance, current peaks sharply when inductive reactance XL equals capacitive reactance XC (f₀ = 1/(2π√LC)).',
        keyTakeaway: 'Visual peaks and flat tangents immediately reveal maxima, minima, and equilibrium values.',
      },
      {
        title: 'Scaling laws: 1/r², half-lives & Big-O growth',
        minutes: 4,
        body: [
          'Inverse-square fields (Newton gravity & Coulomb force) drop to 1/4 strength whenever distance r doubles—steep near the source, long flat tail outward.',
          'In Computer Science, comparing O(log n), O(n), O(n log n), and O(n²) curves shows why Binary Search stays fast even at n = 1,000,000 while O(n²) explodes.',
        ],
        example: 'At n = 1,000 items: Binary Search takes ~10 steps; Bubble Sort takes up to ~500,000 comparisons.',
        keyTakeaway: 'Graphing complexity makes algorithm speed trade-offs obvious at a glance.',
      },
      {
        title: 'Using diagrams for prose, grammar & workflows',
        minutes: 3,
        body: [
          'Graphs aren’t only numbers: node-and-arrow dependency diagrams explain SQL 1NF→2NF→3NF normalisation, OOP class inheritance, and Arabic root morphology.',
          'Literary story arcs (Exposition → Rising Action → Climax → Falling Action → Resolution) map tension cleanly across novels like The Pearl.',
        ],
        example: 'Mapping Kino’s Pearl arc reveals how greed rises to the tragic climax before the resolution at the sea.',
        keyTakeaway: 'Any complex system becomes memorable once drawn as connected nodes or curves.',
      },
    ],
    checkpoint: [
      { q: 'On a Velocity–Time graph, what physical quantity does the shaded area under the curve represent?', o: ['Acceleration', 'Displacement', 'Mass', 'Momentum only'], a: 1, why: 'Multiplying velocity (m/s) by time (s) yields metres — the area under a v–t curve equals displacement.' },
      { q: 'If distance r from a point charge doubles, what happens to the electric force on a 1/r² graph?', o: ['Doubles', 'Drops to 1/2', 'Drops to 1/4', 'Stays constant'], a: 2, why: 'Inverse-square decay means (1/2)² = 1/4 of the original force.' },
      { q: 'At a smooth local maximum or minimum of y = f(x), what is the slope f′(x) of the tangent line?', o: ['Undefined', 'Zero (horizontal tangent)', 'Equal to y', 'Negative always'], a: 1, why: 'At turning points of smooth curves, the tangent line becomes horizontal so f′(x) = 0.' },
      { q: 'Which time-complexity curve grows slowest (remains fastest) as input size n reaches 1,000,000?', o: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], a: 3, why: 'Logarithmic growth O(log n), like binary search, takes roughly 20 steps for a million sorted items.' },
    ],
  },
  {
    id: 'logic-chess-strategy',
    title: 'Strategic Thinking, Logic & Chess',
    subtitle: 'Master forcing moves, deductive puzzles & pattern recognition.',
    icon: '♔',
    category: 'Life & Tech',
    level: 'Core',
    tool: { id: 'chess', label: 'Open Chess Studio', target: 'puzzles' },
    steps: [
      {
        title: 'Candidate moves & the CCT scan',
        minutes: 3,
        body: [
          'Strong thinkers don’t guess one hopeful move—they generate 2–3 candidate moves before evaluating.',
          'Always scan Checks first, Captures second, and Threats third (CCT). Forcing moves restrict your opponent’s replies cleanly.',
        ],
        example: 'Even a quiet rook sacrifice can create an unstoppable back-rank checkmate if the enemy king has zero escape squares.',
        keyTakeaway: 'Check forcing moves first so tactical surprises never slip past you.',
      },
      {
        title: 'Elimination & contradiction in logic grids',
        minutes: 3,
        body: [
          'Whether solving Minesweeper, Sudoku, or tricky MCQ distractors, proving what CANNOT be true is half the solution.',
          'Use proof by contradiction: suppose option C were valid—if that breaks a rule immediately, cross it out confidently.',
        ],
        example: 'In Sudoku, if digits 1, 3, 4, 7 appear in a row and 2, 5, 8 in the column, only 6 or 9 remain possible in that cell.',
        keyTakeaway: 'Eliminating impossible cases turns hard puzzles into straightforward deductions.',
      },
      {
        title: 'Pattern banks beat slow calculation',
        minutes: 3,
        body: [
          'Grandmasters recognise smothered knights, Arabian mates, and back-rank traps in under a second because they built a visual motif bank.',
          'FLIP your chessboard view periodically in practice so you recognise attacks cleanly from Black’s side too.',
        ],
        example: 'Practice flipping the board in Chess Puzzles to see how mirrored back-rank traps look upside down.',
        keyTakeaway: 'Training both board orientations doubles tactical alertness.',
      },
    ],
    checkpoint: [
      { q: 'In the CCT calculation order, which type of candidate move should you inspect FIRST?', o: ['Quiet flank pawn pushes', 'Checks (most forcing)', 'Retreats', 'Random knight hops'], a: 1, why: 'Checks force the opponent’s king to respond immediately, drastically limiting legal replies.' },
      { q: 'Why does flipping the chessboard during puzzle training sharpen tactical skill?', o: ['It adds extra queens', 'It trains pattern recognition cleanly from both White and Black perspectives', 'It disables check rules', 'It lowers the AI speed'], a: 1, why: 'Visualising threats symmetrically from Black’s perspective prevents blind spots in real games.' },
      { q: 'Which reasoning strategy eliminates wrong MCQ choices quickly under exam time pressure?', o: ['Picking the longest answer blindly', 'Deductive elimination using unit/sign/constraint checks', 'Skipping without reading', 'Always picking option B'], a: 1, why: 'Checking units, boundary signs, and definitions eliminates impossible choices immediately.' },
      { q: 'What causes most sudden back-rank checkmates against careless castled kings?', o: ['Too many knights in play', 'All three defensive pawns trapped on home rank with no “luft” escape square', 'Empty center files', 'Opposite-coloured bishops'], a: 1, why: 'Giving the castled king one safe pawn step (“luft”) prevents surprise back-rank rook/queen mates.' },
    ],
  },
);
