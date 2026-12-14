package nova.sami.app;

import android.content.Context;
import android.content.Intent;
import androidx.core.content.ContextCompat;

public final class BackgroundPlay {
    private BackgroundPlay() { }

    public static void update(Context context, String title, String subtitle, boolean playing) {
        Intent service = new Intent(context, BackgroundPlaybackService.class)
                .putExtra("title", title)
                .putExtra("subtitle", subtitle)
                .putExtra("isPlaying", playing);
        ContextCompat.startForegroundService(context, service);
    }

    public static void stop(Context context) {
        AudioFocusManager.getInstance(context).abandonAudioFocus();
        context.stopService(new Intent(context, BackgroundPlaybackService.class));
    }
}
