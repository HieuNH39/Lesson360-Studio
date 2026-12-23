"""Chụp vật thể 3D nền trong suốt. Cần máy chủ tĩnh ở cổng 8391: python3 tools/canh/vatthe.py [tên…]"""
import sys, io, base64, json
from PIL import Image
from playwright.sync_api import sync_playwright
VAT = {'buc': (1500, 900, [26, 0, 1.6, 21, 0, -1.2], 1000), 'cong': (1200, 960, [30, 0, .8, 15, 0, .4], 560), 'nui': (1600, 1200, [34, 0, 5.4, 27, 0, 2.3], 1200), **{f'thuyen{i}': (1300, 620, [22, 1.2, 1.6, 25, .3, .5], 640) for i in range(6)}}
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.on('pageerror', lambda e: print('LỖI', e))
    g.goto('http://localhost:8391/tools/canh/vatthe.html'); g.evaluate('document.fonts.load(\'800 40px "Be Vietnam Pro"\')')
    def luu(ten, rong, cat=True):
        im = Image.open(io.BytesIO(base64.b64decode(g.evaluate("document.getElementById('c').toDataURL('image/png').split(',')[1]"))))
        bb = im.getbbox(); W, H = im.size
        if cat: im = im.crop(bb)
        im = im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS)
        im.save(f'assets/arena/{ten}.webp', quality=82, method=6); print(ten, im.size, bb)
        return bb, W, H
    for k in sys.argv[1:] or [*g.evaluate('ts'), *VAT]:
        if k in VAT:
            w, h, cam, r = VAT[k]
            d = g.evaluate('([k,w,h,c])=>vat(k,w,h,c)', [k, w, h, cam])
            (x0, y0, x1, y1), W, H = luu(k, r)
            if d: print(json.dumps([[round((x * W - x0) / (x1 - x0), 3), round((y * H - y0) / (y1 - y0), 3)] for x, y in d]))
        else:
            g.evaluate('k=>trum(k)', k); luu('trum-' + k, 520)
    b.close()
