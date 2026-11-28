import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const file = new URL('../src/data/subjects/solvedAnswers.ts', import.meta.url);
const source = await readFile(file, 'utf8');
assert.ok(source.includes('export const SOLVED_ANSWERS'), 'data export exists');
const ids = ['cs', 'physics', 'math', 'english', 'pakstudies', 'urdu', 'tarjuma'];
for (const id of ids) {
  const block = source.match(new RegExp(`^  ${id}: \\[([\\s\\S]*?)^  \\],?$`, 'm'));
  assert.ok(block, `answer bank exists for ${id}`);
  const entries = [...block[1].matchAll(/\{ id: '([^']+)'/g)];
  assert.ok(entries.length >= 2, `${id} has at least two worked answers`);
  assert.ok(entries.some(([, key]) => key.includes(id === 'pakstudies' ? 'pak-' : id === 'physics' ? 'phy-' : id === 'math' ? 'math-' : id === 'english' ? 'eng-' : id === 'urdu' ? 'urdu-' : id === 'tarjuma' ? 'quran-' : 'cs-')), `${id} IDs are identifiable`);
}
const idsFound = [...source.matchAll(/\{ id: '([^']+)'/g)].map(m => m[1]);
assert.equal(new Set(idsFound).size, idsFound.length, 'all answer IDs are unique');
assert.equal(idsFound.length, 14, '14 answer exemplars are present');
const ui = await readFile(new URL('../src/modules/Subjects.tsx', import.meta.url), 'utf8');
assert.match(ui, /SOLVED_ANSWERS/);
assert.match(ui, /tab === 'solved'/);
assert.match(ui, /Self-assessment checklist/);
console.log('Solved-answer smoke test passed: 14 examples across 7 HSSC-II subjects; subject UI and self-checks wired.');
