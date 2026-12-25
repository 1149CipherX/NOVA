import { getSettings } from './storage';
import { copyToClipboardNative, detectAndroidCapabilities, triggerNativeHaptic } from './androidBridge';
import { trackInterestSignal } from './interestEngine';
export { cn } from '@/utils/cn';

export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
export const dayKey = (d = new Date()) => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
export const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); };

/** Start of the current week (Sunday 00:00) as a key. */
export const weekKey = () => {
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay());
  return dayKey(d);
};

export function fmtClock(sec: number): string {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
export function fmtBytes(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(2)} MB`;
}
const SUPER_DIGITS: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};
const toSuperscript = (n: number) => String(n).split('').map(c => SUPER_DIGITS[c] ?? c).join('');

export function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const a = Math.abs(n);
  if (a >= 1e18) {
    let exp = Math.floor(Math.log10(a));
    let mant = n / Math.pow(10, exp);
    if (Math.abs(mant) >= 9.995) {
      exp += 1;
      mant /= 10;
    }
    return `${mant.toFixed(2)}×10${toSuperscript(exp)}`;
  }
  if (a >= 1e15) return (n / 1e15).toFixed(2) + 'Qa';
  if (a >= 1e12) return (n / 1e12).toFixed(2) + 'T';
  if (a >= 1e9) return (n / 1e9).toFixed(2) + 'B';
  if (a >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (a >= 1e4) return (n / 1e3).toFixed(1) + 'K';
  if (a > 0 && a < 0.01) return n.toExponential(1);
  if (a < 100 && Math.abs(n - Math.round(n)) > 1e-6) return n.toFixed(2);
  return Math.round(n).toLocaleString();
}
export function timeAgo(iso: string): string {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
export function daysUntil(iso: string): number {
  const t = new Date(iso + 'T00:00:00').getTime();
  return Math.max(0, Math.ceil((t - Date.now()) / 86400000));
}

export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/** Deterministic PRNG (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function seededShuffle<T>(arr: T[], seed: number): T[] {
  const r = rng(seed); const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export const SAVE_AS_EVENT = 'nova:save-as';

export interface SaveAsRequestDetail {
  filename: string;
  blob: Blob;
  mime: string;
  isBackup?: boolean;
  replaceOlder?: boolean;
  onSaved?: (savedName: string) => void;
}

export interface WritableBackupHandle {
  name: string;
  createWritable: () => Promise<{ write: (data: Blob) => Promise<void>; close: () => Promise<void> }>;
  queryPermission?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<'granted' | 'denied' | 'prompt'>;
  requestPermission?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<'granted' | 'denied' | 'prompt'>;
}

const LINKED_BACKUP_HANDLE_KEY = 'nova_linked_backup_file_handle';

function openBackupHandleDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('nova_backup_handles_db', 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains('handles')) {
        req.result.createObjectStore('handles');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IDB unavailable'));
  });
}

export async function getLinkedBackupHandle(): Promise<WritableBackupHandle | null> {
  if (typeof indexedDB === 'undefined') return null;
  try {
    const db = await openBackupHandleDb();
    return await new Promise(resolve => {
      const tx = db.transaction('handles', 'readonly');
      const req = tx.objectStore('handles').get(LINKED_BACKUP_HANDLE_KEY);
      req.onsuccess = () => {
        const h = req.result as WritableBackupHandle | undefined;
        resolve(h && typeof h.createWritable === 'function' ? h : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveLinkedBackupHandle(handle: WritableBackupHandle | null): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  try {
    const db = await openBackupHandleDb();
    await new Promise<void>(resolve => {
      const tx = db.transaction('handles', 'readwrite');
      const store = tx.objectStore('handles');
      if (!handle) store.delete(LINKED_BACKUP_HANDLE_KEY);
      else store.put(handle, LINKED_BACKUP_HANDLE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch { /* IDB unavailable */ }
}

export async function writeBlobToLinkedBackupHandle(blob: Blob): Promise<{ ok: true; name: string } | { ok: false; reason: string }> {
  const handle = await getLinkedBackupHandle();
  if (!handle) return { ok: false, reason: 'No previous linked backup file handle saved.' };
  try {
    if (handle.queryPermission) {
      let perm = await handle.queryPermission({ mode: 'readwrite' });
      if (perm !== 'granted' && handle.requestPermission) {
        perm = await handle.requestPermission({ mode: 'readwrite' });
      }
      if (perm !== 'granted') return { ok: false, reason: 'Write permission was not granted for the linked backup file.' };
    }
    const writable = await handle.createWritable();
    await writable.write(blob);
    await writable.close();
    return { ok: true, name: handle.name || 'nova-latest-backup.json' };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'Unable to overwrite linked backup file.' };
  }
}

export async function clearLinkedBackupHandles(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  try {
    const db = await openBackupHandleDb();
    await new Promise<void>(resolve => {
      const tx = db.transaction('handles', 'readwrite');
      tx.objectStore('handles').delete(LINKED_BACKUP_HANDLE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch { /* IDB unavailable */ }
}

/** Removes filesystem-unsafe characters from user-edited download names. */
export function sanitizeDownloadFilename(name: string, fallback = 'nova-file'): string {
  const cleaned = name
    .replace(/[\\/:*?"<>|\u0000-\u001F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '');
  return cleaned || fallback;
}

/** Preserves the original extension if the user cleared it while renaming. */
export function normalizeSaveFilename(edited: string, original: string): string {
  const cleanEdited = sanitizeDownloadFilename(edited, original);
  const origDot = original.lastIndexOf('.');
  const origExt = origDot > 0 ? original.slice(origDot) : '';
  const hasExt = /\.[A-Za-z0-9]{1,8}$/.test(cleanEdited);
  return !hasExt && origExt ? `${cleanEdited}${origExt}` : cleanEdited;
}

/** Returns true if Chromium's native Save File Picker API is available. */
export function supportsSaveFilePicker(): boolean {
  return typeof window !== 'undefined'
    && typeof (window as unknown as { showSaveFilePicker?: unknown }).showSaveFilePicker === 'function';
}

/** Saves a Blob to a user-selected OS/device folder via File System Access API. */
export async function saveBlobToPicker(
  filename: string,
  blob: Blob,
  mime = 'application/octet-stream',
  opts?: { rememberAsBackup?: boolean },
): Promise<'saved' | 'cancelled' | 'unsupported'> {
  if (!supportsSaveFilePicker()) return 'unsupported';
  const safeName = sanitizeDownloadFilename(filename);
  const picker = (window as unknown as {
    showSaveFilePicker: (opts?: { suggestedName?: string; types?: { description?: string; accept: Record<string, string[]> }[] }) => Promise<WritableBackupHandle>;
  }).showSaveFilePicker;
  const dot = safeName.lastIndexOf('.');
  const ext = dot > 0 ? safeName.slice(dot).toLowerCase() : '';
  const cleanMime = (mime || blob.type || 'application/octet-stream').split(';')[0].trim();
  const types = ext && cleanMime.includes('/')
    ? [{ description: `${ext.slice(1).toUpperCase()} file`, accept: { [cleanMime]: [ext] } }]
    : undefined;
  try {
    const handle = await picker({ suggestedName: safeName, ...(types ? { types } : {}) });
    const writable = await handle.createWritable();
    await writable.write(blob);
    await writable.close();
    if (opts?.rememberAsBackup) {
      await saveLinkedBackupHandle(handle);
    }
    return 'saved';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
    if (err instanceof DOMException && err.name === 'SecurityError') return 'unsupported';
    return 'unsupported';
  }
}

/** Executes an immediate browser/WebView anchor download without opening the Save As dialog. */
export function triggerDirectDownload(filename: string, content: string | Blob, mime = 'text/plain') {
  const safeName = sanitizeDownloadFilename(filename);
  const blob = typeof content === 'string' ? new Blob([content], { type: mime }) : content;
  const nativeBridge = typeof window !== 'undefined'
    ? (window as unknown as {
      NovaNative?: {
        saveBase64File?: (name: string, mimeType: string, payload: string) => string;
        beginFileSave?: () => string;
        appendFileChunk?: (token: string, chunk: string) => boolean;
        finishFileSave?: (token: string, name: string, mimeType: string) => string;
      };
    }).NovaNative
    : undefined;
  if (nativeBridge?.saveBase64File && blob.size <= 50_000_000 && typeof FileReader !== 'undefined') {
    try {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const comma = reader.result.indexOf(',');
          const b64 = comma >= 0 ? reader.result.slice(comma + 1) : reader.result;
          try {
            if (b64.length > 262144 && nativeBridge.beginFileSave && nativeBridge.appendFileChunk && nativeBridge.finishFileSave) {
              const tok = nativeBridge.beginFileSave();
              for (let k = 0; k < b64.length; k += 262144) {
                nativeBridge.appendFileChunk(tok, b64.slice(k, k + 262144));
              }
              nativeBridge.finishFileSave(tok, safeName, mime);
            } else {
              nativeBridge.saveBase64File?.(safeName, mime, b64);
            }
            return;
          } catch { /* fallback below */ }
          const a = document.createElement('a');
          a.href = reader.result;
          a.download = safeName;
          a.rel = 'noopener';
          document.body.appendChild(a);
          a.click();
          a.remove();
        }
      };
      reader.onerror = () => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = safeName; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      };
      reader.readAsDataURL(blob);
      return;
    } catch { /* fall through to WebView data URL or object URL */ }
  }
  const caps = detectAndroidCapabilities();
  // Android WebViews often ignore or fail blob: anchor downloads; payloads (<= 3.5 MB) download reliably via data: URLs.
  if (caps.isAndroidWebView && blob.size <= 3_500_000 && typeof FileReader !== 'undefined') {
    try {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const a = document.createElement('a');
          a.href = reader.result;
          a.download = safeName;
          a.rel = 'noopener';
          document.body.appendChild(a);
          a.click();
          a.remove();
        }
      };
      reader.onerror = () => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = safeName; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      };
      reader.readAsDataURL(blob);
      return;
    } catch { /* fall through to object URL */ }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = safeName; a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Opens NOVA's Save As & location dialog (falls back to direct download if headless/unmounted). */
export function download(
  filename: string,
  content: string | Blob,
  mime = 'text/plain',
  opts?: { direct?: boolean; isBackup?: boolean; replaceOlder?: boolean; onSaved?: (savedName: string) => void },
) {
  const blob = typeof content === 'string' ? new Blob([content], { type: mime }) : content;
  const safeName = sanitizeDownloadFilename(filename);
  const canPrompt = !opts?.direct
    && typeof window !== 'undefined'
    && (window as unknown as { __novaSaveAsActive?: boolean }).__novaSaveAsActive === true;
  if (!canPrompt) {
    triggerDirectDownload(safeName, blob, mime);
    opts?.onSaved?.(safeName);
    return;
  }
  window.dispatchEvent(new CustomEvent<SaveAsRequestDetail>(SAVE_AS_EVENT, {
    detail: {
      filename: safeName,
      blob,
      mime: mime || blob.type || 'application/octet-stream',
      isBackup: opts?.isBackup,
      replaceOlder: opts?.replaceOlder,
      onSaved: opts?.onSaved,
    },
  }));
}

export async function copyText(text: string): Promise<boolean> {
  const learnCopy = () => {
    if (text && text.trim().length >= 6) trackInterestSignal('copy', text.slice(0, 180));
  };
  const ok = await copyToClipboardNative(text);
  if (ok) learnCopy();
  return ok;
}

export function haptic(ms: number | number[] = 12) {
  try {
    if (!getSettings().haptics) return;
    if (Array.isArray(ms)) {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(ms);
      else triggerNativeHaptic(ms.find(n => n > 0) ?? 18);
      return;
    }
    triggerNativeHaptic(ms);
  } catch { /* desktop no-op */ }
}

let sharedAudioCtx: AudioContext | null = null;
/** Synthesizes gentle offline WebAudio chimes when Experimental Sound FX is enabled. */
export function playChime(kind: 'tap' | 'ok' | 'win' = 'ok', force = false) {
  try {
    const s = getSettings();
    if (!force && !s.experimental?.soundFx) return;
    if (document.documentElement.getAttribute('data-battery-saver') === '1' && !force) return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
    if (sharedAudioCtx.state === 'suspended') void sharedAudioCtx.resume().catch(() => undefined);
    const notes = kind === 'win' ? [523.25, 659.25, 783.99] : kind === 'ok' ? [587.33, 880] : [660];
    const now = sharedAudioCtx.currentTime;
    notes.forEach((freq, idx) => {
      if (!sharedAudioCtx) return;
      const osc = sharedAudioCtx.createOscillator();
      const gain = sharedAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.045, now + idx * 0.065 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.14);
      osc.connect(gain);
      gain.connect(sharedAudioCtx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.16);
    });
  } catch { /* WebAudio optional */ }
}

let brownNode: AudioBufferSourceNode | null = null;
let brownGain: GainNode | null = null;

/** Returns whether experimental WebAudio brown focus noise is currently active. */
export function isBrownNoisePlaying(): boolean {
  return brownNode !== null;
}

/** Stops synthesized offline brown focus noise if active. */
export function stopBrownNoise(): void {
  try {
    brownNode?.stop();
    brownNode?.disconnect();
    brownGain?.disconnect();
  } catch { /* ignore */ }
  brownNode = null;
  brownGain = null;
  window.dispatchEvent(new CustomEvent('nova:brown-noise', { detail: false }));
}

/** Toggles synthesized offline WebAudio brown focus noise (zero network, zero media files). */
export function toggleBrownNoise(): boolean {
  if (brownNode) {
    stopBrownNoise();
    return false;
  }
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return false;
    if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
    if (sharedAudioCtx.state === 'suspended') void sharedAudioCtx.resume().catch(() => undefined);
    const bufferSize = sharedAudioCtx.sampleRate * 2;
    const buffer = sharedAudioCtx.createBuffer(1, bufferSize, sharedAudioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.4;
    }
    const src = sharedAudioCtx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const gain = sharedAudioCtx.createGain();
    gain.gain.value = 0.08;
    src.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    src.start();
    brownNode = src;
    brownGain = gain;
    window.dispatchEvent(new CustomEvent('nova:brown-noise', { detail: true }));
    return true;
  } catch {
    return false;
  }
}

export function toast(title: string, opts: { body?: string; moduleId?: string; target?: string; urgency?: 'soft' | 'hard' | 'emotional'; mascot?: string } = {}) {
  try {
    if (opts.urgency !== 'hard' && getSettings().experimental?.quietStudyAlerts) {
      const h = (typeof location !== 'undefined' ? location.hash : '').toLowerCase();
      if (/^#\/?(exam|subjects|review|examprep|pastpaper)\b/.test(h)) return;
    }
  } catch { /* fallback to showing toast */ }
  window.dispatchEvent(new CustomEvent('nova:toast', { detail: { title, ...opts } }));
}

export async function sha256Hex(buf: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/** RFC-4122 v4 UUID helper with safe fallback for restricted Android WebViews. */
export function uuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
