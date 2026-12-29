"""Một trận Trống Trận trọn vẹn trên trang thật (arenachieu.html, arenachoi.html), chụp từng cảnh và kiểm tra không vật nào đè nhau.
  WT=… DBP=9300 AUP=9399 ANH=<thư mục> python3 tests/san/tran.py [số em ảo] [số câu] [bien]     bien: thêm các biến cố (vào muộn, mất mạng, tải lại màn chiếu, tạm dừng)
Máy thật: điện thoại 390×844, iPad 1080×810, máy tính 1366×768; các em còn lại ghi dữ liệu đúng khuôn của máy học sinh."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "arena")); sys.path.insert(0, "/home/claude/bu")
from bo_thu import *
from khong_de import khong_de
import statistics
NAO = int(sys.argv[1]) if len(sys.argv) > 1 else 25; NC = int(sys.argv[2]) if len(sys.argv) > 2 else 3; BIEN = "bien" in sys.argv; CHI = next((x[4:] for x in sys.argv if x.startswith("chi=")), "")
KHO = [("điện thoại", 390, 844, "Nguyễn Khánh Vy"), ("iPad", 1080, 810, "Trần Tuấn Minh"), ("máy tính", 1366, 768, "Lê Bảo Anh")]
KHO = [KHO[int(c)] for c in next((x[4:] for x in sys.argv if x.startswith("may=")), "012")]

class LopTrong(Lop):
    """Lớp ảo chơi Trống Trận: trả lời, chọn chắc hay phân vân, gửi độ đúng nhịp"""
    def choi(s):
        cu = ""; viec = []; sai = {h["id"]: [] for h in s.hs}
        while not s.dung:
            st = db(f"arena/s/{s.ma}/state/san"); nay = time.time() * 1000
            if st:
                k = f"{st.get('h')}|{st['b']}"
                if k != cu:
                    cu = k; ctl = db(f"arena/s/{s.ma}/ctl") or {}
                    for h in s.hs:
                        if not h.get("vao"): continue
                        x = h["id"]; tm = (ctl.get(x) or {}).get("tm")
                        if st["b"] == "hoi":
                            i = st["i"]; o = i
                            if i < 0:
                                if not sai[x]: continue
                                i = sai[x].pop(0); o = 500 + i
                            d = s.R.random() < min(.95, h["tai"] + (.25 if o != i else 0)); c = 1 if s.R.random() < (.72 if d else .35) else 0
                            if not d and o == i: sai[x].append(i)
                            viec.append((st["t"] + 1800 + 7000 * h["nhanh"] * s.R.random(), {f"ans/{x}/1/{o}": {"v": s.dap(i, d), "t": TS}, f"san/c/{x}/{o}": c}))
                        if st["b"] == "danh" and tm is not None:
                            a = s.R.randint(45, 98)
                            for g, v in ((5200, f"{a - 9}"), (7000, f"{a - 9},{a - 4}"), (9700, f"{a - 9},{a - 4},{a}")): viec.append((st["t"] + g + s.R.random() * 250, {f"san/nh/{st['h']}/{tm}/{x}": v}))
            o = {}; con = []
            for t, x in viec: (o.update(x) if t <= nay else con.append((t, x)))
            viec = con
            if o: s.gui(o)
            time.sleep(.2)
    def vao(s, a=0, b=None):
        for h in s.hs[a:b]: h["vao"] = 1
        super().vao(a, b)

# Tay của một em thật: chọn phiến, chọn chắc hay phân vân, gõ trống theo nhịp (lệch ngẫu nhiên)
TAY = r"""()=>{const L=window.L360,b=window.__b=window.__b||{h:-1,go:-1,tre:[],n:0},nhin=e=>e&&!e.disabled&&e.getClientRects().length>0,s=window.__san&&window.__san();
 const chac=document.querySelector('#chac'),van=document.querySelector('#van');if(nhin(chac)){(b.n%3?chac:van).click();return 'chac'}
 const san=document.querySelector('.tt-san[role=button]');if(san&&s&&s.b==='danh'&&b.go!==s.h){b.go=s.h;const l=L.San.trongtran._.lich(s),gio=L.store.now();l.m.forEach(m=>{const t=s.t+(l.danh+m*l.p*.5)*1000-gio+(Math.random()-.5)*150;if(t>0)setTimeout(()=>san.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})),t)});return 'go'}
 const m=document.querySelector('.tt-hop .man-hoi');if(!m||m.classList.contains('da-khoa')||!s||s.b!=='hoi'||b.h===s.h)return '';
 if(!b.t||b.th!==s.h){b.th=s.h;b.t=performance.now()+1500+Math.random()*3000}if(performance.now()<b.t)return '';b.h=s.h;b.n++;
 const pa=[...m.querySelectorAll('.pa')].filter(nhin),tf=[...m.querySelectorAll('[data-tf]')],o=m.querySelector('.tl input');
 if(tf.length){const ds=[...new Set(tf.map(e=>e.dataset.tf))];ds.forEach((d,i)=>tf.find(e=>e.dataset.tf===d&&e.dataset.x===String((i+1)%2)).click())}else if(pa.length)pa[(b.n*2+1)%pa.length].click();else if(o){o.value='chữ Nôm';o.dispatchEvent(new Event('input',{bubbles:true}))}
 setTimeout(()=>{const g=document.querySelector('#send');if(nhin(g))g.click()},350);return 'chon'}"""

async def tran(M):
    t = await M.vao_gv(); ma = await tao(t, dict(pace="gv"), dict(khu="san", tro="trongtran", team=2, time=20, cd=None, kc=None, pw=False, lb=False, shufQ=False, shufO=False, em=True), n=NC); print("mã", ma); await t.close()
    L = LopTrong(ma, NAO); L.vao(0, NAO - 2 if BIEN else None); C = await M.chieu(ma, *[int(x) for x in next((y[4:] for y in sys.argv if y.startswith("man=")), "1600x900").split("x")]); HS = [await M.hs(ma, ten, w, h) for (_, w, h, ten) in KHO]
    for g in HS: await cho(g, "document.querySelector('.man-cho')", 15000); await g.evaluate("window.__san=()=>{const G=L360.HS.G;return (G.ST||{}).san}")
    await C.wait_for_timeout(2500); await anh(C, "0_cho"); [await anh(g, f"0_cho_hs{i}") for i, g in enumerate(HS)]; de = [(await khong_de(C, "chờ"))["tong"]]
    th = threading.Thread(target=L.choi, daemon=True); th.start(); await C.keyboard.press("Enter") if not await C.locator('[data-a="start"]').count() else await C.locator('[data-a="start"]').first.click()
    await cho(C, "document.querySelector('[data-canh=hoi]')", 25000); xong = set(); t0 = time.time(); fps = []; bc = {}
    async def chup(ten):
        if ten in xong or (CHI and not re.search(CHI, ten)): return
        xong.add(ten); await anh(C, ten); de.append((await khong_de(C, ten))["tong"])
        for i, g in enumerate(HS): await anh(g, f"{ten}_hs{i}"); de.append((await khong_de(g, f"{ten} · {KHO[i][0]}"))["tong"])
    DEM = "(()=>{window.__f=[];let n=0,t0=performance.now();const f=t=>{n++;if(t-t0>=1000){window.__f.push([document.querySelector('[data-canh]')?.dataset.canh,Math.round(n*1000/(t-t0))]);n=0;t0=t}requestAnimationFrame(f)};requestAnimationFrame(f)})()"; bc["_dem"] = DEM; await C.evaluate(DEM)
    while time.time() - t0 < 60 + NC * 60:
        s = db(f"arena/s/{ma}/state/san") or {}; e = time.time() - s.get("t", 0) / 1000; h = s.get("h", 0); b = s.get("b")
        for g in HS:
            try: await g.evaluate(TAY)
            except Exception as x: M.loi.append("tay " + str(x)[:120])
        pre = "cuoi_" if s.get("c") else f"h{h + 1}_"
        if h < 2 or s.get("c"):
            if b == "hoi" and e > 2 and HS: 
                if await HS[0].locator("#chac").count(): await chup(pre + "1b_chac")
                elif e < 4: await chup(pre + "1_hoi")
            if b == "xem" and e > 1.6: await chup(pre + "2_xem")
            if b == "danh" and 2.6 < e < 4: await chup(pre + "3_dem")
            if b == "danh" and 5.2 < e < 8: await chup(pre + "4_trong")
            if b == "danh" and s.get("kq") and await C.locator(".tt-tr h1.hien").count(): await chup(pre + "5_thang")
        if BIEN: await bien(M, C, HS, L, s, e, bc, ma)
        if b == "ket": break
        await asyncio.sleep(.15)
    await C.wait_for_timeout(5200); await chup("z_ket"); L.dung = True; d = db(f"arena/s/{ma}"); kq = d["san"]["kq"]; kq = list(kq.values()) if isinstance(kq, dict) else kq
    kt("trận chạy tới vinh danh", d["state"]["san"]["b"] == "ket", d["state"]["san"]); kt("0 chỗ đè ở mọi cảnh, mọi máy", sum(de) == 0, de); kt("đủ số hiệp", len([x for x in kq if x]) == NC + 1, len(kq))
    n = sum(len(y) if isinstance(y, dict) else len([z for z in y if z]) for x in d["ans"].values() for y in [x["1"] if isinstance(x, dict) else x[1]]); kt("máy thật gửi được bài và nhịp", all(any(x in (y or {}) for z in (d["san"]["nh"].values() if isinstance(d["san"]["nh"], dict) else d["san"]["nh"]) if z for y in (z.values() if isinstance(z, dict) else z)) for x in d["ans"] if not x.startswith("ao")), "")
    F = {}; [F.setdefault(a, []).append(b) for a, b in await C.evaluate("window.__f||[]")]; print("khung hình/giây", {a: (round(statistics.mean(b)), min(b)) for a, b in F.items() if a}, "· thời gian", round(time.time() - t0), "s · lượt trả lời", n, "· điểm", d["state"]["san"]["cong"], "· dữ liệu phiên", round(len(json.dumps(d)) / 1024), "KB"); [print("  ", a, b) for a, b in bc.items() if a[0] != "_"]
async def bien(M, C, HS, L, s, e, bc, ma):
    """Các chuyện hay gặp ở lớp thật, mỗi chuyện một lần"""
    h, b = s.get("h", 0), s.get("b")
    if h == 0 and b == "hoi" and e > 5 and "muộn" not in bc:
        L.vao(NAO - 2); await C.wait_for_timeout(3500); d = db(f"arena/s/{ma}"); x = [(d["ctl"].get(y["id"]) or {}).get("tm") for y in L.hs[NAO - 2:]]
        bc["muộn"] = f"hai em vào giữa hiệp 1, được xếp đội {x}"; kt("em vào muộn có đội và hiện trên màn chiếu", all(y is not None for y in x) and await C.locator(".tt-ben [data-k]").count() == NAO + len(HS), x)
    if h == 1 and b == "hoi" and e > 1 and "mất mạng" not in bc and HS:
        bc["mất mạng"] = "đang chạy"; g = HS[0]; await g.context.set_offline(True); t0 = time.time()
        while time.time() - t0 < 8: await g.evaluate(TAY); await asyncio.sleep(.3)
        await g.context.set_offline(False); uid = await g.evaluate("L360.HS.G.uid"); ok = False
        for _ in range(40):
            if (db(f"arena/s/{ma}/ans/{uid}/1") or {}) and str(s["i"]) in json.dumps(list(((lambda z: z if isinstance(z, dict) else {str(i): v for i, v in enumerate(z) if v})(db(f"arena/s/{ma}/ans/{uid}/1") or {})).keys())): ok = True; break
            await g.evaluate(TAY); await asyncio.sleep(.25)
        bc["mất mạng"] = f"điện thoại rớt mạng 8 giây giữa câu, bài tới máy chủ sau khi có mạng lại: {ok}"; kt("mất mạng 8 giây, bài vẫn tới", ok)
    if h == 1 and b == "danh" and e > 3 and "tải lại" not in bc:
        t0 = time.time(); await C.reload(); ok = await cho(C, "document.querySelector('[data-canh=trong],[data-canh=hoi]')", 20000); await C.evaluate(bc["_dem"]); bc["tải lại"] = f"tải lại màn chiếu giữa lúc gõ trống, hiện lại cảnh sau {time.time() - t0:.1f} giây"; kt("tải lại màn chiếu, trận chạy tiếp", ok)
    if h == 2 and b == "hoi" and e > 3 and "tạm dừng" not in bc:
        await C.locator('[data-a="pause"]').first.click(); t0 = time.time(); await C.wait_for_timeout(1500); a = db(f"arena/s/{ma}/state/san"); nghi = [await g.locator(".che-nghi").count() for g in HS]; await C.wait_for_timeout(4500); await anh(C, "tam_dung"); await C.locator('.nghi [data-a="pause"]').first.click(); lau = time.time() - t0; await C.wait_for_timeout(1500); z = db(f"arena/s/{ma}/state/san")
        bc["tạm dừng"] = f"nghỉ {lau:.1f} giây, đồng hồ được dời {(z['t'] - a['t']) / 1000:.1f} giây; máy học sinh hiện màn nghỉ: {nghi}"; kt("tạm dừng giữ nguyên thời gian còn lại", z["h"] == a["h"] and abs((z["t"] - a["t"]) / 1000 - lau) < 1.5, bc["tạm dừng"])
chay(tran)
