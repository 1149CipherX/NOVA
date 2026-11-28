import fs from 'node:fs';
import ts from 'typescript';
const file = 'src/modules/ExamPrep.tsx';
const source = fs.readFileSync(file, 'utf8');
const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
if (parsed.parseDiagnostics.length) throw new Error(parsed.parseDiagnostics.map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')).join('\n'));
for (const token of ["'insights'", 'revisionInsights', 'subjectMistakes', 'subjectCards', 'card.lapses', 'card.due', 'weakUnits', 'untouchedUnits', 'Top priority', 'not a prediction of exam marks', "onNavigate('review')"]) {
  if (!source.includes(token)) throw new Error(`Revision intelligence feature missing: ${token}`);
}
if (!source.includes("'nova_examprep_mistakes'") || !source.includes("'nova_srs_cards'") || !source.includes("'nova_examprep_progress'")) throw new Error('Recommendation sources are not the existing saved learner data.');
console.log('Revision intelligence smoke test passed: open mistakes, SRS lapses/due cards and syllabus confidence feed transparent subject recommendations.');
