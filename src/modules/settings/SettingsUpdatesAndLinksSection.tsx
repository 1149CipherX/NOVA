import { useEffect, useState } from 'react';
import { Coffee, Download, ExternalLink, FolderGit2, GitBranch, Info, RefreshCw, RotateCcw, ShieldCheck, Sparkles, UploadCloud } from 'lucide-react';
import { getNativeUpdateCapabilities, openExternalUrl, type NativeUpdateCapabilities } from '@/lib/androidBridge';
import { useBrand } from '@/lib/brand';
import {
  DEFAULT_SUPPORT_URL,
  getCreatorInfoLinks,
  getOtherProjectLinks,
  getSupportUrl,
  isCustomSupportUrl,
  setSupportUrl,
} from '@/lib/creatorLinks';
import {
  checkForNovaUpdate,
  evaluateReleaseAvailability,
  getInstalledVersionSnapshot,
  loadStoredUpdateState,
  openInstallPermissionSettings,
  retryNativeApkInstall,
  revertToBundledWebUi,
  saveStoredUpdateState,
  startApkUpdateFlow,
  startWebOtaUpdateFlow,
  type NativeUpdateProgressEvent,
  type StoredUpdateState,
} from '@/lib/updater';
import { Accordion, Btn, Chip, Toggle } from '@/components/ui';
import { fmtBytes, toast } from '@/lib/utils';

interface SettingsUpdatesAndLinksSectionProps {
  defaultOpen: boolean;
}

export function SettingsUpdatesAndLinksSection({ defaultOpen }: SettingsUpdatesAndLinksSectionProps) {
  const b = useBrand();
  const [caps, setCaps] = useState<NativeUpdateCapabilities>(() => getNativeUpdateCapabilities());
  const [updateState, setUpdateState] = useState<StoredUpdateState>(() => loadStoredUpdateState());
  const [checking, setChecking] = useState(false);
  const [nativeProgress, setNativeProgress] = useState<NativeUpdateProgressEvent | null>(null);

  const [supportUrl, setSupportUrlState] = useState<string>(() => getSupportUrl());
  const [editingSupport, setEditingSupport] = useState(false);
  const [supportDraft, setSupportDraft] = useState<string>(() => (isCustomSupportUrl() ? getSupportUrl() : ''));
  const [supportErr, setSupportErr] = useState<string | null>(null);

  const installed = getInstalledVersionSnapshot(caps);
  const availability = evaluateReleaseAvailability(updateState.latestRelease, caps);
  const infoLinks = getCreatorInfoLinks();
  const projectLinks = getOtherProjectLinks();

  useEffect(() => {
    const onNativeProgress = (ev: Event) => {
      const detail = (ev as CustomEvent<NativeUpdateProgressEvent>).detail;
      if (!detail || typeof detail !== 'object') return;
      setNativeProgress(detail);
      setCaps(getNativeUpdateCapabilities());
    };
    window.addEventListener('nova:native-update', onNativeProgress);
    return () => window.removeEventListener('nova:native-update', onNativeProgress);
  }, []);

  const runCheck = async (silent = false) => {
    if (checking) return;
    setChecking(true);
    try {
      const res = await checkForNovaUpdate();
      setUpdateState(loadStoredUpdateState());
      setCaps(getNativeUpdateCapabilities());
      if (!silent) {
        if (res.ok && res.release) {
          const ev = evaluateReleaseAvailability(res.release, getNativeUpdateCapabilities());
          toast(
            ev.hasAnyUpdate ? `Update found: ${res.release.tagName}` : `NOVA ${installed.webVersion.label} is up to date`,
            { body: ev.hasAnyUpdate ? 'Choose Web OTA or APK update below.' : 'No newer release on GitHub yet.' },
          );
        } else if (res.error) {
          toast('Update check could not complete', { body: res.error });
        }
      }
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (updateState.autoCheckOnAbout && !updateState.latestRelease) {
      void runCheck(true);
    }
    // Intentionally run once on mount if user enabled auto-check.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleAutoCheck = (enabled: boolean) => {
    const next = { ...loadStoredUpdateState(), autoCheckOnAbout: enabled };
    saveStoredUpdateState(next);
    setUpdateState(next);
  };

  const handleSaveSupport = () => {
    const res = setSupportUrl(supportDraft);
    if (!res.ok) {
      setSupportErr(res.error);
      return;
    }
    setSupportErr(null);
    setSupportUrlState(res.url);
    setSupportDraft(res.isCustom ? res.url : '');
    setEditingSupport(false);
    toast(res.isCustom ? 'Support link updated' : 'Using default GitHub profile link');
  };

  const busyDownloading =
    nativeProgress?.stage === 'starting' ||
    nativeProgress?.stage === 'downloading' ||
    nativeProgress?.stage === 'verifying' ||
    nativeProgress?.stage === 'staging';

  return (
    <>
      <Accordion
        title={
          <span className="flex items-center gap-1.5">
            <UploadCloud size={13} className="text-[var(--accent-2)]" />
            {b('Remote Updates · Web OTA & APK')}
            {availability.hasAnyUpdate && <Chip tone="warn">New</Chip>}
          </span>
        }
        defaultOpen={defaultOpen || availability.hasAnyUpdate}
      >
        <div className="space-y-2.5 text-[10.5px]">
          <div className="bento flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            <div className="min-w-0">
              <p className="font-bold text-[var(--ink)]">
                {b('NOVA')} v{installed.webVersion.label}
                {installed.apkVersionCode ? <span className="ml-1.5 text-[9.5px] font-normal text-[var(--muted)]">(APK #{installed.apkVersionCode})</span> : null}
              </p>
              <p className="text-[9.5px] text-[var(--muted)]">
                {installed.runningWebOta
                  ? `Running live Web OTA over APK v${installed.apkVersion.label}`
                  : caps.supportsApkInstall
                    ? 'Native APK + Web OTA updater active'
                    : 'Web / PWA mode — APK installs open GitHub Releases'}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-1">
              {caps.supportsWebOta && <Chip tone="ok">OTA Ready</Chip>}
              {caps.supportsApkInstall && (
                <Chip tone={caps.canRequestPackageInstalls ? 'ok' : 'accent'}>
                  {caps.canRequestPackageInstalls ? 'Installer Allowed' : 'Permission Needed'}
                </Chip>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Btn small variant="grad" disabled={checking || busyDownloading} onClick={() => void runCheck(false)}>
              <RefreshCw size={12} className={checking ? 'animate-spin' : ''} />
              {checking ? 'Checking GitHub…' : 'Check for Updates'}
            </Btn>
            {caps.hasStagedApk && !busyDownloading && (
              <Btn
                small
                variant="soft"
                onClick={() => {
                  const res = retryNativeApkInstall();
                  if (!res.ok) toast('APK Installer', { body: res.message });
                }}
              >
                <Download size={12} /> Install Downloaded APK
              </Btn>
            )}
            {installed.runningWebOta && (
              <Btn small variant="ghost" onClick={revertToBundledWebUi}>
                <RotateCcw size={12} /> Revert Web OTA
              </Btn>
            )}
          </div>

          <div className="bento flex items-center justify-between gap-2 px-3 py-2">
            <div>
              <span className="block text-[11px] font-semibold">Auto-check GitHub when opening About</span>
              <span className="text-[9.5px] text-[var(--muted)]">Off by default — only connects to api.github.com when enabled or tapped</span>
            </div>
            <Toggle checked={updateState.autoCheckOnAbout} onChange={handleToggleAutoCheck} label="Auto-check updates in About" />
          </div>

          {nativeProgress && (
            <div className="bento space-y-1.5 border border-[var(--accent)]/30 px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold capitalize text-[var(--ink)]">
                  {nativeProgress.mode === 'ota' ? 'Web OTA' : 'APK Update'} · {nativeProgress.stage.replace('-', ' ')}
                </span>
                {typeof nativeProgress.percent === 'number' && nativeProgress.percent > 0 && (
                  <span className="text-[10px] font-bold text-[var(--accent-2)]">{nativeProgress.percent}%</span>
                )}
              </div>
              {busyDownloading && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="grad h-full transition-all"
                    style={{ width: `${Math.max(4, Math.min(100, nativeProgress.percent ?? 12))}%` }}
                  />
                </div>
              )}
              {nativeProgress.message && <p className="text-[10px] text-[var(--muted)]">{nativeProgress.message}</p>}
              {nativeProgress.stage === 'ota-ready' && (
                <Btn small variant="grad" onClick={() => window.location.reload()}>
                  <Sparkles size={12} /> Reload NOVA Now
                </Btn>
              )}
              {nativeProgress.stage === 'needs-permission' && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <Btn small variant="grad" onClick={openInstallPermissionSettings}>
                    <ShieldCheck size={12} /> Allow Unknown Apps
                  </Btn>
                  <Btn
                    small
                    variant="soft"
                    onClick={() => {
                      const r = retryNativeApkInstall();
                      if (!r.ok) toast('Installer', { body: r.message });
                    }}
                  >
                    Open Installer Again
                  </Btn>
                </div>
              )}
            </div>
          )}

          {updateState.lastError && (
            <p className="rounded-xl border border-amber-400/25 bg-amber-500/10 px-2.5 py-2 text-[10px] text-[var(--warn)]">
              Last check note: {updateState.lastError}
            </p>
          )}

          {updateState.latestRelease && (
            <div className="bento space-y-2 px-3 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[var(--ink)]">
                    Latest GitHub Release: {updateState.latestRelease.tagName}
                  </p>
                  <p className="text-[9.5px] text-[var(--muted)]">
                    v{updateState.latestRelease.version.label}
                    {updateState.latestRelease.publishedAt
                      ? ` · ${new Date(updateState.latestRelease.publishedAt).toLocaleDateString()}`
                      : ''}
                    {updateState.latestRelease.apkAsset?.size
                      ? ` · ${fmtBytes(updateState.latestRelease.apkAsset.size)}`
                      : ''}
                  </p>
                </div>
                <Chip tone={availability.hasAnyUpdate ? 'warn' : 'ok'}>
                  {availability.hasAnyUpdate ? 'Update Available' : 'Latest Installed'}
                </Chip>
              </div>

              {updateState.latestRelease.notes && (
                <p className="max-h-24 overflow-y-auto whitespace-pre-line rounded-lg bg-white/[.03] p-2 text-[10px] leading-relaxed text-[var(--muted)]">
                  {updateState.latestRelease.notes}
                </p>
              )}

              <div className="flex flex-wrap gap-1.5">
                {updateState.latestRelease.webOtaAsset && (
                  <Btn
                    small
                    variant={availability.hasWebOtaUpdate ? 'grad' : 'soft'}
                    disabled={busyDownloading}
                    onClick={() => {
                      void startWebOtaUpdateFlow(updateState.latestRelease!).then(r => {
                        toast(r.started ? 'Web OTA started' : 'Web Update', { body: r.message });
                      });
                    }}
                  >
                    <Sparkles size={12} /> {availability.hasWebOtaUpdate ? 'Instant Web Update (OTA)' : 'Re-sync Web OTA'}
                  </Btn>
                )}
                {updateState.latestRelease.apkAsset && (
                  <Btn
                    small
                    variant={availability.hasApkUpdate ? 'grad' : 'soft'}
                    disabled={busyDownloading}
                    onClick={() => {
                      const r = startApkUpdateFlow(updateState.latestRelease!);
                      toast(r.started ? 'APK Download started' : 'APK Release', { body: r.message });
                    }}
                  >
                    <Download size={12} />
                    {caps.supportsApkInstall
                      ? (availability.hasApkUpdate ? 'Download & Install APK' : 'Reinstall Release APK')
                      : 'Download APK'}
                  </Btn>
                )}
                <Btn small variant="ghost" onClick={() => void openExternalUrl(updateState.latestRelease!.htmlUrl)}>
                  <ExternalLink size={12} /> View Release Notes
                </Btn>
              </div>
              {caps.supportsApkInstall && (
                <p className="text-[9px] text-[var(--muted)]">
                  APK upgrades verify SHA-256 (when listed by GitHub) and open Android&apos;s system confirm-install sheet while keeping your data and backups intact.
                </p>
              )}
            </div>
          )}

          {updateState.lastCheckedAt && (
            <p className="px-1 text-[9.5px] text-[var(--muted)]">
              Last checked: {new Date(updateState.lastCheckedAt).toLocaleString()}
            </p>
          )}
        </div>
      </Accordion>

      <Accordion
        title={
          <span className="flex items-center gap-1.5">
            <FolderGit2 size={13} className="text-[var(--accent-2)]" />
            GitHub, Other Projects &amp; Support
          </span>
        }
        defaultOpen={defaultOpen}
      >
        <div className="space-y-3 text-[10.5px]">
          <div className="rounded-xl border border-amber-400/25 bg-[radial-gradient(circle_at_10%_20%,rgba(245,158,11,0.16),transparent_65%)] p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 font-bold text-[var(--ink)]">
                  <Coffee size={13} className="text-amber-300" /> Buy Me a Coffee / Support Sami
                </p>
                <p className="truncate text-[9.5px] text-[var(--muted)]">
                  {supportUrl === DEFAULT_SUPPORT_URL ? 'Using Sami’s GitHub profile until you add a donation URL' : supportUrl}
                </p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <Btn small variant="grad" onClick={() => void openExternalUrl(supportUrl)}>
                  <Coffee size={12} /> Support
                </Btn>
                <Btn small variant="soft" onClick={() => setEditingSupport(v => !v)}>
                  {editingSupport ? 'Cancel' : 'Edit URL'}
                </Btn>
              </div>
            </div>
            {editingSupport && (
              <div className="mt-2 space-y-1.5 border-t border-white/10 pt-2">
                <input
                  value={supportDraft}
                  onChange={e => setSupportDraft(e.target.value)}
                  placeholder="https://buymeacoffee.com/... or https://ko-fi.com/..."
                  aria-label="Custom Buy Me a Coffee or Support URL"
                  className="field text-[11px]"
                />
                {supportErr && <p className="text-[9.5px] text-[var(--warn)]">{supportErr}</p>}
                <div className="flex flex-wrap gap-1.5">
                  <Btn small variant="grad" onClick={handleSaveSupport}>Save Support URL</Btn>
                  <Btn
                    small
                    variant="ghost"
                    onClick={() => {
                      setSupportDraft('');
                      const res = setSupportUrl('');
                      if (res.ok) {
                        setSupportUrlState(res.url);
                        setSupportErr(null);
                        setEditingSupport(false);
                        toast('Reset to default GitHub profile link');
                      }
                    }}
                  >
                    Use Default Profile
                  </Btn>
                </div>
              </div>
            )}
          </div>

          <div>
            <p className="micro mb-1.5 flex items-center gap-1 px-0.5 text-[var(--muted)]">
              <Info size={11} /> Information &amp; Documentation
            </p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {infoLinks.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void openExternalUrl(item.url)}
                  className="bento flex items-center justify-between gap-2 px-3 py-2 text-left transition-transform active:scale-[.99]"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-bold text-[var(--ink)]">{item.title}</span>
                    <span className="block truncate text-[9.5px] text-[var(--muted)]">{item.subtitle}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-[9.5px] font-bold text-[var(--accent-2)]">
                    {item.badge} <ExternalLink size={11} />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="micro mb-1.5 flex items-center gap-1 px-0.5 text-[var(--muted)]">
              <GitBranch size={11} /> Other Projects by Sami (@1149CipherX)
            </p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {projectLinks.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void openExternalUrl(item.url)}
                  className="bento flex items-center justify-between gap-2 px-3 py-2 text-left transition-transform active:scale-[.99]"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-bold text-[var(--ink)]">{item.title}</span>
                    <span className="block truncate text-[9.5px] text-[var(--muted)]">{item.subtitle}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-[9.5px] font-bold text-[var(--accent-2)]">
                    {item.badge} <ExternalLink size={11} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Accordion>
    </>
  );
}
