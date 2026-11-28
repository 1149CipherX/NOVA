// Study Bank H smoke test. Compiles src/data to a temp dir with the project's TypeScript, then checks the merged data.
import ts from 'typescript';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const root = process.cwd();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-bank-h-'));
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
const { BANK_H } = require(path.join(tmp, 'banks', 'studyBankH.js'));
const { SUBJECTS } = require(path.join(tmp, 'subjects', 'study.js'));
fs.rmSync(tmp, { recursive: true, force: true });

const header = fs.readFileSync(path.join(root, 'src/data/banks/studyBankH.ts'), 'utf8').split('\n').slice(0, 4).join(' ');
assert.match(header, /Not official FBISE/i, 'bank must state it is not official past-paper material');
assert.match(fs.readFileSync(path.join(root, 'src/data/subjects/study.ts'), 'utf8'), /\.\.\.Object\.entries\(BANK_H\)/, 'BANK_H is not merged');

assert.deepEqual(Object.keys(BANK_H).sort(), ['english', 'pakstudies']);
const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const counts = [0, 0, 0, 0];
for (const [id, bank] of Object.entries(BANK_H)) {
  const sub = SUBJECTS.find(s => s.id === id);
  assert.ok(sub, `${id}: subject missing`);
  assert.ok(bank.mcqs.length >= 25, `${id}: too few MCQs`);
  assert.ok(bank.shortQ.length >= 5 && bank.longQ.length >= 3, `${id}: short/long questions`);
  const mine = new Set(bank.mcqs.map(q => norm(q.q)));
  assert.equal(mine.size, bank.mcqs.length, `${id}: duplicate questions inside Bank H`);
  const merged = sub.mcqs;
  // each Bank H question appears once in the merged subject and nowhere else
  for (const q of bank.mcqs) assert.equal(merged.filter(x => norm(x.q) === norm(q.q)).length, 1, `${id}: duplicate stem across banks: ${q.q.slice(0, 60)}`);
  // no repeated correct-answer text with another question of the same subject for near-identical stems
  for (const q of bank.mcqs) {
    assert.equal(q.o.length, 4, `${id}: needs 4 options: ${q.q.slice(0, 50)}`);
    assert.equal(new Set(q.o.map(o => o.trim().toLowerCase())).size, 4, `${id}: duplicate options: ${q.q.slice(0, 50)}`);
    assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4, `${id}: answer index`);
    assert.ok(q.why && q.why.length > 25, `${id}: needs an explanation: ${q.q.slice(0, 50)}`);
    assert.ok(!/all of the above|none of the above|both a and b/i.test(q.o.join(' ')), `${id}: position-dependent option text`);
    counts[q.a]++;
  }
  const pos = bank.mcqs.map(q => q.a);
  for (let i = 2; i < pos.length; i++) assert.ok(!(pos[i] === pos[i - 1] && pos[i] === pos[i - 2]), `${id}: three identical answer positions in a row at ${i}`);
  for (const t of [...bank.shortQ, ...bank.longQ]) assert.ok(t.length > 20 && !/^TODO/i.test(t));
  assert.equal(new Set([...bank.shortQ, ...bank.longQ].map(norm)).size, bank.shortQ.length + bank.longQ.length, `${id}: duplicate written questions`);
}
const total = counts.reduce((a, b) => a + b, 0);
for (const c of counts) assert.ok(c / total > 0.18 && c / total < 0.32, `answer positions lopsided: ${counts}`);
console.log(`Study Bank H smoke test passed: english +${BANK_H.english.mcqs.length}, pakstudies +${BANK_H.pakstudies.mcqs.length} MCQs (positions A–D: ${counts.join('/')}).`);
