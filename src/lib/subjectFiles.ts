// Offline per-subject file attachments (.pdf, .doc, .docx, .txt, .md, slides, images)
// Binary blobs are stored in IndexedDB (`nova_subject_files_db`); lightweight headings &
// metadata live in registered `nova_subject_files` so localStorage quota stays small.
import { clear, createStore, del, entries, get, set } from 'idb-keyval';
import { lsGet, lsSet, type SubjectFileBackupEntry } from './storage';
import { uid } from './utils';

export interface SubjectFileMeta {
  id: string;
  subjectId: string;
  heading: string;
  note: string;
  fileName: string;
  ext: string;
  mime: string;
  size: number;
  addedAt: string;
}

export const SUBJECT_FILE_ACCEPT =
  '.pdf,.doc,.docx,.txt,.md,.rtf,.ppt,.pptx,.xls,.xlsx,.csv,.png,.jpg,.jpeg,.webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const ALLOWED_EXTS = new Set([
  'pdf', 'doc', 'docx', 'txt', 'md', 'rtf', 'ppt', 'pptx', 'xls', 'xlsx', 'csv', 'png', 'jpg', 'jpeg', 'webp',
]);
const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB safety cap per attachment
const fileStore = createStore('nova_subject_files_db', 'files');

export const GENERAL_VAULT_SUBJECT_ID = 'vault';
export const SUBJECT_FILES_EVENT = 'nova:subject-files';

export const fileExtensionOf = (name: string): string => {
  const m = /\.([a-z0-9]{1,8})$/i.exec(name.trim());
  return m ? m[1].toLowerCase() : 'file';
};

export function isPdfFile(meta: Pick<SubjectFileMeta, 'ext' | 'mime' | 'fileName'>): boolean {
  return meta.ext === 'pdf' || meta.mime === 'application/pdf' || /\.pdf$/i.test(meta.fileName);
}

export function isTextFile(meta: Pick<SubjectFileMeta, 'ext' | 'mime'>): boolean {
  return ['txt', 'md', 'csv'].includes(meta.ext) || meta.mime.startsWith('text/');
}

export function isImageFile(meta: Pick<SubjectFileMeta, 'ext' | 'mime'>): boolean {
  return ['png', 'jpg', 'jpeg', 'webp'].includes(meta.ext) || meta.mime.startsWith('image/');
}

function notifySubjectFilesChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SUBJECT_FILES_EVENT));
  }
}

export function getSubjectFiles(subjectId?: string): SubjectFileMeta[] {
  const all = lsGet<SubjectFileMeta[]>('nova_subject_files', []);
  return subjectId ? all.filter(f => f.subjectId === subjectId) : all;
}

export async function saveSubjectFile(input: {
  subjectId: string;
  heading: string;
  note?: string;
  file: File;
}): Promise<SubjectFileMeta> {
  const { subjectId, file } = input;
  if (!file) throw new Error('Please choose a file first.');
  const ext = fileExtensionOf(file.name);
  if (!ALLOWED_EXTS.has(ext) && !file.type.startsWith('image/') && !file.type.startsWith('text/') && file.type !== 'application/pdf') {
    throw new Error(`Unsupported file type (.${ext}). Allowed: PDF, DOC/DOCX, TXT/MD, PPT/XLS/CSV, or images.`);
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('File exceeds the 25 MB limit per attachment.');
  }
  if (typeof indexedDB === 'undefined') {
    throw new Error('Offline file storage (IndexedDB) is unavailable in this session.');
  }

  const cleanHeading =
    input.heading.replace(/<[^>]*>/g, '').trim().slice(0, 120) ||
    file.name.replace(/\.[^.]+$/, '').slice(0, 120) ||
    'Untitled document';
  const cleanNote = (input.note ?? '').replace(/<[^>]*>/g, '').trim().slice(0, 300);
  const id = uid();

  await set(id, file, fileStore);
  const meta: SubjectFileMeta = {
    id,
    subjectId,
    heading: cleanHeading,
    note: cleanNote,
    fileName: file.name.slice(0, 160),
    ext,
    mime: file.type || (ext === 'pdf' ? 'application/pdf' : 'application/octet-stream'),
    size: file.size,
    addedAt: new Date().toISOString(),
  };

  const current = getSubjectFiles();
  lsSet('nova_subject_files', [meta, ...current]);
  notifySubjectFilesChanged();
  return meta;
}

export function updateSubjectFileHeading(id: string, heading: string, note?: string): void {
  const cleanHeading = heading.replace(/<[^>]*>/g, '').trim().slice(0, 120);
  if (!cleanHeading) return;
  const current = getSubjectFiles();
  lsSet(
    'nova_subject_files',
    current.map(item =>
      item.id === id
        ? {
            ...item,
            heading: cleanHeading,
            note: note !== undefined ? note.replace(/<[^>]*>/g, '').trim().slice(0, 300) : item.note,
          }
        : item,
    ),
  );
  notifySubjectFilesChanged();
}

export async function getSubjectFileBlob(id: string): Promise<Blob | undefined> {
  if (typeof indexedDB === 'undefined') return undefined;
  try {
    return await get<Blob>(id, fileStore);
  } catch {
    return undefined;
  }
}

export async function removeSubjectFile(id: string): Promise<void> {
  if (typeof indexedDB !== 'undefined') {
    await del(id, fileStore).catch(() => undefined);
  }
  lsSet('nova_subject_files', getSubjectFiles().filter(item => item.id !== id));
  notifySubjectFilesChanged();
}

export async function wipeSubjectFiles(): Promise<void> {
  if (typeof indexedDB !== 'undefined') {
    await clear(fileStore).catch(() => undefined);
  }
  lsSet('nova_subject_files', []);
  notifySubjectFilesChanged();
}

function fileBlobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    if (typeof FileReader !== 'undefined') {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error ?? new Error('Failed to encode subject attachment'));
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(blob);
      return;
    }
    void blob.arrayBuffer().then(buf => {
      const bytes = new Uint8Array(buf);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      const mime = blob.type || 'application/octet-stream';
      resolve(`data:${mime};base64,${btoa(bin)}`);
    }, reject);
  });
}

function dataUrlToSubjectBlob(dataUrl: string, fallbackType = 'application/octet-stream'): Blob {
  const m = /^data:([^;,]+(?:;[^;,=]+=[^;,]+)*)?;base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl.trim());
  if (!m) throw new Error('Invalid subject file backup Data URL');
  const mime = m[1] || fallbackType;
  const bin = atob(m[2]);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return new Blob([out], { type: mime });
}

/** Exports bounded subject PDF/DOC/text attachment blobs from IndexedDB for powerful yet size-capped backup inclusion. */
export async function exportSubjectFileBlobs(
  maxFileBytes = 12 * 1024 * 1024,
  maxTotalBytes = 40 * 1024 * 1024,
): Promise<{ files: Record<string, SubjectFileBackupEntry>; skippedIds: string[]; totalBytes: number }> {
  if (typeof indexedDB === 'undefined') return { files: {}, skippedIds: [], totalBytes: 0 };
  const all = await entries<string, Blob>(fileStore).catch(() => []);
  const files: Record<string, SubjectFileBackupEntry> = {};
  const skippedIds: string[] = [];
  let totalBytes = 0;
  for (const [id, blob] of all) {
    if (!(blob instanceof Blob)) continue;
    if (blob.size > maxFileBytes || totalBytes + blob.size > maxTotalBytes) {
      skippedIds.push(String(id));
      continue;
    }
    const dataUrl = await fileBlobToDataUrl(blob);
    files[String(id)] = { type: blob.type || 'application/octet-stream', dataUrl, size: blob.size };
    totalBytes += blob.size;
  }
  return { files, skippedIds, totalBytes };
}

/** Restores subject file blobs from backup into IndexedDB (`nova_subject_files_db`). */
export async function importSubjectFileBlobs(
  files: Record<string, SubjectFileBackupEntry>,
  exact = false,
): Promise<{ restored: number; failed: number }> {
  if (typeof indexedDB === 'undefined') return { restored: 0, failed: Object.keys(files).length };
  if (exact) {
    await clear(fileStore);
  }
  let restored = 0;
  let failed = 0;
  for (const [id, entry] of Object.entries(files)) {
    try {
      const blob = dataUrlToSubjectBlob(entry.dataUrl, entry.type);
      await set(id, blob, fileStore);
      restored++;
    } catch {
      failed++;
    }
  }
  return { restored, failed };
}
