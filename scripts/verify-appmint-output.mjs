#!/usr/bin/env node
// Validate the exact static-site contract expected by AppMint ZIP to APK AND verify source-to-dist consistency.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const root = 'dist';
const entry = join(root, 'index.html');
const failures = [];

if (pkg.version !== lock.version || pkg.version !== lock.packages?.['']?.version) {
  failures.push(`package.json (${pkg.version}) is out of sync with package-lock.json (${lock.version})`);
}
if (!existsSync(entry)) failures.push('dist/index.html is missing');
if (existsSync(entry)) {
  const html = readFileSync(entry, 'utf8');
  if (!/<html[\s>]/i.test(html)) failures.push('dist/index.html is not a complete HTML document');
  if (/<(?:script|link)[^>]+(?:src|href)=["']\/(?!\/)/i.test(html)) failures.push('Root-absolute asset URL found; AppMint requires relative URLs');
  if (/<script[^>]+src=["'][^"']+["']/i.test(html)) failures.push('External script reference remains; expected a self-contained single-file build');
  if (!/<script[\s>]/i.test(html)) failures.push('No inline application script found in dist/index.html');
  if (!/<style[\s>]/i.test(html)) failures.push('No inline stylesheet found in dist/index.html');

  const metaVer = /<meta\s+name=["']nova-version["']\s+content=["']([^"']+)["']/i.exec(html)?.[1];
  if (metaVer !== pkg.version) {
    failures.push(`Compiled nova-version meta (${metaVer}) does not match package.json (${pkg.version})`);
  }
  const shortVer = pkg.version.replace(/\.0$/, '');
  const expectedMarkers = [
    `v${shortVer}`,
    'Checksum JSON',
    'Application access barrier',
    'Home Spotlight',
    'androidBiometric',
  ];
  for (const token of expectedMarkers) {
    if (!html.includes(token)) failures.push(`Compiled dist/index.html missing expected source marker: "${token}"`);
  }
  if (/NOVA ✦ v11\.49/i.test(html)) {
    failures.push('Compiled dist/index.html still contains stale visible "NOVA ✦ v11.49" string');
  }
}
function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
const files = walk(root);
if (!files.length) failures.push('dist is empty');
const extras = files.filter(f => f !== entry);
if (extras.length) console.log(`Note: ${extras.length} additional file(s) are present in dist.`);
if (failures.length) {
  console.error('AppMint output & source-consistency check FAILED:\n' + failures.map(x => `- ${x}`).join('\n'));
  process.exit(1);
}
console.log(`AppMint output & source-consistency check passed: dist/index.html (v${pkg.version}) matches source and lockfile.`);
console.log('ZIP the CONTENTS of dist (not the dist folder itself) for AppMint ZIP to APK.');
