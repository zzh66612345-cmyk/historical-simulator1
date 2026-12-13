const CACHE = 'history-sim-2.3-warring-stage2-10-land';
const ROOT = new URL('./', self.location.href).href;
const FILES = ['index.html', 'interface.css', 'interface.js', 'save-system.js', 'resource-update.js',
  'manifest.webmanifest', 'icon.svg', 'tang-palace.svg', 'changan-626.webp',
  'historical-626.js', 'simulation-21.js', 'map-21.js', 'governance-21.js', 'controls-21.js',
  'state-22.js', 'history-22.js', 'works-22.js', 'court-22.js', 'interface-22.js',
  'court-ai-21.js', 'court-dialog-21.js', 'frontiers-211.js', 'atlas-ui-211.js', 'atlas-ui-211.css',
  'scenarios-23.js', 'world-23.js', 'atlas-23.js', 'assets/atlas-23/geography.js', 'assets/atlas-23/tgaz-639.js',
  'warring-map.js', 'warring-map.css', 'warring-map-view.js', 'assets/warring-361/prototype.js', 'assets/warring-361/atlas.js',
            'assets/warring-361/mesh.js', 'assets/warring-361/second.js',
            'assets/warring-361/relief.js', 'assets/warring-361/landscape.js',
  'assets/warring-361/national.js', 'assets/warring-361/frontiers.js', 'assets/warring-361/base.js', 'assets/warring-361/districts.js', 'assets/warring-361/shore.js',
  'assets/warring-361/hydrography.js', 'assets/warring-361/terrain.js', 'assets/warring-361/yanghua.js',
  'assets/atlas-211/data.js', 'assets/atlas-211/asia.webp', 'assets/atlas-211/overview.webp',
  'assets/fonts/MaShanZheng-Atlas.woff',
  ...['li-shimin', 'fang-xuanling', 'du-ruhui', 'wei-zheng', 'zhangsun-wuji', 'li-jing',
    'changsun-empress', 'li-yuan', 'young-prince', 'civil-officer', 'military-officer', 'court-lady']
    .map(name => 'assets/court-211/' + name + '.webp')];
const TILE = /^assets\/atlas-211\/r[0-8]-c(?:[0-9]|1[0-4])\.webp$/;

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
  } else if (TILE.test(request.url.slice(ROOT.length))) {
    event.respondWith(caches.open(CACHE).then(async cache => {
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const tile = await fetch(request);
        if (tile.ok) await cache.put(request, tile.clone()).catch(() => {});
        return tile;
      } catch {
        return new Response(null, {status: 404});
      }
    }));
  }
});
