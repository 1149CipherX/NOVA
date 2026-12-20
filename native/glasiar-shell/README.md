# Glasiar shell overlay (`native/glasiar-shell`)

Native Android overlay for the NOVA Glasiar APK shell: the launcher-icon bridge
(`NovaLauncherHelper`), the exported Daily Brief home-screen widget
(`NovaBriefWidgetProvider`) and quick-settings tile (`NovaBriefTileService`), plus
the `NovaExtraBridge` smali patch that exposes `updateDailyBriefWidget` to the
WebView bundle. It does not contain a Gradle project or an `R` class; resource ids
are resolved at runtime by name so the classes can be compiled independently and
merged into the repacked APK.

## Layout

- `java/nova/sami/app/NovaLauncherHelper.java` — existing native helper compiled
  with the widget classes into `classes2.dex` (`javac -source 8 -target 8` +
  `d8 --min-api 26`).
- `java/nova/sami/app/NovaBriefWidget.java` — persists the JSON snapshot pushed by
  `NovaNative.updateDailyBriefWidget` in the private `nova_brief_widget`
  SharedPreferences file, builds the widget `RemoteViews` and the tile label /
  subtitle, and creates the tap-to-open `PendingIntent` for `MainActivity` with
  `novaModule=home`.
- `java/nova/sami/app/NovaBriefWidgetProvider.java` — `AppWidgetProvider` that
  re-renders the cached snapshot whenever the launcher asks for an update.
- `java/nova/sami/app/NovaBriefTileService.java` — `TileService` for the
  quick-settings tile (`QS_TILE`, `BIND_QUICK_SETTINGS_TILE`); it refreshes its
  label/subtitle and opens NOVA on Home when tapped (using
  `startActivityAndCollapse(PendingIntent)` on Android 14+).
- `smali/nova/sami/app/NovaExtraBridge.smali` — copy of the 1010 bridge with the
  `@JavascriptInterface public updateDailyBriefWidget(String)` method appended,
  calling `NovaBriefWidget.updateSnapshot(activity, json)` inside try/catch.
- `res/xml/nova_brief_widget_info.xml` — `appwidget-provider` metadata
  (4×2 target cells, resizable, no periodic update; pushes refresh the widget).
- `res/layout/nova_brief_widget.xml`, `res/drawable/nova_brief_widget_bg.xml`,
  `res/drawable/nova_brief_tile_icon.xml`, `res/values/nova_brief_widget.xml` —
  widget layout / background / QS tile vector icon and labels.
- `manifest-components.xml` — receiver + tile service entries inserted before
  `</application>` in the decoded manifest.

## Build

Release overlays are applied by `scripts/apk-release.mjs`:

```powershell
npm run appmint:build
$env:NOVA_KEYSTORE_PASS = '<keystore password>'   # never committed
npm run apk:release -- --version-code 1151014 --version-name "11.50.1011 Glasiar" `
  --native-overlay native/glasiar-shell --native-java native/glasiar-shell/java
```

The release script compiles `java/` into `classes2.dex`, merges `res/` and
`smali/` into the apktool-decoded 1010 tree, inserts `manifest-components.xml`,
rebuilds with apktool, then repacks `AndroidManifest.xml`, `resources.arsc`,
`classes.dex`, `classes2.dex` and the new `res/` entries from the rebuild while
keeping every other entry from the prior APK. Post-build checks assert the
compiled widget ids, manifest components and entry hashes before signing.

## WebView sync

`src/lib/briefWidget.ts` reads the same localStorage caches as the Home Daily
Brief (`nova_world_weather`, `nova_world_news`, `nova_world_news_updated`,
`nova_world_saved_news`, `nova_weather_unit`, `nova_daily_streak`) and calls
`window.NovaNative.updateDailyBriefWidget(JSON.stringify(snapshot))` at boot and
whenever one of those keys changes (deduped; web previews no-op). The native
side stores the snapshot and refreshes placed widgets + requests a QS tile
listening pass. Tapping either surface launches `MainActivity` with
`novaModule=home`.
