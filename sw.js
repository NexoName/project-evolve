// Service worker: precache the app shell and the whole story for offline use.
// Bump APP_VERSION when a cached file changes. The new worker waits until the player taps Reload.

const APP_VERSION = '1.0.2';
const CACHE = 'evolve-v' + APP_VERSION;

const SHELL = [
  './',
  './index.html',
  './offline.html',
  './manifest.webmanifest',
  './css/tokens.css',
  './css/base.css',
  './css/components.css',
  './css/screens.css',
  './js/main.js',
  './js/router.js',
  './js/store.js',
  './js/save.js',
  './js/rules.js',
  './js/engine.js',
  './js/content.js',
  './js/icons.js',
  './js/ui.js',
  './js/strings.js',
  './js/widgets.js',
  './js/screens/register.js',
  './js/screens/onboarding.js',
  './js/screens/today.js',
  './js/screens/story.js',
  './js/screens/chapter.js',
  './js/screens/task.js',
  './js/screens/reflection.js',
  './js/screens/reward.js',
  './js/screens/profile.js',
  './js/screens/settings.js',
  './content/manifest.json',
  './content/bonus-tasks.json',
  './content/stories/open-at-seven/story.json',
  './content/stories/open-at-seven/tasks.json',
  './content/stories/open-at-seven/chapter-01.json',
  './content/stories/open-at-seven/chapter-02.json',
  './content/stories/open-at-seven/chapter-03.json',
  './content/stories/open-at-seven/chapter-04.json',
  './content/stories/open-at-seven/chapter-05.json',
  './content/stories/open-at-seven/chapter-06.json',
  './content/stories/open-at-seven/chapter-07.json',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function isContent(url) {
  return url.pathname.includes('/content/');
}

async function putInCache(request, response) {
  if (!response || !response.ok) return;
  try {
    const cache = await caches.open(CACHE);
    await cache.put(request, response);
  } catch (err) {
    // Cache quota or opaque response: ignore.
  }
}

async function handleNavigation(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match('./index.html');
  if (cached) return cached;
  try {
    return await fetch(request);
  } catch (err) {
    const offline = await cache.match('./offline.html');
    return offline || new Response('You are offline.', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) {
    // Refresh in the background for the next visit.
    fetch(request).then((response) => putInCache(request, response)).catch(() => {});
    return cached;
  }
  try {
    const response = await fetch(request);
    putInCache(request, response.clone());
    return response;
  } catch (err) {
    const fallback = await cache.match('./offline.html');
    return fallback || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      putInCache(request, response.clone());
      return response;
    })
    .catch(() => null);
  if (cached) {
    network.catch(() => {});
    return cached;
  }
  const response = await network;
  if (response) return response;
  return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }
  if (isContent(url)) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }
  event.respondWith(cacheFirst(request));
});
