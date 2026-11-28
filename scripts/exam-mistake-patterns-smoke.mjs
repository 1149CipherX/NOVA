import fs from 'node:fs';
import ts from 'typescript';
const file = 'src/modules/Exam.tsx';
const source = fs.readFileSync(file, 'utf8');
const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
if (parsed.parseDiagnostics.length) throw new Error(parsed.parseDiagnostics.map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')).join('\n'));
for (const token of ['recurringMisses', 'Recurring MCQ gaps', 'Missed {item.count}×', 'addMissToReview', 'nova_srs_cards', 'Already in Revision Cards']) {
  if (!source.includes(token)) throw new Error(`Missing exam mistake-pattern feature: ${token}`);
}
if (!source.includes('results.forEach(result => (result.incorrect ?? []).forEach(item =>')) throw new Error('Mistake patterns must be derived from saved exam results');
if (!source.includes('card.subject === item.subject && card.front === item.question')) throw new Error('Revision-card duplicate guard missing');
console.log('Exam mistake-pattern smoke test passed.');
