package nova.sami.app;

import android.app.PendingIntent;
import android.app.Service;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;
import androidx.media.app.NotificationCompat.MediaStyle;
import android.support.v4.media.MediaMetadataCompat;
import android.support.v4.media.session.MediaSessionCompat;
import android.support.v4.media.session.PlaybackStateCompat;

public class BackgroundPlaybackService extends Service {
    private static final int NOTIFICATION_ID = 81150;
    private static final String CHANNEL_ID = "nova_media";
    private static final String ACTION_PREFIX = "nova.sami.app.MEDIA_NOTIFICATION.";
    private MediaSessionCompat mediaSession;
    private PowerManager.WakeLock playbackWakeLock;

    @Override public void onCreate() {
        super.onCreate();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(CHANNEL_ID, "NOVA media playback",
                    NotificationManager.IMPORTANCE_LOW);
            channel.setDescription("Playback controls for NOVA media");
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) manager.createNotificationChannel(channel);
        }
        PowerManager powerManager = (PowerManager) getSystemService(POWER_SERVICE);
        if (powerManager != null) {
            playbackWakeLock = powerManager.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "NOVA:media-playback");
            playbackWakeLock.setReferenceCounted(false);
        }
        mediaSession = new MediaSessionCompat(this, "NOVA media playback");
        mediaSession.setFlags(MediaSessionCompat.FLAG_HANDLES_MEDIA_BUTTONS
                | MediaSessionCompat.FLAG_HANDLES_TRANSPORT_CONTROLS);
        mediaSession.setCallback(new MediaSessionCompat.Callback() {
            @Override public void onPlay() { MainActivity.dispatchMediaNotificationAction(BackgroundPlaybackService.this, "play"); }
            @Override public void onPause() { MainActivity.dispatchMediaNotificationAction(BackgroundPlaybackService.this, "pause"); }
            @Override public void onSkipToPrevious() { MainActivity.dispatchMediaNotificationAction(BackgroundPlaybackService.this, "previous"); }
            @Override public void onSkipToNext() { MainActivity.dispatchMediaNotificationAction(BackgroundPlaybackService.this, "next"); }
            @Override public void onStop() { MainActivity.dispatchMediaNotificationAction(BackgroundPlaybackService.this, "stop"); }
        });
        mediaSession.setActive(true);
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        String title = intent == null ? "NOVA media" : intent.getStringExtra("title");
        String subtitle = intent == null ? "Playback active" : intent.getStringExtra("subtitle");
        boolean playing = intent != null && intent.getBooleanExtra("isPlaying", false);
        if (title == null) title = "NOVA media";
        if (subtitle == null) subtitle = "Playback active";
        if (playbackWakeLock != null) {
            if (playing && !playbackWakeLock.isHeld()) playbackWakeLock.acquire();
            else if (!playing && playbackWakeLock.isHeld()) playbackWakeLock.release();
        }

        long actions = PlaybackStateCompat.ACTION_PLAY | PlaybackStateCompat.ACTION_PAUSE
                | PlaybackStateCompat.ACTION_PLAY_PAUSE | PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS
                | PlaybackStateCompat.ACTION_SKIP_TO_NEXT | PlaybackStateCompat.ACTION_STOP;
        mediaSession.setMetadata(new MediaMetadataCompat.Builder()
                .putString(MediaMetadataCompat.METADATA_KEY_TITLE, title)
                .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, subtitle)
                .build());
        mediaSession.setPlaybackState(new PlaybackStateCompat.Builder()
                .setActions(actions)
                .setState(playing ? PlaybackStateCompat.STATE_PLAYING : PlaybackStateCompat.STATE_PAUSED,
                        PlaybackStateCompat.PLAYBACK_POSITION_UNKNOWN, playing ? 1.0f : 0.0f)
                .build());

        Intent open = new Intent(this, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(this, NOTIFICATION_ID, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        mediaSession.setSessionActivity(contentIntent);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_notification)
                .setContentTitle(title)
                .setContentText(subtitle)
                .setContentIntent(contentIntent)
                .setCategory(NotificationCompat.CATEGORY_TRANSPORT)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .addAction(action(android.R.drawable.ic_media_previous, "Previous", "previous", NOTIFICATION_ID + 1))
                .addAction(action(playing ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play,
                        playing ? "Pause" : "Play", playing ? "pause" : "play", NOTIFICATION_ID + 2))
                .addAction(action(android.R.drawable.ic_media_next, "Next", "next", NOTIFICATION_ID + 3))
                .addAction(action(android.R.drawable.ic_menu_close_clear_cancel, "Stop", "stop", NOTIFICATION_ID + 4))
                .setStyle(new MediaStyle().setMediaSession(mediaSession.getSessionToken())
                        .setShowActionsInCompactView(0, 1, 2));

        startForeground(NOTIFICATION_ID, builder.build());
        return START_STICKY;
    }

    private NotificationCompat.Action action(int icon, String title, String command, int requestCode) {
        Intent intent = new Intent(this, MediaNotificationActionReceiver.class);
        intent.setAction(ACTION_PREFIX + command);
        intent.putExtra(MediaNotificationActionReceiver.EXTRA_ACTION, command);
        PendingIntent pendingIntent = PendingIntent.getBroadcast(this, requestCode, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new NotificationCompat.Action(icon, title, pendingIntent);
    }

    @Override public void onDestroy() {
        if (playbackWakeLock != null && playbackWakeLock.isHeld()) playbackWakeLock.release();
        if (mediaSession != null) {
            mediaSession.setActive(false);
            mediaSession.release();
            mediaSession = null;
        }
        stopForeground(STOP_FOREGROUND_REMOVE);
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent intent) { return null; }
}
