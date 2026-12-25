package nova.sami.app;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.hardware.camera2.CameraManager;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;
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
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.reflect.Field;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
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
    private static final long MAX_MUX_STREAM_BYTES = 256L * 1024L * 1024L;
    private static final long MAX_MUX_TOTAL_BYTES = 320L * 1024L * 1024L;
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
        if ("arroxy_resolve".equalsIgnoreCase(mode)) return arroxyResolveMedia(query);
        if ("arroxy_http".equalsIgnoreCase(mode)) return arroxyHttpProxy(query);
        if ("device_torch".equalsIgnoreCase(mode)) return toggleTorchNative(query);
        if ("bg_audio".equalsIgnoreCase(mode)) return NovaBgAudioService.handleCommandJson(getAppContext(), query);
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
            final boolean isMux = "mux-mp4".equalsIgnoreCase(mode) || "mux-player".equalsIgnoreCase(mode);
            final String rawPayload = rawUrl == null ? "" : rawUrl.trim();
            if (isMux) {
                JSONObject payload = new JSONObject(rawPayload);
                requireHttpUrl(payload.optString("videoUrl", "").trim());
                requireHttpUrl(payload.optString("audioUrl", "").trim());
            } else {
                URL parsed = new URL(rawPayload);
                String proto = parsed.getProtocol().toLowerCase(Locale.US);
                if (!"https".equals(proto) && !"http".equals(proto)) {
                    res.put("ok", false);
                    res.put("message", "Only HTTP/HTTPS download URLs are allowed.");
                    return res.toString();
                }
            }
            if (!DL_ACTIVE.compareAndSet(false, true)) {
                res.put("ok", false);
                res.put("message", "Another native download is already running.");
                return res.toString();
            }
            final boolean isPlayerCache = "player-cache".equalsIgnoreCase(mode);
            final boolean isPlayerMux = "mux-player".equalsIgnoreCase(mode);
            final String cleanName = sanitizeFilename(rawName, "audio".equalsIgnoreCase(mode) ? "nova-audio.m4a" : (isMux ? "nova-muxed.mp4" : "nova-video.mp4"));

            Thread worker = new Thread(new Runnable() {
                @Override
                public void run() {
                    HttpURLConnection conn = null;
                    String resolvedCleanName = cleanName;
                    try {
                        emitDownloadEvent(activity, "starting", 0, 0L, 0L, cleanName, mode, "", isMux ? "Preparing native MP4 mux…" : "Connecting to stream…");
                        if (isMux) {
                            JSONObject payload = new JSONObject(rawPayload);
                            runMuxDownload(
                                activity,
                                payload.optString("videoUrl", "").trim(),
                                payload.optString("audioUrl", "").trim(),
                                ensureMp4Name(cleanName),
                                mode,
                                isPlayerMux
                            );
                            return;
                        }
                        conn = openFollowedConnection(rawPayload, "GET", null, null, 15000, 30000);
                        int code = conn.getResponseCode();
                        if (code < 200 || code >= 300) throw new IllegalStateException("HTTP " + code);
                        long total = conn.getContentLengthLong();
                        if (total > MAX_DIRECT_MEDIA_BYTES) throw new IllegalStateException("File exceeds 256 MB cap");

                        String mime = conn.getContentType();
                        if (mime == null || mime.trim().isEmpty()) {
                            mime = "audio".equalsIgnoreCase(mode) ? "audio/mpeg" : "video/mp4";
                        }
                        resolvedCleanName = refineExtFromMime(cleanName, mime, mode);

                        String localUrl = "";
                        if (isPlayerCache) {
                            File cacheDir = new File(activity.getCacheDir(), "nova_arroxy");
                            if (!cacheDir.exists()) cacheDir.mkdirs();
                            trimCacheDir(cacheDir, 4, 12L * 3600L * 1000L);
                            File dest = new File(cacheDir, resolvedCleanName);
                            try (InputStream in = conn.getInputStream();
                                 FileOutputStream out = new FileOutputStream(dest, false)) {
                                copyBoundedWithProgress(activity, in, out, total, resolvedCleanName, mode);
                            }
                            String mediaToken;
                            try {
                                mediaToken = registerMediaAsset(activity, dest);
                            } catch (Throwable regErr) {
                                try { dest.delete(); } catch (Throwable ignored) {}
                                throw regErr;
                            }
                            localUrl = "https://appassets.androidplatform.net/media/" + mediaToken;
                            emitDownloadEvent(activity, "done", 100, dest.length(), Math.max(total, dest.length()), resolvedCleanName, mode, localUrl, "Cached for NOVA Player import");
                        } else if (Build.VERSION.SDK_INT >= 29) {
                            ContentValues values = new ContentValues();
                            values.put(MediaStore.Downloads.DISPLAY_NAME, resolvedCleanName);
                            values.put(MediaStore.Downloads.MIME_TYPE, mime.split(";")[0].trim());
                            values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/NOVA");
                            ContentResolver cr = activity.getContentResolver();
                            Uri itemUri = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                            if (itemUri == null) throw new IllegalStateException("Could not create Download entry");
                            try (InputStream in = conn.getInputStream();
                                 OutputStream out = cr.openOutputStream(itemUri)) {
                                if (out == null) throw new IllegalStateException("Download stream failed");
                                copyBoundedWithProgress(activity, in, out, total, resolvedCleanName, mode);
                            }
                            emitDownloadEvent(activity, "done", 100, Math.max(0L, total), Math.max(0L, total), resolvedCleanName, mode, "", "Saved to Downloads/NOVA/" + resolvedCleanName);
                            final String toastName = resolvedCleanName;
                            activity.runOnUiThread(new Runnable() {
                                @Override
                                public void run() {
                                    Toast.makeText(activity, "Saved to Downloads/NOVA: " + toastName, Toast.LENGTH_SHORT).show();
                                }
                            });
                        } else {
                            File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "NOVA");
                            if (!dir.exists()) dir.mkdirs();
                            File dest = new File(dir, resolvedCleanName);
                            try (InputStream in = conn.getInputStream();
                                 FileOutputStream out = new FileOutputStream(dest, false)) {
                                copyBoundedWithProgress(activity, in, out, total, resolvedCleanName, mode);
                            }
                            emitDownloadEvent(activity, "done", 100, dest.length(), Math.max(total, dest.length()), resolvedCleanName, mode, "", "Saved to Downloads/NOVA/" + resolvedCleanName);
                            final String toastName = resolvedCleanName;
                            activity.runOnUiThread(new Runnable() {
                                @Override
                                public void run() {
                                    Toast.makeText(activity, "Saved to Downloads/NOVA: " + toastName, Toast.LENGTH_SHORT).show();
                                }
                            });
                        }
                    } catch (final Throwable err) {
                        emitDownloadEvent(activity, "error", 0, 0L, 0L, resolvedCleanName, mode, "", err.getMessage() != null ? err.getMessage() : "Download failed");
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
            res.put("message", isPlayerMux
                ? "Muxing H.264 video + AAC audio into NOVA Player cache…"
                : ("mux-mp4".equalsIgnoreCase(mode)
                    ? "Muxing H.264 video + AAC audio into " + ensureMp4Name(cleanName) + "…"
                    : (isPlayerCache ? "Caching stream natively for NOVA Player…" : "Saving " + cleanName + " to Downloads/NOVA…")));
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

    /**
     * Registers a downloaded cache file in the host activity's private media asset map so the
     * WebView can read it through the asset loader's /media/<token> handler without exposing a
     * raw file path. The map is owned by MainHostBase and is cleared whenever the user picks a
     * new SAF folder, so cached playback links are refreshed on every download.
     */
    @SuppressWarnings("unchecked")
    private static String registerMediaAsset(Activity activity, File file) throws Exception {
        Object registry = null;
        Class<?> cls = activity.getClass();
        while (cls != null && registry == null) {
            try {
                Field field = cls.getDeclaredField("mediaAssets");
                field.setAccessible(true);
                registry = field.get(activity);
            } catch (NoSuchFieldException ignored) {}
            cls = cls.getSuperclass();
        }
        if (!(registry instanceof ConcurrentHashMap)) {
            throw new IllegalStateException("NOVA media stream registry is unavailable; cached file cannot be opened in the player.");
        }
        String token = UUID.randomUUID().toString();
        ((ConcurrentHashMap<String, Uri>) registry).put(token, Uri.fromFile(file));
        return token;
    }

    private static void requireHttpUrl(String raw) {
        if (raw == null || raw.trim().isEmpty()) throw new IllegalStateException("Missing media URL for native mux.");
        try {
            URL u = new URL(raw.trim());
            String proto = u.getProtocol().toLowerCase(Locale.US);
            if (!"https".equals(proto) && !"http".equals(proto)) {
                throw new IllegalStateException("Only HTTP/HTTPS download URLs are allowed.");
            }
            if (u.getHost() == null || u.getHost().isEmpty()) throw new IllegalStateException("Invalid media URL host.");
        } catch (java.net.MalformedURLException err) {
            throw new IllegalStateException("Invalid media URL for native mux.");
        }
    }

    private static String ensureMp4Name(String raw) {
        String name = raw == null ? "" : raw.trim();
        if (name.isEmpty()) return "nova-muxed.mp4";
        int dot = name.lastIndexOf('.');
        if (dot > 0) return name.substring(0, dot + 1) + "mp4";
        return name + ".mp4";
    }

    /**
     * Downloads a separate adaptive video-only track and audio-only track and remuxes them
     * on-device into one MP4 (H.264/AVC video in MP4 + AAC audio in M4A only). Emits the
     * usual `downloading` / `done` events on `nova:arroxy-download`; any failure is thrown
     * to the worker's error handler.
     */
    private static void runMuxDownload(
        final Activity activity,
        final String videoUrl,
        final String audioUrl,
        final String outName,
        final String mode,
        final boolean playerCache
    ) throws Exception {
        File muxDir = new File(activity.getCacheDir(), "nova_arroxy_mux");
        if (!muxDir.exists() && !muxDir.mkdirs()) throw new IllegalStateException("Could not create the mux work directory.");
        long cutoff = System.currentTimeMillis() - 6L * 3600L * 1000L;
        File[] stale = muxDir.listFiles();
        if (stale != null) {
            for (File f : stale) {
                if (f != null && f.lastModified() < cutoff) {
                    try { f.delete(); } catch (Throwable ignored) {}
                }
            }
        }
        final String finalName = ensureMp4Name(outName);
        String token = UUID.randomUUID().toString().replace("-", "");
        File videoTmp = new File(muxDir, "v-" + token + ".bin");
        File audioTmp = new File(muxDir, "a-" + token + ".bin");
        File muxed = new File(muxDir, "m-" + token + ".mp4");
        try {
            long videoBytes = downloadMuxInput(activity, videoUrl, videoTmp, finalName, mode, 2, 36, "Downloading video track", "video");
            emitDownloadEvent(activity, "downloading", 40, videoBytes, videoBytes, finalName, mode, "", "Inspecting video track…");
            long audioBytes = downloadMuxInput(activity, audioUrl, audioTmp, finalName, mode, 40, 36, "Downloading audio track", "audio");
            long totalInput = videoBytes + audioBytes;
            if (totalInput > MAX_MUX_TOTAL_BYTES) throw new IllegalStateException("Mux inputs exceed the 320 MB combined cap.");
            emitDownloadEvent(activity, "downloading", 78, totalInput, totalInput, finalName, mode, "", "Muxing MP4 (H.264 video + AAC audio) on-device…");
            muxAvcAacToMp4(activity, videoTmp, audioTmp, muxed, finalName, mode, totalInput);
            if (!muxed.exists() || muxed.length() <= 0L) throw new IllegalStateException("The muxer produced no output.");
            long outLen = muxed.length();

            if (playerCache) {
                File cacheDir = new File(activity.getCacheDir(), "nova_arroxy");
                if (!cacheDir.exists()) cacheDir.mkdirs();
                trimCacheDir(cacheDir, 4, 12L * 3600L * 1000L);
                File dest = new File(cacheDir, finalName);
                if (dest.exists()) {
                    try { dest.delete(); } catch (Throwable ignored) {}
                }
                if (!muxed.renameTo(dest)) copyFile(muxed, dest);
                if (!dest.exists() || dest.length() <= 0L) {
                    try { dest.delete(); } catch (Throwable ignored) {}
                    throw new IllegalStateException("Could not write the muxed MP4 into the player cache.");
                }
                String mediaToken;
                try {
                    mediaToken = registerMediaAsset(activity, dest);
                } catch (Throwable regErr) {
                    try { dest.delete(); } catch (Throwable ignored) {}
                    throw regErr;
                }
                String localUrl = "https://appassets.androidplatform.net/media/" + mediaToken;
                emitDownloadEvent(activity, "done", 100, dest.length(), Math.max(totalInput, dest.length()), finalName, mode, localUrl, "Muxed MP4 cached for NOVA Player import");
                return;
            }

            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, finalName);
                values.put(MediaStore.Downloads.MIME_TYPE, "video/mp4");
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/NOVA");
                ContentResolver cr = activity.getContentResolver();
                Uri itemUri = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (itemUri == null) throw new IllegalStateException("Could not create Download entry");
                try (InputStream in = new FileInputStream(muxed);
                     OutputStream out = cr.openOutputStream(itemUri)) {
                    if (out == null) throw new IllegalStateException("Download stream failed");
                    copyMuxOutput(in, out, outLen);
                }
                emitDownloadEvent(activity, "done", 100, outLen, Math.max(totalInput, outLen), finalName, mode, "", "Muxed MP4 saved to Downloads/NOVA/" + finalName);
                toastOnUi(activity, "Saved to Downloads/NOVA: " + finalName);
            } else {
                File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "NOVA");
                if (!dir.exists()) dir.mkdirs();
                File dest = new File(dir, finalName);
                copyFile(muxed, dest);
                emitDownloadEvent(activity, "done", 100, dest.length(), Math.max(totalInput, dest.length()), finalName, mode, "", "Muxed MP4 saved to Downloads/NOVA/" + finalName);
                toastOnUi(activity, "Saved to Downloads/NOVA: " + finalName);
            }
        } finally {
            try { videoTmp.delete(); } catch (Throwable ignored) {}
            try { audioTmp.delete(); } catch (Throwable ignored) {}
            try { muxed.delete(); } catch (Throwable ignored) {}
        }
    }

    private static long downloadMuxInput(
        final Activity activity,
        final String rawUrl,
        final File dest,
        final String displayName,
        final String mode,
        final int pctStart,
        final int pctSpan,
        final String label,
        final String kind
    ) throws Exception {
        HttpURLConnection conn = null;
        try {
            conn = openFollowedConnection(rawUrl, "GET", null, null, 15000, 45000);
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) throw new IllegalStateException(label + " failed: HTTP " + code);
            String mime = conn.getContentType();
            String mimeLow = mime != null ? mime.toLowerCase(Locale.US) : "";
            if (mimeLow.startsWith("text/") || mimeLow.contains("json") || mimeLow.contains("html")) {
                throw new IllegalStateException(label + " did not return media (content type " + mimeLow + "); the stream URL may have expired. Re-resolve the link and try again.");
            }
            long declared = conn.getContentLengthLong();
            if (declared > MAX_MUX_STREAM_BYTES) throw new IllegalStateException(label + " exceeds the 256 MB stream cap.");
            long written = 0L;
            long lastEmit = 0L;
            byte[] buf = new byte[65536];
            try (InputStream in = conn.getInputStream();
                 FileOutputStream out = new FileOutputStream(dest, false)) {
                int n;
                while ((n = in.read(buf)) != -1) {
                    written += n;
                    if (written > MAX_MUX_STREAM_BYTES) throw new IllegalStateException(label + " exceeded the 256 MB stream cap.");
                    out.write(buf, 0, n);
                    long now = System.currentTimeMillis();
                    if (now - lastEmit >= 220L) {
                        lastEmit = now;
                        int pct;
                        if (declared > 0L) {
                            pct = pctStart + (int) Math.min((long) (pctSpan - 1), (written * (long) pctSpan) / declared);
                        } else {
                            pct = pctStart + (int) Math.min((long) (pctSpan - 1), written / 1048576L);
                        }
                        emitDownloadEvent(activity, "downloading", Math.max(0, Math.min(99, pct)), written, Math.max(declared, written), displayName, mode, "",
                            String.format(Locale.US, "%s… %.1f MB", label, written / 1048576.0));
                    }
                }
                out.flush();
            }
            if (written <= 0L) throw new IllegalStateException(label + " was empty.");
            return written;
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private static boolean readMuxSample(MediaExtractor extractor, ByteBuffer buffer, MediaCodec.BufferInfo info) {
        buffer.clear();
        int size = extractor.readSampleData(buffer, 0);
        if (size < 0) return false;
        info.offset = 0;
        info.size = size;
        info.presentationTimeUs = extractor.getSampleTime();
        info.flags = extractor.getSampleFlags();
        buffer.position(0);
        buffer.limit(size);
        extractor.advance();
        return true;
    }

    private static void muxAvcAacToMp4(
        final Activity activity,
        final File videoFile,
        final File audioFile,
        final File outFile,
        final String displayName,
        final String mode,
        final long totalInputBytes
    ) throws Exception {
        MediaExtractor videoEx = null;
        MediaExtractor audioEx = null;
        MediaMuxer muxer = null;
        boolean muxStarted = false;
        try {
            videoEx = new MediaExtractor();
            videoEx.setDataSource(videoFile.getAbsolutePath());
            int vTrack = -1;
            MediaFormat vFmt = null;
            for (int i = 0; i < videoEx.getTrackCount(); i++) {
                MediaFormat f = videoEx.getTrackFormat(i);
                String m = f.getString(MediaFormat.KEY_MIME);
                if (m != null && m.toLowerCase(Locale.US).startsWith("video/")) {
                    if (!"video/avc".equalsIgnoreCase(m)) {
                        throw new IllegalStateException("Video track is " + m + "; on-device mux only supports H.264/AVC in MP4. Use the yt-dlp Batch Script for WebM/VP9/Opus or AV1 streams.");
                    }
                    vTrack = i;
                    vFmt = f;
                    break;
                }
            }
            if (vTrack < 0 || vFmt == null) throw new IllegalStateException("No video track found in the resolved video stream. Use the yt-dlp Batch Script for this link.");
            if (!vFmt.containsKey("csd-0")) throw new IllegalStateException("Video track has no H.264 codec configuration; cannot mux natively.");
            videoEx.selectTrack(vTrack);

            audioEx = new MediaExtractor();
            audioEx.setDataSource(audioFile.getAbsolutePath());
            int aTrack = -1;
            MediaFormat aFmt = null;
            for (int i = 0; i < audioEx.getTrackCount(); i++) {
                MediaFormat f = audioEx.getTrackFormat(i);
                String m = f.getString(MediaFormat.KEY_MIME);
                if (m != null && m.toLowerCase(Locale.US).startsWith("audio/")) {
                    if (!"audio/mp4a-latm".equalsIgnoreCase(m)) {
                        throw new IllegalStateException("Audio track is " + m + "; on-device mux only supports AAC (M4A) audio. Use the yt-dlp Batch Script for WebM/Opus audio.");
                    }
                    aTrack = i;
                    aFmt = f;
                    break;
                }
            }
            if (aTrack < 0 || aFmt == null) throw new IllegalStateException("No audio track found in the resolved audio stream. Use the yt-dlp Batch Script for this link.");
            audioEx.selectTrack(aTrack);

            int vSize = vFmt.containsKey(MediaFormat.KEY_MAX_INPUT_SIZE) ? vFmt.getInteger(MediaFormat.KEY_MAX_INPUT_SIZE) : 0;
            int aSize = aFmt.containsKey(MediaFormat.KEY_MAX_INPUT_SIZE) ? aFmt.getInteger(MediaFormat.KEY_MAX_INPUT_SIZE) : 0;
            if (vSize <= 0) vSize = 4 * 1024 * 1024;
            if (aSize <= 0) aSize = 1024 * 1024;
            vSize = Math.max(1024 * 1024, Math.min(vSize, 32 * 1024 * 1024));
            aSize = Math.max(64 * 1024, Math.min(aSize, 8 * 1024 * 1024));
            ByteBuffer vBuf = ByteBuffer.allocate(vSize);
            ByteBuffer aBuf = ByteBuffer.allocate(aSize);
            MediaCodec.BufferInfo vInfo = new MediaCodec.BufferInfo();
            MediaCodec.BufferInfo aInfo = new MediaCodec.BufferInfo();

            muxer = new MediaMuxer(outFile.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            int vMux = muxer.addTrack(vFmt);
            int aMux = muxer.addTrack(aFmt);
            muxer.start();
            muxStarted = true;

            boolean hasV = readMuxSample(videoEx, vBuf, vInfo);
            boolean hasA = readMuxSample(audioEx, aBuf, aInfo);
            long written = 0L;
            long samples = 0L;
            long lastEmit = 0L;
            while (hasV || hasA) {
                boolean writeVideo = hasV && (!hasA || vInfo.presentationTimeUs <= aInfo.presentationTimeUs);
                if (writeVideo) {
                    if (vInfo.size > 0) {
                        muxer.writeSampleData(vMux, vBuf, vInfo);
                        written += vInfo.size;
                        samples++;
                    }
                    hasV = readMuxSample(videoEx, vBuf, vInfo);
                } else {
                    if (aInfo.size > 0) {
                        muxer.writeSampleData(aMux, aBuf, aInfo);
                        written += aInfo.size;
                        samples++;
                    }
                    hasA = readMuxSample(audioEx, aBuf, aInfo);
                }
                long now = System.currentTimeMillis();
                if (now - lastEmit >= 250L) {
                    lastEmit = now;
                    int pct = 80;
                    if (totalInputBytes > 0L) pct = 80 + (int) Math.min(19L, (written * 19L) / totalInputBytes);
                    emitDownloadEvent(activity, "downloading", Math.max(80, Math.min(99, pct)), written, Math.max(totalInputBytes, written), displayName, mode, "", "Muxing MP4 (H.264 + AAC)…");
                }
            }
            if (samples <= 0L) throw new IllegalStateException("No media samples were available to mux.");
            muxer.stop();
            muxStarted = false;
        } finally {
            if (muxer != null) {
                if (muxStarted) {
                    try { muxer.stop(); } catch (Throwable ignored) {}
                }
                try { muxer.release(); } catch (Throwable ignored) {}
            }
            if (videoEx != null) {
                try { videoEx.release(); } catch (Throwable ignored) {}
            }
            if (audioEx != null) {
                try { audioEx.release(); } catch (Throwable ignored) {}
            }
        }
    }

    private static void copyMuxOutput(InputStream in, OutputStream out, long maxBytes) throws Exception {
        byte[] buf = new byte[65536];
        int n;
        long total = 0L;
        while ((n = in.read(buf)) != -1) {
            total += n;
            if (total > maxBytes + 1024L) throw new IllegalStateException("Muxed output exceeded the expected size cap.");
            out.write(buf, 0, n);
        }
        out.flush();
    }

    private static void copyFile(File src, File dest) throws Exception {
        boolean ok = false;
        try (InputStream in = new FileInputStream(src);
             OutputStream out = new FileOutputStream(dest, false)) {
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
            out.flush();
            ok = true;
        } finally {
            if (!ok) {
                try { dest.delete(); } catch (Throwable ignored) {}
            }
        }
    }

    private static void toastOnUi(final Activity activity, final String message) {
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try { Toast.makeText(activity, message, Toast.LENGTH_SHORT).show(); } catch (Throwable ignored) {}
            }
        });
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

    private static Context getAppContext() {
        try {
            Class<?> at = Class.forName("android.app.ActivityThread");
            return (Context) at.getMethod("currentApplication").invoke(null);
        } catch (Throwable ignored) {
            return null;
        }
    }

    private static String toggleTorchNative(String stateQuery) {
        JSONObject res = new JSONObject();
        try {
            boolean turnOn = "on".equalsIgnoreCase(stateQuery) || "true".equalsIgnoreCase(stateQuery) || "1".equals(stateQuery);
            Context ctx = getAppContext();
            if (ctx == null) {
                res.put("ok", false);
                res.put("error", "No application context");
                return res.toString();
            }
            CameraManager cm = (CameraManager) ctx.getSystemService(Context.CAMERA_SERVICE);
            if (cm == null) {
                res.put("ok", false);
                res.put("error", "CameraManager unavailable");
                return res.toString();
            }
            String[] ids = cm.getCameraIdList();
            if (ids == null || ids.length == 0) {
                res.put("ok", false);
                res.put("error", "No back camera torch available");
                return res.toString();
            }
            cm.setTorchMode(ids[0], turnOn);
            res.put("ok", true);
            res.put("torchOn", turnOn);
            return res.toString();
        } catch (Throwable err) {
            try {
                res.put("ok", false);
                res.put("error", err.getMessage() != null ? err.getMessage() : "Torch unavailable");
            } catch (Throwable ignored) {}
            return res.toString();
        }
    }

    private static String arroxyHttpProxy(String jsonPayload) {
        JSONObject out = new JSONObject();
        HttpURLConnection conn = null;
        try {
            JSONObject req = new JSONObject(jsonPayload == null ? "{}" : jsonPayload);
            String url = req.optString("url", "").trim();
            String method = req.optString("method", "GET").toUpperCase(Locale.US);
            if (!"POST".equals(method) && !"HEAD".equals(method)) method = "GET";
            int timeoutMs = Math.max(3000, Math.min(20000, req.optInt("timeoutMs", 12000)));
            String body = req.optString("body", "");
            JSONObject hdrs = req.optJSONObject("headers");

            URL u = new URL(url);
            String p = u.getProtocol().toLowerCase(Locale.US);
            if (!"http".equals(p) && !"https".equals(p)) throw new IllegalStateException("Only HTTP/HTTPS allowed");

            conn = openFollowedConnection(url, method, "POST".equals(method) ? body : null, hdrs, timeoutMs, timeoutMs);
            int status = conn.getResponseCode();
            String ct = conn.getContentType();
            InputStream stream = status >= 200 && status < 400 ? conn.getInputStream() : conn.getErrorStream();
            String respText = "";
            if (stream != null && !"HEAD".equals(method)) {
                ByteArrayOutputStream bufOut = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
                int n;
                int total = 0;
                while ((n = stream.read(buf)) != -1) {
                    total += n;
                    if (total > 4 * 1024 * 1024) break;
                    bufOut.write(buf, 0, n);
                }
                stream.close();
                respText = new String(bufOut.toByteArray(), StandardCharsets.UTF_8);
            }
            out.put("ok", status >= 200 && status < 300);
            out.put("status", status);
            out.put("contentType", ct != null ? ct : "");
            out.put("body", respText);
            if (status < 200 || status >= 300) {
                out.put("error", "HTTP " + status);
            }
        } catch (Throwable err) {
            try {
                out.put("ok", false);
                out.put("status", 0);
                out.put("body", "");
                out.put("error", err.getMessage() != null ? err.getMessage() : "Native HTTP error");
            } catch (Throwable ignored) {}
        } finally {
            if (conn != null) conn.disconnect();
        }
        return out.toString();
    }

    private static String arroxyResolveMedia(String rawUrl) {
        JSONObject out = new JSONObject();
        JSONArray streams = new JSONArray();
        HttpURLConnection conn = null;
        try {
            if (rawUrl == null || rawUrl.trim().isEmpty()) {
                out.put("ok", false);
                out.put("streams", streams);
                return out.toString();
            }
            String trimmed = rawUrl.trim();
            URL initial = new URL(trimmed);
            String proto = initial.getProtocol().toLowerCase(Locale.US);
            if (!"http".equals(proto) && !"https".equals(proto)) throw new IllegalStateException("Only HTTP/HTTPS URLs allowed");

            conn = openFollowedConnection(trimmed, "GET", null, null, 10000, 12000);
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) throw new IllegalStateException("HTTP " + code);

            String finalUrl = conn.getURL() != null ? conn.getURL().toString() : trimmed;
            String mime = conn.getContentType();
            String mimeLow = mime != null ? mime.toLowerCase(Locale.US) : "";
            long contentLen = conn.getContentLengthLong();

            if (mimeLow.startsWith("video/") || mimeLow.startsWith("audio/") || mimeLow.startsWith("application/octet-stream")) {
                boolean isAudio = mimeLow.startsWith("audio/");
                String ext = guessExtFromMime(mimeLow, finalUrl, isAudio ? "audio" : "video");
                JSONObject item = new JSONObject();
                item.put("url", finalUrl);
                item.put("label", (isAudio ? "Direct Audio" : "Direct Video") + " (" + mimeLow.split(";")[0].trim() + ")");
                item.put("kind", isAudio ? "audio" : "video");
                item.put("mime", mimeLow);
                item.put("ext", ext);
                if (contentLen > 0L) item.put("contentLength", contentLen);
                streams.put(item);

                out.put("ok", true);
                out.put("kind", "direct");
                out.put("streams", streams);
                return out.toString();
            }

            if (mimeLow.contains("html") || mimeLow.isEmpty()) {
                ByteArrayOutputStream bufOut = new ByteArrayOutputStream();
                try (InputStream in = conn.getInputStream()) {
                    byte[] buf = new byte[16384];
                    int n;
                    int total = 0;
                    while ((n = in.read(buf)) != -1) {
                        total += n;
                        if (total > 768 * 1024) break;
                        bufOut.write(buf, 0, n);
                    }
                }
                String html = new String(bufOut.toByteArray(), StandardCharsets.UTF_8);
                URL baseUrl = new URL(finalUrl);
                Set<String> seen = new HashSet<String>();
                extractHtmlStreamMatches(html, baseUrl, "<meta[^>]+property=[\"']og:video(?::secure_url|:url)?[\"'][^>]+content=[\"']([^\"']+)[\"']", "Page Video (OpenGraph)", "video", streams, seen);
                extractHtmlStreamMatches(html, baseUrl, "<meta[^>]+name=[\"']twitter:player:stream[\"'][^>]+content=[\"']([^\"']+)[\"']", "Twitter Stream Video", "video", streams, seen);
                extractHtmlStreamMatches(html, baseUrl, "\"contentUrl\"\\s*:\\s*\"([^\"]+)\"", "Media Content URL", "video", streams, seen);
                extractHtmlStreamMatches(html, baseUrl, "<video[^>]+src=[\"']([^\"']+)[\"']", "HTML5 Video", "video", streams, seen);
                extractHtmlStreamMatches(html, baseUrl, "<source[^>]+src=[\"']([^\"']+)[\"']", "Embedded Media Source", "video", streams, seen);
                extractHtmlStreamMatches(html, baseUrl, "<audio[^>]+src=[\"']([^\"']+)[\"']", "Embedded HTML5 Audio", "audio", streams, seen);
                extractHtmlStreamMatches(html, baseUrl, "(https?://[^\\s\"'<>]+\\.(?:mp4|webm|m4a|mp3)(?:\\?[^\\s\"'<>]*)?)", "Linked Media File", "video", streams, seen);

                String title = firstCapture(html, "<meta[^>]+property=[\"']og:title[\"'][^>]+content=[\"']([^\"']+)[\"']");
                if (title.isEmpty()) title = firstCapture(html, "<title[^>]*>([^<]+)</title>");
                String thumb = firstCapture(html, "<meta[^>]+property=[\"']og:image[\"'][^>]+content=[\"']([^\"']+)[\"']");

                out.put("ok", streams.length() > 0);
                out.put("kind", "webpage");
                if (!title.isEmpty()) out.put("title", decodeXmlEntities(title));
                if (!thumb.isEmpty()) out.put("thumb", thumb);
                out.put("streams", streams);
                return out.toString();
            }

            out.put("ok", false);
            out.put("streams", streams);
            out.put("note", "Unsupported content type: " + mime);
        } catch (Throwable err) {
            try {
                out.put("ok", false);
                out.put("streams", streams);
                out.put("note", err.getMessage());
            } catch (Throwable ignored) {}
        } finally {
            if (conn != null) conn.disconnect();
        }
        return out.toString();
    }

    private static void extractHtmlStreamMatches(
        String html,
        URL baseUrl,
        String regex,
        String label,
        String defaultKind,
        JSONArray out,
        Set<String> seen
    ) {
        if (out.length() >= 12) return;
        Matcher m = Pattern.compile(regex, Pattern.CASE_INSENSITIVE).matcher(html);
        while (m.find() && out.length() < 12) {
            try {
                String raw = decodeJsonEscapes(decodeXmlEntities(m.group(1)));
                if (raw.isEmpty() || raw.startsWith("data:") || raw.startsWith("blob:")) continue;
                String abs = new URL(baseUrl, raw).toString();
                if (!abs.startsWith("http://") && !abs.startsWith("https://")) continue;
                if (abs.contains(".m3u8")) continue;
                if (!seen.add(abs)) continue;
                String low = abs.toLowerCase(Locale.US);
                boolean isAudio = "audio".equals(defaultKind) || low.contains(".mp3") || low.contains(".m4a") || low.contains(".aac") || low.contains(".ogg");
                JSONObject row = new JSONObject();
                row.put("url", abs);
                row.put("label", label);
                row.put("kind", isAudio ? "audio" : "video");
                row.put("ext", guessExtFromMime("", abs, isAudio ? "audio" : "video"));
                out.put(row);
            } catch (Throwable ignored) {}
        }
    }

    private static String firstCapture(String text, String regex) {
        Matcher m = Pattern.compile(regex, Pattern.CASE_INSENSITIVE).matcher(text);
        return m.find() ? m.group(1).trim() : "";
    }

    private static HttpURLConnection openFollowedConnection(
        String rawUrl,
        String method,
        String body,
        JSONObject extraHeaders,
        int connectMs,
        int readMs
    ) throws Exception {
        String current = rawUrl;
        for (int hop = 0; hop < 6; hop++) {
            URL url = new URL(current);
            String proto = url.getProtocol().toLowerCase(Locale.US);
            if (!"http".equals(proto) && !"https".equals(proto)) {
                throw new IllegalStateException("Blocked non-HTTP redirect");
            }
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setRequestMethod(method);
            conn.setConnectTimeout(connectMs);
            conn.setReadTimeout(readMs);
            conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36");
            conn.setRequestProperty("Accept", "*/*");
            if (extraHeaders != null) {
                Iterator<String> ks = extraHeaders.keys();
                while (ks.hasNext()) {
                    String k = ks.next();
                    String v = extraHeaders.optString(k, "");
                    if (!k.isEmpty() && !v.isEmpty()) conn.setRequestProperty(k, v);
                }
            }
            if (body != null && "POST".equals(method)) {
                conn.setDoOutput(true);
                try (OutputStream os = conn.getOutputStream()) {
                    os.write(body.getBytes(StandardCharsets.UTF_8));
                    os.flush();
                }
            }
            int code = conn.getResponseCode();
            if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                String loc = conn.getHeaderField("Location");
                conn.disconnect();
                if (loc == null || loc.trim().isEmpty()) {
                    throw new IllegalStateException("Empty redirect location");
                }
                current = new URL(url, loc.trim()).toString();
                if (code == 303) {
                    method = "GET";
                    body = null;
                }
                continue;
            }
            return conn;
        }
        throw new IllegalStateException("Too many redirects");
    }

    private static String guessExtFromMime(String mimeLow, String url, String fallbackKind) {
        if (mimeLow.contains("audio/mpeg") || mimeLow.contains("audio/mp3")) return "mp3";
        if (mimeLow.contains("audio/mp4") || mimeLow.contains("audio/aac") || mimeLow.contains("audio/x-m4a")) return "m4a";
        if (mimeLow.contains("audio/ogg")) return "ogg";
        if (mimeLow.contains("video/webm")) return "webm";
        if (mimeLow.contains("video/quicktime")) return "mov";
        if (mimeLow.contains("video/x-matroska")) return "mkv";
        if (mimeLow.contains("video/mp4")) return "mp4";
        String lowUrl = url.toLowerCase(Locale.US).split("\\?")[0];
        if (lowUrl.endsWith(".mp3")) return "mp3";
        if (lowUrl.endsWith(".m4a")) return "m4a";
        if (lowUrl.endsWith(".webm")) return "webm";
        if (lowUrl.endsWith(".mov")) return "mov";
        if (lowUrl.endsWith(".mkv")) return "mkv";
        if (lowUrl.endsWith(".mp4")) return "mp4";
        return "audio".equals(fallbackKind) ? "m4a" : "mp4";
    }

    private static String refineExtFromMime(String cleanName, String mime, String mode) {
        String lowMime = mime != null ? mime.toLowerCase(Locale.US) : "";
        String fallbackKind = "audio".equalsIgnoreCase(mode) ? "audio" : "video";
        String detected = guessExtFromMime(lowMime, cleanName, fallbackKind);
        int dot = cleanName.lastIndexOf('.');
        if (dot <= 0) return cleanName + "." + detected;
        String curExt = cleanName.substring(dot + 1).toLowerCase(Locale.US);
        if (!curExt.equals(detected) && (lowMime.startsWith("video/") || lowMime.startsWith("audio/"))) {
            return cleanName.substring(0, dot + 1) + detected;
        }
        return cleanName;
    }

    private static void trimCacheDir(File cacheDir, int keepCount, long maxAgeMs) {
        File[] files = cacheDir.listFiles();
        if (files == null || files.length == 0) return;
        long cutoff = System.currentTimeMillis() - maxAgeMs;
        for (File f : files) {
            if (f.lastModified() < cutoff) {
                try { f.delete(); } catch (Throwable ignored) {}
            }
        }
        files = cacheDir.listFiles();
        if (files != null && files.length >= keepCount) {
            java.util.Arrays.sort(files, new java.util.Comparator<File>() {
                @Override
                public int compare(File a, File b) {
                    return Long.compare(a.lastModified(), b.lastModified());
                }
            });
            for (int i = 0; i <= files.length - keepCount; i++) {
                try { files[i].delete(); } catch (Throwable ignored) {}
            }
        }
    }

    private static String decodeXmlEntities(String s) {
        return s.replace("&amp;", "&")
            .replace("&quot;", "\"")
            .replace("&#39;", "'")
            .replace("&lt;", "<")
            .replace("&gt;", ">");
    }
}
