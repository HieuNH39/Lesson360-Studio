"""Mọi sĩ số từ 2 tới 60 em: phòng chờ và màn đang chơi của bốn cách học không có vật nào đè nhau, chạy trên trang thật.
   WT=… DBP=… AUP=… ANH=<thư mục> python3 tests/arena/quet_si_so.py [nhip] [tinh] [trongtran] [vuan] [phong]   man=1600x900"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, "/home/claude/bu")
from bo_thu import *
from khong_de import khong_de
CHON = [x for x in sys.argv[1:] if "=" not in x] or ["phong", "nhip", "tinh", "trongtran", "vuan"]
W, H = map(int, next((x[4:] for x in sys.argv if x.startswith("man=")), "1600x900").split("x"))
MOC = [2, 3, 5, 8, 9, 10, 12, 14, 16, 17, 18, 19, 21, 24, 26, 28, 30, 31, 34, 36, 37, 40, 43, 45, 48, 50, 55, 60]
CF = dict(nhip=dict(khu="nhip", cd="sandau", tf="nhanh", time=30), tinh=dict(khu="tinh", cd="hoanglien", tf="bo", time=0), trongtran=dict(khu="san", tro="trongtran", team=2, total=30), vuan=dict(khu="san", tro="vuan", team=4, total=30))
async def tran(M):
    xau = {}
    async def xem(C, ten, n):
        await C.wait_for_timeout(1500 if ten[:2] == "ph" or ten in CF and ten != "trongtran" else 900)
        canh = await C.evaluate("(document.querySelector('[data-canh]')||{dataset:{}}).dataset.canh||''"); d = await khong_de(C, f"{ten} {n} bạn {canh}"); d = d if isinstance(d, int) else (d or {}).get("tong", 0) if isinstance(d, dict) else 0
        if d: xau.setdefault(ten, []).append(f"{n}:{d}"); os.environ.get("ANH") and await C.screenshot(path=f"{os.environ['ANH']}/{ten}_{n}.jpg", type="jpeg", quality=80)
    if "phong" in CHON:
        for cd in ("sandau", "hoanglien", "phoden"):
            t = await M.vao_gv(); ma = await tao(t, dict(pace="hs"), dict(khu="nhip", cd=cd, tf="nhanh", time=30), n=6); L = Lop(ma, 60); C = await M.chieu(ma, W, H); a = 0
            for n in MOC: L.vao(a, n); a = n; await xem(C, "phòng chờ " + cd, n)
            await M.T.close()
    for khu in [k for k in CF if k in CHON]:
        t = await M.vao_gv(); ma = await tao(t, dict(pace="gv" if khu == "trongtran" else "hs"), CF[khu], n=8); L = Lop(ma, 60); L.vao(0, 2); C = await M.chieu(ma, W, H); await C.wait_for_timeout(1500)
        n0 = C.locator('[data-a="start"],[data-a="step"]'); (await n0.first.click()) if await n0.count() else (await C.keyboard.press("Enter")); await C.wait_for_timeout(18000 if khu == "vuan" else 7000); a = 2
        for n in MOC:
            if n > a: L.vao(a, n); a = n
            if khu in ("nhip", "tinh"):
                for h in L.hs[:n]:
                    if L.R.random() < .5: L.tl(h, min(7, len(h["lan"])))
            await xem(C, khu, n)
        L.dung = True; await M.T.close()
    kt("mọi sĩ số từ 2 tới 60 em đều không có vật đè nhau", not xau, xau)
chay(tran)
