# NOVA Home-Screen Widgets & Quick-Settings Tile

**Updated:** 2026-12-22 · **Applies to:** `11.50.1013 Glasiar` and later

NOVA ships **eleven** home-screen widgets and one quick-settings tile. Every surface is drawn natively from a single cached snapshot pushed by the WebView bundle through `NovaNative.updateDailyBriefWidget`, so widgets stay readable after the app process is gone and make **no network calls of their own**.

## Widget catalog

| Widget | Provider class | Size | Shows | Tap opens |
|---|---|---|---|---|
| Nova Daily Brief | `NovaBriefWidgetProvider` | 4×2 | Cached weather + AQI, top headline, study streak, freshness | Home (`home`) |
| Nova Daily Brief · Compact | `NovaBriefCompactWidgetProvider` | 2×2 | Cached weather, condition, headline, streak | Home (`home`) |
| Nova Daily Brief · Wide | `NovaBriefWideWidgetProvider` | 4×1 | Weather on the left, top headline on the right | Home (`home`) |
| Nova Weather | `NovaWeatherWidgetProvider` | 2×2 | Temperature, condition + AQI, city, freshness | World Desk → Weather (`worlddesk/weather`) |
| Nova Top Headline | `NovaHeadlineWidgetProvider` | 4×1 | Top cached headline + source | World Desk → News (`worlddesk/news`) |
| Nova Study Streak | `NovaStudyStreakWidgetProvider` | 2×2 | Daily streak count + encouragement | Review (`review`) |
| Nova Exam Countdown | `NovaExamWidgetProvider` | 2×2 | Days to the board exam from Settings, exam date, state | Exam Prep (`examprep`) |
| Nova Today's Plan | `NovaPlanWidgetProvider` | 4×2 | Open/overdue Planner tasks (up to 3) + today's done/total | Planner (`planner`) |
| Nova Media | `NovaMediaWidgetProvider` | 4x2 | Playback state, current track/subtitle, progress | Media (`media`) |
| Nova Tools | `NovaToolsWidgetProvider` | 4x2 | Python/typing/notes shortcuts and meta | Toolbox (`toolbox`) |
| Nova Motivation | `NovaMotivationWidgetProvider` | 4x2 | Quote of the day, author and meta | Inspire quotes (`inspire/quotes`) |
| Daily Brief tile | `NovaBriefTileService` | QS tile | Weather glyph + temp/city label, streak/headline subtitle | Home (`home`) |

All widgets are resizable (`resizeMode="horizontal|vertical"`), push-refreshed (`updatePeriodMillis="0"`), and expose an accessible `contentDescription` on the root view that summarises the visible state and tap destination.

## Data flow

```
localStorage caches ──► src/lib/briefWidget.ts ──JSON──► NovaNative.updateDailyBriefWidget
                                                                  │
                                                                  ▼
                          native/glasiar-shell/java/.../NovaBriefWidget.updateSnapshot()
                                                                  │
                         SharedPreferences "nova_brief_widget" ◄──┘
                                                                  │
                     refreshAll() ──► 11 providers (RemoteViews) + QS tile requestListeningState
```

- **Source keys** (`BRIEF_WIDGET_STORAGE_KEYS`): `nova_world_weather`, `nova_world_news`, `nova_world_news_updated`, `nova_world_saved_news`, `nova_weather_unit`, `nova_daily_streak`, `nova_settings` (exam date), `nova_study_tasks` (Planner tasks). No new storage keys are introduced.
- **Triggers:** boot (`registerDailyBriefWidgetSync`) and any `nova:ls` event for one of the keys above. Snapshots are deduplicated by JSON equality.
- **Plan logic (JS):** today's total/done counts use tasks whose `due` equals the local calendar day. The three listed lines are open tasks due today or earlier, ordered by due date, then `High → Normal → Low`, then title.
- **Exam logic (JS):** whole-day difference between the local calendar day and `settings.examDate` (UTC date arithmetic), plus a locale-formatted date label. `0` = today, `> 0` = days to go, `< 0` = finished.

### Snapshot schema

```json
{
  "city": "Lahore", "temp": "30°", "unit": "c", "condition": "Mostly clear", "code": 1,
  "aqi": 120, "aqiCategory": "Moderate (US AQI)",
  "headline": "…", "headlineSource": "Dawn",
  "streak": 4,
  "examDays": 145, "examDateLabel": "15 May 2027",
  "tasksTotal": 2, "tasksDone": 1,
  "planLines": ["Computer Science · SQL joins practice", "Physics · Ch 3 numericals"],
  "updatedAt": 1766305200000
}
```

Every field is bounded and sanitised on the native side (`clean()`, `clampInt()`, max 3 plan lines of 72 chars).

## Tap routing

`NovaBriefWidget.openPendingIntent(context, module, target)` builds an explicit `MainActivity` intent that carries **both**:

- extras `novaModule` / `novaTarget` (read first by `MainActivity.extractRoute`), and
- data URI `nova://nav/<module>/<target>` (the same form used by native notifications, read as a fallback).

Each destination uses its own `PendingIntent` request code (`1011` Home, `1012` weather, `1013` news, `1014` review, `1015` exam prep, `1016` planner) so `FLAG_UPDATE_CURRENT` can never overwrite another widget's route. The JS side then resolves the route through `src/lib/appLinks.ts` (`worlddesk/weather`, `worlddesk/news`, `review`, `examprep`, `planner`).

## Manual device test matrix

No Android device or emulator is attached to the build environment, so the following is the user-side acceptance pass after installing a new release:

| # | Check | Expected |
|---|---|---|
| 1 | Launcher icon on Home / app drawer / Recents | Transparent background, no solid plate, crisp at every size |
| 2 | Icon picker: pick a mascot, Crystal, Chrome | Chosen icon sticks after reboot; auto-switch stays off |
| 3 | Add each of the 11 widgets from the widget picker | All appear with their own label, icon and preview |
| 4 | Resize each widget (long-press → resize) | Content stays readable; no clipping/crash |
| 5 | Open NOVA, load weather/news, return Home | Widgets populate within a moment (no manual refresh needed) |
| 6 | Tap Daily Brief / Compact / Wide and the QS tile | Opens NOVA on Home |
| 7 | Tap Weather widget | Opens World Desk on the Weather tab |
| 8 | Tap Top Headline widget | Opens World Desk on the News tab |
| 9 | Tap Study Streak widget | Opens Review |
| 10 | Tap Exam Countdown widget | Opens Exam Prep |
| 11 | Tap Today's Plan widget | Opens Planner |
| 12 | Change exam date in Settings, then return Home | Exam widget updates its day count/date |
| 13 | Add/complete a task in Planner, then return Home | Today's Plan updates progress and task lines |
| 14 | Toggle °C/°F in World Desk | Weather + Daily Brief widgets switch units |
| 15 | Reboot the phone, then check widgets | Last snapshot is still rendered before opening NOVA |
| 16 | Remove all widgets and re-add one | Provider renders immediately from the stored snapshot |
| 17 | TalkBack focus on any widget | Reads a summary of the widget state and destination |

## Automated checks

- `npm run test:overlay` — static manifest ↔ provider ↔ info XML ↔ layout ↔ Java builder bindings, distinct routes/request codes, accessible content descriptions, transparent mipmaps.
- `npm run test:webview` — asserts the pushed snapshot (weather, headline, streak, exam countdown, plan lines, progress counts) and that `nova_settings` / `nova_study_tasks` changes push exactly one updated snapshot.
- `npm run apk:release -- … --native-overlay native/glasiar-shell --native-java native/glasiar-shell/java` — compiles the Java sources, builds the overlay, and verifies the signed APK's manifest receivers, compiled layout ids, provider cell sizes and entry hashes.

## Troubleshooting

- **Widget shows the empty state after install:** open NOVA once so `registerDailyBriefWidgetSync()` can push the initial snapshot, then wait for the launcher to repaint (or remove/re-add the widget).
- **Widget shows stale data:** pull down/refresh in World Desk or Daily Brief to update caches; widgets update on the next `nova:ls` event.
- **Tap lands on Home instead of the focused screen:** confirm the installed build is `11.50.1013` or later and that the route names still exist in `src/lib/appLinks.ts` (`LINK_LOCATIONS`).
- **Today's Plan is empty:** Planner tasks need a `due` date of today (or earlier while still open). Tasks without a valid `YYYY-MM-DD` due date are ignored by the widget.
