/**
 * Missing-media placeholders.
 *
 * A backup carries the Media Player *metadata* (and, for small clips, the audio itself).
 * Large songs/videos are deliberately skipped by the backup size caps, so after a restore
 * the library still lists them but the blob is gone. Those entries are tracked here as
 * "placeholders" holding a fingerprint of the original file. When the user re-adds a file
 * that matches a placeholder, NOVA reuses the placeholder's original track id so every
 * id-based relationship (likes, playlist membership, playback position, play counts,
 * recaps, thumbnails) stays attached instead of restarting from zero.
 *
 * Matching is conservative and deterministic. Signals, strongest first:
 *   1. full-content SHA-256 (identical bytes)
 *   2. composite SHA-256 (size + head + tail, used above the full-hash memory cap)
 *   3. file name + MIME + exact size
 *   4. normalised base name + MIME + exact size
 *   5. MIME + exact size (compact tags like "track01" renamed by a download manager)
 * A reliable file timestamp (`File.lastModified`) only breaks ties. Size and kind are hard
 * gates, so a different-length file is never swapped in. Backups written before this
 * feature existed simply have no hashes and match on the metadata tiers instead.
 */

export const MEDIA_PLACEHOLDER_MATCH_THRESHOLD = 75;
/** Files up to this size are hashed in full; larger ones use a size + head + tail composite. */
export const MEDIA_FULL_HASH_LIMIT_BYTES = 64 * 1024 * 1024;
const COMPOSITE_SLICE_BYTES = 4 * 1024 * 1024;
const MAX_PLACEHOLDERS = 4000;

export type MediaHashScope = 'full' | 'composite';

export interface MediaFingerprint {
  kind: 'audio' | 'video';
  /** Original file name with extension, lower-cased and NFC-normalised. */
  fileName: string;
  /** File name without extension, reduced to letters/digits so "01 - Suno.mp3" ~ "suno". */
  baseName: string;
  size: number;
  mime: string;
  /** `File.lastModified` when the source exposed a trustworthy value. */
  lastModified?: number;
  sha256?: string;
  sha256Scope?: MediaHashScope;
}

export interface MediaPlaceholderRecord {
  /** The original track id that *must* be reused on re-upload. */
  id: string;
  fingerprint: MediaFingerprint;
  missingSince: string;
  updatedAt: string;
  /** True when this backup actually carried the audio blob. */
  clipIncluded?: boolean;
  source?: 'backup' | 'detected';
}

export interface MediaMatchCandidate {
  placeholder: MediaPlaceholderRecord;
  score: number;
  reason: string;
  definitive: boolean;
}

export interface MediaMatchInput {
  fileName: string;
  kind: 'audio' | 'video';
  size: number;
  mime: string;
  lastModified?: number;
  sha256?: string;
  sha256Scope?: MediaHashScope;
}

export function normalizeMediaFileName(name: string): string {
  return String(name || '')
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/[\\/]+/g, ' ')
    .slice(0, 220);
}

export function mediaBaseName(name: string): string {
  const noExt = String(name || '').replace(/\.[a-z0-9]{1,8}$/i, '');
  return noExt
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '')
    .slice(0, 120);
}

export function normalizeMediaMime(mime: string): string {
  return String(mime || '').split(';')[0].trim().toLowerCase();
}

export function buildMediaFingerprint(input: MediaMatchInput): MediaFingerprint {
  const fileName = normalizeMediaFileName(input.fileName);
  const mime = normalizeMediaMime(input.mime);
  const fingerprint: MediaFingerprint = {
    kind: input.kind,
    fileName,
    baseName: mediaBaseName(fileName) || mediaBaseName(input.fileName),
    size: Number.isFinite(input.size) && input.size > 0 ? Math.round(input.size) : 0,
    mime,
  };
  if (Number.isFinite(input.lastModified) && (input.lastModified ?? 0) > 0) {
    fingerprint.lastModified = Math.round(input.lastModified as number);
  }
  if (input.sha256) {
    fingerprint.sha256 = input.sha256.toLowerCase();
    fingerprint.sha256Scope = input.sha256Scope === 'composite' ? 'composite' : 'full';
  }
  return fingerprint;
}

function hexDigest(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let out = '';
  for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
  return out;
}

/**
 * Content hash used for exact re-upload matching. Returns `null` when Web Crypto is
 * unavailable so callers silently fall back to the metadata tiers.
 */
export async function hashMediaBlob(blob: Blob): Promise<{ sha256: string; scope: MediaHashScope } | null> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle || typeof blob?.arrayBuffer !== 'function') return null;
  try {
    if (blob.size <= MEDIA_FULL_HASH_LIMIT_BYTES) {
      const digest = await subtle.digest('SHA-256', await blob.arrayBuffer());
      return { sha256: hexDigest(digest), scope: 'full' };
    }
    const head = new Uint8Array(await blob.slice(0, COMPOSITE_SLICE_BYTES).arrayBuffer());
    const tail = new Uint8Array(await blob.slice(Math.max(0, blob.size - COMPOSITE_SLICE_BYTES)).arrayBuffer());
    const tag = new TextEncoder().encode(`nova-composite:${blob.size}:${normalizeMediaMime(blob.type)}`);
    const merged = new Uint8Array(tag.length + head.length + tail.length);
    merged.set(tag, 0);
    merged.set(head, tag.length);
    merged.set(tail, tag.length + head.length);
    const digest = await subtle.digest('SHA-256', merged);
    return { sha256: hexDigest(digest), scope: 'composite' };
  } catch {
    return null;
  }
}

/** Scores a stored placeholder fingerprint against an incoming file fingerprint. */
export function scoreMediaMatch(a: MediaFingerprint, b: MediaFingerprint): { score: number; reason: string; definitive: boolean } {
  if (a.sha256 && b.sha256 && a.sha256 === b.sha256) {
    const bothFull = a.sha256Scope !== 'composite' && b.sha256Scope !== 'composite';
    return { score: bothFull ? 100 : 94, reason: bothFull ? 'content-hash' : 'composite-hash', definitive: true };
  }
  if (a.size !== b.size || !a.size) return { score: 0, reason: 'size-mismatch', definitive: false };
  if (a.kind !== b.kind) return { score: 0, reason: 'kind-mismatch', definitive: false };

  const sameFile = !!a.fileName && a.fileName === b.fileName;
  const sameBase = !!a.baseName && a.baseName === b.baseName;
  const sameMime = !!a.mime && a.mime === b.mime;

  let score: number;
  let reason: string;
  if (sameFile && sameMime) { score = 90; reason = 'file-name+mime'; }
  else if (sameFile) { score = 86; reason = 'file-name'; }
  else if (sameBase && sameMime) { score = 82; reason = 'base-name+mime'; }
  else if (sameBase) { score = 78; reason = 'base-name'; }
  else if (sameMime) { score = 62; reason = 'size+mime'; }
  else { score = 52; reason = 'size'; }

  // A trustworthy timestamp only reinforces an existing metadata match.
  if (score >= MEDIA_PLACEHOLDER_MATCH_THRESHOLD && a.lastModified && b.lastModified && a.lastModified === b.lastModified) {
    score += 4;
    reason += '+timestamp';
  }
  return { score, reason, definitive: false };
}

function placeholderOrder(a: MediaPlaceholderRecord, b: MediaPlaceholderRecord): number {
  if (a.missingSince !== b.missingSince) return a.missingSince < b.missingSince ? -1 : 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * Picks the single best placeholder for an incoming file. Returns `null` when nothing clears
 * the threshold so the caller can add the file as a brand-new track instead of misfiling it.
 */
export function chooseMediaPlaceholder(
  placeholders: MediaPlaceholderRecord[],
  fingerprint: MediaFingerprint,
  options?: { threshold?: number; excludeIds?: Set<string> },
): MediaMatchCandidate | null {
  const threshold = options?.threshold ?? MEDIA_PLACEHOLDER_MATCH_THRESHOLD;
  const pool = [...(Array.isArray(placeholders) ? placeholders : [])].sort(placeholderOrder);
  let best: MediaMatchCandidate | null = null;
  for (const placeholder of pool) {
    if (!placeholder?.id || !placeholder.fingerprint) continue;
    if (options?.excludeIds?.has(placeholder.id)) continue;
    const result = scoreMediaMatch(placeholder.fingerprint, fingerprint);
    if (result.score < threshold) continue;
    if (
      !best
      || result.score > best.score
      || (result.score === best.score && result.definitive && !best.definitive)
    ) {
      best = { placeholder, score: result.score, reason: result.reason, definitive: result.definitive };
    }
  }
  return best;
}

/** Defensive reader: placeholders come back from editable backup JSON, so validate hard. */
export function sanitizeMediaPlaceholders(raw: unknown): MediaPlaceholderRecord[] {
  if (!Array.isArray(raw)) return [];
  const out: MediaPlaceholderRecord[] = [];
  const seen = new Set<string>();
  for (const entry of raw.slice(0, MAX_PLACEHOLDERS)) {
    if (!entry || typeof entry !== 'object') continue;
    const rec = entry as Partial<MediaPlaceholderRecord>;
    const id = typeof rec.id === 'string' ? rec.id.trim() : '';
    if (!id || id.length > 64 || seen.has(id)) continue;
    const fpRaw = rec.fingerprint as Partial<MediaFingerprint> | undefined;
    if (!fpRaw || typeof fpRaw !== 'object') continue;
    const size = fpRaw.size;
    if (typeof size !== 'number' || !Number.isFinite(size) || size < 0) continue;
    const kind = fpRaw.kind === 'video' ? 'video' : 'audio';
    const fingerprint = buildMediaFingerprint({
      fileName: typeof fpRaw.fileName === 'string' ? fpRaw.fileName : '',
      kind,
      size,
      mime: typeof fpRaw.mime === 'string' ? fpRaw.mime : '',
      lastModified: typeof fpRaw.lastModified === 'number' && Number.isFinite(fpRaw.lastModified) ? fpRaw.lastModified : undefined,
      sha256: typeof fpRaw.sha256 === 'string' && /^[a-f0-9]{64}$/i.test(fpRaw.sha256) ? fpRaw.sha256 : undefined,
      sha256Scope: fpRaw.sha256Scope === 'composite' ? 'composite' : 'full',
    });
    if (!fingerprint.fileName && !fingerprint.size) continue;
    const iso = (v: unknown, fallback: string) => {
      const s = typeof v === 'string' ? v : '';
      return s && !Number.isNaN(Date.parse(s)) ? s : fallback;
    };
    const now = new Date().toISOString();
    out.push({
      id,
      fingerprint,
      missingSince: iso(rec.missingSince, now),
      updatedAt: iso(rec.updatedAt, now),
      ...(rec.clipIncluded === true ? { clipIncluded: true } : {}),
      ...(rec.source === 'backup' || rec.source === 'detected' ? { source: rec.source } : {}),
    });
    seen.add(id);
  }
  return out;
}

/** Human-readable explanation for the Media Player "missing media" card. */
export function describeMatchReason(reason: string): string {
  switch (reason) {
    case 'content-hash': return 'identical file content (SHA-256)';
    case 'composite-hash': return 'identical sampled content (size + head + tail SHA-256)';
    case 'file-name+mime': return 'same file name, type and size';
    case 'file-name': return 'same file name and size';
    case 'base-name+mime': return 'same base name, type and size';
    case 'base-name': return 'same base name and size';
    case 'size+mime': return 'same type and exact size';
    default: return 'same size';
  }
}
