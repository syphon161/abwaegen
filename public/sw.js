const CACHE = 'abwaegen-v2';
const ASSETS = [
  '/',
  '/brief/',
  '/wahlen/',
  '/parteien/',
  '/argumente/',
  '/wahlkompass/',
  '/charta/',
  '/methodik/',
  '/quellen/',
  '/korrekturen/',
  '/neutralitaet/',
  '/datenschutz/',
  '/impressum/',
  '/barrierefreiheit/',
  '/ki-transparenz/',
  '/en/',
  '/en/brief/',
  '/en/elections/',
  '/en/parties/',
  '/en/arguments/',
  '/en/compass/',
  '/offline.html',
  '/manifest.webmanifest',
  '/icons/icon.svg',
  '/assets/waage.svg',
  '/robots.txt'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached || caches.match('/offline.html'));
      return cached || fetchPromise;
    })
  );
});
