// Unified Android / Capacitor / AppMint / WebToApk / WebView device integration layer.
// Replaces fragile desktop-browser assumptions with real compiled Capacitor plugins
// (App, Browser, Clipboard, Device, Filesystem, FileViewer, Geolocation, Haptics,
// KeepAwake, LocalNotifications, Network, PrivacyScreen, ScreenOrientation, Share,
// SplashScreen, StatusBar, Toast) plus WebToApk & WebView fallbacks.

export interface AndroidCapabilities {
  isAndroidWebView: boolean;
  hasCapacitor: boolean;
  hasAppMint: boolean;
  hasWebToApk: boolean;
  hasWebToApkFs: boolean;
  hasAndroidInterface: boolean;
  hasLocalNotifications: boolean;
  hasNativeBiometric: boolean;
  hasShare: boolean;
  hasFilesystem: boolean;
  hasFileViewer: boolean;
  hasBrowserPlugin: boolean;
  hasStatusBar: boolean;
  hasPrivacyScreen: boolean;
  hasKeepAwake: boolean;
  hasDeviceInfo: boolean;
  hasNetworkPlugin: boolean;
  hasScreenOrientation: boolean;
  hasGeolocationPlugin: boolean;
  supportsWakeLock: boolean;
  deviceMemoryGb: number | null;
  hardwareThreads: number | null;
  saveData: boolean;
  isLowEndDevice: boolean;
}

interface CapListenerHandle { remove?: () => void }
interface CapAppPlugin {
  addListener?: (
    event: 'backButton' | 'appStateChange',
    cb: (info: { canGoBack?: boolean; isActive?: boolean }) => void,
  ) => Promise<CapListenerHandle> | CapListenerHandle;
  exitApp?: () => void;
}
interface CapHapticsPlugin {
  impact?: (opts?: { style?: string }) => Promise<unknown>;
  vibrate?: (opts?: { duration?: number }) => Promise<unknown>;
}
interface CapSharePlugin {
  share?: (opts: { title?: string; text?: string; url?: string; files?: string[]; dialogTitle?: string }) => Promise<unknown>;
}
interface CapBrowserPlugin {
  open?: (opts: { url: string; presentationStyle?: string; toolbarColor?: string }) => Promise<unknown>;
}
interface CapClipboardPlugin {
  write?: (opts: { string: string }) => Promise<unknown>;
  read?: () => Promise<{ value?: string; type?: string }>;
}
interface CapDevicePlugin {
  getInfo?: () => Promise<{ model?: string; platform?: string; operatingSystem?: string; osVersion?: string; manufacturer?: string; memUsed?: number; webViewVersion?: string }>;
  getBatteryInfo?: () => Promise<{ batteryLevel?: number; isCharging?: boolean }>;
}
interface CapFilesystemPlugin {
  writeFile?: (opts: { path: string; data: string; directory?: string; encoding?: string; recursive?: boolean }) => Promise<{ uri?: string }>;
  readdir?: (opts: { path: string; directory?: string }) => Promise<{ files?: Array<string | { name: string; type?: string; size?: number; uri?: string }> }>;
  readFile?: (opts: { path: string; directory?: string; encoding?: string }) => Promise<{ data?: string }>;
  deleteFile?: (opts: { path: string; directory?: string }) => Promise<unknown>;
  getUri?: (opts: { path: string; directory?: string }) => Promise<{ uri?: string }>;
}
interface CapFileViewerPlugin {
  openDocumentFromLocalPath?: (opts: { path: string; title?: string }) => Promise<unknown>;
}
interface CapKeepAwakePlugin {
  keepAwake?: () => Promise<unknown>;
  allowSleep?: () => Promise<unknown>;
}
interface CapNetworkPlugin {
  getStatus?: () => Promise<{ connected?: boolean; connectionType?: string }>;
  addListener?: (event: 'networkStatusChange', cb: (status: { connected?: boolean; connectionType?: string }) => void) => Promise<CapListenerHandle> | CapListenerHandle;
}
interface CapPrivacyScreenPlugin {
  enable?: () => Promise<unknown>;
  disable?: () => Promise<unknown>;
}
interface CapScreenOrientationPlugin {
  lock?: (opts: { orientation: 'portrait' | 'landscape' | 'portrait-primary' | 'landscape-primary' }) => Promise<unknown>;
  unlock?: () => Promise<unknown>;
}
interface CapStatusBarPlugin {
  setBackgroundColor?: (opts: { color: string }) => Promise<unknown>;
  setStyle?: (opts: { style: 'DARK' | 'LIGHT' | 'DEFAULT' }) => Promise<unknown>;
  hide?: () => Promise<unknown>;
  show?: () => Promise<unknown>;
}
interface CapSplashScreenPlugin {
  hide?: (opts?: { fadeOutDuration?: number }) => Promise<unknown>;
}
interface CapGeolocationPlugin {
  getCurrentPosition?: (opts?: { enableHighAccuracy?: boolean; timeout?: number; maximumAge?: number }) => Promise<{ coords: { latitude: number; longitude: number } }>;
}
interface CapToastPlugin {
  show?: (opts: { text: string; duration?: 'short' | 'long'; position?: 'top' | 'center' | 'bottom' }) => Promise<unknown>;
}

/** Native NOVA Android WebView bridge injected as `window.NovaNative` by the APK. */
export interface NovaNativeBridge {
  /** Enables the launcher icon alias: 0 = existing `ic_nova`, 1..16 = upright emotion icons. */
  setLauncherIcon?: (index: number) => void;
  /** No-op hook kept so situational icon sync never overrides event-driven icon changes. */
  updateLauncherIcon?: (id: string, label: string) => void;
  /** Pushes the cached Daily Brief snapshot (weather, top headline, streak) to the home-screen widget + quick-settings tile. */
  updateDailyBriefWidget?: (snapshotJson: string) => void;
  /** Opens Android's Text-to-speech settings / voice-data installer. */
  openTtsVoiceInstaller?: () => void;
  /** Speaks text through Android's system TextToSpeech engine (downloadable voices). */
  speakText?: (text: string, lang?: string) => void;
  stopSpeaking?: () => void;
  getTtsState?: () => string;
  getTtsEngine?: () => string;
  /** Returns JSON describing native APK version, OTA status, and package-install capability. */
  getUpdateInfo?: () => string;
  /** Opens Android's "Install unknown apps" permission screen for NOVA. */
  requestInstallPermission?: () => void;
  /** Downloads an HTTPS GitHub release asset (.apk or Web OTA index.html), verifies SHA-256, and stages/launches install. */
  startSelfUpdate?: (
    url: string,
    mode: 'apk' | 'ota',
    expectedSha256: string,
    versionLabel: string,
    buildNumber: number,
  ) => string;
  /** Retries launching the OS installer for an already-downloaded verified APK in cache. */
  installStagedApk?: () => string;
  /** Removes any staged Web OTA bundle so the next reload falls back to the APK's bundled UI. */
  clearStagedOta?: () => void;
  /** Confirms the active Web OTA booted cleanly (prevents crash-loop rollback). */
  confirmOtaBoot?: (versionLabel: string) => void;
  /** Arms, reschedules or cancels Android's configurable background JobScheduler sync for widgets & cache. */
  scheduleHourlySync?: (enabled: boolean, configJson: string) => void;
  /** Returns latest cached weather/headline/wiki fetched by background Android JobService. */
  getNativeHourlyCache?: () => string;
  /** Searches public YouTube videos/music/playlists natively without CORS restrictions. */
  searchYouTubeNative?: (query: string, mode: string) => string;
  /** Fetches official YouTube public playlist Atom/RSS feed natively without CORS restrictions. */
  fetchYtPlaylistFeedNative?: (playlistId: string) => string;
  /** Streams a direct HTTPS media file straight to Android Downloads/cache bypassing WebView CORS. */
  downloadMediaToDeviceNative?: (url: string, filename: string, mode: string) => string;
}

type BridgeWindow = Window & {
  Capacitor?: {
    Plugins?: {
      App?: CapAppPlugin;
      Browser?: CapBrowserPlugin;
      Clipboard?: CapClipboardPlugin;
      Device?: CapDevicePlugin;
      Filesystem?: CapFilesystemPlugin;
      FileViewer?: CapFileViewerPlugin;
      Geolocation?: CapGeolocationPlugin;
      Haptics?: CapHapticsPlugin;
      KeepAwake?: CapKeepAwakePlugin;
      LocalNotifications?: { schedule?: unknown };
      Network?: CapNetworkPlugin;
      PrivacyScreen?: CapPrivacyScreenPlugin;
      ScreenOrientation?: CapScreenOrientationPlugin;
      Share?: CapSharePlugin;
      SplashScreen?: CapSplashScreenPlugin;
      StatusBar?: CapStatusBarPlugin;
      Toast?: CapToastPlugin;
    };
  };
  AppMint?: {
    notifications?: unknown;
    biometric?: { authenticate?: unknown };
    haptics?: { vibrate?: (ms: number) => void };
  };
  Android?: {
    vibrate?: (ms: number) => void;
    shareText?: (text: string, title?: string) => void;
    scheduleNotification?: (json: string) => void;
  };
  WebToApk?: {
    vibrate?: (ms: number) => void;
    copyToClipboard?: (text: string) => void;
    shareNative?: (text: string, title?: string) => void;
    shareFiles?: (pathsJson: string, title?: string) => void;
    isFolderAccessEnabled?: () => boolean;
    hasFolderAccess?: () => boolean;
    requestFolderAccess?: () => void;
    listFolderEntries?: (path?: string) => string;
    writeFileBase64?: (name: string, base64: string, mime?: string) => boolean;
    writeTextFile?: (name: string, text: string) => boolean;
    readFileBase64?: (name: string) => string;
    scanCode?: () => Promise<string> | string;
    notifyUserAction?: (title: string, body?: string) => void;
  };
  androidBiometric?: { isBiometricAvailable?: () => boolean };
  NovaNative?: NovaNativeBridge;
};

/** Returns the native NOVA WebView bridge (launcher rotation + offline system TTS) when running in the APK. */
export function getNovaNativeBridge(): NovaNativeBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const bridge = (window as BridgeWindow).NovaNative;
    return bridge && typeof bridge === 'object' ? bridge : undefined;
  } catch {
    return undefined;
  }
}

export interface NativeUpdateCapabilities {
  available: boolean;
  supportsApkInstall: boolean;
  supportsWebOta: boolean;
  canRequestPackageInstalls: boolean;
  apkVersionName: string | null;
  apkVersionCode: number | null;
  activeWebOtaVersion: string | null;
  activeWebOtaBuild: number | null;
  hasStagedApk: boolean;
}

export function getNativeUpdateCapabilities(): NativeUpdateCapabilities {
  const bridge = getNovaNativeBridge();
  if (!bridge?.getUpdateInfo) {
    return {
      available: !!bridge,
      supportsApkInstall: false,
      supportsWebOta: false,
      canRequestPackageInstalls: false,
      apkVersionName: null,
      apkVersionCode: null,
      activeWebOtaVersion: null,
      activeWebOtaBuild: null,
      hasStagedApk: false,
    };
  }
  try {
    const parsed = JSON.parse(bridge.getUpdateInfo() || '{}') as Partial<NativeUpdateCapabilities> & { ok?: boolean };
    return {
      available: true,
      supportsApkInstall: !!parsed.supportsApkInstall,
      supportsWebOta: !!parsed.supportsWebOta,
      canRequestPackageInstalls: !!parsed.canRequestPackageInstalls,
      apkVersionName: typeof parsed.apkVersionName === 'string' && parsed.apkVersionName ? parsed.apkVersionName : null,
      apkVersionCode: typeof parsed.apkVersionCode === 'number' && parsed.apkVersionCode > 0 ? parsed.apkVersionCode : null,
      activeWebOtaVersion: typeof parsed.activeWebOtaVersion === 'string' && parsed.activeWebOtaVersion ? parsed.activeWebOtaVersion : null,
      activeWebOtaBuild: typeof parsed.activeWebOtaBuild === 'number' && parsed.activeWebOtaBuild > 0 ? parsed.activeWebOtaBuild : null,
      hasStagedApk: !!parsed.hasStagedApk,
    };
  } catch {
    return {
      available: true,
      supportsApkInstall: false,
      supportsWebOta: false,
      canRequestPackageInstalls: false,
      apkVersionName: null,
      apkVersionCode: null,
      activeWebOtaVersion: null,
      activeWebOtaBuild: null,
      hasStagedApk: false,
    };
  }
}

export function confirmNativeOtaBoot(versionLabel: string): void {
  try {
    getNovaNativeBridge()?.confirmOtaBoot?.(versionLabel);
  } catch { /* older native shell */ }
}

export function requestNativeInstallPermission(): void {
  try {
    getNovaNativeBridge()?.requestInstallPermission?.();
  } catch { /* ignore */ }
}

export function clearNativeStagedOta(): void {
  try {
    getNovaNativeBridge()?.clearStagedOta?.();
  } catch { /* ignore */ }
}

export function detectAndroidCapabilities(): AndroidCapabilities {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isAndroidWebView: false, hasCapacitor: false, hasAppMint: false, hasWebToApk: false, hasWebToApkFs: false,
      hasAndroidInterface: false, hasLocalNotifications: false, hasNativeBiometric: false, hasShare: false,
      hasFilesystem: false, hasFileViewer: false, hasBrowserPlugin: false, hasStatusBar: false,
      hasPrivacyScreen: false, hasKeepAwake: false, hasDeviceInfo: false, hasNetworkPlugin: false,
      hasScreenOrientation: false, hasGeolocationPlugin: false, supportsWakeLock: false,
      deviceMemoryGb: null, hardwareThreads: null, saveData: false, isLowEndDevice: false,
    };
  }
  const w = window as BridgeWindow;
  const p = w.Capacitor?.Plugins;
  const ua = navigator.userAgent || '';
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const deviceMemoryGb = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null;
  const hardwareThreads = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : null;
  const saveData = !!nav.connection?.saveData;
  const isLowEndDevice = (deviceMemoryGb !== null && deviceMemoryGb <= 3) || (hardwareThreads !== null && hardwareThreads <= 4 && /Android/i.test(ua)) || saveData;
  return {
    isAndroidWebView: /Android/i.test(ua) && (/; wv\)|WebView|Version\/\d+/i.test(ua) || !!w.Capacitor || !!w.AppMint || !!w.Android || !!w.WebToApk),
    hasCapacitor: !!w.Capacitor,
    hasAppMint: !!w.AppMint,
    hasWebToApk: !!w.WebToApk,
    hasWebToApkFs: !!w.WebToApk?.writeFileBase64 || !!w.WebToApk?.requestFolderAccess,
    hasAndroidInterface: !!w.Android,
    hasLocalNotifications: !!p?.LocalNotifications?.schedule || !!w.AppMint?.notifications || !!w.Android?.scheduleNotification,
    hasNativeBiometric: !!w.androidBiometric?.isBiometricAvailable || !!w.AppMint?.biometric?.authenticate,
    hasShare: !!p?.Share?.share || !!w.Android?.shareText || !!w.WebToApk?.shareNative || (typeof navigator.share === 'function'),
    hasFilesystem: !!p?.Filesystem?.writeFile,
    hasFileViewer: !!p?.FileViewer?.openDocumentFromLocalPath,
    hasBrowserPlugin: !!p?.Browser?.open,
    hasStatusBar: !!p?.StatusBar?.setBackgroundColor,
    hasPrivacyScreen: !!p?.PrivacyScreen?.enable,
    hasKeepAwake: !!p?.KeepAwake?.keepAwake,
    hasDeviceInfo: !!p?.Device?.getInfo || !!p?.Device?.getBatteryInfo,
    hasNetworkPlugin: !!p?.Network?.getStatus,
    hasScreenOrientation: !!p?.ScreenOrientation?.lock || typeof (screen?.orientation as (ScreenOrientation & { lock?: unknown }) | undefined)?.lock === 'function',
    hasGeolocationPlugin: !!p?.Geolocation?.getCurrentPosition,
    supportsWakeLock: !!p?.KeepAwake?.keepAwake || 'wakeLock' in navigator,
    deviceMemoryGb,
    hardwareThreads,
    saveData,
    isLowEndDevice,
  };
}

function attachCapListener(
  res: Promise<CapListenerHandle> | CapListenerHandle | undefined,
  onReady: (h: CapListenerHandle) => void,
) {
  if (!res) return;
  if (typeof (res as Promise<CapListenerHandle>).then === 'function') {
    void (res as Promise<CapListenerHandle>).then(h => { if (h) onReady(h); }).catch(() => undefined);
  } else if (typeof res === 'object') {
    onReady(res as CapListenerHandle);
  }
}

/** Hooks Android/Capacitor hardware Back button cleanly into NOVA's stack (`nova:back`). */
export function registerNativeBackButtonBridge(isAtRoot: () => boolean): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const w = window as BridgeWindow;
  let handle: CapListenerHandle | null = null;
  try {
    const appPlugin = w.Capacitor?.Plugins?.App;
    if (appPlugin?.addListener) {
      const res = appPlugin.addListener('backButton', () => {
        if (!isAtRoot()) {
          window.dispatchEvent(new CustomEvent('nova:back'));
        } else {
          try { appPlugin.exitApp?.(); } catch { /* ignore */ }
        }
      });
      attachCapListener(res, h => { handle = h; });
    }
  } catch { /* no Capacitor App plugin */ }
  return () => {
    try { handle?.remove?.(); } catch { /* ignore */ }
  };
}

/** Hooks Capacitor native App foreground/background lifecycle for App Lock & storage flush. */
export function registerNativeLifecycleBridge(onBackground: () => void, onForeground?: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const w = window as BridgeWindow;
  let handle: CapListenerHandle | null = null;
  try {
    const res = w.Capacitor?.Plugins?.App?.addListener?.('appStateChange', info => {
      if (info?.isActive === false) onBackground();
      else if (info?.isActive === true) onForeground?.();
    });
    attachCapListener(res, h => { handle = h; });
  } catch { /* ignore */ }
  return () => {
    try { handle?.remove?.(); } catch { /* ignore */ }
  };
}

/** Hides the native Android splash screen cleanly once NOVA renders. */
export function hideNativeSplash(): void {
  if (typeof window === 'undefined') return;
  try {
    const splash = (window as BridgeWindow).Capacitor?.Plugins?.SplashScreen;
    void splash?.hide?.({ fadeOutDuration: 180 }).catch(() => undefined);
  } catch { /* ignore */ }
}

/** Syncs Android native status bar background & dark/light icons with the active theme. */
export function syncNativeSystemBars(bgHex: string, isLight: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    const sb = (window as BridgeWindow).Capacitor?.Plugins?.StatusBar;
    if (!sb) return;
    if (sb.setBackgroundColor && /^#[0-9a-f]{6}$/i.test(bgHex)) {
      void sb.setBackgroundColor({ color: bgHex }).catch(() => undefined);
    }
    if (sb.setStyle) {
      // Capacitor StatusBar: 'LIGHT' renders dark icons on light background; 'DARK' renders light icons on dark background.
      void sb.setStyle({ style: isLight ? 'LIGHT' : 'DARK' }).catch(() => undefined);
    }
  } catch { /* ignore */ }
}

/** Enables Android FLAG_SECURE privacy curtain (hides screenshots & app-switcher preview). */
export function setPrivacyScreenNative(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    const ps = (window as BridgeWindow).Capacitor?.Plugins?.PrivacyScreen;
    if (!ps) return;
    void (enabled ? ps.enable?.() : ps.disable?.())?.catch(() => undefined);
  } catch { /* ignore */ }
}

/** Keeps screen awake natively via Capacitor KeepAwake (or Web WakeLock fallback). */
export async function setKeepAwakeNative(enabled: boolean): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const ka = (window as BridgeWindow).Capacitor?.Plugins?.KeepAwake;
    if (ka) {
      if (enabled) await ka.keepAwake?.();
      else await ka.allowSleep?.();
      return true;
    }
  } catch { /* fall through */ }
  return false;
}

/** Locks or unlocks screen orientation inside WebView / Capacitor APK (with ScreenOrientation Web API fallback). */
export async function lockOrientationNative(mode: 'portrait' | 'landscape' | 'unlock'): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const so = (window as BridgeWindow).Capacitor?.Plugins?.ScreenOrientation;
    if (so) {
      if (mode === 'unlock') await so.unlock?.();
      else await so.lock?.({ orientation: mode });
      return true;
    }
    const webOrient = screen?.orientation as (ScreenOrientation & { lock?: (m: string) => Promise<void>; unlock?: () => void }) | undefined;
    if (webOrient) {
      if (mode === 'unlock') webOrient.unlock?.();
      else if (webOrient.lock) await webOrient.lock(mode);
      return true;
    }
  } catch { /* unsupported in window mode */ }
  return false;
}

/** Fires tactile feedback across Capacitor Haptics, WebToApk, Android JS bridge, or Vibration API. */
export function triggerNativeHaptic(ms = 12): void {
  if (typeof window === 'undefined') return;
  const w = window as BridgeWindow;
  try {
    if (w.Capacitor?.Plugins?.Haptics?.vibrate) {
      void w.Capacitor.Plugins.Haptics.vibrate({ duration: ms }).catch(() => undefined);
      return;
    }
    if (w.AppMint?.haptics?.vibrate) {
      w.AppMint.haptics.vibrate(ms);
      return;
    }
    if (w.WebToApk?.vibrate) {
      w.WebToApk.vibrate(ms);
      return;
    }
    if (w.Android?.vibrate) {
      w.Android.vibrate(ms);
      return;
    }
    if ('vibrate' in navigator) navigator.vibrate(ms);
  } catch { /* desktop / restricted no-op */ }
}

let lastExternalNavAt = 0;

/** Marks an intentional user-initiated external link launch so background media stays alive. */
export function markExternalNavIntent(): void {
  lastExternalNavAt = Date.now();
  if (typeof window !== 'undefined') {
    (window as unknown as { __novaExternalNavAt?: number }).__novaExternalNavAt = lastExternalNavAt;
  }
}

/** True when an external link (Chrome Custom Tab / external app) was opened recently. */
export function isRecentExternalNavIntent(withinMs = 60000): boolean {
  const fromWin = typeof window !== 'undefined'
    ? ((window as unknown as { __novaExternalNavAt?: number }).__novaExternalNavAt ?? 0)
    : 0;
  const latest = Math.max(lastExternalNavAt, fromWin);
  return latest > 0 && Date.now() - latest < withinMs;
}

/** Opens an external URL inside Android Chrome Custom Tabs (Capacitor Browser) when available, else window.open. */
export async function openExternalUrl(url: string, toolbarColor?: string): Promise<void> {
  if (typeof window === 'undefined' || !/^https?:\/\//i.test(url)) return;
  markExternalNavIntent();
  const w = window as BridgeWindow;
  try {
    if (w.Capacitor?.Plugins?.Browser?.open) {
      await w.Capacitor.Plugins.Browser.open({
        url,
        presentationStyle: 'popover',
        ...(toolbarColor ? { toolbarColor } : {}),
      });
      return;
    }
  } catch { /* fallback to browser tab */ }
  window.open(url, '_blank', 'noopener,noreferrer');
}

/** Copies text via Capacitor Clipboard / WebToApk first, then navigator.clipboard / textarea. */
export async function copyToClipboardNative(text: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const w = window as BridgeWindow;
  try {
    if (w.Capacitor?.Plugins?.Clipboard?.write) {
      await w.Capacitor.Plugins.Clipboard.write({ string: text });
      return true;
    }
  } catch { /* fall through */ }
  try {
    if (w.WebToApk?.copyToClipboard) {
      w.WebToApk.copyToClipboard(text);
      return true;
    }
  } catch { /* fall through */ }
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Queries Android Device battery telemetry via Capacitor Device plugin when WebView navigator.getBattery is absent. */
export async function getNativeBatteryInfo(): Promise<{ levelPct: number; charging: boolean } | null> {
  if (typeof window === 'undefined') return null;
  try {
    const bat = await (window as BridgeWindow).Capacitor?.Plugins?.Device?.getBatteryInfo?.();
    if (bat && typeof bat.batteryLevel === 'number' && Number.isFinite(bat.batteryLevel)) {
      const pct = bat.batteryLevel <= 1 ? Math.round(bat.batteryLevel * 100) : Math.round(bat.batteryLevel);
      return { levelPct: Math.max(0, Math.min(100, pct)), charging: !!bat.isCharging };
    }
  } catch { /* unavailable */ }
  return null;
}

/** Reads Android Device hardware/OS summary via Capacitor Device plugin when available. */
export async function getNativeDeviceInfo(): Promise<{
  model?: string;
  manufacturer?: string;
  osVersion?: string;
  platform?: string;
  webViewVersion?: string;
} | null> {
  if (typeof window === 'undefined') return null;
  try {
    const info = await (window as BridgeWindow).Capacitor?.Plugins?.Device?.getInfo?.();
    return info ?? null;
  } catch {
    return null;
  }
}

export async function getNativeNetworkStatus(): Promise<{ connected: boolean; connectionType: string } | null> {
  if (typeof window === 'undefined') return null;
  try {
    const st = await (window as BridgeWindow).Capacitor?.Plugins?.Network?.getStatus?.();
    if (st && typeof st.connected === 'boolean') {
      return { connected: st.connected, connectionType: st.connectionType || 'unknown' };
    }
  } catch { /* unavailable */ }
  return null;
}

export function subscribeNativeNetwork(cb: (connected: boolean, connectionType: string) => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  let handle: CapListenerHandle | null = null;
  try {
    const net = (window as BridgeWindow).Capacitor?.Plugins?.Network;
    const res = net?.addListener?.('networkStatusChange', st => {
      cb(!!st?.connected, st?.connectionType || 'unknown');
    });
    attachCapListener(res, h => { handle = h; });
  } catch { /* ignore */ }
  return () => {
    try { handle?.remove?.(); } catch { /* ignore */ }
  };
}

/** Reads GPS coordinates via native Capacitor Geolocation first, falling back to navigator.geolocation. */
export async function getCurrentPositionNative(opts?: { enableHighAccuracy?: boolean; timeout?: number; maximumAge?: number }): Promise<{ latitude: number; longitude: number }> {
  if (typeof window !== 'undefined') {
    try {
      const geo = (window as BridgeWindow).Capacitor?.Plugins?.Geolocation;
      if (geo?.getCurrentPosition) {
        const res = await geo.getCurrentPosition(opts);
        if (res?.coords && Number.isFinite(res.coords.latitude) && Number.isFinite(res.coords.longitude)) {
          return { latitude: res.coords.latitude, longitude: res.coords.longitude };
        }
      }
    } catch { /* fall back to browser geolocation */ }
  }
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('Location is not available in this WebView or browser.');
  }
  return await new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      p => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
      err => reject(new Error(
        err.code === 1
          ? 'Location permission was denied. Allow location access in Android app settings.'
          : err.code === 2
            ? 'Location is unavailable. Enable GPS and try again.'
            : 'Location request timed out. Try again.',
      )),
      opts ?? { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    );
  });
}

export async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const chunk = 0x8000;
  let bin = '';
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

const BACKUP_FILE_RE = /^nova-(?:v[\d.]+-)?(?:latest-)?backup.*\.json$/i;

async function pruneOlderBackupsInDir(
  fsPlugin: CapFilesystemPlugin,
  directory: 'DOCUMENTS' | 'DATA',
  keepName: string,
): Promise<number> {
  if (!fsPlugin.readdir || !fsPlugin.deleteFile) return 0;
  try {
    const dir = await fsPlugin.readdir({ path: 'NOVA', directory });
    const list = dir?.files ?? [];
    let removed = 0;
    for (const entry of list) {
      const name = typeof entry === 'string' ? entry : entry?.name;
      if (!name || name === keepName || !BACKUP_FILE_RE.test(name)) continue;
      try {
        await fsPlugin.deleteFile({ path: `NOVA/${name}`, directory });
        removed += 1;
      } catch { /* ignore individual delete error */ }
    }
    return removed;
  } catch {
    return 0;
  }
}

/** Writes a file natively inside Android Documents/NOVA (Capacitor Filesystem or WebToApk SAF) cleanly. */
export async function saveFileToDeviceNative(
  filename: string,
  blob: Blob,
  opts?: { removeOldBackups?: boolean },
): Promise<{ ok: true; method: 'capacitor-fs' | 'webtoapk-fs'; location: string; uri?: string; replacedCount?: number } | null> {
  if (typeof window === 'undefined') return null;
  const w = window as BridgeWindow;
  const fsPlugin = w.Capacitor?.Plugins?.Filesystem;
  if (fsPlugin?.writeFile) {
    try {
      const isText = blob.type.startsWith('text/') || /\.(json|txt|md|csv|ics|py|html)$/i.test(filename);
      const data = isText ? await blob.text() : await blobToBase64(blob);
      const path = `NOVA/${filename}`;
      try {
        const res = await fsPlugin.writeFile({
          path,
          data,
          directory: 'DOCUMENTS',
          ...(isText ? { encoding: 'utf8' } : {}),
          recursive: true,
        });
        const replacedCount = opts?.removeOldBackups
          ? await pruneOlderBackupsInDir(fsPlugin, 'DOCUMENTS', filename)
          : 0;
        return { ok: true, method: 'capacitor-fs', location: `Documents/${path}`, uri: res?.uri, replacedCount };
      } catch {
        const res = await fsPlugin.writeFile({
          path,
          data,
          directory: 'DATA',
          ...(isText ? { encoding: 'utf8' } : {}),
          recursive: true,
        });
        const replacedCount = opts?.removeOldBackups
          ? await pruneOlderBackupsInDir(fsPlugin, 'DATA', filename)
          : 0;
        return { ok: true, method: 'capacitor-fs', location: `App Storage/${path}`, uri: res?.uri, replacedCount };
      }
    } catch { /* fall through */ }
  }
  if (w.WebToApk?.writeFileBase64) {
    try {
      const hasAccess = w.WebToApk.isFolderAccessEnabled?.() ?? w.WebToApk.hasFolderAccess?.() ?? true;
      if (hasAccess) {
        const b64 = await blobToBase64(blob);
        if (w.WebToApk.writeFileBase64(filename, b64, blob.type || 'application/octet-stream')) {
          return { ok: true, method: 'webtoapk-fs', location: `Selected Folder/${filename}` };
        }
      }
    } catch { /* fall through */ }
  }
  return null;
}

/** Shares a real Blob file through Android Share Sheet (Capacitor Cache + Share or Web Share File API). */
export async function shareBlobNative(
  filename: string,
  blob: Blob,
  title?: string,
): Promise<'shared' | 'unsupported'> {
  if (typeof window === 'undefined') return 'unsupported';
  const w = window as BridgeWindow;
  const fsPlugin = w.Capacitor?.Plugins?.Filesystem;
  const sharePlugin = w.Capacitor?.Plugins?.Share;
  if (fsPlugin?.writeFile && sharePlugin?.share) {
    try {
      const isText = blob.type.startsWith('text/') || /\.(json|txt|md|csv|ics|py)$/i.test(filename);
      const data = isText ? await blob.text() : await blobToBase64(blob);
      const written = await fsPlugin.writeFile({
        path: `share/${filename}`,
        data,
        directory: 'CACHE',
        ...(isText ? { encoding: 'utf8' } : {}),
        recursive: true,
      });
      const uri = written?.uri || (await fsPlugin.getUri?.({ path: `share/${filename}`, directory: 'CACHE' }))?.uri;
      if (uri) {
        await sharePlugin.share({ title: title || filename, files: [uri], dialogTitle: `Share ${filename}` });
        return 'shared';
      }
    } catch { /* fall through */ }
  }
  if (typeof File !== 'undefined' && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
      const canShare = (navigator as Navigator & { canShare?: (d: { files?: File[] }) => boolean }).canShare;
      if (!canShare || canShare({ files: [file] })) {
        await navigator.share({ title: title || filename, files: [file] });
        return 'shared';
      }
    } catch { /* ignore */ }
  }
  return 'unsupported';
}

/** Opens a saved local file directly in Android's native document viewer if Capacitor FileViewer is present. */
export async function openBlobWithNativeViewer(filename: string, blob: Blob): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const w = window as BridgeWindow;
  const fsPlugin = w.Capacitor?.Plugins?.Filesystem;
  const viewer = w.Capacitor?.Plugins?.FileViewer;
  if (!fsPlugin?.writeFile || !viewer?.openDocumentFromLocalPath) return false;
  try {
    const isText = blob.type.startsWith('text/') || /\.(json|txt|md|csv|ics)$/i.test(filename);
    const data = isText ? await blob.text() : await blobToBase64(blob);
    const res = await fsPlugin.writeFile({
      path: `preview/${filename}`,
      data,
      directory: 'CACHE',
      ...(isText ? { encoding: 'utf8' } : {}),
      recursive: true,
    });
    if (res?.uri) {
      await viewer.openDocumentFromLocalPath({ path: res.uri, title: filename });
      return true;
    }
  } catch { /* ignore */ }
  return false;
}

/** Shares text cleanly via Capacitor Share, WebToApk, Android bridge, Web Share API, or clipboard fallback. */
export async function nativeShareText(opts: { title?: string; text: string; url?: string }): Promise<'native' | 'web' | 'copied' | 'failed'> {
  if (typeof window === 'undefined') return 'failed';
  const w = window as BridgeWindow;
  try {
    if (w.Capacitor?.Plugins?.Share?.share) {
      await w.Capacitor.Plugins.Share.share(opts);
      return 'native';
    }
    if (w.WebToApk?.shareNative) {
      w.WebToApk.shareNative(opts.text, opts.title);
      return 'native';
    }
    if (w.Android?.shareText && opts.text.length <= 150_000) {
      w.Android.shareText(opts.text, opts.title);
      return 'native';
    }
    if (typeof navigator.share === 'function') {
      await navigator.share(opts);
      return 'web';
    }
    if (await copyToClipboardNative(opts.url ? `${opts.text}\n${opts.url}` : opts.text)) {
      return 'copied';
    }
  } catch { /* fall through */ }
  return 'failed';
}

export async function tryNativeQrScan(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const w = window as BridgeWindow;
  try {
    if (w.WebToApk?.scanCode) {
      const res = await Promise.resolve(w.WebToApk.scanCode());
      if (typeof res === 'string' && res.trim()) return res.trim();
    }
  } catch { /* unavailable or cancelled */ }
  return null;
}

export function showNativeToast(text: string): void {
  if (typeof window === 'undefined') return;
  try {
    void (window as BridgeWindow).Capacitor?.Plugins?.Toast?.show?.({ text, duration: 'short', position: 'bottom' }).catch(() => undefined);
  } catch { /* ignore */ }
}

export interface NativeBgAudioStatus {
  ok: boolean;
  active?: boolean;
  playing?: boolean;
  buffering?: boolean;
  videoId?: string;
  title?: string;
  artist?: string;
  posSec?: number;
  durSec?: number;
  error?: string;
  pendingNav?: string;
  nav?: string;
}

export function hasNativeBgAudioService(): boolean {
  return Boolean(getNovaNativeBridge()?.searchYouTubeNative);
}

/** Sends a control payload to Android NovaBgAudioService (foreground mediaPlayback service). */
export function callNativeBgAudio(cmd: Record<string, unknown>): NativeBgAudioStatus {
  const b = getNovaNativeBridge();
  if (!b?.searchYouTubeNative) return { ok: false };
  try {
    return JSON.parse(b.searchYouTubeNative(JSON.stringify(cmd), 'bg_audio')) as NativeBgAudioStatus;
  } catch {
    return { ok: false };
  }
}
