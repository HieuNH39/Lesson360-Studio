"""Một trận Lật tranh trọn vẹn trên trang thật, chụp từng cảnh và kiểm tra không vật nào đè nhau.
  WT=… DBP=9300 AUP=9399 ANH=<thư mục> python3 tests/san/lattranh.py [số em ảo] [số câu] [số mảnh] [man=1600x900] [may=012] [tranh=<tệp trong assets>] [bien]"""
import sys, os, base64
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "arena")); sys.path.insert(0, "/home/claude/bu")
from bo_thu import *
from khong_de import khong_de
import statistics
so = [int(x) for x in sys.argv[1:] if x.isdigit()]
NAO, NC, NM = (so + [25, 4, 20][len(so):])[:3]; BIEN = "bien" in sys.argv; TRANH = next((x[6:] for x in sys.argv if x.startswith("tranh=")), "canh/hoanglien-the.webp"); KW = "Dãy Hoàng Liên / Hoàng Liên Sơn"
KHO = [("điện thoại", 390, 844, "Nguyễn Khánh Vy"), ("iPad", 1080, 810, "Trần Tuấn Minh"), ("máy tính", 1366, 768, "Lê Bảo Anh")]
KHO = [KHO[int(c)] for c in next((x[4:] for x in sys.argv if x.startswith("may=")), "012") if c.isdigit()]
class LopLat(Lop):
    """Lớp ảo: trả lời, rồi vài em đoán tranh, có em đoán sai trước"""
    def choi(s):
        cu = ""; viec = []; ra = set()
        while not s.dung:
            st = db(f"arena/s/{s.ma}/state/san"); nay = time.time() * 1000
            if st:
                k = f"{st.get('h')}|{st['b']}"
                if k != cu:
                    cu = k
                    for h in s.hs:
                        if not h.get("vao"): continue
                        x = h["id"]
                        if st["b"] == "hoi": viec.append((st["t"] + 1800 + 7000 * h["nhanh"] * s.R.random(), {f"ans/{x}/1/{st['i']}": {"v": s.dap(st["i"], s.R.random() < h["tai"]), "t": TS}}))
                        if st["b"] == "lat" and x not in ra and s.R.random() < .3:
                            trung = s.R.random() < .12 + .2 * st["h"]; viec.append((st["t"] + 3000 + s.R.random() * 7000, {f"san/do/{x}": {"v": s.R.choice(["hoàng liên sơn", "Day Hoang Lien", "Hoàng Liên Sơn"]) if trung else s.R.choice(["Hà Giang", "Sa Pa", "Tam Đảo", "Hoàng"]), "t": TS}})); trung and ra.add(x)
            o = {}; con = []
            for t, x in viec: (o.update(x) if t <= nay else con.append((t, x)))
            viec = con
            if o: s.gui(o)
            time.sleep(.2)
    def vao(s, a=0, b=None):
        for h in s.hs[a:b]: h["vao"] = 1
        super().vao(a, b)
TAY = r"""()=>{const b=window.__b=window.__b||{h:-1,n:0,d:0},nhin=e=>e&&!e.disabled&&e.getClientRects().length>0,s=(L360.HS.G.ST||{}).san;if(!s)return '';
 const f=document.querySelector('.lt-f');if(f&&s.b==='lat'&&b.d!==s.h+1&&L360.store.now()-s.t>4200){b.d=s.h+1;const o=f.querySelector('input');o.value=window.__doan&&window.__doan[s.h]||'Sa Pa';o.dispatchEvent(new Event('input',{bubbles:true}));setTimeout(()=>f.querySelector('button').click(),250);return 'doan'}
 const m=document.querySelector('.tt-hop .man-hoi');if(!m||m.classList.contains('da-khoa')||s.b!=='hoi'||b.h===s.h)return '';
 if(!b.t||b.th!==s.h){b.th=s.h;b.t=performance.now()+1200+Math.random()*2500}if(performance.now()<b.t)return '';b.h=s.h;b.n++;
 const pa=[...m.querySelectorAll('.pa')].filter(nhin),tf=[...m.querySelectorAll('[data-tf]')],o=m.querySelector('.tl input');
 if(tf.length){const ds=[...new Set(tf.map(e=>e.dataset.tf))];ds.forEach((d,i)=>tf.find(e=>e.dataset.tf===d&&e.dataset.x===String((i+1)%2)).click())}else if(pa.length)pa[(b.n*2+1)%pa.length].click();else if(o){o.value='chữ Nôm';o.dispatchEvent(new Event('input',{bubbles:true}))}
 setTimeout(()=>{const g=document.querySelector('#send');if(nhin(g))g.click()},350);return 'chon'}"""
async def tran(M):
    t = await M.vao_gv(); ma = await tao(t, dict(pace="gv"), dict(khu="san", tro="lattranh", manh=NM, team=None, time=20, cd=None, kc=None, pw=False, lb=False, shufQ=False, shufO=False, em=True), n=NC); print("mã", ma); await t.close()
    db(f"arena/s/{ma}/gr/_tranh", {"img": "data:image/webp;base64," + base64.b64encode(open(TRANH if TRANH[0] == "/" else f"{GOC}/assets/{TRANH}", "rb").read()).decode(), "kw": KW}, "PUT")
    L = LopLat(ma, NAO); L.vao(0, NAO - 2 if BIEN else None); C = await M.chieu(ma, *[int(x) for x in next((y[4:] for y in sys.argv if y.startswith("man=")), "1600x900").split("x")]); HS = [await M.hs(ma, ten, w, h) for (_, w, h, ten) in KHO]
    for i, g in enumerate(HS): await cho(g, "document.querySelector('.man-cho')", 15000); await g.evaluate("i=>window.__doan=[['Hoàng Lien','hoang lien son'],['Sa Pa','Hà Giang','Dãy Hoàng Liên'],['Tam Đảo','Hoàng','Ba Vì','Sa Pa']][i]", i)
    await C.wait_for_timeout(2000); th = threading.Thread(target=L.choi, daemon=True); th.start(); await C.locator(".nc").first.click()
    kt("trận mở được", await cho(C, "document.querySelector('[data-canh=hoi]')", 25000)); xong = set(); t0 = time.time(); de = []; bc = {}
    await C.evaluate("(()=>{window.__f=[];let n=0,t0=performance.now();const f=t=>{n++;if(t-t0>=1000){window.__f.push([document.querySelector('[data-canh]')?.dataset.canh,Math.round(n*1000/(t-t0))]);n=0;t0=t}requestAnimationFrame(f)};requestAnimationFrame(f)})()")
    async def chup(ten):
        if ten in xong: return
        xong.add(ten); await anh(C, ten); r = await khong_de(C, ten); de.append(r["tong"] + len(r["cat"]))
        for i, g in enumerate(HS): await anh(g, f"{ten}_hs{i}"); de.append((await khong_de(g, f"{ten} · {KHO[i][0]}"))["tong"])
    while time.time() - t0 < 60 + NC * 60:
        s = db(f"arena/s/{ma}/state/san") or {}; e = time.time() - s.get("t", 0) / 1000; h = s.get("h", 0); b = s.get("b")
        for g in HS:
            try: await g.evaluate(TAY)
            except Exception as x: M.loi.append("tay " + str(x)[:120])
        pre = f"h{h + 1}_"
        if h < 2 or s.get("c") or b == "mo":
            if b == "hoi" and 3 < e < 6: await chup(pre + "1_hoi")
            if b == "xem" and e > 1.6: await chup(pre + "2_xem")
            if b == "lat" and 1 < e < 2: await chup(pre + "3_lat")
            if b == "lat" and 6 < e < 9: await chup(pre + "4_doan")
            if b == "mo" and .9 < e < 1.8: await chup("y_mo1")
            if b == "mo" and e > 4: await chup("y_mo2")
        if BIEN and h == 0 and b == "hoi" and e > 5 and "muộn" not in bc:
            bc["muộn"] = 1; L.vao(NAO - 2); await C.wait_for_timeout(3500); kt("em vào muộn hiện trên màn chiếu", await C.locator(".lt-lop [data-k]").count() == NAO + len(HS), await C.locator(".lt-lop [data-k]").count())
        if BIEN and h == 1 and b == "lat" and e > 5 and "tải lại" not in bc:
            bc["tải lại"] = 1; n0 = s["mo"]; await C.reload(); kt("tải lại màn chiếu giữa lúc đoán, vẫn đúng số mảnh", await cho(C, "document.querySelector('[data-canh=tranh],[data-canh=hoi]')", 20000) and (db(f"arena/s/{ma}/state/san") or {}).get("mo") == n0)
        if BIEN and h == 1 and b == "hoi" and e > 3 and "tạm dừng" not in bc:
            bc["tạm dừng"] = 1; await C.locator('[data-a="pause"]').first.click(); q0 = time.time(); await C.wait_for_timeout(1500); a = db(f"arena/s/{ma}/state/san"); await C.wait_for_timeout(4000); await C.locator('.nghi [data-a="pause"]').first.click(); lau = time.time() - q0; await C.wait_for_timeout(1500); z = db(f"arena/s/{ma}/state/san"); kt("tạm dừng giữ nguyên thời gian còn lại", z["h"] == a["h"] and abs((z["t"] - a["t"]) / 1000 - lau) < 1.5, (lau, (z["t"] - a["t"]) / 1000))
        if b == "ket": break
        await asyncio.sleep(.12)
    await C.wait_for_timeout(5200); await chup("z_ket"); L.dung = True; d = db(f"arena/s/{ma}"); st = d["state"]["san"]; r = d["san"].get("r") or {}
    kt("trận chạy tới vinh danh", st["b"] == "ket", st); kt("0 chỗ đè, 0 chữ bị xén ở mọi cảnh, mọi máy", sum(de) == 0, de); kt("còn ít nhất hai mảnh trước lúc mở cả tranh", 0 <= st["mo"] <= NM - 2, st["mo"])
    trung = {k: v for k, v in r.items() if v.get("d") == 2}; kt("có em đoán trúng, điểm đúng công thức", len(trung) > 0 and all(v["p"] == 200 + int((1 - v["m"] / NM) * 60 + .5) * 10 for v in trung.values()), {k: (v["p"], v["m"]) for k, v in trung.items()})
    hang = sorted((int(v["k"].split(",")[1]), int(v["k"].split(",")[0])) for v in r.values() if v.get("k")); kt("mỗi em một hạng, điểm giảm dần theo hạng", [a for a, _ in hang] == list(range(1, len(hang) + 1)) and all(a[1] >= b[1] for a, b in zip(hang, hang[1:])) and len(hang) == NAO + len(HS), len(hang))
    lo = [g for g in HS if await g.evaluate("(async()=>{try{return !!(await L360.store.get(L360.Arena.p(L360.HS.G.ma||new URLSearchParams(location.search).get('ma'),'gr/_tranh')))}catch(e){return false}})()")]; kt("máy học sinh không đọc được đáp án của tranh", not lo)
    for i, g in enumerate(HS): kt(f"{KHO[i][0]}: có màn kết trận", await g.locator("#xemkq").count() == 1)
    if HS: await HS[0].locator("#xemkq").click(); kt("bấm xem lại bài làm thì sang màn kết quả", await cho(HS[0], "document.querySelector('.man-kq')", 6000))
    await C.keyboard.press("Enter"); kt("Tổng kết mở được sau vinh danh", await cho(C, "document.querySelector('.tk,.tk-k,[data-man=tong]')", 9000)); await C.wait_for_timeout(1500); await anh(C, "zz_tong")
    SO = [("chùa một cột", "Chùa Một Cột/Liên Hoa Đài", 2), ("CHUA MOT COT", "Chùa Một Cột", 2), ("chùa Một Cột ở Hà Nội", "Chùa Một Cột", 2), ("liên hoa đài", "Chùa Một Cột/Liên Hoa Đài", 2), ("một cột", "Chùa Một Cột", 1), ("chùa một cọc", "Chùa Một Cột", 1), ("Chùa Trấn Quốc", "Chùa Một Cột", 0), ("Vạn Lý Trường Thành", "Vạn Lí Trường Thành", 2), ("parthenon", "Đền Pác-tê-nông/Pác-tê-nông/Parthenon", 2), ("đền pac te nong", "Đền Pác-tê-nông/Parthenon", 2), ("", "Huế", 0), ("Huê", "Huế", 2), ("Hà", "Hà Nội", 0), ("hồ", "Tháp Rùa/Hồ Gươm", 0), ("Kim tự tháp!", "Kim tự tháp", 2), ("...", "Kim tự tháp", 0)]
    ra = await C.evaluate("l=>l.map(([a,b])=>L360.San.lattranh._.khop(a,b))", [[a, b] for a, b, _ in SO]); kt("so lời đoán với đáp án", ra == [c for _, _, c in SO], [(a, b, r) for (a, b, c), r in zip(SO, ra) if r != c])
    F = {}; [F.setdefault(a, []).append(b) for a, b in await C.evaluate("window.__f||[]")]; print("khung hình/giây", {a: (round(statistics.mean(b)), min(b)) for a, b in F.items() if a}, "· thời gian", round(time.time() - t0), "s · đã lật", st["mo"], "/", NM, "· đoán trúng", len(trung), "· dữ liệu phiên", round(len(json.dumps(d)) / 1024), "KB")
chay(tran)
