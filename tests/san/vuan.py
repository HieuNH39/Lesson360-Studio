"""Một vụ án trọn vẹn trên trang thật (arenachieu.html, arenachoi.html): chụp từng cảnh, kiểm tra không vật nào đè nhau.
  WT=… DBP=9300 AUP=9399 ANH=<thư mục> python3 tests/san/vuan.py [số em ảo] [số tổ] [vu=mã] [man=1600x900] [may=012] [chi=regex] [bien]
bien: thêm vào muộn, mất mạng, tải lại màn chiếu, tạm dừng"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "arena")); sys.path.insert(0, "/home/claude/bu")
from bo_thu import *
from khong_de import khong_de
import statistics
lay = lambda k, md: next((x[len(k) + 1:] for x in sys.argv if x.startswith(k + "=")), md)
NAO = int(sys.argv[1]) if len(sys.argv) > 1 else 25; NT = int(sys.argv[2]) if len(sys.argv) > 2 else 4; BIEN = "bien" in sys.argv; CHI = lay("chi", ""); VU = lay("vu", ""); MAN = [int(x) for x in lay("man", "1600x900").split("x")]
KHO = [("điện thoại", 390, 844, "Nguyễn Khánh Vy"), ("iPad", 1080, 810, "Trần Tuấn Minh"), ("máy tính", 1366, 768, "Lê Bảo Anh")]; KHO = [KHO[int(c)] for c in lay("may", "012")]
class LopVuAn(Lop):
    """Lớp ảo điều tra: mỗi em lần lượt trả lời, câu sai thì làm lại; lúc họp thì bỏ phiếu"""
    def choi(s, n):
        for h in s.hs: h.update(con=[*s.R.sample(range(n), n)], sau=time.time() * 1000 + 3000 + s.R.random() * 9000, lam={}, phieu=0)
        while not s.dung:
            st = db(f"arena/s/{s.ma}/state/san"); nay = time.time() * 1000; o = {}
            if st and st["b"] == "dieutra":
                for h in s.hs:
                    if not h.get("vao") or nay < h["sau"] or not h["con"]: continue
                    i = h["con"].pop(0); lan = h["lam"].get(i, 0); h["lam"][i] = lan + 1; d = s.R.random() < min(.95, h["tai"] + .2 * lan)
                    o[f"ans/{h['id']}/1/{i if not lan else 500 + i + n * (lan - 1)}"] = {"v": s.dap(i, d), "t": TS}; h["sau"] = nay + 5000 + s.R.random() * 9000
                    if not d: h["con"].insert(min(3, len(h["con"])), i)
            if st and st["b"] == "hop" and nay - st["t"] > 5000:
                ctl = db(f"arena/s/{s.ma}/ctl") or {}
                for h in s.hs:
                    if h.get("vao") and not h["phieu"] and s.R.random() < .12: h["phieu"] = 1; o[f"san/ph/1/{ctl[h['id']]['tm']}/{h['id']}"] = s.R.choice([4, 4, 4, 2, 7])
            if o: s.gui(o)
            time.sleep(.35)
    def vao(s, a=0, b=None):
        for h in s.hs[a:b]: h["vao"] = 1
        super().vao(a, b)
TAY = r"""()=>{const b=window.__b=window.__b||{t:0,n:0,mm:0},nhin=e=>e&&!e.disabled&&e.getClientRects().length>0,nay=performance.now(),$=s=>document.querySelector(s),s=window.__san&&window.__san();if(!s)return '';
 if(s.b==='hop'){const t=[...document.querySelectorAll('.va-t')];if(!t.length||b.hop)return 'hop';if(!b.h0){b.h0=nay;return}if(nay-b.h0<4500)return 'doc';b.hop=1;[1,3,5].forEach(i=>t[i].querySelector('.g').click());t[4].querySelector('.kl').click();return 'chon the'}
 const cat=$('#cat');if(nhin(cat)){if(!b.mm)b.mm=nay;if(nay-b.mm>4000){b.mm=0;cat.click()}return 'mm'}
 const tiep=$('#tiep');if(nhin(tiep)){if(!b.f)b.f=nay;if(nay-b.f>2300){b.f=0;tiep.click()}return 'giai'}
 const xg=$('.tt-hop .man-hoi.fb');if(xg){const g=$('#giu');if(nhin(g)&&!b.xem){if(!b.g)b.g=nay;if(nay-b.g>900){b.xem=1;g.click()}}return xg.classList.contains('fb-ok')?'dung':'sai'}
 const m=$('.tt-hop .man-hoi');if(!m||m.classList.contains('da-khoa'))return '';if(m!==b.m){b.m=m;b.t=nay+1600+Math.random()*2200}if(nay<b.t)return 'hoi';b.n++;b.t=nay+9e9;
 const pa=[...m.querySelectorAll('.pa')].filter(nhin),tf=[...m.querySelectorAll('[data-tf]')],o=m.querySelector('.tl input');
 if(tf.length){[...new Set(tf.map(e=>e.dataset.tf))].forEach((d,i)=>tf.find(e=>e.dataset.tf===d&&e.dataset.x===String((i+1)%2)).click())}else if(pa.length)pa[(b.n*2+1)%pa.length].click();else if(o){o.value='chữ Nôm';o.dispatchEvent(new Event('input',{bubbles:true}))}
 setTimeout(()=>{const g=$('#send');if(nhin(g))g.click()},350);return 'chon'}"""
async def tran(M):
    t = await M.vao_gv(); ma = await tao(t, dict(pace="hs"), dict(khu="san", tro="vuan", team=NT, total=float(lay("phut", "1.6")), vu=VU, cd=None, kc=None, pw=False, lb=False, shufQ=False, shufO=False, em=True), n=8); print("mã", ma); await t.close()
    L = LopVuAn(ma, NAO); L.vao(0, NAO - 2 if BIEN else None); C = await M.chieu(ma, *MAN); HS = [await M.hs(ma, ten, w, h) for (_, w, h, ten) in KHO]
    for g in HS: await cho(g, "document.querySelector('.man-cho')", 15000); await g.evaluate("window.__san=()=>{const G=L360.HS.G;return (G.ST||{}).san}")
    await C.wait_for_timeout(2500); de = [(await khong_de(C, "chờ"))["tong"]]
    threading.Thread(target=L.choi, args=(8,), daemon=True).start(); await C.keyboard.press("Enter") if not await C.locator('[data-a="start"]').count() else await C.locator('[data-a="start"]').first.click()
    await cho(C, "document.querySelector('[data-canh=mo]')", 25000); xong = set(); t0 = time.time(); bc = {}; nhac = {}
    W = "const h=setInterval(()=>{const A=window.L360&&L360.AN;if(A&&A.diu&&!A.__d){A.__d=1;const f=A.diu;A.diu=function(x){window.__diu=!!x;return f.apply(A,arguments)};clearInterval(h)}},5)"; await C.add_init_script(W); await C.evaluate("(()=>{%s})()" % W) # theo dõi lệnh nhạc lắng
    DEM = "(()=>{window.__f=[];let n=0,t0=performance.now();const f=t=>{n++;if(t-t0>=1000){window.__f.push([document.querySelector('[data-canh]')?.dataset.canh,Math.round(n*1000/(t-t0))]);n=0;t0=t}requestAnimationFrame(f)};requestAnimationFrame(f)})()"; await C.evaluate(DEM)
    async def mot(g, ten, nhan):
        if ten in xong or (CHI and not re.search(CHI, ten)): return
        xong.add(ten); await anh(g, ten); de.append((await khong_de(g, f"{ten} · {nhan}"))["tong"])
    async def chup(ten):
        await mot(C, ten, "màn chiếu"); [await mot(g, f"{ten}_hs{i}", KHO[i][0]) for i, g in enumerate(HS)]
    while time.time() - t0 < 330:
        s = db(f"arena/s/{ma}/state/san") or {}; e = time.time() - s.get("t", 0) / 1000; b = s.get("b")
        if b == "mo" and e > 5.5: await chup("1_mo")
        for i, g in enumerate(HS):
            try: x = await g.evaluate(TAY)
            except Exception as er: M.loi.append("tay " + str(er)[:120]); x = ""
            if b == "dieutra" and x == "hoi" and f"2_hoi_hs{i}" not in xong: await g.wait_for_timeout(900); await mot(g, f"2_hoi_hs{i}", KHO[i][0])
            if x in ("dung", "sai") and f"3_{x}_hs{i}" not in xong: await g.wait_for_timeout(500); await mot(g, f"3_{x}_hs{i}", KHO[i][0])
            if x == "giai" and f"3b_giai_hs{i}" not in xong: await g.wait_for_timeout(700); await mot(g, f"3b_giai_hs{i}", KHO[i][0])
            if x == "mm" and f"4_manhmoi_hs{i}" not in xong: await g.wait_for_timeout(1100); await mot(g, f"4_manhmoi_hs{i}", KHO[i][0])
            if b == "dieutra" and e > float(lay("so", "55")) and x == "hoi" and f"so{i}" not in xong:
                xong.add(f"so{i}"); await g.locator("#so").first.click(); await g.wait_for_timeout(900); await mot(g, f"5_sotay_hs{i}", KHO[i][0]); await g.locator("#cau").first.click()
        if b == "dieutra" and e > 16: await mot(C, "2_dieutra", "màn chiếu")
        if b == "dieutra" and e > 80: await mot(C, "2b_dieutra", "màn chiếu")
        if b in ("dieutra", "hop", "pha") and b not in nhac and e > 2: nhac[b] = await C.evaluate("window.__diu")
        if b == "hop" and 2.5 < e: await chup("6_hop")
        if b == "hop" and e > 14: await chup("6b_chon")
        if b == "pha" and e > 7.6: await chup("7_pha")
        if b == "pha" and await C.locator(".va-the.dung").count(): await C.wait_for_timeout(700); await chup("8_dap")
        if BIEN: await bien(M, C, HS, L, s, e, bc, ma, DEM)
        if b == "ket": break
        await asyncio.sleep(.15)
    await C.wait_for_timeout(5200); await chup("9_ket"); L.dung = True; d = db(f"arena/s/{ma}"); st = d["state"]["san"]; to = d["san"]["kq"]["to"]; to = to if isinstance(to, list) else [to[k] for k in sorted(to)]
    kt("vụ án chạy tới vinh danh", st["b"] == "ket", st); kt("0 chỗ đè ở mọi cảnh, mọi máy", sum(de) == 0, de); kt("mỗi ngăn mở ra đều có người giữ manh mối", all(len([y for y in x.split("|")[1].split(",") if y]) == min(8, int(x.split("|")[0]) // int(st["need"].split(",")[i])) for i, x in enumerate(to)), (to, st["need"]))
    ngan = [x.split("|")[1].split(",") for x in to]; kt("manh mối chia đều trong tổ", all(max(l.count(y) for y in l) - min(l.count(y) for y in set(l)) <= 1 for l in ngan if l != [""]), ngan); kt("mọi tổ có kết luận", "-1" not in st["kl"].split(","), st["kl"])
    kt("nhạc lắng đúng lúc họp tổ", nhac.get("hop") is True and nhac.get("pha") is False, nhac)
    n = sum(len([z for z in (y.values() if isinstance(y, dict) else y) if z]) for x in d["ans"].values() for y in [x["1"] if isinstance(x, dict) else x[1]]); F = {}; [F.setdefault(a, []).append(b) for a, b in await C.evaluate("window.__f||[]")]
    print("khung hình/giây", {a: (round(statistics.mean(b)), min(b)) for a, b in F.items() if a}, "· thời gian", round(time.time() - t0), "s · lượt trả lời", n, "· ngăn", [len([y for y in l if y]) for l in ngan], "· cần", st["need"], "· dữ liệu phiên", round(len(json.dumps(d)) / 1024), "KB"); [print("  ", a, b) for a, b in bc.items()]
async def bien(M, C, HS, L, s, e, bc, ma, DEM):
    b = s.get("b")
    if b == "dieutra" and e > 12 and "muộn" not in bc:
        L.vao(NAO - 2); await C.wait_for_timeout(3500); d = db(f"arena/s/{ma}"); x = [(d["ctl"].get(y["id"]) or {}).get("tm") for y in L.hs[NAO - 2:]]; bc["muộn"] = f"hai em vào giữa lúc điều tra, được xếp tổ {x}"; kt("em vào muộn có tổ", all(y is not None for y in x), x)
    if b == "dieutra" and e > 24 and "mất mạng" not in bc and HS:
        bc["mất mạng"] = "đang chạy"; g = HS[0]; uid = await g.evaluate("L360.HS.G.uid"); dem = lambda: len(json.dumps(db(f"arena/s/{ma}/ans/{uid}") or {})); cu = dem(); await g.context.set_offline(True); t0 = time.time()
        while time.time() - t0 < 9: await g.evaluate(TAY); await asyncio.sleep(.3)
        giua = dem(); await g.context.set_offline(False); ok = False
        for _ in range(50):
            if dem() > cu: ok = True; break
            await g.evaluate(TAY); await asyncio.sleep(.25)
        bc["mất mạng"] = f"điện thoại rớt mạng 9 giây, bài tới máy chủ sau khi có mạng lại: {ok}"; kt("mất mạng 9 giây, bài vẫn tới", ok, (cu, giua, dem()))
    if b == "dieutra" and e > 48 and "tải lại" not in bc:
        t0 = time.time(); await C.reload(); ok = await cho(C, "document.querySelector('[data-canh=dieutra],[data-canh=hop]')", 20000); await C.evaluate(DEM); bc["tải lại"] = f"tải lại màn chiếu, hiện lại cảnh sau {time.time() - t0:.1f} giây"; kt("tải lại màn chiếu, vụ án chạy tiếp", ok)
        if HS: await HS[-1].reload(); ok = await cho(HS[-1], "document.querySelector('.tt-hop .man')", 20000); await HS[-1].evaluate("window.__san=()=>{const G=L360.HS.G;return (G.ST||{}).san}"); kt("tải lại máy học sinh, làm tiếp được", ok)
    if b == "hop" and e > 17 and "tải lại lúc họp" not in bc:
        await C.reload(); ok = await cho(C, "document.querySelector('[data-canh=hop]')", 20000); await C.evaluate(DEM); await C.wait_for_timeout(600); d = await C.evaluate("window.__diu"); bc["tải lại lúc họp"] = f"nhạc vẫn lắng: {d}"; kt("tải lại giữa lúc họp tổ, nhạc vẫn lắng", ok and d is True, d)
    if b == "dieutra" and e > 36 and "tạm dừng" not in bc:
        await C.locator('[data-a="pause"]').first.click(); t0 = time.time(); await C.wait_for_timeout(1500); a = db(f"arena/s/{ma}/state/san"); await C.wait_for_timeout(4500); await anh(C, "tam_dung"); await C.locator('.nghi [data-a="pause"]').first.click(); lau = time.time() - t0; await C.wait_for_timeout(1500); z = db(f"arena/s/{ma}/state/san")
        bc["tạm dừng"] = f"nghỉ {lau:.1f} giây, đồng hồ được dời {(z['t'] - a['t']) / 1000:.1f} giây"; kt("tạm dừng giữ nguyên thời gian còn lại", z["b"] == a["b"] and abs((z["t"] - a["t"]) / 1000 - lau) < 1.5, (a["b"], z["b"], bc["tạm dừng"]))
chay(tran)
