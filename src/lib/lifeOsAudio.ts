// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · LIFE OS HIGH-LEVEL AUDIO ATTACHMENTS (IndexedDB: nova_lifeos_audio_db)
// Stores recorded voice memos & uploaded audio clips locally on device, with
// bounded backup export/import helpers so restored Life OS notes keep audio.
// ═════════════════════════════════════════════════════════════════════════════
import { clear, createStore, del, entries, get, set } from 'idb-keyval';

const audioStore = createStore('nova_lifeos_audio_db', 'clips');

export interface LifeAudioBackupClip {
  type: string;
  dataUrl: string;
  size: number;
}

export interface LifeAudioExportResult {
  clips: Record<string, LifeAudioBackupClip>;
  skippedIds: string[];
  totalBytes: number;
}

export async function saveLifeAudioBlob(id: string, blob: Blob): Promise<void> {
  await set(id, blob, audioStore);
}

export async function loadLifeAudioUrl(id: string): Promise<string | null> {
  try {
    const blob = await get<Blob>(id, audioStore);
    return blob ? URL.createObjectURL(blob) : null;
  } catch {
    return null;
  }
}

export async function deleteLifeAudioBlob(id: string): Promise<void> {
  await del(id, audioStore).catch(() => undefined);
}

export async function wipeLifeAudioBlobs(): Promise<void> {
  await clear(audioStore).catch(() => undefined);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    if (typeof FileReader !== 'undefined') {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error ?? new Error('Failed to encode audio clip'));
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(blob);
      return;
    }
    void blob.arrayBuffer().then(buf => {
      const bytes = new Uint8Array(buf);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      const mime = blob.type || 'audio/webm';
      resolve(`data:${mime};base64,${btoa(bin)}`);
    }, reject);
  });
}

function dataUrlToBlob(dataUrl: string, fallbackType = 'audio/webm'): Blob {
  const m = /^data:([^;,]+(?:;[^;,=]+=[^;,]+)*)?;base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl.trim());
  if (!m) throw new Error('Invalid Life OS audio Data URL');
  const mime = m[1] || fallbackType;
  const bin = atob(m[2]);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return new Blob([out], { type: mime });
}

export async function exportLifeAudioClips(
  maxClipBytes = 4 * 1024 * 1024,
  maxTotalBytes = 12 * 1024 * 1024,
): Promise<LifeAudioExportResult> {
  if (typeof indexedDB === 'undefined') return { clips: {}, skippedIds: [], totalBytes: 0 };
  const all = await entries<string, Blob>(audioStore).catch(() => []);
  const clips: Record<string, LifeAudioBackupClip> = {};
  const skippedIds: string[] = [];
  let totalBytes = 0;
  for (const [id, blob] of all) {
    if (!(blob instanceof Blob)) continue;
    if (blob.size > maxClipBytes || totalBytes + blob.size > maxTotalBytes) {
      skippedIds.push(String(id));
      continue;
    }
    const dataUrl = await blobToDataUrl(blob);
    clips[String(id)] = { type: blob.type || 'audio/webm', dataUrl, size: blob.size };
    totalBytes += blob.size;
  }
  return { clips, skippedIds, totalBytes };
}

export async function importLifeAudioClips(
  clips: Record<string, LifeAudioBackupClip>,
  exact = false,
): Promise<{ restored: number; failed: number }> {
  if (typeof indexedDB === 'undefined') return { restored: 0, failed: Object.keys(clips).length };
  if (exact) {
    await clear(audioStore);
  }
  let restored = 0;
  let failed = 0;
  for (const [id, entry] of Object.entries(clips)) {
    try {
      const blob = dataUrlToBlob(entry.dataUrl, entry.type);
      await set(id, blob, audioStore);
      restored++;
    } catch {
      failed++;
    }
  }
  return { restored, failed };
}
