import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Eye, Laptop, Lock, Music2, RefreshCw, RotateCcw, ShieldCheck, Upload, Wifi, XCircle } from 'lucide-react';
import { fetchPcConnectFile, listPcConnectFiles, pingPcConnectHost, pushBackupToPcConnect, type PcConnectConfig, type PcConnectFileEntry } from '@/lib/pcConnectBridge';
import { applySettings, exportSecureBackupDetailed, getPreRestoreMeta, getSettings, getStorageSafetyStatus, importSecureBackup, inspectBackup, lsGet, lsSet, offloadedDatasetCount, readBackupFileSafe, rollbackLastRestore, storageQuotaStatus, type BackupInspection, type NovaSettings, type PreRestoreMeta, type StorageSafetyStatus } from '@/lib/storage';
import { getIdbDatasetSummary, recoverIdbStorage, type IdbDatasetSummary } from '@/lib/idbDatasets';
import { getReminders, type Reminder } from '@/lib/reminders';
import { dayKey, download, fmtBytes, toast } from '@/lib/utils';
import { emitMascotEvent } from '@/lib/mascotEngine';
import { levelOf } from '@/lib/xp';
import { Accordion, Btn, useLocalState } from '@/components/ui';
import { cn } from '@/utils/cn';
import { useBrand } from '@/lib/brand';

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
  const b = useBrand();
  const qs = storageQuotaStatus();
  const barColor = qs.level === 'critical' ? 'var(--bad)' : qs.level === 'warn' ? 'var(--warn)' : 'var(--accent-2)';
  const [replaceOlder, setReplaceOlder] = useLocalState<boolean>('nova_backup_overwrite_mode', false);
  const [lastBackupFile, setLastBackupFile] = useLocalState<string>('nova_last_backup_filename', '');
  const [includeMediaClips, setIncludeMediaClips] = useLocalState<boolean>('nova_backup_include_media', true);
  const [pcCfg, setPcCfg] = useLocalState<PcConnectConfig>('nova_pc_connect_cfg', { host: '', pin: '' });
  const [pcStatus, setPcStatus] = useState<string>('');
  const [pcBusy, setPcBusy] = useState<boolean>(false);
  const [pcFiles, setPcFiles] = useState<PcConnectFileEntry[]>([]);

  return (
    <Accordion title={<span className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-[var(--accent-2)]" /> Backup &amp; restore (verified)</span>} defaultOpen={defaultOpen}>
      <div className="bento mb-2.5 p-2.5">
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-semibold">On-device storage budget</span>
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
                    : `${rec.failed.length} failed (${rec.error ?? 'on-device database unavailable; data stays in local storage/memory'}).`,
                });
              }}
              className="rounded-md border border-[var(--warn)]/40 px-2 py-0.5 text-[8.5px] font-bold text-[var(--warn)]"
            >
              Retry IDB Sync
            </button>
          )}
        </div>
        <p className="mt-1 text-[9px] text-[var(--ok)]">
          Offline app shell: bundled inside {b('NOVA')} — all screens and assets open without loading an external site.
        </p>
      </div>

      <div className="bento mb-2.5 p-2.5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <p className="micro text-[var(--accent-2)]">Complete data included in backup export</p>
          <span className="text-[9px] font-semibold text-[var(--muted)]">{settings.theme} · {settings.examDate}</span>
        </div>
        {(() => {
          const ytLists = lsGet<Array<{ id?: string; title?: string }>>('nova_yt_playlists', []);
          const stickies = lsGet<unknown[]>('nova_stickies', []);
          const remindersList = lsGet<unknown[]>('nova_reminders', []);
          const vfsObj = lsGet<Record<string, unknown>>('nova_vfs', {});
          const customPuzzles = lsGet<unknown[]>('nova_chess_custom_puzzles', []);
          const subjectFiles = lsGet<unknown[]>('nova_subject_files', []);
          const customMaterials = lsGet<unknown[]>('nova_custom_material', []);
          const studioPrefs = lsGet<Record<string, unknown>>('nova_studio_prefs', {});
          const interestObj = lsGet<{ seeded?: string[]; scores?: Record<string, number> }>('nova_interest_profile', {});
          const interestSet = new Set<string>([
            ...(Array.isArray(interestObj?.seeded) ? interestObj.seeded : []),
            ...Object.entries(interestObj?.scores ?? {}).filter(([, v]) => Number(v) > 0).map(([k]) => k),
          ]);
          const interestTopics = interestSet.size;
          const explorationObj = lsGet<{ discovered?: Record<string, unknown> }>('nova_exploration', {});
          const discoveredCount = Object.keys(explorationObj?.discovered ?? {}).length;
          const guardObj = lsGet<{ repairTokens?: number }>('nova_streak_guard', {});
          const repairTokens = Number(guardObj?.repairTokens) || 0;
          const shieldObj = lsGet<{ freezesRemaining?: number }>('nova_streak_shield', {});
          const freezesLeft = typeof shieldObj?.freezesRemaining === 'number' ? shieldObj.freezesRemaining : 3;
          const selectedFeatures = Array.isArray(settings.features) ? settings.features.length : 0;
          const freqObj = lsGet<Record<string, number>>('nova_freq', {});
          const topUsedCount = Object.values(freqObj || {}).filter(v => Number(v) > 0).length;
          const historyCount = (lsGet<unknown[]>('nova_last_open', [])).length + (lsGet<unknown[]>('nova_search_recent', [])).length + (lsGet<unknown[]>('nova_wiki_history', [])).length;
          const likedSongs = lsGet<unknown[]>('nova_media_liked', []);
          const likedCount = (lsGet<unknown[]>('nova_favs', [])).length + (lsGet<unknown[]>('nova_formula_favourites', [])).length + (lsGet<unknown[]>('nova_inspire_saved', [])).length + (lsGet<unknown[]>('nova_links_pins', [])).length + likedSongs.length;
          const mediaTracks = lsGet<unknown[]>('nova_media_meta', []);
          const mediaPlaylists = lsGet<unknown[]>('nova_media_playlists', []);
          const lifeOs = lsGet<{ notes?: unknown[]; goals?: unknown[]; routines?: unknown[] }>('nova_life_os_v1', {});
          const studyTasks = lsGet<unknown[]>('nova_study_tasks', []);
          const xpTotal = Number(lsGet('nova_xp_total', 0)) || 0;
          const level = levelOf(xpTotal);
          return (
            <div className="space-y-1.5">
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                <div className="rounded-lg bg-white/[.04] px-2 py-1.5">
                  <span className="block text-[8.5px] uppercase tracking-wider text-[var(--muted)]">Profile, Level &amp; Theme</span>
                  <b className="truncate block">{settings.name} · Lv {level}</b>
                  <span className="truncate block text-[9px] text-[var(--muted)]">{avatarUrl ? 'Photo' : 'Initials'} · {settings.theme}{Object.keys(studioPrefs || {}).length ? ' + Studio' : ''}</span>
                </div>
                <div className="rounded-lg bg-white/[.04] px-2 py-1.5">
                  <span className="block text-[8.5px] uppercase tracking-wider text-[var(--muted)]">Interests, History &amp; Brain</span>
                  <b>{interestTopics} topics · {discoveredCount} explored</b>
                  <span className="truncate block text-[9px] text-[var(--muted)]">{likedCount} liked · {historyCount} hist · {topUsedCount} used · {repairTokens} token{repairTokens === 1 ? '' : 's'}</span>
                </div>
                <div className="rounded-lg bg-white/[.04] px-2 py-1.5">
                  <span className="block text-[8.5px] uppercase tracking-wider text-[var(--muted)]">PDFs, Study &amp; Custom</span>
                  <b>{subjectFiles.length} PDFs · {customMaterials.length} custom</b>
                  <span className="truncate block text-[9px] text-[var(--muted)]">{xpTotal} XP · {(lsGet<unknown[]>('nova_srs_cards', [])).length} Cards · {studyTasks.length} tasks</span>
                </div>
                <div className="rounded-lg bg-white/[.04] px-2 py-1.5">
                  <span className="block text-[8.5px] uppercase tracking-wider text-[var(--muted)]">Streak Protection &amp; Features</span>
                  <b>{freezesLeft} freezes · {repairTokens} token{repairTokens === 1 ? '' : 's'} · {selectedFeatures} features</b>
                  <span className="truncate block text-[9px] text-[var(--muted)]">Weekly freeze pool, Repair Tokens, streak shield, selected feature packs &amp; level unlocks</span>
                </div>
                <div className="rounded-lg bg-white/[.04] px-2 py-1.5">
                  <span className="block text-[8.5px] uppercase tracking-wider text-[var(--muted)]">Media &amp; Liked Audio</span>
                  <b>{mediaTracks.length} local · {likedSongs.length} liked</b>
                  <span className="truncate block text-[9px] text-[var(--muted)]">{ytLists.length} YT lists · {mediaPlaylists.length} pl · {stickies.length} notes · {remindersList.length} alerts · {lifeOs?.notes?.length ?? 0} Life OS · {Object.keys(vfsObj || {}).length} VFS · {customPuzzles.length} chess</span>
                </div>
              </div>
              <p className="text-[9.5px] leading-relaxed text-[var(--muted)]">
                Backs up name/bio/photo, custom app name ({String(studioPrefs?.appTitle || b('NOVA'))}), launcher icon &amp; daily logo state, level &amp; badges, themes, Studio changes &amp; experiments, daily plan &amp; notification schedules, interests, usage history, most used, liked items, selected features &amp; level unlocks, weekly streak-freeze pool, streak shield &amp; Repair Tokens, PDFs up to 12 MB/file (40 MB total), custom study material, VFS, Life OS voice notes, reminders &amp; YT playlists, plus bounded offline Media Player tracks.
              </p>
            </div>
          );
        })()}
      </div>

      <label className="mb-2 block">
        <span className="micro mb-1 flex items-center gap-1 text-[var(--accent-2)]"><Lock size={10} /> Optional encryption passphrase (AES-256-GCM)</span>
        <input type="password" value={backupPass} onChange={e => setBackupPass(e.target.value)} placeholder="Blank = Checksum JSON, or passphrase = AES-256-GCM…" aria-label="Backup passphrase" className="field" />
      </label>

      <label className="bento mb-2 flex cursor-pointer items-center justify-between gap-2.5 px-3 py-2">
        <div className="min-w-0">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold">
            <Music2 size={12} className="shrink-0 text-[var(--accent-2)]" />
            Include liked audio &amp; bounded media clips
          </span>
          <p className="mt-0.5 text-[9px] text-[var(--muted)]">
            Prioritizes liked audio music &amp; offline audio/clips up to 8 MB/track (24 MB max total), plus playlists, positions &amp; video thumbnails, skipping giant videos.
          </p>
        </div>
        <input
          type="checkbox"
          checked={includeMediaClips}
          onChange={e => setIncludeMediaClips(e.target.checked)}
          aria-label="Include bounded offline media player clips"
          className="h-4 w-4 shrink-0"
        />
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
          onChange={e => setReplaceOlder(e.target.checked)}
          aria-label="Replace older backup on export"
          className="h-4 w-4 shrink-0"
        />
      </label>

      <div className="flex gap-2">
        <Btn variant="grad" className="flex-1" onClick={async () => {
          try {
            const exported = await exportSecureBackupDetailed(backupPass, { includeSmallMedia: includeMediaClips });
            const exportName = replaceOlder
              ? (lastBackupFile || 'nova-latest-backup.json')
              : `nova-v11.50-backup-${dayKey()}.json`;
            const warnSummary = exported.warnings.length ? ` Note: ${exported.warnings.join(' · ')}` : '';
            const baseMsg = backupPass.trim()
              ? `Verified IDB datasets & generated AES-256-GCM backup (PDFs ${exported.quantitative.subjectFileBlobs ?? 0}, Media clips ${exported.quantitative.mediaClips ?? 0}, Thumbs ${exported.quantitative.mediaThumbs ?? 0}).${warnSummary}`
              : `Verified IDB datasets & generated Checksum JSON backup (PDFs ${exported.quantitative.subjectFileBlobs ?? 0}, Media clips ${exported.quantitative.mediaClips ?? 0}, Thumbs ${exported.quantitative.mediaThumbs ?? 0}).${warnSummary}`;
            download(exportName, exported.content, 'application/json', {
              isBackup: true,
              replaceOlder,
              onSaved: savedName => {
                lsSet('nova_last_backup_at', new Date().toISOString());
                setLastBackupFile(savedName);
                setBackupStatus({ ok: true, title: backupPass.trim() ? 'AES-256-GCM backup exported & verified' : 'Checksum JSON exported & verified', detail: `${savedName} — ${baseMsg}` });
                emitMascotEvent('proud', `Backup verified & saved (${savedName}) — every memory safe!`, 'settings');
              },
            });
            setBackupStatus({ ok: true, title: 'Backup ready in Save dialog', detail: `Choose a destination to finish saving ${exportName}.${warnSummary}` });
          } catch (e) {
            const err = e instanceof Error ? e.message : 'Unable to export backup.';
            setBackupStatus({ ok: false, title: 'Export blocked — incomplete or unverified storage', detail: err });
            toast('Export blocked', { body: err, urgency: 'hard' });
          }
        }}><Upload size={13} /> Export</Btn>

        <label className="bento bento-tile inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 px-3 text-[11px] font-semibold" title="Verify & preview backup before importing">
          <Eye size={13} /> Verify
          <input type="file" accept=".json,.nova,application/json" className="hidden" aria-label="Inspect backup file" onChange={async e => {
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
          <input type="file" accept=".json,.nova,application/json" className="hidden" aria-label="Import backup file" onChange={async e => {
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
              setIdbInfo(await getIdbDatasetSummary());
              setStorageSafety(getStorageSafetyStatus());
              const qText = r.quantitative ? ` · Lv ${r.quantitative.level ?? 1} (XP ${r.quantitative.xpTotal}), Cards ${r.quantitative.srsCards}${r.quantitative.customMaterials ? `, Custom ${r.quantitative.customMaterials}` : ''}${r.quantitative.ytPlaylists ? `, YT Playlists ${r.quantitative.ytPlaylists}` : ''}` : '';
              const audioTxt = r.audioRestored ? ` · ${r.audioRestored} Life audio` : '';
              const filesTxt = r.filesRestored ? ` · ${r.filesRestored} PDF/file${r.filesRestored === 1 ? '' : 's'}` : '';
              const mediaTxt = (r.mediaClipsRestored || r.mediaThumbsRestored) ? ` · ${r.mediaClipsRestored ?? 0} media + ${r.mediaThumbsRestored ?? 0} thumbs` : '';
              const warnTxt = [
                r.snapshotWarning,
                r.audioFailed ? `${r.audioFailed} Life audio clip(s) failed to write` : '',
                r.filesFailed ? `${r.filesFailed} PDF/subject file(s) failed to write` : '',
                r.mediaFailed ? `${r.mediaFailed} media item(s) failed to write` : '',
                r.missingLifeAudio ? `${r.missingLifeAudio} note(s) reference missing audio clips` : '',
                r.missingSubjectFiles ? `${r.missingSubjectFiles} subject attachment(s) exceeded cap and were skipped` : '',
                r.quantitative?.skippedMediaClips ? `${r.quantitative.skippedMediaClips} oversized media file(s) excluded by media limit` : '',
              ].filter(Boolean).join(' · ');
              const msg = `Restored ${r.ownerName ?? 'User'} (${r.restored} keys${r.avatarRestored ? ' + profile picture' : ''}${audioTxt}${filesTxt}${mediaTxt}${qText})${warnTxt ? ` — Note: ${warnTxt}` : '.'}`;
              setBackupStatus({ ok: true, title: r.preRestoreSaved ? 'Restore completed cleanly' : 'Restored (rollback snapshot unavailable)', detail: msg });
              toast(`Restored ${r.restored} keys`, { body: msg, mascot: 'affectionate' });
              emitMascotEvent('affectionate', `Welcome back${r.ownerName ? `, ${r.ownerName}` : ''}! Backup restored cleanly.`, 'settings');
              window.dispatchEvent(new CustomEvent('nova:xp'));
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
                <b>{backupPreview.ownerName}</b>{backupPreview.ownerBio ? ` (${backupPreview.ownerBio})` : ''} · {backupPreview.keyCount} keys{backupPreview.themeId ? ` · Theme ${backupPreview.themeId}` : ''}{backupPreview.hasAvatar ? ' + photo' : ''}{backupPreview.quantitative ? ` · Lv ${backupPreview.quantitative.level ?? 1} (XP ${backupPreview.quantitative.xpTotal}), Cards ${backupPreview.quantitative.srsCards}, Exams ${backupPreview.quantitative.examsLogged}${backupPreview.quantitative.customMaterials ? `, Custom ${backupPreview.quantitative.customMaterials}` : ''}${backupPreview.quantitative.ytPlaylists ? `, YT Playlists ${backupPreview.quantitative.ytPlaylists}` : ''}${backupPreview.quantitative.mediaTracks ? `, Media ${backupPreview.quantitative.mediaTracks}` : ''}${backupPreview.quantitative.mediaClips ? ` (${backupPreview.quantitative.mediaClips} clips)` : ''}${backupPreview.quantitative.mediaThumbs ? ` (${backupPreview.quantitative.mediaThumbs} thumbs)` : ''}${backupPreview.quantitative.interestTopics ? `, Topics ${backupPreview.quantitative.interestTopics}` : ''}${backupPreview.quantitative.likedCount ? `, Liked ${backupPreview.quantitative.likedCount}` : ''}${backupPreview.quantitative.subjectFileBlobs ? `, PDFs ${backupPreview.quantitative.subjectFileBlobs}` : ''}` : ''}
              </p>
              {!!backupPreview.ytPlaylistsPreview?.length && (
                <p className="mt-0.5 text-[9px] text-[var(--muted)]">
                  YT Custom Playlists: {backupPreview.ytPlaylistsPreview.join(', ')}
                </p>
              )}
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
              setPreRestore(getPreRestoreMeta());
              setIdbInfo(await getIdbDatasetSummary());
              setStorageSafety(getStorageSafetyStatus());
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

      <div className="bento mt-3 p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[11px] font-bold">
            <Laptop size={13} className="text-[var(--accent-2)]" />
            PC Connect ↔ {b('NOVA')} Wi-Fi Sync
          </p>
          <span className="text-[9px] text-[var(--muted)]">LAN Port 48253</span>
        </div>
        <p className="mt-0.5 text-[9.5px] text-[var(--muted)]">
          Push encrypted or JSON backups directly to your Windows PC Connect folder over the same Wi-Fi, or restore backups stored on your PC.
        </p>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          <input
            value={pcCfg.host}
            onChange={e => setPcCfg(c => ({ ...c, host: e.target.value }))}
            placeholder="PC Wi-Fi IP (192.168.1.x)"
            aria-label="PC Connect LAN IP address"
            className="field col-span-2 text-[11px]"
          />
          <input
            value={pcCfg.pin}
            onChange={e => setPcCfg(c => ({ ...c, pin: e.target.value }))}
            placeholder="6-digit PIN"
            aria-label="PC Connect pairing PIN"
            className="field text-[11px]"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Btn
            small
            variant="soft"
            disabled={pcBusy}
            onClick={async () => {
              setPcBusy(true);
              const res = await pingPcConnectHost(pcCfg.host, pcCfg.pin);
              if (res.ok) {
                setPcCfg(c => ({ ...c, lastHostName: res.data.hostName }));
                setPcStatus(`Connected to ${res.data.hostName} (${res.data.fileCount} files visible)`);
                toast('PC Connect connected', { body: res.data.hostName });
              } else {
                setPcStatus(res.error);
                toast('PC Connect test failed', { body: res.error, urgency: 'hard' });
              }
              setPcBusy(false);
            }}
          >
            <Wifi size={12} /> Test PC
          </Btn>
          <Btn
            small
            variant="grad"
            disabled={pcBusy}
            onClick={async () => {
              setPcBusy(true);
              try {
                const exported = await exportSecureBackupDetailed(backupPass, { includeSmallMedia: includeMediaClips });
                const fileName = replaceOlder ? (lastBackupFile || 'nova-latest-backup.json') : `nova-v11.50-backup-${dayKey()}.json`;
                const up = await pushBackupToPcConnect(pcCfg.host, pcCfg.pin, fileName, exported.content, replaceOlder);
                if (up.ok) {
                  lsSet('nova_last_backup_at', new Date().toISOString());
                  setLastBackupFile(up.savedName);
                  setPcCfg(c => ({ ...c, lastSyncedAt: new Date().toISOString() }));
                  setPcStatus(`Saved to PC Received folder: ${up.savedName} (${fmtBytes(up.bytes)})`);
                  toast('Backup pushed to PC Connect', { body: `${up.savedName} (${fmtBytes(up.bytes)})` });
                  emitMascotEvent('proud', `Synced backup (${up.savedName}) to PC Connect!`, 'settings');
                } else {
                  setPcStatus(up.error);
                  toast('Push to PC failed', { body: up.error, urgency: 'hard' });
                }
              } catch (e) {
                const msg = e instanceof Error ? e.message : 'Unable to prepare backup.';
                setPcStatus(msg);
                toast('Backup error', { body: msg, urgency: 'hard' });
              } finally {
                setPcBusy(false);
              }
            }}
          >
            <Upload size={12} /> Send Backup to PC
          </Btn>
          <Btn
            small
            variant="soft"
            disabled={pcBusy}
            onClick={async () => {
              setPcBusy(true);
              const res = await listPcConnectFiles(pcCfg.host, pcCfg.pin);
              if (res.ok) {
                setPcFiles(res.files);
                setPcStatus(`Listed ${res.files.length} file(s) from PC Connect.`);
              } else {
                setPcStatus(res.error);
                toast('List files failed', { body: res.error, urgency: 'hard' });
              }
              setPcBusy(false);
            }}
          >
            <RefreshCw size={12} /> Pull File List
          </Btn>
        </div>
        {pcStatus && <p className="mt-1.5 text-[9.5px] text-[var(--accent-2)]">{pcStatus}</p>}
        {pcFiles.length > 0 && (
          <div className="mt-2 max-h-44 space-y-1 overflow-y-auto pr-0.5">
            {pcFiles.slice(0, 20).map(f => {
              const isBackup = /\.json$|\.nova$/i.test(f.name);
              return (
                <div key={`${f.scope}:${f.name}`} className="flex items-center justify-between gap-2 rounded-lg bg-white/[.04] px-2 py-1.5 text-[10px]">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{f.name}</p>
                    <p className="text-[8.5px] text-[var(--muted)]">{f.scope} · {fmtBytes(f.sizeBytes)}</p>
                  </div>
                  <Btn
                    small
                    variant="soft"
                    disabled={pcBusy}
                    onClick={async () => {
                      setPcBusy(true);
                      try {
                        const pulled = await fetchPcConnectFile(pcCfg.host, pcCfg.pin, f.name, f.scope);
                        if (!pulled.ok) {
                          toast('Pull failed', { body: pulled.error, urgency: 'hard' });
                          return;
                        }
                        if (isBackup) {
                          const r = await importSecureBackup(pulled.text, backupPass);
                          if (r.ok) {
                            applySettings(getSettings());
                            setSettingsState(getSettings());
                            setReminders(getReminders());
                            setPreRestore(getPreRestoreMeta());
                            setIdbInfo(await getIdbDatasetSummary());
                            setStorageSafety(getStorageSafetyStatus());
                            setBackupStatus({ ok: true, title: `Restored from PC Connect (${f.name})`, detail: `${r.restored} keys restored.` });
                            toast(`Restored ${f.name} from PC`, { body: `${r.restored} keys restored.` });
                            window.dispatchEvent(new CustomEvent('nova:xp'));
                          } else {
                            download(f.name, pulled.text, 'application/json');
                            toast('Saved file locally', { body: r.error || 'Not a NOVA backup; saved to device.' });
                          }
                        } else {
                          download(f.name, pulled.text, 'text/plain');
                          toast('Downloaded from PC Connect', { body: f.name });
                        }
                      } finally {
                        setPcBusy(false);
                      }
                    }}
                  >
                    <Download size={11} /> {isBackup ? 'Restore' : 'Save'}
                  </Btn>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Btn variant="soft" className="mt-2 w-full" onClick={() => { lsSet('nova_onboarding_done', false); toast('Setup guide re-enabled on Home'); }}>
        Re-open first-time setup wizard
      </Btn>
      <Btn variant="danger" className="mt-2 w-full" onClick={() => setConfirmClear(true)}><AlertTriangle size={13} /> Clear all {b('NOVA')} data…</Btn>
    </Accordion>
  );
}
