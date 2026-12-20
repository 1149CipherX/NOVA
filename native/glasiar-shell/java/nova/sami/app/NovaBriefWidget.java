package nova.sami.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.text.format.DateFormat;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/**
 * Native Daily Brief home-screen widget and quick-settings tile support.
 *
 * The WebView bundle pushes the cached Daily Brief snapshot (weather, top
 * headline and study streak) through {@code NovaNative.updateDailyBriefWidget}
 * which calls {@link #updateSnapshot(Context, String)}. The snapshot is stored
 * in a private SharedPreferences file so the widget and tile stay useful after
 * the app process is gone, then all placed widgets and the QS tile are
 * refreshed. Tapping either surface opens {@code MainActivity} on Home.
 */
public final class NovaBriefWidget {
    static final String PREFS_NAME = "nova_brief_widget";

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
    private static final String K_UPDATED_AT = "updated_at";

    private static final int OPEN_REQUEST_CODE = 1011;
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
                .putLong(K_UPDATED_AT, updatedAt)
                .apply();
        } catch (Throwable ignored) {
            return;
        }
        refreshAll(app);
    }

    /** Refreshes all placed widgets and requests a QS tile listening pass. */
    static void refreshAll(Context context) {
        if (context == null) return;
        Context app = context.getApplicationContext();
        if (app == null) app = context;
        try {
            AppWidgetManager manager = AppWidgetManager.getInstance(app);
            if (manager != null) {
                int[] ids = manager.getAppWidgetIds(new ComponentName(app, NovaBriefWidgetProvider.class));
                if (ids != null && ids.length > 0) {
                    for (int id : ids) {
                        try {
                            RemoteViews views = buildRemoteViews(app);
                            if (views != null) manager.updateAppWidget(id, views);
                        } catch (Throwable ignored) { /* keep other widgets updating */ }
                    }
                }
            }
        } catch (Throwable ignored) { /* widget host unavailable */ }
        try { NovaBriefTileService.requestRefresh(app); } catch (Throwable ignored) {}
    }

    /** Builds the widget RemoteViews from the cached snapshot. */
    static RemoteViews buildRemoteViews(Context context) {
        if (context == null) return null;
        int layoutId = resId(context, "nova_brief_widget", "layout");
        if (layoutId == 0) return null;
        RemoteViews views = new RemoteViews(context.getPackageName(), layoutId);
        Snapshot s = load(context);

        String weatherLine = weatherLine(s);
        String conditionLine = conditionLine(s);
        String headlineLine = headlineLine(s, weatherLine);
        String streakLine = s.streak > 0 ? "\uD83D\uDD25 " + s.streak + "d" : "";
        String metaLine = metaLine(context, s);

        setText(views, context, "nova_brief_widget_weather", weatherLine);
        setText(views, context, "nova_brief_widget_condition", conditionLine);
        setText(views, context, "nova_brief_widget_headline", headlineLine);
        setText(views, context, "nova_brief_widget_streak", streakLine);
        setText(views, context, "nova_brief_widget_meta", metaLine);

        try {
            int rootId = resId(context, "nova_brief_widget_root", "id");
            if (rootId != 0) views.setOnClickPendingIntent(rootId, openPendingIntent(context));
        } catch (Throwable ignored) { /* tap simply does nothing if host rejects */ }
        return views;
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

    // ---- Tap-to-open intent (widget + tile) ------------------------------

    static Intent openIntent(Context context) {
        Intent intent = new Intent();
        intent.setClassName(context.getPackageName(), "nova.sami.app.MainActivity");
        intent.putExtra("novaModule", "home");
        intent.putExtra("novaTarget", "");
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return intent;
    }

    static PendingIntent openPendingIntent(Context context) {
        Intent intent = openIntent(context);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(context.getApplicationContext(), OPEN_REQUEST_CODE, intent, flags);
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
}
