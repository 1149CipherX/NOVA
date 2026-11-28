import fs from 'node:fs';
const registry = fs.readFileSync('src/modules/registry.ts', 'utf8');
const app = fs.readFileSync('src/App.tsx', 'utf8');
const ids = [...registry.matchAll(/\{ id: '([^']+)'/g)].map(m => m[1]);
const routes = [...app.matchAll(/^\s{2}([a-z][a-z0-9]*): L\(/gm)].map(m => m[1]);
const missing = ids.filter(id => !routes.includes(id));
const orphaned = routes.filter(id => !ids.includes(id));
if (missing.length || orphaned.length) throw new Error(`Navigation audit failed. Missing lazy routes: ${missing.join(', ') || 'none'}; orphan routes: ${orphaned.join(', ') || 'none'}.`);
console.log(`Navigation audit passed: ${ids.length} registered destinations have matching lazy routes. Broad NOVA modules are intentionally retained from the larger base archive.`);
