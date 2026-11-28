# NOVA — Technical Analysis

**Analysed:** `Nova_v4.1.0.zip` (source) and `Nova_v15.8.32_1795243556547.apk` (Android build)
**Date:** 21 Nov 2026
**Method:** static inspection, rebuild + strict type-check, live browser smoke test of every route, APK signature/manifest/dex analysis

| Artefact | Size | SHA-256 |
|---|---|---|
| `Nova_v4.1.0.zip` | 1,236,482 B | `486E8C33C86386408EFF58BB55558FC9C58382A50A7083F8AB0892410F3F2BEF` |
| `Nova_v15.8.32_1795243556547.apk` | 8,765,722 B | `87332E82326DCD102C73F7D6CE79D2B7515D902A72C7DEFB91DB41DD2820F838` |

---

## 1. Executive summary

NOVA is a **single-user, offline-first study super-app** for a Pakistani HSSC-II (Class 12, FBISE) student: React 19 + TypeScript + Vite 7, built into **one self-contained 1.7 MB HTML file** and wrapped in a WebView APK. There is no backend, no account system, no telemetry and no analytics SDK. Architecturally it is well above typical "web-to-APK" projects: storage abstraction with migrations and memory fallback, error boundaries, lazy modules, 90 registered storage keys, sandboxed in-app browser, custom Python interpreter with no `eval`.

**But the release is not shippable in its current state:**

1. **Exam Prep is completely broken at runtime** — `ReferenceError: cards is not defined`, reproduced live.
2. **Subjects → SLO tracker tab is broken** — `ReferenceError: outcome is not defined`, reproduced live.
3. **`tsc --noEmit` fails with 15 errors**, and the build pipeline never type-checks, so these shipped.
4. **`dist/` in the ZIP is stale** (1,525,545 B vs 1,727,185 B rebuilt) and predates the 4.1.0 features it claims to contain.
5. **The APK cannot be traced to this source**: version 15.8.32 ≠ 4.1.0, and its web payload is encrypted (`ENCF`), so the shipped app cannot be statically verified.
6. The APK manifest is over-privileged and Play-hostile (`allowBackup`, cleartext traffic, exact alarms, full-screen intent, battery-optimisation exemption).

The APK itself is **correctly signed** (v1 + v2 verified, all content digests match) with a self-signed RSA-2048 key — sideload-only, and the keystore must be preserved for updates.

---

## 2. What the product is

| Dimension | Value |
|---|---|
| Modules | **55** (55 registry entries = 55 lazy routes, verified consistent) |
| Source | **109** TS/TSX files, **17,596** LOC, 1.55 MB |
| Content data | **37** files, **685 KB** (`src/data`) |
| Storage keys | **90** registered `nova_*` localStorage keys |
| Runtime deps | 9 (`react`, `react-dom`, `clsx`, `idb-keyval`, `jsqr`, `qrcode`, `lucide-react`, `tailwind-merge`) |
| Production build | 1 file, **1,727,185 B** (563.8 KB gzip), 2,254 modules transformed |
| Persistence | localStorage (JSON) + IndexedDB (media/avatars); JSON backup excludes IndexedDB |
| Network | Wikipedia API, Open-Meteo (weather/geocoding), rss2json + RSS feeds — all keyless |
| Navigation | Hash router, no router library; deep links `#id/target` |

Module groups: Study, Learning & Cyber, Games & Brain, Tools, System, Faith. Despite documentation claiming an "academic-only, 25 destinations" scope, **the registry exposes all 55 modules**, including Chess, Ludo, Arcade, Terminal, Arroxy (yt-dlp script generator), Media Player, Browser and Health.

---

## 3. Verified defects

### 3.1 Exam Prep crashes on open (blocker)
`src/modules/ExamPrep.tsx:30`
```ts
const [, setCards] = useLocalState<SrsCard[]>('nova_srs_cards', []);
```
The value is discarded, but `cards` is used at lines 107, 127 and 175. Because the `useMemo` at line 105 runs during render, **the whole module throws immediately** and falls into the module error boundary ("This module hit a snag").

Live reproduction (built output, Chromium):
```
ReferenceError: cards is not defined
    at V3 (http://127.0.0.1:4173/:96:149258)
```
Every route was swept: `examprep` is the only module that fails on open.

### 3.2 Subjects → SLO tracker crashes
`src/modules/Subjects.tsx:188–192`
```tsx
{outcomes.map((item, outcomeIndex) => {
  ...
  <p ...>{outcome}</p>   // ← `outcome` is not in scope
```
`outcome` only exists inside the `.map()` callback at line 184. The tab renders an error boundary: `outcome is not defined`.

### 3.3 Type-check fails
`npx tsc --noEmit` → **15 errors** (13 in `ExamPrep.tsx`, 2 in `Subjects.tsx`), including the two `TS2304 Cannot find name` errors above plus implicit-`any` fallout and one unused variable.

The `prebuild` script runs only `audit-project.mjs` and `check-node-imports.mjs`; **`typecheck` is not part of `build`**. Vite/esbuild strips types, so the build succeeds and the defects ship.

### 3.4 Stale `dist/`
| | Bytes | Contains 4.1.0 features? |
|---|---|---|
| `dist/index.html` in ZIP | 1,525,545 | No — no "SLO tracker", no "Smart focus" |
| Fresh `npm run build` | 1,727,185 | Yes |

The archive's `dist` is an older build than its own source. Anything built from that folder is not the 4.1.0 code.

---

## 4. APK analysis

### 4.1 Identity
| Field | Value |
|---|---|
| Package | `nova.sami.app` |
| versionName / versionCode | `15.8.32` / `150832` |
| minSdk / targetSdk | 24 (Android 7.0) / 36 |
| Label | Nova |
| Template | `com.webtoapk.template` + AppMint (Capacitor-based WebView wrapper) |
| Native libs | none (`lib/` absent) |
| DEX | 9,736,580 B, 70,345 strings |
| Web payload | `assets/www/index.html` 1,805,668 B — **encrypted (`ENCF`)** |
| Config | `assets/config.json` 9,284 B — **encrypted (`ENCF`)** |
| Bridge | `assets/native-bridge.js` (Capacitor 53 KB) + `adblock_hosts.txt` |

### 4.2 Signing — valid
- **v1 (JAR):** `MANIFEST.MF` digests match every file; `CERT.SF` manifest digest matches; PKCS#7 signature over `CERT.SF` verifies.
- **v2 (APK Signature Scheme v2):** present, RSA-PKCS1-SHA256 signature over signed data verifies, and the chunked content digest over sections 1/3/4 **matches exactly**.
- No v3 block.
- Certificate: `CN=nova.sami.app`, self-signed, RSA-2048, SHA-256, valid **2026-04-20 → 2046-04-21**
  SHA-256 fingerprint `eadce26882828a84bc4d533f81b2d4a254985f2150498a4ea0b9e510107a5146`

Consequences: sideload-only (no Play provenance); **every future update must be signed with the same key** or installs fail with `INSTALL_FAILED_UPDATE_INCOMPATIBLE` and users lose data on uninstall. Back up the keystore.

### 4.3 Manifest posture
`<application android:allowBackup="true" android:usesCleartextTraffic="true" android:requestLegacyExternalStorage="true" …>`

- **32 permissions**, including `CAMERA`, `ACCESS_FINE/COARSE_LOCATION`, `READ_EXTERNAL_STORAGE`, `POST_NOTIFICATIONS`, `USE_EXACT_ALARM`, `SCHEDULE_EXACT_ALARM`, `USE_FULL_SCREEN_INTENT`, `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`, `RECEIVE_BOOT_COMPLETED`, plus 12 launcher badge permissions.
- Exported components: `SplashActivity`, `AppwrightWidgetProvider` (widget receiver), `NotificationSoundProvider` (`exported=true`, URI-granting), custom scheme `appmintauth://nova.sami.app`.
- Services: `AlarmRingService`, `AppMintBackgroundService` (media playback FGS), WorkManager, Room invalidation.
- `PinLockActivity` exists (AppMint `enablePinLock`) — an **app-level UI lock only**; localStorage/IndexedDB remain unencrypted.

### 4.4 Bundled SDK baggage
The DEX contains Capacitor plugins, OneSignal, Firebase/ML Kit, Google Play Billing, Play Integrity and AdMob classes. The AdMob app ID is a **placeholder** (`ca-app-pub-0000000000000000~0000000000`) and no Firebase/OneSignal providers are registered in the manifest, so most of this is inert template code — but it accounts for a large share of the 9.7 MB DEX and widens the attack surface. Whether push/ads/billing are actually enabled depends on the encrypted `config.json`, which cannot be read statically.

### 4.5 Provenance gap
There is no build stamp linking the APK to a source revision. Version numbers are unrelated (15.8.32 vs 4.1.0), the web payload is encrypted and ~78 KB larger than a fresh build of this source, and the ZIP's `dist` is older still. **It is not possible to prove which code is inside the APK** without runtime extraction (e.g. WebView remote debugging on a device).

---

## 5. Security & privacy

**Strengths**
- No analytics, no trackers, no accounts, no NOVA server; no API keys or secrets in source.
- Network calls are confined to `src/lib/online.ts` (Wikipedia, Open-Meteo, rss2json).
- GPS coordinates are sent only to Open-Meteo and are not persisted (matches the stated contract).
- In-app browser uses a sandboxed iframe without `allow-same-origin`, `referrerPolicy="no-referrer"`, and blocks `user:pass@` URLs.
- No `eval`, no `new Function`, no `dangerouslySetInnerHTML`; Arroxy shell-quotes URLs (`bashQuote`); the Python "IDE" is a hand-written interpreter.
- Accessibility: Lighthouse **100** (accessibility, best practices, SEO), one minor `label-content-name-mismatch`; focus management, reduced motion and safe areas are implemented.

**Weaknesses**
- `allowBackup="true"` + `requestLegacyExternalStorage` → student data can leave the device via cloud/ADB backup.
- `usesCleartextTraffic="true"` → HTTP content can load in the Browser module and WebView.
- App PIN is cosmetic; data at rest is plaintext.
- Exported `NotificationSoundProvider` and widget receiver are unnecessary exposure.
- Play-policy-restricted permissions (`USE_EXACT_ALARM`, `USE_FULL_SCREEN_INTENT`, `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`) would block a Play release.
- localStorage is the primary store with no quota guard; Chromium caps it around 5–10 MB per origin, and the fallback is in-memory (data lost on restart).

---

## 6. Performance

- Desktop Chromium, localhost: DOMContentLoaded **746 ms**, load **753 ms**, 12 MB JS heap for a 1.73 MB document.
- `vite-plugin-singlefile` inlines **all 2,254 modules** into one HTML file, so lazy `import()` gives no parse-time saving. Expect roughly **1.5–3 s cold start on a low-end Android WebView**, plus splash.
- 685 KB of study content is bundled into the JS payload.
- No service worker/PWA layer; offline works because everything is inlined.

---

## 7. Code quality & testing

**Good**
- Consistent `ModuleProps` / `ModuleShell` pattern; registry as single source of truth; stable IDs.
- Storage boundary (`lsGet/lsSet/useLocalState`), additive migrations (schema v3), `storageHealth()` diagnostics, backup/restore that preserves foreign keys.
- App-level and module-level error boundaries — the two crashes above are contained, not fatal.
- Strict `tsconfig` (`strict`, `noUnusedLocals`, `noUnusedParameters`), path aliases, 9 lean runtime dependencies.

**Weak**
- No ESLint/Prettier config, no CI, no git history in the archive, no README.
- The 20+ "smoke tests" are mostly **regex assertions against source text** (e.g. `slo-tracker-smoke.mjs` checks that a string exists). They all pass while the SLO tab crashes — false confidence.
- `scripts/ui-test.mjs` is a real Playwright test but does not visit Exam Prep or the SLO tab.
- No test runner/framework, no coverage, no quota/error-path tests beyond storage.
- Documentation drift: `plan.md` references `Nova-v4.8.17.zip` (archive is 4.1.0); docs claim "25 academic destinations" (55 exist); `ANDROID-WEBVIEW-INTEGRATION.md` describes VoiceLab and `RECORD_AUDIO` (neither exists); audit notes repeatedly say builds/type-checks were never run.

---

## 8. Prioritised recommendations

**P0 — before any release**
1. Fix the two crashes:
   - `ExamPrep.tsx:30` → `const [cards, setCards] = useLocalState<SrsCard[]>('nova_srs_cards', []);`
   - `Subjects.tsx:192` → `{item.outcome}` (and remove the unused `outcomeIndex`).
2. Add `npm run typecheck` to `prebuild` (fail the build on TS errors).
3. Add a Playwright route sweep that visits all 55 module IDs and fails on any error-boundary text or `pageerror` — this would have caught both defects.

**P1 — release integrity**
4. Rebuild `dist` and stamp the build (`<meta name="nova-version" content="…">` + build hash) so APK ↔ source is provable.
5. Rebuild the APK from that stamped output; keep the signing keystore backed up and documented.
6. Either decrypt/verify the APK payload at runtime (remote debugging) or stop encrypting assets so releases are auditable.

**P2 — security hardening**
7. `allowBackup="false"` + `dataExtractionRules`; `usesCleartextTraffic="false"` (or a network-security config limited to the in-app browser).
8. Remove unused permissions and template SDKs (OneSignal, AdMob, Billing, Integrity) to cut APK size and surface.
9. Un-export `NotificationSoundProvider`; review the `appmintauth` scheme.
10. State plainly in-product that the PIN does not encrypt data.

**P3 — quality & scale**
11. Resolve the academic-only scope question: filter the registry or update the docs.
12. Add an ESLint config and CI (typecheck + build + route sweep).
13. Add a storage-quota guard and prompt users to export backups.
14. Measure cold start on a real mid/low-end Android device; if >2 s, split the bundle (keep the entry small, load data packs on demand) instead of inlining everything.
15. Replace regex "smoke tests" with behavioural tests for the modules they claim to cover.

---

## Appendix — how this was verified

- Unpacked both archives; read the binary `AndroidManifest.xml` via `pyaxmlparser`.
- Rebuilt the app: `npm ci` (128 packages) → `tsc --noEmit` (15 errors) → `npm run build` (1,727,185 B, deterministic hash).
- Served `dist/` and swept all 55 routes in Chromium, capturing `pageerror`/console and error-boundary text.
- Ran Lighthouse (a11y 100 / best practices 100 / SEO 100).
- Verified APK v1 (`MANIFEST.MF` → `CERT.SF` → PKCS#7) and v2 (signature + chunked content digest over sections 1/3/4) with `cryptography`/`asn1crypto`.
- Extracted DEX strings to inventory SDKs, endpoints and WebView/bridge capabilities.
