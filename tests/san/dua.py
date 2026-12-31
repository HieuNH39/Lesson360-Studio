"""Một cuộc Đua thuyền rồng trọn vẹn trên trang thật, chụp từng cảnh và kiểm tra không vật nào đè nhau.
  WT=… DBP=9300 AUP=9399 ANH=<thư mục> python3 tests/san/dua.py [số em ảo] [số câu] [số đội] [man=1600x900] [may=012] [bien]
Máy thật: điện thoại 390×844, iPad 1080×810, máy tính 1366×768; các em còn lại ghi dữ liệu đúng khuôn của máy học sinh."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "arena")); sys.path.insert(0, "/home/claude/bu")
from bo_thu import *
from khong_de import khong_de
import statistics
so = [int(x) for x in sys.argv[1:] if x.isdigit()]
NAO, NC, ND = (so + [25, 3, 4][len(so):])[:3]; BIEN = "bien" in sys.argv
KHO = [("điện thoại", 390, 844, "Nguyễn Khánh Vy"), ("iPad", 1080, 810, "Trần Tuấn Minh"), ("máy tính", 1366, 768, "Lê Bảo Anh")]
KHO = [KHO[int(c)] for c in next((x[4:] for x in sys.argv if x.startswith("may=")), "012") if c.isdigit()]
class LopDua(Lop):
    """Lớp ảo: trả lời rồi chèo, mỗi em một sức"""
    def choi(s):
        cu = ""; viec = []
        while not s.dung:
            st = db(f"arena/s/{s.ma}/state/san"); nay = time.time() * 1000
            if st:
                k = f"{st.get('h')}|{st['b']}"
                if k != cu:
                    cu = k; ctl = db(f"arena/s/{s.ma}/ctl") or {}
                    for h in s.hs:
                        if not h.get("vao"): continue
                        x = h["id"]; tm = (ctl.get(x) or {}).get("tm")
                        if st["b"] == "hoi": viec.append((st["t"] + 1800 + 7000 * h["nhanh"] * s.R.random(), {f"ans/{x}/1/{st['i']}": {"v": s.dap(st["i"], s.R.random() < h["tai"]), "t": TS}}))
                        if st["b"] == "cheo" and tm is not None:
                            a = s.R.randint(16, 42); n = [round(a * p) for p in (.2, .46, .72, 1)]
                            for j, g in enumerate((3100, 4400, 5700, 7100)): viec.append((st["t"] + g + s.R.random() * 250, {f"san/nh/{st['h']}/{tm}/{x}": ",".join(map(str, n[:j + 1]))}))
            o = {}; con = []
            for t, x in viec: (o.update(x) if t <= nay else con.append((t, x)))
            viec = con
            if o: s.gui(o)
            time.sleep(.2)
    def vao(s, a=0, b=None):
        for h in s.hs[a:b]: h["vao"] = 1
        super().vao(a, b)
TAY = r"""()=>{const b=window.__b=window.__b||{h:-1,go:-1,n:0},nhin=e=>e&&!e.disabled&&e.getClientRects().length>0,s=(L360.HS.G.ST||{}).san;if(!s)return '';
 const san=document.querySelector('.tt-san[role=button]');if(san&&s.b==='cheo'&&b.go!==s.h){b.go=s.h;const l=L360.San.dua._.lich(s),gio=L360.store.now();for(let t=l.cheo*1000+60;t<l.het*1000;t+=165+Math.random()*50){const d=s.t+t-gio;if(d>0)setTimeout(()=>san.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})),d)}return 'go'}
 const m=document.querySelector('.tt-hop .man-hoi');if(!m||m.classList.contains('da-khoa')||s.b!=='hoi'||b.h===s.h)return '';
 if(!b.t||b.th!==s.h){b.th=s.h;b.t=performance.now()+1200+Math.random()*2500}if(performance.now()<b.t)return '';b.h=s.h;b.n++;
 const pa=[...m.querySelectorAll('.pa')].filter(nhin),tf=[...m.querySelectorAll('[data-tf]')],o=m.querySelector('.tl input');
 if(tf.length){const ds=[...new Set(tf.map(e=>e.dataset.tf))];ds.forEach((d,i)=>tf.find(e=>e.dataset.tf===d&&e.dataset.x===String((i+1)%2)).click())}else if(pa.length)pa[(b.n*2+1)%pa.length].click();else if(o){o.value='chữ Nôm';o.dispatchEvent(new Event('input',{bubbles:true}))}
 setTimeout(()=>{const g=document.querySelector('#send');if(nhin(g))g.click()},350);return 'chon'}"""
async def tran(M):
    t = await M.vao_gv(); ma = await tao(t, dict(pace="gv"), dict(khu="san", tro="dua", team=ND, time=20, cd=None, kc=None, pw=False, lb=False, shufQ=False, shufO=False, em=True), n=NC); print("mã", ma); await t.close()
    L = LopDua(ma, NAO); L.vao(0, NAO - 2 if BIEN else None); C = await M.chieu(ma, *[int(x) for x in next((y[4:] for y in sys.argv if y.startswith("man=")), "1600x900").split("x")]); HS = [await M.hs(ma, ten, w, h) for (_, w, h, ten) in KHO]
    for g in HS: await cho(g, "document.querySelector('.man-cho')", 15000)
    await C.wait_for_timeout(2000); th = threading.Thread(target=L.choi, daemon=True); th.start(); await C.locator(".nc").first.click()
    kt("trận mở được", await cho(C, "document.querySelector('[data-canh=hoi]')", 25000)); xong = set(); t0 = time.time(); de = []; bc = {}
    await C.evaluate("(()=>{window.__f=[];let n=0,t0=performance.now();const f=t=>{n++;if(t-t0>=1000){window.__f.push([document.querySelector('[data-canh]')?.dataset.canh,Math.round(n*1000/(t-t0))]);n=0;t0=t}requestAnimationFrame(f)};requestAnimationFrame(f)})()")
    async def chup(ten):
        if ten in xong: return
        xong.add(ten); await anh(C, ten); de.append((await khong_de(C, ten))["tong"])
        for i, g in enumerate(HS): await anh(g, f"{ten}_hs{i}"); de.append((await khong_de(g, f"{ten} · {KHO[i][0]}"))["tong"])
    while time.time() - t0 < 60 + NC * 60:
        s = db(f"arena/s/{ma}/state/san") or {}; e = time.time() - s.get("t", 0) / 1000; h = s.get("h", 0); b = s.get("b")
        for g in HS:
            try: await g.evaluate(TAY)
            except Exception as x: M.loi.append("tay " + str(x)[:120])
        pre = f"h{h + 1}_"
        if h < 1 or s.get("c"):
            if b == "hoi" and 3 < e < 6: await chup(pre + "1_hoi")
            if b == "xem" and e > 1.6: await chup(pre + "2_xem")
            if b == "cheo" and .9 < e < 1.7: await chup(pre + "3_dem")
            if b == "cheo" and 5 < e < 6.6: await chup(pre + "4_cheo")
            if b == "cheo" and s.get("kq") and e > 9.6: await chup(pre + "5_thang")
        if BIEN and h == 0 and b == "hoi" and e > 5 and "muộn" not in bc:
            L.vao(NAO - 2); await C.wait_for_timeout(3500); d = db(f"arena/s/{ma}"); x = [(d["ctl"].get(y["id"]) or {}).get("tm") for y in L.hs[NAO - 2:]]; bc["muộn"] = x; kt("em vào muộn có đội và hiện trên màn chiếu", all(y is not None for y in x) and await C.locator(".dt-ben [data-k]").count() == NAO + len(HS), x)
        if BIEN and h == 1 and b == "cheo" and e > 4 and "tải lại" not in bc:
            bc["tải lại"] = 1; await C.reload(); kt("tải lại màn chiếu giữa lúc chèo, trận chạy tiếp", await cho(C, "document.querySelector('[data-canh=dua],[data-canh=hoi]')", 20000))
        if BIEN and h == 1 and b == "hoi" and e > 3 and "tạm dừng" not in bc:
            bc["tạm dừng"] = 1; await C.locator('[data-a="pause"]').first.click(); q0 = time.time(); await C.wait_for_timeout(1500); a = db(f"arena/s/{ma}/state/san"); await C.wait_for_timeout(4000); await C.locator('.nghi [data-a="pause"]').first.click(); lau = time.time() - q0; await C.wait_for_timeout(1500); z = db(f"arena/s/{ma}/state/san"); kt("tạm dừng giữ nguyên thời gian còn lại", z["h"] == a["h"] and abs((z["t"] - a["t"]) / 1000 - lau) < 1.5, (lau, (z["t"] - a["t"]) / 1000))
        if b == "ket": break
        await asyncio.sleep(.12)
    await C.wait_for_timeout(5200); await chup("z_ket"); L.dung = True; d = db(f"arena/s/{ma}"); kq = d["san"]["kq"]; kq = [x for x in (kq.values() if isinstance(kq, dict) else kq) if x]
    kt("trận chạy tới vinh danh", d["state"]["san"]["b"] == "ket", d["state"]["san"]); kt("0 chỗ đè ở mọi cảnh, mọi máy", sum(de) == 0, de); kt("đủ số chặng", len(kq) == NC, len(kq))
    tong = [0] * ND
    for j, k in enumerate(kq):
        s1 = [int(x) for x in k["s"].split(",")]; q1 = [int(x) for x in k["sq"].split(",")]; n1 = [int(x) for x in k["sn"].split(",")]; tong = [a + b * (2 if j == NC - 1 and NC > 1 else 1) for a, b in zip(tong, s1)]
        if any(a != b + c or a > 100 for a, b, c in zip(s1, q1, n1)): kt("điểm chặng đúng công thức", False, k)
    kt("tổng sải bằng tổng các chặng, chặng cuối gấp đôi", tong == [int(x) for x in d["state"]["san"]["cong"].split(",")], (tong, d["state"]["san"]["cong"]))
    nh = d["san"].get("nh") or {}; nh = nh.values() if isinstance(nh, dict) else nh; that = [x for z in nh if z for y in (z.values() if isinstance(z, dict) else z) if y for x in y if not x.startswith("ao")]; kt("máy thật gửi được nhịp chèo", len(set(that)) == len(HS), len(set(that)))
    for i, g in enumerate(HS): kt(f"{KHO[i][0]}: có màn về đích", await g.locator("#xemkq").count() == 1)
    if HS: await HS[0].locator("#xemkq").click(); kt("bấm xem lại bài làm thì sang màn kết quả", await cho(HS[0], "document.querySelector('.man-kq')", 6000))
    await C.keyboard.press("Enter"); kt("Tổng kết mở được sau vinh danh", await cho(C, "document.querySelector('.tk,.tk-k,[data-man=tong]')", 9000)); await C.wait_for_timeout(1500); await anh(C, "zz_tong")
    F = {}; [F.setdefault(a, []).append(b) for a, b in await C.evaluate("window.__f||[]")]; print("khung hình/giây", {a: (round(statistics.mean(b)), min(b)) for a, b in F.items() if a}, "· thời gian", round(time.time() - t0), "s · điểm", d["state"]["san"]["cong"], "· dữ liệu phiên", round(len(json.dumps(d)) / 1024), "KB")
chay(tran)
