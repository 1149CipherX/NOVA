package nova.sami.app;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

/**
 * Configurable periodic Android JobService that connects on the user's chosen
 * interval (15 / 30 / 60 / 180 minutes, default 60), honoring the Wi-Fi-only
 * preference via JobInfo network constraints and per-source toggles for weather,
 * headlines and interest-matched Wikipedia summaries. Refreshes all home-screen
 * widgets and the Quick Settings tile after each background sync.
 */
public final class NovaHourlySyncService extends JobService {
    private static final int JOB_ID = 10160;
    private static final long MIN_PERIODIC_MS = 15L * 60L * 1000L;
    private static final long DEFAULT_PERIODIC_MS = 60L * 60L * 1000L;
    private static final long MAX_PERIODIC_MS = 24L * 60L * 60L * 1000L;
    private static final String PREFS = "nova_hourly_sync_prefs";
    private static final String CACHE_FILE = "nova_hourly_native_cache.json";

    private static long clampPeriod(long ms) {
        if (ms < MIN_PERIODIC_MS) return MIN_PERIODIC_MS;
        if (ms > MAX_PERIODIC_MS) return MAX_PERIODIC_MS;
        return ms;
    }

    private static long parsePeriodMs(JSONObject cfg) {
        long minutes = cfg.optLong("intervalMinutes", 60L);
        if (minutes <= 0L) minutes = 60L;
        return clampPeriod(minutes * 60L * 1000L);
    }

    private static boolean parseSourceEnabled(JSONObject cfg, String source, boolean fallback) {
        try {
            JSONObject sources = cfg.optJSONObject("sources");
            if (sources == null || !sources.has(source)) return fallback;
            return sources.optBoolean(source, fallback);
        } catch (Throwable ignored) {
            return fallback;
        }
    }

    public static void schedule(Context context, boolean enabled, String configJson) {
        if (context == null) return;
        Context app = context.getApplicationContext();
        if (app == null) app = context;
        try {
            long periodMs = DEFAULT_PERIODIC_MS;
            boolean wifiOnly = false;
            if (configJson != null && !configJson.trim().isEmpty()) {
                try {
                    JSONObject cfg = new JSONObject(configJson);
                    periodMs = parsePeriodMs(cfg);
                    wifiOnly = cfg.optBoolean("wifiOnly", false);
                } catch (Throwable ignored) {}
                app.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                    .edit()
                    .putString("config", configJson)
                    .putBoolean("enabled", enabled)
                    .putLong("periodMs", periodMs)
                    .putBoolean("wifiOnly", wifiOnly)
                    .apply();
            } else {
                app.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                    .edit()
                    .putBoolean("enabled", enabled)
                    .apply();
            }
            JobScheduler js = (JobScheduler) app.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            // Cancel any existing schedule first so interval / network constraint
            // changes always take effect instead of keeping stale JobInfo.
            js.cancel(JOB_ID);
            if (!enabled) return;
            ComponentName cn = new ComponentName(app, NovaHourlySyncService.class);
            JobInfo.Builder builder = new JobInfo.Builder(JOB_ID, cn)
                .setRequiredNetworkType(wifiOnly ? JobInfo.NETWORK_TYPE_UNMETERED : JobInfo.NETWORK_TYPE_ANY)
                .setPeriodic(periodMs)
                .setPersisted(true);
            js.schedule(builder.build());
        } catch (Throwable ignored) {}
    }

    public static String getCachedJson(Context context) {
        if (context == null) return "{}";
        try {
            File f = new File(context.getFilesDir(), CACHE_FILE);
            if (!f.isFile() || f.length() > 262144L) return "{}";
            try (FileInputStream in = new FileInputStream(f)) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[4096];
                int n;
                while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
                return new String(out.toByteArray(), StandardCharsets.UTF_8);
            }
        } catch (Throwable ignored) {
            return "{}";
        }
    }

    @Override
    public boolean onStartJob(final JobParameters params) {
        Thread t = new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    runBackgroundFetch(getApplicationContext());
                } catch (Throwable ignored) {
                } finally {
                    try {
                        jobFinished(params, false);
                    } catch (Throwable ignored2) {}
                }
            }
        }, "nova-hourly-job");
        t.start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return true;
    }

    private static void runBackgroundFetch(Context app) {
        SharedPreferences prefs = app.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (!prefs.getBoolean("enabled", true)) return;

        String city = "Islamabad";
        String country = "Pakistan";
        double lat = 33.6844;
        double lon = 73.0479;
        String topicId = "computing";
        String topicLabel = "CS & Python";
        String wikiQuery = "Artificial intelligence";
        long periodMs = clampPeriod(prefs.getLong("periodMs", DEFAULT_PERIODIC_MS));
        boolean syncWeather = true;
        boolean syncNews = true;
        boolean syncWiki = true;
        try {
            JSONObject cfg = new JSONObject(prefs.getString("config", "{}"));
            city = cfg.optString("city", city);
            country = cfg.optString("country", country);
            lat = cfg.optDouble("lat", lat);
            lon = cfg.optDouble("lon", lon);
            topicId = cfg.optString("topicId", topicId);
            topicLabel = cfg.optString("topicLabel", topicLabel);
            wikiQuery = cfg.optString("wikiQuery", wikiQuery);
            periodMs = parsePeriodMs(cfg);
            syncWeather = parseSourceEnabled(cfg, "weather", true);
            syncNews = parseSourceEnabled(cfg, "news", true);
            syncWiki = parseSourceEnabled(cfg, "wiki", true);
        } catch (Throwable ignored) {}

        SimpleDateFormat isoFmt = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US);
        isoFmt.setTimeZone(TimeZone.getTimeZone("UTC"));
        String nowIso = isoFmt.format(new Date());

        JSONObject result = new JSONObject();
        try {
            result.put("ok", true);
            result.put("syncedAtIso", nowIso);
        } catch (Throwable ignored) {}

        String wTempStr = "";
        String wCond = "";
        int wCode = 0;
        int wAqi = -1;
        String wAqiCat = "";
        String topHeadline = "";
        String topHeadlineSource = "";

        // 1. Open-Meteo Weather + US AQI
        if (syncWeather) {
            try {
                String weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + lat
                    + "&longitude=" + lon
                    + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m"
                    + "&timezone=auto";
                JSONObject wJson = new JSONObject(httpGet(weatherUrl, 9000));
                JSONObject cur = wJson.optJSONObject("current");
                if (cur != null && cur.has("temperature_2m")) {
                    double tempC = cur.optDouble("temperature_2m", 0.0);
                    double feelsC = cur.optDouble("apparent_temperature", tempC);
                    int hum = cur.optInt("relative_humidity_2m", 0);
                    double wind = cur.optDouble("wind_speed_10m", 0.0);
                    wCode = cur.optInt("weather_code", 0);
                    wCond = weatherLabel(wCode);
                    wTempStr = String.valueOf(Math.round(tempC));

                    try {
                        String aqiUrl = "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" + lat
                            + "&longitude=" + lon + "&current=us_aqi";
                        JSONObject aJson = new JSONObject(httpGet(aqiUrl, 7000));
                        JSONObject aCur = aJson.optJSONObject("current");
                        if (aCur != null && aCur.has("us_aqi")) {
                            wAqi = aCur.optInt("us_aqi", -1);
                            if (wAqi >= 0) wAqiCat = aqiLabel(wAqi);
                        }
                    } catch (Throwable ignored) {}

                    JSONObject weatherObj = new JSONObject();
                    weatherObj.put("id", "native-hourly-" + city.toLowerCase(Locale.US).replaceAll("[^a-z0-9]+", "-"));
                    weatherObj.put("city", city);
                    weatherObj.put("country", country);
                    weatherObj.put("latitude", lat);
                    weatherObj.put("longitude", lon);
                    weatherObj.put("temperature", tempC);
                    weatherObj.put("feelsLike", feelsC);
                    weatherObj.put("humidity", hum);
                    weatherObj.put("windKph", wind);
                    weatherObj.put("code", wCode);
                    weatherObj.put("observedAt", cur.optString("time", nowIso));
                    if (wAqi >= 0) {
                        JSONObject airObj = new JSONObject();
                        airObj.put("aqi", wAqi);
                        airObj.put("category", wAqiCat);
                        weatherObj.put("air", airObj);
                    }
                    result.put("weather", weatherObj);
                }
            } catch (Throwable ignored) {}
        }

        // 2. Top Headline via RSS2JSON
        if (syncNews) {
            try {
                String rssTarget = "https://news.google.com/rss/search?q="
                    + URLEncoder.encode(wikiQuery + " OR world news", "UTF-8")
                    + "&hl=en-US&gl=US&ceid=US:en";
                String rssApi = "https://api.rss2json.com/v1/api.json?rss_url=" + URLEncoder.encode(rssTarget, "UTF-8");
                JSONObject nJson = new JSONObject(httpGet(rssApi, 9000));
                JSONArray items = nJson.optJSONArray("items");
                if (items != null && items.length() > 0) {
                    JSONObject first = items.optJSONObject(0);
                    if (first != null && first.has("title") && first.has("link")) {
                        topHeadline = first.optString("title", "").trim();
                        topHeadlineSource = first.optString("author", "World Brief");
                        if (topHeadlineSource.isEmpty()) topHeadlineSource = "Google News";
                        JSONObject hObj = new JSONObject();
                        hObj.put("title", topHeadline);
                        hObj.put("url", first.optString("link", ""));
                        hObj.put("source", topHeadlineSource);
                        hObj.put("country", "For You");
                        hObj.put("publishedAt", first.optString("pubDate", nowIso));
                        result.put("headline", hObj);
                    }
                }
            } catch (Throwable ignored) {}
        }

        // 3. Personalized Interest Wikipedia Summary
        if (syncWiki) {
            try {
                String searchUrl = "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch="
                    + URLEncoder.encode(wikiQuery, "UTF-8") + "&srlimit=5&format=json";
                JSONObject sJson = new JSONObject(httpGet(searchUrl, 8000));
                JSONObject queryObj = sJson.optJSONObject("query");
                JSONArray hits = queryObj != null ? queryObj.optJSONArray("search") : null;
                String chosenTitle = wikiQuery;
                if (hits != null && hits.length() > 0) {
                    int hourPick = (int) ((System.currentTimeMillis() / periodMs) % Math.min(4, hits.length()));
                    if (hourPick < 0) hourPick = 0;
                    JSONObject pick = hits.optJSONObject(hourPick);
                    if (pick != null) chosenTitle = pick.optString("title", wikiQuery);
                }
                String summaryUrl = "https://en.wikipedia.org/api/rest_v1/page/summary/"
                    + URLEncoder.encode(chosenTitle.replace(' ', '_'), "UTF-8");
                JSONObject wSum = new JSONObject(httpGet(summaryUrl, 8000));
                String extract = wSum.optString("extract", "").trim();
                if (!extract.isEmpty()) {
                    JSONObject wikiObj = new JSONObject();
                    wikiObj.put("title", wSum.optString("title", chosenTitle));
                    wikiObj.put("description", wSum.optString("description", ""));
                    wikiObj.put("extract", extract.length() > 700 ? extract.substring(0, 700) : extract);
                    JSONObject thumbObj = wSum.optJSONObject("thumbnail");
                    if (thumbObj != null) wikiObj.put("thumb", thumbObj.optString("source", ""));
                    wikiObj.put("url", "https://en.wikipedia.org/wiki/" + URLEncoder.encode(chosenTitle.replace(' ', '_'), "UTF-8"));
                    wikiObj.put("topicId", topicId);
                    wikiObj.put("topicLabel", topicLabel);
                    wikiObj.put("reason", "Hourly sync \u00b7 " + topicLabel);
                    wikiObj.put("fetchedAt", nowIso);
                    result.put("wiki", wikiObj);
                }
            } catch (Throwable ignored) {}
        }

        // Save native cache file & update home widgets
        try {
            File f = new File(app.getFilesDir(), CACHE_FILE);
            try (FileOutputStream out = new FileOutputStream(f, false)) {
                out.write(result.toString().getBytes(StandardCharsets.UTF_8));
                out.flush();
            }
        } catch (Throwable ignored) {}

        if (!wTempStr.isEmpty() || !topHeadline.isEmpty()) {
            NovaBriefWidget.updateHourlyNetworkSlice(
                app,
                wTempStr.isEmpty() ? "" : city,
                wTempStr,
                "C",
                wCond,
                wCode,
                wAqi,
                wAqiCat,
                topHeadline,
                topHeadlineSource,
                System.currentTimeMillis()
            );
        }
    }

    private static String httpGet(String rawUrl, int timeoutMs) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(rawUrl).openConnection();
        conn.setConnectTimeout(timeoutMs);
        conn.setReadTimeout(timeoutMs);
        conn.setRequestProperty("User-Agent", "NOVA-Glasiar-HourlySync/1.0");
        try {
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) throw new IllegalStateException("HTTP " + code);
            try (InputStream in = conn.getInputStream()) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                int total = 0;
                while ((n = in.read(buf)) != -1) {
                    total += n;
                    if (total > 2 * 1024 * 1024) break;
                    out.write(buf, 0, n);
                }
                return new String(out.toByteArray(), StandardCharsets.UTF_8);
            }
        } finally {
            conn.disconnect();
        }
    }

    private static String weatherLabel(int code) {
        if (code == 0) return "Clear sky";
        if (code == 1 || code == 2) return "Mostly clear";
        if (code == 3) return "Overcast";
        if (code == 45 || code == 48) return "Fog";
        if (code >= 51 && code <= 57) return "Drizzle";
        if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "Rain";
        if ((code >= 71 && code <= 77) || code == 85 || code == 86) return "Snow";
        if (code >= 95) return "Thunderstorm";
        return "Current conditions";
    }

    private static String aqiLabel(int aqi) {
        if (aqi <= 50) return "Good";
        if (aqi <= 100) return "Moderate";
        if (aqi <= 150) return "Unhealthy (sensitive)";
        if (aqi <= 200) return "Unhealthy";
        if (aqi <= 300) return "Very unhealthy";
        return "Hazardous";
    }
}
