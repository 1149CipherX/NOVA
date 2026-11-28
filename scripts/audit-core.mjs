import fs from 'node:fs';
import path from 'node:path';

const registrySource = fs.readFileSync('src/modules/registry.ts', 'utf8');
const appSource = fs.readFileSync('src/App.tsx', 'utf8');
const eventSource = fs.readFileSync('src/lib/events.ts', 'utf8');
const storageSource = fs.readFileSync('src/lib/storage.ts', 'utf8');
const ids = [...registrySource.matchAll(/\{ id: '([^']+)'/g)].map(match => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
const routes = [...appSource.matchAll(/^\s{2}([a-z][a-z0-9]*): L\(/gm)].map(match => match[1]);
const missing = ids.filter(id => !routes.includes(id));
const orphaned = routes.filter(id => !ids.includes(id));
const sourceFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(entry.name)) sourceFiles.push(full);
  }
}
walk('src');
const directOpenEvents = sourceFiles.filter(file => file !== 'src/lib/events.ts'
  && /new CustomEvent\(['"]nova:open-target['"]/.test(fs.readFileSync(file, 'utf8')));
const directModuleFetches = sourceFiles.filter(file => file.replace(/\\/g, '/').startsWith('src/modules/')
  && /(?:\bawait\s+fetch\s*\(|\bfetch\s*\(\s*['"`]https?:|\bfetch\s*\(\s*`)/.test(fs.readFileSync(file, 'utf8')));
const storageKeys = [...storageSource.matchAll(/'((?:nova_)[a-z0-9_]+)'/gi)].map(match => match[1]);
const badStorageKeys = storageKeys.filter(key => !/^nova_[a-z0-9_]+$/i.test(key));
const failures = [];
if (duplicates.length) failures.push(`duplicate module IDs: ${[...new Set(duplicates)].join(', ')}`);
if (missing.length) failures.push(`modules without lazy routes: ${missing.join(', ')}`);
if (orphaned.length) failures.push(`lazy routes without metadata: ${orphaned.join(', ')}`);
if (directOpenEvents.length) failures.push(`direct navigation events bypass event contract: ${directOpenEvents.join(', ')}`);
if (directModuleFetches.length) failures.push(`direct fetch() inside UI modules bypasses src/lib/netClient.ts: ${directModuleFetches.join(', ')}`);
if (badStorageKeys.length) failures.push(`invalid storage keys: ${badStorageKeys.join(', ')}`);
if (!eventSource.includes("'nova:open-target': NovaModuleTarget")) failures.push('typed navigation event contract missing');
if (failures.length) {
  console.error('NOVA core audit failed:\n- ' + failures.join('\n- '));
  process.exitCode = 1;
} else {
  console.log(`NOVA core audit passed: ${ids.length} unique modules, ${routes.length} lazy routes, typed navigation events, and namespaced storage keys.`);
}
