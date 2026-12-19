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

  console.log('Network safety smoke tests passed: private LAN restriction, streamed byte-limit abort, and active body-consumption timeout verified.');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
