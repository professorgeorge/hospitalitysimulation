const CACHE_NAME = 'invisible-hotel-v1';
const ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './src/css/styles.css',
    './src/js/utils/db.js',
    './src/js/state.js',
    './src/js/systems/staff.js',
    './src/js/systems/guests.js',
    './src/js/systems/reputation.js',
    './src/js/systems/events.js',
    './src/js/ui/inbox.js',
    './src/js/ui/dashboard.js',
    './src/js/ui/decisions.js',
    './src/js/main.js'
];

self.addEventListener('install', e => {
    e.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
    );
});

self.addEventListener('fetch', e => {
    e.respondWith(
        caches.match(e.request).then(response => response || fetch(e.request))
    );
});
