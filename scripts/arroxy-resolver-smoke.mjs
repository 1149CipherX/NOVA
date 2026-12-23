// Arroxy resolver + downloader checks (no Android device or network required):
// static assertions for the native-proxied YouTube InnerTube chain, adaptive-only
// download guards, the /media/ player cache bridge and SW bypass, plus live
// behavior tests against a mocked `window.NovaNative` bridge and pure helpers.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import esbuild from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const failures = [];
let passed = 0;
const test = async (name, fn) => {
  try {
    await fn();
    passed += 1;
    console.log(`PASS ${name}`);
  } catch (error) {
    failures.push(name);
    console.error(`FAIL ${name} :: ${error?.stack || error}`);
  }
};

const resolverSrc = read('src/lib/arroxyResolve.ts');
const downloaderSrc = read('src/modules/tools/ArroxyDownloader.tsx');
const nativeSrc = read('native/glasiar-shell/java/nova/sami/app/NovaYtSearchHelper.java');
const swSrc = read('public/sw.js');

/** Slice a balanced block that starts at the first `openCh` at/after `from`. */
function blockFrom(src, from, openCh = '{', closeCh = '}') {
  const open = src.indexOf(openCh, from);
  assert.ok(open >= 0, `block start not found after index ${from}`);
  let depth = 0;
  for (let i = open; i < src.length; i += 1) {
    const ch = src[i];
    if (ch === openCh) depth += 1;
    else if (ch === closeCh) {
      depth -= 1;
      if (depth === 0) return src.slice(from, i + 1);
    }
  }
  throw new Error('unbalanced block');
}

// ── Static: InnerTube client chain ───────────────────────────────────────────
await test('InnerTube client chain order/versions/user-agents are exact', () => {
  const start = resolverSrc.indexOf('const YT_INNERTUBE_CLIENTS');
  assert.ok(start >= 0, 'YT_INNERTUBE_CLIENTS missing');
  const block = resolverSrc.slice(start, resolverSrc.indexOf('];', start) + 2);
  const order = ['ANDROID 21.08.38', 'IOS 21.02.3', 'ANDROID 21.03.36'];
  const positions = order.map(label => block.indexOf(`label: '${label}'`));
  positions.forEach((pos, i) => assert.ok(pos >= 0, `missing client ${order[i]}`));
  assert.ok(positions[0] < positions[1] && positions[1] < positions[2], 'client chain order changed');
  assert.match(block, /clientName: 'ANDROID'[\s\S]*?clientVersion: '21\.08\.38'[\s\S]*?clientId: '3'[\s\S]*?userAgent: 'com\.google\.android\.youtube\/21\.08\.38 \(Linux; U; Android 14\) gzip'/);
  assert.match(block, /clientName: 'IOS'[\s\S]*?clientVersion: '21\.02\.3'[\s\S]*?clientId: '5'[\s\S]*?userAgent: 'com\.google\.ios\.youtube\/21\.02\.3 \(iPhone16,2; U; CPU iOS 18_1_0 like Mac OS X;\)'/);
  assert.match(block, /clientName: 'ANDROID'[\s\S]*?clientVersion: '21\.03\.36'[\s\S]*?clientId: '3'[\s\S]*?userAgent: 'com\.google\.android\.youtube\/21\.03\.36 \(Linux; U; Android 14\) gzip'/);
  assert.match(block, /androidSdkVersion: 34, osName: 'Android', osVersion: '14'/);
  assert.match(block, /deviceMake: 'Apple', deviceModel: 'iPhone16,2', osName: 'iPhone', osVersion: '18\.1\.0\.0'/);
});

await test('InnerTube player POST uses the player endpoint and required headers/body', () => {
  assert.ok(resolverSrc.includes("const YT_INNERTUBE_PLAYER_URL = 'https://www.youtube.com/youtubei/v1/player?prettyPrint=false';"));
  assert.match(resolverSrc, /method: 'POST',\s*headers: \{\s*'Content-Type': 'application\/json',\s*Accept: '\*\/\*',\s*'User-Agent': client\.userAgent,\s*'X-YouTube-Client-Name': client\.clientId,\s*'X-YouTube-Client-Version': client\.clientVersion,\s*Origin: 'https:\/\/www\.youtube\.com',\s*Referer: 'https:\/\/www\.youtube\.com\/',/);
  assert.match(resolverSrc, /context: \{\s*client: \{\s*clientName: client\.clientName,\s*clientVersion: client\.clientVersion,\s*gl: 'US',\s*hl: 'en',\s*\.\.\.client\.extra,/);
  assert.match(resolverSrc, /videoId,\s*contentCheckOk: true,\s*racyCheckOk: true,/);
});

await test('InnerTube resolver only accepts direct http(s) urls and never decrypts signatures', () => {
  assert.match(resolverSrc, /function isDirectHttpUrl\(raw: string \| undefined\): raw is string \{\s*return typeof raw === 'string' && \/\^https\?:\\\/\\\/\/i\.test\(raw\.trim\(\)\);\s*\}/);
  assert.match(resolverSrc, /const url = \(format\.url \|\| ''\)\.trim\(\);\s*if \(!isDirectHttpUrl\(url\)\) return null;/);
  assert.match(resolverSrc, /if \(!allFormats\.some\(f => isDirectHttpUrl\(f\?\.url\)\)\) \{\s*if \(allFormats\.some\(f => f\?\.signatureCipher \|\| f\?\.cipher\)\) sawCipherOnly = true;/);
  assert.ok(!/decipher|signatureDecrypt|sigDecrypt|\.sig\b/i.test(resolverSrc), 'signature decryption code must not exist');
  assert.ok(resolverSrc.includes('videoOnly: muxed ? undefined : true'));
  assert.ok(resolverSrc.includes('Video only (no audio)'));
  assert.ok(resolverSrc.includes("sourceKind: 'youtube'"));
});

await test('InnerTube failure notes cover gating, cipher-only and empty-format responses', () => {
  assert.ok(resolverSrc.includes('youtubeGated: true'));
  assert.ok(resolverSrc.includes('Arroxy does not bypass sign-in or anti-bot checks'));
  assert.ok(resolverSrc.includes('does not decrypt stream signatures'));
  assert.ok(resolverSrc.includes('no playable formats for this video'));
  assert.ok(resolverSrc.includes('sawCipherOnly'));
  assert.ok(resolverSrc.includes('sawOkEmpty'));
});

await test('resolveMediaInApp runs the native InnerTube chain before Piped/Cobalt and prefixes its note', () => {
  const start = resolverSrc.indexOf('export async function resolveMediaInApp');
  assert.ok(start >= 0);
  const body = resolverSrc.slice(start);
  const ytIdx = body.indexOf('if (ytId && getNovaNativeBridge()?.searchYouTubeNative)');
  const pipedIdx = body.indexOf('for (const host of candidateHosts)');
  const cobaltIdx = body.indexOf('const cobaltRes = await arroxyHttp(ep');
  assert.ok(ytIdx >= 0, 'native InnerTube gate missing');
  assert.ok(ytIdx < pipedIdx && pipedIdx < cobaltIdx, 'InnerTube must run before Piped/Invidious and Cobalt');
  assert.ok(body.includes('const yt = await tryInnerTubeYouTube(ytId, fmt).catch(() => null);'));
  assert.ok(body.includes('if (yt && yt.ok && yt.streams.length > 0) return yt;'));
  assert.ok(body.includes('const failWithYtNote = (note: string'));
  assert.ok(body.includes('note: nativeYtNote ? `${nativeYtNote} ${note}` : note'));
  assert.ok(body.includes('...(nativeYtGated ? { youtubeGated: true } : {}),'));
  assert.ok(body.includes('return failWithYtNote('), 'Cobalt failure paths must use failWithYtNote');
  assert.ok(body.includes('{ turnstileBlocked: true },'));
  // No bare failure returns left in the Cobalt section.
  const cobaltSection = body.slice(cobaltIdx);
  assert.ok(!cobaltSection.includes("sourceKind: 'none'"), 'Cobalt failure paths must not bypass the InnerTube note');
});

// ── Static: ArroxyDownloader adaptive-only guard + player cache ──────────────
await test('auto-resolve download refuses adaptive-only video and never silently saves video-only', () => {
  assert.ok(downloaderSrc.includes('export function pickAutoDownloadStream(streams: ResolvedMediaStream[], wantAudio: boolean): ResolvedMediaStream | null'));
  assert.ok(downloaderSrc.includes("if (wantAudio) return streams.find(s => s.kind === 'audio') ?? null;"));
  assert.ok(downloaderSrc.includes("return streams.find(s => s.kind === 'video' && !s.videoOnly) ?? null;"));
  assert.ok(downloaderSrc.includes('const preferred = pickAutoDownloadStream(resolved.streams, wantAudio);'));
  assert.ok(downloaderSrc.includes('Only separate video-only and audio-only streams exist for this link'));
  assert.ok(downloaderSrc.includes('Tap Player or Save on an audio-only or video-only stream'));
  assert.ok(downloaderSrc.includes('queue this link in yt-dlp Batch Script for muxed output'));
  assert.match(downloaderSrc, /const preferred = pickAutoDownloadStream\(resolved\.streams, wantAudio\);\s*if \(!preferred\) \{[\s\S]*?return;\s*\}\s*targetStreamUrl = preferred\.url;/);
});

await test('player-cache done event guards missing localUrl and re-types octet-stream blobs', () => {
  assert.ok(downloaderSrc.includes('export function mimeFromExtension(name: string, kind: \'video\' | \'audio\'): string'));
  assert.ok(downloaderSrc.includes("if (detail.mode === 'player-cache') {"));
  assert.ok(downloaderSrc.includes('if (!detail.localUrl) {'));
  assert.ok(downloaderSrc.includes('The cached stream could not be exposed to NOVA Player.'));
  assert.ok(!downloaderSrc.includes("if (detail.mode === 'player-cache' && detail.localUrl)"), 'missing localUrl must not fall through to Downloads success');
  assert.ok(downloaderSrc.includes("blobRes.data.slice(0, blobRes.data.size, mimeFromExtension(name, kind))"));
  assert.ok(downloaderSrc.includes("const kind: 'audio' | 'video' = job.audio ? 'audio' : 'video';"));
  assert.ok(downloaderSrc.includes('const savedTrack = await addMediaBlobToLibrary(typed, name, kind);'));
  assert.ok(downloaderSrc.includes('streamKind: overrideStream?.kind'));
  assert.ok(downloaderSrc.includes('overrideKind === \'audio\''));
  assert.ok(downloaderSrc.includes('audio: wantAudio'));
  assert.ok(downloaderSrc.includes('a native YouTube client chain inside the APK'));
});

// ── Static: native helper (/media/ registry, cache trim, resolver modes) ─────
await test('NovaYtSearchHelper registers player cache in mediaAssets and emits /media/<token>', () => {
  assert.ok(nativeSrc.includes('import java.lang.reflect.Field;'));
  assert.ok(nativeSrc.includes('import java.util.UUID;'));
  assert.ok(nativeSrc.includes('import java.util.concurrent.ConcurrentHashMap;'));
  assert.ok(nativeSrc.includes('private static String registerMediaAsset(Activity activity, File file) throws Exception'));
  assert.ok(nativeSrc.includes('cls.getDeclaredField("mediaAssets")'));
  assert.ok(nativeSrc.includes('field.setAccessible(true);'));
  assert.ok(nativeSrc.includes('if (!(registry instanceof ConcurrentHashMap))'));
  assert.ok(nativeSrc.includes('String token = UUID.randomUUID().toString();'));
  assert.ok(nativeSrc.includes('((ConcurrentHashMap<String, Uri>) registry).put(token, Uri.fromFile(file));'));
  assert.ok(nativeSrc.includes('mediaToken = registerMediaAsset(activity, dest);'));
  assert.ok(nativeSrc.includes('localUrl = "https://appassets.androidplatform.net/media/" + mediaToken;'));
  assert.ok(nativeSrc.includes('try { dest.delete(); } catch (Throwable ignored) {}'));
  assert.ok(!nativeSrc.includes('emitDownloadEvent(activity, "done", 100, dest.length(), Math.max(total, dest.length()), resolvedCleanName, mode, localUrl, "Cached for NOVA Player import");\n                            localUrl = "https://appassets.androidplatform.net/arroxy_cache/'), 'stale /arroxy_cache/ emission must be gone');
  assert.ok(!/appassets\.androidplatform\.net\/arroxy_cache\//.test(nativeSrc), 'NovaYtSearchHelper must not emit /arroxy_cache/ player-cache urls');
  assert.ok(nativeSrc.includes('total > 4 * 1024 * 1024'));
});

await test('NovaYtSearchHelper keeps resolver, HTTP proxy, cache trimming and MIME refinement', () => {
  for (const marker of ['"arroxy_resolve"', '"arroxy_http"', 'trimCacheDir', 'refineExtFromMime', 'arroxyHttpProxy']) {
    assert.ok(nativeSrc.includes(marker), `missing native marker ${marker}`);
  }
  assert.ok(nativeSrc.includes('MAX_DIRECT_MEDIA_BYTES'));
  assert.ok(nativeSrc.includes('openFollowedConnection'));
});

await test('service worker bypasses /media/ so the asset loader serves cached streams', () => {
  assert.ok(swSrc.includes("url.pathname.startsWith('/media/')"), 'sw.js must bypass /media/');
  assert.ok(/startsWith\('\/media\/'\)\)\s*return;/.test(swSrc));
});

// ── Runtime helpers: pure functions extracted from ArroxyDownloader ──────────
const helperStart = downloaderSrc.indexOf('export function pickAutoDownloadStream');
const helperEnd = downloaderSrc.indexOf('\n}\n', downloaderSrc.indexOf('export function mimeFromExtension')) + 2;
assert.ok(helperStart >= 0 && helperEnd > helperStart, 'downloader helpers not found');
const helperJs = esbuild.transformSync(downloaderSrc.slice(helperStart, helperEnd), { loader: 'ts', format: 'esm' }).code;
const helpers = await import(`data:text/javascript;base64,${Buffer.from(helperJs).toString('base64')}`);

await test('pickAutoDownloadStream prefers muxed video or audio and rejects adaptive-only video', () => {
  const s = (kind, extra = {}) => ({ url: `${kind}-${extra.videoOnly ? 'only' : 'full'}`, label: 'x', kind, ext: 'mp4', ...extra });
  const streams = [s('video', { videoOnly: true }), s('audio'), s('video')];
  assert.equal(helpers.pickAutoDownloadStream(streams, false)?.url, 'video-full');
  assert.equal(helpers.pickAutoDownloadStream(streams, true)?.url, 'audio-full');
  assert.equal(helpers.pickAutoDownloadStream([s('video', { videoOnly: true }), s('audio')], false), null);
  assert.equal(helpers.pickAutoDownloadStream([s('video'), s('video', { videoOnly: true })], true), null);
  assert.equal(helpers.pickAutoDownloadStream([], false), null);
  assert.equal(helpers.pickAutoDownloadStream([], true), null);
});

await test('mimeFromExtension re-types cached blobs by extension and kind', () => {
  assert.equal(helpers.mimeFromExtension('clip.mp4', 'video'), 'video/mp4');
  assert.equal(helpers.mimeFromExtension('clip.webm', 'video'), 'video/webm');
  assert.equal(helpers.mimeFromExtension('song.webm', 'audio'), 'audio/webm');
  assert.equal(helpers.mimeFromExtension('song.mp3', 'audio'), 'audio/mpeg');
  assert.equal(helpers.mimeFromExtension('song.m4a', 'audio'), 'audio/mp4');
  assert.equal(helpers.mimeFromExtension('track.flac', 'audio'), 'audio/flac');
  assert.equal(helpers.mimeFromExtension('mystery', 'video'), 'video/mp4');
  assert.equal(helpers.mimeFromExtension('mystery', 'audio'), 'audio/mp4');
});

// ── Runtime: bundle the real resolver and mock the native bridge ─────────────
const store = new Map();
const localStorageMock = {
  getItem: k => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: k => store.delete(k),
  clear: () => store.clear(),
  key: i => Array.from(store.keys())[i] ?? null,
  get length() { return store.size; },
};
const makeWindow = () => ({
  localStorage: localStorageMock,
  location: { protocol: 'https:', href: 'https://appassets.androidplatform.net/index.html' },
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() { return false; },
});
globalThis.localStorage = localStorageMock;
globalThis.window = makeWindow();
globalThis.document = {
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() { return false; },
  visibilityState: 'visible',
  hidden: false,
};

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-arroxy-smoke-'));
const outfile = path.join(tmpDir, 'arroxyResolve.mjs');
await esbuild.build({
  entryPoints: [path.join(root, 'src/lib/arroxyResolve.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile,
  logLevel: 'silent',
});
const { resolveMediaInApp } = await import(pathToFileURL(outfile).href);

function mockBridge(innerTubeResponses, httpFallback) {
  const calls = [];
  globalThis.window = {
    ...makeWindow(),
    NovaNative: {
      searchYouTubeNative(payload, mode) {
        const parsed = JSON.parse(payload);
        calls.push({ mode, payload: parsed });
        if (mode === 'arroxy_http') {
          if (String(parsed.url).startsWith('https://www.youtube.com/youtubei/v1/player')) {
            const response = innerTubeResponses.shift();
            if (response === undefined) return JSON.stringify({ ok: false, status: 0, error: 'no mocked InnerTube response left' });
            if (typeof response === 'string') return response;
            return JSON.stringify({ ok: true, status: 200, body: JSON.stringify(response), contentType: 'application/json' });
          }
          return JSON.stringify(httpFallback ?? { ok: false, status: 0, error: 'network disabled in smoke' });
        }
        return JSON.stringify({ ok: false, note: 'unexpected bridge mode' });
      },
    },
  };
  return calls;
}

const videoUrl = id => `https://rr1.googlevideo.com/videoplayback?id=${id}`;

await test('runtime: ANDROID gating falls through to IOS adaptive streams and notes are ordered', async () => {
  const calls = mockBridge([
    { playabilityStatus: { status: 'LOGIN_REQUIRED', reason: "Sign in to confirm you're not a bot" } },
    {
      playabilityStatus: { status: 'OK' },
      videoDetails: { title: 'Adaptive Video', author: 'Creator', thumbnail: { thumbnails: [{ url: 'https://i.ytimg.com/vi/x/hq.jpg' }] } },
      streamingData: {
        formats: [],
        adaptiveFormats: [
          { itag: 399, url: videoUrl(399), mimeType: 'video/mp4; codecs="av01.0.08M.08"', qualityLabel: '1080p', bitrate: 900000 },
          { itag: 137, url: videoUrl(137), mimeType: 'video/mp4; codecs="avc1.640028"', qualityLabel: '1080p', bitrate: 2000000, contentLength: '5000000' },
          { itag: 136, url: videoUrl(136), mimeType: 'video/mp4; codecs="avc1.4d401f"', qualityLabel: '720p', bitrate: 1000000 },
          { itag: 251, url: videoUrl(251), mimeType: 'audio/webm; codecs="opus"', bitrate: 140000 },
          { itag: 140, url: videoUrl(140), mimeType: 'audio/mp4; codecs="mp4a.40.2"', bitrate: 130000 },
          { itag: 18, signatureCipher: 's=abc&sp=sig&url=https%3A%2F%2Fexample.invalid', mimeType: 'video/mp4', qualityLabel: '360p' },
        ],
      },
    },
  ]);
  const res = await resolveMediaInApp('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'not-a-url', 'best');
  assert.equal(res.ok, true);
  assert.equal(res.sourceKind, 'youtube');
  assert.equal(res.title, 'Adaptive Video');
  assert.equal(res.author, 'Creator');
  assert.equal(res.thumb, 'https://i.ytimg.com/vi/x/hq.jpg');
  assert.equal(calls.length, 2, 'should stop after IOS yields direct streams');
  assert.equal(calls[0].payload.headers['User-Agent'], 'com.google.android.youtube/21.08.38 (Linux; U; Android 14) gzip');
  assert.equal(calls[0].payload.headers['X-YouTube-Client-Name'], '3');
  assert.equal(calls[0].payload.headers['X-YouTube-Client-Version'], '21.08.38');
  assert.equal(calls[1].payload.headers['User-Agent'], 'com.google.ios.youtube/21.02.3 (iPhone16,2; U; CPU iOS 18_1_0 like Mac OS X;)');
  assert.equal(calls[1].payload.headers['X-YouTube-Client-Name'], '5');
  assert.equal(calls[1].payload.headers['X-YouTube-Client-Version'], '21.02.3');
  assert.ok(calls[1].payload.body.includes('"clientName":"IOS"'));
  assert.ok(calls[1].payload.body.includes('"videoId":"dQw4w9WgXcQ"'));
  assert.ok(calls[1].payload.body.includes('"contentCheckOk":true'));
  assert.ok(calls[1].payload.body.includes('"deviceMake":"Apple"'));

  const vids = res.streams.filter(s => s.kind === 'video');
  const auds = res.streams.filter(s => s.kind === 'audio');
  assert.equal(vids.length, 2, 'one adaptive video per quality (1080p + 720p)');
  assert.ok(vids.every(s => s.videoOnly === true), 'adaptive video tracks must be flagged videoOnly');
  assert.ok(vids.every(s => s.label.includes('Video only (no audio)')));
  assert.equal(vids[0].url, videoUrl(137), 'avc1/mp4 preferred at 1080p');
  assert.equal(vids[0].ext, 'mp4');
  assert.equal(vids[1].url, videoUrl(136));
  assert.equal(auds.length, 2);
  assert.ok(auds.every(s => s.label.startsWith('Audio only ·')));
  assert.equal(auds[0].url, videoUrl(140), 'audio/mp4 preferred before webm/opus');
  assert.equal(auds[0].ext, 'm4a');
  assert.equal(auds[1].url, videoUrl(251));
  const firstAudioIdx = res.streams.findIndex(s => s.kind === 'audio');
  const lastVideoIdx = res.streams.map(s => s.kind).lastIndexOf('video');
  assert.ok(lastVideoIdx < firstAudioIdx, 'audio tracks come after video tracks so slice(0, 8) keeps them');
  assert.ok(res.streams.length <= 8);
  assert.ok(!res.streams.some(s => s.url.includes('example.invalid')), 'cipher-only formats must be skipped');
  assert.equal(helpers.pickAutoDownloadStream(res.streams, false), null, 'adaptive-only video must not auto-download');
  assert.equal(helpers.pickAutoDownloadStream(res.streams, true)?.kind, 'audio', 'audio-only auto-download is allowed');
});

await test('runtime: muxed first client returns immediately without trying later clients', async () => {
  const calls = mockBridge([
    {
      playabilityStatus: { status: 'OK' },
      streamingData: {
        formats: [
          { itag: 18, url: videoUrl(18), mimeType: 'video/mp4; codecs="avc1.42001E, mp4a.40.2"', qualityLabel: '360p', bitrate: 500000 },
          { itag: 22, url: videoUrl(22), mimeType: 'video/mp4; codecs="avc1.64001F, mp4a.40.2"', qualityLabel: '720p', bitrate: 1500000 },
        ],
        adaptiveFormats: [],
      },
    },
  ]);
  const res = await resolveMediaInApp('https://youtu.be/dQw4w9WgXcQ', 'not-a-url', 'best');
  assert.equal(res.ok, true);
  assert.equal(res.sourceKind, 'youtube');
  assert.equal(calls.length, 1);
  assert.equal(res.streams.length, 2);
  assert.equal(res.streams[0].url, videoUrl(22), '720p preferred for best');
  assert.equal(res.streams[0].videoOnly, undefined);
  assert.ok(res.streams[0].label.includes('Video + Audio'));
  assert.ok(!res.streams.some(s => s.videoOnly));
  assert.equal(helpers.pickAutoDownloadStream(res.streams, false)?.url, videoUrl(22));
});

await test('runtime: gated on every client reports explicit gating note and keeps it on Cobalt failure', async () => {
  const gated = { playabilityStatus: { status: 'LOGIN_REQUIRED', reason: "Sign in to confirm you're not a bot" } };
  const calls = mockBridge([gated, gated, gated]);
  const res = await resolveMediaInApp('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://api.cobalt.tools', 'best');
  assert.equal(res.ok, false);
  assert.equal(res.youtubeGated, true);
  assert.ok(res.note.includes('Arroxy does not bypass sign-in or anti-bot checks'), res.note);
  assert.ok(res.note.includes('unreachable'), 'Cobalt failure note must stay attached after the YouTube gating note');
  assert.equal(calls.filter(c => c.payload.url.includes('/youtubei/v1/player')).length, 3);
  const playerCalls = calls.filter(c => c.payload.url.includes('/youtubei/v1/player'));
  assert.equal(playerCalls[2].payload.headers['X-YouTube-Client-Version'], '21.03.36');
  assert.equal(playerCalls[2].payload.headers['User-Agent'], 'com.google.android.youtube/21.03.36 (Linux; U; Android 14) gzip');
  assert.ok(calls.some(c => c.payload.url === 'https://api.cobalt.tools' && c.payload.method === 'POST'));
});

await test('runtime: cipher-only responses explain signatures are not decrypted', async () => {
  const cipher = {
    playabilityStatus: { status: 'OK' },
    streamingData: { formats: [{ itag: 18, signatureCipher: 's=abc&sp=sig&url=https%3A%2F%2Fexample.invalid', mimeType: 'video/mp4', qualityLabel: '360p' }], adaptiveFormats: [] },
  };
  mockBridge([cipher, cipher, cipher]);
  const res = await resolveMediaInApp('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'not-a-url', 'best');
  assert.equal(res.ok, false);
  assert.equal(res.youtubeGated, undefined);
  assert.ok(res.note.includes('signatureCipher'));
  assert.ok(res.note.includes('does not decrypt stream signatures'));
  assert.equal(res.streams.length, 0);
});

await test('runtime: OK with zero formats explains no playable formats', async () => {
  const empty = { playabilityStatus: { status: 'OK' }, streamingData: { formats: [], adaptiveFormats: [] } };
  mockBridge([empty, empty, empty]);
  const res = await resolveMediaInApp('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'not-a-url', 'best');
  assert.equal(res.ok, false);
  assert.ok(res.note.includes('no playable formats for this video'));
  assert.equal(res.youtubeGated, undefined);
});

await test('runtime: unresolvable player responses explain the connection failure', async () => {
  mockBridge(['{"ok":false,"status":0,"error":"offline"}', '{"ok":false,"status":0,"error":"offline"}', '{"ok":false,"status":0,"error":"offline"}']);
  const res = await resolveMediaInApp('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'not-a-url', 'best');
  assert.equal(res.ok, false);
  assert.ok(res.note.includes('YouTube player request failed on every native client'));
  assert.equal(res.youtubeGated, undefined);
});

await test('runtime: plain web mode (no native bridge) skips InnerTube and leaves endpoint errors untouched', async () => {
  globalThis.window = makeWindow();
  const res = await resolveMediaInApp('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'not-a-url', 'best');
  assert.equal(res.ok, false);
  assert.ok(res.note.includes('Enter a valid http(s)'));
  assert.ok(!res.note.includes('YouTube blocked stream access'));
});

fs.rmSync(tmpDir, { recursive: true, force: true });

console.log(`\nArroxy resolver smoke: ${passed} passed, ${failures.length} failed`);
if (failures.length > 0) process.exit(1);
