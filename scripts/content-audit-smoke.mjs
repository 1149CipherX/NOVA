// Content integrity, deduplication, and Python Lab verification test.
import assert from 'node:assert/strict';
import ts from 'typescript';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = process.cwd();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-audit-'));
let audit, SUBJECTS, STARTER_DECK, BANK_K, BANK_L, BANK_M, BANK_N, BANK_O, GLOSSARY, FORMULAS, RIDDLES, EVENTS, CAREERS, FACTS, QUOTES;
let PY_EXERCISES, MORE_V1160_PY_EXERCISES, URDU_DICT, WORDLE_WORDS, SOLVED_ANSWERS, BOOKS;
let CYBER, PSYCH, VIRTUES, VICES, LEGAL_MYTHS, ETHIC_SCENARIOS, UNIVERSITIES, AID_CHECKLIST;
let VERSES, HADITH, DUAS, VOCAB, SPEED_PHASES, VEDIC, ICS_CHAPTERS, TEMPLATES, LEARNING_PATHS;
let GK_ITEMS, GK_CAPITALS, GK_MCQS, WORLD_PLACES, WORLD_FLAGS, WORLD_NATURE, FORMULA_TECHNIQUES, FORMULA_MEMORY_HOOKS, FBISE_SUBJECT_FOCUS;
let CURATED_PUZZLES, getPuzzle, PUZZLE_COUNT, runPython, newMines, newC4Board, dropC4, bestC4Col, generateSudoku, newRunner, runnerSlide;
try {
  fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ type: 'commonjs' }));
  fs.symlinkSync(
    path.join(root, 'node_modules'),
    path.join(tmp, 'node_modules'),
    process.platform === 'win32' ? 'junction' : 'dir'
  );
  const walkTs = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walkTs(path.join(d, e.name)) : e.name.endsWith('.ts') ? [path.join(d, e.name)] : []);
  for (const sub of ['data', 'lib', 'utils']) {
    const base = path.join(root, 'src', sub);
    for (const full of walkTs(base)) {
      const rel = path.relative(base, full);
      const outPath = path.join(tmp, sub, rel.replace(/\.ts$/, '.js'));
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      const depth = path.relative(path.dirname(outPath), tmp).replace(/\\/g, '/') || '.';
      const code = fs.readFileSync(full, 'utf8')
        .replaceAll('@/data/', `${depth}/data/`)
        .replaceAll('@/lib/', `${depth}/lib/`)
        .replaceAll('@/utils/', `${depth}/utils/`);
      const out = ts.transpileModule(code, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
      }).outputText;
      fs.writeFileSync(outPath, out);
    }
  }

  const require = createRequire(import.meta.url);
  const { auditContent } = require(path.join(tmp, 'lib', 'contentAudit.js'));
  ({ SUBJECTS, STARTER_DECK } = require(path.join(tmp, 'data', 'subjects', 'study.js')));
  ({ BANK_K } = require(path.join(tmp, 'data', 'banks', 'studyBankK.js')));
  ({ BANK_L } = require(path.join(tmp, 'data', 'banks', 'studyBankL.js')));
  ({ BANK_M } = require(path.join(tmp, 'data', 'banks', 'studyBankM.js')));
  ({ BANK_N } = require(path.join(tmp, 'data', 'banks', 'studyBankN.js')));
  ({ BANK_O } = require(path.join(tmp, 'data', 'banks', 'studyBankO.js')));
  ({ GLOSSARY } = require(path.join(tmp, 'data', 'subjects', 'glossary.js')));
  ({ FORMULAS } = require(path.join(tmp, 'data', 'subjects', 'formulas.js')));
  ({ FORMULA_TECHNIQUES, FORMULA_MEMORY_HOOKS } = require(path.join(tmp, 'data', 'subjects', 'formulaLearning.js')));
  ({ GK_ITEMS, GK_CAPITALS, GK_MCQS } = require(path.join(tmp, 'data', 'knowledge', 'generalKnowledge.js')));
  ({ WORLD_PLACES } = require(path.join(tmp, 'data', 'knowledge', 'worldMap.js')));
  ({ WORLD_FLAGS, WORLD_NATURE } = require(path.join(tmp, 'data', 'knowledge', 'worldFlags.js')));
  ({ FBISE_SUBJECT_FOCUS } = require(path.join(tmp, 'data', 'subjects', 'fbiseExamFocus.js')));
  ({ RIDDLES } = require(path.join(tmp, 'data', 'knowledge', 'riddles.js')));
  ({ EVENTS } = require(path.join(tmp, 'data', 'knowledge', 'timeline.js')));
  ({ CAREERS } = require(path.join(tmp, 'data', 'knowledge', 'careers.js')));
  ({ FACTS, QUOTES } = require(path.join(tmp, 'data', 'knowledge', 'dailyInspire.js')));
  ({ PY_EXERCISES, MORE_V1160_PY_EXERCISES, URDU_DICT, WORDLE_WORDS } = require(path.join(tmp, 'data', 'knowledge', 'toolsData.js')));
  ({ SOLVED_ANSWERS } = require(path.join(tmp, 'data', 'subjects', 'solvedAnswers.js')));
  ({ BOOKS } = require(path.join(tmp, 'data', 'knowledge', 'books.js')));
  ({ CYBER, PSYCH, VIRTUES, VICES, LEGAL_MYTHS, ETHIC_SCENARIOS, UNIVERSITIES, AID_CHECKLIST } = require(path.join(tmp, 'data', 'knowledge', 'knowledge.js')));
  ({ VERSES, HADITH, DUAS } = require(path.join(tmp, 'data', 'knowledge', 'faith.js')));
  ({ VOCAB, SPEED_PHASES, VEDIC, ICS_CHAPTERS } = require(path.join(tmp, 'data', 'subjects', 'learn.js')));
  ({ TEMPLATES } = require(path.join(tmp, 'data', 'knowledge', 'writing.js')));
  ({ LEARNING_PATHS } = require(path.join(tmp, 'data', 'knowledge', 'learningPaths.js')));
  ({ CURATED_PUZZLES, getPuzzle, PUZZLE_COUNT } = require(path.join(tmp, 'lib', 'chess.js')));
  ({ runPython } = require(path.join(tmp, 'lib', 'python.js')));
  ({ newMines, newC4Board, dropC4, bestC4Col, generateSudoku } = require(path.join(tmp, 'lib', 'arcadeGames.js')));
  ({ newRunner, runnerSlide } = require(path.join(tmp, 'lib', 'runner.js')));

  // 1. auditContent() must pass with zero issues
  audit = auditContent();
} finally {
  try { fs.unlinkSync(path.join(tmp, 'node_modules')); } catch { }
  fs.rmSync(tmp, { recursive: true, force: true });
}
assert.equal(audit.ok, true, `auditContent failed: ${JSON.stringify(audit.issues.slice(0, 10))}`);
assert.equal(audit.issues.length, 0);

// 2. BANK_K integrity & balanced answers
assert.deepEqual(Object.keys(BANK_K).sort(), ['cs', 'english', 'math', 'pakstudies', 'physics', 'tarjuma', 'urdu']);
for (const [id, bank] of Object.entries(BANK_K)) {
  const sub = SUBJECTS.find(s => s.id === id);
  assert.ok(sub, `missing subject ${id}`);
  assert.ok(bank.mcqs.length >= 8, `${id}: expected at least 8 BANK_K MCQs`);
  for (const q of bank.mcqs) {
    assert.equal(q.o.length, 4);
    assert.equal(new Set(q.o.map(o => o.trim().toLowerCase())).size, 4);
    assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4);
    assert.ok(q.why && q.why.length > 20);
  }
}

// 3. No duplicates in auxiliary datasets
const norm = s => s.toLowerCase().replace(/[^a-z0-9\p{L}\p{N}]+/gu, ' ').trim();
const assertUnique = (arr, fn, label) => {
  const seen = new Set();
  for (const item of arr) {
    const k = fn(item);
    assert.ok(!seen.has(k), `${label}: duplicate entry "${k}"`);
    seen.add(k);
  }
};
assertUnique(RIDDLES, r => norm(r.q), 'RIDDLES');
assertUnique(CAREERS, c => c.title.toLowerCase(), 'CAREERS');
assertUnique(FACTS, f => norm(f.text), 'FACTS');
assertUnique(QUOTES, q => norm(q.text), 'QUOTES');
assertUnique(GLOSSARY, g => `${g.s}|${g.t.toLowerCase()}`, 'GLOSSARY');
assertUnique(STARTER_DECK, c => c.front.toLowerCase(), 'STARTER_DECK');
assertUnique(CYBER, c => norm(c.t), 'CYBER');
assertUnique(PSYCH, p => norm(p.t), 'PSYCH');
assertUnique(VIRTUES, v => norm(v.t), 'VIRTUES');
assertUnique(VICES, v => norm(v.t), 'VICES');
assertUnique(LEGAL_MYTHS, m => norm(m.myth), 'LEGAL_MYTHS');
assertUnique(ETHIC_SCENARIOS, s => norm(s.sit), 'ETHIC_SCENARIOS');
assertUnique(BOOKS, b => b.title.toLowerCase(), 'BOOKS');
assertUnique(VERSES, v => norm(v.ref), 'VERSES');
assertUnique(HADITH, h => norm(h.en), 'HADITH');
assertUnique(DUAS, d => norm(d.name), 'DUAS');
assertUnique(VOCAB, v => v.w.toLowerCase(), 'VOCAB');
assertUnique(TEMPLATES, t => t.id, 'TEMPLATES');
assertUnique(LEARNING_PATHS, p => p.id, 'LEARNING_PATHS');
assertUnique(URDU_DICT, u => u.u, 'URDU_DICT');
assertUnique(GK_ITEMS, g => g.id, 'GK_ITEMS');
assertUnique(GK_CAPITALS, c => c.country.toLowerCase(), 'GK_CAPITALS');
assertUnique(WORLD_PLACES, p => p.id, 'WORLD_PLACES');
assertUnique(WORLD_FLAGS, f => f.id, 'WORLD_FLAGS');
assertUnique(WORLD_NATURE, n => n.id, 'WORLD_NATURE');
assertUnique(FORMULA_TECHNIQUES, t => t.id, 'FORMULA_TECHNIQUES');
assert.deepEqual(Object.keys(BANK_L).sort(), ['cs', 'english', 'math', 'pakstudies', 'physics', 'tarjuma', 'urdu']);
assert.deepEqual(Object.keys(BANK_M).sort(), ['cs', 'english', 'math', 'pakstudies', 'physics', 'tarjuma', 'urdu']);
assert.deepEqual(Object.keys(BANK_N).sort(), ['cs', 'english', 'math', 'pakstudies', 'physics', 'tarjuma', 'urdu']);
for (const [id, bank] of Object.entries(BANK_M)) {
  assert.ok(bank.mcqs.length >= 5, `BANK_M ${id}: expected >=5 MCQs`);
  assert.ok(bank.shortQ.length >= 2 && bank.longQ.length >= 1, `BANK_M ${id}: shortQ/longQ missing`);
}
for (const [id, bank] of Object.entries(BANK_N)) {
  assert.ok(bank.mcqs.length >= 8, `BANK_N ${id}: expected >=8 MCQs`);
  assert.ok(bank.shortQ.length >= 4 && bank.longQ.length >= 2, `BANK_N ${id}: shortQ/longQ missing`);
}
assert.deepEqual(Object.keys(BANK_O).sort(), ['cs', 'english', 'math', 'pakstudies', 'physics', 'tarjuma', 'urdu']);
for (const [id, bank] of Object.entries(BANK_O)) {
  assert.ok(bank.mcqs.length >= 8, `BANK_O ${id}: expected >=8 MCQs`);
  assert.ok(bank.mcqs.every(q => q.why && q.why.length > 20), `BANK_O ${id}: missing explanation`);
  assert.ok(bank.shortQ.length >= 3 && bank.longQ.length >= 1, `BANK_O ${id}: shortQ/longQ missing`);
}
assert.ok(SUBJECTS.every(s => s.mcqs.length >= 120), 'Every ICS subject should have at least 120 MCQs');
assert.equal(SUBJECTS.length, 7, 'Expected strictly 7 ICS subjects');
assert.deepEqual(SUBJECTS.map(s => s.id).sort(), ['cs', 'english', 'math', 'pakstudies', 'physics', 'tarjuma', 'urdu']);
assert.ok((SUBJECTS.find(s => s.id === 'physics')?.mcqs.length ?? 0) >= 130, 'Physics ICS Science bank boosted');
assert.ok((SUBJECTS.find(s => s.id === 'math')?.mcqs.length ?? 0) >= 130, 'Math ICS Science bank boosted');
assert.ok((SUBJECTS.find(s => s.id === 'cs')?.mcqs.length ?? 0) >= 130, 'CS ICS Science bank boosted');
assert.ok(WORLD_FLAGS.length >= 25 && WORLD_NATURE.length >= 25, 'Flags & Nature atlas must be populated');
assert.ok(WORLD_NATURE.every(n => n.lat >= -90 && n.lat <= 90 && n.lon >= -180 && n.lon <= 180), 'WORLD_NATURE coords must be valid');
assert.equal(newMines(8, 10).cells.length, 64);
{
  const c4 = newC4Board();
  assert.equal(c4.length, 6);
  const dropped = dropC4(c4, bestC4Col(c4), 2);
  assert.ok(dropped && dropped.row === 5);
}
assert.equal(generateSudoku(6, 1, 'easy').solution.length, 36);
assert.ok(runnerSlide(newRunner()).slideT > 0, 'runnerSlide must activate duck/slide timer');
assert.deepEqual(Object.keys(FBISE_SUBJECT_FOCUS).sort(), ['cs', 'english', 'math', 'pakstudies', 'physics', 'tarjuma', 'urdu']);
assert.ok(GK_ITEMS.length >= 25 && GK_CAPITALS.length >= 25 && GK_MCQS.length >= 20, 'GK data must be populated');
assert.ok(WORLD_PLACES.length >= 100 && WORLD_PLACES.every(p => p.lat >= -90 && p.lat <= 90 && p.lon >= -180 && p.lon <= 180), `Expected 100+ valid WORLD_PLACES, got ${WORLD_PLACES.length}`);
assert.ok(EVENTS.length >= 180 && EVENTS.every(e => Number.isFinite(e.y) && e.when && e.t && e.d.length >= 12), `Expected 180+ unique verified EVENTS, got ${EVENTS.length}`);
assert.ok(SUBJECTS.every(s => s.mcqs.every(m => m.why && m.why.trim().length >= 18)), 'Every MCQ explanation must be at least 18 chars');
assertUnique(FORMULAS, f => `${f.s}|${f.n.toLowerCase().trim()}`, 'FORMULAS');
assert.ok(FORMULA_TECHNIQUES.length >= 15 && Object.keys(FORMULA_MEMORY_HOOKS).length >= 30, 'Formula memory techniques populated');
for (const q of GK_MCQS) {
  assert.equal(q.o.length, 4);
  assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4);
  assert.ok(q.why && q.why.length > 20);
}
assert.ok(WORDLE_WORDS.every(w => /^[a-z]{5}$/.test(w)), 'WORDLE_WORDS must all be 5-letter lowercase words');
assert.ok(CURATED_PUZZLES.length >= 60 && PUZZLE_COUNT === CURATED_PUZZLES.length, `expected 60+ curated puzzles, got ${PUZZLE_COUNT}`);
const chessBoards = new Set();
for (let idx = 0; idx < PUZZLE_COUNT; idx++) {
  const pz = getPuzzle(idx);
  assert.ok(pz.san.endsWith('#'), `curated chess puzzle ${idx} did not produce mate: ${pz.san}`);
  const boardOnly = pz.fen.split(' ')[0];
  assert.ok(!chessBoards.has(boardOnly), `duplicate chess puzzle board at index ${idx}: ${pz.fen}`);
  chessBoards.add(boardOnly);
}

// 4. Solved answers expanded across all 7 subjects
const totalSolved = Object.values(SOLVED_ANSWERS).reduce((n, list) => n + list.length, 0);
assert.ok(totalSolved >= 35, `expected at least 35 solved answers, got ${totalSolved}`);

// 5. Verify the 6 new X5_PY_EXERCISES execute cleanly in NOVA's custom Python interpreter
const solutions = [
  'nums = [10, 20, 30, 40]\nprint(nums[-1])',
  'vals = [-2, 5, 0, 8, -1, 3]\ncount = 0\nfor x in vals:\n    if x > 0:\n        count += 1\nprint(count)',
  'total = 0\nfor i in range(1, 5):\n    total += i * i\nprint(total)',
  'for i in range(5, 21, 5):\n    print(i)',
  'a = "HSSC"\nb = "II"\nprint(f"{a}-{b}")',
  'scores = [64, 91, 77, 83]\nprint(max(scores) - min(scores))',
];
const x5Offset = MORE_V1160_PY_EXERCISES.length;
const newExercises = PY_EXERCISES.slice(-(solutions.length + x5Offset), PY_EXERCISES.length - x5Offset);
newExercises.forEach((ex, i) => {
  const res = runPython(solutions[i]);
  assert.equal(res.error, null, `Python error in "${ex.title}": ${res.error}`);
  assert.deepEqual(res.output, ex.expected, `Output mismatch in "${ex.title}"`);
});

const v1160Solutions = [
  'x = 10\ny = 25\nt = x\nx = y\ny = t\nprint(x)\nprint(y)',
  'c = 25\nprint(int(c * 9 / 5 + 32))',
  'word = "Islamabad"\ncount = 0\nfor ch in word:\n    if ch in "aeiouAEIOU":\n        count += 1\nprint(count)',
  'total = 0\nfor i in range(1, 10, 2):\n    total += i\nprint(total)',
  'for i in [2, 4, 6]:\n    print(i ** 2)',
  'a = 5\nb = 7\nc = 9\nprint(f"Perimeter = {a + b + c}")',
  'marks = [45, 62, 88, 55, 71]\nfor m in marks:\n    if m >= 60:\n        print(m)',
  'for n in range(5, 25, 5):\n    print(n)',
  'print(abs(12 - 29))',
  'for p in range(5):\n    print(2 ** p)',
  'nums = [11, 4, 19, 7]\nprint(max(nums) - min(nums))',
  'for ch in "CS":\n    print(f"[{ch}]")',
  'vals = [3, -1, 0, -5, 8, -2]\ncount = 0\nfor n in vals:\n    if n < 0:\n        count += 1\nprint(count)',
  'total = 0\nfor i in range(1, 5):\n    total += i * i\nprint(total)',
  'marks = 49\nprint("Pass" if marks >= 50 else "Supplementary")',
];
MORE_V1160_PY_EXERCISES.forEach((ex, i) => {
  const res = runPython(v1160Solutions[i]);
  assert.equal(res.error, null, `Python error in "${ex.title}": ${res.error}`);
  assert.deepEqual(res.output, ex.expected, `Output mismatch in "${ex.title}"`);
});

// 6. Verify upgraded Python interpreter: input(), def, while/break/continue, dicts, math, comprehension
{
  const pause1 = runPython('a = input("Name: ")\nprint("Hi", a)', { interactive: true, inputs: [] });
  assert.equal(pause1.error, null);
  assert.equal(pause1.waitingInput?.prompt, 'Name: ');
  const done1 = runPython('a = input("Name: ")\nprint("Hi", a)', { interactive: true, inputs: ['Bilal'] });
  assert.equal(done1.error, null);
  assert.equal(done1.waitingInput, undefined);
  assert.deepEqual(done1.output, ['Name: Bilal', 'Hi Bilal']);

  const adv = runPython(`import math
def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)
xs = [x * x for x in range(1, 6) if x % 2 == 1]
d = {"top": fact(5), "root": int(math.sqrt(81))}
k = 0
while k < 10:
    k += 1
    if k == 2:
        continue
    if k == 4:
        break
    print(k)
print(xs[1:], d["top"], d["root"], any([0, 0, 5]), all([1, 2, 3]))`);
  assert.equal(adv.error, null, adv.error ?? '');
  assert.deepEqual(adv.output, ['1', '3', '[9, 25] 120 9 True True']);
}

console.log(
  `Content audit passed: ${audit.stats.subjects} subjects (${audit.stats.mcqs} MCQs, ${audit.stats.shortQ} short, ${audit.stats.longQ} long), ` +
  `${totalSolved} solved answers, ${GLOSSARY.length} glossary, ${FORMULAS.length} formulas (${FORMULA_TECHNIQUES.length} techniques), ${GK_ITEMS.length} GK + ${GK_CAPITALS.length} capitals, ${WORLD_PLACES.length} map places, ${RIDDLES.length} riddles, ` +
  `${EVENTS.length} events, ${FACTS.length} facts, ${QUOTES.length} quotes, ${BOOKS.length} books, ${CAREERS.length} careers, ` +
  `${CYBER.length} cyber, ${PSYCH.length} psych, ${VIRTUES.length} virtues, ${VICES.length} vices, ${LEGAL_MYTHS.length} legal myths, ` +
  `${ETHIC_SCENARIOS.length} ethic scenarios, ${UNIVERSITIES.length} universities, ${AID_CHECKLIST.length} aid items, ` +
  `${VERSES.length} verses, ${HADITH.length} hadith, ${DUAS.length} duas, ${VOCAB.length} vocab, ${SPEED_PHASES.length} speed phases, ` +
  `${VEDIC.length} vedic, ${ICS_CHAPTERS.length} ICS chapters, ${TEMPLATES.length} writing templates, ${LEARNING_PATHS.length} learning paths, ` +
  `${URDU_DICT.length} Urdu dict, ${WORDLE_WORDS.length} Wordle words, ${PUZZLE_COUNT} chess puzzles, ${PY_EXERCISES.length} Python exercises.`
);
