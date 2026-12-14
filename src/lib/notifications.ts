/**
 * Tracks notifications NOVA has actually posted to the Android/Web shade so
 * they can be dismissed when the app closes. Scheduled reminders are *not*
 * touched here — only alerts already delivered while the app was running.
 */
const posted = new Set<Notification>();
let hooked = false;

function hookLifecycle(): void {
  if (hooked || typeof window === 'undefined') return;
  hooked = true;
  const flush = () => dismissPostedNotifications();
  window.addEventListener('pagehide', flush);
  window.addEventListener('beforeunload', flush);
}

/** Remember a delivered notification and close it when the app is closed. */
export function trackNotification(notification: Notification | null | undefined): void {
  if (!notification) return;
  hookLifecycle();
  posted.add(notification);
  const drop = () => { posted.delete(notification); };
  try { notification.addEventListener('close', drop); } catch { /* older WebView */ }
}

/** Close every notification NOVA posted during this session. */
export function dismissPostedNotifications(): void {
  for (const n of posted) {
    try { n.close(); } catch { /* already dismissed */ }
  }
  posted.clear();
  try {
    const w = window as unknown as {
      Android?: { clearMediaNotification?: () => void; clearNotifications?: () => void };
      NovaMediaBridge?: { updateNotification?: (p: unknown) => void };
    };
    w.NovaMediaBridge?.updateNotification?.({ state: 'stopped' });
    w.Android?.clearNotifications?.();
  } catch { /* bridge optional */ }
}
