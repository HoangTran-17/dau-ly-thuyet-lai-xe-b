const scope = new URL(self.registration.scope);
const cachePrefix = 'hoc-lai-xe-b:' + scope.pathname + ':';
const cacheName = cachePrefix + 'v1';
const page = new URL('index.html', scope).href;
const assets = ['manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png']
  .map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([page, ...assets].map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  url.search = '';
  if (request.mode === 'navigate' && (url.href === scope.href || url.href === page)) {
    event.respondWith(loadPage(request));
  } else if (assets.includes(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      return await cache.match(url.href) || fetch(request);
    })());
  }
});

async function loadPage(request) {
  const cache = await caches.open(cacheName);
  let response;
  try {
    response = await fetch(request);
  } catch (error) {
    const cached = await cache.match(page);
    if (cached) return cached;
    throw error;
  }
  if (response.ok) {
    // Keep the last good page even if refreshing the cache runs out of space.
    await cache.put(page, response.clone()).catch(() => {});
  } else if (response.status >= 500) {
    return await cache.match(page) || response;
  }
  return response;
}
