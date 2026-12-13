const CACHE_NAME = 'maple-math-quest-v4';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=4',
  './manifest.webmanifest',
  './icon.svg',
  './src/app.js?v=4',
  './src/canvas-game.js',
  './src/curriculum.js',
  './src/game-engine.js',
  './src/confetti.js',
  './src/visuals.js',
  './src/audio.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        ASSETS.map((url) =>
          fetch(new Request(url, { cache: 'reload' }))
            .then((res) => (res.ok ? cache.put(url, res) : null))
            .catch(() => null)
        )
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first when online so GitHub Pages updates appear right away,
// with automatic offline cache fallback when there is no Wi-Fi.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
