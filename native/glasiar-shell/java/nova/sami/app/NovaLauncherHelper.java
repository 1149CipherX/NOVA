package nova.sami.app;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.widget.Toast;

import java.util.Locale;

/**
 * Native helpers for NOVA's Glasiar release:
 *  - event-driven launcher icons: Crystal emblem (0, default), 16 mascot emotion
 *    icons (1..16) and the Chrome star emblem (17), each backed by an
 *    activity-alias (MainActivityNova / MainActivityEmo1..16 / MainActivityChrome)
 *  - offline Lingua pronunciation through Android's system TextToSpeech engine
 *    (downloadable system voice data, no bundled audio clips)
 */
public final class NovaLauncherHelper {
    private static final int EMOJI_COUNT = 16;
    private static final int CHROME_INDEX = 17;
    private static final int NSTAR_INDEX = 18;
    private static final int STATE_IDLE = 0;
    private static final int STATE_INITIALIZING = 1;
    private static final int STATE_READY = 2;
    private static final int STATE_FAILED = 3;

    private static TextToSpeech tts;
    private static int ttsState = STATE_IDLE;
    private static float ttsRate = 0.88f;
    private static String pendingText;
    private static String pendingLang;

    private NovaLauncherHelper() {}

    private static String aliasClassFor(String pkg, int idx) {
        if (idx == 0) return pkg + ".MainActivityNova";
        if (idx == CHROME_INDEX) return pkg + ".MainActivityChrome";
        if (idx == NSTAR_INDEX) return pkg + ".MainActivityNStar";
        return pkg + ".MainActivityEmo" + idx;
    }

    /**
     * Enables exactly one launcher alias: 0 = Crystal emblem (default), 1..16 = upright
     * mascot emotion icons, 17 = Chrome star emblem, 18 = Neon Crystal N-Star emblem.
     * Out-of-range values fall back to 0. Safe to call from any thread.
     */
    public static void applyLauncherIcon(final Activity activity, final int index) {
        if (activity == null) return;
        final int idx = (index >= 0 && index <= NSTAR_INDEX) ? index : 0;
        Runnable work = new Runnable() {
            @Override
            public void run() {
                try {
                    PackageManager pm = activity.getPackageManager();
                    String pkg = activity.getPackageName();
                    for (int i = 0; i <= NSTAR_INDEX; i++) {
                        ComponentName cn = new ComponentName(pkg, aliasClassFor(pkg, i));
                        int wanted = (i == idx)
                            ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                            : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
                        try {
                            int current = pm.getComponentEnabledSetting(cn);
                            if (current != wanted) {
                                pm.setComponentEnabledSetting(cn, wanted, PackageManager.DONT_KILL_APP);
                            }
                        } catch (Throwable ignored) { /* alias missing on some OEM builds */ }
                    }
                } catch (Throwable ignored) { /* never crash the app for icon changes */ }
            }
        };
        try {
            activity.runOnUiThread(work);
        } catch (Throwable ignored) {
            try { work.run(); } catch (Throwable ignored2) {}
        }
    }

    /** Opens Android's Text-to-speech settings / voice-data installer. */
    public static void openTtsInstaller(final Activity activity) {
        if (activity == null) return;
        Runnable work = new Runnable() {
            @Override
            public void run() {
                String[] actions = new String[] {
                    "com.android.settings.TTS_SETTINGS",
                    "android.speech.tts.engine.INSTALL_TTS_DATA",
                    "android.speech.tts.engine.CHECK_TTS_DATA",
                    "com.android.settings.text_to_speech_settings",
                    "android.settings.SETTINGS",
                    "android.settings.ACCESSIBILITY_SETTINGS"
                };
                for (int i = 0; i < actions.length; i++) {
                    try {
                        Intent intent = new Intent(actions[i]);
                        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        if (intent.resolveActivity(activity.getPackageManager()) != null) {
                            activity.startActivity(intent);
                            return;
                        }
                    } catch (Throwable ignored) { /* try next candidate */ }
                }
                // Last resort: still try the generic TTS action even if resolveActivity returned null.
                try {
                    Intent intent = new Intent("com.android.settings.TTS_SETTINGS");
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(intent);
                    return;
                } catch (Throwable ignored) {}
                try {
                    Intent intent = new Intent("android.speech.tts.engine.INSTALL_TTS_DATA");
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(intent);
                    return;
                } catch (Throwable ignored) {}
                try {
                    Toast.makeText(activity.getApplicationContext(),
                        "Open Settings > Accessibility > Text-to-speech output > Install voice data.",
                        Toast.LENGTH_LONG).show();
                } catch (Throwable ignored) {}
            }
        };
        try {
            activity.runOnUiThread(work);
        } catch (Throwable ignored) {}
    }

    private static void ensureTts(final Activity activity) {
        if (ttsState == STATE_INITIALIZING || ttsState == STATE_READY) return;
        if (activity == null) {
            ttsState = STATE_FAILED;
            return;
        }
        ttsState = STATE_INITIALIZING;
        final Context app = activity.getApplicationContext();
        Runnable init = new Runnable() {
            @Override
            public void run() {
                try {
                    tts = new TextToSpeech(app, new TextToSpeech.OnInitListener() {
                        @Override
                        public void onInit(int status) {
                            if (status == TextToSpeech.SUCCESS && tts != null) {
                                ttsState = STATE_READY;
                                try {
                                    tts.setSpeechRate(ttsRate);
                                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                                        @Override public void onStart(String utteranceId) {}
                                        @Override public void onDone(String utteranceId) {}
                                        @Override public void onError(String utteranceId) {}
                                    });
                                } catch (Throwable ignored) {}
                                String text = pendingText;
                                String lang = pendingLang;
                                pendingText = null;
                                pendingLang = null;
                                if (text != null) speakNow(activity, text, lang);
                            } else {
                                ttsState = STATE_FAILED;
                                pendingText = null;
                                pendingLang = null;
                                try {
                                    Toast.makeText(app,
                                        "No offline TTS engine found. Install Google Speech Synthesis or another Android TTS engine, then download voice data.",
                                        Toast.LENGTH_LONG).show();
                                } catch (Throwable ignored) {}
                            }
                        }
                    });
                } catch (Throwable t) {
                    ttsState = STATE_FAILED;
                }
            }
        };
        try {
            activity.runOnUiThread(init);
        } catch (Throwable ignored) {
            init.run();
        }
    }

    private static Locale langToLocale(String lang) {
        if (lang == null) return null;
        String clean = lang.trim().replace('_', '-');
        if (clean.isEmpty()) return null;
        String[] parts = clean.split("-");
        if (parts.length >= 2 && parts[1].length() == 2) {
            return new Locale(parts[0], parts[1].toUpperCase(Locale.US));
        }
        return new Locale(parts[0]);
    }

    private static void toastUi(Activity activity, String msg) {
        try {
            Context ctx = activity != null ? activity.getApplicationContext() : null;
            if (ctx != null) Toast.makeText(ctx, msg, Toast.LENGTH_LONG).show();
        } catch (Throwable ignored) {}
    }

    private static void speakNow(final Activity activity, final String text, final String lang) {
        if (tts == null || ttsState != STATE_READY) return;
        try { tts.stop(); } catch (Throwable ignored) {}
        try {
            tts.setSpeechRate(ttsRate);
            Locale locale = langToLocale(lang);
            if (locale != null) {
                int avail = tts.setLanguage(locale);
                if (avail == TextToSpeech.LANG_MISSING_DATA || avail == TextToSpeech.LANG_NOT_SUPPORTED) {
                    int baseAvail = tts.setLanguage(new Locale(locale.getLanguage()));
                    if (baseAvail == TextToSpeech.LANG_MISSING_DATA || baseAvail == TextToSpeech.LANG_NOT_SUPPORTED) {
                        toastUi(activity, "Offline voice data for " + lang + " is not installed. Tap Install voice data to download it.");
                        return;
                    }
                }
            }
            Bundle params = new Bundle();
            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1.0f);
            int result = tts.speak(text, TextToSpeech.QUEUE_FLUSH, params, "nova_lingua_" + System.currentTimeMillis());
            if (result != TextToSpeech.SUCCESS) {
                toastUi(activity, "Voice pack unavailable. Install TTS voice data in Android Settings.");
            }
        } catch (Throwable t) {
            toastUi(activity, "Speech engine unavailable. Install TTS voice data in Android Settings.");
        }
    }

    /** Speaks text using Android's offline system TextToSpeech engine. Returns false if text is empty/unusable. */
    public static boolean speakText(final Activity activity, final String text, final String lang, final float rate) {
        if (text == null || text.trim().isEmpty()) return false;
        ttsRate = (rate > 0.25f && rate < 2.0f) ? rate : 0.88f;
        if (ttsState == STATE_IDLE || ttsState == STATE_FAILED) {
            ttsState = STATE_IDLE;
            try { if (tts != null) { tts.shutdown(); } } catch (Throwable ignored) {}
            tts = null;
            pendingText = text;
            pendingLang = lang;
            ensureTts(activity);
            return true;
        }
        if (ttsState == STATE_INITIALIZING) {
            pendingText = text;
            pendingLang = lang;
            return true;
        }
        try {
            activity.runOnUiThread(new Runnable() {
                @Override public void run() { speakNow(activity, text, lang); }
            });
        } catch (Throwable ignored) {
            speakNow(activity, text, lang);
        }
        return true;
    }

    public static void stopSpeaking(final Activity activity) {
        try {
            if (activity != null) {
                activity.runOnUiThread(new Runnable() {
                    @Override public void run() {
                        try { if (tts != null) tts.stop(); } catch (Throwable ignored) {}
                    }
                });
            } else if (tts != null) {
                tts.stop();
            }
        } catch (Throwable ignored) {}
    }

    /** Returns idle | initializing | ready | failed — lets Lingua display live engine status. */
    public static String getTtsState() {
        switch (ttsState) {
            case STATE_INITIALIZING: return "initializing";
            case STATE_READY: return "ready";
            case STATE_FAILED: return "failed";
            default: return "idle";
        }
    }

    /** Returns the active engine package when initialized, otherwise an empty string. */
    public static String getTtsEngine() {
        try {
            if (tts != null) {
                String engine = tts.getDefaultEngine();
                return engine == null ? "" : engine;
            }
        } catch (Throwable ignored) {}
        return "";
    }
}
