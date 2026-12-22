package nova.sami.app;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Native YouTube catalog/RSS helpers & CORS-free direct media file downloader for Arroxy.
 * Reads public YouTube search results & official Atom playlist feeds without WebView CORS limits.
 */
public final class NovaYtSearchHelper {
    private static final int MAX_RESULTS = 16;
    private static final long MAX_DIRECT_MEDIA_BYTES = 256L * 1024L * 1024L;
    private static final Pattern ENTRY_PATTERN = Pattern.compile("<entry>([\\s\\S]*?)</entry>");
    private static final Pattern VIDEO_ID_PATTERN = Pattern.compile("<yt:videoId>([^<]+)</yt:videoId>");
    private static final Pattern TITLE_PATTERN = Pattern.compile("<title>([\\s\\S]*?)</title>");
    private static final Pattern AUTHOR_PATTERN = Pattern.compile("<author>\\s*<name>([\\s\\S]*?)</name>");
    private static final Pattern VIDEO_RENDERER_PATTERN = Pattern.compile(
        "\"videoRenderer\":\\{\"videoId\":\"([A-Za-z0-9_-]{11})\".*?\"title\":\\{\"runs\":\\[\\{\"text\":\"((?:\\\\.|[^\"\\\\])*)\"\\}\\]"
    );
    private static final Pattern PLAYLIST_RENDERER_PATTERN = Pattern.compile(
        "\"playlistRenderer\":\\{\"playlistId\":\"([A-Za-z0-9_-]{8,})\".*?\"title\":\\{\"simpleText\":\"((?:\\\\.|[^\"\\\\])*)\"\\}"
    );

    private NovaYtSearchHelper() {}

    public static String searchYouTube(String query, String mode) {
        JSONObject out = new JSONObject();
        JSONArray items = new JSONArray();
        try {
            if (query == null || query.trim().isEmpty()) {
                out.put("ok", true);
                out.put("items", items);
                return out.toString();
            }
            String sp = "playlist".equalsIgnoreCase(mode) ? "&sp=EgIQAw%253D%253D" : "&sp=EgIQAQ%253D%253D";
            String searchUrl = "https://www.youtube.com/results?search_query="
                + URLEncoder.encode(query.trim(), "UTF-8") + sp;
            String html = httpGetText(searchUrl, 10000);
            Set<String> seen = new HashSet<String>();

            if ("playlist".equalsIgnoreCase(mode)) {
                Matcher pm = PLAYLIST_RENDERER_PATTERN.matcher(html);
                while (pm.find() && items.length() < MAX_RESULTS) {
                    String pid = pm.group(1);
                    String title = unescapeJson(pm.group(2));
                    if (pid == null || title.isEmpty() || !seen.add("p:" + pid)) continue;
                    JSONObject row = new JSONObject();
                    row.put("id", pid);
                    row.put("kind", "playlist");
                    row.put("title", title);
                    row.put("author", "YouTube Playlist");
                    row.put("thumb", "");
                    items.put(row);
                }
            }

            Matcher vm = VIDEO_RENDERER_PATTERN.matcher(html);
            while (vm.find() && items.length() < MAX_RESULTS) {
                String vid = vm.group(1);
                String title = unescapeJson(vm.group(2));
                if (vid == null || title.isEmpty() || !seen.add("v:" + vid)) continue;
                JSONObject row = new JSONObject();
                row.put("id", vid);
                row.put("kind", "video");
                row.put("title", title);
                row.put("author", "YouTube");
                row.put("thumb", "https://i.ytimg.com/vi/" + vid + "/mqdefault.jpg");
                items.put(row);
            }

            out.put("ok", true);
            out.put("items", items);
            if (items.length() == 0) {
                out.put("note", "No search results parsed right now — paste a link or set an optional Piped/Invidious host.");
            }
        } catch (Throwable err) {
            try {
                out.put("ok", false);
                out.put("items", items);
                out.put("note", "Search unavailable right now: " + err.getMessage());
            } catch (Throwable ignored) {}
        }
        return out.toString();
    }

    public static String fetchPlaylistFeed(String playlistId) {
        JSONObject out = new JSONObject();
        JSONArray items = new JSONArray();
        try {
            if (playlistId == null || !playlistId.matches("[A-Za-z0-9_-]{4,64}")) {
                out.put("ok", false);
                out.put("items", items);
                return out.toString();
            }
            String xmlUrl = "https://www.youtube.com/feeds/videos.xml?playlist_id="
                + URLEncoder.encode(playlistId, "UTF-8");
            String xml = httpGetText(xmlUrl, 10000);
            Matcher m = ENTRY_PATTERN.matcher(xml);
            while (m.find() && items.length() < 40) {
                String block = m.group(1);
                Matcher idM = VIDEO_ID_PATTERN.matcher(block);
                Matcher tM = TITLE_PATTERN.matcher(block);
                Matcher aM = AUTHOR_PATTERN.matcher(block);
                if (!idM.find() || !tM.find()) continue;
                String vid = idM.group(1).trim();
                String title = decodeXmlEntities(tM.group(1).trim());
                String author = aM.find() ? decodeXmlEntities(aM.group(1).trim()) : "YouTube";
                JSONObject row = new JSONObject();
                row.put("id", vid);
                row.put("title", title);
                row.put("author", author);
                row.put("thumb", "https://i.ytimg.com/vi/" + vid + "/mqdefault.jpg");
                items.put(row);
            }
            out.put("ok", true);
            out.put("items", items);
        } catch (Throwable err) {
            try {
                out.put("ok", false);
                out.put("items", items);
            } catch (Throwable ignored) {}
        }
        return out.toString();
    }

    public static String downloadMediaToDevice(final Activity activity, final String rawUrl, final String rawName, final String mode) {
        JSONObject res = new JSONObject();
        try {
            if (activity == null) {
                res.put("ok", false);
                res.put("message", "Android activity unavailable.");
                return res.toString();
            }
            URL parsed = new URL(rawUrl.trim());
            String proto = parsed.getProtocol().toLowerCase(Locale.US);
            if (!"https".equals(proto) && !"http".equals(proto)) {
                res.put("ok", false);
                res.put("message", "Only HTTP/HTTPS download URLs are allowed.");
                return res.toString();
            }
            final String cleanName = sanitizeFilename(rawName, "audio".equalsIgnoreCase(mode) ? "nova-audio.m4a" : "nova-video.mp4");

            Thread worker = new Thread(new Runnable() {
                @Override
                public void run() {
                    HttpURLConnection conn = null;
                    try {
                        conn = (HttpURLConnection) new URL(rawUrl.trim()).openConnection();
                        conn.setInstanceFollowRedirects(true);
                        conn.setConnectTimeout(15000);
                        conn.setReadTimeout(30000);
                        conn.setRequestProperty("User-Agent", "NOVA-Arroxy/1.0");
                        int code = conn.getResponseCode();
                        if (code < 200 || code >= 300) throw new IllegalStateException("HTTP " + code);
                        long total = conn.getContentLengthLong();
                        if (total > MAX_DIRECT_MEDIA_BYTES) throw new IllegalStateException("File exceeds 256 MB cap");

                        String mime = conn.getContentType();
                        if (mime == null || mime.trim().isEmpty()) {
                            mime = "audio".equalsIgnoreCase(mode) ? "audio/mpeg" : "video/mp4";
                        }

                        if (Build.VERSION.SDK_INT >= 29) {
                            ContentValues values = new ContentValues();
                            values.put(MediaStore.Downloads.DISPLAY_NAME, cleanName);
                            values.put(MediaStore.Downloads.MIME_TYPE, mime.split(";")[0].trim());
                            values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/NOVA");
                            ContentResolver cr = activity.getContentResolver();
                            Uri itemUri = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                            if (itemUri == null) throw new IllegalStateException("Could not create Download entry");
                            try (InputStream in = conn.getInputStream();
                                 OutputStream out = cr.openOutputStream(itemUri)) {
                                if (out == null) throw new IllegalStateException("Download stream failed");
                                copyBounded(in, out);
                            }
                        } else {
                            File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "NOVA");
                            if (!dir.exists()) dir.mkdirs();
                            File dest = new File(dir, cleanName);
                            try (InputStream in = conn.getInputStream();
                                 FileOutputStream out = new FileOutputStream(dest, false)) {
                                copyBounded(in, out);
                            }
                        }
                        activity.runOnUiThread(new Runnable() {
                            @Override
                            public void run() {
                                Toast.makeText(activity, "Saved to Downloads/NOVA: " + cleanName, Toast.LENGTH_SHORT).show();
                            }
                        });
                    } catch (final Throwable err) {
                        activity.runOnUiThread(new Runnable() {
                            @Override
                            public void run() {
                                Toast.makeText(activity, "Download failed: " + err.getMessage(), Toast.LENGTH_SHORT).show();
                            }
                        });
                    } finally {
                        if (conn != null) conn.disconnect();
                    }
                }
            }, "nova-media-dl");
            worker.start();
            res.put("ok", true);
            res.put("message", "Saving " + cleanName + " to Downloads/NOVA…");
            return res.toString();
        } catch (Throwable err) {
            try {
                res.put("ok", false);
                res.put("message", err.getMessage());
            } catch (Throwable ignored) {}
            return res.toString();
        }
    }

    private static void copyBounded(InputStream in, OutputStream out) throws Exception {
        byte[] buf = new byte[32768];
        int n;
        long total = 0L;
        while ((n = in.read(buf)) != -1) {
            total += n;
            if (total > MAX_DIRECT_MEDIA_BYTES) throw new IllegalStateException("File exceeded 256 MB cap");
            out.write(buf, 0, n);
        }
        out.flush();
    }

    private static String httpGetText(String rawUrl, int timeoutMs) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(rawUrl).openConnection();
        conn.setConnectTimeout(timeoutMs);
        conn.setReadTimeout(timeoutMs);
        conn.setInstanceFollowRedirects(true);
        conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36");
        conn.setRequestProperty("Accept-Language", "en-US,en;q=0.9");
        try {
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) throw new IllegalStateException("HTTP " + code);
            try (InputStream in = conn.getInputStream()) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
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

    private static String sanitizeFilename(String raw, String fallback) {
        if (raw == null) return fallback;
        String clean = raw.replaceAll("[\\\\/:*?\"<>|\\r\\n]+", " ").trim();
        return clean.isEmpty() ? fallback : (clean.length() > 120 ? clean.substring(0, 120) : clean);
    }

    private static String unescapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\\"", "\"")
            .replace("\\u0026", "&")
            .replace("\\\\", "\\")
            .trim();
    }

    private static String decodeXmlEntities(String s) {
        return s.replace("&amp;", "&")
            .replace("&quot;", "\"")
            .replace("&#39;", "'")
            .replace("&lt;", "<")
            .replace("&gt;", ">");
    }
}
