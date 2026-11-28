// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · EXPANSION CONTENT — additions merged into existing modules.
// Each array is pushed (de-duplicated) into its base data file, so existing
// consumers (Glossary, Timelines, Careers, Psychology Lab, Python Lab,
// Writing Lab) pick the new content up automatically.
// HOW TO ADD MORE: append to the matching X_* array below.
// ⚠ Python exercises are tracked by index — only ever append at the END.
// ═════════════════════════════════════════════════════════════════════════════
import type { Term } from '../subjects/glossary';
import type { Ev } from '../knowledge/timeline';
import type { Career } from '../knowledge/careers';
import type { PyExercise } from '../knowledge/toolsData';
import type { WTemplate } from '../knowledge/writing';
import type { Book } from '../knowledge/books';
import type { Formula } from '../subjects/formulas';
import type { BankEntry } from '../banks/studyBankA';

export const X_GLOSSARY: Term[] = [
  // ── Computer Science ──
  { s: 'CS', t: 'Compiler', d: 'A program that translates all of a high-level source program into machine code before it runs.' },
  { s: 'CS', t: 'Interpreter', d: 'A program that translates and executes source code one statement at a time.' },
  { s: 'CS', t: 'Bit and byte', d: 'A bit is a single 0 or 1; a byte is a group of 8 bits.' },
  { s: 'CS', t: 'Binary', d: 'A base-2 number system that uses only the digits 0 and 1.' },
  { s: 'CS', t: 'Hexadecimal', d: 'A base-16 number system (0–9 and A–F) used as a compact way to write binary values.' },
  { s: 'CS', t: 'Primary key', d: 'A field whose value uniquely identifies every record in a database table.' },
  { s: 'CS', t: 'Foreign key', d: 'A field in one table that refers to the primary key of another table to link records.' },
  { s: 'CS', t: 'Normalisation', d: 'Organising database tables to reduce repeated data and avoid update problems.' },
  { s: 'CS', t: 'Firewall', d: 'Hardware or software that filters network traffic according to security rules.' },
  { s: 'CS', t: 'Encryption', d: 'Scrambling data with a key so that only authorised people can read it.' },
  { s: 'CS', t: 'Phishing', d: 'A trick that uses fake messages or sites to steal passwords or personal details.' },
  { s: 'CS', t: 'IP address', d: 'A numeric label that identifies a device on a network.' },
  { s: 'CS', t: 'Latency', d: 'The delay between sending a request and receiving the first part of the response.' },
  { s: 'CS', t: 'Cache', d: 'Small, fast storage that keeps recently used data so it can be reached quickly next time.' },
  // ── Physics ──
  { s: 'PHY', t: 'Scalar quantity', d: 'A quantity with magnitude only, such as mass, speed or time.' },
  { s: 'PHY', t: 'Vector quantity', d: 'A quantity with both magnitude and direction, such as velocity or force.' },
  { s: 'PHY', t: 'Resultant force', d: 'The single force that has the same effect as all the forces acting on an object together.' },
  { s: 'PHY', t: 'Terminal velocity', d: 'The constant speed reached when air resistance equals the driving force such as weight.' },
  { s: 'PHY', t: 'Resistivity', d: 'A property of a material showing how strongly it opposes current; it does not depend on shape.' },
  { s: 'PHY', t: 'Internal resistance', d: 'The resistance inside a power source, which lowers the voltage delivered to the circuit.' },
  { s: 'PHY', t: 'Frequency', d: 'The number of complete oscillations or waves per second, measured in hertz (Hz).' },
  { s: 'PHY', t: 'Superposition', d: 'When two waves meet, their displacements add together at each point.' },
  { s: 'PHY', t: 'Photoelectric effect', d: 'The emission of electrons from a metal surface when light of high enough frequency hits it.' },
  // ── Mathematics ──
  { s: 'MATH', t: 'Derivative', d: 'The instantaneous rate of change of a function; the gradient of its tangent at a point.' },
  { s: 'MATH', t: 'Integral', d: 'A measure of accumulated quantity, such as the area under a curve.' },
  { s: 'MATH', t: 'Limit', d: 'The value a function approaches as its input gets closer to a given point.' },
  { s: 'MATH', t: 'Permutation', d: 'An arrangement of items in which order matters.' },
  { s: 'MATH', t: 'Combination', d: 'A selection of items in which order does not matter.' },
  { s: 'MATH', t: 'Arithmetic progression', d: 'A sequence in which the difference between consecutive terms is constant.' },
  { s: 'MATH', t: 'Geometric progression', d: 'A sequence in which each term is the previous term multiplied by a fixed ratio.' },
  // ── English ──
  { s: 'ENG', t: 'Thesis statement', d: 'One sentence in an essay’s introduction that states its main argument.' },
  { s: 'ENG', t: 'Topic sentence', d: 'The sentence that opens a paragraph and names its single main idea.' },
  { s: 'ENG', t: 'Cohesion', d: 'How well sentences and ideas are linked, often using linking words and pronouns.' },
  { s: 'ENG', t: 'Passive voice', d: 'A sentence form in which the subject receives the action (“The window was broken”).' },
  // ── Pakistan Studies ──
  { s: 'PAK', t: 'Objectives Resolution', d: 'The 1949 resolution stating the guiding principles for Pakistan’s future constitution.' },
  { s: 'PAK', t: 'Federalism', d: 'A system in which power is divided between a central government and provinces.' },
  { s: 'PAK', t: 'Indus Waters Treaty', d: 'The 1960 agreement between Pakistan and India on sharing the waters of the Indus basin rivers.' },
  { s: 'CS', t: 'Variable', d: 'A named place in memory that stores a value which can change while a program runs.' },
  { s: 'CS', t: 'Loop', d: 'A structure that repeats a block of instructions until a condition is met.' },
  { s: 'CS', t: 'Encryption', d: 'Scrambling data with a key so only someone with the right key can read it.' },
  { s: 'CS', t: 'Bandwidth', d: 'The maximum amount of data that can be sent over a connection in a given time.' },
];

export const X_EVENTS: Ev[] = [
  { track: 'Pakistan Movement', y: 1940, when: '23 Mar 1940', t: 'Lahore Resolution', d: 'The Muslim League session at Lahore called for independent states in Muslim-majority areas.' },
  { track: 'Pakistan Movement', y: 1946, when: '1946', t: 'Cabinet Mission', d: 'British ministers proposed a loose federal plan that was not accepted by all parties.' },
  { track: 'State & Constitution', y: 1956, when: '23 Mar 1956', t: 'First Constitution', d: 'Pakistan became an Islamic Republic under its first constitution.' },
  { track: 'State & Constitution', y: 1973, when: '1973', t: 'Constitution of 1973', d: 'A parliamentary, federal constitution adopted that remains the basis of the state today.' },
  { track: 'State & Constitution', y: 2010, when: '2010', t: '18th Amendment', d: 'Transferred many powers from the centre to the provinces.' },
  { track: 'Science & Computing', y: 1936, when: '1936', t: 'Turing’s computable numbers', d: 'Alan Turing described an abstract machine that formalised the idea of an algorithm.' },
  { track: 'Science & Computing', y: 1947, when: '1947', t: 'Transistor invented', d: 'Bell Labs built the first transistor, which led to modern electronics.' },
  { track: 'Science & Computing', y: 1969, when: '1969', t: 'ARPANET first link', d: 'An early packet-switched network connected the first computers, a forerunner of the internet.' },
  { track: 'Science & Computing', y: 1989, when: '1989', t: 'World Wide Web proposed', d: 'Tim Berners-Lee proposed a linked information system at CERN.' },
  { track: 'Science & Computing', y: 1905, when: '1905', t: 'Einstein’s “miracle year”', d: 'Papers on the photoelectric effect, Brownian motion and special relativity were published.' },
  { track: 'Islamic History', y: 622, when: '622 CE', t: 'Hijra to Madinah', d: 'The migration from Makkah to Madinah, which marks the start of the Islamic calendar.' },
  { track: 'Islamic History', y: 1453, when: '1453 CE', t: 'Conquest of Constantinople', d: 'Ottoman forces under Mehmed II took the city, ending the Byzantine Empire.' },
];

export const X_CAREERS: Career[] = [
  { id: 'dba', title: 'Database / Cloud Engineer', tags: ['build', 'data'], what: 'Designs, secures and maintains the databases and cloud systems that apps depend on.',
    skills: ['SQL and data modelling', 'Linux and networking basics', 'Backup and security habits', 'Careful, systematic thinking'],
    path: ['BS Computer Science / IT', 'Practise SQL on small projects', 'Internship in an IT team', 'Junior engineer; specialise in cloud or data'],
    prepNow: ['Try NOVA’s SQL practice in Study Hub', 'Learn how tables and keys relate', 'Explore a free cloud tier carefully'], tests: ['University entry tests; vendor certifications later'] },
  { id: 'uiux', title: 'UI/UX Designer', tags: ['design', 'people', 'build'], what: 'Shapes how apps and websites look and feel, based on what users really need.',
    skills: ['Visual design basics', 'User research and testing', 'Prototyping tools', 'Empathy and feedback handling'],
    path: ['BS Design / CS / Media Sciences', 'Build a portfolio of redesigned apps', 'Internship or freelance projects', 'Junior designer → senior / product design'],
    prepNow: ['Critique the apps you use daily', 'Sketch a screen on paper first', 'Learn colour and spacing basics'], tests: ['Portfolio or aptitude test at some universities'] },
  { id: 'robotics', title: 'Robotics / Mechatronics Engineer', tags: ['hardware', 'build', 'research'], what: 'Combines mechanics, electronics and software to build machines that sense and act.',
    skills: ['Physics and Maths', 'Embedded programming', 'Circuit basics', 'Patience while debugging hardware'],
    path: ['BE Mechatronics / Electrical / CS', 'Join a robotics club or competition', 'Internship in industry or a lab', 'Engineer; optional MS research'],
    prepNow: ['Learn Python and basic electronics', 'Build a simple sensor project', 'Revise mechanics and circuits in Physics'], tests: ['ECAT or university entry tests, as required by the programme'] },
];

export const X_PSYCH = [
  { t: 'Growth vs fixed mindset', c: 'Learning', d: 'Believing abilities can be developed through effort and strategy tends to improve persistence after failure.' },
  { t: 'Zeigarnik effect', c: 'Memory', d: 'Unfinished tasks tend to stay in mind more than completed ones, which is why stopping mid-task can make restarting easier.' },
  { t: 'Dunning–Kruger effect', c: 'Bias', d: 'People with little skill in an area can overestimate their ability because they lack the knowledge to judge it.' },
  { t: 'Anchoring bias', c: 'Bias', d: 'The first number or fact you hear pulls later judgments toward it, even when it is irrelevant.' },
  { t: 'Bystander effect', c: 'Social', d: 'People are less likely to help in an emergency when others are present, because responsibility feels shared.' },
  { t: 'Parkinson’s law', c: 'Productivity', d: 'Work expands to fill the time available, so setting shorter deadlines can sharpen focus.' },
];

export const X_PY_EXERCISES: PyExercise[] = [
  { title: 'Average of a list', prompt: 'Given nums = [4, 8, 15, 16, 23, 42], print their average.', hint: 'sum(nums) / len(nums)', starter: 'nums = [4, 8, 15, 16, 23, 42]\n', expected: ['18'] },
  { title: 'Range of values', prompt: 'Given nums = [12, 5, 30, 7], print the largest minus the smallest.', hint: 'max(nums) - min(nums)', starter: 'nums = [12, 5, 30, 7]\n', expected: ['25'] },
  { title: 'Table of 7', prompt: 'Print the first five multiples of 7, one per line.', hint: 'for i in range(1, 6): print(7 * i)', starter: 'for i in range(1, 6):\n    ', expected: ['7', '14', '21', '28', '35'] },
  { title: 'Squares', prompt: 'For each n in [1, 2, 3, 4], print n squared.', hint: 'print(n * n)', starter: 'for n in [1, 2, 3, 4]:\n    ', expected: ['1', '4', '9', '16'] },
  { title: 'Grade checker', prompt: 'marks = 72. Print A if marks >= 80, B if marks >= 60, otherwise C.', hint: 'Use if / elif / else', starter: 'marks = 72\n', expected: ['B'] },
  { title: 'f-string intro', prompt: 'With name = "Ayesha" and age = 17, print: Ayesha is 17 years old', hint: 'print(f"{name} is {age} years old")', starter: 'name = "Ayesha"\nage = 17\n', expected: ['Ayesha is 17 years old'] },
];

export const X_WRITING: WTemplate[] = [
  { id: 'complaint', name: 'Complaint letter', kind: 'Letter', purpose: 'Report a problem politely and ask for it to be fixed.',
    steps: ['Date and addressee.', 'Subject: name the problem in one line.', 'State what happened, when and where.', 'Explain the effect on you or others.', 'Request a specific action and thank the reader.'],
    phrases: ['I wish to draw your attention to…', 'This has caused considerable inconvenience…', 'I request you to take immediate action.', 'I shall be grateful for your prompt response.'],
    checklist: ['Facts and dates included', 'Calm, polite tone', 'One clear request', 'Your contact details'],
    mistakes: ['Angry or personal language', 'No clear request'] },
  { id: 'argumentative', name: 'Argumentative essay', kind: 'Essay', purpose: 'Argue one side of an issue with reasons and evidence.',
    steps: ['Introduction with a hook and a thesis statement.', 'Paragraph 1: strongest reason + evidence.', 'Paragraph 2: second reason + example.', 'Paragraph 3: answer the opposing view.', 'Conclusion: restate the thesis in new words.'],
    phrases: ['It is widely argued that…', 'Critics may claim… however…', 'The evidence clearly suggests…', 'In light of this, it is clear that…'],
    checklist: ['Clear thesis', 'One idea per paragraph', 'Linking words used', 'Counter-argument answered'],
    mistakes: ['Listing points without evidence', 'New arguments in the conclusion'] },
];

export const X_BOOKS: Book[] = [
  { id: 'make-it-stick', title: 'Make It Stick', author: 'Peter Brown, Henry Roediger & Mark McDaniel', year: 2014, cat: 'Learning & Study', level: 'Easy',
    blurb: 'Learning feels harder when it works: effortful recall beats re-reading.',
    summary: 'The authors draw on cognitive-science research to show that common study habits such as highlighting and re-reading create a feeling of mastery without lasting memory. Methods that feel harder, such as testing yourself, spacing sessions apart and mixing problem types, build stronger and more flexible knowledge. They also argue that struggling and making errors during practice is productive when followed by feedback.',
    ideas: ['Retrieval practice: quiz yourself instead of re-reading.', 'Spacing: revisit material after gaps so you must work to recall it.', 'Interleaving: mix topics or problem types within one session.', 'Desirable difficulties: effort that slows learning now often improves it later.'],
    takeaway: 'Close the book and write down everything you remember before checking your notes.',
    fit: 'Matches NOVA’s flashcards, spaced repetition and Daily Quest: all built around retrieval.' },
  { id: 'thinking-fast-slow', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', year: 2011, cat: 'Mindset & Habits', level: 'Deep',
    blurb: 'Two modes of thought explain many predictable errors in judgment.',
    summary: 'Kahneman describes a fast, automatic way of thinking that relies on intuition and a slower, effortful way that reasons deliberately. The fast mode is efficient but prone to systematic biases, such as anchoring on the first number you hear or judging likelihood by how easily examples come to mind. Knowing when a decision is important enough to slow down is the practical lesson.',
    ideas: ['Intuition is quick but can be biased; deliberate thinking is slow and lazy to start.', 'Anchoring and availability bias shape estimates without us noticing.', 'People feel losses more strongly than equal gains (loss aversion).', 'Overconfidence is common, so check important judgments against data.'],
    takeaway: 'Before an important decision, pause and ask what evidence could prove your first instinct wrong.',
    fit: 'Pairs with the Psychology Lab entries on biases and effects.' },
  { id: 'pragmatic-programmer', title: 'The Pragmatic Programmer', author: 'Andrew Hunt & David Thomas', year: 1999, cat: 'Computing & Tech', level: 'Medium',
    blurb: 'Habits and attitudes that make working programmers effective.',
    summary: 'This collection of practical advice focuses on caring about craft, taking responsibility for your work and keeping code easy to change. It encourages avoiding duplicated knowledge, automating repetitive tasks, learning your tools deeply and fixing small problems before they spread. It treats programming as a continuing practice rather than a one-time skill.',
    ideas: ['Do not repeat yourself: keep each piece of knowledge in one place.', 'Automate repetitive tasks with scripts.', 'Fix broken things early so quality does not decay.', 'Keep learning: invest regularly in new skills.'],
    takeaway: 'Pick one repetitive task this week and replace it with a small script.',
    fit: 'Useful alongside Python Lab and the Terminal for building real programming habits.' },
  { id: 'brief-history-time', title: 'A Brief History of Time', author: 'Stephen Hawking', year: 1988, cat: 'Science & Math', level: 'Medium',
    blurb: 'A popular tour of space, time, black holes and the origin of the universe.',
    summary: 'Hawking introduces how scientific ideas about space and time developed, from Newton’s fixed framework to relativity and quantum mechanics. He discusses an expanding universe, black holes and the search for a single theory that unites gravity with the quantum world. The book is written for general readers and aims to show how big questions about the universe can be approached with physics.',
    ideas: ['Relativity ties space and time together into one structure.', 'Evidence supports an expanding universe with a beginning.', 'Black holes are regions where gravity is so strong that nothing can escape.', 'Physicists seek a unified theory of gravity and quantum mechanics.'],
    takeaway: 'Read one chapter, then explain it in your own words to someone who has not read it.',
    fit: 'Adds context to your Physics syllabus topics on waves, energy and modern physics.' },
];

export const X_FAITH_TOPICS: { t: string; points: string[] }[] = [
  { t: 'The four Rightly Guided Caliphs', points: ['Abu Bakr as-Siddiq (r. 632–634 CE).', 'Umar ibn al-Khattab (r. 634–644 CE).', 'Uthman ibn Affan (r. 644–656 CE).', 'Ali ibn Abi Talib (r. 656–661 CE).', 'Dates are given in CE; check your textbook for the exact dates it prefers.'] },
  { t: 'Daily prayers and obligatory rak‘ahs', points: ['Fajr — 2 · Zuhr — 4 · Asr — 4 · Maghrib — 3 · Isha — 4 (fard units).', 'Sunnah and witr prayers vary by school of thought; ask your teacher which applies to you.'] },
  { t: 'Habits for seeking knowledge', points: ['Begin with a sincere intention and ask Allah for ease.', 'Respect your teachers and your time.', 'Review little and often rather than cramming.', 'Act on what you learn.'] },
];

export const X_FORMULAS: Formula[] = [
  { s: 'Math', t: 'Calculus', n: 'Product rule', e: 'd(uv)/dx = u·dv/dx + v·du/dx' },
  { s: 'Math', t: 'Calculus', n: 'Quotient rule', e: 'd(u/v)/dx = (v·du/dx − u·dv/dx) / v²' },
  { s: 'Math', t: 'Calculus', n: 'Chain rule', e: 'dy/dx = (dy/du)·(du/dx)' },
  { s: 'Math', t: 'Calculus', n: 'Integration by parts', e: '∫u dv = uv − ∫v du' },
  { s: 'Math', t: 'Algebra', n: 'Sum of an AP', e: 'Sₙ = n/2 · [2a + (n − 1)d]' },
  { s: 'Math', t: 'Algebra', n: 'nth term of a GP', e: 'aₙ = a·rⁿ⁻¹' },
  { s: 'Math', t: 'Algebra', n: 'Permutations', e: 'ⁿPᵣ = n! / (n − r)!' },
  { s: 'Math', t: 'Algebra', n: 'Combinations', e: 'ⁿCᵣ = n! / [r!(n − r)!]' },
  { s: 'Math', t: 'Trig', n: 'Double angle (sine)', e: 'sin 2θ = 2 sin θ cos θ' },
  { s: 'Physics', t: 'Waves', n: 'Wave speed', e: 'v = fλ' },
  { s: 'Physics', t: 'Thermo', n: 'Ideal gas law', e: 'pV = nRT' },
  { s: 'Physics', t: 'Current', n: 'Electrical power', e: 'P = VI = I²R = V²/R' },
  { s: 'Physics', t: 'Modern', n: 'Photon energy', e: 'E = hf' },
  { s: 'Physics', t: 'Modern', n: 'de Broglie wavelength', e: 'λ = h / p' },
  { s: 'Physics', t: 'Magnetism', n: 'Force on a current-carrying wire', e: 'F = BIL sin θ' },
  { s: 'Physics', t: 'SHM', n: 'Pendulum period', e: 'T = 2π√(L/g)' },
  { s: 'Physics', t: 'SHM', n: 'Mass–spring period', e: 'T = 2π√(m/k)' },
  { s: 'CS', t: 'Number systems', n: 'Largest unsigned value in n bits', e: '2ⁿ − 1' },
  { s: 'CS', t: 'Logic', n: 'De Morgan’s laws', e: '¬(A ∧ B) = ¬A ∨ ¬B  ·  ¬(A ∨ B) = ¬A ∧ ¬B' },
  { s: 'CS', t: 'Complexity', n: 'Binary search comparisons', e: '≈ log₂ n' },
  { s: 'CS', t: 'Networks', n: 'Transfer time', e: 'time = data size ÷ bandwidth' },
];

export const X_CYBER = [
  { t: 'QR-code phishing (quishing)', c: 'Phishing', d: 'A malicious QR code leads to a fake login or payment page.', fix: 'Preview the link before opening it; do not scan codes from unknown sources' },
  { t: 'SIM swapping', c: 'Mobile', d: 'An attacker persuades a carrier to move your number to their SIM to intercept codes.', fix: 'Use an authenticator app instead of SMS codes and add a carrier PIN' },
  { t: 'Evil twin Wi-Fi', c: 'Network', d: 'A fake hotspot copies a trusted network’s name to capture traffic.', fix: 'Avoid sensitive logins on public Wi-Fi and confirm the real network name' },
  { t: 'Shoulder surfing', c: 'Social eng.', d: 'Someone watches you type a PIN or password in public.', fix: 'Shield the keypad and use a screen privacy filter' },
];

export const X_LEGAL_MYTHS = [
  { myth: 'A private group chat means nothing you post can be shared.', fact: 'Members can screenshot or forward content, and messages can later be used as evidence.' },
  { myth: 'Using a VPN makes illegal activity legal.', fact: 'A VPN changes how traffic is routed; it does not change what the law allows.' },
  { myth: 'Only hackers need to think about cyber law.', fact: 'Everyday actions such as sharing someone’s private photos or sending harassing messages can be offences.' },
];

const q = (question: string, o: string[], a: number, why: string) => ({ q: question, o, a, why });
export const X_BANK: Record<string, BankEntry> = {
  cs: { shortQ: [], longQ: [], mcqs: [
    q('Which data structure follows last-in, first-out (LIFO) order?', ['Queue', 'Stack', 'Array', 'Linked list'], 1, 'A stack removes the most recently added item first.'),
    q('What is the decimal value of the binary number 1011?', ['9', '10', '11', '13'], 2, '1011 = 8 + 0 + 2 + 1 = 11.'),
    q('Which SQL clause filters individual rows before they are grouped?', ['HAVING', 'WHERE', 'ORDER BY', 'LIMIT'], 1, 'WHERE filters rows before grouping; HAVING filters the groups afterwards.'),
    q('What does a firewall mainly do?', ['Speeds up the internet connection', 'Filters network traffic using rules', 'Stores backups of files', 'Compresses large files'], 1, 'A firewall allows or blocks traffic according to security rules.'),
  ] },
  physics: { shortQ: [], longQ: [], mcqs: [
    q('A 2 kg mass accelerates at 3 m/s². What is the resultant force?', ['1.5 N', '5 N', '6 N', '9 N'], 2, 'F = ma = 2 × 3 = 6 N.'),
    q('Which of these quantities is a vector?', ['Speed', 'Distance', 'Displacement', 'Mass'], 2, 'Displacement has both magnitude and direction.'),
    q('What is the SI unit of frequency?', ['Joule', 'Hertz', 'Watt', 'Pascal'], 1, 'Frequency is measured in hertz, one cycle per second.'),
    q('A 12 V supply drives a current of 3 A through a resistor. What is its resistance?', ['0.25 Ω', '4 Ω', '9 Ω', '36 Ω'], 1, 'R = V / I = 12 / 3 = 4 Ω.'),
  ] },
  math: { shortQ: [], longQ: [], mcqs: [
    q('What is the derivative of x³ with respect to x?', ['x²', '3x²', '3x', 'x⁴/4'], 1, 'Power rule: d/dx(xⁿ) = n·xⁿ⁻¹.'),
    q('What is the 10th term of the arithmetic progression 3, 7, 11, …?', ['39', '40', '43', '47'], 0, 'aₙ = a + (n − 1)d = 3 + 9 × 4 = 39.'),
    q('In how many different orders can 3 books be arranged on a shelf?', ['3', '6', '9', '27'], 1, '3! = 3 × 2 × 1 = 6.'),
    q('If the discriminant of a quadratic is negative, its roots are…', ['Real and equal', 'Real and distinct', 'Complex (non-real)', 'Rational'], 2, 'A negative discriminant means the square root is imaginary.'),
  ] },
};

export const X_IDIOMS: { i: string; m: string; ex: string }[] = [
  { i: 'Break the ice', m: 'To start a conversation in an awkward situation.', ex: 'He told a joke to break the ice at the meeting.' },
  { i: 'Burn the midnight oil', m: 'To work or study late into the night.', ex: 'She burned the midnight oil before her exams.' },
  { i: 'A blessing in disguise', m: 'Something that seems bad but turns out well.', ex: 'Missing the bus was a blessing in disguise; I met my mentor.' },
  { i: 'Hit the books', m: 'To start studying seriously.', ex: 'It is time to hit the books for the board exams.' },
  { i: 'Once in a blue moon', m: 'Very rarely.', ex: 'We eat out only once in a blue moon.' },
  { i: 'Piece of cake', m: 'Something very easy.', ex: 'The first question was a piece of cake.' },
  { i: 'Under the weather', m: 'Slightly unwell.', ex: 'I am feeling under the weather today.' },
  { i: 'Cost an arm and a leg', m: 'To be very expensive.', ex: 'That laptop costs an arm and a leg.' },
  { i: 'Bite the bullet', m: 'To face something difficult bravely.', ex: 'He bit the bullet and started the hardest chapter.' },
  { i: 'The ball is in your court', m: 'It is your turn to decide or act.', ex: 'I have made my offer; the ball is in your court.' },
  { i: 'Call it a day', m: 'To stop working for the day.', ex: 'We finished the revision and called it a day.' },
  { i: 'Back to square one', m: 'Starting again from the beginning.', ex: 'The file was lost, so we were back to square one.' },
];
