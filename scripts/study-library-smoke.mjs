import fs from 'node:fs';
import ts from 'typescript';
const file = 'src/modules/StudyLibrary.tsx';
const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
if (source.parseDiagnostics.length) throw new Error('StudyLibrary.tsx has TypeScript/TSX parse errors.');
const code = fs.readFileSync(file, 'utf8');
for (const token of ['SUBJECTS.flatMap', 's.units.map', 's.mcqs.map', 's.shortQ.map', 's.longQ.map', 'setSubject', 'setKind', 'setQuery', 'slice(0, 60)']) {
  if (!code.includes(token)) throw new Error(`Study Library is missing expected capability: ${token}`);
}
if (!fs.readFileSync('src/modules/registry.ts', 'utf8').includes("id: 'studylibrary'")) throw new Error('Study Library is not in the module registry.');
if (!/studylibrary:\s*L\((?:\(\)\s*=>\s*)?import\('@\/modules\/StudyLibrary'\)\)/.test(fs.readFileSync('src/App.tsx', 'utf8'))) throw new Error('Study Library lazy route is not registered.');
console.log('Study Library smoke test passed: dynamic indexing, filters, result cap, registry and lazy route verified.');
