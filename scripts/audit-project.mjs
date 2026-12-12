import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import ts from 'typescript';

const root = 'src';
const files = [];
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (/\.(?:ts|tsx)$/.test(entry.name)) files.push(path);
  }
}
walk(root);

let syntaxErrors = 0;
let unresolvedImports = 0;
for (const file of files) {
  const source = readFileSync(file, 'utf8');
  const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind);
  for (const diagnostic of parsed.parseDiagnostics) {
    syntaxErrors++;
    const pos = parsed.getLineAndCharacterOfPosition(diagnostic.start ?? 0);
    console.error(`${relative('.', file)}:${pos.line + 1}:${pos.character + 1} ${ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')}`);
  }
  for (const statement of parsed.statements) {
    if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue;
    const specifier = statement.moduleSpecifier?.text;
    if (!specifier || (!specifier.startsWith('.') && !specifier.startsWith('@/'))) continue;
    const base = specifier.startsWith('@/')
      ? resolve('src', specifier.slice(2))
      : resolve(dirname(file), specifier);
    const candidates = ['', '.ts', '.tsx', '.js', '.jsx', '.json'].map(ext => base + ext);
    const indexes = ['index.ts', 'index.tsx', 'index.js', 'index.jsx'].map(name => join(base, name));
    if (![...candidates, ...indexes].some(existsSync)) {
      unresolvedImports++;
      console.error(`${relative('.', file)}: unresolved local import "${specifier}"`);
    }
  }
}

const storagePath = 'src/lib/storage.ts';
const storage = readFileSync(storagePath, 'utf8');
const registered = new Set([...storage.matchAll(/'((?:nova_)[a-z0-9_]+)'/gi)].map(m => m[1]));
const used = new Set();
for (const file of files) {
  const source = readFileSync(file, 'utf8');
  for (const match of source.matchAll(/["'](nova_[a-z0-9_]+)["']/gi)) used.add(match[1]);
}
const indexedDbNames = new Set(['nova_media_db', 'nova_media_thumbs', 'nova_profile_db', 'nova_datasets_db', 'nova_subject_files_db', 'nova_lifeos_audio_db', 'nova_linked_backup_file_handle', 'nova_backup_handles_db']);
const missing = [...used].filter(key => !registered.has(key) && !indexedDbNames.has(key)).sort();

console.log(`Parsed ${files.length} TypeScript/TSX files.`);
console.log(syntaxErrors ? `${syntaxErrors} syntax error(s) found.` : 'No TypeScript/TSX syntax errors.');
console.log(unresolvedImports ? `${unresolvedImports} unresolved local import(s).` : 'All relative and @/ imports resolve to source files.');
console.log(missing.length ? `Unregistered persistent keys: ${missing.join(', ')}` : 'All literal NOVA localStorage keys are registered.');
if (syntaxErrors || unresolvedImports || missing.length) process.exitCode = 1;
