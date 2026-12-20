const CACHE_NAME = 'ludo-royale-shell-v24';
const CORE_ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './delete-account.html',
  './style.css',
  './dice-styles.css',
  './config.js',
  './storage.js',
  './assets.js',
  './audio.js',
  './native.js',
  './router.js',
  './dice-fx.js',
  './dice.js',
  './board.js',
  './lobby.js',
  './game.js',
  './firebase-sync.js',
  './manifest.webmanifest',
  './app-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.endsWith('firebase-applet-config.json')) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
