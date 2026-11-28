import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const outName = process.argv[2] || 'Nova_latest_AppMint_Upload.zip';
const outPath = path.resolve(root, outName);

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  throw new Error('dist/index.html missing — run npm run appmint:build first.');
}

if (fs.existsSync(outPath)) fs.unlinkSync(outPath);

if (process.platform === 'win32') {
  const escapedSrc = path.join(distDir, '*').replace(/'/g, "''");
  const escapedDst = outPath.replace(/'/g, "''");
  execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${escapedSrc}' -DestinationPath '${escapedDst}' -Force"`, { stdio: 'inherit' });
} else {
  execSync(`zip -r ${JSON.stringify(outPath)} .`, { cwd: distDir, stdio: 'inherit' });
}

const stats = fs.statSync(outPath);
console.log(`Packaged ${path.basename(outPath)} (${(stats.size / 1024).toFixed(1)} KB) from dist/ root.`);
