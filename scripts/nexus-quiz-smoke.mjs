import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import esbuild from 'esbuild';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-nexuslogic-'));
const outfile = path.join(tmp, 'nexusQuiz.mjs');
await esbuild.build({
  entryPoints: ['src/lib/nexusQuiz.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile,
  logLevel: 'silent',
});
const N = await import(pathToFileURL(outfile).href);
const { buildRound, sanitizeHistory, normalizePrompt, ROUND, reviewSubject } = N;

let fails = 0;
const t = (name, fn) => {
  try { fn(); console.log('PASS ' + name); }
  catch (error) { fails++; console.log('FAIL ' + name + ' :: ' + (error?.message ?? error)); }
};

const rounds = [];
for (let seed = 1; seed <= 40; seed++) rounds.push(buildRound(seed * 7919));

t('every round has exactly ROUND questions', () => {
  for (const round of rounds) assert.equal(round.length, ROUND, `round length ${round.length}`);
});

t('prompts are unique inside a round', () => {
  for (const round of rounds) {
    const keys = round.map(question => normalizePrompt(question.prompt));
    assert.equal(new Set(keys).size, keys.length, 'duplicate prompt');
  }
});

t('every question has a valid, unambiguous answer', () => {
  for (const round of rounds) {
    for (const question of round) {
      assert.ok(question.prompt.trim().length > 3, 'empty prompt');
      assert.ok(question.options.length >= 2, `too few options (${question.options.length})`);
      assert.ok(Number.isInteger(question.answer), 'answer is not an integer');
      assert.ok(question.answer >= 0 && question.answer < question.options.length, 'answer out of range');
      const seen = new Set(question.options.map(option => option.trim().toLowerCase()));
      assert.equal(seen.size, question.options.length, 'duplicate option');
      assert.ok(question.options.every(option => option.trim().length > 0), 'empty option');
      assert.ok(question.options[question.answer].trim().length > 0, 'empty correct option');
      assert.ok(question.why.trim().length > 0, 'missing explanation');
    }
  }
});

t('capital questions never answer with the country name', () => {
  for (const round of rounds) {
    for (const question of round) {
      if (!question.prompt.startsWith('What is the capital of ')) continue;
      const place = question.prompt.slice('What is the capital of '.length, -1);
      const answer = question.options[question.answer];
      assert.notEqual(answer.trim().toLowerCase(), place.trim().toLowerCase(), `self-answer: ${place}`);
    }
  }
});

t('rounds stay cross-section diverse', () => {
  for (const round of rounds) {
    const sources = new Set(round.map(question => question.source));
    assert.ok(sources.size >= 4, `only ${sources.size} source kinds`);
  }
});

t('review subjects are limited to real subjects or General', () => {
  for (const round of rounds) {
    for (const question of round) {
      assert.ok(question.subject === 'General' || reviewSubject(question.subject) === question.subject);
    }
  }
});

t('history sanitisation clamps forged progress', () => {
  assert.deepEqual(sanitizeHistory({ best: 999, rounds: -5, last: 3.9 }), { best: ROUND, rounds: 0, last: 3 });
  assert.deepEqual(sanitizeHistory({ best: Number.NaN, rounds: 'x', last: Infinity }), { best: 0, rounds: 0, last: 0 });
  assert.deepEqual(sanitizeHistory(null), { best: 0, rounds: 0, last: 0 });
});

fs.rmSync(tmp, { recursive: true, force: true });
if (fails) {
  console.error(`Nexus quiz smoke failed: ${fails} check(s).`);
  process.exit(1);
}
console.log(`Nexus quiz smoke passed: ${rounds.length} seeded rounds, ${rounds.length * ROUND} unique-valid questions.`);
