import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const bankPath = path.join(root, 'src/data/banks/studyBankE.ts');
const studyPath = path.join(root, 'src/data/subjects/study.ts');
const sourceText = fs.readFileSync(bankPath, 'utf8');
const source = ts.createSourceFile(bankPath, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
if (source.parseDiagnostics.length) {
  for (const d of source.parseDiagnostics) console.error(ts.flattenDiagnosticMessageText(d.messageText, '\n'));
  process.exit(1);
}
const studyText = fs.readFileSync(studyPath, 'utf8');
if (!studyText.includes("import { BANK_E } from '../banks/studyBankE';") || !studyText.includes('...Object.entries(BANK_E)')) {
  throw new Error('BANK_E is not connected to the shared SUBJECTS merge path.');
}
let bank;
for (const statement of source.statements) {
  if (!ts.isVariableStatement(statement)) continue;
  for (const declaration of statement.declarationList.declarations) {
    if (ts.isIdentifier(declaration.name) && declaration.name.text === 'BANK_E') bank = declaration.initializer;
  }
}
if (!bank || !ts.isObjectLiteralExpression(bank)) throw new Error('BANK_E object not found.');
const expected = ['cs', 'physics', 'math', 'english', 'pakstudies', 'urdu', 'tarjuma'];
const found = new Map();
for (const subject of bank.properties) {
  if (!ts.isPropertyAssignment(subject)) continue;
  const id = subject.name.getText(source).replace(/^['"]|['"]$/g, '');
  if (!ts.isObjectLiteralExpression(subject.initializer)) continue;
  const data = {};
  for (const field of subject.initializer.properties) {
    if (!ts.isPropertyAssignment(field) || !ts.isIdentifier(field.name)) continue;
    data[field.name.text] = field.initializer;
  }
  const mcqs = data.mcqs;
  const shortQ = data.shortQ;
  const longQ = data.longQ;
  if (![mcqs, shortQ, longQ].every(ts.isArrayLiteralExpression)) throw new Error(`${id}: missing question arrays.`);
  if (mcqs.elements.length < 4 || shortQ.elements.length < 3 || longQ.elements.length < 2) throw new Error(`${id}: insufficient content coverage.`);
  for (const item of mcqs.elements) {
    if (!ts.isCallExpression(item) || item.arguments.length < 4) throw new Error(`${id}: malformed MCQ.`);
    const options = item.arguments[1];
    const answer = item.arguments[2];
    if (!ts.isArrayLiteralExpression(options) || options.elements.length !== 4 || !ts.isNumericLiteral(answer)) throw new Error(`${id}: MCQ must have four options and numeric answer index.`);
    const index = Number(answer.text);
    if (index < 0 || index > 3) throw new Error(`${id}: MCQ answer index is out of range.`);
    if (item.arguments.length < 4 || !ts.isStringLiteral(item.arguments[3])) throw new Error(`${id}: MCQ explanation is missing.`);
  }
  found.set(id, { mcqs: mcqs.elements.length, shortQ: shortQ.elements.length, longQ: longQ.elements.length });
}
for (const id of expected) if (!found.has(id)) throw new Error(`Missing subject bank: ${id}`);
console.log(`Study content smoke test passed: ${found.size} subjects, ${[...found.values()].reduce((n, x) => n + x.mcqs, 0)} explained MCQs.`);

const bankFPath = path.join(root, 'src/data/banks/studyBankF.ts');
const bankFSource = ts.createSourceFile(bankFPath, fs.readFileSync(bankFPath, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
if (bankFSource.parseDiagnostics.length) throw new Error('BANK_F has TypeScript syntax errors.');
if (!studyText.includes("import { BANK_F } from '../banks/studyBankF';") || !studyText.includes('...Object.entries(BANK_F)')) throw new Error('BANK_F is not connected to the shared SUBJECTS merge path.');
let bankF;
for (const statement of bankFSource.statements) {
  if (!ts.isVariableStatement(statement)) continue;
  for (const declaration of statement.declarationList.declarations) if (ts.isIdentifier(declaration.name) && declaration.name.text === 'BANK_F') bankF = declaration.initializer;
}
if (!bankF || !ts.isObjectLiteralExpression(bankF)) throw new Error('BANK_F object not found.');
const newSubjects = new Map();
for (const subject of bankF.properties) {
  if (!ts.isPropertyAssignment(subject) || !ts.isObjectLiteralExpression(subject.initializer)) continue;
  const id = subject.name.getText(bankFSource).replace(/^['"]|['"]$/g, '');
  const data = {};
  for (const field of subject.initializer.properties) if (ts.isPropertyAssignment(field) && ts.isIdentifier(field.name)) data[field.name.text] = field.initializer;
  if (![data.mcqs, data.shortQ, data.longQ].every(ts.isArrayLiteralExpression)) throw new Error(`${id}: BANK_F question arrays missing.`);
  if (data.mcqs.elements.length < 4 || data.shortQ.elements.length < 3 || data.longQ.elements.length < 2) throw new Error(`${id}: BANK_F content coverage is insufficient.`);
  for (const item of data.mcqs.elements) {
    if (!ts.isCallExpression(item) || item.arguments.length < 4 || !ts.isArrayLiteralExpression(item.arguments[1]) || item.arguments[1].elements.length !== 4 || !ts.isNumericLiteral(item.arguments[2]) || !ts.isStringLiteral(item.arguments[3])) throw new Error(`${id}: malformed or unexplained BANK_F MCQ.`);
    const answer = Number(item.arguments[2].text);
    if (answer < 0 || answer > 3) throw new Error(`${id}: BANK_F MCQ answer index is out of range.`);
  }
  newSubjects.set(id, data.mcqs.elements.length);
}
for (const id of expected) if (!newSubjects.has(id)) throw new Error(`BANK_F missing subject: ${id}`);
console.log(`Supplementary BANK_F passed: ${newSubjects.size} subjects, ${[...newSubjects.values()].reduce((a, b) => a + b, 0)} explained MCQs.`);
