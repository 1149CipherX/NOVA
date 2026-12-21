package nova.sami.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.text.format.DateFormat;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/**
 * Native Daily Brief home-screen widgets and quick-settings tile support.
 *
 * The WebView bundle pushes the cached Daily Brief snapshot (weather, top
 * headline and study streak) through {@code NovaNative.updateDailyBriefWidget}
 * which calls {@link #updateSnapshot(Context, String)}. The snapshot is stored
 * in a private SharedPreferences file so widgets and the tile stay useful after
 * the app process is gone, then every placed widget and the QS tile are
 * refreshed. Tapping a surface opens {@code MainActivity} directly on the screen
 * that matches it (Daily Brief -> Home, Weather -> World Desk weather, Headline ->
 * World Desk news, Study Streak -> Review, Exam Countdown -> Exam Prep,
 * Today's Plan -> Planner); the quick-settings tile opens Home.
 *
 * Widget family:
 *  - NovaBriefWidgetProvider          : full 4x2 Daily Brief (existing surface)
 *  - NovaBriefCompactWidgetProvider   : compact 2x2 Daily Brief
 *  - NovaBriefWideWidgetProvider      : wide 4x1 Daily Brief
 *  - NovaWeatherWidgetProvider        : focused 2x2 weather card
 *  - NovaHeadlineWidgetProvider       : focused 4x1 top-headline card
 *  - NovaStudyStreakWidgetProvider    : focused 2x2 study-streak card
 *  - NovaExamWidgetProvider           : focused 2x2 exam-countdown card
 *  - NovaPlanWidgetProvider           : focused 4x2 today's-plan card
 */
public final class NovaBriefWidget {
    static final String PREFS_NAME = "nova_brief_widget";

    static final String LAYOUT_BRIEF = "nova_brief_widget";
    static final String LAYOUT_BRIEF_COMPACT = "nova_brief_compact_widget";
    static final String LAYOUT_BRIEF_WIDE = "nova_brief_wide_widget";
    static final String LAYOUT_WEATHER = "nova_weather_widget";
    static final String LAYOUT_HEADLINE = "nova_headline_widget";
    static final String LAYOUT_STREAK = "nova_streak_widget";
    static final String LAYOUT_EXAM = "nova_exam_widget";
    static final String LAYOUT_PLAN = "nova_plan_widget";

    private static final String K_CITY = "city";
    private static final String K_TEMP = "temp";
    private static final String K_UNIT = "unit";
    private static final String K_CONDITION = "condition";
    private static final String K_CODE = "code";
    private static final String K_AQI = "aqi";
    private static final String K_AQI_CATEGORY = "aqi_category";
    private static final String K_HEADLINE = "headline";
    private static final String K_HEADLINE_SOURCE = "headline_source";
    private static final String K_STREAK = "streak";
    private static final String K_EXAM_DAYS = "exam_days";
    private static final String K_EXAM_DATE_LABEL = "exam_date_label";
    private static final String K_TASKS_TOTAL = "tasks_total";
    private static final String K_TASKS_DONE = "tasks_done";
    private static final String K_PLAN_LINES = "plan_lines";
    private static final String K_UPDATED_AT = "updated_at";

    private static final int OPEN_REQUEST_CODE = 1011;
    private static final int OPEN_REQUEST_CODE_WEATHER = 1012;
    private static final int OPEN_REQUEST_CODE_NEWS = 1013;
    private static final int OPEN_REQUEST_CODE_REVIEW = 1014;
    private static final int OPEN_REQUEST_CODE_EXAM = 1015;
    private static final int OPEN_REQUEST_CODE_PLAN = 1016;
    private static final int TILE_LABEL_MAX = 24;
    private static final int TILE_CITY_MAX = 12;
    private static final int TILE_SUBTITLE_MAX = 64;

    private NovaBriefWidget() {}

    /** Package-private immutable snapshot loaded from SharedPreferences. */
    static final class Snapshot {
        String city = "";
        String temp = "";
        String unit = "";
        String condition = "";
        int code = 0;
        int aqi = -1;
        String aqiCategory = "";
        String headline = "";
        String headlineSource = "";
        int streak = 0;
        int examDays = -1;
        String examDateLabel = "";
        int tasksTotal = 0;
        int tasksDone = 0;
        List<String> planLines = new ArrayList<String>();
        long updatedAt = 0L;

        boolean hasWeather() {
            return city.length() > 0 || temp.length() > 0;
        }

        boolean hasCondition() {
            return condition.length() > 0 || aqi >= 0;
        }
    }

    static Snapshot load(Context context) {
        Snapshot s = new Snapshot();
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            s.city = prefs.getString(K_CITY, "");
            s.temp = prefs.getString(K_TEMP, "");
            s.unit = prefs.getString(K_UNIT, "");
            s.condition = prefs.getString(K_CONDITION, "");
            s.code = prefs.getInt(K_CODE, 0);
            s.aqi = prefs.getInt(K_AQI, -1);
            s.aqiCategory = prefs.getString(K_AQI_CATEGORY, "");
            s.headline = prefs.getString(K_HEADLINE, "");
            s.headlineSource = prefs.getString(K_HEADLINE_SOURCE, "");
            s.streak = prefs.getInt(K_STREAK, 0);
            s.examDays = prefs.getInt(K_EXAM_DAYS, -1);
            s.examDateLabel = prefs.getString(K_EXAM_DATE_LABEL, "");
            s.tasksTotal = prefs.getInt(K_TASKS_TOTAL, 0);
            s.tasksDone = prefs.getInt(K_TASKS_DONE, 0);
            s.planLines = splitLines(prefs.getString(K_PLAN_LINES, ""), 3);
            s.updatedAt = prefs.getLong(K_UPDATED_AT, 0L);
        } catch (Throwable ignored) { /* treat as empty snapshot */ }
        return s;
    }

    /**
     * Persists one JSON snapshot from the WebView bundle and refreshes every
     * home-screen widget plus the quick-settings tile. Never throws.
     */
    public static void updateSnapshot(Context context, String json) {
        if (context == null || json == null || json.isEmpty()) return;
        Context app = context.getApplicationContext();
        if (app == null) app = context;
        try {
            JSONObject o = new JSONObject(json);
            String city = clean(o.optString("city", ""), 48);
            String temp = clean(o.optString("temp", ""), 12);
            String unit = clean(o.optString("unit", ""), 4).toUpperCase(Locale.US);
            String condition = clean(o.optString("condition", ""), 48);
            int code = clampInt(o.optInt("code", 0), 0, 99);
            int aqi = -1;
            if (o.has("aqi") && !o.isNull("aqi")) {
                aqi = clampInt(o.optInt("aqi", -1), -1, 999);
            }
            String aqiCategory = clean(o.optString("aqiCategory", ""), 32);
            String headline = clean(o.optString("headline", ""), 240);
            String headlineSource = clean(o.optString("headlineSource", ""), 48);
            int streak = clampInt(o.optInt("streak", 0), 0, 2000);
            int examDays = -1;
            if (o.has("examDays") && !o.isNull("examDays")) {
                examDays = clampInt(o.optInt("examDays", -1), -3650, 3650);
            }
            String examDateLabel = clean(o.optString("examDateLabel", ""), 32);
            int tasksTotal = clampInt(o.optInt("tasksTotal", 0), 0, 999);
            int tasksDone = clampInt(o.optInt("tasksDone", 0), 0, tasksTotal);
            List<String> planLines = new ArrayList<String>();
            JSONArray planArray = o.optJSONArray("planLines");
            if (planArray != null) {
                for (int i = 0; i < planArray.length() && planLines.size() < 3; i++) {
                    String line = clean(planArray.optString(i, ""), 72);
                    if (line.length() > 0) planLines.add(line);
                }
            }
            long updatedAt = o.optLong("updatedAt", 0L);
            if (updatedAt <= 0L) updatedAt = System.currentTimeMillis();

            SharedPreferences prefs = app.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit()
                .putString(K_CITY, city)
                .putString(K_TEMP, temp)
                .putString(K_UNIT, unit)
                .putString(K_CONDITION, condition)
                .putInt(K_CODE, code)
                .putInt(K_AQI, aqi)
                .putString(K_AQI_CATEGORY, aqiCategory)
                .putString(K_HEADLINE, headline)
                .putString(K_HEADLINE_SOURCE, headlineSource)
                .putInt(K_STREAK, streak)
                .putInt(K_EXAM_DAYS, examDays)
                .putString(K_EXAM_DATE_LABEL, examDateLabel)
                .putInt(K_TASKS_TOTAL, tasksTotal)
                .putInt(K_TASKS_DONE, tasksDone)
                .putString(K_PLAN_LINES, join(planLines, "\n"))
                .putLong(K_UPDATED_AT, updatedAt)
                .apply();
        } catch (Throwable ignored) {
            return;
        }
        refreshAll(app);
    }

    /** Refreshes every placed widget across all providers and requests a QS tile pass. */
    static void refreshAll(Context context) {
        if (context == null) return;
        Context app = context.getApplicationContext();
        if (app == null) app = context;
        try {
            AppWidgetManager manager = AppWidgetManager.getInstance(app);
            if (manager != null) {
                refreshProvider(app, manager, NovaBriefWidgetProvider.class, LAYOUT_BRIEF);
                refreshProvider(app, manager, NovaBriefCompactWidgetProvider.class, LAYOUT_BRIEF_COMPACT);
                refreshProvider(app, manager, NovaBriefWideWidgetProvider.class, LAYOUT_BRIEF_WIDE);
                refreshProvider(app, manager, NovaWeatherWidgetProvider.class, LAYOUT_WEATHER);
                refreshProvider(app, manager, NovaHeadlineWidgetProvider.class, LAYOUT_HEADLINE);
                refreshProvider(app, manager, NovaStudyStreakWidgetProvider.class, LAYOUT_STREAK);
                refreshProvider(app, manager, NovaExamWidgetProvider.class, LAYOUT_EXAM);
                refreshProvider(app, manager, NovaPlanWidgetProvider.class, LAYOUT_PLAN);
            }
        } catch (Throwable ignored) { /* widget host unavailable */ }
        try { NovaBriefTileService.requestRefresh(app); } catch (Throwable ignored) {}
    }

    private static void refreshProvider(Context app, AppWidgetManager manager, Class<?> providerClass, String layoutName) {
        try {
            int[] ids = manager.getAppWidgetIds(new ComponentName(app, providerClass));
            updateViews(app, manager, ids, layoutName);
        } catch (Throwable ignored) { /* keep other widgets updating */ }
    }

    /** Pushes a fresh RemoteViews render to the given widget ids. Never throws. */
    static void updateViews(Context context, AppWidgetManager manager, int[] ids, String layoutName) {
        if (context == null || manager == null || ids == null) return;
        for (int id : ids) {
            try {
                RemoteViews views = buildRemoteViews(context, layoutName);
                if (views != null) manager.updateAppWidget(id, views);
            } catch (Throwable ignored) { /* never crash the launcher */ }
        }
    }

    /** Builds the full 4x2 Daily Brief widget RemoteViews from the cached snapshot. */
    static RemoteViews buildRemoteViews(Context context) {
        return buildRemoteViews(context, LAYOUT_BRIEF);
    }

    /** Builds the RemoteViews for one widget layout name. Never throws. */
    static RemoteViews buildRemoteViews(Context context, String layoutName) {
        if (context == null || layoutName == null) return null;
        try {
            if (LAYOUT_BRIEF.equals(layoutName)) return buildBriefFull(context);
            if (LAYOUT_BRIEF_COMPACT.equals(layoutName)) return buildBriefCompact(context);
            if (LAYOUT_BRIEF_WIDE.equals(layoutName)) return buildBriefWide(context);
            if (LAYOUT_WEATHER.equals(layoutName)) return buildWeather(context);
            if (LAYOUT_HEADLINE.equals(layoutName)) return buildHeadline(context);
            if (LAYOUT_STREAK.equals(layoutName)) return buildStreak(context);
            if (LAYOUT_EXAM.equals(layoutName)) return buildExam(context);
            if (LAYOUT_PLAN.equals(layoutName)) return buildPlan(context);
        } catch (Throwable ignored) { /* host/context unavailable */ }
        return null;
    }

    private static RemoteViews create(Context context, String layoutName) {
        int layoutId = resId(context, layoutName, "layout");
        if (layoutId == 0) return null;
        return new RemoteViews(context.getPackageName(), layoutId);
    }

    private static RemoteViews buildBriefFull(Context context) {
        RemoteViews views = create(context, LAYOUT_BRIEF);
        if (views == null) return null;
        Snapshot s = load(context);

        String weatherLine = weatherLine(s);
        String conditionLine = conditionLine(s);
        String headlineLine = headlineLine(s, weatherLine);
        String streakLine = streakLine(s);
        String metaLine = metaLine(context, s);

        setText(views, context, "nova_brief_widget_weather", weatherLine);
        setText(views, context, "nova_brief_widget_condition", conditionLine);
        setText(views, context, "nova_brief_widget_headline", headlineLine);
        setText(views, context, "nova_brief_widget_streak", streakLine);
        setText(views, context, "nova_brief_widget_meta", metaLine);
        bindOpen(views, context, "nova_brief_widget_root", "home", "", "Daily Brief. " + weatherLine + ". Tap to open NOVA.");
        return views;
    }

    private static RemoteViews buildBriefCompact(Context context) {
        RemoteViews views = create(context, LAYOUT_BRIEF_COMPACT);
        if (views == null) return null;
        Snapshot s = load(context);

        String weatherLine = weatherLine(s);
        setText(views, context, "nova_brief_compact_weather", weatherLine);
        setText(views, context, "nova_brief_compact_condition", conditionLine(s));
        setText(views, context, "nova_brief_compact_headline", headlineLine(s, weatherLine));
        setText(views, context, "nova_brief_compact_streak", streakLine(s));
        bindOpen(views, context, "nova_brief_compact_root", "home", "", "Compact Daily Brief. " + weatherLine + ". Tap to open NOVA.");
        return views;
    }

    private static RemoteViews buildBriefWide(Context context) {
        RemoteViews views = create(context, LAYOUT_BRIEF_WIDE);
        if (views == null) return null;
        Snapshot s = load(context);

        String weatherLine = weatherLine(s);
        setText(views, context, "nova_brief_wide_weather", weatherLine);
        setText(views, context, "nova_brief_wide_condition", conditionLine(s));
        setText(views, context, "nova_brief_wide_headline", headlineLine(s, weatherLine));
        setText(views, context, "nova_brief_wide_streak", streakLine(s));
        setText(views, context, "nova_brief_wide_meta", metaLine(context, s));
        bindOpen(views, context, "nova_brief_wide_root", "home", "", "Wide Daily Brief. " + weatherLine + ". Tap to open NOVA.");
        return views;
    }

    private static RemoteViews buildWeather(Context context) {
        RemoteViews views = create(context, LAYOUT_WEATHER);
        if (views == null) return null;
        Snapshot s = load(context);

        String temp = s.temp.length() > 0 ? s.temp + s.unit : "\u2014";
        String condition = conditionLine(s);
        if (condition.length() == 0) condition = "Open NOVA to load cached weather";
        String city = s.city.length() > 0 ? s.city : "Tap to open NOVA";
        setText(views, context, "nova_weather_widget_temp", temp);
        setText(views, context, "nova_weather_widget_condition", condition);
        setText(views, context, "nova_weather_widget_city", city);
        setText(views, context, "nova_weather_widget_meta", metaLine(context, s));
        bindOpen(views, context, "nova_weather_widget_root", "worlddesk", "weather",
            "Weather. " + temp + " " + condition + " in " + city + ". Tap to open World Desk weather.");
        return views;
    }

    private static RemoteViews buildHeadline(Context context) {
        RemoteViews views = create(context, LAYOUT_HEADLINE);
        if (views == null) return null;
        Snapshot s = load(context);

        String headline = s.headline.length() > 0
            ? s.headline
            : "Open NOVA to load today's top headline.";
        setText(views, context, "nova_headline_widget_headline", headline);
        setText(views, context, "nova_headline_widget_source", s.headlineSource);
        bindOpen(views, context, "nova_headline_widget_root", "worlddesk", "news",
            "Top headline. " + headline + ". Tap to open World Desk news.");
        return views;
    }

    private static RemoteViews buildStreak(Context context) {
        RemoteViews views = create(context, LAYOUT_STREAK);
        if (views == null) return null;
        Snapshot s = load(context);

        String streak = s.streak > 0
            ? "\uD83D\uDD25 " + s.streak + (s.streak == 1 ? " day" : " days")
            : "0 days";
        String caption = s.streak > 0
            ? "Keep it going today"
            : "Open NOVA to start your streak";
        setText(views, context, "nova_streak_widget_streak", streak);
        setText(views, context, "nova_streak_widget_caption", caption);
        setText(views, context, "nova_streak_widget_meta", metaLine(context, s));
        bindOpen(views, context, "nova_streak_widget_root", "review", "",
            "Study streak. " + streak + ". " + caption + ". Tap to open Review.");
        return views;
    }

    private static RemoteViews buildExam(Context context) {
        RemoteViews views = create(context, LAYOUT_EXAM);
        if (views == null) return null;
        Snapshot s = load(context);

        String daysText;
        String caption;
        String dateLine;
        if (s.examDays < 0) {
            daysText = "\u2014";
            caption = "Set your exam date in NOVA";
            dateLine = "Tap to open Exam Prep";
        } else if (s.examDays == 0) {
            daysText = "TODAY";
            caption = "Board exam day \u2014 you\u2019ve got this";
            dateLine = s.examDateLabel;
        } else if (s.examDays > 0) {
            daysText = String.valueOf(s.examDays);
            caption = s.examDays == 1 ? "day to go" : "days to go";
            dateLine = s.examDateLabel.length() > 0 ? "Exam \u00B7 " + s.examDateLabel : "Tap to open Exam Prep";
        } else {
            daysText = "DONE";
            caption = "Exam finished \u2014 review your results";
            dateLine = s.examDateLabel.length() > 0 ? "Was \u00B7 " + s.examDateLabel : "Tap to open Exam Prep";
        }
        setText(views, context, "nova_exam_widget_days", daysText);
        setText(views, context, "nova_exam_widget_caption", caption);
        setText(views, context, "nova_exam_widget_date", dateLine);
        bindOpen(views, context, "nova_exam_widget_root", "examprep", "",
            "Exam countdown. " + daysText + " " + caption + ". Tap to open Exam Prep.");
        return views;
    }

    private static RemoteViews buildPlan(Context context) {
        RemoteViews views = create(context, LAYOUT_PLAN);
        if (views == null) return null;
        Snapshot s = load(context);

        String progress;
        if (s.tasksTotal > 0) {
            progress = s.tasksDone + " of " + s.tasksTotal + " done";
        } else if (!s.planLines.isEmpty()) {
            progress = "Overdue tasks";
        } else {
            progress = "No tasks for today";
        }
        String tasks = join(s.planLines, "\n");
        if (tasks.length() == 0) {
            tasks = s.tasksTotal > 0
                ? "All today's tasks are done. Nice work."
                : "Open Planner to add today's study tasks.";
        }
        setText(views, context, "nova_plan_widget_progress", progress);
        setText(views, context, "nova_plan_widget_tasks", tasks);
        setText(views, context, "nova_plan_widget_meta", "Tap to open Planner");
        bindOpen(views, context, "nova_plan_widget_root", "planner", "",
            "Today's plan. " + progress + ". Tap to open Planner.");
        return views;
    }

    private static void bindOpen(RemoteViews views, Context context, String rootIdName,
                                 String module, String target, String description) {
        try {
            int rootId = resId(context, rootIdName, "id");
            if (rootId == 0) return;
            views.setOnClickPendingIntent(rootId, openPendingIntent(context, module, target));
            if (description != null && description.length() > 0) {
                views.setContentDescription(rootId, description);
            }
        } catch (Throwable ignored) { /* tap simply does nothing if host rejects */ }
    }

    private static void setText(RemoteViews views, Context context, String idName, String text) {
        try {
            int id = resId(context, idName, "id");
            if (id == 0) return;
            String value = text == null ? "" : text;
            views.setTextViewText(id, value);
            views.setViewVisibility(id, value.isEmpty() ? View.GONE : View.VISIBLE);
        } catch (Throwable ignored) {}
    }

    private static String weatherLine(Snapshot s) {
        if (!s.hasWeather()) return "Daily Brief";
        StringBuilder sb = new StringBuilder();
        if (s.temp.length() > 0) sb.append(s.temp).append(s.unit);
        if (s.city.length() > 0) {
            if (sb.length() > 0) sb.append(" \u00B7 ");
            sb.append(s.city);
        }
        return sb.toString();
    }

    private static String conditionLine(Snapshot s) {
        StringBuilder sb = new StringBuilder();
        if (s.condition.length() > 0) sb.append(s.condition);
        if (s.aqi >= 0) {
            if (sb.length() > 0) sb.append(" \u00B7 ");
            sb.append("AQI ").append(s.aqi);
            if (s.aqiCategory.length() > 0) sb.append(" (").append(s.aqiCategory).append(')');
        }
        return sb.toString();
    }

    private static String headlineLine(Snapshot s, String weatherLine) {
        if (s.headline.length() > 0) {
            if (s.headlineSource.length() > 0) return s.headline + "\n" + s.headlineSource;
            return s.headline;
        }
        if ("Daily Brief".equals(weatherLine)) {
            return "Open NOVA to load cached weather, top headlines and your streak.";
        }
        return "Open NOVA for today's top headline.";
    }

    private static String streakLine(Snapshot s) {
        return s.streak > 0 ? "\uD83D\uDD25 " + s.streak + "d" : "";
    }

    private static String metaLine(Context context, Snapshot s) {
        if (s.updatedAt <= 0L) return "Tap to open NOVA";
        String time = "";
        try {
            time = DateFormat.getTimeFormat(context).format(new Date(s.updatedAt));
        } catch (Throwable ignored) {}
        if (time == null || time.length() == 0) return "Tap to open NOVA";
        return "Updated " + time + " \u00B7 Tap to open";
    }

    // ---- Quick-settings tile content -------------------------------------

    private static String tileGlyph(int code) {
        if (code == 0) return "\u2600"; // clear
        if (code == 1 || code == 2) return "\u26C5"; // mostly clear
        if (code == 3) return "\u2601"; // overcast
        if (code == 45 || code == 48) return "\uD83C\uDF2B"; // fog
        if (code == 51 || code == 53 || code == 55 || code == 56 || code == 57) return "\uD83C\uDF26"; // drizzle
        if (code == 61 || code == 63 || code == 65 || code == 66 || code == 67 || code == 80 || code == 81 || code == 82) return "\uD83C\uDF27"; // rain
        if (code == 71 || code == 73 || code == 75 || code == 77 || code == 85 || code == 86) return "\u2744"; // snow
        if (code == 95 || code == 96 || code == 99) return "\u26C8"; // thunderstorm
        return "\u26C5";
    }

    static String tileLabel(Snapshot s) {
        if (!s.hasWeather()) return "Daily Brief";
        String glyph = tileGlyph(s.code);
        String temp = s.temp.length() > 0 ? s.temp + s.unit : "";
        String city = truncate(s.city, TILE_CITY_MAX);
        List<String> parts = new ArrayList<String>();
        if (temp.length() > 0) parts.add(temp);
        if (city.length() > 0) parts.add(city);
        if (parts.isEmpty()) return "Daily Brief";
        String body = join(parts, " \u00B7 ");
        String label = glyph + " " + body;
        return truncate(label, TILE_LABEL_MAX);
    }

    static String tileSubtitle(Snapshot s) {
        List<String> parts = new ArrayList<String>();
        if (s.streak > 0) parts.add("\uD83D\uDD25 " + s.streak + "d");
        if (s.headline.length() > 0) parts.add(s.headline);
        else if (s.condition.length() > 0) parts.add(s.condition);
        else if (s.hasWeather()) parts.add("Tap to open NOVA");
        else parts.add("Open NOVA for today's brief");
        return truncate(join(parts, " \u00B7 "), TILE_SUBTITLE_MAX);
    }

    // ---- Tap-to-open intent (widgets + tile) ------------------------------

    static Intent openIntent(Context context) {
        return openIntent(context, "home", "");
    }

    static Intent openIntent(Context context, String module, String target) {
        String safeModule = module == null || module.length() == 0 ? "home" : module;
        String safeTarget = target == null ? "" : target;
        Intent intent = new Intent();
        intent.setClassName(context.getPackageName(), "nova.sami.app.MainActivity");
        intent.putExtra("novaModule", safeModule);
        intent.putExtra("novaTarget", safeTarget);
        // Mirror the notification route so the exact screen survives even if the
        // host drops extras (MainActivity.extractRoute reads both forms).
        intent.setData(Uri.parse("nova://nav/" + safeModule + "/" + safeTarget));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return intent;
    }

    static PendingIntent openPendingIntent(Context context) {
        return openPendingIntent(context, "home", "");
    }

    static PendingIntent openPendingIntent(Context context, String module, String target) {
        Intent intent = openIntent(context, module, target);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(
            context.getApplicationContext(), requestCodeFor(module, target), intent, flags);
    }

    /** One request code per destination so PendingIntents never overwrite each other. */
    private static int requestCodeFor(String module, String target) {
        String m = module == null ? "" : module;
        String t = target == null ? "" : target;
        if ("worlddesk".equals(m) && "weather".equals(t)) return OPEN_REQUEST_CODE_WEATHER;
        if ("worlddesk".equals(m) && "news".equals(t)) return OPEN_REQUEST_CODE_NEWS;
        if ("review".equals(m)) return OPEN_REQUEST_CODE_REVIEW;
        if ("examprep".equals(m)) return OPEN_REQUEST_CODE_EXAM;
        if ("planner".equals(m)) return OPEN_REQUEST_CODE_PLAN;
        return OPEN_REQUEST_CODE;
    }

    // ---- Small helpers ----------------------------------------------------

    private static int resId(Context context, String name, String type) {
        try {
            return context.getResources().getIdentifier(name, type, context.getPackageName());
        } catch (Throwable ignored) {
            return 0;
        }
    }

    private static int clampInt(int value, int min, int max) {
        return value < min ? min : (value > max ? max : value);
    }

    private static String join(List<String> parts, String separator) {
        StringBuilder sb = new StringBuilder();
        for (String part : parts) {
            if (part == null || part.length() == 0) continue;
            if (sb.length() > 0) sb.append(separator);
            sb.append(part);
        }
        return sb.toString();
    }

    private static String truncate(String value, int max) {
        if (value == null) return "";
        if (value.length() <= max) return value;
        if (max <= 1) return value.substring(0, Math.max(0, max));
        int end = max - 1;
        if (end > 0 && Character.isHighSurrogate(value.charAt(end - 1))) end--;
        return value.substring(0, Math.max(0, end)).trim() + "\u2026";
    }

    private static String clean(String value, int max) {
        if (value == null) return "";
        String s = value.replace('\n', ' ').replace('\r', ' ').replace('\t', ' ').trim();
        while (s.contains("  ")) s = s.replace("  ", " ");
        return truncate(s, max);
    }

    private static List<String> splitLines(String raw, int max) {
        List<String> out = new ArrayList<String>();
        if (raw == null || raw.length() == 0) return out;
        String[] parts = raw.split("\n");
        for (String part : parts) {
            String line = part == null ? "" : part.trim();
            if (line.length() > 0 && out.size() < max) out.add(line);
        }
        return out;
    }
}
