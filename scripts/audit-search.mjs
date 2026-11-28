import fs from 'node:fs';
import assert from 'node:assert/strict';

const read = (path) => fs.readFileSync(new URL(path, `file://${process.cwd()}/`), 'utf8');
const search = read('src/lib/search.ts');
const shell = read('src/components/Shell.tsx');
const storage = read('src/lib/storage.ts');
const notes = read('src/modules/ToolsA.tsx') + '\n' + read('src/modules/tools/StickyNotesModule.tsx');

for (const dataset of ['BOOKS', 'FORMULAS', 'GLOSSARY', 'EVENTS', 'CAREERS', 'FACTS', 'QUOTES', 'RIDDLES', 'CYBER', 'PSYCH', 'PY_EXERCISES', 'SUBJECTS']) {
  assert(search.includes(dataset), `Search index is missing ${dataset}`);
}
for (const category of ["'module'", "'content'", "'note'", "'action'"]) {
  assert(search.includes(category), `Search document category missing: ${category}`);
}
assert(shell.includes('buildSearchIndex') && shell.includes('searchIndex'), 'Shell is not wired to universal search');
assert(shell.includes('Recent searches') && shell.includes('ArrowDown') && shell.includes('ArrowUp'), 'Recent search or keyboard navigation missing');
assert(storage.includes("'nova_search_recent'"), 'Recent searches are not registered for backup');
assert(notes.includes("target?.startsWith('search-note:')"), 'Search result cannot open its matching sticky note');
console.log('Universal search audit passed: datasets, categories, shell wiring, recent-search storage, keyboard controls, and note deep-opening are present.');
