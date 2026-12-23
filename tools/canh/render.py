"""Chụp cảnh 3D của các chủ đề thành ảnh nền. Cần máy chủ tĩnh ở cổng 8391: python3 tools/canh/render.py [tên cảnh…]"""
import sys, io, base64
from PIL import Image
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.on('pageerror', lambda e: print('LỖI', e))
    g.goto('http://localhost:8391/tools/canh/canh.html')
    for k in sys.argv[1:] or g.evaluate('ks'):
        for ten, w, h, d in ((k, 1920, 1080, 0), (k + '-doc', 900, 1600, 1)):
            g.evaluate('([k,w,h,d])=>ve(k,w,h,d)', [k, w * 1, h * 1, d])
            im = Image.open(io.BytesIO(base64.b64decode(g.evaluate("document.getElementById('c').toDataURL('image/png').split(',')[1]")))).convert('RGB')
            im.save(f'assets/arena/{ten}.webp', quality=80, method=6)
            if not d: im.resize((480, 270)).save(f'assets/arena/{k}-nho.webp', quality=78)
    b.close()
