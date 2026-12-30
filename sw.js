/* Запас — service worker: офлайн-кэш страницы приложения.
   Положите этот файл рядом с zapas.html на любом хостинге. */
const CACHE = 'zapas-v13';

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    try { await c.add(new Request(self.registration.scope, { cache: 'reload' })); } catch (_) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cached = await caches.match(e.request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const res = await fetch(e.request);
      if (res && res.ok && new URL(e.request.url).origin === self.location.origin) {
        const c = await caches.open(CACHE);
        c.put(e.request, res.clone()).catch(() => {});
      }
      return res;
    } catch (_) {
      const scope = await caches.match(self.registration.scope);
      if (scope) return scope;
      return Response.error();
    }
  })());
});
