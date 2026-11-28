// Inspect built dist output AND reference AppMint APK package (Nova_v11.49.00.apk) if present.
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
assert.ok(fs.existsSync('dist/index.html'), 'dist/index.html missing');
const apkPath = path.resolve('..', 'Nova_v11.49.00.apk');

if (fs.existsSync(apkPath)) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-apk-audit-'));
  try {
    const psApk = apkPath.replace(/\\/g, '/');
    const psTmp = tmp.replace(/\\/g, '/');
    execSync(
      `powershell -NoProfile -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; $z=[System.IO.Compression.ZipFile]::OpenRead('${psApk}'); try { foreach($n in @('assets/www/index.html','assets/config.json','assets/native-bridge.js','res/xml/network_security_config.xml','AndroidManifest.xml')){ $e=$z.GetEntry($n); if($e){ [System.IO.Compression.ZipFileExtensions]::ExtractToFile($e, '${psTmp}/'+($n.Replace('/','_')), $true) } } } finally { $z.Dispose() }"`,
      { stdio: 'pipe' },
    );
    const wrappedHtml = fs.readFileSync(path.join(tmp, 'assets_www_index.html'));
    const wrappedCfg = fs.readFileSync(path.join(tmp, 'assets_config.json'));
    const netCfg = fs.readFileSync(path.join(tmp, 'res_xml_network_security_config.xml'), 'utf8');
    const bridge = fs.readFileSync(path.join(tmp, 'assets_native-bridge.js'), 'utf8');
    const manifest = fs.readFileSync(path.join(tmp, 'AndroidManifest.xml')).toString('utf16le');

    assert.equal(wrappedHtml.slice(0, 4).toString('ascii'), 'ENCF', 'APK wrapped web bundle missing ENCF header');
    assert.equal(wrappedCfg.slice(0, 4).toString('ascii'), 'ENCF', 'APK wrapped config.json missing ENCF header');
    assert.ok(bridge.includes('Capacitor'), 'Expected Capacitor bridge inside AppMint APK');
    assert.ok(manifest.includes('nova.sami.app'), 'Manifest missing applicationId nova.sami.app');
    assert.ok(manifest.includes('USE_BIOMETRIC') && manifest.includes('POST_NOTIFICATIONS'), 'Manifest missing expected biometric/notification permissions');
    const cleartext = /cleartextTrafficPermitted="true"/.test(netCfg);
    console.log(
      `APK audit passed (${path.basename(apkPath)}): package=nova.sami.app, ENCF web asset (${wrappedHtml.length}B), Capacitor bridge (${bridge.length}B), ` +
      `biometric + notification permissions present.${cleartext ? ' WARNING: template network_security_config.xml sets cleartextTrafficPermitted="true" — disable before final release.' : ''}`,
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
} else {
  console.log(`APK audit note: ${apkPath} not found; verified source v${pkg.version} dist/index.html contract only.`);
}
