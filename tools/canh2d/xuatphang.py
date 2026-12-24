"""Xuất đạo cụ phẳng (vatphang.js) ra assets/arena/*.svg; in toạ độ đường mòn lên núi cho js/core/sankhau.js.
Chạy: python3 tools/canh2d/xuatphang.py"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from chu import doi
from playwright.sync_api import sync_playwright

GOC = pathlib.Path(__file__).resolve().parents[2]
with sync_playwright() as p:
    g = p.chromium.launch().new_page()
    g.set_content("<body></body>")
    g.evaluate("window.L360={}")
    for f in ("js/core/ve2d.js", "js/core/ve2dao.js", "tools/canh2d/vatphang.js"):
        g.add_script_tag(path=str(GOC / f))
    o = g.evaluate("VATP")
    dm = o.pop("DM")
    for k, s in o.items():
        (GOC / f"assets/arena/{k}.svg").write_text(doi(s), encoding="utf8")
    print(len(o), "tệp,", sum(len(s) for s in o.values()) // 1024, "KB")
    print("DM =", json.dumps(dm, separators=(",", ":")))
