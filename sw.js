const CACHE = 'history-sim-2.0.1';
const ROOT = new URL('./', self.location.href).href;
const FILES = ['index.html', 'interface.css', 'interface.js', 'save-system.js',
  'manifest.webmanifest', 'icon.svg', 'tang-palace.svg'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(file =>
    new Request(ROOT + file, {cache: 'reload'})))));
});
self.addEventListener('message', event => {
  if (event.data === 'ACTIVATE') self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('history-sim-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(ROOT)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.open(CACHE).then(cache => cache.match(ROOT + 'index.html'))));
  } else if (FILES.some(file => request.url === ROOT + file)) {
    event.respondWith(fetch(request).catch(() => caches.open(CACHE).then(cache => cache.match(request))));
  }
});
