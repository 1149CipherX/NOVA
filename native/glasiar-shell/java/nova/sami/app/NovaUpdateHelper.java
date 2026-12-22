package nova.sami.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.ValueCallback;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.lang.reflect.Method;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Native self-updater helper for NOVA Glasiar:
 *  - Verifies GitHub Release asset downloads over HTTPS (strict domain allowlist + SHA-256)
 *  - Stages Web OTA (`files/nova_ota/index.html`) intercepted cleanly by MainActivity$1 / $2
 *    with automatic crash-loop fallback if boot confirmation does not arrive
 *  - Stages APK updates (`cache/nova_updates/nova-update.apk`) and invokes Android's system
 *    package installer via `androidx.core.content.FileProvider` (`REQUEST_INSTALL_PACKAGES`)
 */
public final class NovaUpdateHelper {
    private static final String APP_INDEX_URL = "https://appassets.androidplatform.net/assets/index.html";
    private static final String OTA_DIR = "nova_ota";
    private static final String OTA_INDEX_FILE = "index.html";
    private static final String OTA_TMP_FILE = "index.html.tmp";
    private static final String OTA_META_FILE = "meta.json";
    private static final String APK_DIR = "nova_updates";
    private static final String APK_FILE = "nova-update.apk";
    private static final String APK_TMP_FILE = "nova-update.apk.tmp";
    private static final long MAX_DOWNLOAD_BYTES = 96L * 1024L * 1024L;
    private static final int MAX_REDIRECTS = 6;
    private static final int MAX_UNCONFIRMED_OTA_BOOTS = 2;

    private static final AtomicBoolean DOWNLOAD_IN_PROGRESS = new AtomicBoolean(false);
    private static final Object OTA_LOCK = new Object();

    private NovaUpdateHelper() {}

    public static boolean isAllowedReleaseUrl(String rawUrl) {
        if (rawUrl == null) return false;
        try {
            URL url = new URL(rawUrl.trim());
            if (!"https".equalsIgnoreCase(url.getProtocol())) return false;
            String host = url.getHost();
            if (host == null) return false;
            host = host.toLowerCase(Locale.US);
            return "api.github.com".equals(host)
                || "github.com".equals(host)
                || "objects.githubusercontent.com".equals(host)
                || "release-assets.githubusercontent.com".equals(host)
                || "github-releases.githubusercontent.com".equals(host)
                || host.endsWith(".githubusercontent.com");
        } catch (Throwable ignored) {
            return false;
        }
    }

    private static PackageInfo getPackageInfoCompat(Context context) throws Exception {
        PackageManager pm = context.getPackageManager();
        String pkg = context.getPackageName();
        return pm.getPackageInfo(pkg, 0);
    }

    private static long getCurrentApkVersionCode(Context context) {
        try {
            PackageInfo pi = getPackageInfoCompat(context);
            if (Build.VERSION.SDK_INT >= 28) return pi.getLongVersionCode();
            return pi.versionCode;
        } catch (Throwable ignored) {
            return 0L;
        }
    }

    private static String getCurrentApkVersionName(Context context) {
        try {
            PackageInfo pi = getPackageInfoCompat(context);
            return pi.versionName != null ? pi.versionName : "";
        } catch (Throwable ignored) {
            return "";
        }
    }

    private static boolean canRequestPackageInstallsCompat(Context context) {
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                return context.getPackageManager().canRequestPackageInstalls();
            }
            return true;
        } catch (Throwable ignored) {
            return true;
        }
    }

    private static File getOtaDir(Context context) {
        return new File(context.getFilesDir(), OTA_DIR);
    }

    private static File getStagedApkFile(Context context) {
        return new File(new File(context.getCacheDir(), APK_DIR), APK_FILE);
    }

    private static String readUtf8Bounded(File file, int maxBytes) throws Exception {
        try (FileInputStream in = new FileInputStream(file)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            int total = 0;
            while ((n = in.read(buf)) != -1) {
                total += n;
                if (total > maxBytes) throw new IllegalStateException("File too large");
                out.write(buf, 0, n);
            }
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    private static void writeUtf8(File file, String content) throws Exception {
        File parent = file.getParentFile();
        if (parent != null && !parent.exists()) parent.mkdirs();
        try (FileOutputStream out = new FileOutputStream(file, false)) {
            out.write(content.getBytes(StandardCharsets.UTF_8));
            out.flush();
        }
    }

    private static String sha256OfFile(File file) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (FileInputStream in = new FileInputStream(file)) {
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) != -1) {
                md.update(buf, 0, n);
            }
        }
        byte[] digest = md.digest();
        StringBuilder sb = new StringBuilder(digest.length * 2);
        for (int i = 0; i < digest.length; i++) {
            int v = digest[i] & 0xff;
            if (v < 16) sb.append('0');
            sb.append(Integer.toHexString(v));
        }
        return sb.toString();
    }

    private static boolean hasValidOtaHeader(File file) {
        try (FileInputStream in = new FileInputStream(file)) {
            byte[] head = new byte[2048];
            int n = in.read(head);
            if (n <= 64) return false;
            String s = new String(head, 0, n, StandardCharsets.UTF_8).toLowerCase(Locale.US);
            return s.contains("<html") || s.contains("<!doctype html");
        } catch (Throwable ignored) {
            return false;
        }
    }

    private static JSONObject readOtaMeta(Context context) {
        try {
            File metaFile = new File(getOtaDir(context), OTA_META_FILE);
            if (!metaFile.isFile()) return null;
            return new JSONObject(readUtf8Bounded(metaFile, 16384));
        } catch (Throwable ignored) {
            return null;
        }
    }

    public static void clearStagedOta(Context context) {
        if (context == null) return;
        synchronized (OTA_LOCK) {
            try {
                File dir = getOtaDir(context);
                if (!dir.exists()) return;
                File[] children = dir.listFiles();
                if (children != null) {
                    for (File child : children) {
                        try { child.delete(); } catch (Throwable ignored) {}
                    }
                }
                dir.delete();
            } catch (Throwable ignored) {}
        }
    }

    public static void confirmOtaBoot(Context context, String versionLabel) {
        if (context == null) return;
        synchronized (OTA_LOCK) {
            try {
                File metaFile = new File(getOtaDir(context), OTA_META_FILE);
                if (!metaFile.isFile()) return;
                JSONObject meta = new JSONObject(readUtf8Bounded(metaFile, 16384));
                meta.put("confirmed", true);
                meta.put("attempts", 0);
                if (versionLabel != null && !versionLabel.trim().isEmpty()) {
                    meta.put("confirmedVersion", versionLabel.trim());
                }
                writeUtf8(metaFile, meta.toString());
            } catch (Throwable ignored) {}
        }
    }

    public static WebResourceResponse interceptAppRequest(Context context, Uri uri) {
        if (context == null || uri == null) return null;
        try {
            String full = uri.toString();
            int qIdx = full.indexOf('?');
            if (qIdx != -1) full = full.substring(0, qIdx);
            int hIdx = full.indexOf('#');
            if (hIdx != -1) full = full.substring(0, hIdx);
            String cachePrefix = "https://appassets.androidplatform.net/arroxy_cache/";
            if (full.toLowerCase(Locale.US).startsWith(cachePrefix)) {
                String rawName = Uri.decode(full.substring(cachePrefix.length()));
                String safeName = new File(rawName).getName();
                if (safeName.isEmpty() || !safeName.equals(rawName) || !safeName.matches("[A-Za-z0-9._\\- ()\\[\\]]{1,128}")) {
                    return null;
                }
                File arroxyDir = new File(context.getCacheDir(), "nova_arroxy");
                File target = new File(arroxyDir, safeName);
                String dirCanon = arroxyDir.getCanonicalPath();
                String fileCanon = target.getCanonicalPath();
                if (!fileCanon.startsWith(dirCanon + File.separator) || !target.isFile()) {
                    return null;
                }
                String lower = safeName.toLowerCase(Locale.US);
                String mime = lower.endsWith(".mp3") ? "audio/mpeg"
                    : lower.endsWith(".m4a") || lower.endsWith(".aac") ? "audio/mp4"
                    : lower.endsWith(".wav") ? "audio/wav"
                    : lower.endsWith(".ogg") ? "audio/ogg"
                    : lower.endsWith(".webm") ? "video/webm"
                    : "video/mp4";
                Map<String, String> headers = new HashMap<>();
                headers.put("Cache-Control", "no-store");
                headers.put("Access-Control-Allow-Origin", "*");
                return new WebResourceResponse(mime, null, 200, "OK", headers, new FileInputStream(target));
            }
            if (!APP_INDEX_URL.equalsIgnoreCase(full)) return null;

            synchronized (OTA_LOCK) {
                File otaDir = getOtaDir(context);
                File otaIndex = new File(otaDir, OTA_INDEX_FILE);
                File otaMetaFile = new File(otaDir, OTA_META_FILE);
                if (!otaIndex.isFile() || !otaMetaFile.isFile()) return null;

                JSONObject meta = new JSONObject(readUtf8Bounded(otaMetaFile, 16384));
                long metaApkCode = meta.optLong("apkVersionCode", -1L);
                long currentApkCode = getCurrentApkVersionCode(context);
                if (metaApkCode > 0 && currentApkCode > 0 && currentApkCode != metaApkCode) {
                    clearStagedOta(context);
                    return null;
                }

                boolean confirmed = meta.optBoolean("confirmed", false);
                int attempts = meta.optInt("attempts", 0);
                if (!confirmed) {
                    if (attempts >= MAX_UNCONFIRMED_OTA_BOOTS) {
                        clearStagedOta(context);
                        return null;
                    }
                    meta.put("attempts", attempts + 1);
                    writeUtf8(otaMetaFile, meta.toString());
                }

                String expectedHash = meta.optString("sha256", "");
                if (expectedHash.isEmpty() || !sha256OfFile(otaIndex).equalsIgnoreCase(expectedHash)) {
                    clearStagedOta(context);
                    return null;
                }

                Map<String, String> headers = new HashMap<>();
                headers.put("Cache-Control", "no-store, no-cache, must-revalidate");
                headers.put("X-Nova-Web-Ota", meta.optString("version", "ota"));
                FileInputStream fis = new FileInputStream(otaIndex);
                return new WebResourceResponse("text/html", "UTF-8", 200, "OK", headers, fis);
            }
        } catch (Throwable ignored) {
            return null;
        }
    }

    public static String getUpdateInfoJson(Context context) {
        JSONObject out = new JSONObject();
        try {
            out.put("ok", true);
            out.put("supportsApkInstall", true);
            out.put("supportsWebOta", true);
            out.put("apkVersionName", context != null ? getCurrentApkVersionName(context) : "");
            out.put("apkVersionCode", context != null ? getCurrentApkVersionCode(context) : 0L);
            out.put("canRequestPackageInstalls", context != null && canRequestPackageInstallsCompat(context));
            File stagedApk = context != null ? getStagedApkFile(context) : null;
            out.put("hasStagedApk", stagedApk != null && stagedApk.isFile() && stagedApk.length() > 1024L);
            JSONObject meta = context != null ? readOtaMeta(context) : null;
            if (meta != null && new File(getOtaDir(context), OTA_INDEX_FILE).isFile()) {
                out.put("activeWebOtaVersion", meta.optString("version", ""));
                out.put("activeWebOtaBuild", meta.optInt("build", 0));
            } else {
                out.put("activeWebOtaVersion", "");
                out.put("activeWebOtaBuild", 0);
            }
        } catch (Throwable err) {
            try {
                out.put("ok", false);
                out.put("error", err.getMessage());
            } catch (Throwable ignored) {}
        }
        return out.toString();
    }

    public static void requestInstallPermission(final Activity activity) {
        if (activity == null) return;
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    if (Build.VERSION.SDK_INT >= 26) {
                        Intent intent = new Intent(
                            Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                            Uri.parse("package:" + activity.getPackageName())
                        );
                        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        activity.startActivity(intent);
                    }
                } catch (Throwable ignored) {
                    try {
                        Intent fallback = new Intent(
                            Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                            Uri.parse("package:" + activity.getPackageName())
                        );
                        fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        activity.startActivity(fallback);
                    } catch (Throwable ignored2) {}
                }
            }
        });
    }

    public static String installStagedApk(final Activity activity) {
        JSONObject res = new JSONObject();
        try {
            if (activity == null) {
                res.put("ok", false);
                res.put("message", "No active Android activity.");
                return res.toString();
            }
            final File apkFile = getStagedApkFile(activity);
            if (!apkFile.isFile() || apkFile.length() < 1024L) {
                res.put("ok", false);
                res.put("message", "No staged update APK found in app cache.");
                return res.toString();
            }
            if (!canRequestPackageInstallsCompat(activity)) {
                emitProgress(activity, "apk", "needs-permission", apkFile.length(), apkFile.length(), 100, "",
                    "Enable \"Install unknown apps\" for NOVA, then tap Open Installer Again.");
                requestInstallPermission(activity);
                res.put("ok", false);
                res.put("needsPermission", true);
                res.put("message", "Allow install from unknown apps permission first.");
                return res.toString();
            }

            Class<?> fpClass = Class.forName("androidx.core.content.FileProvider");
            Method getUriMethod = fpClass.getMethod("getUriForFile", Context.class, String.class, File.class);
            final Uri contentUri = (Uri) getUriMethod.invoke(null, activity, activity.getPackageName() + ".fileprovider", apkFile);

            activity.runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        Intent install = new Intent(Intent.ACTION_VIEW);
                        install.setDataAndType(contentUri, "application/vnd.android.package-archive");
                        install.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        activity.startActivity(install);
                        emitProgress(activity, "apk", "installing", apkFile.length(), apkFile.length(), 100, "",
                            "Android package installer opened.");
                    } catch (Throwable err) {
                        emitProgress(activity, "apk", "error", 0L, 0L, 0, "",
                            "Could not launch Android installer: " + err.getMessage());
                    }
                }
            });
            res.put("ok", true);
            res.put("message", "Opening Android package installer…");
            return res.toString();
        } catch (Throwable err) {
            try {
                res.put("ok", false);
                res.put("message", "Install failed: " + err.getMessage());
            } catch (Throwable ignored) {}
            return res.toString();
        }
    }

    public static String startSelfUpdate(
        final Activity activity,
        final String url,
        final String rawMode,
        final String rawExpectedSha,
        final String versionLabel,
        final int targetBuild
    ) {
        JSONObject res = new JSONObject();
        try {
            if (activity == null) {
                res.put("ok", false);
                res.put("message", "No Android activity.");
                return res.toString();
            }
            final String mode = "ota".equalsIgnoreCase(rawMode) ? "ota" : "apk";
            if (!isAllowedReleaseUrl(url)) {
                res.put("ok", false);
                res.put("message", "Blocked update URL: only HTTPS GitHub release URLs are permitted.");
                return res.toString();
            }
            if (!DOWNLOAD_IN_PROGRESS.compareAndSet(false, true)) {
                res.put("ok", false);
                res.put("message", "An update download is already running.");
                return res.toString();
            }

            final String expectedSha = rawExpectedSha != null ? rawExpectedSha.trim().toLowerCase(Locale.US) : "";
            final String safeVersion = versionLabel != null ? versionLabel.trim() : "";

            Thread worker = new Thread(new Runnable() {
                @Override
                public void run() {
                    try {
                        emitProgress(activity, mode, "starting", 0L, 0L, 0, safeVersion, "Connecting to GitHub Releases…");
                        File dir = "ota".equals(mode) ? getOtaDir(activity) : new File(activity.getCacheDir(), APK_DIR);
                        if (!dir.exists()) dir.mkdirs();
                        File tmpFile = new File(dir, "ota".equals(mode) ? OTA_TMP_FILE : APK_TMP_FILE);
                        File finalFile = new File(dir, "ota".equals(mode) ? OTA_INDEX_FILE : APK_FILE);
                        if (tmpFile.exists()) tmpFile.delete();

                        String computedSha = downloadVerified(activity, mode, safeVersion, url, tmpFile);
                        if (!expectedSha.isEmpty() && !computedSha.equalsIgnoreCase(expectedSha)) {
                            tmpFile.delete();
                            throw new SecurityException("SHA-256 checksum mismatch for downloaded release.");
                        }

                        if ("ota".equals(mode)) {
                            emitProgress(activity, mode, "verifying", tmpFile.length(), tmpFile.length(), 100, safeVersion, "Verifying Web OTA bundle…");
                            if (!hasValidOtaHeader(tmpFile)) {
                                tmpFile.delete();
                                throw new IllegalStateException("Downloaded file is not a valid HTML app bundle.");
                            }
                            synchronized (OTA_LOCK) {
                                if (finalFile.exists()) finalFile.delete();
                                if (!tmpFile.renameTo(finalFile)) {
                                    throw new IllegalStateException("Could not stage Web OTA file.");
                                }
                                JSONObject meta = new JSONObject();
                                meta.put("version", safeVersion);
                                meta.put("build", targetBuild);
                                meta.put("sha256", computedSha);
                                meta.put("apkVersionCode", getCurrentApkVersionCode(activity));
                                meta.put("confirmed", false);
                                meta.put("attempts", 0);
                                writeUtf8(new File(dir, OTA_META_FILE), meta.toString());
                            }
                            emitProgress(activity, mode, "ota-ready", finalFile.length(), finalFile.length(), 100, safeVersion,
                                "Instant Web Update ready! Tap Reload NOVA Now to switch to v" + safeVersion + ".");
                        } else {
                            emitProgress(activity, mode, "staging", tmpFile.length(), tmpFile.length(), 100, safeVersion, "Preparing Android installer…");
                            if (finalFile.exists()) finalFile.delete();
                            if (!tmpFile.renameTo(finalFile)) {
                                throw new IllegalStateException("Could not move APK into cache.");
                            }
                            installStagedApk(activity);
                        }
                    } catch (Throwable err) {
                        emitProgress(activity, mode, "error", 0L, 0L, 0, safeVersion,
                            err.getMessage() != null ? err.getMessage() : "Download failed.");
                    } finally {
                        DOWNLOAD_IN_PROGRESS.set(false);
                    }
                }
            }, "nova-self-updater");
            worker.start();

            res.put("ok", true);
            res.put("message", "Downloading " + ("ota".equals(mode) ? "Web OTA" : "APK") + " from GitHub…");
            return res.toString();
        } catch (Throwable err) {
            DOWNLOAD_IN_PROGRESS.set(false);
            try {
                res.put("ok", false);
                res.put("message", err.getMessage());
            } catch (Throwable ignored) {}
            return res.toString();
        }
    }

    private static String downloadVerified(
        Activity activity,
        String mode,
        String safeVersion,
        String startUrl,
        File destFile
    ) throws Exception {
        String currentUrl = startUrl;
        HttpURLConnection conn = null;
        for (int hops = 0; hops <= MAX_REDIRECTS; hops++) {
            if (!isAllowedReleaseUrl(currentUrl)) {
                throw new SecurityException("Blocked redirect outside allowed HTTPS GitHub hosts.");
            }
            conn = (HttpURLConnection) new URL(currentUrl).openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(30000);
            conn.setRequestProperty("User-Agent", "NOVA-Glasiar-Updater");
            int code = conn.getResponseCode();
            if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                String loc = conn.getHeaderField("Location");
                conn.disconnect();
                if (loc == null || loc.trim().isEmpty()) {
                    throw new IllegalStateException("Redirect without Location header.");
                }
                currentUrl = new URL(new URL(currentUrl), loc).toString();
                conn = null;
                continue;
            }
            if (code < 200 || code >= 300) {
                conn.disconnect();
                throw new IllegalStateException("GitHub responded HTTP " + code + ".");
            }
            break;
        }
        if (conn == null) throw new IllegalStateException("Too many HTTP redirects.");

        long totalBytes = conn.getContentLengthLong();
        if (totalBytes > MAX_DOWNLOAD_BYTES) {
            conn.disconnect();
            throw new IllegalStateException("Release file exceeds 96 MB safety cap.");
        }

        MessageDigest md = MessageDigest.getInstance("SHA-256");
        long received = 0L;
        long lastEmitMs = 0L;
        try (InputStream in = conn.getInputStream();
             FileOutputStream out = new FileOutputStream(destFile, false)) {
            byte[] buf = new byte[32768];
            int n;
            while ((n = in.read(buf)) != -1) {
                received += n;
                if (received > MAX_DOWNLOAD_BYTES) {
                    throw new IllegalStateException("Download exceeded 96 MB safety cap.");
                }
                md.update(buf, 0, n);
                out.write(buf, 0, n);
                long now = System.currentTimeMillis();
                if (now - lastEmitMs >= 200L) {
                    lastEmitMs = now;
                    int pct = totalBytes > 0L ? (int) Math.min(99L, (received * 100L) / totalBytes) : 0;
                    emitProgress(activity, mode, "downloading", received, Math.max(totalBytes, 0L), pct, safeVersion,
                        totalBytes > 0L
                            ? String.format(Locale.US, "Downloaded %.1f / %.1f MB (%d%%)", received / 1048576.0, totalBytes / 1048576.0, pct)
                            : String.format(Locale.US, "Downloaded %.1f MB…", received / 1048576.0));
                }
            }
            out.flush();
        } finally {
            conn.disconnect();
        }

        byte[] digest = md.digest();
        StringBuilder sb = new StringBuilder(digest.length * 2);
        for (int i = 0; i < digest.length; i++) {
            int v = digest[i] & 0xff;
            if (v < 16) sb.append('0');
            sb.append(Integer.toHexString(v));
        }
        return sb.toString();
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

    private static void emitProgress(
        final Activity activity,
        String mode,
        String stage,
        long receivedBytes,
        long totalBytes,
        int percent,
        String version,
        String message
    ) {
        try {
            JSONObject detail = new JSONObject();
            detail.put("mode", mode);
            detail.put("stage", stage);
            detail.put("receivedBytes", receivedBytes);
            detail.put("totalBytes", totalBytes);
            detail.put("percent", percent);
            detail.put("version", version != null ? version : "");
            detail.put("message", message != null ? message : "");
            final String js = "try{window.dispatchEvent(new CustomEvent('nova:native-update',{detail:"
                + detail.toString()
                + "}));}catch(e){}";
            activity.runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        View root = activity.getWindow() != null ? activity.getWindow().getDecorView() : null;
                        View found = findWebView(root);
                        if (found instanceof WebView) {
                            ((WebView) found).evaluateJavascript(js, (ValueCallback<String>) null);
                        }
                    } catch (Throwable ignored) {}
                }
            });
        } catch (Throwable ignored) {}
    }
}
