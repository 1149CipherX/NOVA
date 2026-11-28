// NOVA Service Worker — Closed-app Notification Triggers, Periodic Sync & Click Deep-Linking
const SW_VERSION = 'nova-sw-v11.50';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

const SMART_SW_MESSAGES = [
  { title: 'Wanna learn new things?', body: 'Discover today’s surprising science fact, vocab word & world map pin in NOVA.', module: 'inspire', target: 'daily' },
  { title: 'Want motivation?', body: 'One honest small step beats waiting for inspiration. Read today’s note.', module: 'inspire', target: 'daily' },
  { title: 'Want to practice Python?', body: 'Open Python Lab offline — solve one 3-minute coding challenge now.', module: 'pythonlab', target: '' },
  { title: 'Quick Quiz brain warmup?', body: 'Test 5 randomized MCQs in 60 seconds and keep your streak glowing.', module: 'quickquiz', target: '' },
  { title: 'Flashcards waiting in Review', body: 'Clear your due spaced-repetition cards while memory is crisp.', module: 'review', target: '' },
  { title: 'Riddle & Chess break?', body: 'Crack one fresh brain teaser or mate-in-2 puzzle in NOVA.', module: 'brainteasers', target: '' },
];

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = (event.notification && event.notification.data) || {};
  const mod = data.module || 'home';
  const target = data.target ? `/${encodeURIComponent(data.target)}` : '';
  const url = `./#${mod}${target}`;

  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clientsList) {
      if ('focus' in client) {
        await client.focus();
        client.postMessage({ type: 'nova-sw-open-target', module: mod, target: data.target || '' });
        return;
      }
    }
    if (self.clients.openWindow) {
      await self.clients.openWindow(url);
    }
  })());
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag !== 'nova-smart-nudges') return;
  event.waitUntil((async () => {
    try {
      const idx = Math.floor(Date.now() / 3600000) % SMART_SW_MESSAGES.length;
      const pick = SMART_SW_MESSAGES[idx];
      await self.registration.showNotification(pick.title, {
        body: pick.body,
        tag: `nova-periodic-${idx}`,
        renotify: true,
        data: { module: pick.module, target: pick.target },
      });
    } catch { /* ignore when notifications ungranted */ }
  })());
});

self.addEventListener('message', (event) => {
  const msg = event.data;
  if (!msg || msg.type !== 'SCHEDULE_SMART_NUDGES' || !Array.isArray(msg.items)) return;
  if (!('TimestampTrigger' in self)) return;
  event.waitUntil((async () => {
    try {
      const existing = await self.registration.getNotifications({ includeTriggered: true });
      for (const n of existing) {
        if (n.tag && n.tag.startsWith('nova-smart-')) n.close();
      }
      for (const item of msg.items) {
        if (!item || typeof item.atMs !== 'number' || item.atMs <= Date.now()) continue;
        await self.registration.showNotification(String(item.title || 'NOVA Study Reminder'), {
          body: String(item.body || 'Tap to open NOVA offline.'),
          tag: String(item.tag || `nova-smart-${item.atMs}`),
          // @ts-ignore TimestampTrigger where supported
          showTrigger: new self.TimestampTrigger(item.atMs),
          data: { module: item.moduleId || 'home', target: item.target || '' },
        }).catch(() => undefined);
      }
    } catch { /* ignore trigger errors */ }
  })());
});

void SW_VERSION;
