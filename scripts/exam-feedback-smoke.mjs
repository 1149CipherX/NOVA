import fs from 'node:fs';
import ts from 'typescript';

const file = 'src/modules/Exam.tsx';
const source = fs.readFileSync(file, 'utf8');
const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
if (parsed.parseDiagnostics.length) throw new Error('Exam Hall has TypeScript/TSX syntax errors.');
const checks = [
  ['SRS card type import', /import type \{ SrsCard \} from '@\/lib\/srs'/],
  ['existing SRS storage key', /useLocalState<SrsCard\[]>\('nova_srs_cards'/],
  ['missed-question explanation retention', /why: q\.why/],
  ['correct-answer explanation display', /item\.why &&/],
  ['missed-question to Review action', /addMissedToReview/],
  ['duplicate-action guard', /if \(!lastResult\?\.incorrect\?\.length \|\| addedToReview\) return/],
  ['timer expiry transition', /phase === 'run' && left === 0/],
  ['empty paper guard', /!subject \|\| \(!subject\.mcqs\.length/],
];
for (const [label, pattern] of checks) if (!pattern.test(source)) throw new Error(`Missing Exam Hall safeguard: ${label}`);
console.log(`Exam feedback smoke test passed: ${checks.length} safeguards verified.`);
