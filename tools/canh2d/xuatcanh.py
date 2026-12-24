"""Xuất mười cảnh nền phẳng (canhphang.js) ra assets/arena: <mã>.webp (ngang), <mã>-doc.webp (dọc), <mã>-nho.webp (ảnh nhỏ),
<mã>-xa.webp (chỉ trời và cảnh xa, mép dưới là đường chân trời; dùng trong trò chơi).
Chạy: python3 tools/canh2d/xuatcanh.py  (thêm chữ leo để chỉ xuất năm vùng trời của Leo đỉnh)"""
import io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright

GOC = pathlib.Path(__file__).resolve().parents[2]
CO = {"": (1920, 1080, "{}", 88), "-doc": (900, 1600, "{}", 86), "-xa": (1800, 640, "{chi:1,ty:1}", 86)}
with sync_playwright() as p:
    g = p.chromium.launch().new_page()
    g.set_content('<body style="margin:0"><div id="a"></div>')
    g.evaluate("window.L360={}")
    for f in ("js/core/ve2d.js", "js/core/ve2dao.js", "js/choi/hinh.js", "tools/canh2d/canhphang.js"):
        g.add_script_tag(path=str(GOC / f))
    tong = 0
    for k in ([] if "leo" in sys.argv else g.evaluate("CANHP.ds")):
        for d, (w, h, o, q) in CO.items():
            g.set_viewport_size({"width": w, "height": h})
            g.evaluate(f"a.innerHTML=CANHP('{k}',{w},{h},{o})")
            im = Image.open(io.BytesIO(g.screenshot())).convert("RGB")
            f = GOC / f"assets/arena/{k}{d}.webp"
            im.save(f, quality=q, method=6)
            tong += f.stat().st_size
            if not d:
                n = GOC / f"assets/arena/{k}-nho.webp"
                im.resize((480, 270), Image.LANCZOS).save(n, quality=86, method=6)
                tong += n.stat().st_size
    # Năm vùng trời của trò Leo đỉnh
    g.set_viewport_size({"width": 1200, "height": 1600})
    for i in range(5):
        g.evaluate(f"a.innerHTML=CANHL({i})")
        f = GOC / f"assets/choi/leo{i + 1}.webp"
        Image.open(io.BytesIO(g.screenshot())).convert("RGB").save(f, quality=84, method=6)
        tong += f.stat().st_size
    g.set_viewport_size({"width": 1100, "height": 1100})
    g.evaluate("a.innerHTML=CANHPHONG()")
    Image.open(io.BytesIO(g.screenshot())).convert("RGB").save(GOC / "assets/arena/phong.webp", quality=84, method=6)
    print("Xong,", tong // 1024, "KB")
