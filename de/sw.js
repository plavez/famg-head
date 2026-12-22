// Ratlos offline: alle Dateien beim Installieren cachen.
// Erst Netz (frische Version), höchstens 2,5 s — sonst aus dem Cache.
const CACHE = 'ratlos-v4';
const WORDS = ['tiere', 'essen', 'filme', 'berufe', 'pantomime', 'sport', 'orte', 'promis',
  'social', 'memes', 'gaming', 'musik', 'jugendsprache', 'party', 'schule', 'sprueche'];
const FILES = [
  './',
  './index.html',
  './main.js',
  './theme.css',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-180.png',
  './icons/icon-512.png',
  '../css/style.css',
  '../js/app.js',
  '../js/deck.js',
  '../js/tilt.js',
  '../js/topics.js',
  '../js/storage.js',
  '../js/sound.js',
  '../js/haptics.js',
  '../js/motion-permission.js',
  '../js/editions/de.js',
  '../data/de/topics.js',
  ...WORDS.map((w) => `../data/de/words/${w}.js`),
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ratlos-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const network = fetch(e.request);
  const fromCache = () => caches.match(e.request, { ignoreSearch: true });
  const timeout = new Promise((resolve) =>
    setTimeout(() => fromCache().then((hit) => hit && resolve(hit)), 2500),
  );
  e.respondWith(
    Promise.race([network.catch(() => fromCache()), timeout]).then((res) => res || fetch(e.request)),
  );
  e.waitUntil(
    network
      .then((res) => {
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
      })
      .catch(() => {}),
  );
});
