import { getNovaNativeBridge } from './androidBridge';
import { isPrivateHostUrl } from './net';
import { netRequest } from './netClient';
import { lsGet, lsSet } from './storage';

export const DEFAULT_PC_CONNECT_PORT = 48253;
const PC_CONNECT_CFG_KEY = 'nova_pc_connect_cfg';

export interface PcConnectConfig {
  host: string;
  pin: string;
  lastSyncedAt?: string;
  lastHostName?: string;
}

export interface PcConnectPingInfo {
  ok: boolean;
  app: string;
  novaBridge: string;
  hostName: string;
  sharedFolder: string;
  receivedFolder: string;
  fileCount: number;
}

export interface PcConnectFileEntry {
  name: string;
  scope: 'received' | 'shared';
  sizeBytes: number;
  modifiedUtc: string;
}

export function loadPcConnectConfig(): PcConnectConfig {
  return lsGet<PcConnectConfig>(PC_CONNECT_CFG_KEY, { host: '', pin: '' });
}

export function savePcConnectConfig(cfg: PcConnectConfig): void {
  lsSet(PC_CONNECT_CFG_KEY, {
    host: cfg.host.trim(),
    pin: cfg.pin.trim(),
    lastSyncedAt: cfg.lastSyncedAt,
    lastHostName: cfg.lastHostName,
  });
}

/** Normalizes user-entered LAN IP / host into an http://host:48253 base URL and validates private LAN scope. */
export function normalizePcConnectBaseUrl(rawHost: string): { ok: true; baseUrl: string } | { ok: false; error: string } {
  const trimmed = rawHost.trim().replace(/\/+$/, '');
  if (!trimmed) {
    return { ok: false, error: 'Enter your PC Wi-Fi IP from the PC Connect window (e.g. 192.168.1.10).' };
  }
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return { ok: false, error: 'Invalid PC IP address or host.' };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only HTTP/HTTPS local Wi-Fi URLs are supported.' };
  }
  if (!parsed.port) {
    parsed.port = String(DEFAULT_PC_CONNECT_PORT);
  }
  const normalized = `${parsed.protocol}//${parsed.host}`;
  if (!isPrivateHostUrl(normalized)) {
    return {
      ok: false,
      error: 'Blocked: PC Connect sync only communicates with local Wi-Fi / LAN addresses (192.168.x.x, 10.x.x.x, 172.16–31.x.x, localhost).',
    };
  }
  return { ok: true, baseUrl: normalized };
}

interface LanHttpResp {
  ok: boolean;
  status: number;
  body: string;
  error?: string;
}

async function pcConnectHttp(
  url: string,
  pin: string,
  opts: { method?: 'GET' | 'POST'; body?: string; timeoutMs?: number } = {},
): Promise<LanHttpResp> {
  const headers: Record<string, string> = { 'X-Nova-Pin': pin.trim() };
  if (opts.method === 'POST') {
    headers['Content-Type'] = 'application/json; charset=utf-8';
  }

  const bridge = getNovaNativeBridge();
  if (bridge?.searchYouTubeNative) {
    try {
      const payload = JSON.stringify({
        url,
        method: opts.method ?? 'GET',
        headers,
        body: opts.body ?? '',
        timeoutMs: opts.timeoutMs ?? 12000,
      });
      const raw = bridge.searchYouTubeNative(payload, 'arroxy_http');
      const parsed = JSON.parse(raw || '{}') as Partial<LanHttpResp>;
      if (typeof parsed.status === 'number' || typeof parsed.ok === 'boolean') {
        return {
          ok: Boolean(parsed.ok),
          status: typeof parsed.status === 'number' ? parsed.status : 0,
          body: typeof parsed.body === 'string' ? parsed.body : '',
          error: typeof parsed.error === 'string' ? parsed.error : undefined,
        };
      }
    } catch { /* fall through to netRequest */ }
  }

  const res = await netRequest<string>({
    providerId: 'pc-connect-lan',
    url,
    method: opts.method ?? 'GET',
    headers,
    body: opts.body ?? null,
    timeoutMs: opts.timeoutMs ?? 12000,
    maxBytes: 16 * 1024 * 1024,
    allowOfflineProbe: true,
    parse: async r => await r.text(),
  });

  if (res.ok && typeof res.data === 'string') {
    return { ok: true, status: 200, body: res.data };
  }
  const err = !res.ok ? res.error : undefined;
  return {
    ok: false,
    status: err?.status ?? 0,
    body: '',
    error: err?.message || 'Unable to reach PC Connect over Wi-Fi.',
  };
}

function extractApiError(resp: LanHttpResp): string {
  try {
    const parsed = JSON.parse(resp.body || '{}') as { error?: string };
    if (parsed.error) return parsed.error;
  } catch { /* ignore */ }
  if (resp.status === 401) return 'PIN rejected. Check the 6-digit PIN shown in PC Connect.';
  return resp.error || `PC Connect error (HTTP ${resp.status || 'network'})`;
}

export async function pingPcConnectHost(
  host: string,
  pin: string,
): Promise<{ ok: true; data: PcConnectPingInfo } | { ok: false; error: string }> {
  const cleanPin = pin.trim();
  if (!cleanPin) return { ok: false, error: 'Enter the 6-digit pairing PIN from PC Connect.' };
  const base = normalizePcConnectBaseUrl(host);
  if (!base.ok) return base;

  const resp = await pcConnectHttp(`${base.baseUrl}/nova/ping`, cleanPin, { timeoutMs: 6000 });
  if (!resp.ok) return { ok: false, error: extractApiError(resp) };

  try {
    const parsed = JSON.parse(resp.body) as PcConnectPingInfo;
    if (!parsed.ok) return { ok: false, error: 'Unexpected response from PC Connect.' };
    return { ok: true, data: parsed };
  } catch {
    return { ok: false, error: 'Invalid JSON response from PC Connect.' };
  }
}

export async function pushBackupToPcConnect(
  host: string,
  pin: string,
  fileName: string,
  content: string,
  overwrite = false,
): Promise<{ ok: true; savedName: string; bytes: number } | { ok: false; error: string }> {
  const cleanPin = pin.trim();
  if (!cleanPin) return { ok: false, error: 'Enter the 6-digit pairing PIN from PC Connect.' };
  const base = normalizePcConnectBaseUrl(host);
  if (!base.ok) return base;

  const q = new URLSearchParams({ name: fileName, overwrite: overwrite ? '1' : '0' });
  const resp = await pcConnectHttp(`${base.baseUrl}/nova/backup?${q.toString()}`, cleanPin, {
    method: 'POST',
    body: content,
    timeoutMs: 25000,
  });
  if (!resp.ok) return { ok: false, error: extractApiError(resp) };

  try {
    const parsed = JSON.parse(resp.body) as { ok?: boolean; savedName?: string; bytes?: number; error?: string };
    if (!parsed.ok || !parsed.savedName) {
      return { ok: false, error: parsed.error || 'Upload failed on PC Connect.' };
    }
    return { ok: true, savedName: parsed.savedName, bytes: parsed.bytes ?? content.length };
  } catch {
    return { ok: false, error: 'Invalid upload acknowledgement from PC Connect.' };
  }
}

export async function listPcConnectFiles(
  host: string,
  pin: string,
): Promise<{ ok: true; files: PcConnectFileEntry[] } | { ok: false; error: string }> {
  const cleanPin = pin.trim();
  if (!cleanPin) return { ok: false, error: 'Enter the 6-digit pairing PIN from PC Connect.' };
  const base = normalizePcConnectBaseUrl(host);
  if (!base.ok) return base;

  const resp = await pcConnectHttp(`${base.baseUrl}/nova/files`, cleanPin, { timeoutMs: 8000 });
  if (!resp.ok) return { ok: false, error: extractApiError(resp) };

  try {
    const parsed = JSON.parse(resp.body) as { ok?: boolean; files?: PcConnectFileEntry[]; error?: string };
    if (!parsed.ok || !Array.isArray(parsed.files)) {
      return { ok: false, error: parsed.error || 'Unable to list files on PC Connect.' };
    }
    return { ok: true, files: parsed.files };
  } catch {
    return { ok: false, error: 'Invalid file list from PC Connect.' };
  }
}

export async function fetchPcConnectFile(
  host: string,
  pin: string,
  fileName: string,
  scope: 'received' | 'shared',
): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  const cleanPin = pin.trim();
  if (!cleanPin) return { ok: false, error: 'Enter the 6-digit pairing PIN from PC Connect.' };
  const base = normalizePcConnectBaseUrl(host);
  if (!base.ok) return base;

  const q = new URLSearchParams({ name: fileName, scope });
  const resp = await pcConnectHttp(`${base.baseUrl}/nova/file?${q.toString()}`, cleanPin, { timeoutMs: 25000 });
  if (!resp.ok) return { ok: false, error: extractApiError(resp) };
  return { ok: true, text: resp.body };
}
