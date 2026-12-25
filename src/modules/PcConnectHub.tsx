import { Download, ExternalLink, FolderOpen, Laptop, RefreshCw, ShieldCheck, Upload, Wifi } from 'lucide-react';
import { useState } from 'react';
import { openExternalUrl } from '@/lib/androidBridge';
import { fetchPcConnectFile, listPcConnectFiles, pingPcConnectHost, pushBackupToPcConnect, type PcConnectConfig, type PcConnectFileEntry } from '@/lib/pcConnectBridge';
import { sfx } from '@/lib/sfx';
import { applySettings, exportSecureBackupDetailed, getSettings, importSecureBackup, lsSet } from '@/lib/storage';
import { dayKey, download, fmtBytes, toast } from '@/lib/utils';
import { Btn, Chip, ModuleShell, Section, useLocalState, type ModuleProps } from '@/components/ui';

export default function PcConnectHub({ onBack, onNavigate }: ModuleProps) {
  const [cfg, setCfg] = useLocalState<PcConnectConfig>('nova_pc_connect_cfg', { host: '', pin: '' });
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [files, setFiles] = useState<PcConnectFileEntry[]>([]);
  const [passphrase, setPassphrase] = useState('');
  const [replaceOlder, setReplaceOlder] = useLocalState<boolean>('nova_backup_overwrite_mode', false);
  const [includeMedia, setIncludeMedia] = useLocalState<boolean>('nova_backup_include_media', true);
  const [lastBackupName, setLastBackupName] = useLocalState<string>('nova_last_backup_filename', '');

  const testConnection = async () => {
    setBusy(true);
    const res = await pingPcConnectHost(cfg.host, cfg.pin);
    if (res.ok) {
      sfx('success', true);
      setCfg(c => ({ ...c, lastHostName: res.data.hostName }));
      setStatus({ ok: true, msg: `Paired with ${res.data.hostName} · ${res.data.fileCount} shared/received file(s)` });
      toast('PC Connect ready', { body: res.data.hostName });
    } else {
      sfx('error', true);
      setStatus({ ok: false, msg: res.error });
    }
    setBusy(false);
  };

  const pushBackup = async () => {
    setBusy(true);
    try {
      const exported = await exportSecureBackupDetailed(passphrase, { includeSmallMedia: includeMedia });
      const fileName = replaceOlder ? (lastBackupName || 'nova-latest-backup.json') : `nova-v11.50-backup-${dayKey()}.json`;
      const up = await pushBackupToPcConnect(cfg.host, cfg.pin, fileName, exported.content, replaceOlder);
      if (up.ok) {
        sfx('success', true);
        lsSet('nova_last_backup_at', new Date().toISOString());
        setLastBackupName(up.savedName);
        setCfg(c => ({ ...c, lastSyncedAt: new Date().toISOString() }));
        setStatus({ ok: true, msg: `Pushed ${up.savedName} (${fmtBytes(up.bytes)}) to PC Connect Received folder.` });
        toast('Backup saved on PC', { body: up.savedName });
      } else {
        sfx('error', true);
        setStatus({ ok: false, msg: up.error });
      }
    } catch (e) {
      setStatus({ ok: false, msg: e instanceof Error ? e.message : 'Could not build backup.' });
    } finally {
      setBusy(false);
    }
  };

  const refreshFiles = async () => {
    setBusy(true);
    const res = await listPcConnectFiles(cfg.host, cfg.pin);
    if (res.ok) {
      sfx('tap', true);
      setFiles(res.files);
      setStatus({ ok: true, msg: `Loaded ${res.files.length} file(s) from ${cfg.lastHostName || 'PC Connect'}` });
    } else {
      sfx('error', true);
      setStatus({ ok: false, msg: res.error });
    }
    setBusy(false);
  };

  const pullFile = async (f: PcConnectFileEntry) => {
    setBusy(true);
    try {
      const res = await fetchPcConnectFile(cfg.host, cfg.pin, f.name, f.scope);
      if (!res.ok) { sfx('error', true); setStatus({ ok: false, msg: res.error }); return; }
      if (/\.json$|\.nova$/i.test(f.name)) {
        const r = await importSecureBackup(res.text, passphrase);
        if (r.ok) {
          applySettings(getSettings());
          sfx('success', true);
          setStatus({ ok: true, msg: `Restored ${f.name} (${r.restored} keys + liked audio & settings)` });
          toast('Restored from PC Connect', { body: f.name });
          window.dispatchEvent(new CustomEvent('nova:xp'));
          return;
        }
      }
      download(f.name, res.text, 'text/plain');
      sfx('tap', true);
      toast('Saved locally', { body: f.name });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModuleShell title="PC Connect Hub" sub="LAN Wi-Fi sync · Shared files · Backup bridge (Port 48253)" onBack={onBack} icon={<Laptop size={17} />}>
      <div className="bento-hero mb-3 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="micro text-[var(--accent-2)]">Windows ↔ Phone Wi-Fi Bridge</p>
            <p className="mt-0.5 text-[13px] font-bold">{cfg.lastHostName || 'Connect to PC Connect Host'}</p>
            <p className="mt-0.5 text-[10px] text-[var(--muted)]">
              {cfg.lastSyncedAt ? `Last synced: ${new Date(cfg.lastSyncedAt).toLocaleString()}` : 'Same Wi-Fi / Hotspot required · Zero internet cloud needed'}
            </p>
          </div>
          <Chip tone={status?.ok ? 'ok' : 'accent'}>{status?.ok ? 'Linked' : 'Port 48253'}</Chip>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          <input
            value={cfg.host}
            onChange={e => setCfg(c => ({ ...c, host: e.target.value }))}
            placeholder="PC Wi-Fi IP (192.168.1.x)"
            aria-label="PC IP"
            className="field col-span-2 text-[11px]"
          />
          <input
            value={cfg.pin}
            onChange={e => setCfg(c => ({ ...c, pin: e.target.value }))}
            placeholder="6-digit PIN"
            aria-label="PC PIN"
            className="field text-[11px]"
          />
        </div>
        <input
          type="password"
          value={passphrase}
          onChange={e => setPassphrase(e.target.value)}
          placeholder="Optional AES-256-GCM backup passphrase…"
          aria-label="PC backup passphrase"
          className="field mt-1.5 text-[11px]"
        />
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <Btn small variant="soft" disabled={busy} onClick={() => void testConnection()}><Wifi size={12} /> Test PC</Btn>
          <Btn small variant="grad" disabled={busy} onClick={() => void pushBackup()}><Upload size={12} /> Push Backup</Btn>
          <Btn small variant="soft" disabled={busy} onClick={() => void refreshFiles()}><RefreshCw size={12} /> Refresh Files</Btn>
        </div>
        {status && (
          <p className={`mt-2 text-[10px] font-semibold ${status.ok ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}`}>{status.msg}</p>
        )}
      </div>

      <Section title={`PC Shared & Received Files (${files.length})`} right={<FolderOpen size={13} className="text-[var(--accent-2)]" />}>
        {files.length === 0 ? (
          <div className="bento p-3.5 text-[10.5px] leading-relaxed text-[var(--muted)]">
            Enter the Wi-Fi IP and 6-digit PIN shown in your Windows <b>PC Connect</b> window, then tap <b>Refresh Files</b> to browse Shared files or restore backups straight onto this phone.
          </div>
        ) : (
          <div className="space-y-1.5">
            {files.map(f => (
              <div key={`${f.scope}:${f.name}`} className="bento flex items-center justify-between gap-2 p-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-bold">{f.name}</p>
                  <p className="text-[9px] text-[var(--muted)]">{f.scope} · {fmtBytes(f.sizeBytes)}</p>
                </div>
                <Btn small variant="soft" disabled={busy} onClick={() => void pullFile(f)}>
                  <Download size={12} /> {/\.json$|\.nova$/i.test(f.name) ? 'Restore' : 'Pull'}
                </Btn>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Backup Preferences & Links">
        <div className="bento space-y-2 p-3 text-[10.5px]">
          <label className="flex items-center justify-between">
            <span>Include liked audio music &amp; bounded clips</span>
            <input type="checkbox" checked={includeMedia} onChange={e => setIncludeMedia(e.target.checked)} className="h-4 w-4" />
          </label>
          <label className="flex items-center justify-between">
            <span>Overwrite latest backup file on PC</span>
            <input type="checkbox" checked={replaceOlder} onChange={e => setReplaceOlder(e.target.checked)} className="h-4 w-4" />
          </label>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <Btn small variant="soft" onClick={() => onNavigate('settings', 'backup')}><ShieldCheck size={12} /> Full Backup Settings</Btn>
            <Btn small variant="soft" onClick={() => void openExternalUrl('https://github.com/1149CipherX/PC-Connect')}>
              <ExternalLink size={12} /> PC Connect GitHub
            </Btn>
          </div>
        </div>
      </Section>
    </ModuleShell>
  );
}
