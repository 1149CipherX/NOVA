// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · REMOTE SELF-UPDATER (`src/lib/updater.ts`)
// Checks 1149CipherX/NOVA GitHub Releases for newer Web OTA bundles and signed
// Glasiar APKs. Downloads strictly from allowed HTTPS GitHub hosts, verifies
// SHA-256 digests when supplied by the release API, and hands off either to:
//   1) Instant Web OTA (native WebView interception + crash-loop rollback)
//   2) Android Package Installer via FileProvider (user confirms OS dialog)
// ═════════════════════════════════════════════════════════════════════════════
import {
  clearNativeStagedOta,
  getNativeUpdateCapabilities,
  getNovaNativeBridge,
  openExternalUrl,
  requestNativeInstallPermission,
  type NativeUpdateCapabilities,
} from './androidBridge';
import { NOVA_RELEASES_URL } from './creatorLinks';
import { netJson } from './netClient';
import { lsGet, lsSet } from './storage';

export const CURRENT_WEB_RELEASE_VERSION = '11.50.1015';
export const CURRENT_WEB_RELEASE_BUILD = 1015;
export const CURRENT_EXPECTED_APK_CODE = 1151018;
export const GITHUB_RELEASES_API_URL = 'https://api.github.com/repos/1149CipherX/NOVA/releases?per_page=8';
export const UPDATE_STATE_KEY = 'nova_update_state';

const ALLOWED_GITHUB_HOSTS = new Set([
  'api.github.com',
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
  'github-releases.githubusercontent.com',
]);

export interface ParsedNovaVersion {
  major: number;
  minor: number;
  build: number;
  label: string;
}

export interface RemoteReleaseAsset {
  name: string;
  url: string;
  size: number;
  sha256: string;
  contentType: string;
}

export interface RemoteReleaseInfo {
  tagName: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  notes: string;
  version: ParsedNovaVersion;
  apkAsset: RemoteReleaseAsset | null;
  webOtaAsset: RemoteReleaseAsset | null;
}

export interface StoredUpdateState {
  lastCheckedAt: string | null;
  lastError: string | null;
  autoCheckOnAbout: boolean;
  latestRelease: RemoteReleaseInfo | null;
}

export interface NativeUpdateProgressEvent {
  mode: 'apk' | 'ota';
  stage:
    | 'starting'
    | 'downloading'
    | 'verifying'
    | 'staging'
    | 'ota-ready'
    | 'installing'
    | 'needs-permission'
    | 'error';
  receivedBytes?: number;
  totalBytes?: number;
  percent?: number;
  version?: string;
  message?: string;
}

interface RawGithubAsset {
  name?: unknown;
  browser_download_url?: unknown;
  size?: unknown;
  digest?: unknown;
  content_type?: unknown;
}

interface RawGithubRelease {
  tag_name?: unknown;
  name?: unknown;
  draft?: unknown;
  prerelease?: unknown;
  published_at?: unknown;
  html_url?: unknown;
  body?: unknown;
  assets?: unknown;
}

export function isAllowedGithubReleaseUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_GITHUB_HOSTS.has(host) || host.endsWith('.githubusercontent.com');
  } catch {
    return false;
  }
}

export function parseNovaVersion(input: string | null | undefined): ParsedNovaVersion | null {
  if (!input) return null;
  const text = String(input).trim();
  const m = /(\d+)\.(\d+)\.(\d+)/.exec(text);
  if (!m) return null;
  const major = Number(m[1]);
  const minor = Number(m[2]);
  const build = Number(m[3]);
  if (![major, minor, build].every(Number.isFinite)) return null;
  return { major, minor, build, label: `${major}.${minor}.${build}` };
}

export function compareNovaVersions(a: ParsedNovaVersion, b: ParsedNovaVersion): number {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  return a.build - b.build;
}

function parseSha256Digest(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const m = /^(?:sha256:)?([a-f0-9]{64})$/i.exec(raw.trim());
  return m ? m[1].toLowerCase() : '';
}

function sanitizeNotes(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`+/g, '')
    .trim()
    .slice(0, 700);
}

function pickBestAsset(assets: RemoteReleaseAsset[], kind: 'apk' | 'ota'): RemoteReleaseAsset | null {
  if (kind === 'apk') {
    return (
      assets.find(a => /^NOVA_.*Glasiar\.apk$/i.test(a.name))
      ?? assets.find(a => /\.apk$/i.test(a.name))
      ?? null
    );
  }
  return (
    assets.find(a => /^nova-ota-index\.html$/i.test(a.name))
    ?? assets.find(a => /^nova-ota\.html$/i.test(a.name))
    ?? assets.find(a => /^index\.html$/i.test(a.name))
    ?? null
  );
}

export function parseGithubReleasesPayload(rawList: unknown): RemoteReleaseInfo | null {
  if (!Array.isArray(rawList)) return null;
  const parsedReleases: RemoteReleaseInfo[] = [];
  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const rel = item as RawGithubRelease;
    if (rel.draft === true) continue;
    const tagName = typeof rel.tag_name === 'string' ? rel.tag_name.trim() : '';
    const name = typeof rel.name === 'string' && rel.name.trim() ? rel.name.trim() : tagName;
    const htmlUrl = typeof rel.html_url === 'string' && isAllowedGithubReleaseUrl(rel.html_url)
      ? rel.html_url.trim()
      : NOVA_RELEASES_URL;
    const rawAssets = Array.isArray(rel.assets) ? rel.assets : [];
    const safeAssets: RemoteReleaseAsset[] = [];
    for (const a of rawAssets) {
      if (!a || typeof a !== 'object') continue;
      const ra = a as RawGithubAsset;
      const aName = typeof ra.name === 'string' ? ra.name.trim() : '';
      const aUrl = typeof ra.browser_download_url === 'string' ? ra.browser_download_url.trim() : '';
      const aSize = typeof ra.size === 'number' && Number.isFinite(ra.size) ? ra.size : 0;
      if (!aName || !isAllowedGithubReleaseUrl(aUrl)) continue;
      safeAssets.push({
        name: aName,
        url: aUrl,
        size: aSize,
        sha256: parseSha256Digest(ra.digest),
        contentType: typeof ra.content_type === 'string' ? ra.content_type : 'application/octet-stream',
      });
    }
    const apkAsset = pickBestAsset(safeAssets, 'apk');
    const webOtaAsset = pickBestAsset(safeAssets, 'ota');
    const version = parseNovaVersion(tagName) ?? parseNovaVersion(name) ?? parseNovaVersion(apkAsset?.name);
    if (!version) continue;
    parsedReleases.push({
      tagName: tagName || `v${version.label}`,
      name,
      publishedAt: typeof rel.published_at === 'string' ? rel.published_at : '',
      htmlUrl,
      notes: sanitizeNotes(rel.body),
      version,
      apkAsset,
      webOtaAsset,
    });
  }
  parsedReleases.sort((a, b) => compareNovaVersions(b.version, a.version));
  return parsedReleases[0] ?? null;
}

export function loadStoredUpdateState(): StoredUpdateState {
  const def: StoredUpdateState = {
    lastCheckedAt: null,
    lastError: null,
    autoCheckOnAbout: false,
    latestRelease: null,
  };
  const saved = lsGet<Partial<StoredUpdateState> | null>(UPDATE_STATE_KEY, null);
  if (!saved || typeof saved !== 'object') return def;
  return {
    lastCheckedAt: typeof saved.lastCheckedAt === 'string' ? saved.lastCheckedAt : null,
    lastError: typeof saved.lastError === 'string' ? saved.lastError : null,
    autoCheckOnAbout: Boolean(saved.autoCheckOnAbout),
    latestRelease: saved.latestRelease && typeof saved.latestRelease === 'object' ? (saved.latestRelease as RemoteReleaseInfo) : null,
  };
}

export function saveStoredUpdateState(next: StoredUpdateState): void {
  lsSet(UPDATE_STATE_KEY, next);
}

export function getInstalledVersionSnapshot(caps: NativeUpdateCapabilities = getNativeUpdateCapabilities()): {
  webVersion: ParsedNovaVersion;
  apkVersion: ParsedNovaVersion;
  apkVersionCode: number | null;
  runningWebOta: boolean;
} {
  const webVersion: ParsedNovaVersion = parseNovaVersion(CURRENT_WEB_RELEASE_VERSION) ?? {
    major: 11,
    minor: 50,
    build: CURRENT_WEB_RELEASE_BUILD,
    label: CURRENT_WEB_RELEASE_VERSION,
  };
  const nativeApkParsed = parseNovaVersion(caps.apkVersionName);
  const apkVersion = nativeApkParsed ?? webVersion;
  const runningWebOta = Boolean(
    caps.activeWebOtaBuild && nativeApkParsed && caps.activeWebOtaBuild > nativeApkParsed.build,
  );
  return {
    webVersion,
    apkVersion,
    apkVersionCode: caps.apkVersionCode,
    runningWebOta,
  };
}

export function evaluateReleaseAvailability(
  release: RemoteReleaseInfo | null,
  caps: NativeUpdateCapabilities = getNativeUpdateCapabilities(),
): {
  hasApkUpdate: boolean;
  hasWebOtaUpdate: boolean;
  hasAnyUpdate: boolean;
  webVersion: ParsedNovaVersion;
  apkVersion: ParsedNovaVersion;
} {
  const { webVersion, apkVersion } = getInstalledVersionSnapshot(caps);
  if (!release) {
    return { hasApkUpdate: false, hasWebOtaUpdate: false, hasAnyUpdate: false, webVersion, apkVersion };
  }
  const hasApkUpdate = compareNovaVersions(release.version, apkVersion) > 0;
  const hasWebOtaUpdate = Boolean(release.webOtaAsset) && compareNovaVersions(release.version, webVersion) > 0;
  const hasAnyUpdate = hasApkUpdate || hasWebOtaUpdate || compareNovaVersions(release.version, webVersion) > 0;
  return { hasApkUpdate, hasWebOtaUpdate, hasAnyUpdate, webVersion, apkVersion };
}

export async function checkForNovaUpdate(signal?: AbortSignal): Promise<{
  ok: boolean;
  release: RemoteReleaseInfo | null;
  error: string | null;
  checkedAt: string;
}> {
  const checkedAt = new Date().toISOString();
  const prev = loadStoredUpdateState();
  const res = await netJson<unknown>({
    providerId: 'github-releases',
    url: GITHUB_RELEASES_API_URL,
    timeoutMs: 12_000,
    maxBytes: 2 * 1024 * 1024,
    signal,
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) {
    const next: StoredUpdateState = {
      ...prev,
      lastCheckedAt: checkedAt,
      lastError: res.error.message,
    };
    saveStoredUpdateState(next);
    return { ok: false, release: prev.latestRelease, error: res.error.message, checkedAt };
  }
  const release = parseGithubReleasesPayload(res.data);
  if (!release) {
    const msg = 'No published Glasiar releases were found in 1149CipherX/NOVA.';
    saveStoredUpdateState({ ...prev, lastCheckedAt: checkedAt, lastError: msg });
    return { ok: false, release: prev.latestRelease, error: msg, checkedAt };
  }
  saveStoredUpdateState({
    ...prev,
    lastCheckedAt: checkedAt,
    lastError: null,
    latestRelease: release,
  });
  return { ok: true, release, error: null, checkedAt };
}

export function startApkUpdateFlow(release: RemoteReleaseInfo): { started: boolean; fallbackOpened: boolean; message: string } {
  const asset = release.apkAsset;
  const caps = getNativeUpdateCapabilities();
  if (asset && isAllowedGithubReleaseUrl(asset.url) && caps.supportsApkInstall) {
    const bridge = getNovaNativeBridge();
    if (bridge?.startSelfUpdate) {
      try {
        const raw = bridge.startSelfUpdate(
          asset.url,
          'apk',
          asset.sha256,
          release.version.label,
          release.version.build,
        );
        const parsed = JSON.parse(raw || '{}') as { ok?: boolean; message?: string };
        if (parsed.ok) {
          return { started: true, fallbackOpened: false, message: parsed.message || 'Downloading signed APK update…' };
        }
        return { started: false, fallbackOpened: false, message: parsed.message || 'Could not start APK update.' };
      } catch (err) {
        return { started: false, fallbackOpened: false, message: err instanceof Error ? err.message : 'Native updater error.' };
      }
    }
  }
  const fallbackUrl = asset && isAllowedGithubReleaseUrl(asset.url) ? asset.url : release.htmlUrl;
  void openExternalUrl(fallbackUrl);
  return {
    started: false,
    fallbackOpened: true,
    message: 'Opening GitHub Release APK download in your browser…',
  };
}

export async function startWebOtaUpdateFlow(release: RemoteReleaseInfo): Promise<{
  started: boolean;
  swUpdated?: boolean;
  fallbackOpened?: boolean;
  message: string;
}> {
  const caps = getNativeUpdateCapabilities();
  const asset = release.webOtaAsset;
  if (asset && isAllowedGithubReleaseUrl(asset.url) && caps.supportsWebOta) {
    const bridge = getNovaNativeBridge();
    if (bridge?.startSelfUpdate) {
      try {
        const raw = bridge.startSelfUpdate(
          asset.url,
          'ota',
          asset.sha256,
          release.version.label,
          release.version.build,
        );
        const parsed = JSON.parse(raw || '{}') as { ok?: boolean; message?: string };
        if (parsed.ok) {
          return { started: true, message: parsed.message || 'Downloading instant Web OTA bundle…' };
        }
        return { started: false, message: parsed.message || 'Could not start Web OTA update.' };
      } catch (err) {
        return { started: false, message: err instanceof Error ? err.message : 'Native Web OTA error.' };
      }
    }
  }
  // Web / PWA Service Worker fallback
  try {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.update();
        return {
          started: false,
          swUpdated: true,
          message: 'Checked offline Service Worker cache. Reload if a newer web bundle is ready, or download the APK from GitHub.',
        };
      }
    }
  } catch { /* ignore */ }
  void openExternalUrl(release.htmlUrl || NOVA_RELEASES_URL);
  return {
    started: false,
    fallbackOpened: true,
    message: 'Web OTA bundle is not attached to this release or running outside Glasiar shell — opened GitHub Releases.',
  };
}

export function retryNativeApkInstall(): { ok: boolean; message: string } {
  const bridge = getNovaNativeBridge();
  if (!bridge?.installStagedApk) return { ok: false, message: 'Native installer bridge not available.' };
  try {
    const parsed = JSON.parse(bridge.installStagedApk() || '{}') as { ok?: boolean; message?: string };
    return { ok: !!parsed.ok, message: parsed.message || (parsed.ok ? 'Installer opened.' : 'Could not open installer.') };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Could not open installer.' };
  }
}

export function revertToBundledWebUi(): void {
  clearNativeStagedOta();
  if (typeof window !== 'undefined') window.location.reload();
}

export function openInstallPermissionSettings(): void {
  requestNativeInstallPermission();
}
