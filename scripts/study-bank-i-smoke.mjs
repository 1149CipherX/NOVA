// Study Bank I integration and content-quality smoke test.
import ts from 'typescript';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const root = process.cwd();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-bank-i-'));
const walkTs = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walkTs(path.join(d, e.name)) : e.name.endsWith('.ts') ? [path.join(d, e.name)] : []);
const dataRoot = path.join(root, 'src/data');
for (const full of walkTs(dataRoot)) {
  const rel = path.relative(dataRoot, full);
  const outPath = path.join(tmp, rel.replace(/\.ts$/, '.js'));
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const out = ts.transpileModule(fs.readFileSync(full, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  fs.writeFileSync(outPath, out);
}
const require = createRequire(import.meta.url);
const { BANK_I } = require(path.join(tmp, 'banks', 'studyBankI.js'));
const { SUBJECTS } = require(path.join(tmp, 'subjects', 'study.js'));
fs.rmSync(tmp, { recursive: true, force: true });

const source = fs.readFileSync(path.join(root, 'src/data/banks/studyBankI.ts'), 'utf8');
assert.match(source.slice(0, 500), /not official FBISE/i);
assert.match(source, /do not provide verse translations or religious rulings/i);
assert.match(fs.readFileSync(path.join(root, 'src/data/subjects/study.ts'), 'utf8'), /\.\.\.Object\.entries\(BANK_I\)/, 'BANK_I is not merged');
assert.deepEqual(Object.keys(BANK_I).sort(), ['cs', 'english', 'math', 'pakstudies', 'physics', 'tarjuma', 'urdu']);
const norm = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
let total = 0;
for (const [id, bank] of Object.entries(BANK_I)) {
  const subject = SUBJECTS.find(s => s.id === id);
  assert.ok(subject, `${id}: subject missing`);
  assert.equal(bank.mcqs.length, 8, `${id}: expected 8 new MCQs`);
  assert.ok(bank.shortQ.length >= 3 && bank.longQ.length >= 2, `${id}: written practice incomplete`);
  assert.equal(new Set(bank.mcqs.map(q => norm(q.q))).size, bank.mcqs.length, `${id}: duplicate MCQ stems`);
  const positions = [0, 0, 0, 0];
  for (const q of bank.mcqs) {
    assert.equal(q.o.length, 4, `${id}: four options required`);
    assert.equal(new Set(q.o.map(o => o.trim().toLowerCase())).size, 4, `${id}: duplicate options`);
    assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4, `${id}: invalid answer index`);
    assert.ok(q.why && q.why.length > 25, `${id}: explanation missing or too short`);
    assert.ok(!/all of the above|none of the above|both a and b/i.test(q.o.join(' ')), `${id}: dependent option text`);
    assert.equal(subject.mcqs.filter(x => norm(x.q) === norm(q.q)).length, 1, `${id}: MCQ not merged exactly once: ${q.q}`);
    positions[q.a]++;
    total++;
  }
  assert.deepEqual(positions, [2, 2, 2, 2], `${id}: answer positions should be balanced`);
  const written = [...bank.shortQ, ...bank.longQ];
  assert.equal(new Set(written.map(norm)).size, written.length, `${id}: duplicate written prompts`);
  for (const prompt of written) assert.ok(prompt.length > 25 && !/^TODO/i.test(prompt), `${id}: incomplete written prompt`);
  for (const [unit, points] of Object.entries(bank.extraPoints ?? {})) {
    assert.ok(Number.isInteger(Number(unit)) && Array.isArray(points) && points.length, `${id}: invalid extra points`);
    assert.ok(Number(unit) < subject.units.length, `${id}: extra point references missing unit`);
  }
}
console.log(`Study Bank I passed: ${Object.keys(BANK_I).length} subjects, ${total} explained MCQs, ${Object.values(BANK_I).reduce((n,b)=>n+b.shortQ.length,0)} short prompts and ${Object.values(BANK_I).reduce((n,b)=>n+b.longQ.length,0)} long prompts.`);
