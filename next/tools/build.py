#!/usr/bin/env python3
"""Build step for CREW v3: inject the map mask and voice-note data into app.js, write icons, manifest and service worker."""
import json, os
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'src/app.src.js'), encoding='utf-8').read()
mask = json.load(open(os.path.join(ROOT, 'europe_mask.json')))
voice = {k: dict(json.load(open(os.path.join(ROOT, 'audio', f + '.json'))), src='audio/' + f + '.mp3') for k, f in (('dani', 'invite'), ('lucia', 'invite-lucia'))}
assert src.count('__MASK__') == 1 and src.count('__VOICE__') == 1
open(os.path.join(ROOT, 'app.js'), 'w', encoding='utf-8').write(src.replace('__MASK__', json.dumps(mask, separators=(',', ':'))).replace('__VOICE__', json.dumps(voice, separators=(',', ':'))))
def icon(size, pad=0.2, path=None):
    S = size * 4; im = Image.new('RGB', (S, S), (0, 0, 0)); d = ImageDraw.Draw(im)
    r = S * (1 - 2 * pad) * 0.30; cy = S / 2; cx1 = S / 2 - r * 0.52; cx2 = S / 2 + r * 0.52
    d.ellipse([cx2 - r, cy - r, cx2 + r, cy + r], fill=(255, 45, 120))
    w = max(2, int(S * 0.028)); d.ellipse([cx1 - r, cy - r, cx1 + r, cy + r], outline=(255, 255, 255), width=w)
    im.resize((size, size), Image.LANCZOS).save(path)
icon(192, 0.14, os.path.join(ROOT, 'img/icon-192.png')); icon(512, 0.14, os.path.join(ROOT, 'img/icon-512.png')); icon(512, 0.24, os.path.join(ROOT, 'img/icon-maskable.png')); icon(180, 0.14, os.path.join(ROOT, 'img/apple-touch-icon.png'))
json.dump({"name": "CREW", "short_name": "CREW", "description": "Find your concert crew.", "start_url": "./", "scope": "./", "display": "standalone", "orientation": "portrait", "background_color": "#000000", "theme_color": "#000000",
           "icons": [{"src": "img/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "img/icon-512.png", "sizes": "512x512", "type": "image/png"}, {"src": "img/icon-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]},
          open(os.path.join(ROOT, 'manifest.webmanifest'), 'w'), indent=1)
open(os.path.join(ROOT, 'sw.js'), 'w').write("""/* CREW service worker: network first, cache as a fallback, same-origin GET only. */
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
""")
open(os.path.join(ROOT, '.nojekyll'), 'w').close()
print('built app.js', os.path.getsize(os.path.join(ROOT, 'app.js')), 'bytes; styles', os.path.getsize(os.path.join(ROOT, 'styles.css')), '; html', os.path.getsize(os.path.join(ROOT, 'index.html')))
