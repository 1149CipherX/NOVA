# NOVA v11.50 — Architecture & Reliability Foundation

**Updated:** 2026-11-22 · **Version:** `v11.50` (`package.json` & `package-lock.json`: `11.50.0`)

NOVA remains a private, single-user, local-first application built for offline HSSC-II (FBISE ICS) study and personal productivity. This release hardens IndexedDB failure recovery, backup completeness guarantees, academic provenance transparency, centralized networking, App Lock security framing, and React render performance while preserving backward compatibility for user data.

## Runtime boundaries

- `src/App.tsx` owns route state, deep links (`#module/target` & `?mod=...`), App Lock gating, hardware back handling (`nova:back`), lazy module loading (`57` routes), and app/module error boundaries.
- `src/components/Shell.tsx` owns the persistent app chrome, persistent storage/IDB failure warning banner, command palette (`Ctrl+K`), profile/XP overlays, and 4-mode navigation (`All`, `Study`, `Tools`, `Entertainment`).
- `src/modules/registry.ts` is the canonical module metadata directory (`57` modules: `STUDY_MODULE_IDS = 42`, `TOOLS_MODULE_IDS = 20`, `ENTERTAINMENT_MODULE_IDS = 8`). Keep module IDs stable so routes, reminders, and persisted history stay intact.
- `src/lib/storage.ts` + `src/lib/idbDatasets.ts` form the persistence boundary. Components use `lsGet`/`lsSet`/`lsRemove` or `useLocalState`, never manipulating raw `nova_*` keys ad-hoc.
- `src/lib/netClient.ts` is the centralized HTTP client wrapping all external telemetry/lookup providers (`wikipedia`, `open-meteo`, `rss2json-news`, `usgs-quakes`, `wheretheiss`, `ipify`, `cloudflare-doh`, `lan-http-probe`, `youtube-oembed`, `arroxy-api`) with private-LAN bounds on `lan-http-probe`, streamed `maxBytes` & body-consumption timeouts, offline checks, and data disclosures. UI modules in `src/modules/` must never call `fetch()` directly.

## Persistence & IndexedDB contract

1. Every persistent key must start with `nova_` and be registered in `ALL_LS_KEYS`.
2. Additive migrations only (`NOVA_SCHEMA_VERSION = 4`): never rewrite old migration blocks; backup restore re-runs migrations safely.
3. Never clear or overwrite non-NOVA keys (`third_party_*`).
4. Offloaded `LARGE_DATASET_KEYS` start with `{ __novaIdbOffloaded: true, verified: false }` stubs until IndexedDB confirms write success (`verified: true`). If any IDB write fails (`QuotaExceededError`, `onblocked`, `onversionchange`, private mode), `handleIdbWriteFailure()` restores `localStorage` automatically and records the key in `nova_idb_failed_writes`, triggering a persistent Shell warning banner.
5. **Backup completeness & integrity contract:**
   - `exportSecureBackup()` flushes pending IDB writes, hydrates missing backup-eligible datasets on demand, and **fails hard** if any backup-eligible dataset cannot be hydrated or holds an unverified offload placeholder.
   - Plain unencrypted backups use **Checksum JSON** (detects accidental tampering/corruption; NOT cryptographically signed). Only passphrase-protected **`AES-256-GCM`** backups provide cryptographic authentication and confidentiality.
   - `importSecureBackup()` checks encoded byte length before decryption, enforces pre-read file limits via `readBackupFileSafe()`, supports legacy `v1–v4` and `v11.49` backups, enforces anti-fake-data rules, verifies durable IndexedDB/localStorage snapshot persistence, includes profile avatar + bounded Life OS audio clips, and supports automatic/manual rollback.

## App Lock & Biometric security contract

- `src/lib/appLock.ts` (`App Lock Barrier`) stretches secrets via **PBKDF2-HMAC-SHA256 (`150,000` iterations)** in WebCrypto (with a `10,000`-iteration pure-JS HMAC-SHA256 PBKDF2 fallback when `crypto.subtle` is absent) and enforces persistent lockout backoff.
- **Explicit security boundary:** App Lock deters casual UI access inside a WebView; it does **not** encrypt local WebView storage against ADB/root/DevTools inspection. Store sensitive backups with **AES-256-GCM**.
- Native Android biometric integration supports WebAuthn platform authenticators (`UP`/`UV` flags checked) plus AppMint Android bridges (`window.androidBiometric`, `window.Android`, `window.androidBridge`, `window.AppMint`).

## Academic provenance contract (`src/data/fbiseProvenance.ts`)

- Question classifications strictly separate **`confirmedChapter` / `confirmedSlo` / `textbookRef`** (`classificationOrigin: 'curated-textbook'`) from **`inferredChapter` / `inferredTopic` / `inferredSlo` / `inferredStage` / `inferredDifficulty`** (`classificationOrigin: 'inferred-heuristic'`).
- Only audited textbook/syllabus items carry `verificationStatus: 'verified'`; unverified items remain `'unverified'` and ambiguous items carry `'ambiguous'` + `reviewNote`.

## Native Android widgets & tile (`native/glasiar-shell/`)

- Eight `AppWidgetProvider`s (Daily Brief 4×2/2×2/4×1, Weather, Top Headline, Study Streak, Exam Countdown, Today's Plan) plus one quick-settings tile are declared in `manifest-components.xml` and rendered by `NovaBriefWidget.java`.
- `src/lib/briefWidget.ts` pushes one cached snapshot (`NovaNative.updateDailyBriefWidget`) at boot and on `nova:ls` changes to weather, news, saved headlines, unit, streak, `nova_settings` and `nova_study_tasks`; no network calls, no new storage keys.
- Each widget taps through to its own destination via per-route `PendingIntent` request codes and `nova://nav/<module>/<target>` data URIs; see [WIDGETS.md](./WIDGETS.md) for the catalog, snapshot schema and manual device test matrix.

## Offline & privacy contract

- Core study content, exams, games, and local utilities run 100% offline.
- Optional online tools (`World Desk`, `Live Earth`, `Network Tools`) display live Online/Offline state and disclose what query/location/IP data leaves the device.
- No NOVA account, NOVA-operated backend, cookies, analytics, or ads.

## Release validation checklist

- `npm run audit` & `npm run audit:core` (syntax, imports, key registry, `netClient` HTTP boundary, `v11.50` consistency)
- `npm run typecheck` (`tsc --noEmit`)
- `npm run appmint:build` (self-contained `dist/index.html` + `verify-appmint-output.mjs` source-vs-dist check)
- `npm run verify` (`appmint:build` + all `audit:*` / `test:*` suites, including `test:overlay` for the native widget/icon overlay, storage, IDB failure recovery, network-safety, intelligence/personalization, backup corruption/size/migration, FBISE provenance, Playwright WebView, Biometric bridge, and route UI tests)
- Package `dist/` contents with `index.html` at ZIP root into `Nova_v11.50_AppMint_Upload.zip` for AppMint APK builds or Capacitor wrapping.
