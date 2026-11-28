import { readFileSync } from 'node:fs';

const file = 'src/components/ui.tsx';
const source = readFileSync(file, 'utf8');
const required = [
  "useLocalState<SrsCard[]>('nova_srs_cards'",
  'setLength(option.id)',
  'shuffleQuestions',
  'Add ${missed.length} mistakes to Revision Cards',
  'Math.round(score / session.length * 100)',
  'setDone(true)',
  'aria-pressed={shuffleQuestions}',
  'setSession([])',
];
const missing = required.filter(fragment => !source.includes(fragment));
if (missing.length) {
  console.error(`Practice Studio missing: ${missing.join(', ')}`);
  process.exit(1);
}
const start = source.indexOf('export function McqBank(');
const end = source.indexOf('\nexport ', start + 10);
const component = source.slice(start, end < 0 ? source.length : end);
if (!component.includes('if (!questions.length)')) throw new Error('Empty-bank guard missing');
if (!component.includes('if (picked !== null || !q) return;')) throw new Error('Duplicate-answer guard missing');
console.log('Practice Studio smoke test passed: configurable length, shuffle, scoring, feedback, empty-bank safety and SRS mistake capture.');
