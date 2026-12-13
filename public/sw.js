// NOVA Service Worker — App-Shell Offline Cache, Closed-app Notifications & Click Deep-Linking
const SW_VERSION = 'nova-sw-v11.51';
const CACHE_NAME = 'nova-app-shell-v11.51';
const APP_SHELL_ASSETS = ['./', './index.html'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      for (const asset of APP_SHELL_ASSETS) {
        try {
          const req = new Request(asset, { cache: 'reload' });
          const res = await fetch(req);
          if (res.ok && res.type === 'basic') {
            await cache.put(asset, res.clone());
          }
        } catch { /* ignore individual asset failure during install */ }
      }
    } catch { /* caches unavailable */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(k => (k.startsWith('nova-app-shell-') || k.startsWith('nova-sw-')) && k !== CACHE_NAME)
          .map(k => caches.delete(k)),
      );
    } catch { /* ignore cache pruning error */ }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Never intercept cross-origin APIs/embeds, non-HTTP schemes, SW itself, or Glasiar SAF /media/ streams
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js') || url.pathname === '/sw.js' || url.pathname.startsWith('/media/')) return;

  // Navigation requests (reopening NOVA offline or on slow lie-fi):
  // Network-first with a fast 2.2s timeout race falling back to cached app-shell
  if (request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME).catch(() => null);
      const cachedShell = async () => {
        if (cache) {
          const hit = (await cache.match(request)) || (await cache.match('./index.html')) || (await cache.match('./'));
          if (hit) return hit;
        }
        return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
      };
      const netPromise = fetch(request).then(netRes => {
        if (netRes && netRes.ok && netRes.type === 'basic' && cache) {
          void cache.put('./index.html', netRes.clone()).catch(() => undefined);
          void cache.put(request, netRes.clone()).catch(() => undefined);
        }
        return netRes;
      });
      try {
        const raceTimeout = new Promise((_, reject) => setTimeout(() => reject(new Error('nav-timeout')), 2200));
        return await Promise.race([netPromise, raceTimeout]);
      } catch {
        // Keep background cache update running if network finishes later
        void netPromise.catch(() => undefined);
        return cachedShell();
      }
    })());
    return;
  }

  // Same-origin static assets: cache-first / stale-while-revalidate for fast offline load
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME).catch(() => null);
    const cached = cache ? await cache.match(request) : null;
    if (cached) {
      event.waitUntil((async () => {
        try {
          const fresh = await fetch(request);
          if (fresh && fresh.ok && fresh.type === 'basic' && cache) {
            await cache.put(request, fresh.clone());
          }
        } catch { /* stay cleanly on cached asset while offline */ }
      })());
      return cached;
    }
    try {
      const netRes = await fetch(request);
      if (netRes && netRes.ok && netRes.type === 'basic' && cache) {
        void cache.put(request, netRes.clone()).catch(() => undefined);
      }
      return netRes;
    } catch {
      return Response.error();
    }
  })());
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
  if (!msg) return;
  if (msg.type === 'SKIP_WAITING') {
    void self.skipWaiting();
    return;
  }
  if (msg.type === 'GET_SW_STATUS' && event.ports && event.ports[0]) {
    event.waitUntil((async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        const keys = await cache.keys();
        event.ports[0].postMessage({ version: SW_VERSION, cacheName: CACHE_NAME, cachedAssets: keys.length });
      } catch {
        event.ports[0].postMessage({ version: SW_VERSION, cacheName: CACHE_NAME, cachedAssets: 0 });
      }
    })());
    return;
  }
  if (msg.type !== 'SCHEDULE_SMART_NUDGES' || !Array.isArray(msg.items)) return;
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
