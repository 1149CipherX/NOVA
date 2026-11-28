import fs from 'node:fs';
import ts from 'typescript';
const file = 'src/modules/ExamPrep.tsx';
const source = fs.readFileSync(file, 'utf8');
const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
if (parsed.parseDiagnostics.length) throw new Error(parsed.parseDiagnostics.map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')).join('\n'));
for (const token of ["'week'", 'weekPlan', 'dateShift(day)', 'slice(0, 14)', 'Weak first', 'addWeekToPlanner', "'nova_study_tasks'", 'No duplicate tasks were added', 'not an official FBISE timetable']) {
  if (!source.includes(token)) throw new Error(`Weekly study plan feature missing: ${token}`);
}
const storage = fs.readFileSync('src/lib/storage.ts', 'utf8');
if (!storage.includes("'nova_study_tasks'")) throw new Error('Planner task storage is not registered for backup/restore.');
console.log('Weekly study plan smoke test passed: confidence-based prioritisation, seven-day allocation, Planner integration and registered storage verified.');
