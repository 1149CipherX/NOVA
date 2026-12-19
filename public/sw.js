// NOVA Service Worker — App-Shell Offline Cache, Closed-app Notifications & Click Deep-Linking
const SW_VERSION = 'nova-sw-v11.54';
const CACHE_NAME = 'nova-app-shell-v11.54';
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
  { title: 'A quick knowledge boost?', body: 'Open today’s science fact, vocabulary pick, and world-map pin.', module: 'inspire', target: 'daily' },
  { title: 'A small step still counts', body: 'Take one focused three-minute step, then decide what comes next.', module: 'inspire', target: 'daily' },
  { title: 'Python practice break', body: 'Try one short coding challenge in Python Lab.', module: 'pythonlab', target: '' },
  { title: 'Quick Quiz challenge', body: 'Warm up with five randomized questions in Quick Quiz.', module: 'quickquiz', target: '' },
  { title: 'Flashcards are ready', body: 'Review the cards due today while the material is fresh.', module: 'review', target: '' },
  { title: 'Brain teaser break', body: 'Solve a riddle or chess puzzle in Brain Teasers.', module: 'brainteasers', target: '' },
  { title: 'Keep your study rhythm', body: 'Check in with NOVA and choose one useful next action.', module: 'home', target: '' },
  { title: 'Learn something unexpected', body: 'Explore a new fact or a daily discovery in Inspire.', module: 'inspire', target: 'daily' },
  { title: 'One-minute recall', body: 'Use a short review session to strengthen what you learned.', module: 'review', target: '' },
  { title: 'Ready for a coding sprint?', body: 'Open Python Lab and work through one bite-sized exercise.', module: 'pythonlab', target: '' },
  { title: 'Test what you remember', body: 'A quick quiz can reveal what is ready for another review.', module: 'quickquiz', target: '' },
  { title: 'Take a focused break', body: 'Give your brain a short puzzle, then return refreshed.', module: 'brainteasers', target: '' },
];

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = (event.notification && event.notification.data) || {};
  const moduleId = String(data.module || data.moduleId || 'home').replace(/[^a-zA-Z0-9_-]/g, '') || 'home';
  const target = data.target ? `/${encodeURIComponent(String(data.target))}` : '';
  let destination = new URL(`./#${moduleId}${target}`, self.location.href);

  if (typeof data.route === 'string' && data.route.startsWith('#') && !data.route.includes('\n')) {
    destination.hash = data.route.slice(1);
  } else if (typeof data.url === 'string') {
    try {
      const candidate = new URL(data.url, self.location.href);
      if (candidate.origin === self.location.origin && candidate.pathname.startsWith(new URL('./', self.location.href).pathname)) {
        destination = candidate;
      }
    } catch { /* retain module/target fallback */ }
  }

  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clientsList) {
      if (new URL(client.url).origin !== self.location.origin) continue;
      if ('focus' in client) await client.focus();
      const clientBase = String(client.url || '').split('#')[0];
      const destBase = destination.href.split('#')[0];
      if (clientBase === destBase) {
        client.postMessage({ type: 'nova-sw-open-target', module: moduleId, target: data.target || '', route: destination.hash });
        return;
      }
      if ('navigate' in client) {
        try {
          await client.navigate(destination.href);
          return;
        } catch { /* fall back to the app's route event */ }
      }
      client.postMessage({ type: 'nova-sw-open-target', module: moduleId, target: data.target || '', route: destination.hash });
      return;
    }
    if (self.clients.openWindow) await self.clients.openWindow(destination.href);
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
  if (msg.type === 'SCHEDULE_RECAPS' && Array.isArray(msg.items)) {
    if (!('TimestampTrigger' in self)) return;
    event.waitUntil((async () => {
      try {
        const existing = await self.registration.getNotifications({ includeTriggered: true });
        for (const n of existing) if (n.tag && n.tag.startsWith('nova-recap-')) n.close();
        for (const item of msg.items) {
          if (!item || typeof item.atMs !== 'number' || item.atMs <= Date.now()) continue;
          await self.registration.showNotification(String(item.title || 'Your NOVA listening recap'), {
            body: String(item.body || 'Open NOVA Media Player → Recaps.'),
            tag: String(item.tag || `nova-recap-${item.atMs}`),
            showTrigger: new self.TimestampTrigger(item.atMs),
            data: { module: 'media', target: 'recaps' },
          }).catch(() => undefined);
        }
      } catch { /* scheduled notifications are not available on every Android/WebView build */ }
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
      const sorted = msg.items
        .filter(item => item && typeof item.atMs === 'number' && item.atMs > Date.now())
        .sort((a, b) => a.atMs - b.atMs);
      let lastScheduledAt = 0;
      for (const item of sorted) {
        if (lastScheduledAt > 0 && item.atMs - lastScheduledAt < 20 * 60 * 1000) continue;
        lastScheduledAt = item.atMs;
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
