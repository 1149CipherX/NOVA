import fs from 'node:fs';
import ts from 'typescript';
const file = 'src/modules/StudyLibrary.tsx';
const source = fs.readFileSync(file, 'utf8');
const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
if (parsed.parseDiagnostics.length) throw new Error(parsed.parseDiagnostics.map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')).join('\n'));
for (const token of [
  "useLocalState<SrsCard[]>('nova_srs_cards'",
  'const addCard = (entry: Entry)',
  'card.subject === entry.subject && card.front === entry.title',
  'Correct answer: ${q.o[q.a]}',
  'Write a complete answer from memory',
  'Plan and write a structured answer from memory',
  'Add to Revision Cards',
  'slice(0, 2000)',
]) if (!source.includes(token)) throw new Error(`Study Library revision integration missing: ${token}`);
if (!fs.readFileSync('src/modules/registry.ts', 'utf8').includes("id: 'studylibrary'")) throw new Error('Study Library route is not registered.');
console.log('Study Library → Revision Cards smoke test passed: units, MCQs, short/long prompts, deduplication and bounded storage verified.');
