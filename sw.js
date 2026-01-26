const CACHE_NAME = 'neon-pong-v1';
const ASSETS = [
    './',
    './index.html',
    './manifest.json'
    // './icon.png' - Add this back once you upload an icon.png file!
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request).then(response => response || fetch(event.request))
    );
});
