// ═════════════════════════════════════════════════════════════════════════════
// NOVA ✦ · APP LOCK — APPLICATION ACCESS BARRIER
// Pattern, PIN (4/6), Mixed Passcode, Rate-Limited Recovery, & Biometric Gate.
// SECURITY BOUNDARY: App Lock is an in-app UI barrier (deters casual opening
// on a shared screen). It does NOT encrypt local WebView localStorage or IDB
// against someone with ADB, root, or DevTools filesystem access — always use
// an AES-256-GCM passphrase for sensitive exported backups. Future upgrade
// path: Capacitor / Android Keystore hardware-backed BiometricPrompt.
// ═════════════════════════════════════════════════════════════════════════════
import { lsGet, lsSet } from './storage';
import { brandText } from './brand';

export const APP_LOCK_SECURITY_NOTE =
  'Application access barrier only: deters casual app opening on-screen, not device-grade storage encryption. Anyone with ADB/root/WebView DevTools access can still inspect local browser storage. Always protect sensitive backups with an AES-256-GCM passphrase.';

export type AppLockKind = 'pattern' | 'pin4' | 'pin6' | 'mixed';

export interface AppLockConfig {
  enabled: boolean;
  kind: AppLockKind;
  hashAlg?: 'pbkdf2-sha256-v2' | 'sha256-v1';
  salt: string;
  secretHash: string;
  question: string;
  answerHash: string;
  biometricEnabled: boolean;
  biometricFirst?: boolean;
  biometricCredId?: string;
  biometricMethod?: 'webauthn' | 'native';
  autoLockOnHide: boolean;
  lockGraceSec?: number;
  lockKeypadSfx?: boolean;
  failedAttempts?: number;
  lockoutUntil?: number;
  updatedAt: string;
}

const DEFAULT_LOCK: AppLockConfig = {
  enabled: false,
  kind: 'pin4',
  hashAlg: 'pbkdf2-sha256-v2',
  salt: '',
  secretHash: '',
  question: '',
  answerHash: '',
  biometricEnabled: false,
  biometricFirst: true,
  autoLockOnHide: false,
  lockGraceSec: 0,
  lockKeypadSfx: true,
  failedAttempts: 0,
  lockoutUntil: 0,
  updatedAt: '',
};

const PBKDF2_ITERATIONS = 150000;
const FALLBACK_PBKDF2_ITERATIONS = 10000;

export function isWebCryptoSubtleAvailable(): boolean {
  return typeof crypto !== 'undefined' && typeof crypto.subtle?.importKey === 'function' && typeof crypto.subtle?.deriveBits === 'function';
}

// Pure-JS FIPS 180-4 SHA-256 + HMAC-SHA256 for PBKDF2 fallback when WebCrypto crypto.subtle is absent (e.g. file:// / insecure HTTP WebViews).
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const rotr = (v: number, n: number) => (v >>> n) | (v << (32 - n));
function sha256Bytes(data: Uint8Array): Uint8Array {
  const bitLen = data.length * 8;
  const paddedLen = Math.ceil((data.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(data);
  buf[data.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  const out = new Uint8Array(32);
  const ov = new DataView(out.buffer);
  [h0, h1, h2, h3, h4, h5, h6, h7].forEach((val, idx) => ov.setUint32(idx * 4, val, false));
  return out;
}
function hmacSha256(key: Uint8Array, msg: Uint8Array): Uint8Array {
  const k = key.length > 64 ? sha256Bytes(key) : key;
  const ipad = new Uint8Array(64 + msg.length);
  const opad = new Uint8Array(64 + 32);
  ipad.fill(0x36, 0, 64);
  opad.fill(0x5c, 0, 64);
  for (let i = 0; i < k.length; i++) {
    ipad[i] ^= k[i];
    opad[i] ^= k[i];
  }
  ipad.set(msg, 64);
  opad.set(sha256Bytes(ipad), 64);
  return sha256Bytes(opad);
}
function fallbackPbkdf2Sha256(password: string, salt: string, iterations = FALLBACK_PBKDF2_ITERATIONS): Uint8Array {
  const enc = new TextEncoder();
  const key = enc.encode(password);
  const saltBytes = enc.encode(salt);
  const firstInput = new Uint8Array(saltBytes.length + 4);
  firstInput.set(saltBytes);
  firstInput[saltBytes.length + 3] = 1;
  let u = hmacSha256(key, firstInput);
  const out = new Uint8Array(u);
  for (let i = 1; i < iterations; i++) {
    u = hmacSha256(key, u);
    for (let j = 0; j < 32; j++) out[j] ^= u[j];
  }
  return out;
}

export const LOCK_QUESTIONS = [
  'What is the name of your first school or college?',
  'Which Pakistani city or town is closest to your heart?',
  'What was the name of your favourite childhood teacher?',
  'Which book, surah, or subject inspires you most?',
];

export function getAppLock(): AppLockConfig {
  return { ...DEFAULT_LOCK, ...lsGet<Partial<AppLockConfig>>('nova_app_lock', DEFAULT_LOCK) };
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0 && a.length > 0;
}

const bytesToHex = (bytes: Uint8Array) => [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');

const bytesToB64Url = (bytes: Uint8Array): string => {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

async function legacySha256Salted(salt: string, value: string): Promise<string> {
  const input = `${salt}::${value}`;
  if (isWebCryptoSubtleAvailable()) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    return bytesToHex(new Uint8Array(buf));
  }
  return bytesToHex(sha256Bytes(new TextEncoder().encode(input)));
}

async function derivePbkdf2Hash(saltHex: string, domain: 'secret' | 'recovery', value: string): Promise<string> {
  const pwd = `${domain}::${value}`;
  const fullSalt = `NOVA-LOCK-V2::${saltHex}::${domain}`;
  if (isWebCryptoSubtleAvailable()) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(pwd), 'PBKDF2', false, ['deriveBits']);
    const derived = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: enc.encode(fullSalt), iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
      keyMaterial,
      256,
    );
    return `pbkdf2v2:${bytesToHex(new Uint8Array(derived))}`;
  }
  // Cryptographic pure-JS PBKDF2-HMAC-SHA256 fallback (10,000 iterations) when WebCrypto subtle is absent
  return `pbkdf2js:${bytesToHex(fallbackPbkdf2Sha256(pwd, fullSalt))}`;
}

async function verifyStoredDigest(salt: string, domain: 'secret' | 'recovery', candidate: string, stored: string): Promise<boolean> {
  if (!stored) return false;
  if (stored.startsWith('pbkdf2v2:') || stored.startsWith('pbkdf2js:')) {
    const actual = await derivePbkdf2Hash(salt, domain, candidate);
    return timingSafeEqualStr(actual, stored);
  }
  if (stored.startsWith('pbkdf2fb:')) {
    let state = `${salt}::${domain}::${candidate}`;
    for (let i = 0; i < 64; i++) {
      let h1 = 0x811c9dc5;
      let h2 = 0x9e3779b9;
      const inp = `${salt}::${state}`;
      for (let j = 0; j < inp.length; j++) {
        const ch = inp.charCodeAt(j);
        h1 ^= ch; h1 = Math.imul(h1, 0x01000193);
        h2 ^= ch + (j & 255); h2 = Math.imul(h2, 0x85ebca6b);
      }
      state = `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
    }
    return timingSafeEqualStr(`pbkdf2fb:${state}`, stored);
  }
  const actualLegacy = await legacySha256Salted(salt, candidate);
  return timingSafeEqualStr(actualLegacy, stored);
}

function normalizeRecoveryInput(question: string, answer: string): string {
  const normQ = question.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
  const normA = answer.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
  return `${normQ}::${normA}`;
}

function randomSalt(): string {
  if (typeof crypto === 'undefined' || typeof crypto.getRandomValues !== 'function') {
    throw new Error('Secure random generator (crypto.getRandomValues) is unavailable — App Lock setup declined safely.');
  }
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return bytesToHex(arr);
}

export function getLockoutRemainingMs(): number {
  const cfg = getAppLock();
  if (!cfg.enabled || !cfg.lockoutUntil) return 0;
  return Math.max(0, cfg.lockoutUntil - Date.now());
}

function recordFailedAttempt(): { lockedForSec: number; attempts: number } {
  const cfg = getAppLock();
  const attempts = (cfg.failedAttempts ?? 0) + 1;
  let penaltySec = 0;
  if (attempts >= 10) penaltySec = 300;
  else if (attempts >= 8) penaltySec = 120;
  else if (attempts >= 5) penaltySec = 30;
  const lockoutUntil = penaltySec > 0 ? Date.now() + penaltySec * 1000 : 0;
  lsSet('nova_app_lock', { ...cfg, failedAttempts: attempts, lockoutUntil });
  return { lockedForSec: penaltySec, attempts };
}

function clearFailedAttempts(): void {
  const cfg = getAppLock();
  if ((cfg.failedAttempts ?? 0) === 0 && (cfg.lockoutUntil ?? 0) === 0) return;
  lsSet('nova_app_lock', { ...cfg, failedAttempts: 0, lockoutUntil: 0 });
}

export function validateSecretFormat(kind: AppLockKind, secret: string): string | null {
  const clean = secret.trim();
  if (kind === 'pin4') return /^\d{4}$/.test(clean) ? null : 'Enter an exact 4-digit numeric PIN.';
  if (kind === 'pin6') return /^\d{6}$/.test(clean) ? null : 'Enter an exact 6-digit numeric PIN.';
  if (kind === 'pattern') {
    const nodes = clean.split('-').filter(Boolean);
    if (nodes.length < 4) return 'Connect at least 4 dots for your unlock pattern.';
    if (nodes.some(n => !/^[0-8]$/.test(n))) return 'Pattern dots must be between 1 and 9.';
    if (new Set(nodes).size !== nodes.length) return 'Pattern nodes cannot repeat.';
    return null;
  }
  return clean.length >= 4 && clean.length <= 48 ? null : 'Mixed passcode must be 4–48 characters.';
}

export async function saveAppLock(params: {
  kind: AppLockKind;
  secret: string;
  question: string;
  answer: string;
  biometricEnabled?: boolean;
  biometricFirst?: boolean;
  biometricCredId?: string;
  biometricMethod?: 'webauthn' | 'native';
  autoLockOnHide?: boolean;
  lockGraceSec?: number;
  lockKeypadSfx?: boolean;
}): Promise<{ ok: boolean; error?: string; config?: AppLockConfig }> {
  const err = validateSecretFormat(params.kind, params.secret);
  if (err) return { ok: false, error: err };
  const q = params.question.trim();
  const rawA = params.answer.normalize('NFKC').trim();
  if (q.length < 5) return { ok: false, error: 'Choose or enter a recovery question (at least 5 characters).' };
  if (rawA.length < 2) return { ok: false, error: 'Enter a recovery answer (at least 2 characters).' };
  if (rawA.toLowerCase() === params.secret.trim().toLowerCase()) {
    return { ok: false, error: 'Recovery answer should differ from your unlock passcode.' };
  }
  let salt: string;
  try {
    salt = randomSalt();
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Secure RNG unavailable.' };
  }
  const cfg: AppLockConfig = {
    enabled: true,
    kind: params.kind,
    hashAlg: 'pbkdf2-sha256-v2',
    salt,
    secretHash: await derivePbkdf2Hash(salt, 'secret', params.secret.trim()),
    question: q,
    answerHash: await derivePbkdf2Hash(salt, 'recovery', normalizeRecoveryInput(q, rawA)),
    biometricEnabled: !!params.biometricEnabled,
    biometricFirst: params.biometricFirst !== false,
    biometricCredId: params.biometricCredId,
    biometricMethod: params.biometricMethod,
    autoLockOnHide: !!params.autoLockOnHide,
    lockGraceSec: typeof params.lockGraceSec === 'number' ? Math.max(0, Math.min(3600, params.lockGraceSec)) : 0,
    lockKeypadSfx: params.lockKeypadSfx !== false,
    failedAttempts: 0,
    lockoutUntil: 0,
    updatedAt: new Date().toISOString(),
  };
  lsSet('nova_app_lock', cfg);
  window.dispatchEvent(new CustomEvent('nova:lock-change'));
  return { ok: true, config: cfg };
}

export async function verifyAppLockSecret(secret: string): Promise<{ ok: boolean; error?: string; lockedForSec?: number }> {
  const cfg = getAppLock();
  if (!cfg.enabled) return { ok: true };
  const rem = getLockoutRemainingMs();
  if (rem > 0) {
    const sec = Math.ceil(rem / 1000);
    return { ok: false, lockedForSec: sec, error: `Too many wrong attempts — wait ${sec}s before trying again.` };
  }
  const clean = secret.trim();
  const matched = await verifyStoredDigest(cfg.salt, 'secret', clean, cfg.secretHash);
  if (matched) {
    clearFailedAttempts();
    // Transparently upgrade legacy SHA-256 / fallback hashes to WebCrypto PBKDF2-SHA256-v2 when subtle is available
    if (!cfg.secretHash.startsWith('pbkdf2v2:') && isWebCryptoSubtleAvailable()) {
      const upgraded = await derivePbkdf2Hash(cfg.salt, 'secret', clean);
      lsSet('nova_app_lock', { ...getAppLock(), hashAlg: 'pbkdf2-sha256-v2', secretHash: upgraded, updatedAt: new Date().toISOString() });
    }
    return { ok: true };
  }
  const fail = recordFailedAttempt();
  if (fail.lockedForSec > 0) {
    return { ok: false, lockedForSec: fail.lockedForSec, error: `Locked for ${fail.lockedForSec}s after ${fail.attempts} failed tries.` };
  }
  return { ok: false, error: 'Incorrect passcode. Try again or answer your security question.' };
}

export async function verifyRecoveryAnswer(answer: string): Promise<{ ok: boolean; error?: string; lockedForSec?: number }> {
  const cfg = getAppLock();
  if (!cfg.enabled) return { ok: true };
  const rem = getLockoutRemainingMs();
  if (rem > 0) {
    const sec = Math.ceil(rem / 1000);
    return { ok: false, lockedForSec: sec, error: `Too many wrong attempts — wait ${sec}s.` };
  }
  const isV2 = cfg.answerHash.startsWith('pbkdf2v2:') || cfg.answerHash.startsWith('pbkdf2js:') || cfg.answerHash.startsWith('pbkdf2fb:');
  const candidate = isV2
    ? normalizeRecoveryInput(cfg.question, answer)
    : answer.trim().toLowerCase();
  const matched = await verifyStoredDigest(cfg.salt, 'recovery', candidate, cfg.answerHash);
  if (matched) {
    clearFailedAttempts();
    if (!isV2) {
      const upgraded = await derivePbkdf2Hash(cfg.salt, 'recovery', normalizeRecoveryInput(cfg.question, answer));
      lsSet('nova_app_lock', { ...getAppLock(), answerHash: upgraded, updatedAt: new Date().toISOString() });
    }
    return { ok: true };
  }
  const fail = recordFailedAttempt();
  return {
    ok: false,
    lockedForSec: fail.lockedForSec || undefined,
    error: fail.lockedForSec > 0
      ? `Incorrect answer — locked for ${fail.lockedForSec}s.`
      : 'That recovery answer does not match.',
  };
}

export function disableAppLock(): void {
  lsSet('nova_app_lock', DEFAULT_LOCK);
  window.dispatchEvent(new CustomEvent('nova:lock-change'));
}

export function updateAppLockOptions(
  patch: Partial<Pick<AppLockConfig, 'autoLockOnHide' | 'biometricEnabled' | 'biometricFirst' | 'biometricCredId' | 'biometricMethod' | 'lockGraceSec' | 'lockKeypadSfx'>>,
): AppLockConfig {
  const next = { ...getAppLock(), ...patch, updatedAt: new Date().toISOString() };
  lsSet('nova_app_lock', next);
  window.dispatchEvent(new CustomEvent('nova:lock-change'));
  return next;
}

interface NativeBiometricBridge {
  isBiometricAvailable?: () => Promise<boolean> | boolean;
  authenticate?: () => Promise<boolean> | boolean;
  authenticateBiometric?: () => Promise<boolean> | boolean;
  authenticateBiometricEx?: (title?: string, subtitle?: string) => Promise<boolean> | boolean;
  biometric?: {
    authenticate?: () => Promise<boolean> | boolean;
    available?: () => Promise<boolean> | boolean;
  };
}

function getNativeBiometricBridge(): NativeBiometricBridge | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AppMint?: NativeBiometricBridge;
    Android?: NativeBiometricBridge;
    androidBiometric?: NativeBiometricBridge;
    androidBridge?: NativeBiometricBridge;
  };
  if (w.AppMint?.biometric?.authenticate) return w.AppMint;
  if (w.androidBiometric?.authenticateBiometric || w.androidBiometric?.authenticateBiometricEx || w.androidBiometric?.authenticate) {
    return w.androidBiometric;
  }
  if (w.Android?.authenticateBiometric || w.Android?.authenticateBiometricEx) return w.Android;
  if (w.androidBridge?.authenticateBiometric || w.androidBridge?.authenticateBiometricEx) return w.androidBridge;
  return null;
}

async function invokeNativeBiometric(native: NativeBiometricBridge): Promise<boolean> {
  if (native.biometric?.authenticate) return !!(await Promise.resolve(native.biometric.authenticate()));
  if (native.authenticateBiometricEx) return !!(await Promise.resolve(native.authenticateBiometricEx(brandText('NOVA App Lock'), brandText('Verify to unlock NOVA'))));
  if (native.authenticateBiometric) return !!(await Promise.resolve(native.authenticateBiometric()));
  if (native.authenticate) return !!(await Promise.resolve(native.authenticate()));
  return false;
}

export async function biometricSupported(): Promise<boolean> {
  try {
    const native = getNativeBiometricBridge();
    if (native) {
      if (native.isBiometricAvailable) return !!(await Promise.resolve(native.isBiometricAvailable()));
      if (native.biometric?.available) return !!(await Promise.resolve(native.biometric.available()));
      return true;
    }
    if (typeof window === 'undefined' || !('PublicKeyCredential' in window) || !navigator.credentials) return false;
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export async function registerBiometricCredential(
  userName: string,
): Promise<{ ok: boolean; credId?: string; method?: 'webauthn' | 'native'; error?: string }> {
  const native = getNativeBiometricBridge();
  if (native) {
    if (native.isBiometricAvailable && !(await Promise.resolve(native.isBiometricAvailable()))) {
      return { ok: false, error: 'Android biometric hardware is not enrolled or available on this device.' };
    }
    try {
      const ok = await invokeNativeBiometric(native);
      return ok ? { ok: true, credId: 'native-device-biometric', method: 'native' } : { ok: false, error: 'Native biometric cancelled.' };
    } catch {
      return { ok: false, error: 'Native device biometric check failed.' };
    }
  }
  if (!(await biometricSupported())) {
    return { ok: false, error: 'Fingerprint / platform biometric hardware is unavailable in this WebView or browser.' };
  }
  try {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const userId = crypto.getRandomValues(new Uint8Array(16));
    const cred = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: brandText('NOVA Offline Hub') },
        user: { id: userId, name: userName || 'student', displayName: userName || brandText('NOVA User') },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
        attestation: 'none',
        timeout: 45000,
      },
    }) as PublicKeyCredential | null;
    if (!cred?.rawId) return { ok: false, error: 'Biometric setup cancelled.' };
    const b64 = btoa(String.fromCharCode(...new Uint8Array(cred.rawId)));
    return { ok: true, credId: b64, method: 'webauthn' };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Could not enrol device fingerprint.' };
  }
}

export async function unlockWithBiometric(): Promise<{ ok: boolean; error?: string }> {
  const cfg = getAppLock();
  if (!cfg.biometricEnabled || !cfg.biometricCredId) return { ok: false, error: 'Fingerprint unlock is not enrolled.' };
  const rem = getLockoutRemainingMs();
  if (rem > 0) return { ok: false, error: `Locked for ${Math.ceil(rem / 1000)}s — wait before retrying.` };

  if (cfg.biometricMethod === 'native' || cfg.biometricCredId === 'native-device-biometric') {
    const native = getNativeBiometricBridge();
    if (!native) return { ok: false, error: 'Native biometric bridge unavailable — enter your passcode.' };
    try {
      const ok = await invokeNativeBiometric(native);
      if (ok) { clearFailedAttempts(); return { ok: true }; }
      return { ok: false, error: 'Native fingerprint check cancelled.' };
    } catch {
      return { ok: false, error: 'Native biometric failed — use your Pattern / PIN / Passcode.' };
    }
  }

  if (!(await biometricSupported())) return { ok: false, error: 'Biometric prompt unavailable in this environment — enter your passcode.' };
  try {
    const bin = atob(cfg.biometricCredId);
    const rawId = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) rawId[i] = bin.charCodeAt(i);
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const expectedChallenge = bytesToB64Url(challenge);
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [{ type: 'public-key', id: rawId }],
        userVerification: 'required',
        timeout: 45000,
      },
    }) as PublicKeyCredential | null;
    if (!assertion || !(assertion.response instanceof AuthenticatorAssertionResponse)) {
      return { ok: false, error: 'Fingerprint verification returned an invalid credential response.' };
    }
    const resp = assertion.response;
    // Verify clientDataJSON challenge binding + type
    const clientJson = JSON.parse(new TextDecoder().decode(resp.clientDataJSON)) as { type?: string; challenge?: string };
    if (clientJson.type !== 'webauthn.get' || clientJson.challenge !== expectedChallenge) {
      return { ok: false, error: 'Biometric challenge mismatch rejected.' };
    }
    // Verify WebAuthn authenticatorData flags: minimum 37 bytes, User Present (0x01) + User Verified (0x04)
    const authData = new Uint8Array(resp.authenticatorData);
    if (authData.byteLength < 37) {
      return { ok: false, error: 'Malformed biometric authenticator response.' };
    }
    const flags = authData[32];
    const userPresent = (flags & 0x01) !== 0;
    const userVerified = (flags & 0x04) !== 0;
    if (!userPresent || !userVerified) {
      return { ok: false, error: 'Device did not confirm user-verified fingerprint (UV flag missing).' };
    }
    clearFailedAttempts();
    return { ok: true };
  } catch {
    return { ok: false, error: 'Fingerprint check did not complete — use your Pattern / PIN / Passcode.' };
  }
}
