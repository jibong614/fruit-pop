const CACHE_NAME = 'fruit-pop-shell-v126';
const SHELL = [
  './assets/seasons/ribbon.png', './assets/seasons/magnet.png',
  './', './index.html', './styles.css', './fruit-config.js', './season-config.js', './app-version.js', './game.js', './firebase-config.js', './firebase-leaderboard.js', './pwa.js',
  './manifest.webmanifest', './assets/pwa-icon.svg', './assets/menu-background.png', './assets/skin-preview-basic.svg', './assets/skin-preview-switch.svg',
  './assets/evolution_ring_BC.svg', './assets/drop-cloud.svg', './assets/skins/switch/bubble.png', './assets/skins/switch/growth-arrow.png',
  './assets/fruits/Apple.svg', './assets/fruits/Cherry.svg', './assets/fruits/Peach.svg', './assets/fruits/Strawberry.svg',
  './assets/fruits/Grapes.svg', './assets/fruits/Dekopon.svg', './assets/fruits/Persimmon.svg', './assets/fruits/Asian Pear.svg',
  './assets/fruits/Pineapple.svg', './assets/fruits/Melon.svg', './assets/fruits/Watermelon.svg',
  './assets/fruits/worried/Apple.svg', './assets/fruits/worried/Cherry.svg', './assets/fruits/worried/Peach.svg', './assets/fruits/worried/Strawberry.svg',
  './assets/fruits/worried/Grapes.svg', './assets/fruits/worried/Dekopon.svg', './assets/fruits/worried/Persimmon.svg', './assets/fruits/worried/Asian Pear.svg',
  './assets/fruits/worried/Pineapple.svg', './assets/fruits/worried/Melon.svg', './assets/fruits/worried/Watermelon.svg',
  './assets/fonts/DNFBitBitv2.otf', './assets/fonts/DNFBitBitv2-LICENSE.txt',
  './assets/bg-music-license.txt', './assets/bgm-basic.mp3', './assets/bgm-switch.mp3', './assets/fruit-launch-04.wav'
];

self.addEventListener('install', event => {
  const freshShell = SHELL.map(path => new Request(path, {cache: 'reload'}));
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(freshShell)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('fruit-pop-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const cacheFirst = /\.(?:png|jpe?g|gif|svg|webp|mp3|woff2?)$/i.test(url.pathname);
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (!cacheFirst) {
      try {
        const response = await fetch(request, {cache: 'no-cache'});
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      } catch {
        return cached || await caches.match('./index.html');
      }
    }
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    } catch {
      return caches.match('./index.html');
    }
  })());
});
