import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import ts from 'typescript';

const root = process.cwd();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-net-safety-'));
const require = createRequire(import.meta.url);

try {
  fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ type: 'commonjs' }));
  for (const name of ['net', 'netClient', 'brand']) {
    const code = fs.readFileSync(path.join(root, 'src', 'lib', `${name}.ts`), 'utf8')
      .replace("from './net'", "from './net.js'")
      .replace("from './brand'", "from './brand.js'")
      .replace(/import \{[^}]*\} from 'react';/, 'const useEffect = () => {}; const useState = (v) => [typeof v === "function" ? v() : v, () => {}]; const useCallback = (fn) => fn;')
      .replace("import { DEFAULT_STUDIO_PREFS, getStudioPrefs } from '@/lib/storage';", "const DEFAULT_STUDIO_PREFS = { appTitle: 'Nova' }; const getStudioPrefs = () => ({ appTitle: 'Nova' });");
    const out = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
    fs.writeFileSync(path.join(tmp, `${name}.js`), out.outputText);
  }

  const net = require(path.join(tmp, 'net.js'));
  const netClient = require(path.join(tmp, 'netClient.js'));

  // 1. Strict private LAN bounds
  for (const okIp of ['192.168.1.1', '10.0.0.12', '172.16.4.2', '172.31.255.1', '169.254.10.5', '127.0.0.1']) {
    if (!net.isPrivateLanIp(okIp)) throw new Error(`Expected private IP allowed: ${okIp}`);
  }
  for (const pubIp of ['8.8.8.8', '1.1.1.1', '172.32.0.1', '172.15.0.1', '192.169.1.1', '9.9.9.9']) {
    if (net.isPrivateLanIp(pubIp)) throw new Error(`Expected public IP rejected: ${pubIp}`);
  }
  let publicSubnetBlocked = false;
  try { net.hostRangeFromSubnet('8.8.8.0/24', 10, true); } catch { publicSubnetBlocked = true; }
  if (!publicSubnetBlocked) throw new Error('hostRangeFromSubnet(..., privateOnly=true) accepted public CIDR');

  const lanBlockRes = await netClient.netRequest({ providerId: 'lan-http-probe', url: 'http://8.8.8.8/', allowOfflineProbe: true });
  if (lanBlockRes.ok || !/private/i.test(lanBlockRes.error?.message || '')) {
    throw new Error(`netRequest lan-http-probe accepted public URL: ${JSON.stringify(lanBlockRes)}`);
  }

  // 2. Bounded stream download rejects oversized response before buffering all bytes
  const origFetch = globalThis.fetch;
  let readerCancelled = false;
  globalThis.fetch = async (_url, opts) => {
    const stream = new ReadableStream({
      pull(controller) {
        controller.enqueue(new Uint8Array(600));
      },
      cancel() {
        readerCancelled = true;
      },
    });
    void opts;
    return new Response(stream, { status: 200, headers: { 'content-type': 'application/octet-stream' } });
  };
  const sizeRes = await netClient.netDownloadBlob({
    providerId: 'arroxy-api',
    url: 'https://example.com/big.bin',
    maxBytes: 1000,
    timeoutMs: 3000,
    allowOfflineProbe: true,
  });
  if (sizeRes.ok || sizeRes.error?.code !== 'size-limit' || !readerCancelled) {
    throw new Error(`Oversized stream was not bounded cleanly: ${JSON.stringify(sizeRes)}, cancelled=${readerCancelled}`);
  }

  // 3. Timeout remains active across slow/stalled response body AFTER headers arrive
  let slowAborted = false;
  globalThis.fetch = async (_url, opts) => {
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array([1, 2, 3]));
        opts?.signal?.addEventListener('abort', () => {
          slowAborted = true;
          try { controller.error(new DOMException('Aborted', 'AbortError')); } catch {}
        }, { once: true });
      },
    });
    return new Response(stream, { status: 200, headers: { 'content-type': 'application/octet-stream' } });
  };
  const timeoutRes = await netClient.netDownloadBlob({
    providerId: 'arroxy-api',
    url: 'https://example.com/stalled.bin',
    timeoutMs: 90,
    maxBytes: 100000,
    allowOfflineProbe: true,
  });
  globalThis.fetch = origFetch;
  if (timeoutRes.ok || timeoutRes.error?.code !== 'timeout' || !slowAborted) {
    throw new Error(`Stream timeout did not fire during stalled body consumption: ${JSON.stringify(timeoutRes)}, slowAborted=${slowAborted}`);
  }

  // 4. GitHub self-updater URL allowlist, release parsing & support URL safety
  for (const name of ['updater', 'creatorLinks']) {
    const code = fs.readFileSync(path.join(root, 'src', 'lib', `${name}.ts`), 'utf8')
      .replace("from './androidBridge'", "const clearNativeStagedOta = () => {}; const getNativeUpdateCapabilities = () => ({ available: false, supportsApkInstall: false, supportsWebOta: false, canRequestPackageInstalls: false, apkVersionName: null, apkVersionCode: null, activeWebOtaVersion: null, activeWebOtaBuild: null, hasStagedApk: false }); const getNovaNativeBridge = () => undefined; const openExternalUrl = async () => {}; const requestNativeInstallPermission = () => {}; // ")
      .replace("from './creatorLinks'", "from './creatorLinks.js'")
      .replace("from './netClient'", "from './netClient.js'")
      .replace("from './brand'", "from './brand.js'")
      .replace("from './storage'", "const lsStore = new Map(); const lsGet = (k, fb) => (lsStore.has(k) ? lsStore.get(k) : fb); const lsSet = (k, v) => lsStore.set(k, v); const lsRemove = (k) => lsStore.delete(k); // ");
    const out = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
    fs.writeFileSync(path.join(tmp, `${name}.js`), out.outputText);
  }
  const updater = require(path.join(tmp, 'updater.js'));
  const creatorLinks = require(path.join(tmp, 'creatorLinks.js'));
  for (const goodUrl of [
    'https://api.github.com/repos/1149CipherX/NOVA/releases?per_page=8',
    'https://github.com/1149CipherX/NOVA/releases/download/v11.50.1015-glasiar/NOVA_11.50.1015_Glasiar.apk',
    'https://objects.githubusercontent.com/github-production-release-asset-123/NOVA.apk',
    'https://release-assets.githubusercontent.com/github-production-release-asset/456',
  ]) {
    if (!updater.isAllowedGithubReleaseUrl(goodUrl)) throw new Error(`Expected allowed GitHub URL: ${goodUrl}`);
  }
  for (const badUrl of [
    'http://github.com/1149CipherX/NOVA/releases',
    'https://evil.example.com/NOVA.apk',
    'javascript:alert(1)',
    'file:///sdcard/update.apk',
  ]) {
    if (updater.isAllowedGithubReleaseUrl(badUrl)) throw new Error(`Expected blocked non-GitHub/non-HTTPS URL: ${badUrl}`);
  }
  const parsedRel = updater.parseGithubReleasesPayload([
    {
      tag_name: 'v11.50.1099-glasiar',
      name: 'NOVA 11.50.1099 Glasiar',
      draft: false,
      published_at: '2026-12-22T00:00:00Z',
      html_url: 'https://github.com/1149CipherX/NOVA/releases/tag/v11.50.1099-glasiar',
      body: 'Bug fixes & study pack',
      assets: [
        { name: 'NOVA_11.50.1099_Glasiar.apk', browser_download_url: 'https://github.com/1149CipherX/NOVA/releases/download/v11.50.1099-glasiar/NOVA_11.50.1099_Glasiar.apk', size: 7300000, digest: 'sha256:' + 'a'.repeat(64) },
        { name: 'nova-ota-index.html', browser_download_url: 'https://github.com/1149CipherX/NOVA/releases/download/v11.50.1099-glasiar/nova-ota-index.html', size: 9300000, digest: 'sha256:' + 'b'.repeat(64) },
        { name: 'tampered.apk', browser_download_url: 'http://evil.com/tampered.apk', size: 123 },
      ],
    },
  ]);
  if (!parsedRel || parsedRel.version.build !== 1099 || parsedRel.apkAsset?.sha256 !== 'a'.repeat(64) || parsedRel.webOtaAsset?.sha256 !== 'b'.repeat(64)) {
    throw new Error(`Unexpected release payload parse: ${JSON.stringify(parsedRel)}`);
  }
  const avail = updater.evaluateReleaseAvailability(parsedRel);
  if (!avail.hasApkUpdate || !avail.hasWebOtaUpdate) {
    throw new Error(`Expected update availability for build 1099 over current: ${JSON.stringify(avail)}`);
  }
  if (creatorLinks.setSupportUrl('javascript:alert(1)').ok) {
    throw new Error('setSupportUrl allowed non-HTTP javascript: scheme');
  }
  const coffeeOk = creatorLinks.setSupportUrl('https://buymeacoffee.com/1149cipherx');
  if (!coffeeOk.ok || creatorLinks.getSupportUrl() !== 'https://buymeacoffee.com/1149cipherx') {
    throw new Error(`Expected saved support URL, got ${JSON.stringify(coffeeOk)}`);
  }
  creatorLinks.setSupportUrl('');
  if (creatorLinks.getSupportUrl() !== creatorLinks.DEFAULT_SUPPORT_URL) {
    throw new Error('Resetting support URL did not restore GitHub profile default');
  }

  console.log('Network safety smoke tests passed: private LAN restriction, streamed byte-limit abort, active body-consumption timeout, and GitHub updater/link checks verified.');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
