package nova.sami.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;

public final class AudioFocusManager implements AudioManager.OnAudioFocusChangeListener {
    private static volatile AudioFocusManager instance;
    private final Context appContext;
    private final AudioManager audioManager;
    private AudioFocusRequest focusRequest;
    private boolean requestActive;
    private boolean ownsFocus;
    private boolean resumeAfterGain;

    private AudioFocusManager(Context context) {
        appContext = context.getApplicationContext();
        audioManager = (AudioManager) appContext.getSystemService(Context.AUDIO_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                    .setAudioAttributes(new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                            .build())
                    .setAcceptsDelayedFocusGain(true)
                    .setWillPauseWhenDucked(true)
                    .setOnAudioFocusChangeListener(this, new Handler(Looper.getMainLooper()))
                    .build();
        }
    }

    public static AudioFocusManager getInstance(Context context) {
        AudioFocusManager local = instance;
        if (local == null) {
            synchronized (AudioFocusManager.class) {
                local = instance;
                if (local == null) instance = local = new AudioFocusManager(context);
            }
        }
        return local;
    }

    public synchronized boolean requestAudioFocus() {
        if (audioManager == null) return false;
        if (ownsFocus) return true;
        if (requestActive) return false;
        int result;
        if (Build.VERSION.SDK_INT >= 26) {
            result = audioManager.requestAudioFocus(focusRequest);
        } else {
            result = audioManager.requestAudioFocus(this, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
        }
        if (result == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
            requestActive = true;
            ownsFocus = true;
            resumeAfterGain = false;
            return true;
        }
        if (Build.VERSION.SDK_INT >= 26 && result == AudioManager.AUDIOFOCUS_REQUEST_DELAYED) {
            requestActive = true;
            ownsFocus = false;
            resumeAfterGain = true;
        }
        return false;
    }

    public void abandonAudioFocus() {
        synchronized (this) {
            resumeAfterGain = false;
            if (!requestActive) return;
            requestActive = false;
            ownsFocus = false;
        }
        if (audioManager == null) return;
        if (Build.VERSION.SDK_INT >= 26) audioManager.abandonAudioFocusRequest(focusRequest);
        else audioManager.abandonAudioFocus(this);
    }

    @Override public void onAudioFocusChange(int focusChange) {
        if (focusChange == AudioManager.AUDIOFOCUS_GAIN) {
            boolean resume;
            synchronized (this) {
                ownsFocus = true;
                requestActive = true;
                resume = resumeAfterGain;
                resumeAfterGain = false;
            }
            if (resume) MainActivity.dispatchMediaNotificationAction(appContext, "focus_resume");
            return;
        }

        if (focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT
                || focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) {
            synchronized (this) {
                resumeAfterGain = true;
                ownsFocus = false;
            }
            MainActivity.dispatchMediaNotificationAction(appContext, "focus_pause");
            return;
        }

        if (focusChange == AudioManager.AUDIOFOCUS_LOSS) {
            synchronized (this) {
                requestActive = false;
                ownsFocus = false;
                resumeAfterGain = false;
            }
            MainActivity.dispatchMediaNotificationAction(appContext, "focus_pause");
        }
    }
}
