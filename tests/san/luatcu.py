"""Máy chủ còn bộ luật cũ (chưa có nhánh san): màn chiếu phải báo rõ, không treo, không ghi đi ghi lại.
  WT=… DBP=9500 AUP=9599 ANH=<thư mục> python3 tests/san/luatcu.py [trongtran|vuan]"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "arena")); sys.path.insert(0, "/home/claude/bu")
from bo_thu import *
from khong_de import khong_de
TRO = sys.argv[1] if len(sys.argv) > 1 else "trongtran"
async def thu(M):
    t = await M.vao_gv(); ma = await tao(t, dict(pace="gv" if TRO == "trongtran" else "hs"), dict(khu="san", tro=TRO, team=2, time=20, total=8, cd=None, kc=None, pw=False, lb=False, shufQ=False, shufO=False, em=True), n=3); await t.close()
    L = Lop(ma, 6); L.vao(0, None); C = await M.chieu(ma, 1920, 1080); tu = []; C.on("console", lambda m: tu.append(m.text) if "PERMISSION" in m.text.upper() else None)
    g = await M.hs(ma, "Nguyễn Khánh Vy", 390, 844); await cho(g, "document.querySelector('.man-cho')", 15000); await C.wait_for_timeout(1500); so = lambda: len([x for x in M.loi if "PERMISSION" in x.upper()])
    await anh(C, "truoc"); print("   phòng chờ:", (await C.evaluate("document.body.innerText"))[:160].replace("\n", " | "))
    await C.keyboard.press("Enter"); t0 = time.time(); ok = await cho(C, "document.querySelector('.sn-loi')", 25000); lau = time.time() - t0; await C.wait_for_timeout(1200); await anh(C, "luatcu"); await anh(g, "luatcu_hs")
    kt("màn chiếu hiện thẻ báo", ok, f"sau {lau:.1f} giây từ lúc bấm Bắt đầu"); print("   hiện sau", round(lau, 1), "giây"); de = await khong_de(C, "thẻ báo luật cũ"); kt("thẻ không đè vật khác", de["tong"] == 0, de["tong"])
    a = len(tu); await C.wait_for_timeout(9000); kt("thôi không ghi lại nữa", len(tu) == a, tu[a:]); print("   số lần máy chủ từ chối:", len(tu), "· nhánh san trong dữ liệu:", (db(f"arena/s/{ma}") or {}).get("san"))
    await C.locator(".sn-loi .nc").click(); await C.wait_for_timeout(2500); kt("nút Thoát rời màn chiếu", "arenachieu" not in C.url, C.url)
chay(thu)
