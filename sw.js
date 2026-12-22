// Офлайн: при установке кэшируем все файлы игры.
// Сначала сеть (свежая версия) — без сети отдаём из кэша.
const CACHE = 'famg-v8';
const FILES = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/main.js',
  './js/editions/ru.js',
  './js/deck.js',
  './js/tilt.js',
  './js/topics.js',
  './js/storage.js',
  './js/sound.js',
  './js/haptics.js',
  './js/motion-permission.js',
  './data/topics.js',
  './data/words/animals.js',
  './data/words/food.js',
  './data/words/movies.js',
  './data/words/jobs.js',
  './data/words/act.js',
  './data/words/sport.js',
  './data/words/home.js',
  './data/words/places.js',
  './data/words/celebs.js',
  './data/words/holidays.js',
  './data/words/music.js',
  './data/words/series.js',
  './data/words/retro.js',
  './data/words/characters.js',
  './data/words/transport.js',
  './data/words/phrases.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-180.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('famg-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // Сначала сеть, но не дольше 2,5 с — на слабом интернете сразу берём из кэша.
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
