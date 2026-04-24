/* Birds Scorecard — Service Worker
 * Strategy: cache-first for app shell, stale-while-revalidate for Google Fonts.
 * Bump CACHE_VERSION to force clients to pick up new assets.
 */
const CACHE_VERSION = 'v1.0.1';
const APP_CACHE = `birds-app-${CACHE_VERSION}`;
const FONT_CACHE = `birds-fonts-${CACHE_VERSION}`;

// Core files that make up the app shell. Using relative paths so it works on
// GitHub Pages project sites (where the app lives at /<repo>/).
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './images/birds-bg.jpg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-180.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512-maskable.png',
  './icons/favicon.ico',
  './icons/favicon-32.png'
];

// Install: pre-cache the app shell.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

// Activate: clean up old caches.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((k) => k !== APP_CACHE && k !== FONT_CACHE)
        .map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

// Fetch: cache-first for shell, stale-while-revalidate for Google Fonts,
// pass-through for anything else.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Google Fonts (CSS + woff2 files)
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(staleWhileRevalidate(req, FONT_CACHE));
    return;
  }

  // Same-origin: cache-first
  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirst(req, APP_CACHE));
    return;
  }

  // Other cross-origin: network, fall back to cache if we happen to have it.
  event.respondWith(
    fetch(req).catch(() => caches.match(req))
  );
});

async function cacheFirst(req, cacheName) {
  const cached = await caches.match(req);
  if (cached) return cached;
  try {
    const fresh = await fetch(req);
    // Only cache successful basic/opaque responses
    if (fresh && (fresh.ok || fresh.type === 'opaque')) {
      const cache = await caches.open(cacheName);
      cache.put(req, fresh.clone());
    }
    return fresh;
  } catch (err) {
    // Offline fallback: serve index for navigation requests
    if (req.mode === 'navigate') {
      const shell = await caches.match('./index.html');
      if (shell) return shell;
    }
    throw err;
  }
}

async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);
  const networkPromise = fetch(req)
    .then((res) => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    })
    .catch(() => cached);
  return cached || networkPromise;
}

// Allow pages to trigger an immediate update
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
