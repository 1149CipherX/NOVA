# NOVA ✦ — Native notifications & APK packaging

NOVA builds to **one file**: `dist/index.html` (via `vite-plugin-singlefile`). Everything —
JS, CSS, icons, data — is inlined. That file is the whole app.

## The honest limitation

A plain WebView (and free Web→APK converters like **AppsGeyser** or **Web2APK**) **cannot wake
itself when the app is closed**. While NOVA is open it checks reminders every 60 s, on launch,
and on every `visibilitychange`, and it always shows an in-app toast. For **closed-app**
notifications you need a real native bridge — Capacitor (below) or a converter that ships an
actual notification plugin. Settings → Reminder engine shows which mode you are in:
`native bridge` (green) or `in-app only` (amber). It never lies.

## Capacitor recipe (Android 12+)

```bash
npm run build                          # → dist/index.html
npm i @capacitor/core @capacitor/cli @capacitor/local-notifications
npx cap init NOVA pk.nova.app --web-dir=dist
npx cap add android
npx cap copy android
npx cap open android
```

`capacitor.config.json`:

```json
{
  "appId": "pk.nova.app",
  "appName": "NOVA",
  "webDir": "dist",
  "android": { "allowMixedContent": false }
}
```

### AndroidManifest.xml permissions

```xml
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
<uses-permission android:name="android.permission.USE_EXACT_ALARM" />
<uses-permission android:name="android.permission.VIBRATE" />
<uses-permission android:name="android.permission.CAMERA" />           <!-- QR scanner -->
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" /> <!-- prayer estimate, optional -->
```

On Android 13+ request `POST_NOTIFICATIONS` at runtime. On Android 12 the user must grant
*Alarms & reminders* (exact alarm) in system settings; `USE_EXACT_ALARM` covers alarm-class apps.

### The bridge contract NOVA already speaks

`syncNativeReminders()` (in `src/lib/reminders.ts`) calls:

```ts
window.Capacitor?.Plugins?.LocalNotifications?.schedule({
  notifications: [{
    id: 12345,
    title: "Revise physics",
    body: "Whenever you are ready.",
    schedule: { at: new Date("2027-01-01T18:00:00") },
    smallIcon: "ic_stat_icon",
    channelId: "nova",
    extra: { novaTarget: JSON.stringify({ module: "review", target: "add" }) }
  }]
});
```

It is called at boot, after adding any reminder, and from **Settings → Reminder engine →
Schedule test**. Fallback bridges checked in order: `window.AppMint.notifications.show(...)`,
`window.WebToApk.notify(...)`, then the Web Notifications API, then always an in-app toast.

Create the channel once (e.g. in `MainActivity`):

```java
NotificationChannel ch = new NotificationChannel("nova", "NOVA reminders", NotificationManager.IMPORTANCE_HIGH);
getSystemService(NotificationManager.class).createNotificationChannel(ch);
```

### Deep-link contract

When a notification is tapped, forward its `extra.novaTarget` to the WebView:

```ts
LocalNotifications.addListener('localNotificationActionPerformed', (n) => {
  const t = JSON.parse(n.notification.extra?.novaTarget ?? '{}');
  // NOVA already registers this listener when the plugin is present.
  // Alternatively, from native: evaluateJavascript(
  //   `window.dispatchEvent(new CustomEvent('nova:open-target',{detail:${JSON.stringify(t)}}))`)
});
```

Inside the app, `nova:open-target → navigate(module, target)`. Hash deep links also work:
`index.html#review/add`, `index.html#quran/goal`, `index.html#settings/reminders`.
A route saved in `localStorage.nova_pending_route` (`{module, target}`) is consumed at boot.

## Native APK alarm pipeline (`nova.sami.app`, v11.50.1003+)

The released NOVA APK ships a real closed-app delivery path (no Capacitor plugin required):

1. **Scheduling:** `syncNativeReminders()` detects `window.Android.scheduleNotification` (injected by `MainActivity$AndroidBridge`) and sends JSON payloads `{ id, key, title, body, atMs, module, novaModule, target, url }` for every pending reminder plus **7 days** of enabled smart nudge slots (request codes: `|hashCode(id)| % 100000` for reminders, `200000 + |hashCode(tag)| % 700000` for `nova-smart-<topic>-<YYYYMMDD>`, so each day gets its own alarm instead of overwriting the previous one).
2. **Native alarm:** `scheduleNotification` puts `title`, `body`, `module`, `target` into an explicit broadcast `PendingIntent` (`AlarmManager.setAndAllowWhileIdle`) targeted at **`ReminderReceiver`** (manifest-declared, `exported="false"`). `cancelNotification` cancels the same request code and notification id.
3. **Firing while closed:** `ReminderReceiver.onReceive` ensures the high-importance `nova_reminders` channel (`NovaExtraBridge.ensureReminderChannel`), builds a `BigTextStyle` notification, and attaches a `PendingIntent.getActivity` that opens `MainActivity` with `nova://nav/<module>/<target>` + `novaModule`/`novaTarget` extras. Cold start is routed through `NovaNative.consumeLaunchRoute()` → `initialRoute()`; warm taps arrive through `onNewIntent` → `nova:open-target`.
4. **Reconciliation:** `nova_native_armed` (registered in `ALL_LS_KEYS`, excluded from backups) records armed request codes and native-owned reminders. Each sync cancels stale codes (removed reminders, disabled prompts, changed times) before writing the new set, and reopening NOVA tops the rolling 7-day window up (throttled to once per 6 h on visibility).
5. **No duplicates:** reminders that were armed natively show the in-app toast on reopen but skip a second system notification, and today's natively armed smart prompts are marked in `nova_nudge_last` during sync (which runs before the boot due-check) so the in-app check does not re-post them.

Limits to know: a device reboot or an OEM "force stop" clears `AlarmManager` — the next NOVA launch re-arms everything, and the `.ics` Calendar Alarm export remains the always-works fallback. `setAndAllowWhileIdle` may defer a delivery slightly inside deep Doze (Android limits idle alarms to roughly once per 9 minutes per app) but does not drop it.

## Prebuild guard & CI verification

- `node scripts/check-node-imports.mjs` fails if any Node built-in (`fs`, `path`, …) is imported into `src/`. It runs automatically on `npm run prebuild` (`audit` + `typecheck` + Node-import check).
- `npm run verify` runs `appmint:build` plus all **37** `audit:*` and `test:*` checks (including Chromium Playwright WebView & UI tests, `test:net-safety`, and `test:intelligence`).

## Hardened AndroidManifest & signing checklist (v11.50)

When wrapping `Nova_v11.50_AppMint_Upload.zip` (`dist/` root `index.html`) or scaffolding with Capacitor for Android:

1. Disable Android Auto Backup and cleartext HTTP traffic in `android/app/src/main/AndroidManifest.xml` (`<application>`):
   ```xml
   android:allowBackup="false"
   android:usesCleartextTraffic="false"
   ```
2. Keep notification/content providers `android:exported="false"` unless required by an explicit system receiver.
3. Preserve your existing signing keystore (`nova.sami.app`) when distributing updates over existing sideloaded installs to avoid `INSTALL_FAILED_UPDATE_INCOMPATIBLE`.

## Storage notes for packagers

- All state: `localStorage` keys prefixed `nova_` (validated on wipe/restore).
- Media blobs: IndexedDB database `nova_media_db`, store `files`.
- If the WebView blocks localStorage, NOVA detects it and runs in memory-only mode — it still
  boots and works; Settings says so plainly.