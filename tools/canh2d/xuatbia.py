"""Xuất ảnh bìa các chế độ, trò chơi (bia.js) ra assets/arena/bia-<mã>.webp và nhóm nhân vật nền trong suốt assets/arena/nhom.webp.
Chạy: python3 tools/canh2d/xuatbia.py [mã…]"""
import base64, functools, http.server, io, pathlib, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright

GOC = pathlib.Path(__file__).resolve().parents[2]


class Im(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


sv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Im, directory=str(GOC)))
threading.Thread(target=sv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    g = p.chromium.launch().new_page(device_scale_factor=2)
    g.on("pageerror", lambda e: print("LỖI", e))
    g.route("**/js/config.js*", lambda r: r.fulfill(body="window.L360_CONFIG={}", content_type="text/javascript"))
    g.goto(f"http://127.0.0.1:{sv.server_port}/arenachoi.html")
    g.wait_for_timeout(600)
    g.evaluate("navigator.serviceWorker&&navigator.serviceWorker.getRegistrations().then(l=>l.forEach(x=>x.unregister()))")
    for f in ("canhphang.js", "bia.js"):
        g.add_script_tag(path=str(GOC / "tools/canh2d" / f))
    for k in sys.argv[1:] or [*g.evaluate("BIA.ds"), "nhom"]:
        d = g.evaluate("async(k)=>{await BIA(k);return document.getElementById('bia').toDataURL('image/png')}", k)
        im = Image.open(io.BytesIO(base64.b64decode(d.split(",")[1])))
        if k == "nhom":
            im = im.crop(im.getbbox())
            im.thumbnail((900, 900), Image.LANCZOS)
            im.save(GOC / "assets/arena/nhom.webp", quality=88, method=6)
        else:
            im.convert("RGB").resize((832, 608), Image.LANCZOS).save(GOC / f"assets/arena/bia-{k}.webp", quality=86, method=6)
        print(k)
