#!/usr/bin/env node
// Prebuild guard: fail if any Node-only module is imported anywhere in src/.
// Run: node scripts/check-node-imports.mjs  (wire as "prebuild" in package.json)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const NODE_BUILTINS = ['fs', 'path', 'os', 'child_process', 'http', 'https', 'net', 'crypto', 'stream', 'url', 'util', 'zlib', 'worker_threads', 'cluster', 'dns', 'tls', 'readline', 'vm', 'assert', 'buffer', 'events', 'process'];
const re = new RegExp(`(?:from|import|require)\\s*\\(?\\s*['"](?:node:)?(${NODE_BUILTINS.join('|')})(?:\\/[^'"]*)?['"]`, 'g');

function walk(dir) {
  let bad = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { bad = bad.concat(walk(p)); continue; }
    if (!/\.(ts|tsx|js|jsx|mjs)$/.test(name)) continue;
    const src = readFileSync(p, 'utf8');
    let m;
    while ((m = re.exec(src))) bad.push(`${p}: imports Node built-in "${m[1]}"`);
  }
  return bad;
}

const problems = walk('src');
if (problems.length) {
  console.error('✗ Node-only imports found in src/ — these break the browser build:\n' + problems.join('\n'));
  process.exit(1);
}
console.log('✓ No Node-only imports in src/');