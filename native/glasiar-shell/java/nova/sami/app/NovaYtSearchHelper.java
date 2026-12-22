package nova.sami.app;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.ValueCallback;
import android.webkit.WebView;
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
import java.util.Iterator;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Native YouTube catalog/RSS helpers & CORS-free direct media file downloader for Arroxy.
 * Uses public InnerTube search JSON, public playlist Atom feeds, and native HttpURLConnection
 * with live progress callbacks to the WebView (`nova:arroxy-download`).
 */
public final class NovaYtSearchHelper {
    private static final int MAX_RESULTS = 20;
    private static final long MAX_DIRECT_MEDIA_BYTES = 256L * 1024L * 1024L;
    private static final AtomicBoolean DL_ACTIVE = new AtomicBoolean(false);
    private static final Pattern ENTRY_PATTERN = Pattern.compile("<entry>([\\s\\S]*?)</entry>");
    private static final Pattern VIDEO_ID_PATTERN = Pattern.compile("<yt:videoId>([^<]+)</yt:videoId>");
    private static final Pattern TITLE_PATTERN = Pattern.compile("<title>([\\s\\S]*?)</title>");
    private static final Pattern AUTHOR_PATTERN = Pattern.compile("<author>\\s*<name>([\\s\\S]*?)</name>");
    private static final Pattern VIDEO_RENDERER_PATTERN = Pattern.compile(
        "\"videoRenderer\":\\{\"videoId\":\"([A-Za-z0-9_-]{11})\"[\\s\\S]{0,1200}?\"title\":\\{\"runs\":\\[\\{\"text\":\"((?:\\\\.|[^\"\\\\])*)\"\\}\\]"
    );
    private static final Pattern PLAYLIST_RENDERER_PATTERN = Pattern.compile(
        "\"playlistRenderer\":\\{\"playlistId\":\"([A-Za-z0-9_-]{8,})\"[\\s\\S]{0,1200}?\"title\":\\{\"simpleText\":\"((?:\\\\.|[^\"\\\\])*)\"\\}"
    );

    private NovaYtSearchHelper() {}

    public static String searchYouTube(String query, String mode) {
        JSONObject out = new JSONObject();
        JSONArray items = new JSONArray();
        Set<String> seen = new HashSet<String>();
        try {
            if (query == null || query.trim().isEmpty()) {
                out.put("ok", true);
                out.put("items", items);
                return out.toString();
            }
            String qTrim = query.trim();
            boolean wantPlaylist = "playlist".equalsIgnoreCase(mode);
            boolean wantMusic = "music".equalsIgnoreCase(mode);

            // 1. Structured InnerTube WEB / WEB_REMIX search JSON
            try {
                JSONObject client = new JSONObject();
                client.put("clientName", wantMusic ? "WEB_REMIX" : "WEB");
                client.put("clientVersion", wantMusic ? "1.20241201.01.00" : "2.20241201.01.00");
                client.put("hl", "en");
                client.put("gl", "US");
                JSONObject context = new JSONObject();
                context.put("client", client);
                JSONObject body = new JSONObject();
                body.put("context", context);
                body.put("query", qTrim);
                if (wantPlaylist) body.put("params", "EgIQAw%3D%3D");
                else if (wantMusic) body.put("params", "EgWKAQIIAWoKEAMQBBAJEAoQBQ%3D%3D");
                else body.put("params", "EgIQAQ%3D%3D");

                String jsonUrl = wantMusic
                    ? "https://music.youtube.com/youtubei/v1/search?prettyPrint=false"
                    : "https://www.youtube.com/youtubei/v1/search?prettyPrint=false";
                String raw = httpPostJson(jsonUrl, body.toString(), 9500);
                JSONObject root = new JSONObject(raw);
                collectSearchRenderers(root, items, seen, wantPlaylist, 0);
            } catch (Throwable ignored) {}

            // 2. Fallback to HTML ytInitialData extraction if InnerTube yielded 0
            if (items.length() == 0) {
                String sp = wantPlaylist ? "&sp=EgIQAw%253D%253D" : "&sp=EgIQAQ%253D%253D";
                String html = httpGetText("https://www.youtube.com/results?search_query=" + URLEncoder.encode(qTrim, "UTF-8") + sp, 9500);
                if (wantPlaylist) {
                    Matcher pm = PLAYLIST_RENDERER_PATTERN.matcher(html);
                    while (pm.find() && items.length() < MAX_RESULTS) {
                        addSearchItem(items, seen, pm.group(1), "playlist", decodeJsonEscapes(pm.group(2)), "YouTube Playlist", "", "");
                    }
                }
                Matcher vm = VIDEO_RENDERER_PATTERN.matcher(html);
                while (vm.find() && items.length() < MAX_RESULTS) {
                    String vid = vm.group(1);
                    addSearchItem(items, seen, vid, "video", decodeJsonEscapes(vm.group(2)), "YouTube", "", "https://i.ytimg.com/vi/" + vid + "/mqdefault.jpg");
                }
            }

            out.put("ok", true);
            out.put("items", items);
            if (items.length() == 0) {
                out.put("note", "No search results parsed right now — paste a link/ID or configure an optional Piped/Invidious search host.");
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

    private static void collectSearchRenderers(Object node, JSONArray out, Set<String> seen, boolean wantPlaylist, int depth) {
        if (node == null || depth > 14 || out.length() >= MAX_RESULTS) return;
        if (node instanceof JSONArray) {
            JSONArray arr = (JSONArray) node;
            for (int i = 0; i < arr.length() && out.length() < MAX_RESULTS; i++) {
                collectSearchRenderers(arr.opt(i), out, seen, wantPlaylist, depth + 1);
            }
            return;
        }
        if (!(node instanceof JSONObject)) return;
        JSONObject obj = (JSONObject) node;

        JSONObject vr = obj.optJSONObject("videoRenderer");
        if (vr != null) {
            String vid = vr.optString("videoId", "");
            String title = extractTextField(vr.optJSONObject("title"));
            String author = extractTextField(vr.optJSONObject("ownerText"));
            if (author.isEmpty()) author = extractTextField(vr.optJSONObject("longBylineText"));
            String dur = extractTextField(vr.optJSONObject("lengthText"));
            if (!vid.isEmpty() && !title.isEmpty()) {
                addSearchItem(out, seen, vid, "video", title, author.isEmpty() ? "YouTube" : author, dur, "https://i.ytimg.com/vi/" + vid + "/mqdefault.jpg");
            }
        }

        JSONObject mrl = obj.optJSONObject("musicResponsiveListItemRenderer");
        if (mrl != null) {
            String vid = extractNestedVideoId(mrl);
            String title = "";
            String author = "";
            JSONArray flex = mrl.optJSONArray("flexColumns");
            if (flex != null && flex.length() > 0) {
                title = extractTextField(flex.optJSONObject(0).optJSONObject("musicResponsiveListItemFlexColumnRenderer").optJSONObject("text"));
                if (flex.length() > 1) {
                    author = extractTextField(flex.optJSONObject(1).optJSONObject("musicResponsiveListItemFlexColumnRenderer").optJSONObject("text"));
                }
            }
            if (!vid.isEmpty() && !title.isEmpty()) {
                addSearchItem(out, seen, vid, "video", title, author.isEmpty() ? "YouTube Music" : author, "", "https://i.ytimg.com/vi/" + vid + "/mqdefault.jpg");
            }
        }

        JSONObject pr = obj.optJSONObject("playlistRenderer");
        if (pr != null) {
            String pid = pr.optString("playlistId", "");
            String title = extractTextField(pr.optJSONObject("title"));
            String author = extractTextField(pr.optJSONObject("longBylineText"));
            String count = pr.optString("videoCount", "");
            String dur = !count.isEmpty() ? count + " videos" : "Playlist";
            if (!pid.isEmpty() && !title.isEmpty()) {
                addSearchItem(out, seen, pid, "playlist", title, author.isEmpty() ? "YouTube Playlist" : author, dur, "");
            }
        }

        JSONObject lockup = obj.optJSONObject("lockupViewModel");
        if (lockup != null) {
            String cid = lockup.optString("contentId", "");
            String ctype = lockup.optString("contentType", "");
            JSONObject md = lockup.optJSONObject("metadata");
            JSONObject lmd = md != null ? md.optJSONObject("lockupMetadataViewModel") : null;
            String title = lmd != null && lmd.optJSONObject("title") != null ? lmd.optJSONObject("title").optString("content", "") : "";
            boolean isPl = ctype.contains("PLAYLIST") || cid.startsWith("PL") || cid.startsWith("OLAK");
            if (!cid.isEmpty() && !title.isEmpty()) {
                addSearchItem(out, seen, cid, isPl ? "playlist" : "video", title, "YouTube", isPl ? "Playlist" : "", isPl ? "" : "https://i.ytimg.com/vi/" + cid + "/mqdefault.jpg");
            }
        }

        Iterator<String> keys = obj.keys();
        while (keys.hasNext() && out.length() < MAX_RESULTS) {
            String k = keys.next();
            if ("videoRenderer".equals(k) || "playlistRenderer".equals(k) || "musicResponsiveListItemRenderer".equals(k) || "lockupViewModel".equals(k)) continue;
            collectSearchRenderers(obj.opt(k), out, seen, wantPlaylist, depth + 1);
        }
    }

    private static String extractNestedVideoId(JSONObject obj) {
        try {
            JSONObject nav = obj.optJSONObject("overlay").optJSONObject("musicItemThumbnailOverlayRenderer")
                .optJSONObject("content").optJSONObject("musicPlayButtonRenderer")
                .optJSONObject("playNavigationEndpoint").optJSONObject("watchEndpoint");
            if (nav != null && nav.has("videoId")) return nav.optString("videoId", "");
        } catch (Throwable ignored) {}
        try {
            JSONObject pid = obj.optJSONObject("playlistItemData");
            if (pid != null) return pid.optString("videoId", "");
        } catch (Throwable ignored) {}
        return "";
    }

    private static String extractTextField(JSONObject obj) {
        if (obj == null) return "";
        if (obj.has("simpleText")) return obj.optString("simpleText", "").trim();
        JSONArray runs = obj.optJSONArray("runs");
        if (runs == null || runs.length() == 0) return "";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < runs.length(); i++) {
            JSONObject r = runs.optJSONObject(i);
            if (r != null) sb.append(r.optString("text", ""));
        }
        return sb.toString().trim();
    }

    private static void addSearchItem(JSONArray items, Set<String> seen, String id, String kind, String title, String author, String durationText, String thumb) {
        if (id == null || id.isEmpty() || title == null || title.isEmpty()) return;
        if (!seen.add(kind + ":" + id)) return;
        try {
            JSONObject row = new JSONObject();
            row.put("id", id);
            row.put("kind", kind);
            row.put("title", title);
            row.put("author", author);
            if (durationText != null && !durationText.isEmpty()) row.put("durationText", durationText);
            row.put("thumb", thumb);
            items.put(row);
        } catch (Throwable ignored) {}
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
            if (!DL_ACTIVE.compareAndSet(false, true)) {
                res.put("ok", false);
                res.put("message", "Another native download is already running.");
                return res.toString();
            }
            final boolean isPlayerCache = "player-cache".equalsIgnoreCase(mode);
            final String cleanName = sanitizeFilename(rawName, "audio".equalsIgnoreCase(mode) ? "nova-audio.m4a" : "nova-video.mp4");

            Thread worker = new Thread(new Runnable() {
                @Override
                public void run() {
                    HttpURLConnection conn = null;
                    try {
                        emitDownloadEvent(activity, "starting", 0, 0L, 0L, cleanName, mode, "", "Connecting to stream…");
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

                        String localUrl = "";
                        if (isPlayerCache) {
                            File cacheDir = new File(activity.getCacheDir(), "nova_arroxy");
                            if (!cacheDir.exists()) cacheDir.mkdirs();
                            // Clear older temp files in nova_arroxy so cache stays small
                            File[] existing = cacheDir.listFiles();
                            if (existing != null) {
                                for (File old : existing) {
                                    try { old.delete(); } catch (Throwable ignored) {}
                                }
                            }
                            File dest = new File(cacheDir, cleanName);
                            try (InputStream in = conn.getInputStream();
                                 FileOutputStream out = new FileOutputStream(dest, false)) {
                                copyBoundedWithProgress(activity, in, out, total, cleanName, mode);
                            }
                            localUrl = "https://appassets.androidplatform.net/arroxy_cache/" + Uri.encode(cleanName);
                            emitDownloadEvent(activity, "done", 100, dest.length(), Math.max(total, dest.length()), cleanName, mode, localUrl, "Cached for NOVA Player import");
                        } else if (Build.VERSION.SDK_INT >= 29) {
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
                                copyBoundedWithProgress(activity, in, out, total, cleanName, mode);
                            }
                            emitDownloadEvent(activity, "done", 100, Math.max(0L, total), Math.max(0L, total), cleanName, mode, "", "Saved to Downloads/NOVA/" + cleanName);
                            activity.runOnUiThread(new Runnable() {
                                @Override
                                public void run() {
                                    Toast.makeText(activity, "Saved to Downloads/NOVA: " + cleanName, Toast.LENGTH_SHORT).show();
                                }
                            });
                        } else {
                            File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "NOVA");
                            if (!dir.exists()) dir.mkdirs();
                            File dest = new File(dir, cleanName);
                            try (InputStream in = conn.getInputStream();
                                 FileOutputStream out = new FileOutputStream(dest, false)) {
                                copyBoundedWithProgress(activity, in, out, total, cleanName, mode);
                            }
                            emitDownloadEvent(activity, "done", 100, dest.length(), Math.max(total, dest.length()), cleanName, mode, "", "Saved to Downloads/NOVA/" + cleanName);
                            activity.runOnUiThread(new Runnable() {
                                @Override
                                public void run() {
                                    Toast.makeText(activity, "Saved to Downloads/NOVA: " + cleanName, Toast.LENGTH_SHORT).show();
                                }
                            });
                        }
                    } catch (final Throwable err) {
                        emitDownloadEvent(activity, "error", 0, 0L, 0L, cleanName, mode, "", err.getMessage() != null ? err.getMessage() : "Download failed");
                        activity.runOnUiThread(new Runnable() {
                            @Override
                            public void run() {
                                Toast.makeText(activity, "Download failed: " + err.getMessage(), Toast.LENGTH_SHORT).show();
                            }
                        });
                    } finally {
                        DL_ACTIVE.set(false);
                        if (conn != null) conn.disconnect();
                    }
                }
            }, "nova-media-dl");
            worker.start();
            res.put("ok", true);
            res.put("message", isPlayerCache ? "Caching stream natively for NOVA Player…" : "Saving " + cleanName + " to Downloads/NOVA…");
            return res.toString();
        } catch (Throwable err) {
            DL_ACTIVE.set(false);
            try {
                res.put("ok", false);
                res.put("message", err.getMessage());
            } catch (Throwable ignored) {}
            return res.toString();
        }
    }

    private static void copyBoundedWithProgress(Activity activity, InputStream in, OutputStream out, long totalBytes, String filename, String mode) throws Exception {
        byte[] buf = new byte[32768];
        int n;
        long total = 0L;
        long lastEmit = 0L;
        while ((n = in.read(buf)) != -1) {
            total += n;
            if (total > MAX_DIRECT_MEDIA_BYTES) throw new IllegalStateException("File exceeded 256 MB cap");
            out.write(buf, 0, n);
            long now = System.currentTimeMillis();
            if (now - lastEmit >= 200L) {
                lastEmit = now;
                int pct = totalBytes > 0L ? (int) Math.min(99L, (total * 100L) / totalBytes) : 50;
                emitDownloadEvent(activity, "downloading", pct, total, Math.max(0L, totalBytes), filename, mode, "",
                    String.format(Locale.US, "Downloading… %.1f MB", total / 1048576.0));
            }
        }
        out.flush();
    }

    private static View findWebView(View view) {
        if (view instanceof WebView) return view;
        if (view instanceof ViewGroup) {
            ViewGroup vg = (ViewGroup) view;
            for (int i = 0; i < vg.getChildCount(); i++) {
                View found = findWebView(vg.getChildAt(i));
                if (found != null) return found;
            }
        }
        return null;
    }

    private static void emitDownloadEvent(
        final Activity activity,
        String stage,
        int percent,
        long receivedBytes,
        long totalBytes,
        String filename,
        String mode,
        String localUrl,
        String message
    ) {
        try {
            JSONObject detail = new JSONObject();
            detail.put("stage", stage);
            detail.put("percent", percent);
            detail.put("receivedBytes", receivedBytes);
            detail.put("totalBytes", totalBytes);
            detail.put("filename", filename);
            detail.put("mode", mode);
            detail.put("localUrl", localUrl != null ? localUrl : "");
            detail.put("message", message != null ? message : "");
            final String js = "try{window.dispatchEvent(new CustomEvent('nova:arroxy-download',{detail:"
                + detail.toString() + "}));}catch(e){}";
            activity.runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        View root = activity.getWindow() != null ? activity.getWindow().getDecorView() : null;
                        View wv = findWebView(root);
                        if (wv instanceof WebView) {
                            ((WebView) wv).evaluateJavascript(js, (ValueCallback<String>) null);
                        }
                    } catch (Throwable ignored) {}
                }
            });
        } catch (Throwable ignored) {}
    }

    private static String httpGetText(String rawUrl, int timeoutMs) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(rawUrl).openConnection();
        conn.setConnectTimeout(timeoutMs);
        conn.setReadTimeout(timeoutMs);
        conn.setInstanceFollowRedirects(true);
        conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36");
        conn.setRequestProperty("Accept-Language", "en-US,en;q=0.9");
        conn.setRequestProperty("Cookie", "CONSENT=YES+cb.20210328-17-p0.en+FX+999");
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

    private static String httpPostJson(String rawUrl, String jsonBody, int timeoutMs) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(rawUrl).openConnection();
        conn.setRequestMethod("POST");
        conn.setDoOutput(true);
        conn.setConnectTimeout(timeoutMs);
        conn.setReadTimeout(timeoutMs);
        conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36");
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setRequestProperty("Accept", "application/json");
        conn.setRequestProperty("Origin", "https://www.youtube.com");
        try {
            try (OutputStream out = conn.getOutputStream()) {
                out.write(jsonBody.getBytes(StandardCharsets.UTF_8));
                out.flush();
            }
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
        String clean = raw.replaceAll("[\\\\/:*?\"<>|\\r\\n]+", " ").trim().replaceAll("[^A-Za-z0-9._\\- ()\\[\\]]+", "_");
        return clean.isEmpty() ? fallback : (clean.length() > 120 ? clean.substring(0, 120) : clean);
    }

    private static String decodeJsonEscapes(String s) {
        if (s == null || s.isEmpty()) return "";
        StringBuilder sb = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\' && i + 1 < s.length()) {
                char next = s.charAt(i + 1);
                if (next == 'u' && i + 5 < s.length()) {
                    try {
                        int cp = Integer.parseInt(s.substring(i + 2, i + 6), 16);
                        sb.append((char) cp);
                        i += 5;
                        continue;
                    } catch (Throwable ignored) {}
                } else if (next == '"' || next == '\\' || next == '/') {
                    sb.append(next);
                    i += 1;
                    continue;
                } else if (next == 'n') {
                    sb.append(' ');
                    i += 1;
                    continue;
                }
            }
            sb.append(c);
        }
        return sb.toString().trim();
    }

    private static String decodeXmlEntities(String s) {
        return s.replace("&amp;", "&")
            .replace("&quot;", "\"")
            .replace("&#39;", "'")
            .replace("&lt;", "<")
            .replace("&gt;", ">");
    }
}
