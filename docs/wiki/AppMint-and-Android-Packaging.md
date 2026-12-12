# AppMint & Android Packaging

## Automated GitHub Releases
- Pushing to `main` triggers **Release NOVA** (`.github/workflows/release.yml`), building `dist/index.html` + `dist/sw.js` and publishing `Nova_latest_AppMint_Upload.zip` on the `latest` release tag:
  `https://github.com/1149CipherX/NOVA/releases/download/latest/Nova_latest_AppMint_Upload.zip`
- Pushing a version tag (`v*`, such as `v11.50.0`) publishes a permanent versioned AppMint ZIP release with categorized release notes.

## Manual AppMint Packaging

```bash
npm ci
npm run appmint:build
npm run appmint:zip
```

Important: AppMint expects the **contents of `dist/`** (`index.html` and `sw.js`) directly at the ZIP root — `npm run appmint:zip` (`scripts/package-appmint-zip.mjs`) automates this layout cleanly.

## WebView & Capacitor Notes
- Pure offline WebViews without a native notification plugin cannot fire alarms while completely closed (`Settings -> Reminder engine` accurately displays `native bridge` vs `in-app only`).
- For full closed-app notifications, wrap `dist/` with **Capacitor** (`@capacitor/local-notifications`) — see `docs/NATIVE-NOTIFICATIONS.md` for manifest permissions and bridge contracts.
- Android WebView Save-As dialogs automatically adapt between native Android FS/Share/System Viewer bridges (`androidBridge.ts`) and browser fallback downloads.
