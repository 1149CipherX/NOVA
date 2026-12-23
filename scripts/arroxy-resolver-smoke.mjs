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
const storageSrc = read('src/lib/storage.ts');
const utilsSrc = read('src/lib/utils.ts');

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
await test('InnerTube default client chain, refresh config and persisted-store registration are exact', () => {
  const start = resolverSrc.indexOf('export const DEFAULT_YT_INNERTUBE_CLIENTS');
  assert.ok(start >= 0, 'DEFAULT_YT_INNERTUBE_CLIENTS missing');
  const block = resolverSrc.slice(start, resolverSrc.indexOf('\n];', start) + 3);
  const order = ['ANDROID 21.08.38', 'IOS 21.02.3', 'ANDROID 21.03.36'];
  const positions = order.map(label => block.indexOf(`label: '${label}'`));
  positions.forEach((pos, i) => assert.ok(pos >= 0, `missing client ${order[i]}`));
  assert.ok(positions[0] < positions[1] && positions[1] < positions[2], 'client chain order changed');
  assert.equal((block.match(/clientName:/g) || []).length, 3, 'default chain must list exactly three clients');
  assert.match(block, /clientName: 'ANDROID'[\s\S]*?clientVersion: '21\.08\.38'[\s\S]*?clientId: '3'[\s\S]*?userAgent: 'com\.google\.android\.youtube\/21\.08\.38 \(Linux; U; Android 14\) gzip'/);
  assert.match(block, /clientName: 'IOS'[\s\S]*?clientVersion: '21\.02\.3'[\s\S]*?clientId: '5'[\s\S]*?userAgent: 'com\.google\.ios\.youtube\/21\.02\.3 \(iPhone16,2; U; CPU iOS 18_1_0 like Mac OS X;\)'/);
  assert.match(block, /clientName: 'ANDROID'[\s\S]*?clientVersion: '21\.03\.36'[\s\S]*?clientId: '3'[\s\S]*?userAgent: 'com\.google\.android\.youtube\/21\.03\.36 \(Linux; U; Android 14\) gzip'/);
  assert.match(block, /androidSdkVersion: 34, osName: 'Android', osVersion: '14'/);
  assert.match(block, /deviceMake: 'Apple', deviceModel: 'iPhone16,2', osName: 'iPhone', osVersion: '18\.1\.0\.0'/);

  assert.ok(resolverSrc.includes("const YT_INNERTUBE_CLIENTS_KEY = 'nova_arroxy_yt_clients';"));
  assert.ok(resolverSrc.includes('const YT_INNERTUBE_REFRESH_TTL_MS = 24 * 3600 * 1000;'));
  assert.ok(resolverSrc.includes("const YT_INNERTUBE_PROBE_VIDEO_ID = 'dQw4w9WgXcQ';"));
  assert.ok(resolverSrc.includes('const YT_INNERTUBE_MAX_CLIENTS = 6;'));
  assert.ok(resolverSrc.includes('const YT_STORE_VERSION_RE = /^[0-9]{2}\\.[0-9]{1,2}\\.[0-9]{1,3}$/;'));
  assert.ok(resolverSrc.includes('export function buildYtInnerTubeClient(clientName: \'ANDROID\' | \'IOS\', clientVersion: string): YtInnerTubeClient'));
  assert.ok(resolverSrc.includes('export function getYtInnerTubeClients(): YtInnerTubeClient[]'));
  assert.ok(resolverSrc.includes('export async function refreshYtInnerTubeClients(options?: { force?: boolean; now?: number })'));

  assert.match(storageSrc, /export const ALL_LS_KEYS = \[[\s\S]*?'nova_arroxy_yt_clients'[\s\S]*?\] as const;/);
  assert.match(storageSrc, /export const BACKUP_EXCLUDED_KEYS = new Set<string>\(\[[\s\S]*?'nova_arroxy_yt_clients'[\s\S]*?\]\);/);

  const maybeStart = resolverSrc.indexOf('function maybeRefreshYtInnerTubeClients');
  assert.ok(maybeStart > 0, 'maybeRefreshYtInnerTubeClients missing');
  const maybeBlock = blockFrom(resolverSrc, maybeStart);
  const timerIdx = maybeBlock.indexOf('setTimeout(() => {');
  const callIdx = maybeBlock.indexOf('void refreshYtInnerTubeClients()');
  assert.ok(timerIdx >= 0 && callIdx > timerIdx, 'client refresh must be deferred to a macrotask');
  assert.ok(maybeBlock.includes('}, 0);'), 'client refresh timeout must defer with 0 ms');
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
  assert.ok(downloaderSrc.includes("if (detail.mode === 'player-cache' || detail.mode === 'mux-player') {"));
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

// ── Static: native MP4 mux UI & official embed fallback ─────────────────────
await test('ArroxyDownloader wires adaptive H.264+AAC mux prompt, bridge payload, caps and official embed fallback', () => {
  for (const marker of [
    'export function ensureMp4Name(name: string): string {',
    'export function startNativeMux(',
    "const mode: 'mux-mp4' | 'mux-player' = dest === 'player' ? 'mux-player' : 'mux-mp4';",
    'const finalName = ensureMp4Name(outName);',
    'Invalid stream URL in the adaptive pair — re-resolve the link and try again.',
    "const bestMuxPair = resolvedStreams.length > 0 ? pickMuxPair(resolvedStreams, fmt) : null;",
    'const openMuxPrompt = (videoUrl?: string) => {',
    'const runConfirmedMux = async (outName: string, dest: ArroxySaveDest, pair: ArroxyMuxPair) => {',
    'const pair = pickMuxPair(resolvedStreams, fmt, videoUrl);',
    'const started = startNativeMux(nativeBridge, pair, outName, dest);',
    "data-testid=\"arroxy-mux-pair\"",
    'Adaptive Pair · H.264 MP4 + AAC M4A → single MP4',
    'Downloads both adaptive tracks and muxes them on-device into one playable MP4 (no re-encoding). WebM/VP9/Opus and AV1 streams still use the yt-dlp Batch Script.',
    "st.kind === 'video' && st.videoOnly && st.muxFamily === 'mp4-avc' && pickMuxPair(resolvedStreams, fmt, st.url)",
    'No muxable H.264/MP4 video + M4A/AAC audio pair was found in the resolved streams.',
    'stay out of on-device muxing',
    'On-device H.264 + AAC muxing runs inside the Glasiar APK only. In browser preview, tap Save on the video-only and audio-only streams separately, or queue this link in the yt-dlp Batch Script for a muxed MP4.',
    'You are offline — connect to Wi-Fi or mobile data to mux adaptive streams, or queue this link in a Termux yt-dlp Batch Script.',
    "title={dlPrompt?.muxPair ? 'Mux Adaptive Video + Audio (MP4)' : 'Save Media Download As'}",
    'Muxing adaptive pair on-device (H.264/AVC + AAC → MP4)',
    ".filter(([destId]) => !dlPrompt.muxPair || destId !== 'ask-folder')",
    '<Combine size={13} /> Mux MP4',
    "if (detail.mode === 'player-cache' || detail.mode === 'mux-player') {",
  ]) {
    assert.ok(downloaderSrc.includes(marker), `missing downloader marker: ${marker}`);
  }
  assert.match(downloaderSrc, /JSON\.stringify\(\{ videoUrl: pair\.video\.url, audioUrl: pair\.audio\.url \}\),\s*finalName,\s*mode,/);
  assert.ok(downloaderSrc.includes("if (detail.mode === 'player-cache' || detail.mode === 'mux-player') {"));
  assert.ok(!downloaderSrc.includes("if (detail.mode === 'player-cache' && detail.localUrl)"));
  assert.ok((downloaderSrc.match(/setOfficialEmbedUrl\(resolved\.officialEmbedUrl \?\? null\);/g) || []).length >= 2, 'official embed URL must be refreshed from each resolution and cleared when absent');
  for (const marker of [
    'data-testid="arroxy-official-embed"',
    'YouTube&apos;s Official Embedded Player',
    'Arroxy does not bypass sign-in, bot checks, CAPTCHA or stream signature protection.',
    'href={officialEmbedUrl}',
    'Open official YouTube player',
  ]) {
    assert.ok(downloaderSrc.includes(marker), `missing official embed marker: ${marker}`);
  }
  const embedAnchor = downloaderSrc.slice(downloaderSrc.indexOf('href={officialEmbedUrl}'), downloaderSrc.indexOf('Open official YouTube player'));
  assert.ok(embedAnchor.includes('target="_blank"') && embedAnchor.includes('rel="noopener noreferrer"'));
});

await test('NovaYtSearchHelper implements bounded H.264+AAC MediaExtractor/MediaMuxer remux with explicit fallbacks', () => {
  for (const marker of [
    'import android.media.MediaCodec;',
    'import android.media.MediaExtractor;',
    'import android.media.MediaFormat;',
    'import android.media.MediaMuxer;',
    'private static final long MAX_MUX_STREAM_BYTES = 256L * 1024L * 1024L;',
    'private static final long MAX_MUX_TOTAL_BYTES = 320L * 1024L * 1024L;',
    'final boolean isMux = "mux-mp4".equalsIgnoreCase(mode) || "mux-player".equalsIgnoreCase(mode);',
    'requireHttpUrl(payload.optString("videoUrl", "").trim());',
    'requireHttpUrl(payload.optString("audioUrl", "").trim());',
    'private static void requireHttpUrl(String raw)',
    'private static String ensureMp4Name(String raw)',
    'private static void runMuxDownload(',
    'private static long downloadMuxInput(',
    'private static boolean readMuxSample(MediaExtractor extractor, ByteBuffer buffer, MediaCodec.BufferInfo info)',
    'private static void muxAvcAacToMp4(',
    'private static void copyMuxOutput(InputStream in, OutputStream out, long maxBytes)',
    'private static void copyFile(File src, File dest)',
    'private static void toastOnUi(final Activity activity, final String message)',
    'new File(activity.getCacheDir(), "nova_arroxy_mux")',
    'System.currentTimeMillis() - 6L * 3600L * 1000L',
    'final String finalName = ensureMp4Name(outName);',
    'new File(muxDir, "v-" + token + ".bin")',
    'new File(muxDir, "a-" + token + ".bin")',
    'new File(muxDir, "m-" + token + ".mp4")',
    'muxAvcAacToMp4(activity, videoTmp, audioTmp, muxed, finalName, mode, totalInput);',
    'the stream URL may have expired. Re-resolve the link and try again.',
    'if (declared > MAX_MUX_STREAM_BYTES) throw new IllegalStateException(label + " exceeds the 256 MB stream cap.");',
    'if (written > MAX_MUX_STREAM_BYTES) throw new IllegalStateException(label + " exceeded the 256 MB stream cap.");',
    'if (totalInput > MAX_MUX_TOTAL_BYTES) throw new IllegalStateException("Mux inputs exceed the 320 MB combined cap.");',
    'extractor.readSampleData(buffer, 0)',
    'extractor.advance();',
    'if (!"video/avc".equalsIgnoreCase(m))',
    'if (!vFmt.containsKey("csd-0"))',
    'if (!"audio/mp4a-latm".equalsIgnoreCase(m))',
    'muxer = new MediaMuxer(outFile.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);',
    'int vMux = muxer.addTrack(vFmt);',
    'int aMux = muxer.addTrack(aFmt);',
    'muxer.start();',
    'muxer.writeSampleData(vMux, vBuf, vInfo);',
    'muxer.writeSampleData(aMux, aBuf, aInfo);',
    'if (samples <= 0L) throw new IllegalStateException("No media samples were available to mux.");',
    'if (!muxed.renameTo(dest)) copyFile(muxed, dest);',
    'mediaToken = registerMediaAsset(activity, dest);',
    'String localUrl = "https://appassets.androidplatform.net/media/" + mediaToken;',
    'values.put(MediaStore.Downloads.MIME_TYPE, "video/mp4");',
    'values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/NOVA");',
    'copyMuxOutput(in, out, outLen);',
    'if (mimeLow.startsWith("text/") || mimeLow.contains("json") || mimeLow.contains("html")) {',
    'try { videoTmp.delete(); } catch (Throwable ignored) {}',
    'try { audioTmp.delete(); } catch (Throwable ignored) {}',
    'try { muxed.delete(); } catch (Throwable ignored) {}',
    'yt-dlp Batch Script for WebM/VP9/Opus or AV1 streams.',
    'Use the yt-dlp Batch Script for WebM/Opus audio.',
  ]) {
    assert.ok(nativeSrc.includes(marker), `missing native mux marker: ${marker}`);
  }
  assert.match(nativeSrc, /if \(isMux\) \{\s*JSONObject payload = new JSONObject\(rawPayload\);\s*requireHttpUrl\(payload\.optString\("videoUrl", ""\)\.trim\(\)\);\s*requireHttpUrl\(payload\.optString\("audioUrl", ""\)\.trim\(\)\);\s*\}/);
  // Temp cleanup must live in a finally block after the mux work.
  const muxFn = nativeSrc.slice(nativeSrc.indexOf('private static void runMuxDownload('), nativeSrc.indexOf('private static long downloadMuxInput('));
  assert.ok(muxFn.indexOf('} finally {') > muxFn.indexOf('muxAvcAacToMp4(activity'), 'mux temp files must be cleaned in finally');
  assert.ok(muxFn.indexOf('} finally {') < muxFn.indexOf('try { videoTmp.delete(); }'), 'temp deletes must be inside the finally block');
  const muxCore = nativeSrc.slice(nativeSrc.indexOf('private static void muxAvcAacToMp4('), nativeSrc.indexOf('private static void copyMuxOutput('));
  assert.ok(muxCore.includes('muxer.stop();') && muxCore.indexOf('muxer.stop();') > muxCore.indexOf('if (samples <= 0L)'), 'muxer must stop only after samples are written');
  const haltIdx = muxCore.lastIndexOf('} finally {');
  assert.ok(haltIdx > muxCore.indexOf('muxer.stop();'), 'muxer/extractors must be released in finally');
  assert.ok(muxCore.slice(haltIdx).includes('muxer.release();') && muxCore.slice(haltIdx).includes('videoEx.release();') && muxCore.slice(haltIdx).includes('audioEx.release();'));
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
const utilsLf = utilsSrc.replace(/\r\n/g, '\n');
const utilStart = utilsLf.indexOf('export function sanitizeDownloadFilename');
const utilEnd = utilsLf.indexOf('\n}\n', utilsLf.indexOf('export function normalizeSaveFilename')) + 2;
assert.ok(utilStart >= 0 && utilEnd > utilStart, 'utils filename helpers not found');
const helperStart = downloaderSrc.indexOf('export function pickAutoDownloadStream');
const helperEnd = downloaderSrc.indexOf('\n}\n', downloaderSrc.indexOf('export function startNativeMux')) + 2;
assert.ok(helperStart >= 0 && helperEnd > helperStart, 'downloader helpers not found');
const helperJs = esbuild.transformSync(
  `${utilsLf.slice(utilStart, utilEnd)}\n${downloaderSrc.slice(helperStart, helperEnd)}`,
  { loader: 'ts', format: 'esm' },
).code;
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

await test('ensureMp4Name sanitizes and forces an .mp4 filename for native mux output', () => {
  assert.equal(helpers.ensureMp4Name('My: Clip.webm'), 'My Clip.mp4');
  assert.equal(helpers.ensureMp4Name('clip'), 'clip.mp4');
  assert.equal(helpers.ensureMp4Name('video.MKV'), 'video.mp4');
  assert.equal(helpers.ensureMp4Name('v1.2 final'), 'v1.2 final.mp4');
  assert.equal(helpers.ensureMp4Name(''), 'nova-muxed.mp4');
  assert.equal(helpers.ensureMp4Name('...'), 'nova-muxed.mp4');
});

await test('startNativeMux drives mux-mp4 and mux-player bridge payloads with validation and fallbacks', () => {
  const video = { url: 'https://rr1.googlevideo.com/videoplayback?id=137', label: '1080p', kind: 'video', ext: 'mp4', videoOnly: true, muxFamily: 'mp4-avc' };
  const audio = { url: 'https://rr1.googlevideo.com/videoplayback?id=140', label: 'Audio', kind: 'audio', ext: 'm4a', muxFamily: 'm4a-aac' };
  const pair = { video, audio };
  const calls = [];
  const bridge = {
    downloadMediaToDeviceNative(url, filename, mode) {
      calls.push({ url, filename, mode });
      return JSON.stringify({ ok: true, message: 'Mux started' });
    },
  };

  const dl = helpers.startNativeMux(bridge, pair, 'My: Clip.webm', 'downloads');
  assert.equal(dl.ok, true);
  assert.equal(dl.mode, 'mux-mp4');
  assert.equal(dl.finalName, 'My Clip.mp4');
  assert.equal(dl.message, 'Mux started');
  assert.deepEqual(calls[0], {
    url: JSON.stringify({ videoUrl: pair.video.url, audioUrl: pair.audio.url }),
    filename: 'My Clip.mp4',
    mode: 'mux-mp4',
  });

  const player = helpers.startNativeMux(bridge, pair, 'lecture', 'player');
  assert.equal(player.ok, true);
  assert.equal(player.mode, 'mux-player');
  assert.equal(player.finalName, 'lecture.mp4');
  assert.equal(calls[1].mode, 'mux-player');
  assert.equal(calls[1].filename, 'lecture.mp4');
  assert.equal(JSON.parse(calls[1].url).videoUrl, pair.video.url);
  assert.equal(JSON.parse(calls[1].url).audioUrl, pair.audio.url);

  // The save dialog never offers ask-folder for a mux pair; if reached it stays a Downloads mux.
  assert.equal(helpers.startNativeMux(bridge, pair, 'clip.mp4', 'ask-folder').mode, 'mux-mp4');

  const fail = helpers.startNativeMux({ downloadMediaToDeviceNative: () => JSON.stringify({ ok: false, message: 'Mux input was HTML, not media.' }) }, pair, 'clip.mp4', 'downloads');
  assert.equal(fail.ok, false);
  assert.equal(fail.message, 'Mux input was HTML, not media.');
  assert.match(helpers.startNativeMux({ downloadMediaToDeviceNative: () => '' }, pair, 'clip.mp4', 'downloads').message, /Native MP4 mux could not start/);
  assert.equal(helpers.startNativeMux({ downloadMediaToDeviceNative() { throw new Error('bridge offline'); } }, pair, 'clip.mp4', 'downloads').message, 'bridge offline');

  const noBridge = helpers.startNativeMux(null, pair, 'clip.mp4', 'downloads');
  assert.equal(noBridge.ok, false);
  assert.match(noBridge.message, /runs inside the Glasiar APK only/);
  assert.equal(helpers.startNativeMux({}, pair, 'clip.mp4', 'downloads').ok, false);

  let guardCalls = 0;
  const guardBridge = { downloadMediaToDeviceNative() { guardCalls += 1; return JSON.stringify({ ok: true }); } };
  for (const bad of [
    { ...pair, video: { ...video, url: 'file:///sdcard/v.mp4' } },
    { ...pair, audio: { ...audio, url: 'not a url' } },
    { ...pair, audio: { ...audio, url: 'javascript:alert(1)' } },
  ]) {
    const res = helpers.startNativeMux(guardBridge, bad, 'clip.mp4', 'downloads');
    assert.equal(res.ok, false);
    assert.equal(res.message, 'Invalid stream URL in the adaptive pair — re-resolve the link and try again.');
  }
  assert.equal(guardCalls, 0, 'invalid pair URLs must be rejected before touching the bridge');

  const defaultMsg = helpers.startNativeMux({ downloadMediaToDeviceNative: () => JSON.stringify({ ok: true }) }, pair, 'clip.mp4', 'player');
  assert.equal(defaultMsg.ok, true);
  assert.equal(defaultMsg.message, 'Muxing H.264 video + AAC audio on-device…');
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
const {
  resolveMediaInApp, muxFamilyFromMime, pickMuxPair, officialYouTubeEmbedUrl,
  getYtInnerTubeClients, refreshYtInnerTubeClients, DEFAULT_YT_INNERTUBE_CLIENTS, buildYtInnerTubeClient,
} = await import(pathToFileURL(outfile).href);

const YT_CLIENTS_KEY = 'nova_arroxy_yt_clients';
const resetYtStore = () => { store.set(YT_CLIENTS_KEY, 'null'); };
const readYtStore = () => JSON.parse(store.get(YT_CLIENTS_KEY));

await test('muxFamilyFromMime classifies H.264/AAC vs WebM/Opus/AV1 for on-device muxing', () => {
  assert.equal(muxFamilyFromMime('video/mp4; codecs="avc1.640028"', 'mp4', 'video'), 'mp4-avc');
  assert.equal(muxFamilyFromMime('video/mp4; codecs="avc1.64001F, mp4a.40.2"', 'mp4', 'video'), 'mp4-avc');
  assert.equal(muxFamilyFromMime('video/mp4', 'mp4', 'video'), 'mp4-avc');
  assert.equal(muxFamilyFromMime(undefined, 'mp4', 'video'), 'mp4-avc');
  assert.equal(muxFamilyFromMime('video/mp4; codecs="av01.0.08M.08"', 'mp4', 'video'), 'other');
  assert.equal(muxFamilyFromMime('video/mp4; codecs="vp09.00.40.08"', 'mp4', 'video'), 'other');
  assert.equal(muxFamilyFromMime('video/webm; codecs="vp9"', 'webm', 'video'), 'webm-vp9');
  assert.equal(muxFamilyFromMime('video/webm; codecs="av01.0.08M.08"', 'webm', 'video'), 'other');
  assert.equal(muxFamilyFromMime('audio/mp4; codecs="mp4a.40.2"', 'm4a', 'audio'), 'm4a-aac');
  assert.equal(muxFamilyFromMime('audio/mp4', 'm4a', 'audio'), 'm4a-aac');
  assert.equal(muxFamilyFromMime('audio/mp4; codecs="opus"', 'm4a', 'audio'), 'other');
  assert.equal(muxFamilyFromMime('audio/webm; codecs="opus"', 'webm', 'audio'), 'webm-opus');
  assert.equal(muxFamilyFromMime(undefined, 'opus', 'audio'), 'webm-opus');
  assert.equal(muxFamilyFromMime(undefined, 'm4a', 'audio'), 'm4a-aac');
  assert.equal(muxFamilyFromMime('audio/mpeg', 'mp3', 'audio'), 'other');
});

await test('pickMuxPair selects best H.264/MP4 video + highest-bitrate M4A/AAC and ignores incompatible codecs', () => {
  const mk = (kind, url, extra = {}) => ({
    url, label: extra.label || url, kind,
    ext: extra.ext || (kind === 'audio' ? 'm4a' : 'mp4'),
    ...extra,
  });
  const streams = [
    mk('video', 'https://cdn/av1-2160.mp4', { videoOnly: true, muxFamily: 'other', quality: '2160p', bitrate: 6000000 }),
    mk('video', 'https://cdn/avc-1080-low.mp4', { videoOnly: true, muxFamily: 'mp4-avc', quality: '1080p', bitrate: 1500000 }),
    mk('video', 'https://cdn/avc-1080-high.mp4', { videoOnly: true, muxFamily: 'mp4-avc', quality: '1080p', bitrate: 2500000 }),
    mk('video', 'https://cdn/avc-720.mp4', { videoOnly: true, muxFamily: 'mp4-avc', quality: '720p', bitrate: 1000000 }),
    mk('video', 'https://cdn/vp9-1080.webm', { videoOnly: true, muxFamily: 'webm-vp9', quality: '1080p', bitrate: 3000000, ext: 'webm' }),
    mk('video', 'https://cdn/muxed-1080.mp4', { muxFamily: 'mp4-avc', quality: '1080p', bitrate: 4000000 }),
    mk('audio', 'https://cdn/opus-160.webm', { muxFamily: 'webm-opus', bitrate: 160000, ext: 'webm' }),
    mk('audio', 'https://cdn/aac-128.m4a', { muxFamily: 'm4a-aac', bitrate: 128000 }),
    mk('audio', 'https://cdn/aac-256.m4a', { muxFamily: 'm4a-aac', bitrate: 256000 }),
    mk('audio', 'https://cdn/aac-nobitrate.m4a', { muxFamily: 'm4a-aac' }),
  ];

  const best = pickMuxPair(streams, 'best');
  assert.equal(best?.video.url, 'https://cdn/avc-1080-high.mp4', '1080p preferred for best, higher bitrate breaks ties');
  assert.equal(best?.audio.url, 'https://cdn/aac-256.m4a', 'highest-bitrate M4A/AAC audio');
  assert.equal(pickMuxPair(streams, '720')?.video.url, 'https://cdn/avc-720.mp4', 'target format prefers ≤720p');
  assert.equal(pickMuxPair(streams, 'best', 'https://cdn/avc-720.mp4')?.video.url, 'https://cdn/avc-720.mp4', 'forced video URL overrides quality pick');
  assert.equal(pickMuxPair(streams, 'best', 'https://cdn/vp9-1080.webm'), null, 'WebM/VP9 cannot be muxed');
  assert.equal(pickMuxPair(streams, 'best', 'https://cdn/av1-2160.mp4'), null, 'AV1 cannot be muxed');
  assert.equal(pickMuxPair(streams, 'best', 'https://cdn/muxed-1080.mp4'), null, 'a muxed stream is not an adaptive video-only track');
  assert.equal(pickMuxPair(streams.filter(s => s.muxFamily !== 'm4a-aac'), 'best'), null, 'Opus/WebM audio alone is not muxable');
  assert.equal(pickMuxPair(streams.filter(s => s.kind !== 'video'), 'best'), null, 'audio-only cannot form a pair');
  assert.equal(pickMuxPair([], 'best'), null);
});

await test('officialYouTubeEmbedUrl builds the no-cookie YouTube embed fallback', () => {
  assert.equal(officialYouTubeEmbedUrl('dQw4w9WgXcQ'), 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&playsinline=1');
  assert.equal(officialYouTubeEmbedUrl('a/b?c&d'), 'https://www.youtube-nocookie.com/embed/a%2Fb%3Fc%26d?rel=0&playsinline=1');
});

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

function mockArroxyHttp(handler) {
  const calls = [];
  globalThis.window = {
    ...makeWindow(),
    NovaNative: {
      searchYouTubeNative(payload, mode) {
        const parsed = JSON.parse(payload);
        calls.push({ mode, payload: parsed });
        if (mode !== 'arroxy_http') return JSON.stringify({ ok: false, error: 'unexpected bridge mode' });
        const result = handler(parsed, calls.length);
        return typeof result === 'string' ? result : JSON.stringify(result);
      },
    },
  };
  return calls;
}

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

await test('runtime: refreshYtInnerTubeClients adopts only direct-URL probes, persists, dedupes and honours the 24h TTL', async () => {
  // Let any deferred refresh timers from earlier no-bridge tests drain first.
  await new Promise(r => setTimeout(r, 25));
  globalThis.window = makeWindow();
  resetYtStore();
  const baseNow = Date.now();
  const probes = [];
  let allowIos = true;
  let allowAndroid = false;
  let storeHtml = 'YouTube app 21.07.9 and 21.10.5 and 21.03.1';
  const calls = mockArroxyHttp(payload => {
    if (payload.url.includes('itunes.apple.com/lookup')) {
      return { ok: true, status: 200, body: JSON.stringify({ results: [{ trackId: 544007664, version: '21.02.3' }] }), contentType: 'application/json' };
    }
    if (payload.url.includes('play.google.com/store/apps/details')) {
      return { ok: true, status: 200, body: storeHtml, contentType: 'text/html' };
    }
    if (payload.url.includes('/youtubei/v1/player')) {
      const body = JSON.parse(payload.body);
      const client = body.context.client;
      probes.push({ name: client.clientName, version: client.clientVersion });
      const allow = client.clientName === 'IOS' ? allowIos : allowAndroid;
      const response = allow
        ? { playabilityStatus: { status: 'OK' }, streamingData: { formats: [{ itag: 18, url: videoUrl(18), mimeType: 'video/mp4' }], adaptiveFormats: [] } }
        : { playabilityStatus: { status: 'LOGIN_REQUIRED', reason: "Sign in to confirm you're not a bot" } };
      return { ok: true, status: 200, body: JSON.stringify(response), contentType: 'application/json' };
    }
    return { ok: false, status: 0, error: `unexpected url ${payload.url}` };
  });

  const first = await refreshYtInnerTubeClients({ force: true, now: baseNow });
  assert.equal(first.refreshed, true);
  assert.equal(first.reason, undefined);
  assert.deepEqual(probes, [
    { name: 'IOS', version: '21.02.3' },
    { name: 'ANDROID', version: '21.10.5' },
  ], 'probes latest iOS store version and highest Play Store token');
  assert.deepEqual(first.clients.map(c => c.label), ['IOS 21.02.3', 'ANDROID 21.08.38', 'ANDROID 21.03.36'], 'only the direct-URL IOS probe is adopted; duplicate IOS is deduped against the defaults');
  assert.equal(calls.filter(c => c.payload.url.includes('play.google.com')).length, 1);

  const storedAfterFirst = readYtStore();
  assert.deepEqual(storedAfterFirst.clients.map(c => c.label), ['IOS 21.02.3', 'ANDROID 21.08.38', 'ANDROID 21.03.36']);
  assert.equal(storedAfterFirst.fetchedAt, new Date(baseNow).toISOString());
  assert.equal(storedAfterFirst.lastAttemptAt, new Date(baseNow).toISOString());
  assert.equal(storedAfterFirst.source, 'itunes:play:');
  assert.deepEqual(getYtInnerTubeClients().map(c => c.label), ['IOS 21.02.3', 'ANDROID 21.08.38', 'ANDROID 21.03.36']);

  // Within 24h the persisted record is reused without any bridge/store traffic.
  const callCountAfterFirst = calls.length;
  const ttlNow = baseNow + 23 * 3600 * 1000;
  const fresh = await refreshYtInnerTubeClients({ now: ttlNow });
  assert.equal(fresh.refreshed, false);
  assert.equal(fresh.reason, 'fresh');
  assert.equal(calls.length, callCountAfterFirst, 'TTL hit must not query stores or probes');
  assert.deepEqual(fresh.clients.map(c => c.label), ['IOS 21.02.3', 'ANDROID 21.08.38', 'ANDROID 21.03.36']);

  // After 24h it retries; gated probes adopt nothing but keep the verified chain and refresh lastAttemptAt only.
  allowIos = false;
  allowAndroid = false;
  storeHtml = 'no version tokens here';
  const expiredNow = baseNow + 24 * 3600 * 1000 + 5000;
  const retry = await refreshYtInnerTubeClients({ now: expiredNow });
  assert.equal(retry.refreshed, false);
  assert.equal(retry.reason, 'no-verified-updates');
  assert.deepEqual(retry.clients.map(c => c.label), ['IOS 21.02.3', 'ANDROID 21.08.38', 'ANDROID 21.03.36']);
  assert.deepEqual(probes.slice(2), [{ name: 'IOS', version: '21.02.3' }], 'discovery probes the iOS candidate again after TTL expiry; no Play Store token means no Android probe');
  const storedAfterRetry = readYtStore();
  assert.equal(storedAfterRetry.fetchedAt, new Date(baseNow).toISOString(), 'fetchedAt is preserved when nothing new is verified');
  assert.equal(storedAfterRetry.lastAttemptAt, new Date(expiredNow).toISOString(), 'lastAttemptAt advances to throttle the next TTL window');
  assert.equal(storedAfterRetry.source, 'itunes:play:');
  assert.deepEqual(storedAfterRetry.clients.map(c => c.label), ['IOS 21.02.3', 'ANDROID 21.08.38', 'ANDROID 21.03.36']);
  assert.equal(calls.filter(c => c.payload.url.includes('/youtubei/v1/player')).length, 3, 'two probes on the first run plus one gated retry probe');
});

await test('runtime: getYtInnerTubeClients sanitizes persisted records, dedupes and falls back to defaults', async () => {
  globalThis.window = makeWindow();
  const goodAndroid = buildYtInnerTubeClient('ANDROID', '21.08.38');
  const goodIos = buildYtInnerTubeClient('IOS', '21.02.3');
  const sevenAndroids = Array.from({ length: 7 }, (_, i) => buildYtInnerTubeClient('ANDROID', `21.08.${i + 1}`));

  store.set(YT_CLIENTS_KEY, JSON.stringify({
    clients: [
      goodAndroid,
      { ...goodAndroid }, // duplicate
      { ...goodAndroid, clientVersion: '21.8' }, // malformed version
      { ...goodAndroid, label: 'Android 21.08.38' }, // label mismatch
      { ...goodIos, userAgent: 'spoofed-agent' }, // UA mismatch
      { ...goodIos, clientId: '1' }, // clientId mismatch
      { ...goodIos, clientName: 'WEB' }, // disallowed clientName
      { ...goodIos, extra: [] }, // extra must be an object, not an array
      null,
      'garbage',
      goodIos,
    ],
  }));
  assert.deepEqual(getYtInnerTubeClients().map(c => c.label), ['ANDROID 21.08.38', 'IOS 21.02.3']);

  store.set(YT_CLIENTS_KEY, JSON.stringify({ clients: sevenAndroids }));
  const capped = getYtInnerTubeClients();
  assert.equal(capped.length, 6, 'persisted chain is capped at six clients');
  assert.deepEqual(capped.map(c => c.label), ['ANDROID 21.08.1', 'ANDROID 21.08.2', 'ANDROID 21.08.3', 'ANDROID 21.08.4', 'ANDROID 21.08.5', 'ANDROID 21.08.6']);

  store.set(YT_CLIENTS_KEY, JSON.stringify({ clients: [{ clientName: 'ANDROID', clientVersion: 'bad', label: 'x' }] }));
  assert.deepEqual(getYtInnerTubeClients().map(c => c.label), DEFAULT_YT_INNERTUBE_CLIENTS.map(c => c.label), 'invalid stored clients fall back to the default chain');
  resetYtStore();
  assert.equal(getYtInnerTubeClients().length, 3, 'cleared store falls back to the default chain');
});

await test('runtime: official embed fallback propagates through gated, cipher-only, empty and connection-failure branches', async () => {
  const watchUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  const embed = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&playsinline=1';
  assert.equal(officialYouTubeEmbedUrl('dQw4w9WgXcQ'), embed);
  const gated = { playabilityStatus: { status: 'LOGIN_REQUIRED', reason: "Sign in to confirm you're not a bot" } };
  const cipher = {
    playabilityStatus: { status: 'OK' },
    streamingData: { formats: [{ itag: 18, signatureCipher: 's=abc&sp=sig&url=https%3A%2F%2Fexample.invalid', mimeType: 'video/mp4', qualityLabel: '360p' }], adaptiveFormats: [] },
  };
  const empty = { playabilityStatus: { status: 'OK' }, streamingData: { formats: [], adaptiveFormats: [] } };

  mockBridge([gated, gated, gated]);
  let res = await resolveMediaInApp(watchUrl, 'not-a-url', 'best');
  assert.equal(res.ok, false);
  assert.equal(res.youtubeGated, true);
  assert.equal(res.officialEmbedUrl, embed);
  assert.ok(res.note.includes("YouTube's official embedded player"));
  assert.ok(res.note.includes('does not bypass sign-in or anti-bot checks'));
  assert.ok(res.note.includes('Enter a valid http(s)'), 'later endpoint failure note must stay attached');
  assert.equal(res.streams.length, 0);

  mockBridge([cipher, cipher, cipher]);
  res = await resolveMediaInApp(watchUrl, 'not-a-url', 'best');
  assert.equal(res.ok, false);
  assert.equal(res.youtubeGated, undefined);
  assert.equal(res.officialEmbedUrl, embed);
  assert.ok(res.note.includes('does not decrypt stream signatures'));
  assert.ok(res.note.includes("YouTube's official embedded player"));
  assert.ok(res.note.includes('Enter a valid http(s)'));

  mockBridge([empty, empty, empty]);
  res = await resolveMediaInApp(watchUrl, 'https://api.cobalt.tools', 'best');
  assert.equal(res.ok, false);
  assert.equal(res.youtubeGated, undefined);
  assert.equal(res.officialEmbedUrl, embed);
  assert.ok(res.note.includes('no playable formats for this video'));
  assert.ok(res.note.includes("YouTube's official embedded player"));
  assert.ok(res.note.includes('unreachable'), 'Cobalt failure note must stay attached after the empty-format note');

  mockBridge(['{"ok":false,"status":0,"error":"offline"}', '{"ok":false,"status":0,"error":"offline"}', '{"ok":false,"status":0,"error":"offline"}']);
  res = await resolveMediaInApp(watchUrl, 'not-a-url', 'best');
  assert.equal(res.ok, false);
  assert.equal(res.officialEmbedUrl, undefined, 'no embed is offered when no YouTube player response was received');
  assert.ok(res.note.includes('YouTube player request failed on every native client'));

  globalThis.window = makeWindow();
});

await test('runtime: adaptive InnerTube streams carry mux families and feed pickMuxPair + startNativeMux end-to-end', async () => {
  mockBridge([{
    playabilityStatus: { status: 'OK' },
    streamingData: {
      formats: [],
      adaptiveFormats: [
        { itag: 399, url: videoUrl(399), mimeType: 'video/mp4; codecs="av01.0.08M.08"', qualityLabel: '2160p', bitrate: 900000 },
        { itag: 137, url: videoUrl(137), mimeType: 'video/mp4; codecs="avc1.640028"', qualityLabel: '1080p', bitrate: 2000000 },
        { itag: 136, url: videoUrl(136), mimeType: 'video/mp4; codecs="avc1.4d401f"', qualityLabel: '720p', bitrate: 1000000 },
        { itag: 247, url: videoUrl(247), mimeType: 'video/webm; codecs="vp9"', qualityLabel: '1440p', bitrate: 1500000 },
        { itag: 251, url: videoUrl(251), mimeType: 'audio/webm; codecs="opus"', bitrate: 150000 },
        { itag: 140, url: videoUrl(140), mimeType: 'audio/mp4; codecs="mp4a.40.2"', bitrate: 128000 },
        { itag: 139, url: videoUrl(139), mimeType: 'audio/mp4; codecs="mp4a.40.2"', bitrate: 48000 },
      ],
    },
  }]);
  const res = await resolveMediaInApp('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'not-a-url', 'best');
  assert.equal(res.ok, true);
  assert.equal(res.officialEmbedUrl, undefined);
  const byUrl = new Map(res.streams.map(s => [s.url, s]));
  assert.equal(byUrl.get(videoUrl(137)).muxFamily, 'mp4-avc');
  assert.equal(byUrl.get(videoUrl(399)).muxFamily, 'other');
  assert.equal(byUrl.get(videoUrl(247)).muxFamily, 'webm-vp9');
  assert.equal(byUrl.get(videoUrl(140)).muxFamily, 'm4a-aac');
  assert.equal(byUrl.get(videoUrl(251)).muxFamily, 'webm-opus');
  assert.ok(byUrl.get(videoUrl(137)).videoOnly);
  assert.equal(byUrl.get(videoUrl(140)).videoOnly, undefined);

  const pair = pickMuxPair(res.streams, 'best');
  assert.equal(pair?.video.url, videoUrl(137), 'H.264 1080p chosen over the 720p AVC track (AV1/VP9 tracks are ineligible)');
  assert.equal(pair?.audio.url, videoUrl(140), 'highest-bitrate AAC audio chosen over Opus');
  assert.equal(pickMuxPair(res.streams, 'best', videoUrl(247)), null, 'WebM/VP9 video cannot be muxed');

  const bridgeCalls = [];
  const bridge = {
    downloadMediaToDeviceNative(payload, filename, mode) {
      bridgeCalls.push({ payload: JSON.parse(payload), filename, mode });
      return JSON.stringify({ ok: true, message: 'Mux queued' });
    },
  };
  const started = helpers.startNativeMux(bridge, pair, 'Lecture 1', 'player');
  assert.equal(started.ok, true);
  assert.equal(started.mode, 'mux-player');
  assert.equal(started.finalName, 'Lecture 1.mp4');
  assert.equal(started.message, 'Mux queued');
  assert.deepEqual(bridgeCalls, [{
    payload: { videoUrl: videoUrl(137), audioUrl: videoUrl(140) },
    filename: 'Lecture 1.mp4',
    mode: 'mux-player',
  }]);
  const downloads = helpers.startNativeMux(bridge, pair, 'lecture.webm', 'downloads');
  assert.equal(downloads.mode, 'mux-mp4');
  assert.equal(downloads.finalName, 'lecture.mp4');
  assert.equal(bridgeCalls[1].mode, 'mux-mp4');
  assert.equal(bridgeCalls[1].filename, 'lecture.mp4');

  // Drain the deferred InnerTube refresh timer under a no-bridge window.
  globalThis.window = makeWindow();
  await new Promise(r => setTimeout(r, 25));
});

fs.rmSync(tmpDir, { recursive: true, force: true });

console.log(`\nArroxy resolver smoke: ${passed} passed, ${failures.length} failed`);
if (failures.length > 0) process.exit(1);
