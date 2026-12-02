/* CREW service worker: network first, cache as a fallback, same-origin GET only. */
const C = 'crew-v3-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== C) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  const key = r.mode === 'navigate' ? u.pathname : r;
  e.respondWith((async () => {
    const cache = await caches.open(C);
    try { const res = await fetch(r); if (res && res.status === 200) cache.put(key, res.clone()).catch(() => {}); return res; }
    catch (err) { const hit = await cache.match(key); if (hit) return hit; throw err; }
  })());
});
