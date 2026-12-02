#!/usr/bin/env python3
"""Profile pictures for the example people: src/avatars/*.png (1024 px) -> img/av-*.webp (168 px).
Pool person i (see POOL in app.src.js; even = woman, odd = man) gets img/av-<i>.webp; the two inviters get av-dani and av-lucia."""
import os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]   # w6 is Lucía
M = [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]   # m4 is Dani
def put(src, name):
    im = Image.open(os.path.join(ROOT, 'src/avatars', src + '.png')).convert('RGB')
    w, h = im.size; s = int(w * 0.9); x = (w - s) // 2          # a slightly tighter crop reads better in a small circle
    im = im.crop((x, 0, x + s, s)).resize((168, 168), Image.LANCZOS)
    out = os.path.join(ROOT, 'img', 'av-%s.webp' % name); im.save(out, 'WEBP', quality=80, method=6); return os.path.getsize(out)
total = 0
for i in range(40): total += put(('w%d' % W[i // 2]) if i % 2 == 0 else ('m%d' % M[i // 2]), str(i))
total += put('m4', 'dani') + put('w6', 'lucia')
print('42 avatars, %.0f KB in total' % (total / 1024))
