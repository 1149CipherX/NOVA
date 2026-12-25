package nova.sami.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.HashMap;
import java.util.Map;

/**
 * Foreground MediaPlayback service for NOVA YouTube / online audio streams so
 * music continues playing reliably when the WebView activity is minimized or
 * the screen turns off, with lock-screen MediaSession & notification controls.
 */
public final class NovaBgAudioService extends Service {
    private static final String CHANNEL_ID = "nova_bg_media";
    private static final int NOTIF_ID = 94125;

    private static final String ACTION_START = "nova.sami.app.BG_AUDIO_START";
    private static final String ACTION_TOGGLE = "nova.sami.app.BG_AUDIO_TOGGLE";
    private static final String ACTION_PREV = "nova.sami.app.BG_AUDIO_PREV";
    private static final String ACTION_NEXT = "nova.sami.app.BG_AUDIO_NEXT";
    private static final String ACTION_STOP = "nova.sami.app.BG_AUDIO_STOP";

    private static volatile boolean sActive = false;
    private static volatile boolean sPlaying = false;
    private static volatile boolean sBuffering = false;
    private static volatile String sVideoId = "";
    private static volatile String sUrl = "";
    private static volatile String sTitle = "NOVA Music";
    private static volatile String sArtist = "Background Audio";
    private static volatile String sError = "";
    private static volatile int sPosSec = 0;
    private static volatile int sDurSec = 0;
    private static volatile float sVolume = 0.85f;
    private static volatile String sPendingNav = "";
    private static volatile String sQueueJson = "[]";
    private static volatile int sQueueIndex = 0;

    private static volatile NovaBgAudioService sInstance = null;

    private MediaPlayer player = null;
    private MediaSession mediaSession = null;
    private AudioManager audioManager = null;
    private AudioFocusRequest focusRequest = null;
    private PowerManager.WakeLock wakeLock = null;
    private final Handler handler = new Handler(Looper.getMainLooper());

    private final Runnable progressTick = new Runnable() {
        @Override
        public void run() {
            try {
                if (player != null && sActive) {
                    if (player.isPlaying()) {
                        sPosSec = Math.max(0, player.getCurrentPosition() / 1000);
                        int d = player.getDuration();
                        if (d > 0) sDurSec = d / 1000;
                        sPlaying = true;
                        sBuffering = false;
                    }
                    updateSessionPlaybackState();
                }
            } catch (Throwable ignored) {}
            if (sActive) handler.postDelayed(this, 1000L);
        }
    };

    public static String handleCommandJson(Context ctx, String rawJson) {
        JSONObject out = new JSONObject();
        try {
            JSONObject cmd = new JSONObject(rawJson == null || rawJson.trim().isEmpty() ? "{}" : rawJson);
            String action = cmd.optString("action", "status").toLowerCase();

            if ("status".equals(action)) {
                return buildStatusJson(true);
            }

            if ("consume_nav".equals(action)) {
                String nav = sPendingNav;
                sPendingNav = "";
                out.put("ok", true);
                out.put("nav", nav);
                return out.toString();
            }

            if (ctx == null) {
                out.put("ok", false);
                out.put("error", "No application context");
                return out.toString();
            }

            if ("stop".equals(action)) {
                stopPlaybackStatic(ctx);
                return buildStatusJson(true);
            }

            if ("pause".equals(action)) {
                NovaBgAudioService inst = sInstance;
                if (inst != null) {
                    inst.pauseLocal();
                } else {
                    sPlaying = false;
                }
                return buildStatusJson(true);
            }

            if ("resume".equals(action)) {
                NovaBgAudioService inst = sInstance;
                if (inst != null && inst.player != null) {
                    inst.resumeLocal();
                } else if (sUrl != null && !sUrl.isEmpty()) {
                    startServiceWithIntent(ctx, sUrl, sVideoId, sTitle, sArtist, sPosSec, sVolume, sQueueJson, sQueueIndex);
                }
                return buildStatusJson(true);
            }

            if ("seek".equals(action)) {
                int sec = Math.max(0, cmd.optInt("posSec", 0));
                sPosSec = sec;
                NovaBgAudioService inst = sInstance;
                if (inst != null) inst.seekLocal(sec);
                return buildStatusJson(true);
            }

            if ("volume".equals(action)) {
                int v = Math.max(0, Math.min(100, cmd.optInt("volume", 80)));
                sVolume = v / 100.0f;
                NovaBgAudioService inst = sInstance;
                if (inst != null) inst.applyVolumeLocal();
                return buildStatusJson(true);
            }

            if ("update_queue".equals(action)) {
                if (cmd.has("queueJson")) sQueueJson = cmd.optString("queueJson", "[]");
                if (cmd.has("queueIndex")) sQueueIndex = Math.max(0, cmd.optInt("queueIndex", 0));
                return buildStatusJson(true);
            }

            if ("play".equals(action)) {
                String url = cmd.optString("url", "").trim();
                String videoId = cmd.optString("videoId", "").trim();
                String title = cmd.optString("title", "NOVA Music").trim();
                String artist = cmd.optString("artist", "Background Audio").trim();
                int startSec = Math.max(0, cmd.optInt("startSec", 0));
                int vol = Math.max(0, Math.min(100, cmd.optInt("volume", Math.round(sVolume * 100))));
                String queueJson = cmd.optString("queueJson", sQueueJson);
                int qIdx = Math.max(0, cmd.optInt("queueIndex", 0));
                if (url.isEmpty()) {
                    out.put("ok", false);
                    out.put("error", "Missing audio stream URL");
                    return out.toString();
                }
                startServiceWithIntent(ctx, url, videoId, title, artist, startSec, vol / 100.0f, queueJson, qIdx);
                return buildStatusJson(true);
            }
            return buildStatusJson(true);
        } catch (Throwable err) {
            try {
                out.put("ok", false);
                out.put("error", err.getMessage() != null ? err.getMessage() : "bg_audio failed");
            } catch (Throwable ignored) {}
            return out.toString();
        }
    }

    private static void startServiceWithIntent(
        Context ctx,
        String url,
        String videoId,
        String title,
        String artist,
        int startSec,
        float volume,
        String queueJson,
        int qIdx
    ) {
        sUrl = url;
        sVideoId = videoId;
        sTitle = title.isEmpty() ? "NOVA Music" : title;
        sArtist = artist.isEmpty() ? "Background Audio" : artist;
        sPosSec = Math.max(0, startSec);
        sVolume = volume;
        sError = "";
        sActive = true;
        sBuffering = true;
        if (queueJson != null && !queueJson.isEmpty()) sQueueJson = queueJson;
        sQueueIndex = qIdx;

        Intent i = new Intent(ctx, NovaBgAudioService.class);
        i.setAction(ACTION_START);
        if (Build.VERSION.SDK_INT >= 26) {
            ctx.startForegroundService(i);
        } else {
            ctx.startService(i);
        }
    }

    private static void stopPlaybackStatic(Context ctx) {
        sActive = false;
        sPlaying = false;
        sBuffering = false;
        sPosSec = 0;
        sDurSec = 0;
        sPendingNav = "";
        try {
            ctx.stopService(new Intent(ctx, NovaBgAudioService.class));
        } catch (Throwable ignored) {}
    }

    private static String buildStatusJson(boolean ok) {
        JSONObject out = new JSONObject();
        try {
            out.put("ok", ok);
            out.put("active", sActive);
            out.put("playing", sPlaying);
            out.put("buffering", sBuffering);
            out.put("videoId", sVideoId);
            out.put("title", sTitle);
            out.put("artist", sArtist);
            out.put("posSec", sPosSec);
            out.put("durSec", sDurSec);
            out.put("error", sError);
            out.put("pendingNav", sPendingNav);
        } catch (Throwable ignored) {}
        return out.toString();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        sInstance = this;
        ensureNotificationChannel();
        audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "nova:bg_audio");
                wakeLock.setReferenceCounted(false);
            }
        } catch (Throwable ignored) {}
        initMediaSession();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : ACTION_START;
        enterForegroundSafe();

        if (ACTION_STOP.equals(action)) {
            sPendingNav = "stop";
            sActive = false;
            sPlaying = false;
            stopSelf();
            return START_NOT_STICKY;
        }
        if (ACTION_TOGGLE.equals(action)) {
            if (sPlaying) {
                pauseLocal();
            } else {
                resumeLocal();
            }
            return START_STICKY;
        }
        if (ACTION_PREV.equals(action)) {
            sPendingNav = "prev";
            stepQueueNative(-1);
            return START_STICKY;
        }
        if (ACTION_NEXT.equals(action)) {
            sPendingNav = "next";
            stepQueueNative(1);
            return START_STICKY;
        }

        if (sUrl != null && !sUrl.isEmpty()) {
            prepareAndPlay(sUrl, sPosSec);
        }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacks(progressTick);
        releasePlayer();
        abandonFocus();
        try {
            if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        } catch (Throwable ignored) {}
        try {
            if (mediaSession != null) {
                mediaSession.setActive(false);
                mediaSession.release();
                mediaSession = null;
            }
        } catch (Throwable ignored) {}
        sInstance = null;
        super.onDestroy();
    }

    private void ensureNotificationChannel() {
        if (Build.VERSION.SDK_INT < 26) return;
        try {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            if (nm.getNotificationChannel(CHANNEL_ID) == null) {
                NotificationChannel ch = new NotificationChannel(
                    CHANNEL_ID,
                    "NOVA Background Audio",
                    NotificationManager.IMPORTANCE_LOW
                );
                ch.setDescription("Keeps YouTube & music streams playing smoothly when minimized");
                ch.setShowBadge(false);
                nm.createNotificationChannel(ch);
            }
        } catch (Throwable ignored) {}
    }

    private void initMediaSession() {
        try {
            mediaSession = new MediaSession(this, "NovaBgAudio");
            mediaSession.setCallback(new MediaSession.Callback() {
                @Override public void onPlay() { resumeLocal(); }
                @Override public void onPause() { pauseLocal(); }
                @Override public void onSkipToNext() { sPendingNav = "next"; stepQueueNative(1); }
                @Override public void onSkipToPrevious() { sPendingNav = "prev"; stepQueueNative(-1); }
                @Override public void onStop() { sPendingNav = "stop"; stopSelf(); }
                @Override public void onSeekTo(long posMs) { seekLocal((int) (posMs / 1000L)); }
            });
            mediaSession.setActive(true);
        } catch (Throwable ignored) {}
    }

    private void updateSessionPlaybackState() {
        if (mediaSession == null) return;
        try {
            MediaMetadata.Builder mb = new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, sTitle)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, sArtist);
            if (sDurSec > 0) mb.putLong(MediaMetadata.METADATA_KEY_DURATION, sDurSec * 1000L);
            mediaSession.setMetadata(mb.build());

            int state = sBuffering
                ? PlaybackState.STATE_BUFFERING
                : (sPlaying ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED);
            long actions = PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE
                | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT
                | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_SEEK_TO | PlaybackState.ACTION_STOP;
            mediaSession.setPlaybackState(
                new PlaybackState.Builder()
                    .setActions(actions)
                    .setState(state, sPosSec * 1000L, sPlaying ? 1.0f : 0.0f)
                    .build()
            );
        } catch (Throwable ignored) {}
    }

    private Notification buildNotification() {
        Intent openIntent = getPackageManager().getLaunchIntentForPackage(getPackageName());
        if (openIntent == null) {
            openIntent = new Intent();
            openIntent.setClassName(getPackageName(), "nova.sami.app.MainActivity");
        }
        openIntent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentPi = PendingIntent.getActivity(
            this, 10, openIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        PendingIntent prevPi = actionPendingIntent(ACTION_PREV, 11);
        PendingIntent togglePi = actionPendingIntent(ACTION_TOGGLE, 12);
        PendingIntent nextPi = actionPendingIntent(ACTION_NEXT, 13);
        PendingIntent stopPi = actionPendingIntent(ACTION_STOP, 14);

        Notification.Builder nb = Build.VERSION.SDK_INT >= 26
            ? new Notification.Builder(this, CHANNEL_ID)
            : new Notification.Builder(this);

        nb.setSmallIcon(android.R.drawable.ic_media_play)
            .setContentTitle(sTitle)
            .setContentText(sArtist)
            .setContentIntent(contentPi)
            .setOngoing(sPlaying)
            .setOnlyAlertOnce(true)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .addAction(new Notification.Action.Builder(android.R.drawable.ic_media_previous, "Prev", prevPi).build())
            .addAction(new Notification.Action.Builder(
                sPlaying ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play,
                sPlaying ? "Pause" : "Play",
                togglePi
            ).build())
            .addAction(new Notification.Action.Builder(android.R.drawable.ic_media_next, "Next", nextPi).build())
            .addAction(new Notification.Action.Builder(android.R.drawable.ic_menu_close_clear_cancel, "Stop", stopPi).build());

        if (mediaSession != null) {
            nb.setStyle(new Notification.MediaStyle()
                .setMediaSession(mediaSession.getSessionToken())
                .setShowActionsInCompactView(0, 1, 2));
        }
        return nb.build();
    }

    private PendingIntent actionPendingIntent(String action, int reqCode) {
        Intent i = new Intent(this, NovaBgAudioService.class);
        i.setAction(action);
        return PendingIntent.getService(
            this, reqCode, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private void enterForegroundSafe() {
        Notification notif = buildNotification();
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                startForeground(NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            } else {
                startForeground(NOTIF_ID, notif);
            }
        } catch (Throwable ignored) {
            try {
                startForeground(NOTIF_ID, notif);
            } catch (Throwable ignored2) {}
        }
    }

    private void refreshNotification() {
        try {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null && sActive) nm.notify(NOTIF_ID, buildNotification());
        } catch (Throwable ignored) {}
    }

    private void requestFocus() {
        if (audioManager == null) return;
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                AudioAttributes attrs = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build();
                focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                    .setAudioAttributes(attrs)
                    .setWillPauseWhenDucked(false)
                    .build();
                audioManager.requestAudioFocus(focusRequest);
            }
        } catch (Throwable ignored) {}
    }

    private void abandonFocus() {
        if (audioManager == null) return;
        try {
            if (Build.VERSION.SDK_INT >= 26 && focusRequest != null) {
                audioManager.abandonAudioFocusRequest(focusRequest);
                focusRequest = null;
            }
        } catch (Throwable ignored) {}
    }

    private void releasePlayer() {
        if (player != null) {
            try { player.stop(); } catch (Throwable ignored) {}
            try { player.reset(); } catch (Throwable ignored) {}
            try { player.release(); } catch (Throwable ignored) {}
            player = null;
        }
    }

    private void prepareAndPlay(final String url, final int startSec) {
        handler.removeCallbacks(progressTick);
        releasePlayer();
        sError = "";
        sBuffering = true;
        sActive = true;
        requestFocus();
        try {
            if (wakeLock != null && !wakeLock.isHeld()) wakeLock.acquire(4L * 60L * 60L * 1000L);
        } catch (Throwable ignored) {}

        try {
            final MediaPlayer mp = new MediaPlayer();
            player = mp;
            mp.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .build());
            mp.setWakeMode(getApplicationContext(), PowerManager.PARTIAL_WAKE_LOCK);
            Map<String, String> headers = new HashMap<String, String>();
            headers.put("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36");
            headers.put("Accept", "*/*");
            mp.setDataSource(getApplicationContext(), android.net.Uri.parse(url), headers);
            mp.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
                @Override
                public void onPrepared(MediaPlayer readyMp) {
                    if (readyMp != player) return;
                    try {
                        readyMp.setVolume(sVolume, sVolume);
                        if (startSec > 0) readyMp.seekTo(startSec * 1000);
                        int dur = readyMp.getDuration();
                        if (dur > 0) sDurSec = dur / 1000;
                        readyMp.start();
                        sBuffering = false;
                        sPlaying = true;
                        updateSessionPlaybackState();
                        refreshNotification();
                        handler.removeCallbacks(progressTick);
                        handler.postDelayed(progressTick, 900L);
                    } catch (Throwable err) {
                        sError = err.getMessage() != null ? err.getMessage() : "Playback start error";
                        sPlaying = false;
                        sBuffering = false;
                    }
                }
            });
            mp.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                @Override
                public void onCompletion(MediaPlayer doneMp) {
                    if (doneMp != player) return;
                    sPlaying = false;
                    sPendingNav = "ended";
                    stepQueueNative(1);
                }
            });
            mp.setOnErrorListener(new MediaPlayer.OnErrorListener() {
                @Override
                public boolean onError(MediaPlayer errMp, int what, int extra) {
                    if (errMp != player) return true;
                    sPlaying = false;
                    sBuffering = false;
                    sError = "Native stream error (" + what + ")";
                    refreshNotification();
                    return true;
                }
            });
            mp.prepareAsync();
            updateSessionPlaybackState();
            refreshNotification();
        } catch (Throwable err) {
            sBuffering = false;
            sPlaying = false;
            sError = err.getMessage() != null ? err.getMessage() : "Stream setup error";
            refreshNotification();
        }
    }

    private void pauseLocal() {
        sPlaying = false;
        try {
            if (player != null && player.isPlaying()) {
                sPosSec = Math.max(0, player.getCurrentPosition() / 1000);
                player.pause();
            }
        } catch (Throwable ignored) {}
        updateSessionPlaybackState();
        refreshNotification();
    }

    private void resumeLocal() {
        if (player == null) {
            if (sUrl != null && !sUrl.isEmpty()) prepareAndPlay(sUrl, sPosSec);
            return;
        }
        try {
            requestFocus();
            player.setVolume(sVolume, sVolume);
            player.start();
            sPlaying = true;
            updateSessionPlaybackState();
            refreshNotification();
            handler.removeCallbacks(progressTick);
            handler.postDelayed(progressTick, 900L);
        } catch (Throwable ignored) {}
    }

    private void seekLocal(int sec) {
        sPosSec = Math.max(0, sec);
        try {
            if (player != null) player.seekTo(sPosSec * 1000);
        } catch (Throwable ignored) {}
        updateSessionPlaybackState();
    }

    private void applyVolumeLocal() {
        try {
            if (player != null) player.setVolume(sVolume, sVolume);
        } catch (Throwable ignored) {}
    }

    /** Advances to next/prev queued YouTube videoId asynchronously natively while screen/app is minimized. */
    private void stepQueueNative(final int delta) {
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    JSONArray q = new JSONArray(sQueueJson == null ? "[]" : sQueueJson);
                    if (q.length() == 0) {
                        pauseLocal();
                        return;
                    }
                    int nextIdx = (sQueueIndex + delta + q.length()) % q.length();
                    JSONObject item = q.optJSONObject(nextIdx);
                    if (item == null) return;
                    final String vid = item.optString("id", "").trim();
                    final String nextTitle = item.optString("title", "NOVA Music").trim();
                    final String nextAuthor = item.optString("author", "YouTube Audio").trim();
                    if (vid.isEmpty()) return;
                    String resolvedJson = NovaYtSearchHelper.searchYouTube(
                        "https://www.youtube.com/watch?v=" + vid,
                        "arroxy_resolve"
                    );
                    JSONObject res = new JSONObject(resolvedJson);
                    JSONArray streams = res.optJSONArray("streams");
                    String chosenUrl = "";
                    if (streams != null) {
                        for (int i = 0; i < streams.length(); i++) {
                            JSONObject s = streams.optJSONObject(i);
                            if (s != null && "audio".equals(s.optString("kind")) && !s.optString("url", "").isEmpty()) {
                                chosenUrl = s.optString("url");
                                break;
                            }
                        }
                        if (chosenUrl.isEmpty() && streams.length() > 0) {
                            chosenUrl = streams.optJSONObject(0).optString("url", "");
                        }
                    }
                    if (!chosenUrl.isEmpty()) {
                        sQueueIndex = nextIdx;
                        sVideoId = vid;
                        sUrl = chosenUrl;
                        sTitle = nextTitle;
                        sArtist = nextAuthor;
                        sPosSec = 0;
                        handler.post(new Runnable() {
                            @Override
                            public void run() {
                                if (sActive) prepareAndPlay(sUrl, 0);
                            }
                        });
                    }
                } catch (Throwable ignored) {}
            }
        }).start();
    }
}
