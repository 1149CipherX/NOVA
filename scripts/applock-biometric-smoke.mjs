// App Lock cryptographic fallback (pure-JS PBKDF2-HMAC-SHA256 when WebCrypto subtle is absent),
// persistent brute-force lockout, question-bound recovery, native APK biometric bridge & WebAuthn UV checks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function loadAppLockHarness({ hasWebCrypto, bioMock, webAuthnMock }) {
  const storageSrc = fs.readFileSync('src/lib/storage.ts', 'utf8');
  const lockSrc = fs.readFileSync('src/lib/appLock.ts', 'utf8');
  const compile = (code) => ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const values = new Map();
  const localStorage = {
    get length() { return values.size; },
    key(i) { return [...values.keys()][i] ?? null; },
    getItem(k) { return values.get(k) ?? null; },
    setItem(k, v) { values.set(k, String(v)); },
    removeItem(k) { values.delete(k); },
  };
  class CustomEvent { constructor(type, init = {}) { this.type = type; this.detail = init.detail; } }
  const storageMod = { exports: {} };
  const lockMod = { exports: {} };
  const windowObj = {
    dispatchEvent() {},
    ...(bioMock ? { androidBiometric: bioMock } : {}),
    ...(webAuthnMock ? { PublicKeyCredential: webAuthnMock.PublicKeyCredential } : {}),
  };
  const baseCrypto = {
    getRandomValues(arr) { for (let i = 0; i < arr.length; i++) arr[i] = (i * 37 + 13) & 255; return arr; },
    ...(hasWebCrypto ? { subtle: globalThis.crypto.subtle } : {}),
  };
  const ctx = vm.createContext({
    exports: storageMod.exports, module: storageMod, localStorage, CustomEvent, window: windowObj,
    document: { documentElement: { setAttribute() {}, style: { setProperty() {} } } },
    crypto: baseCrypto, TextEncoder, TextDecoder, Uint8Array, Uint32Array, DataView, ArrayBuffer,
    btoa, atob, console, Date, JSON, Map, Set, Object, String, Number, Array, Math, Promise,
    navigator: webAuthnMock ? { credentials: webAuthnMock.credentials } : {},
    PublicKeyCredential: webAuthnMock?.PublicKeyCredential,
    AuthenticatorAssertionResponse: webAuthnMock?.AuthenticatorAssertionResponse ?? function () {},
    require(id) {
      if (id === './storage') return storageMod.exports;
      if (id === './brand') return { brandText: s => s };
      throw new Error(`Unexpected import ${id}`);
    },
  });
  vm.runInContext(`(function(exports, require, module){${compile(storageSrc)}})`, ctx)(storageMod.exports, ctx.require, storageMod);
  vm.runInContext(`(function(exports, require, module){${compile(lockSrc)}})`, ctx)(lockMod.exports, ctx.require, lockMod);
  return lockMod.exports;
}

// 1. Insecure HTTP WebView fallback (no crypto.subtle): MUST use real pure-JS PBKDF2-HMAC-SHA256 (`pbkdf2js:`)
{
  const appLock = loadAppLockHarness({ hasWebCrypto: false });
  assert.equal(appLock.isWebCryptoSubtleAvailable(), false);
  const saved = await appLock.saveAppLock({ kind: 'pin4', secret: '4927', question: 'First school?', answer: 'FG College' });
  assert.ok(saved.ok && saved.config.secretHash.startsWith('pbkdf2js:'), `Expected pbkdf2js: hash, got ${saved.config?.secretHash}`);
  assert.ok(saved.config.answerHash.startsWith('pbkdf2js:'));
  assert.equal((await appLock.verifyAppLockSecret('0000')).ok, false);
  assert.equal((await appLock.verifyAppLockSecret('4927')).ok, true);
  assert.equal((await appLock.verifyRecoveryAnswer('fg college')).ok, true);
  assert.equal((await appLock.verifyRecoveryAnswer('wrong')).ok, false);
}

// 2. Native Android AppMint `androidBiometric` bridge: availability check + cancel handling + unlock
{
  let allowBio = false;
  let available = false;
  const appLock = loadAppLockHarness({
    hasWebCrypto: true,
    bioMock: {
      isBiometricAvailable: () => available,
      authenticateBiometricEx: () => allowBio,
    },
  });
  assert.equal(await appLock.biometricSupported(), false);
  const deniedEnrol = await appLock.registerBiometricCredential('Sami');
  assert.equal(deniedEnrol.ok, false);
  available = true;
  assert.equal(await appLock.biometricSupported(), true);
  allowBio = true;
  const enrolled = await appLock.registerBiometricCredential('Sami');
  assert.ok(enrolled.ok && enrolled.method === 'native');
  await appLock.saveAppLock({ kind: 'pin4', secret: '2580', question: 'City?', answer: 'Lahore', biometricEnabled: true, biometricCredId: enrolled.credId, biometricMethod: 'native' });
  allowBio = false;
  assert.equal((await appLock.unlockWithBiometric()).ok, false, 'Cancelled biometric must NOT unlock');
  allowBio = true;
  assert.equal((await appLock.unlockWithBiometric()).ok, true);
}

// 3. WebAuthn platform authenticator UV flag enforcement (`UV=0` must be rejected!)
{
  let sendUv = false;
  class FakeAssertion {
    constructor(challengeBytes, uv) {
      const b64Challenge = btoa(String.fromCharCode(...challengeBytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      this.clientDataJSON = new TextEncoder().encode(JSON.stringify({ type: 'webauthn.get', challenge: b64Challenge })).buffer;
      const ad = new Uint8Array(37);
      ad[32] = uv ? 0x05 : 0x01; // UP=1, UV=0 or 1
      this.authenticatorData = ad.buffer;
    }
  }
  const appLock = loadAppLockHarness({
    hasWebCrypto: true,
    webAuthnMock: {
      PublicKeyCredential: { isUserVerifyingPlatformAuthenticatorAvailable: async () => true },
      AuthenticatorAssertionResponse: FakeAssertion,
      credentials: {
        get: async ({ publicKey }) => ({ response: new FakeAssertion(new Uint8Array(publicKey.challenge), sendUv) }),
      },
    },
  });
  await appLock.saveAppLock({ kind: 'pin4', secret: '2580', question: 'City?', answer: 'Lahore', biometricEnabled: true, biometricCredId: 'AQIDBA==', biometricMethod: 'webauthn' });
  sendUv = false;
  const noUv = await appLock.unlockWithBiometric();
  assert.equal(noUv.ok, false);
  assert.match(noUv.error, /UV flag missing/i);
  sendUv = true;
  assert.equal((await appLock.unlockWithBiometric()).ok, true);
}

// 4. CSPRNG requirement: refuse App Lock setup cleanly when crypto.getRandomValues is absent
{
  const src = fs.readFileSync('src/lib/appLock.ts', 'utf8');
  const storageSrc = fs.readFileSync('src/lib/storage.ts', 'utf8');
  const compile = (code) => ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const sMod = { exports: {} };
  const lMod = { exports: {} };
  const values = new Map();
  const ctx = vm.createContext({
    exports: sMod.exports, module: sMod,
    localStorage: { get length() { return values.size; }, key: () => null, getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) },
    CustomEvent: class {}, window: { dispatchEvent() {} },
    document: { documentElement: { setAttribute() {}, style: { setProperty() {} } } },
    crypto: {}, TextEncoder, TextDecoder, Uint8Array, Uint32Array, DataView, ArrayBuffer,
    btoa, atob, console, Date, JSON, Map, Set, Object, String, Number, Array, Math, Promise,
    require(id) { if (id === './storage') return sMod.exports; if (id === './brand') return { brandText: s => s }; throw new Error(id); },
  });
  vm.runInContext(`(function(exports, require, module){${compile(storageSrc)}})`, ctx)(sMod.exports, ctx.require, sMod);
  vm.runInContext(`(function(exports, require, module){${compile(src)}})`, ctx)(lMod.exports, ctx.require, lMod);
  const res = await lMod.exports.saveAppLock({ kind: 'pin4', secret: '4927', question: 'City?', answer: 'Lahore' });
  assert.equal(res.ok, false, 'Expected saveAppLock to refuse setup when crypto.getRandomValues is absent');
  assert.match(res.error, /random|rng|unavailable/i);
}

console.log('App Lock cryptographic fallback, native androidBiometric bridge, WebAuthn UV, and CSPRNG guard tests passed.');
