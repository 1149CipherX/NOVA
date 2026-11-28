import fs from 'node:fs';
import ts from 'typescript';

const componentPath = 'src/modules/Subjects.tsx';
const storagePath = 'src/lib/storage.ts';
const component = fs.readFileSync(componentPath, 'utf8');
const storage = fs.readFileSync(storagePath, 'utf8');
const parsed = ts.createSourceFile(componentPath, component, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
if (parsed.parseDiagnostics.length) {
  for (const diagnostic of parsed.parseDiagnostics) console.error(ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'));
  process.exit(1);
}
const required = [
  "'nova_chapter_progress'",
  'Chapter completion',
  'Mark chapter complete',
  'Chapter completed · undo',
  'aria-pressed={isComplete}',
  'chapterPercent',
];
for (const token of required) if (!component.includes(token)) throw new Error(`Chapter progress UI missing: ${token}`);
if (!storage.includes("'nova_chapter_progress'")) throw new Error('Chapter progress key is not registered for backup/restore.');
if (!component.includes('`${subject.id}::${unit.title}`')) throw new Error('Progress key is not scoped to subject and chapter title.');
console.log('Chapter progress smoke test passed: syntax, per-subject chapter keys, completion UI and storage registration.');
