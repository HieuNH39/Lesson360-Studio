"""Làm lại câu sai: Nhịp độ ở cuối bài, Tinh thông theo từng chặng; máy tự sang câu, không có nút Câu tiếp.
  python3 tests/arena/lam_lai.py [nhip khien tinh cu]      (cần Firebase giả lập, xem bo_thu.py)"""
import sys
from bo_thu import *
CHON = sys.argv[1:] or ["nhip", "khien", "tinh", "cu"]
def cau_tn(n): # chỉ câu một đáp án đúng, đáp án xoay vòng
    l = [q for q in bo(120) if q["type"] == "mcq"][:n]
    for i, q in enumerate(l): q["id"] = f"m{i}"; q["q"] = f"[{i}] " + q["q"]
    return l
async def tao_tn(t, meta, cfg, n):
    m = dict(mode="toc", kind="live", pace="hs", status="run", show=2, review=2, edit=False, tries=1, start=int(time.time() * 1000) - 1000); m.update(meta)
    c = dict(khu="nhip", cd="sandau", kc="dua", gm=0, time=30, tg="nhanh", lb=True, exp=True, pw=False, em=True, tf="bo", shufQ=True, shufO=True, theo=True); c.update(cfg); m["cfg"] = c
    return await t.evaluate("([q,m])=>L360.Arena.create(L360.store.auth.user.uid,{title:'Làm lại câu sai',id:'bothu'},q,m)", [cau_tn(n), m])
DANG = "(()=>{const H=L360.HS.Hoi.dang();return H&&H.buoc==='hoi'&&!H.tl.style.pointerEvents?{i:H.i,o:H.o.o,so:(document.querySelector('.de')||{}).innerText||'',dem:H.o.dem,nhan:H.o.nhan||'',k:H.khoaMan}:null})()"
async def doi_cau(h, khac=None, ms=9000):
    het = time.time() + ms / 1000
    while time.time() < het:
        x = await h.evaluate(DANG)
        if x and x["k"] != khac: return x
        await asyncio.sleep(.04)
async def chon(h, key, i, dung):
    """Bấm phương án đúng hoặc sai của câu i rồi đợi phản hồi; trả về lúc có phản hồi."""
    k = int(key[i]["k"]) if isinstance(key, list) else int(key[str(i)]["k"])
    await h.evaluate("""([k,dung])=>{const H=L360.HS.Hoi.dang(),p=[...H.goc.querySelectorAll('.pa')],o=H.o.ord||p.map((_,j)=>j),l=o.map((x,j)=>j).filter(j=>dung?o[j]===k:o[j]!==k&&!p[j].disabled&&!/\\b(bo|gach|lai|no)\\b/.test(p[j].className));window.__H=H;p[l[l.length-1]].click()}""", [k, dung])
    ok = await cho(h, "window.__H.buoc==='xong'", 6000); return ok, time.time()
async def hoc_sinh(M, ma, ten="Khánh Vy"):
    g = await M.hs(ma, ten, 1280, 720); await cho(g, "!!L360.HS.Hoi.dang()", 15000); return g
async def bang(M, ma): # bảng điểm tính ở máy thầy cô
    return await M.gv.evaluate("""async(ma)=>{const A=L360.Arena,D=await L360.store.get(A.p(ma));D.code=ma;return A.board(D).map(r=>({uid:r.uid,game:r.game,ok:r.ok,wrong:r.wrong,fix:r.fix,d10:r.d10,first:r.first&&r.first.d10,done:r.done,fin:!!r.fin,pts:r.items.map(x=>x.pts),r:r.items.map(x=>x.r),r1:r.first?r.first.items.map(x=>x.r):null,tinh:r.tinh?{v:r.tinh.vung,tong:r.tinh.tong,trai:r.tinh.trai,p:r.tinh.p,dinh:r.tinh.dinh,sua:r.tinh.sua,lai:r.tinh.lai}:null}))}""", ma)
NUT = "[...document.querySelectorAll('.dai .nut')].filter(b=>b.offsetWidth).map(b=>b.innerText.trim())"

async def nhip(M):
    ma = await tao_tn(M.gv, {}, dict(sua=1), 6); key = db(f"arena/s/{ma}/key"); h = await hoc_sinh(M, ma); print("== Nhịp độ", ma)
    sai_o = {1, 3, 4}; thu_tu, sai, cu, nuts, tg_sai, tg_dung = [], [], None, [], [], []
    for n in range(6):
        x = await doi_cau(h, cu); cu = x["k"]; dung = n not in sai_o; thu_tu.append(x["i"]); kt(f"  câu {n + 1}: ghi đúng ô của câu", x["o"] == x["i"], x)
        if not dung: sai.append(x["i"])
        ok, t = await chon(h, key, x["i"], dung); await h.wait_for_timeout(350); nuts += await h.evaluate(NUT)
        if n == 1: await anh(h, "nhip_sai")
        if n == 5: break
        y = await doi_cau(h, cu); (tg_dung if dung else tg_sai).append(round(time.time() - t, 1))
    kt("không còn nút Câu tiếp, máy tự sang câu", not [b for b in nuts if b not in ("Lời giải",)], nuts)
    kt("đúng thì sang câu sau chừng 1,3 giây", all(1.2 <= x <= 2.1 for x in tg_dung), tg_dung); kt("sai thì sang câu sau chừng 3 giây", all(2.8 <= x <= 3.8 for x in tg_sai), tg_sai)
    kt("hết bài: mời làm lại đúng 3 câu sai", await cho(h, "/Làm lại 3 câu chưa đúng/.test(document.body.innerText)", 6000)); await anh(h, "nhip_moi_lam_lai")
    lai = []
    for n in range(3):
        x = await doi_cau(h, cu); cu = x["k"]; lai.append(x["i"]); kt(f"  làm lại {n + 1}/3: đúng nhãn, đúng ô", x["o"] == 500 + x["i"] and x["dem"] == f"{n + 1} / 3" and x["nhan"] == "Làm lại", x)
        if n == 0: await anh(h, "nhip_lam_lai")
        if n == 1:
            await h.reload(); x2 = await doi_cau(h, None, 15000); kt("  tải lại trang giữa chừng: vẫn ở đúng câu làm lại", x2 and x2["i"] == x["i"] and x2["o"] == x["o"], x2); cu = x2["k"]
        ok, t = await chon(h, key, x["i"], n != 2); kt(f"  làm lại {n + 1}/3: có đúng sai", ok)
    kt("câu làm lại là đúng các câu sai, theo thứ tự làm bài", lai == sai, (lai, sai))
    kt("làm lại xong thì nộp, tới màn kết quả", await cho(h, "L360.HS.tenMan()==='kq'", 9000)); await h.wait_for_timeout(900); await anh(h, "nhip_ket_qua")
    b = (await bang(M, ma))[0]; em = await h.evaluate("L360.HS.G.tong()"); kt("bảng của thầy cô: 5 đúng, 1 sai, sửa đúng 2", (b["ok"], b["wrong"], b["fix"]) == (5, 1, 2), b); kt("điểm lần đầu 5, sau khi sửa 8,3", abs(b["first"] - 5) < .01 and abs(b["d10"] - 8.3) < .05, b)
    kt("điểm trên máy em khớp máy thầy cô", abs(em - b["game"]) <= 12, (em, b["game"]))
    nua = [b["pts"][i] for i in lai[:2]]; kt("câu sửa đúng được nửa số điểm", all(300 <= x <= 500 for x in nua), nua)
    st = db(f"arena/s/{ma}/done"); kt("chỉ nộp một lần, trong một lượt", st and all(len([x for x in (v if isinstance(v, list) else v.values()) if x]) == 1 for v in st.values()), st); await h.context.close()

async def khien(M):
    """Câu đã dùng quyền Chọn lại mà vẫn sai thì vẫn quay lại ở cuối bài, ghi ở ô 800 + i."""
    ma = await tao_tn(M.gv, {}, dict(sua=1, pw=2, shufQ=False), 5); key = db(f"arena/s/{ma}/key"); h = await hoc_sinh(M, ma); print("== Quyền Chọn lại", ma); uid = await h.evaluate("L360.HS.G.uid"); cu = None; dung_quyen = None
    db(f"arena/s/{ma}/pw/{uid}/1/2", "khien", "PUT")
    for n in range(5):
        x = await doi_cau(h, cu); cu = x["k"]
        if n == 2: await h.evaluate("L360.HS.G.vp()[2]='khien'")
        await chon(h, key, x["i"], n not in (2,))
        if n == 2:
            x = await doi_cau(h, cu, 4000); kt("sai thì được chọn lại ngay", x and x["o"] == 502, x); cu = x["k"]; await chon(h, key, 2, False)
    x = await doi_cau(h, cu, 12000); kt("vẫn sai thì quay lại ở cuối bài, ô 802", x and x["i"] == 2 and x["o"] == 802, x); await chon(h, key, 2, True)
    kt("tới màn kết quả", await cho(h, "L360.HS.tenMan()==='kq'", 9000)); b = (await bang(M, ma))[0]; kt("bảng của thầy cô tính cả câu sửa được", b["ok"] == 5 and b["wrong"] == 0, b); await h.context.close()

async def tinh(M):
    ma = await tao_tn(M.gv, {"show": 2, "tries": 0}, {"khu": "tinh", "cd": "hoanglien", "kc": "dinh", "tg": "khong", "time": 0, "goal": 80, "va": 99, "chang": 1}, 12); key = db(f"arena/s/{ma}/key"); h = await hoc_sinh(M, ma); print("== Tinh thông theo chặng", ma)
    ord_ = await h.evaluate("L360.HS.G.ord()"); chang = await h.evaluate("L360.Arena.doan(L360.HS.G.ord())"); kt("12 câu chia 4 chặng đều nhau", [len(x) for x in chang] == [3, 3, 3, 3], chang)
    # kịch bản: chặng 1 sai câu 1 hai lần liền; chặng 2 đúng hết; chặng 3 sai câu 2 và 3 một lần; chặng 4 sai câu cuối hai lần
    KB = [[(0, 0), (1, 1), (2, 1), (0, 0), (0, 1)], [(0, 1), (1, 1), (2, 1)], [(0, 1), (1, 0), (2, 0), (1, 1), (2, 1)], [(0, 1), (1, 1), (2, 0), (2, 0), (2, 1)]]; cu = None; nuts = []
    for c, kb in enumerate(KB):
        for n, (v, dung) in enumerate(kb):
            x = await doi_cau(h, cu, 12000); kt(f"  chặng {c + 1}, lượt {n + 1}: đúng câu {v + 1} của chặng", x and x["i"] == chang[c][v] and x["dem"] == f"{v + 1} / 3", (x, chang[c][v])); cu = x["k"]
            if c == 0 and n == 3:
                await anh(h, "tinh_lam_lai"); await h.reload(); x = await doi_cau(h, None, 15000); kt("  tải lại trang: vẫn ở đúng câu", x and x["i"] == chang[c][v], x); cu = x["k"]
            await chon(h, key, x["i"], bool(dung)); await h.wait_for_timeout(300); nuts += await h.evaluate(NUT)
            if c == 0 and n == 0: await anh(h, "tinh_sai")
        cuoi = c == 3; kt(f"  hết chặng {c + 1}: " + ("lên đỉnh" if cuoi else "mở cổng qua chặng"), await cho(h, "/Lên tới đỉnh/.test(document.body.innerText)" if cuoi else f"/Qua chặng {c + 1}/.test(document.body.innerText)", 7000)); await anh(h, f"tinh_cong_{c + 1}")
        b = (await bang(M, ma))[0]["tinh"]; kt(f"  máy thầy cô: đã qua {c + 1} chặng, {3 * (c + 1)} câu vững", b["trai"] == c + 1 and b["v"] == 3 * (c + 1), b)
    kt("không có nút phải bấm để làm lại hay sang câu", not [b for b in nuts if b != "Lời giải"], nuts); b = (await bang(M, ma))[0]["tinh"]; kt("lên đỉnh, sửa đúng 4 câu, làm lại 6 lần", b["dinh"] and b["sua"] == 4 and b["lai"] == 6, b)
    kt("tới màn kết quả", await cho(h, "L360.HS.tenMan()==='kq'", 9000)); await h.wait_for_timeout(700); await anh(h, "tinh_ket_qua"); await h.context.close()

async def cu(M):
    """Phiên tạo bằng bản trước: giữ đúng luật lúc tạo."""
    ma = await tao_tn(M.gv, {"tries": 0}, {"khu": "tinh", "cd": "hoanglien", "kc": "dinh", "tg": "khong", "time": 0, "goal": 80, "va": 99}, 4); key = db(f"arena/s/{ma}/key"); h = await hoc_sinh(M, ma); print("== Phiên cũ", ma); d = await h.evaluate("L360.Arena.doan(L360.HS.G.ord())")
    x = await doi_cau(h); await chon(h, key, x["i"], False); y = await doi_cau(h, x["k"]); kt("Tinh thông cũ: sai thì làm lại ngay chính câu đó", y["i"] == x["i"] and y["nhan"] == "Lần 2", y); await chon(h, key, y["i"], True); z = await doi_cau(h, y["k"]); kt("  rồi sang câu sau", z["i"] == d[0][1], z); await chon(h, key, z["i"], True); w = await doi_cau(h, z["k"], 12000); kt("  tới chốt thì hỏi lại câu từng sai", True, w); await h.context.close()
    ma = await tao_tn(M.gv, {}, {}, 3); key = db(f"arena/s/{ma}/key"); h = await hoc_sinh(M, ma); k = None
    for n in range(3): x = await doi_cau(h, k); k = x["k"]; await chon(h, key, x["i"], n > 0)
    kt("Nhịp độ không bật làm lại: hết câu là nộp", await cho(h, "L360.HS.tenMan()==='kq'", 9000) and not await h.evaluate("/Làm lại 1 câu/.test(document.body.innerText)")); await h.context.close()

async def tran(M):
    await M.vao_gv()
    for k in CHON: await dict(nhip=nhip, khien=khien, tinh=tinh, cu=cu)[k](M)
if __name__ == "__main__": chay(tran)
