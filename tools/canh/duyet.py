#!/usr/bin/env python3
"""Tờ duyệt một cảnh: màn chiếu 16:9 (có 45 hình nhân giả), điện thoại dọc, máy ngang phủ dịu có câu hỏi mẫu, thẻ chọn.
  python3 tools/canh/duyet.py <mã>…  → /home/claude/bu/xem/canh/<mã>.jpg"""
import asyncio, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw
G = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(G, "../.."); RA = os.environ.get("RA", "/home/claude/bu/xem/canh")
def chup(ma, d, ten, co, p, ng=0, vai="chieu", tile=1, cau=False, t=None):
    subprocess.run([sys.executable, G + "/chup.py", ma, "--co", co, "--p", str(p), "--ra", d, "--ten", ten, "--ng", str(ng), "--vai", vai, "--tile", str(tile), "--q", "95"] + (["--cau"] if cau else []) + (["--t", str(t)] if t else []), check=True, stdout=subprocess.DEVNULL)
    return Image.open(f"{d}/{ten}-{co}-p{p}.jpg").convert("RGB")
os.makedirs(RA, exist_ok=True)
for ma in sys.argv[1:]:
    tinh = ma in ("hoanglien", "caythan", "dentroi", "vucsau")
    with tempfile.TemporaryDirectory() as d:
        a = chup(ma, d, "a", "1600x900", 0.25 if tinh else 0.6, 45); b = chup(ma, d, "b", "1600x900", 1 if tinh else 1, 0); c = chup(ma, d, "c", "390x844", 0.6, 28 if tinh else 0, tile=2); e = chup(ma, d, "e", "390x844", 0.4, 0, "may", 2, True); f = chup(ma, d, "f", "1366x768", 0.4, 0, "may", 1, True)
        w = Image.new("RGB", (1600 + 20 + 1080, 900 + 20 + 900), (24, 24, 28)); w.paste(a, (0, 0)); w.paste(b, (0, 920)); w.paste(c.resize((416, 900)), (1620, 0)); w.paste(e.resize((416, 900)), (2056, 0)); w.paste(f.resize((1080, 607)), (1620, 920))
        t = Image.open(f"{R}/assets/canh/{ma}-the.webp").convert("RGB"); w.paste(t.resize((437, 273)), (1620, 1547)); w.save(f"{RA}/{ma}.jpg", quality=86); a.save(f"{RA}/{ma}-chieu.jpg", quality=90)
    print(f"{RA}/{ma}.jpg")
