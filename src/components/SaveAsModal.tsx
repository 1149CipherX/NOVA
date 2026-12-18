import { useEffect, useState } from 'react';
import { Download, ExternalLink, Eye, FilePlus2, FileText, FolderOpen, Music, RefreshCw, RotateCcw, Share2 } from 'lucide-react';
import { Btn, Chip, Modal } from './ui';
import { PdfReaderModal } from './PdfReaderModal';
import {
  copyText,
  fmtBytes,
  getLinkedBackupHandle,
  normalizeSaveFilename,
  SAVE_AS_EVENT,
  saveBlobToPicker,
  supportsSaveFilePicker,
  toast,
  triggerDirectDownload,
  writeBlobToLinkedBackupHandle,
  type SaveAsRequestDetail,
} from '@/lib/utils';
import { lsGet, lsSet } from '@/lib/storage';
import { useBrand } from '@/lib/brand';
import {
  detectAndroidCapabilities,
  nativeShareText,
  openBlobWithNativeViewer,
  saveFileToDeviceNative,
  shareBlobNative,
} from '@/lib/androidBridge';
import { addMediaBlobToLibrary } from '@/lib/mediaPlayer';
import { GENERAL_VAULT_SUBJECT_ID, saveSubjectFile } from '@/lib/subjectFiles';

const isAudioOrVideo = (name: string, mime: string): 'audio' | 'video' | null => {
  if (mime.startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(name)) return 'audio';
  if (mime.startsWith('video/') || /\.(mp4|webm|mkv|mov)$/i.test(name)) return 'video';
  return null;
};

/** Global Save-As dialog allowing users to edit filename and pick destination before saving any download. */
export function SaveAsModal() {
  const b = useBrand();
  const [queue, setQueue] = useState<SaveAsRequestDetail[]>([]);
  const [nameDraft, setNameDraft] = useState('');
  const [replaceOlder, setReplaceOlder] = useState(false);
  const [linkedBackupName, setLinkedBackupName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pdfView, setPdfView] = useState<{ title: string; fileName: string; blob: Blob } | null>(null);
  const active = queue[0] ?? null;

  useEffect(() => {
    const win = window as unknown as { __novaSaveAsActive?: boolean };
    win.__novaSaveAsActive = true;
    const onSave = (ev: Event) => {
      const detail = (ev as CustomEvent<SaveAsRequestDetail>).detail;
      if (!detail) return;
      setQueue(q => [...q, detail]);
    };
    window.addEventListener(SAVE_AS_EVENT, onSave);
    return () => {
      win.__novaSaveAsActive = false;
      window.removeEventListener(SAVE_AS_EVENT, onSave);
    };
  }, []);

  useEffect(() => {
    if (!active) {
      setLinkedBackupName(null);
      return;
    }
    setNameDraft(active.filename);
    const isBkp = Boolean(active.isBackup || /^nova-.*backup.*\.json$/i.test(active.filename));
    setReplaceOlder(Boolean(active.replaceOlder));
    if (isBkp) {
      void getLinkedBackupHandle().then(h => setLinkedBackupName(h?.name ?? null));
    } else {
      setLinkedBackupName(null);
    }
  }, [active]);

  const dismiss = () => setQueue(q => q.slice(1));
  const pdfReaderEl = (
    <PdfReaderModal
      open={!!pdfView}
      title={pdfView?.title ?? 'PDF Reader'}
      fileName={pdfView?.fileName ?? 'document.pdf'}
      blob={pdfView?.blob ?? null}
      onClose={() => setPdfView(null)}
    />
  );
  if (!active) return pdfReaderEl;

  const finalName = normalizeSaveFilename(nameDraft, active.filename);
  const dot = active.filename.lastIndexOf('.');
  const extLabel = dot > 0 ? active.filename.slice(dot).toUpperCase() : 'FILE';
  const pickerReady = supportsSaveFilePicker();
  const caps = detectAndroidCapabilities();
  const hasNativeFs = caps.hasFilesystem || caps.hasWebToApkFs;
  const mediaKind = isAudioOrVideo(finalName, active.mime);
  const isPdf = active.mime === 'application/pdf' || /\.pdf$/i.test(finalName);
  const isBackupExport = Boolean(active.isBackup || /^nova-.*backup.*\.json$/i.test(active.filename));

  const recordBackupSaved = (savedAs: string) => {
    if (!isBackupExport) return;
    lsSet('nova_last_backup_filename', savedAs);
    lsSet('nova_backup_overwrite_mode', replaceOlder);
    active.onSaved?.(savedAs);
  };

  const toggleReplaceOlder = (checked: boolean) => {
    setReplaceOlder(checked);
    const prevName = lsGet('nova_last_backup_filename', '').trim();
    if (checked) {
      const target = prevName || 'nova-latest-backup.json';
      if (nameDraft === active.filename || /^nova-(?:v[\d.]+-)?backup-\d{4}-\d{2}-\d{2}\.json$/i.test(nameDraft)) {
        setNameDraft(target);
      }
    } else if (nameDraft === (prevName || 'nova-latest-backup.json') || nameDraft === 'nova-latest-backup.json') {
      setNameDraft(active.filename);
    }
  };

  const overwriteLinkedFile = async () => {
    setBusy(true);
    try {
      const res = await writeBlobToLinkedBackupHandle(active.blob);
      if (res.ok) {
        recordBackupSaved(res.name);
        toast('Replaced existing backup file', { body: `${res.name} (${fmtBytes(active.blob.size)})` });
        dismiss();
        return;
      }
      toast('Could not overwrite linked file', { body: res.reason });
    } finally {
      setBusy(false);
    }
  };

  const saveToDownloads = async () => {
    if (caps.isAndroidWebView && hasNativeFs) {
      setBusy(true);
      try {
        const res = await saveFileToDeviceNative(finalName, active.blob, {
          removeOldBackups: isBackupExport && replaceOlder,
        });
        if (res?.ok) {
          recordBackupSaved(finalName);
          const replacedTxt = res.replacedCount ? ` · replaced ${res.replacedCount} older backup${res.replacedCount === 1 ? '' : 's'}` : '';
          toast('Saved to device storage', { body: `${res.location}${replacedTxt} (${fmtBytes(active.blob.size)})` });
          dismiss();
          return;
        }
      } finally {
        setBusy(false);
      }
    }
    triggerDirectDownload(finalName, active.blob, active.mime);
    recordBackupSaved(finalName);
    toast(isBackupExport && replaceOlder ? 'Backup saved (overwrite filename)' : 'Download saved', {
      body: `${finalName} (${fmtBytes(active.blob.size)})`,
    });
    dismiss();
  };

  const shareFileOut = async () => {
    setBusy(true);
    try {
      const res = await shareBlobNative(finalName, active.blob, finalName);
      if (res === 'shared') {
        recordBackupSaved(finalName);
        toast('Shared file', { body: finalName });
        dismiss();
        return;
      }
      if (active.mime.startsWith('text/') || /\.(json|txt|md|csv|ics|py)$/i.test(finalName)) {
        const text = await active.blob.text();
        if (text.length <= 150_000) {
          const textRes = await nativeShareText({ title: finalName, text });
          if (textRes === 'native' || textRes === 'web') {
            recordBackupSaved(finalName);
            toast('Shared contents', { body: finalName });
            dismiss();
            return;
          }
        }
        if (await copyText(text)) {
          toast('Copied contents to clipboard', { body: `${finalName} (${text.length > 150_000 ? 'too large for Android text share — copied' : 'file sharing unavailable here'})` });
          dismiss();
          return;
        }
      }
      toast('Share unavailable here — use Save to Device');
    } finally {
      setBusy(false);
    }
  };

  const openNativeViewer = async () => {
    setBusy(true);
    try {
      const ok = await openBlobWithNativeViewer(finalName, active.blob);
      if (ok) dismiss();
      else toast('No native document viewer available for this file');
    } finally {
      setBusy(false);
    }
  };

  const saveToChosenFolder = async () => {
    setBusy(true);
    try {
      const res = await saveBlobToPicker(finalName, active.blob, active.mime, {
        rememberAsBackup: isBackupExport,
      });
      if (res === 'saved') {
        recordBackupSaved(finalName);
        toast(replaceOlder ? 'Replaced / saved backup file' : 'Saved to chosen location', { body: `${finalName} (${fmtBytes(active.blob.size)})` });
        dismiss();
      } else if (res === 'unsupported') {
        triggerDirectDownload(finalName, active.blob, active.mime);
        recordBackupSaved(finalName);
        toast('Saved to Downloads', { body: `Folder picker unavailable on this device — saved ${finalName}` });
        dismiss();
      }
    } finally {
      setBusy(false);
    }
  };

  const saveToPlayer = async () => {
    if (!mediaKind) return;
    setBusy(true);
    try {
      const track = await addMediaBlobToLibrary(active.blob, finalName, mediaKind);
      toast(b('Saved to NOVA Media Player'), { body: `${track.name} (${fmtBytes(track.size)})`, moduleId: 'media' });
      dismiss();
    } finally {
      setBusy(false);
    }
  };

  const openPdfInApp = () => {
    setPdfView({
      title: finalName.replace(/\.pdf$/i, '') || 'PDF Document',
      fileName: finalName,
      blob: active.blob,
    });
    dismiss();
  };

  const storePdfInAppVault = async () => {
    setBusy(true);
    try {
      const file = new File([active.blob], finalName, { type: active.mime || 'application/pdf' });
      const meta = await saveSubjectFile({
        subjectId: GENERAL_VAULT_SUBJECT_ID,
        heading: finalName.replace(/\.pdf$/i, ''),
        note: b('Stored inside NOVA PDF Vault'),
        file,
      });
      toast(b('Stored inside NOVA PDF Vault'), {
        body: `${meta.heading} · ready to open in App (Doc Studio → PDF Vault)`,
        moduleId: 'docs',
      });
      dismiss();
    } catch (e) {
      toast('Could not store PDF', { body: e instanceof Error ? e.message : 'Storage failed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
    <Modal open={!!active} onClose={dismiss} title={isPdf ? 'Open in App or Save On Device' : 'Save Download As'}>
      <div className="space-y-3">
        <div className="bento flex items-center justify-between gap-2 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <FileText size={16} className="shrink-0 text-[var(--accent-2)]" />
            <span className="truncate text-[11px] font-semibold">{active.filename}</span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Chip tone="accent">{extLabel}</Chip>
            <Chip>{fmtBytes(active.blob.size)}</Chip>
          </div>
        </div>

        <label className="block">
          <span className="micro mb-1 block">Edit File Name</span>
          <div className="flex gap-1.5">
            <input
              autoFocus
              value={nameDraft}
              onChange={e => setNameDraft(e.target.value)}
              aria-label="Download file name"
              placeholder={active.filename}
              className="field flex-1 text-[12px]"
            />
            {nameDraft !== active.filename && (
              <button
                type="button"
                onClick={() => setNameDraft(active.filename)}
                aria-label="Reset file name"
                className="bento grid h-10 w-10 shrink-0 place-items-center text-[var(--muted)]"
              >
                <RotateCcw size={14} />
              </button>
            )}
          </div>
          <p className="mt-1 truncate text-[9.5px] text-[var(--muted)]">
            Will save as: <span className="font-mono text-[var(--ink)]">{finalName}</span>
          </p>
        </label>

        {isBackupExport && (
          <label className="bento flex cursor-pointer items-center justify-between gap-2.5 px-3 py-2">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold">Replace / overwrite older backup</p>
              <p className="text-[9px] text-[var(--muted)]">
                {replaceOlder
                  ? b(`Reuses "${finalName}" & removes old dated NOVA backups where supported.`)
                  : 'Saves as a separate new backup file by date.'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={replaceOlder}
              onChange={e => toggleReplaceOlder(e.target.checked)}
              aria-label="Replace or overwrite older backup file"
              className="h-4 w-4 shrink-0"
            />
          </label>
        )}

        <div className="space-y-1.5">
          <p className="micro">{isPdf ? b('Choose: Open / Store inside NOVA vs Save On Device / Download') : 'Where should this be saved?'}</p>
          {isBackupExport && pickerReady && linkedBackupName && (
            <Btn variant="grad" className="w-full" disabled={busy} onClick={() => void overwriteLinkedFile()}>
              <RefreshCw size={14} /> Overwrite Linked Backup ({linkedBackupName})
            </Btn>
          )}
          {isPdf && (
            <div className="space-y-1.5 rounded-xl border border-[var(--accent)]/25 bg-[var(--accent)]/[.06] p-2.5">
              <p className="micro text-[var(--accent-2)]">{b('Inside NOVA (Offline)')}</p>
              <Btn variant="grad" className="w-full" disabled={busy} onClick={openPdfInApp}>
                <Eye size={14} /> Open in App (In-App PDF Reader)
              </Btn>
              <Btn variant="soft" className="w-full" disabled={busy} onClick={() => void storePdfInAppVault()}>
                <FilePlus2 size={14} /> Store Inside App (PDF Vault)
              </Btn>
            </div>
          )}
          <Btn variant={isPdf || (isBackupExport && pickerReady && linkedBackupName) ? 'soft' : 'grad'} className="w-full" disabled={busy} onClick={() => void saveToDownloads()}>
            <Download size={14} /> {hasNativeFs ? b('Save On Device (Documents / NOVA)') : isBackupExport && replaceOlder ? 'Save & Overwrite Backup' : 'Save On Device / Download'}
          </Btn>
          {caps.hasShare && (
            <Btn variant="soft" className="w-full" disabled={busy} onClick={() => void shareFileOut()}>
              <Share2 size={14} /> Share / Export via Android Sheet
            </Btn>
          )}
          {caps.hasFileViewer && (
            <Btn variant="ghost" className="w-full" disabled={busy} onClick={() => void openNativeViewer()}>
              <ExternalLink size={14} /> Open in System Viewer
            </Btn>
          )}
          {pickerReady && (
            <Btn
              variant="soft"
              className="w-full"
              disabled={busy}
              onClick={() => void saveToChosenFolder()}
            >
              <FolderOpen size={14} /> {isBackupExport && replaceOlder ? 'Pick Older Backup to Replace…' : 'Choose Folder / Location…'}
            </Btn>
          )}
          {mediaKind && (
            <Btn variant="ghost" className="w-full" disabled={busy} onClick={() => void saveToPlayer()}>
              <Music size={14} /> {b('Save in NOVA Offline Player')}
            </Btn>
          )}
          <p className="text-[9px] leading-relaxed text-[var(--muted)]">
            {hasNativeFs
              ? replaceOlder && isBackupExport
                ? b('Overwrites Android Documents/NOVA backup and prunes older dated NOVA backup files.')
                : b('Writes directly to Android Documents/NOVA using the APK bridge (and opens in System Viewer / Share Sheet).')
              : pickerReady
                ? isBackupExport
                  ? 'Pick an existing backup file once to replace it now and link it for 1-tap future overwrites.'
                  : 'Use “Choose Folder / Location…” to select any specific folder on your device, or save straight to Downloads.'
                : caps.isAndroidWebView
                  ? 'Uses the in-app download & Share sheet when system folder pickers are disabled.'
                  : 'Saves straight to your Downloads folder.'}
          </p>
        </div>

        <Btn variant="ghost" className="w-full" disabled={busy} onClick={dismiss}>
          Cancel
        </Btn>
      </div>
    </Modal>
    {pdfReaderEl}
    </>
  );
}
