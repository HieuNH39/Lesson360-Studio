#!/usr/bin/env python3
"""Ảnh tĩnh của từng cảnh, chụp từ cảnh đang chạy: thẻ chọn 640×400 (the), nền ngang 1920×1080 (nen), nền dọc 900×1600 (doc),
nền tối sau câu hỏi (toi ngang 1600×900, toid dọc), sân khấu chờ có bục (san, sand).
  python3 tools/canh/tinh.py <mã>…   (không ghi mã: làm hết)"""
import asyncio, os, subprocess, sys, tempfile
from PIL import Image
G = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(G, "../..")
# mã: (tiến độ thẻ, thời điểm thẻ, tiến độ nền, thời điểm nền)
M = {"sandau": (1, 9.4, 1, 9.4), "phoden": (1, 14, 1, 14), "gatroi": (0.95, 8, 0.95, 8), "domdom": (1, 21, 1, 21), "vinhdem": (1, 12, 1, 12), "sanhe": (0.1, 3.05, 0.1, 3.05), "chuyentau": (0.1, 12, 0.1, 12),
     "hoanglien": (1, 14, 0.9, 14), "caythan": (0.75, 12, 0.7, 12), "dentroi": (0.35, 12, 0.4, 12), "vucsau": (0.4, 12, 0.5, 12)}
def chup(ma, co, p, t, tile, d, vai="chieu", duong=0): subprocess.run([sys.executable, os.path.join(G, "chup.py"), ma, "--co", co, "--p", str(p), "--t", str(t), "--ra", d, "--tile", str(tile), "--q", "97", "--khonghat", "--vai", vai, "--ten", vai, "--duong", str(duong)], check=True, stdout=subprocess.DEVNULL); return Image.open(f"{d}/{vai}-{co}-p{p}.jpg").convert("RGB")
for ma in sys.argv[1:] or sorted(f[:-3] for f in os.listdir(os.path.join(R, "js/canh")) if f.endswith(".js")):
    p1, t1, p2, t2 = M.get(ma, (0.5, 12, 0.5, 12))
    with tempfile.TemporaryDirectory() as d:
        o = lambda l: os.path.join(R, f"assets/canh/{ma}-{l}.webp")
        chup(ma, "1280x800", p1, t1, 1, d, duong=1).resize((640, 400), Image.LANCZOS).save(o("the"), quality=72, method=6)
        chup(ma, "1600x900", p2, t2, 1.2, d).resize((1920, 1080), Image.LANCZOS).save(o("nen"), quality=50, method=6)
        chup(ma, "450x800", p2, t2, 2, d).resize((900, 1600), Image.LANCZOS).save(o("doc"), quality=50, method=6)
        chup(ma, "1600x900", p2, t2, 1, d, "may").save(o("toi"), quality=42, method=6); chup(ma, "450x800", p2, t2, 1.6, d, "may").save(o("toid"), quality=42, method=6)
        chup(ma, "1600x900", p2, t2, 1, d, "san").save(o("san"), quality=52, method=6); chup(ma, "450x800", p2, t2, 1.6, d, "san").save(o("sand"), quality=52, method=6)
    ds = [f for f in os.listdir(os.path.join(R, "assets/canh")) if f.startswith(ma + "-")]; tong = sum(os.path.getsize(os.path.join(R, "assets/canh", f)) for f in ds)
    print(ma, f"{tong/1024:.0f} KB", {f[len(ma)+1:-5]: round(os.path.getsize(os.path.join(R, 'assets/canh', f)) / 1024) for f in sorted(ds)}, "" if tong <= 700 * 1024 else "✗ quá 700 KB")
