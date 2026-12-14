# Native background playback

These three Java classes are the native patch recovered from the `manus` artifact
(`NOVA_11.50.993_Glasiar_background_playback.apk`). They are compiled into the APK
shell and are what make NOVA's existing WebView media bridge survive screen-off and
notification-shade control.

## Classes

- `BackgroundPlaybackService` — foreground service with an ongoing media notification,
  `MediaSessionCompat` transport controls, Previous / Play-Pause / Next / Stop actions,
  a partial wake lock while playing, and `START_STICKY` restart behaviour.
- `AudioFocusManager` — requests `AUDIOFOCUS_GAIN`, pauses on transient loss/duck, and
  resumes only when focus returns after a delayed/transient grant.
- `BackgroundPlay` — small helper used by `MainActivity` to start/update/stop the service.

## Shell integration

The APK shell already provides:

- `MainActivity$AndroidBridge.showMediaNotification(String json)` and
  `clearMediaNotification()`
- `MainActivity.dispatchMediaNotificationAction(Context, String)` which forwards actions
  to `window.__novaMediaNotificationAction(action)` and queues a pending action in
  `nova_media_controls` shared preferences for cold starts
- `MediaNotificationActionReceiver`
- manifest registration of the service and receiver, plus
  `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, `POST_NOTIFICATIONS`,
  and `WAKE_LOCK`

The web bundle side is already implemented in `src/lib/mediaPlayer.tsx`:
`syncMediaSessionControls()` registers the handler and sends the JSON payload to
`Android.showMediaNotification`; `clearMediaSessionControls()` calls
`Android.clearMediaNotification`.

## Hybrid packaging note

The shipped `11.50.997` APK was assembled by taking the native `classes.dex`,
`resources.arsc`, manifest and `res/` entries from the background-playback APK, then
restoring the current web bundle (`assets/index.html`), `assets/sw.js`, and the 512 px
`res/kt.png` launcher icon. The manifest was patched to the new version and
`allowBackup=false`, then the APK was aligned and signed v2+v3 with `nova-release.jks`.
