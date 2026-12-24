// Работа без сети: сначала пробуем сеть, при обрыве берём сохранённую копию.
const CACHE = 'track-v1';
const FILES = [
  './',
  'manifest.webmanifest',
  'img/favicon.png',
  'img/icon-192.png',
  'img/icon-512.png',
  'img/jar.webp',
  'img/lid-berry.webp',
  'img/lid-clay.webp',
  'img/lid-fog.webp',
  'img/lid-forest.webp',
  'img/lid-garden.webp',
  'img/lid-nature.webp',
  'img/lid-olive.webp',
  'img/lid-powder.webp',
  'img/lid-provence.webp',
  'img/lid-sea.webp',
  'img/lid-system.webp',
  'img/stars-berry.webp',
  'img/stars-clay.webp',
  'img/stars-fog.webp',
  'img/stars-forest.webp',
  'img/stars-garden.webp',
  'img/stars-nature.webp',
  'img/stars-olive.webp',
  'img/stars-powder.webp',
  'img/stars-provence.webp',
  'img/stars-sea.webp',
  'img/stars-soft.webp',
  'img/stars-system.webp',
  'img/touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('track-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })
      .then(hit => hit || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())))
  );
});
