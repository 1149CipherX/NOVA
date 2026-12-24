# Glasiar shell overlay (`native/glasiar-shell`)

Native Android overlay for the NOVA Glasiar APK shell: the launcher-icon bridge
(`NovaLauncherHelper`), eleven exported home-screen widget providers, the
quick-settings tile (`NovaBriefTileService`), the transparent launcher icon
mipmaps, plus the `NovaExtraBridge` smali patch that exposes
`updateDailyBriefWidget` to the WebView bundle. It does not contain a Gradle
project or an `R` class; resource ids are resolved at runtime by name so the
classes can be compiled independently and merged into the repacked APK.

See [`docs/WIDGETS.md`](../../docs/WIDGETS.md) for the widget catalog, snapshot
schema and the manual device test matrix.

## Layout

- `java/nova/sami/app/NovaLauncherHelper.java` — existing native helper compiled
  with the widget classes into `classes2.dex` (`javac -source 8 -target 8` +
  `d8 --min-api 26`).
- `java/nova/sami/app/NovaBriefWidget.java` — persists the JSON snapshot pushed
  by `NovaNative.updateDailyBriefWidget` in the private `nova_brief_widget`
  SharedPreferences file, dispatches by layout name (`LAYOUT_BRIEF`,
  `LAYOUT_BRIEF_COMPACT`, `LAYOUT_BRIEF_WIDE`, `LAYOUT_WEATHER`,
  `LAYOUT_HEADLINE`, `LAYOUT_STREAK`, `LAYOUT_EXAM`, `LAYOUT_PLAN`,
  `LAYOUT_MEDIA`, `LAYOUT_TOOLS`, `LAYOUT_MOTIVATION`) to dedicated
  `RemoteViews` builders, and creates one tap `PendingIntent` per destination
  (`home`, `worlddesk/weather`, `worlddesk/news`, `review`, `examprep`,
  `planner`, `media`, `toolbox`, `inspire/quotes`) with distinct request codes and the matching `nova://nav/…` data
  URI. `refreshAll()` re-renders every provider + requests a QS tile refresh
  whenever a new snapshot arrives.
- `java/nova/sami/app/NovaBriefWidgetProvider.java` — 4×2 full Daily Brief
  `AppWidgetProvider` (`LAYOUT_BRIEF`).
- `java/nova/sami/app/NovaBriefCompactWidgetProvider.java` — 2×2 compact Daily
  Brief provider (`LAYOUT_BRIEF_COMPACT`).
- `java/nova/sami/app/NovaBriefWideWidgetProvider.java` — 4×1 wide Daily Brief
  provider (`LAYOUT_BRIEF_WIDE`, weather and top headline side by side).
- `java/nova/sami/app/NovaWeatherWidgetProvider.java` — focused 2×2 weather
  provider (`LAYOUT_WEATHER`: cached temperature, condition, air quality, city).
- `java/nova/sami/app/NovaHeadlineWidgetProvider.java` — focused 4×1 top
  headline provider (`LAYOUT_HEADLINE`: cached top headline and source).
- `java/nova/sami/app/NovaStudyStreakWidgetProvider.java` — focused 2×2 study
  streak provider (`LAYOUT_STREAK`: daily streak count + encouragement).
- `java/nova/sami/app/NovaExamWidgetProvider.java` — focused 2×2 exam-countdown
  provider (`LAYOUT_EXAM`: days left, exam date and state; opens Exam Prep).
- `java/nova/sami/app/NovaPlanWidgetProvider.java` — focused 4×2 today's-plan
  provider (`LAYOUT_PLAN`: open/overdue tasks and today's completion count;
  opens Planner).
- `java/nova/sami/app/NovaMediaWidgetProvider.java` - focused 4A-2 media
  provider (`LAYOUT_MEDIA`: playback state, current track/subtitle, progress;
  opens Media).
- `java/nova/sami/app/NovaToolsWidgetProvider.java` - focused 4A-2 toolbox
  provider (`LAYOUT_TOOLS`: Python/typing/notes shortcuts and meta; opens
  Toolbox).
- `java/nova/sami/app/NovaMotivationWidgetProvider.java` - focused 4A-2
  motivation provider (`LAYOUT_MOTIVATION`: quote, author and meta; opens
  Inspire quotes).
- `java/nova/sami/app/NovaHourlySyncService.java` - configurable JobService
  (`intervalMinutes` 15/30/60/180, `wifiOnly`, per-source weather/news/wiki
  flags) that refreshes cached weather, headline and interest Wiki summary for
  widgets without opening the app.
- `java/nova/sami/app/NovaYtSearchHelper.java` - native Arroxy helpers backing
  the existing `searchYouTubeNative` bridge (`arroxy_http` CORS-free HTTP proxy
  with a 4 MB body cap, `arroxy_resolve` direct-stream probe and HTML5/OpenGraph
  page extractor, cache trimming and MIME filename refinement). Player-cache
  downloads are registered in the host `MainHostBase.mediaAssets` map via
  reflection under a fresh UUID token and emitted as
  `https://appassets.androidplatform.net/media/<token>` so the WebView asset
  loader can open them. On-device adaptive muxing pairs an H.264/AVC video-only
  (`mp4-avc`) stream with an M4A/AAC audio adaptive stream through
  `MediaExtractor` + `MediaMuxer` (no re-encoding; `256 MB` per-stream and
  `320 MB` combined caps; WebM/VP9/Opus and AV1 stay out of scope and fall back
  to yt-dlp) and reuses the `downloadMediaToDeviceNative` bridge modes
  `mux-mp4` (saved under `Downloads/NOVA`) and `mux-player` (registered in
  `mediaAssets` like player-cache files) with JSON `{ videoUrl, audioUrl }`
  payloads; temp files are cleaned up in `finally`, and `text/`/HTML/JSON
  responses are rejected with expired-URL guidance.
- `java/nova/sami/app/NovaBriefTileService.java` — `TileService` for the
  quick-settings tile (`QS_TILE`, `BIND_QUICK_SETTINGS_TILE`); it refreshes its
  label/subtitle and opens NOVA on Home when tapped (using
  `startActivityAndCollapse(PendingIntent)` on Android 14+).
- `smali/nova/sami/app/NovaExtraBridge.smali` — copy of the 1010 bridge with the
  `@JavascriptInterface public updateDailyBriefWidget(String)` method appended,
  calling `NovaBriefWidget.updateSnapshot(activity, json)` inside try/catch.
- `res/xml/nova_{brief,brief_compact,brief_wide,weather,headline,streak,exam,plan,media,tools,motivation}_widget_info.xml`
  — `appwidget-provider` metadata for each provider (`updatePeriodMillis="0"`,
  `resizeMode="horizontal|vertical"`, `widgetCategory="home_screen"`):
  4×2 Brief, 2×2 Brief Compact, 4×1 Brief Wide, 2×2 Weather, 4×1 Headline,
  2×2 Study Streak, 2×2 Exam Countdown, 4×2 Today's Plan, 4×2 Media,
  4×2 Tools, 4×2 Motivation.
- `res/layout/nova_{brief,brief_compact,brief_wide,weather,headline,streak,exam,plan,media,tools,motivation}_widget.xml`
  — RemoteViews-safe `LinearLayout` widget layouts.
- `res/drawable/nova_{brief,weather,headline,streak,exam,plan}_widget_bg.xml`,
  `res/drawable/nova_brief_tile_icon.xml` — widget backgrounds and QS tile
  vector icon.
- `res/values/nova_brief_widget.xml` — provider labels/descriptions, widget
  titles/empty-state copy and tile label (`values/` scalars whose names already
  exist in the apktool-decoded `res/values/strings.xml` are reconciled by the
  release script before the overlay is merged).
- `res/mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi,nodpi}/` — 18 transparent RGBA
  launcher icons per density bucket (`ic_nova.png`, `ic_nova_chrome.png` and
  `ic_nova_emo_1..16.webp`, at 48/72/96/144/192/512 px) so no opaque background
  plate is drawn behind the launcher icon. Regenerated from the transparent
  brand PNGs (`src/assets/nova-crystal.png`, `src/assets/nova-chrome.png`) and
  emoji masters; `src/assets/launcher/emo-01..16.webp` are the same stickers at
  192×192 RGBA.
- `manifest-components.xml` — the eleven widget receiver entries plus tile service
  inserted before `</application>` in the decoded manifest (blocks whose class
  is already declared in the decoded manifest are skipped).

## Build

Release overlays are applied by `scripts/apk-release.mjs`:

```powershell
npm run appmint:build
$env:NOVA_KEYSTORE_PASS = '<keystore password>'   # never committed
npm run apk:release -- --version-code 1151026 --version-name "11.50.1023 Glasiar" `
  --native-overlay native/glasiar-shell --native-java native/glasiar-shell/java
```

The release script compiles `java/` into `classes2.dex`, reconciles overlay
`res/values/*.xml` scalars against the decoded tree (stripping same type+name
entries from other decoded values files so `aapt2` sees each value once), merges
`res/` and `smali/` into the apktool-decoded prior tree, inserts the missing
blocks from `manifest-components.xml`, rebuilds with apktool, then repacks
`AndroidManifest.xml`, `resources.arsc`, `classes.dex`, `classes2.dex`, every new
`res/` entry and the replaced `res/mipmap-*` entries (`--replace-from-rebuilt
res/mipmap-` when the overlay contains `mipmap-*` directories) from the rebuild
while keeping every other entry from the prior APK. Post-build checks assert the
compiled widget ids/strings/drawables, all eleven exported receivers with their
`APPWIDGET_UPDATE` / `android.appwidget.provider` declarations, layout id
references, provider info cell sizes, and entry hashes; Pillow is then used to
confirm every packaged `res/mipmap-*` icon is RGBA with ≥50 % transparent pixels
and transparent corners (`108` entries).

`npm run test:overlay` (`scripts/native-overlay-smoke.mjs`) statically checks the
same manifest → provider → info XML → layout → Java bindings without needing an
Android build, including the six mipmap buckets and the transparent Web launcher
sources.

## WebView sync

`src/lib/briefWidget.ts` reads the same localStorage caches as the Home Daily
Brief (`nova_world_weather`, `nova_world_news`, `nova_world_news_updated`,
`nova_world_saved_news`, `nova_weather_unit`, `nova_daily_streak`) plus
`nova_settings` (exam date) and `nova_study_tasks` (Planner tasks), and calls
`window.NovaNative.updateDailyBriefWidget(JSON.stringify(snapshot))` at boot and
whenever one of those keys changes (deduped; web previews no-op). The native
side stores the snapshot and refreshes all placed widgets + requests a QS tile
listening pass. Tapping a widget launches `MainActivity` on the matching screen
(`weather` → World Desk weather, `headline` → World Desk news, `streak` →
Review, `exam` → Exam Prep, `plan` → Planner); the Daily Brief surfaces and the
tile open Home.
