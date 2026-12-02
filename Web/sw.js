const CACHE_NAME = 'fruit-pop-shell-v13';
const SHELL = [
  './', './index.html', './styles.css', './fruit-config.js', './app-version.js', './game.js', './firebase-config.js', './firebase-leaderboard.js', './pwa.js',
  './manifest.webmanifest', './assets/pwa-icon.svg', './assets/menu-background.png',
  './assets/bg-music-license.txt', './assets/bgm-basic.mp3', './assets/bgm-switch.mp3'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match('./index.html'))));
});
