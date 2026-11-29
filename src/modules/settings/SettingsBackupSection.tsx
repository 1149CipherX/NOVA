import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Eye, Lock, RefreshCw, RotateCcw, ShieldCheck, Upload, XCircle } from 'lucide-react';
import { applySettings, exportSecureBackup, getPreRestoreMeta, getSettings, getStorageSafetyStatus, importSecureBackup, inspectBackup, lsGet, lsSet, offloadedDatasetCount, readBackupFileSafe, rollbackLastRestore, storageQuotaStatus, type BackupInspection, type NovaSettings, type PreRestoreMeta, type StorageSafetyStatus } from '@/lib/storage';
import { getIdbDatasetSummary, recoverIdbStorage, type IdbDatasetSummary } from '@/lib/idbDatasets';
import { getReminders, type Reminder } from '@/lib/reminders';
import { dayKey, download, fmtBytes, toast } from '@/lib/utils';
import { Accordion, Btn } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface SettingsBackupSectionProps {
  defaultOpen: boolean;
  settings: NovaSettings;
  setSettingsState: (v: NovaSettings) => void;
  setReminders: (v: Reminder[]) => void;
  avatarUrl: string | null;
  backupPass: string;
  setBackupPass: (v: string) => void;
  idbInfo: IdbDatasetSummary;
  setIdbInfo: (v: IdbDatasetSummary) => void;
  storageSafety: StorageSafetyStatus;
  setStorageSafety: (v: StorageSafetyStatus) => void;
  preRestore: PreRestoreMeta | null;
  setPreRestore: (v: PreRestoreMeta | null) => void;
  backupStatus: { ok: boolean; title: string; detail: string } | null;
  setBackupStatus: (v: { ok: boolean; title: string; detail: string } | null) => void;
  backupPreview: BackupInspection | null;
  setBackupPreview: (v: BackupInspection | null) => void;
  setConfirmClear: (v: boolean) => void;
}

export function SettingsBackupSection({
  defaultOpen,
  settings,
  setSettingsState,
  setReminders,
  avatarUrl,
  backupPass,
  setBackupPass,
  idbInfo,
  setIdbInfo,
  storageSafety,
  setStorageSafety,
  preRestore,
  setPreRestore,
  backupStatus,
  setBackupStatus,
  backupPreview,
  setBackupPreview,
  setConfirmClear,
}: SettingsBackupSectionProps) {
  const qs = storageQuotaStatus();
  const barColor = qs.level === 'critical' ? 'var(--bad)' : qs.level === 'warn' ? 'var(--warn)' : 'var(--accent-2)';
  const [replaceOlder, setReplaceOlder] = useState(() => lsGet('nova_backup_overwrite_mode', false));
  const [lastBackupFile, setLastBackupFile] = useState(() => lsGet('nova_last_backup_filename', ''));

  return (
    <Accordion title={<span className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-[var(--accent-2)]" /> Backup &amp; restore (verified)</span>} defaultOpen={defaultOpen}>
      <div className="bento mb-2.5 p-2.5">
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-semibold">WebView storage budget</span>
          <span className="tabular font-mono">{fmtBytes(qs.usedBytes)} / 5.0 MB ({qs.pctUsed}%)</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, Math.max(2, qs.pctUsed))}%`, background: barColor }} />
        </div>
        <p className="mt-1.5 text-[9px] text-[var(--muted)]">
          {qs.lastBackupAt
            ? `Last verified export: ${qs.lastBackupAt.slice(0, 10)}${qs.backupStaleDays && qs.backupStaleDays >= 14 ? ' (older than 14 days — export recommended)' : ''}`
            : 'No verified backup exported yet on this device.'}
        </p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[9px]">
          <span className="text-[var(--accent-2)]">
            IndexedDB ({idbInfo.state}): {idbInfo.keys} structured dataset{idbInfo.keys === 1 ? '' : 's'} ({fmtBytes(idbInfo.bytes)}){offloadedDatasetCount() ? ` · ${offloadedDatasetCount()} offloaded` : ''}
          </span>
          {(storageSafety.hasIssue || idbInfo.state !== 'healthy') && (
            <button
              type="button"
              onClick={async () => {
                const rec = await recoverIdbStorage();
                setIdbInfo(await getIdbDatasetSummary());
                setStorageSafety(getStorageSafetyStatus());
                setBackupStatus({
                  ok: rec.ok,
                  title: rec.ok ? 'IndexedDB synced & healthy' : 'IndexedDB recovery incomplete',
                  detail: rec.ok
                    ? `Verified ${rec.flushed} pending write(s) across IndexedDB.`
                    : `${rec.failed.length} failed (${rec.error ?? 'WebView IDB unavailable; data stays in localStorage/memory'}).`,
                });
              }}
              className="rounded-md border border-[var(--warn)]/40 px-2 py-0.5 text-[8.5px] font-bold text-[var(--warn)]"
            >
              Retry IDB Sync
            </button>
          )}
        </div>
        <p className="mt-1 text-[9px] text-[var(--ok)]">
          Offline App-Shell: {typeof window !== 'undefined' && /^https?:$/.test(window.location.protocol) && 'serviceWorker' in navigator ? 'Service Worker shell cache active (`sw.js` fetch fallback).' : 'Self-contained single-file WebView bundle (0 external asset dependencies).'}
        </p>
      </div>

      <div className="bento mb-2.5 p-2.5">
        <p className="micro mb-1 text-[var(--accent-2)]">Included in backup export</p>
        <p className="text-[10.5px] leading-relaxed text-[var(--ink)]">
          <b>User:</b> {settings.name} · <b>Picture:</b> {avatarUrl ? 'Attached' : 'Initials'} · <b>XP:</b> {lsGet('nova_xp_total', 0)} · <b>Cards:</b> {(lsGet<unknown[]>('nova_srs_cards', [])).length} · <b>Exams:</b> {(lsGet<unknown[]>('nova_exam_result', [])).length}
        </p>
        <p className="mt-1 text-[9.5px] text-[var(--muted)]">
          Includes Terminal workspaces (`nova_vfs`), Reader library (`nova_reader_lib`), Subject PDFs/notes (`nova_subject_files`), Courses, Python Basics, Psychology Decoded Scenarios, Cyber Audit, Health Targets, Streak Shields, Saved Notes &amp; bounded Life OS audio clips. Add a passphrase below for <b>AES-256-GCM</b> encryption; blank exports Checksum JSON.
        </p>
      </div>

      <label className="mb-2 block">
        <span className="micro mb-1 flex items-center gap-1 text-[var(--accent-2)]"><Lock size={10} /> Optional encryption passphrase (AES-256-GCM)</span>
        <input type="password" value={backupPass} onChange={e => setBackupPass(e.target.value)} placeholder="Blank = Checksum JSON, or passphrase = AES-256-GCM…" aria-label="Backup passphrase" className="field" />
      </label>

      <label className="bento mb-2 flex cursor-pointer items-center justify-between gap-2.5 px-3 py-2">
        <div className="min-w-0">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold">
            <RefreshCw size={12} className="shrink-0 text-[var(--accent-2)]" />
            Replace / overwrite older backup file
          </span>
          <p className="mt-0.5 text-[9px] text-[var(--muted)]">
            {replaceOlder
              ? `Target filename: ${lastBackupFile || 'nova-latest-backup.json'} (replaces older backup file instead of creating dated duplicates).`
              : `Creates a new snapshot (${`nova-v11.50-backup-${dayKey()}.json`}).${lastBackupFile ? ` Last saved: ${lastBackupFile}` : ''}`}
          </p>
        </div>
        <input
          type="checkbox"
          checked={replaceOlder}
          onChange={e => {
            const next = e.target.checked;
            setReplaceOlder(next);
            lsSet('nova_backup_overwrite_mode', next);
          }}
          aria-label="Replace older backup on export"
          className="h-4 w-4 shrink-0"
        />
      </label>

      <div className="flex gap-2">
        <Btn variant="grad" className="flex-1" onClick={async () => {
          try {
            const out = await exportSecureBackup(backupPass);
            lsSet('nova_last_backup_at', new Date().toISOString());
            const exportName = replaceOlder
              ? (lastBackupFile || 'nova-latest-backup.json')
              : `nova-v11.50-backup-${dayKey()}.json`;
            download(exportName, out, 'application/json', {
              isBackup: true,
              replaceOlder,
              onSaved: savedName => setLastBackupFile(savedName),
            });
            const msg = backupPass.trim()
              ? 'Verified all IndexedDB datasets & exported AES-256-GCM encrypted/authenticated backup.'
              : 'Verified all IndexedDB datasets & exported integrity-checked Checksum JSON backup.';
            setBackupStatus({ ok: true, title: backupPass.trim() ? 'AES-256-GCM backup exported & verified' : 'Checksum JSON exported & verified', detail: msg });
            toast(backupPass.trim() ? 'AES-256-GCM backup exported' : 'Checksum JSON exported', { body: msg });
          } catch (e) {
            const err = e instanceof Error ? e.message : 'Unable to export backup.';
            setBackupStatus({ ok: false, title: 'Export blocked — incomplete or unverified storage', detail: err });
            toast('Export blocked', { body: err, urgency: 'hard' });
          }
        }}><Upload size={13} /> Export</Btn>

        <label className="bento bento-tile inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 px-3 text-[11px] font-semibold" title="Verify & preview backup before importing">
          <Eye size={13} /> Verify
          <input type="file" accept=".json,application/json" className="hidden" aria-label="Inspect backup file" onChange={async e => {
            const f = e.target.files?.[0]; e.target.value = '';
            if (!f) return;
            const fileRead = await readBackupFileSafe(f);
            if (!fileRead.ok) {
              setBackupPreview({ ok: false, encrypted: false, schema: 0, keyCount: 0, hasAvatar: false, error: fileRead.error });
              toast('Backup rejected before reading', { body: fileRead.error, urgency: 'hard' });
              return;
            }
            const info = await inspectBackup(fileRead.text, backupPass);
            setBackupPreview(info);
            toast(info.ok ? 'Backup verified cleanly' : 'Backup verification failed', { body: info.ok ? `${info.ownerName} · ${info.keyCount} keys` : info.error });
          }} />
        </label>

        <label className="bento bento-tile inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 text-[12px] font-semibold">
          <Download size={13} /> Import
          <input type="file" accept=".json,application/json" className="hidden" aria-label="Import backup file" onChange={async e => {
            const f = e.target.files?.[0]; e.target.value = '';
            if (!f) return;
            setBackupPreview(null);
            const fileRead = await readBackupFileSafe(f);
            if (!fileRead.ok) {
              setBackupStatus({ ok: false, title: 'Restore rejected (file too large or empty)', detail: fileRead.error });
              toast('Import blocked', { body: fileRead.error, urgency: 'hard' });
              return;
            }
            const r = await importSecureBackup(fileRead.text, backupPass);
            if (r.ok) {
              applySettings(getSettings());
              setSettingsState(getSettings());
              setReminders(getReminders());
              setPreRestore(getPreRestoreMeta());
              const qText = r.quantitative ? ` · XP ${r.quantitative.xpTotal}, Cards ${r.quantitative.srsCards}, Exams ${r.quantitative.examsLogged}` : '';
              const audioTxt = r.audioRestored ? ` · ${r.audioRestored} Life audio` : '';
              const filesTxt = r.filesRestored ? ` · ${r.filesRestored} Subject file${r.filesRestored === 1 ? '' : 's'}` : '';
              const warnTxt = [
                r.snapshotWarning,
                r.missingLifeAudio ? `${r.missingLifeAudio} note(s) reference missing audio clips` : '',
                r.missingSubjectFiles ? `${r.missingSubjectFiles} subject attachment(s) exceeded size cap and were skipped` : '',
              ].filter(Boolean).join(' · ');
              const msg = `Restored ${r.ownerName ?? 'User'} (${r.restored} keys${r.avatarRestored ? ' + profile picture' : ''}${audioTxt}${filesTxt}${qText})${warnTxt ? ` — Note: ${warnTxt}` : '.'}`;
              setBackupStatus({ ok: true, title: r.preRestoreSaved ? 'Restore completed cleanly' : 'Restored (rollback snapshot unavailable)', detail: msg });
              toast(`Restored ${r.restored} keys`, { body: msg });
            } else {
              const err = r.error ?? 'Backup integrity checksum check failed.';
              setBackupStatus({ ok: false, title: 'Restore rejected', detail: err });
              toast('Import blocked', { body: err, urgency: 'hard' });
            }
          }} />
        </label>
      </div>

      {backupPreview && (
        <div className={cn('mt-2 rounded-xl border p-2.5 text-[10px]', backupPreview.ok ? 'border-[var(--accent-2)]/40 bg-[color-mix(in_srgb,var(--accent-2)_8%,transparent)]' : 'border-[var(--bad)]/40 bg-[color-mix(in_srgb,var(--bad)_10%,transparent)] text-[var(--bad)]')}>
          <p className="font-bold">{backupPreview.ok ? `Backup inspection passed (${backupPreview.encrypted ? 'AES-256-GCM' : 'Checksum JSON'} · v${backupPreview.schema})` : 'Backup inspection failed'}</p>
          {backupPreview.ok ? (
            <>
              <p className="mt-0.5 text-[var(--ink)]">
                <b>{backupPreview.ownerName}</b> · {backupPreview.keyCount} keys{backupPreview.hasAvatar ? ' + photo' : ''}{backupPreview.quantitative ? ` · XP ${backupPreview.quantitative.xpTotal}, Cards ${backupPreview.quantitative.srsCards}, Exams ${backupPreview.quantitative.examsLogged}${backupPreview.quantitative.lifeAudioClips ? `, Audio ${backupPreview.quantitative.lifeAudioClips}` : ''}${backupPreview.quantitative.subjectFileBlobs ? `, Files ${backupPreview.quantitative.subjectFileBlobs}` : ''}` : ''}
              </p>
              {!!backupPreview.quantitative?.missingLifeAudio && (
                <p className="mt-0.5 text-[9px] text-[var(--warn)]">Warning: {backupPreview.quantitative.missingLifeAudio} Life OS note(s) reference audio clips missing from this backup.</p>
              )}
              {backupPreview.diff && (
                <p className="mt-0.5 text-[9px] text-[var(--accent-2)]">
                  Diff vs current device: +{backupPreview.diff.newKeys} new · {backupPreview.diff.updatedKeys} updated · {backupPreview.diff.unchangedKeys} unchanged
                  {` (XP ${backupPreview.diff.xpDelta >= 0 ? '+' : ''}${backupPreview.diff.xpDelta}, Cards ${backupPreview.diff.cardsDelta >= 0 ? '+' : ''}${backupPreview.diff.cardsDelta}, Exams ${backupPreview.diff.examsDelta >= 0 ? '+' : ''}${backupPreview.diff.examsDelta})`}
                </p>
              )}
            </>
          ) : (
            <p className="mt-0.5 text-[var(--ink)]">{backupPreview.error}</p>
          )}
        </div>
      )}

      {preRestore && (
        <div className="bento mt-2.5 flex items-center justify-between gap-2 border-[var(--accent)]/35 bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] p-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-bold text-[var(--accent-2)]">Pre-restore safety snapshot saved</p>
            <p className="truncate text-[9px] text-[var(--muted)]">{preRestore.ownerName} · {preRestore.keyCount} keys · {new Date(preRestore.createdAt).toLocaleString()}</p>
          </div>
          <Btn small variant="soft" onClick={async () => {
            const rb = await rollbackLastRestore();
            if (rb.ok) {
              applySettings(getSettings());
              setSettingsState(getSettings());
              setReminders(getReminders());
              const msg = `Rolled back ${rb.restored} keys (${rb.ownerName ?? 'User'}${rb.avatarRestored ? ' + photo' : ''}).`;
              setBackupStatus({ ok: true, title: 'Rolled back cleanly', detail: msg });
              toast('Rolled back cleanly', { body: msg });
            } else {
              setBackupStatus({ ok: false, title: 'Rollback failed', detail: rb.error ?? 'Snapshot unavailable.' });
              toast('Rollback unavailable', { body: rb.error });
            }
          }}>
            <RotateCcw size={11} /> Rollback
          </Btn>
        </div>
      )}

      {(idbInfo.lastError || storageSafety.failedWriteKeys.length > 0 || storageSafety.failedHydrationKeys.length > 0) && (
        <div className="mt-2 rounded-lg border border-[var(--warn)]/35 bg-[color-mix(in_srgb,var(--warn)_8%,transparent)] p-2 text-[9.5px] text-[var(--warn)]">
          <p className="font-bold">Storage / IndexedDB status ({idbInfo.state})</p>
          {idbInfo.lastError && <p>{idbInfo.lastError}</p>}
          {storageSafety.failedWriteKeys.length > 0 && <p>Failed IDB writes restored to localStorage: {storageSafety.failedWriteKeys.map(x => x.key).join(', ')}</p>}
          {storageSafety.failedHydrationKeys.length > 0 && <p>Unhydrated IDB datasets: {storageSafety.failedHydrationKeys.map(x => x.key).join(', ')}</p>}
        </div>
      )}

      {backupStatus && (
        <div role="status" className={cn('mt-2 flex items-start gap-2 rounded-xl border p-2.5 text-[10px]', backupStatus.ok ? 'border-[var(--ok)]/40 bg-[color-mix(in_srgb,var(--ok)_10%,transparent)] text-[var(--ok)]' : 'border-[var(--bad)]/40 bg-[color-mix(in_srgb,var(--bad)_10%,transparent)] text-[var(--bad)]')}>
          {backupStatus.ok ? <CheckCircle2 size={14} className="mt-0.5 shrink-0" /> : <XCircle size={14} className="mt-0.5 shrink-0" />}
          <div>
            <p className="font-bold">{backupStatus.title}</p>
            <p className="mt-0.5 text-[var(--ink)]">{backupStatus.detail}</p>
          </div>
        </div>
      )}

      <Btn variant="soft" className="mt-2 w-full" onClick={() => { lsSet('nova_onboarding_done', false); toast('Setup guide re-enabled on Home'); }}>
        Re-open first-time setup wizard
      </Btn>
      <Btn variant="danger" className="mt-2 w-full" onClick={() => setConfirmClear(true)}><AlertTriangle size={13} /> Clear all NOVA data…</Btn>
    </Accordion>
  );
}
