import { X_VOCAB } from '../expansions/contentExtra';
// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · COURSE DATA — ICS chapters, English vocab, speed math, Vedic tricks
// ═════════════════════════════════════════════════════════════════════════════
// WHERE THIS APPEARS
//   ICS_CHAPTERS  → Study Hub → ICS tab (numbered accordions)
//   VOCAB         → English Course → Vocabulary flip-cards (+3 XP each)
//   RC_ROADMAP    → English Course → RC roadmap steps
//   SPEED_PHASES  → Speed Calculations (lesson + generated 10-question drills)
//   VEDIC         → Math Lab → Vedic tricks accordions
//   PYTHON_EXAMPLE / SQL_EXAMPLES → default editor contents in Study Hub
//
// ── ADD AN ICS CHAPTER ──────────────────────────────────────────────────────
//   { title: 'Networking Basics', notes: ['One bullet per line.', 'Keep ≤ 6 notes for mobile.'] },
// Chapter numbers ("Ch 1…") are generated from array order.
//
// ── ADD VOCABULARY ──────────────────────────────────────────────────────────
//   { w: 'ephemeral', m: 'short-lived', ex: 'Fame is ephemeral; skill is not.' },
// The daily 5-word target counts UNIQUE words marked learned per day.
//
// ── ADD A SPEED-MATH PHASE ──────────────────────────────────────────────────
// Append to SPEED_PHASES with the next `id`. `gen(level)` must return
// { q: string, a: number } — a question string and its NUMERIC answer.
// `level` rises with the learner's star mastery (0–3). Use Math.random for
// variety; mastery/time bests persist per phase id in nova_speed_mastery.
//   gen: (lvl) => { const n = 10 + Math.floor(Math.random() * (20 + lvl * 30));
//                   return { q: `${n} × 9`, a: n * 9 }; },
//
// ── ADD A VEDIC TRICK ───────────────────────────────────────────────────────
//   { name: 'Trick name', how: 'One-sentence method.', example: '12 × 13 → 156' },
// ═════════════════════════════════════════════════════════════════════════════
import { rng } from '@/lib/utils';

export const ICS_CHAPTERS: { title: string; notes: string[] }[] = [
  { title: 'OOP Concepts', notes: ['Programming paradigms: procedural vs object-oriented.', 'Objects combine state (data members) and behaviour (member functions).', 'Message passing = calling an object’s methods.', 'Benefits: reusability, maintainability, data security.'] },
  { title: 'Classes & Objects', notes: ['class keyword defines a type; access specifiers private/public/protected.', 'Data members usually private; interface functions public.', 'Objects declared like variables: Student s1;', 'Scope resolution :: defines members outside the class.'] },
  { title: 'Constructors & Destructors', notes: ['Same name as class, no return type.', 'Default, parameterised, and copy constructors.', 'Destructor ~Class() frees resources; called automatically.', 'Constructor overloading gives multiple creation paths.'] },
  { title: 'Operator Overloading', notes: ['Gives operators meaning for user types: Complex a + b.', 'Unary vs binary member overloads.', 'Cannot change arity/precedence; some operators cannot be overloaded (::, ., ?:, sizeof).'] },
  { title: 'Inheritance', notes: ['Single, multilevel, multiple, hierarchical, hybrid.', 'Base constructors run before derived.', 'protected members accessible to derived classes.', 'Ambiguity in multiple inheritance resolved with scope or virtual bases.'] },
  { title: 'Polymorphism & Virtual Functions', notes: ['Compile-time: overloading, templates.', 'Runtime: virtual + base pointer/reference.', 'vtable dispatches the correct override.', 'Abstract classes carry pure virtual functions.'] },
  { title: 'Pointers', notes: ['int* p = &x; *p reads/writes x.', 'Pointer arithmetic scales by type size.', 'new/delete for dynamic memory; delete[] for arrays.', 'Dangling pointers and leaks are the classic bugs.'] },
  { title: 'File Handling', notes: ['Streams: ifstream, ofstream, fstream.', 'open modes: in, out, app, binary, trunc.', 'get/put for characters, getline for lines, read/write for binary.', 'Always check stream state and close files.'] },
  { title: 'Database Concepts', notes: ['DBMS vs file systems: integrity, concurrency, recovery.', 'Schema vs instance; data independence.', 'Keys: super, candidate, primary, foreign.', 'ER model: entities, attributes, relationships.'] },
  { title: 'SQL & Normalisation', notes: ['CREATE TABLE, INSERT, SELECT … WHERE … ORDER BY.', 'UPDATE … SET, DELETE FROM (careful!).', '1NF atomic values; 2NF no partial dependency; 3NF no transitive.', 'JOIN links tables through keys.'] },
  { title: 'Data Structures: Stacks & Queues', notes: ['Stack = LIFO (push/pop/peek at top); used for call stacks and undo.', 'Queue = FIFO (enqueue at rear, dequeue at front); used for print/task scheduling.', 'Array-backed vs linked implementations trade fixed capacity for pointer flexibility.', 'Always check underflow before pop/dequeue and overflow on fixed-size buffers.'] },
  { title: 'Networking & Security Basics', notes: ['IP addresses identify endpoints; DNS resolves domain names; ARP maps IP to MAC on a LAN.', 'TCP provides reliable ordered streams; UDP favours low-latency datagrams.', 'HTTPS combines HTTP with TLS for confidentiality, integrity and server authenticity.', 'Defence basics: unique passwords, 2FA, least privilege and 3-2-1 backups.'] },
];

export interface VocabWord { w: string; m: string; ex: string }
export const VOCAB: VocabWord[] = [
  { w: 'abundant', m: 'plentiful', ex: 'The library has abundant resources.' },
  { w: 'meticulous', m: 'very careful', ex: 'She keeps meticulous notes.' },
  { w: 'inevitable', m: 'unavoidable', ex: 'Change is inevitable.' },
  { w: 'candid', m: 'frank, honest', ex: 'He gave a candid reply.' },
  { w: 'diligent', m: 'hard-working', ex: 'Diligent students revise daily.' },
  { w: 'obsolete', m: 'out of date', ex: 'Floppy disks are obsolete.' },
  { w: 'pragmatic', m: 'practical', ex: 'A pragmatic plan beats a perfect dream.' },
  { w: 'resilient', m: 'quick to recover', ex: 'Resilient people bounce back.' },
  { w: 'ambiguous', m: 'unclear, double-meaning', ex: 'The question was ambiguous.' },
  { w: 'benevolent', m: 'kind, generous', ex: 'A benevolent neighbour helped us.' },
  { w: 'concise', m: 'brief and clear', ex: 'Write a concise summary.' },
  { w: 'deteriorate', m: 'become worse', ex: 'Health deteriorates without sleep.' },
  { w: 'eloquent', m: 'fluent, persuasive', ex: 'Her eloquent speech moved everyone.' },
  { w: 'frugal', m: 'economical', ex: 'Frugal habits build savings.' },
  { w: 'gregarious', m: 'sociable', ex: 'He is gregarious and friendly.' },
  { w: 'hinder', m: 'to obstruct', ex: 'Noise hinders concentration.' },
  { w: 'impartial', m: 'unbiased', ex: 'A judge must be impartial.' },
  { w: 'jeopardise', m: 'to endanger', ex: 'Don’t jeopardise your prep.' },
  { w: 'lucid', m: 'clear, easy to grasp', ex: 'A lucid explanation of limits.' },
  { w: 'mundane', m: 'ordinary, dull', ex: 'Even mundane tasks matter.' },
  { w: 'novice', m: 'beginner', ex: 'Every expert was a novice.' },
  { w: 'optimistic', m: 'hopeful', ex: 'Stay optimistic about the exam.' },
  { w: 'profound', m: 'deep, intense', ex: 'The book had a profound effect.' },
  { w: 'redundant', m: 'unnecessarily repeated', ex: 'Remove redundant words.' },
  { w: 'scrutinise', m: 'examine closely', ex: 'Scrutinise each MCQ option.' },
  { w: 'tenacious', m: 'persistent', ex: 'Tenacious effort wins.' },
  { w: 'unanimous', m: 'fully agreed', ex: 'A unanimous decision.' },
  { w: 'versatile', m: 'multi-talented', ex: 'A versatile tool.' },
  { w: 'wary', m: 'cautious', ex: 'Be wary of phishing links.' },
  { w: 'zealous', m: 'enthusiastic', ex: 'A zealous volunteer.' },
  { w: 'articulate', m: 'able to express ideas clearly', ex: 'An articulate speaker states claims with evidence.' },
  { w: 'corroborate', m: 'confirm or support with evidence', ex: 'Two independent sources corroborate the date.' },
  { w: 'discern', m: 'recognise or distinguish carefully', ex: 'Learn to discern fact from opinion.' },
  { w: 'emulate', m: 'match or surpass by imitating good practice', ex: 'Emulate disciplined study habits.' },
  { w: 'feasible', m: 'practical and achievable', ex: 'Set a feasible daily revision target.' },
  { w: 'mitigate', m: 'make less severe or harmful', ex: 'Drainage canals mitigate waterlogging.' },
  { w: 'plausible', m: 'seeming reasonable or believable', ex: 'Check whether your numerical estimate is plausible.' },
  { w: 'succinct', m: 'briefly and clearly expressed', ex: 'Give a succinct two-line definition.' },
  { w: 'substantiate', m: 'prove with solid evidence', ex: 'Substantiate each essay point with an example.' },
];

export const RC_ROADMAP: { step: string; detail: string }[] = [
  { step: 'Skim first (60s)', detail: 'Read the first and last paragraph plus topic sentences to map the passage.' },
  { step: 'Read the questions', detail: 'Underline keywords: names, dates, “except”, “implies”.' },
  { step: 'Scan for evidence', detail: 'Locate the keyword region; read two lines around it carefully.' },
  { step: 'Answer in your words', detail: 'Short, precise sentences. Quote only when asked.' },
  { step: 'Inference questions', detail: 'Pick what the text supports, not what you believe.' },
  { step: 'Vocabulary-in-context', detail: 'Replace the word in the sentence; test each option.' },
  { step: 'Tone & purpose check', detail: 'Note whether the author informs, persuades, warns or reflects using word choice.' },
  { step: 'Eliminate traps', detail: 'Watch for options that are true in general life yet unsupported by the passage.' },
  { step: 'Final check (60s)', detail: 'Verify every answer has textual evidence.' },
];

export interface Drill { q: string; a: number }
export interface SpeedPhase { id: number; name: string; lesson: string[]; gen: (level: number) => Drill }
const ri = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));

export const SPEED_PHASES: SpeedPhase[] = [
  {
    id: 1, name: 'Add & subtract smart',
    lesson: ['Add left-to-right: 47 + 38 → 40+30=70, 7+8=15 → 85.', 'Round then adjust: 198 + 76 → 200 + 76 − 2 = 274.', 'Subtract by adding up: 82 − 57 → 57→60 (+3), 60→82 (+22) = 25.'],
    gen: (lvl) => { const r = rng(Date.now() % 100000 + lvl * 7 + Math.floor(Math.random() * 1e6)); const d = lvl < 2 ? 2 : 3; const a = ri(r, 10 ** (d - 1), 10 ** d - 1), b = ri(r, 10 ** (d - 1), 10 ** d - 1); return Math.random() < 0.5 ? { q: `${a} + ${b}`, a: a + b } : { q: `${Math.max(a, b)} − ${Math.min(a, b)}`, a: Math.abs(a - b) }; },
  },
  {
    id: 2, name: 'Multiply by 5, 11, 25',
    lesson: ['×5 = ×10 ÷ 2: 46×5 → 460/2 = 230.', '×11 (2-digit): split digits, sum in middle: 35×11 → 3|8|5 = 385 (carry if ≥10).', '×25 = ×100 ÷ 4: 36×25 → 3600/4 = 900.'],
    gen: (lvl) => { const r = rng(Date.now() % 100000 + Math.floor(Math.random() * 1e6)); const n = ri(r, 12, lvl < 2 ? 49 : 99); const m = [5, 11, 25][ri(r, 0, 2)]; return { q: `${n} × ${m}`, a: n * m }; },
  },
  {
    id: 3, name: 'Squares near a base',
    lesson: ['(a+b)² trick: 42² = 40² + 2·40·2 + 2² = 1600+160+4 = 1764.', 'Ending in 5: 65² → 6×7=42, append 25 → 4225.', 'Near 100: 97² = (97−3)|3² = 94|09 = 9409.'],
    gen: (lvl) => { const r = rng(Date.now() % 100000 + Math.floor(Math.random() * 1e6)); const n = Math.random() < 0.4 ? ri(r, 2, 9) * 10 + 5 : ri(r, lvl < 2 ? 11 : 31, lvl < 2 ? 30 : 99); return { q: `${n}²`, a: n * n }; },
  },
  {
    id: 4, name: 'Percent & estimation',
    lesson: ['10% = shift decimal; 5% = half of 10%; 15% = 10% + 5%.', 'Swap trick: a% of b = b% of a → 8% of 25 = 25% of 8 = 2.', 'Estimate first: 19.8 × 5.1 ≈ 20 × 5 = 100, then adjust.'],
    gen: (lvl) => { const r = rng(Date.now() % 100000 + Math.floor(Math.random() * 1e6)); const p = [5, 10, 15, 20, 25, 40][ri(r, 0, lvl < 2 ? 3 : 5)]; const n = ri(r, 2, 40) * 10; return { q: `${p}% of ${n}`, a: (p * n) / 100 }; },
  },
  {
    id: 5, name: 'Fast division',
    lesson: ['Break a dividend into friendly multiples: 156 ÷ 12 = (120 + 36) ÷ 12 = 10 + 3 = 13.', 'Divide by 5 by multiplying by 2, then dividing by 10: 345 ÷ 5 = 690 ÷ 10 = 69.', 'Reduce a fraction before dividing by cancelling common factors.', 'Check division by multiplying the quotient by the divisor.'],
    gen: (lvl) => { const r = rng(Date.now() % 100000 + lvl * 31 + Math.floor(Math.random() * 1e6)); const d = ri(r, 2, lvl < 2 ? 12 : 20); const q = ri(r, 3, lvl < 2 ? 20 : 60); return { q: `${d * q} ÷ ${d}`, a: q }; },
  },
  {
    id: 6, name: 'Fractions & decimals',
    lesson: ['Find a fraction of a number by dividing first, then multiplying: 3/4 of 80 = 80 ÷ 4 × 3 = 60.', 'Convert a fraction to a percentage: numerator ÷ denominator × 100%.', 'To multiply decimals, multiply as whole numbers first, then count total decimal places.', 'For compatible fractions, use a common denominator before adding or subtracting.'],
    gen: (lvl) => { const r = rng(Date.now() % 100000 + lvl * 43 + Math.floor(Math.random() * 1e6)); const d = [2, 4, 5, 10][ri(r, 0, 3)]; const n = ri(r, 1, d - 1); const base = ri(r, 2, lvl < 2 ? 20 : 50) * d; return { q: `${n}/${d} of ${base}`, a: n * (base / d) }; },
  },
  {
    id: 7, name: 'Ratios & proportions',
    lesson: ['Simplify a ratio by dividing both terms by their greatest common factor: 18:24 = 3:4.', 'If 3 notebooks cost 180, one costs 60; 5 cost 300.', 'Keep units consistent before comparing quantities.', 'Use cross multiplication for equivalent ratios: a/b = c/d means ad = bc.'],
    gen: (lvl) => { const r = rng(Date.now() % 100000 + lvl * 59 + Math.floor(Math.random() * 1e6)); const unit = ri(r, 8, lvl < 2 ? 30 : 80); const count = ri(r, 2, 5); const ask = ri(r, 2, 8); return { q: `${count} items cost ${unit * count}; cost of ${ask} items?`, a: unit * ask }; },
  },
  {
    id: 8, name: 'Cubes & roots',
    lesson: ['Memorise cubes of 1–10: 2³=8, 3³=27, 4³=64, 5³=125.', 'Pair the last digits when estimating a cube root, then check by cubing.', 'For perfect squares, use nearby squares: 49² is not needed to know √49 = 7.', 'Check a cube root by multiplying the result three times.'],
    gen: (lvl) => { const r = rng(Date.now() % 100000 + lvl * 71 + Math.floor(Math.random() * 1e6)); const n = ri(r, 2, lvl < 2 ? 10 : 15); return Math.random() < 0.5 ? { q: `${n}³`, a: n ** 3 } : { q: `∛${n ** 3}`, a: n }; },
  },
  {
    id: 9, name: 'Powers of 2 & binary speed',
    lesson: ['Know powers of 2 up to 2¹⁰ = 1024: 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024.', 'Each extra bit doubles the number of distinct values.', 'Useful across Computer Science memory, subnetting and combinations.'],
    gen: (lvl) => { const r = rng(Date.now() % 100000 + lvl * 83 + Math.floor(Math.random() * 1e6)); const p = ri(r, 2, lvl < 2 ? 8 : 11); return { q: `2^${p}`, a: 2 ** p }; },
  },
  {
    id: 10, name: 'Mixed mental algebra',
    lesson: ['Solve simple linear equations mentally by undoing operations in reverse order.', 'For ax + b = c, subtract b first then divide by a.', 'Check your answer quickly by substituting back into the left side.'],
    gen: (lvl) => { const r = rng(Date.now() % 100000 + lvl * 97 + Math.floor(Math.random() * 1e6)); const a = ri(r, 2, lvl < 2 ? 6 : 9); const x = ri(r, 2, lvl < 2 ? 12 : 20); const b = ri(r, 1, 15); return { q: `Solve x: ${a}x + ${b} = ${a * x + b}`, a: x }; },
  },
  {
    id: 11, name: 'Fraction ↔ percent snapshots',
    lesson: ['Memorise key fractions: 1/2=50%, 1/4=25%, 3/4=75%, 1/5=20%, 1/8=12.5%, 1/3≈33.3%.', 'Scale multiples cleanly: 3/5 = 3 × 20% = 60%; 3/8 = 3 × 12.5% = 37.5%.', 'Notice 12.5% of a number is simply ÷ 8!'],
    gen: (lvl) => { const r = rng(Date.now() % 100000 + lvl * 109 + Math.floor(Math.random() * 1e6)); const pairs = [[1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 5, 60], [4, 5, 80], [1, 8, 12.5], [3, 8, 37.5], [5, 8, 62.5], [1, 20, 5]]; const p = pairs[ri(r, 0, lvl < 2 ? 5 : pairs.length - 1)]; const mult = ri(r, 1, lvl < 2 ? 4 : 8) * (p[1] === 8 ? 8 : 4); return { q: `${p[0]}/${p[1]} × ${mult} = ?`, a: (p[0] * mult) / p[1] }; },
  },
  {
    id: 12, name: 'Powers of 10 & metric conversions',
    lesson: ['km → m (×1000), m → cm (×100), mm → m (÷1000). Combine m/s × 3.6 = km/h cleanly!', 'To convert km/h to m/s fast, divide by 3.6 (or check easy multiples of 18: 36 km/h = 10 m/s, 72 km/h = 20 m/s).', 'Physics checks: 1 kW = 1000 W; 1 hour = 3600 s.'],
    gen: (lvl) => { const r = rng(Date.now() % 100000 + lvl * 127 + Math.floor(Math.random() * 1e6)); const ms = ri(r, 2, lvl < 2 ? 12 : 25) * 5; return Math.random() < 0.5 ? { q: `${ms} m/s in km/h`, a: Math.round(ms * 3.6) } : { q: `${ms * 3.6} km/h in m/s`, a: ms }; },
  },
];

export interface VedicTrick { name: string; how: string; example: string }
export const VEDIC: VedicTrick[] = [
  { name: 'Nikhilam (near-base multiply)', how: 'For numbers near 100: subtract each from 100, cross-subtract for the left part, multiply deficits for the right.', example: '97 × 96 → (97−4)=93 | 3×4=12 → 9312' },
  { name: 'Urdhva-Tiryak (vertical & crosswise)', how: 'Multiply vertically, then crosswise, then vertically; carry as you go.', example: '23 × 41 → 2×4 | 2×1+3×4 | 3×1 = 8|14|3 → 943' },
  { name: 'Squares ending in 5', how: 'Multiply the front part by its successor, append 25.', example: '85² → 8×9=72 → 7225' },
  { name: '×11 digit sandwich', how: 'Write first digit, sums of adjacent pairs, last digit; carry when needed.', example: '53 × 11 → 5|8|3 = 583' },
  { name: 'Base-method division by 9', how: 'Bring down the first digit, keep adding to the next for the quotient; remainder is the digit sum.', example: '23 ÷ 9 → 2 remainder 5' },
  { name: 'Doubling & halving', how: 'Halve one factor and double the other to reach easy numbers.', example: '16 × 35 = 8 × 70 = 4 × 140 = 560' },
  { name: 'Digit-sum check (navel of 9)', how: 'Reduce both sides mod 9 to catch arithmetic slips quickly.', example: '23×41=943 → 5×5=25→7 ; 9+4+3=16→7 ✓' },
  { name: 'Complement subtraction', how: 'From 1000: subtract each digit from 9, the last from 10.', example: '1000 − 357 → 643' },
  { name: 'Difference of squares multiply', how: 'For two numbers equally spaced around m, compute m² − d² instead of long multiplication.', example: '28 × 32 = 30² − 2² = 900 − 4 = 896' },
  { name: 'Multiply by 99 fast', how: 'Multiply by 100 and subtract the original number once.', example: '47 × 99 = 4700 − 47 = 4653' },
];

export const PYTHON_EXAMPLE = `# Tiny Python sandbox
name = "NOVA"
total = 0
for i in range(1, 6):
    total += i
print("sum:", total)
if total > 10:
    print(f"{name} says hello")
`;

export const SQL_EXAMPLES = [
  'SELECT * FROM students',
  "SELECT name, marks FROM students WHERE marks > 80 ORDER BY marks DESC",
  "SELECT * FROM students WHERE city = 'Lahore'",
  "SELECT name FROM students WHERE name LIKE 'A%' LIMIT 3",
  'SELECT COUNT(*) FROM students WHERE section = \'A\'',
];

VOCAB.push(...X_VOCAB.filter(x => !VOCAB.some(y => y.w === x.w)));

import { X6_VOCAB, X6_VEDIC } from '../expansions/expansionAllSections';
import { X7_VOCAB } from '../expansions/expansionAllSections2';
import { X8_VOCAB } from '../expansions/expansionAllSections3';
import { X9_VOCAB } from '../expansions/expansionAllSections4';
import { X10_VOCAB } from '../expansions/expansionAllSections5';
import { X11_VOCAB } from '../expansions/expansionAllSections6';
import { X12_VOCAB } from '../expansions/expansionAllSections7';
import { X13_VOCAB } from '../expansions/expansionAllSections8';
import { X14_VOCAB } from '../expansions/expansionAllSections9';
for (const v of [...X6_VOCAB, ...X7_VOCAB, ...X8_VOCAB, ...X9_VOCAB, ...X10_VOCAB, ...X11_VOCAB, ...X12_VOCAB, ...X13_VOCAB, ...X14_VOCAB]) {
  if (!VOCAB.some(y => y.w.toLowerCase() === v.w.toLowerCase())) VOCAB.push(v);
}
VEDIC.push(...X6_VEDIC.filter(x => !VEDIC.some(y => y.name.toLowerCase() === x.name.toLowerCase())));

ICS_CHAPTERS.push(
  { title: 'Functions & Recursion (C++)', notes: ['Pass by value copies arguments; pass by reference (&) modifies original without copying.', 'Inline / overloaded functions select implementation by parameter types at compile time.', 'Recursive functions need a base case to terminate and a recursive step moving toward it.', 'Watch stack depth on deeply nested recursion compared with an iterative loop.'] },
  { title: 'SQL Joins, Grouping & Views', notes: ['INNER JOIN matches keys in both tables; LEFT JOIN keeps all left rows even without match.', 'GROUP BY buckets rows cleanly before aggregate functions COUNT(), SUM(), AVG(), MAX().', 'WHERE filters rows BEFORE grouping; HAVING filters grouped aggregates AFTER.', 'CREATE VIEW saves a virtual named query without duplicating table storage.'] },
);

SPEED_PHASES.push(
  {
    id: 11, name: 'Exam percentages & ratios',
    lesson: ['10% = divide by 10; 5% = half of 10%; 25% = divide by 4; 20% = divide by 5.', 'Combine quick parts: e.g. 15% = 10% + 5%.', 'Reverse shortcut: A% of B equals B% of A (12% of 50 = 50% of 12 = 6).'],
    gen: (lvl) => {
      const r = rng(Date.now() % 100000 + lvl * 109 + Math.floor(Math.random() * 1e6));
      const pcts = lvl < 2 ? [10, 20, 25, 50] : [5, 10, 15, 20, 25, 30, 50];
      const p = pcts[ri(r, 0, pcts.length - 1)];
      const base = ri(r, 2, lvl < 2 ? 12 : 24) * 20;
      return { q: `${p}% of ${base}`, a: Math.round((p * base) / 100) };
    },
  },
  {
    id: 12, name: 'Physics powers of 10 & metric scale',
    lesson: ['Convert fast for Physics numericals: 1 km = 1000 m, 1 m = 100 cm, 1 cm = 10 mm.', '1 A in mA = 1000 mA; 1 ms = 10⁻³ s so kHz × ms cancels cleanly.', 'Always keep units matching SI before plugging into F=ma or V=IR.'],
    gen: (lvl) => {
      const r = rng(Date.now() % 100000 + lvl * 127 + Math.floor(Math.random() * 1e6));
      const n = ri(r, 2, lvl < 2 ? 25 : 85);
      return Math.random() < 0.5 ? { q: `${n} km in metres`, a: n * 1000 } : { q: `${n} A in milliamperes`, a: n * 1000 };
    },
  },
);

SQL_EXAMPLES.push(
  "SELECT section, COUNT(*) AS count, AVG(marks) FROM students GROUP BY section",
  "SELECT section, AVG(marks) AS avg_m FROM students GROUP BY section HAVING AVG(marks) > 75",
  "SELECT s.name, s.marks FROM students s ORDER BY s.marks DESC LIMIT 5",
);

VOCAB.push(
  ...[
    { w: 'ephemeral', m: 'lasting for a very short time', ex: 'Social media hype is ephemeral compared with solid skills.' },
    { w: 'ubiquitous', m: 'present or found everywhere', ex: 'Smartphones have become ubiquitous in classrooms.' },
    { w: 'ameliorate', m: 'improve a bad situation', ex: 'Solar pumps ameliorate summer irrigation shortages.' },
    { w: 'cogent', m: 'clear, logical, and convincing', ex: 'She wrote a cogent essay backed by statistics.' },
    { w: 'discrepancy', m: 'unexpected difference between two facts', ex: 'Check the ledger for any numerical discrepancy.' },
    { w: 'exemplify', m: 'serve as a clear example of', ex: 'Edhi’s life continues to exemplify selfless service.' },
    { w: 'intricate', m: 'very detailed and complicated', ex: 'Multan blue tiles feature intricate geometric motifs.' },
    { w: 'pervasive', m: 'spreading widely throughout an area or group', ex: 'Misinformation can become pervasive without source checks.' },
    { w: 'tenuous', m: 'very weak or slight', ex: 'Without experimental proof, the link remains tenuous.' },
    { w: 'vindicate', m: 'clear from blame or prove right later', ex: 'Measured data eventually vindicated her hypothesis.' },
    { w: 'acumen', m: 'keen insight and quick judgment', ex: 'Strong mathematical acumen helps decode word problems fast.' },
    { w: 'benevolence', m: 'well-meaning kindness and generosity', ex: 'Public libraries thrive on civic benevolence.' },
  ].filter(v => !VOCAB.some(y => y.w.toLowerCase() === v.w.toLowerCase())),
);

VEDIC.push(
  ...[
    { name: 'Multiply near 100 (Nikhilam)', how: 'Find deficits from 100, subtract crosswise for the left digits and multiply deficits for the right two digits.', example: '96 × 97 → (96−3)=93 | (4×3)=12 → 9312' },
    { name: 'Square any 2-digit number', how: 'Use (a+b)²: compute a² | 2ab | b² cleanly from right to left with carry.', example: '43² → 16 | 24 | 09 → 1849' },
    { name: 'Divide fast by 5', how: 'Double the number and shift the decimal point one place left.', example: '234 ÷ 5 = 468 ÷ 10 = 46.8' },
    { name: 'Multiply by 25 fast', how: 'Divide by 4 and multiply by 100 (or shift two zeroes).', example: '36 × 25 = (36 ÷ 4) × 100 = 900' },
  ].filter(v => !VEDIC.some(y => y.name.toLowerCase() === v.name.toLowerCase())),
);

SPEED_PHASES.push({
  id: 13,
  name: 'Near-100 products & fast ÷5',
  lesson: ['Nikhilam base 100: 96×97 = (96−3)12 = 9312.', 'Divide by 5 mentally: double and divide by 10.', 'Multiply by 25: divide multiple of 4 by 4 and attach two zeros.'],
  gen: (lvl) => {
    const r = rng(Date.now() % 100000 + lvl * 139 + Math.floor(Math.random() * 1e6));
    if (Math.random() < 0.5) {
      const a = 91 + ri(r, 0, 8), b = 91 + ri(r, 0, 8);
      return { q: `${a} × ${b}`, a: a * b };
    }
    const k = ri(r, 3, lvl < 2 ? 20 : 45) * 4;
    return { q: `${k} × 25`, a: k * 25 };
  },
});
