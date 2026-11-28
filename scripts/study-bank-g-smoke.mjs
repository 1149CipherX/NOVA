import ts from 'typescript';
import fs from 'node:fs';

const file = 'src/data/banks/studyBankG.ts';
const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
if (source.parseDiagnostics.length) throw new Error('BANK_G has TypeScript syntax errors.');
const study = fs.readFileSync('src/data/subjects/study.ts', 'utf8');
if (!study.includes("import { BANK_G } from '../banks/studyBankG';") || !study.includes('...Object.entries(BANK_G)')) throw new Error('BANK_G is not merged into the shared subject content path.');
let bank;
for (const statement of source.statements) {
  if (!ts.isVariableStatement(statement)) continue;
  for (const declaration of statement.declarationList.declarations) {
    if (ts.isIdentifier(declaration.name) && declaration.name.text === 'BANK_G') bank = declaration.initializer;
  }
}
if (!bank || !ts.isObjectLiteralExpression(bank)) throw new Error('BANK_G data not found.');
const expected = ['cs', 'physics', 'math', 'english', 'pakstudies', 'urdu', 'tarjuma'];
const ids = new Set();
let total = 0;
for (const subject of bank.properties) {
  if (!ts.isPropertyAssignment(subject)) continue;
  const id = subject.name.getText(source).replace(/^['"]|['"]$/g, '');
  if (ids.has(id)) throw new Error(`Duplicate subject entry: ${id}`);
  ids.add(id);
  if (!ts.isObjectLiteralExpression(subject.initializer)) throw new Error(`${id}: invalid subject entry.`);
  const fields = Object.fromEntries(subject.initializer.properties.filter(ts.isPropertyAssignment).map(p => [p.name.getText(source), p.initializer]));
  for (const key of ['mcqs', 'shortQ', 'longQ']) if (!ts.isArrayLiteralExpression(fields[key])) throw new Error(`${id}: missing ${key}.`);
  if (fields.mcqs.elements.length < 5 || fields.shortQ.elements.length < 3 || fields.longQ.elements.length < 2) throw new Error(`${id}: content count below minimum.`);
  const seen = new Set();
  for (const item of fields.mcqs.elements) {
    if (!ts.isCallExpression(item) || item.arguments.length < 4 || !ts.isStringLiteral(item.arguments[0]) || !ts.isArrayLiteralExpression(item.arguments[1]) || item.arguments[1].elements.length !== 4 || !ts.isNumericLiteral(item.arguments[2]) || Number(item.arguments[2].text) < 0 || Number(item.arguments[2].text) > 3 || !ts.isStringLiteral(item.arguments[3])) throw new Error(`${id}: malformed explained MCQ.`);
    const q = item.arguments[0].text;
    if (seen.has(q)) throw new Error(`${id}: duplicate MCQ question.`);
    seen.add(q);
    total++;
  }
}
for (const id of expected) if (!ids.has(id)) throw new Error(`Missing subject ${id}.`);
console.log(`BANK_G passed: ${ids.size} subjects, ${total} explained MCQs, ${ids.size * 3} short prompts and ${ids.size * 2} long prompts.`);
