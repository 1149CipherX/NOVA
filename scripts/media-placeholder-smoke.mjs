// Missing-media placeholder matching: content hashes + metadata fingerprints that let a
// re-added file reclaim its original track id (and with it likes, playlists, positions, stats).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import crypto from 'node:crypto';
import esbuild from 'esbuild';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-media-placeholder-'));
const outfile = path.join(tmp, 'mediaPlaceholders.mjs');
await esbuild.build({ entryPoints: ['src/lib/mediaPlaceholders.ts'], bundle: true, platform: 'node', format: 'esm', outfile });
const M = await import(pathToFileURL(outfile).href);

const failures = [];
let passed = 0;
const test = async (name, fn) => {
  try { await fn(); passed++; console.log('PASS ' + name); }
  catch (e) { failures.push(name); console.error('FAIL ' + name + ' :: ' + (e?.message ?? e)); }
};

const sha = (text) => crypto.createHash('sha256').update(text).digest('hex');
const fp = (over = {}) => M.buildMediaFingerprint({
  fileName: 'Suno.mp3', kind: 'audio', size: 4096, mime: 'audio/mpeg', ...over,
});
const placeholder = (id, over = {}, extra = {}) => ({
  id,
  fingerprint: fp(over),
  missingSince: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  ...extra,
});

await test('full-content SHA-256 wins even if stored size metadata drifted', () => {
  const hash = sha('same bytes');
  const a = fp({ sha256: hash, sha256Scope: 'full' });
  const b = fp({ size: 9999, sha256: hash, sha256Scope: 'full' });
  const res = M.scoreMediaMatch(a, b);
  assert.equal(res.score, 100);
  assert.equal(res.reason, 'content-hash');
  assert.equal(res.definitive, true);
});

await test('composite hash matches large files definitively but scores below a full hash', () => {
  const hash = sha('composite');
  const res = M.scoreMediaMatch(
    fp({ sha256: hash, sha256Scope: 'composite' }),
    fp({ sha256: hash, sha256Scope: 'composite', lastModified: 123 }),
  );
  assert.equal(res.score, 94);
  assert.equal(res.reason, 'composite-hash');
  assert.equal(res.definitive, true);
});

await test('different hashes never override a size mismatch', () => {
  const res = M.scoreMediaMatch(fp({ sha256: sha('a') }), fp({ size: 5000, sha256: sha('b') }));
  assert.equal(res.score, 0);
  assert.equal(res.reason, 'size-mismatch');
});

await test('older backups without a hash still match on name + MIME + size', () => {
  const res = M.scoreMediaMatch(placeholder('old').fingerprint, fp());
  assert.equal(res.score, 90);
  assert.equal(res.reason, 'file-name+mime');
  assert.equal(res.definitive, false);
});

await test('normalised base name + MIME + size links renamed separators/case', () => {
  const res = M.scoreMediaMatch(
    fp({ fileName: 'Track_01.mp3', mime: 'audio/mpeg' }),
    fp({ fileName: 'track 01.mp3', mime: 'audio/mpeg' }),
  );
  // "track01" === "track01" once separators are removed; file names differ.
  assert.equal(res.score, 82);
  assert.equal(res.reason, 'base-name+mime');
});

await test('base name alone still clears the threshold', () => {
  const res = M.scoreMediaMatch(fp({ fileName: 'Track_01.mp3', mime: 'audio/mpeg' }), fp({ fileName: 'track 01.mp3', mime: '' }));
  assert.equal(res.score, 78);
  assert.equal(res.reason, 'base-name');
});

await test('same MIME + size but unrelated name stays below threshold', () => {
  const res = M.scoreMediaMatch(fp({ fileName: 'alpha.mp3' }), fp({ fileName: 'omega.mp3' }));
  assert.equal(res.score, 62);
  assert.ok(res.score < M.MEDIA_PLACEHOLDER_MATCH_THRESHOLD);
});

await test('audio vs video is a hard mismatch', () => {
  const res = M.scoreMediaMatch(fp({ kind: 'audio' }), fp({ kind: 'video' }));
  assert.equal(res.score, 0);
  assert.equal(res.reason, 'kind-mismatch');
});

await test('matching File.lastModified only reinforces an existing metadata match', () => {
  const withoutTs = M.scoreMediaMatch(fp({ fileName: 'mix.m4a', mime: '' }), fp({ fileName: 'mix.m4a', mime: 'audio/mp4' }));
  const withTs = M.scoreMediaMatch(
    fp({ fileName: 'mix.m4a', mime: '', lastModified: 1733000000000 }),
    fp({ fileName: 'mix.m4a', mime: 'audio/mp4', lastModified: 1733000000000 }),
  );
  assert.equal(withoutTs.score, 86);
  assert.equal(withTs.score, 90);
  assert.match(withTs.reason, /\+timestamp$/);
});

await test('two unrelated tracks with matching timestamps are not linked', () => {
  const res = M.scoreMediaMatch(
    fp({ fileName: 'intro.mp3', lastModified: 5 }),
    fp({ fileName: 'outro.mp3', lastModified: 5 }),
  );
  assert.equal(res.score, 62, 'timestamp must not promote an unrelated name');
});

await test('chooseMediaPlaceholder prefers the content-hash match over higher-scoring metadata', () => {
  const pool = [
    placeholder('by-name', { fileName: 'Suno.mp3', mime: 'audio/mpeg' }),
    placeholder('by-hash', { fileName: 'Unknown_download.mp3', sha256: sha('bytes'), sha256Scope: 'full' }),
  ];
  const incoming = fp({ fileName: 'Suno.mp3', sha256: sha('bytes'), sha256Scope: 'full' });
  const match = M.chooseMediaPlaceholder(pool, incoming);
  assert.ok(match);
  assert.equal(match.placeholder.id, 'by-hash');
  assert.equal(match.reason, 'content-hash');
});

await test('chooseMediaPlaceholder returns the deterministic oldest placeholder on ties', () => {
  const pool = [
    placeholder('newer', {}, { missingSince: '2026-12-10T00:00:00.000Z' }),
    placeholder('older', {}, { missingSince: '2026-11-01T00:00:00.000Z' }),
  ];
  const match = M.chooseMediaPlaceholder(pool, fp());
  assert.equal(match?.placeholder.id, 'older');
});

await test('chooseMediaPlaceholder honours excluded ids and returns null with no candidate', () => {
  const pool = [placeholder('only')];
  assert.equal(M.chooseMediaPlaceholder(pool, fp(), { excludeIds: new Set(['only']) }), null);
  assert.equal(M.chooseMediaPlaceholder(pool, fp({ fileName: 'other.mp3' })), null);
  assert.equal(M.chooseMediaPlaceholder([], fp()), null);
});

await test('re-add flow: fresh upload reclaims the restored placeholder id (likes/playlists stay keyed)', () => {
  const placeholders = [placeholder('restored-id-7', { sha256: sha('song-bytes'), sha256Scope: 'full' }, { clipIncluded: false })];
  const incoming = fp({ fileName: 'song-bytes.mp3', sha256: sha('song-bytes'), sha256Scope: 'full' });
  const match = M.chooseMediaPlaceholder(placeholders, incoming);
  assert.equal(match?.placeholder.id, 'restored-id-7');
  // A genuinely different file is not allowed to hijack the placeholder.
  const other = fp({ fileName: 'song-bytes.mp3', sha256: sha('different-bytes'), sha256Scope: 'full' });
  assert.equal(M.chooseMediaPlaceholder(placeholders, other), null);
});

await test('sanitizeMediaPlaceholders keeps valid records and drops malformed or duplicate ones', () => {
  const clean = M.sanitizeMediaPlaceholders([
    placeholder('keep'),
    placeholder('keep'),
    { id: '', fingerprint: { size: 1 } },
    { id: 'bad-hash', fingerprint: { size: 10, fileName: 'a.mp3', sha256: 'zzzz' } },
    { id: 'bad-size', fingerprint: { size: '10' } },
    { id: 'no-fp' },
    null,
  ]);
  assert.equal(clean.length, 2);
  assert.deepEqual(clean.map(c => c.id), ['keep', 'bad-hash']);
  assert.equal(clean[0].fingerprint.baseName, 'suno');
  // The malformed hash is dropped while the metadata fingerprint survives, so an older
  // backup without content hashes still yields a usable placeholder.
  assert.equal(clean[1].fingerprint.sha256, undefined);
  assert.equal(clean[1].fingerprint.fileName, 'a.mp3');
});

await test('hashMediaBlob computes a full SHA-256 matching Node crypto for small files', async () => {
  const bytes = Buffer.from('NOVA offline media placeholder test payload '.repeat(64));
  const res = await M.hashMediaBlob(new Blob([bytes], { type: 'audio/mpeg' }));
  assert.ok(res);
  assert.equal(res.scope, 'full');
  assert.equal(res.sha256, crypto.createHash('sha256').update(bytes).digest('hex'));
});

await test('hashMediaBlob switches to a composite hash above the full-hash cap', async () => {
  const big = new Uint8Array(M.MEDIA_FULL_HASH_LIMIT_BYTES + 1024);
  big[0] = 7; big[big.length - 1] = 9;
  const a = await M.hashMediaBlob(new Blob([big], { type: 'video/mp4' }));
  assert.ok(a);
  assert.equal(a.scope, 'composite');
  assert.match(a.sha256, /^[a-f0-9]{64}$/);
  const b = await M.hashMediaBlob(new Blob([big], { type: 'video/mp4' }));
  assert.equal(a.sha256, b.sha256, 'composite hash must be deterministic');
  big[big.length - 1] = 10;
  const c = await M.hashMediaBlob(new Blob([big], { type: 'video/mp4' }));
  assert.notEqual(a.sha256, c.sha256, 'tail change must alter the composite hash');
});

await test('empty metadata still produces a usable base name for unicode file names', () => {
  const f = M.buildMediaFingerprint({ fileName: 'سورہ — ملک.MP3', kind: 'audio', size: 12, mime: 'audio/mpeg; charset=x' });
  assert.equal(f.fileName, 'سورہ — ملک.mp3');
  assert.equal(f.mime, 'audio/mpeg');
  assert.equal(f.baseName, M.mediaBaseName('سورہملک'));
});

fs.rmSync(tmp, { recursive: true, force: true });
if (failures.length) {
  console.error(`Media placeholder smoke tests FAILED (${failures.length}): ${failures.join(', ')}`);
  process.exit(1);
}
console.log(`Media placeholder smoke tests passed (${passed} checks: SHA-256 + metadata matching, thresholds, timestamps, sanitisation, hashing).`);
