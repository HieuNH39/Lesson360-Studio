"""Một trận trọn vẹn như trên lớp, có đo số liệu.
  WT=… DBP=9200 AUP=9299 python3 tests/arena/tran.py [nhip tinh dan]        (bỏ trống: chạy cả ba)
28 em: 2 máy thật bấm qua giao diện (điện thoại 390×844; iPad 1080×810 vào muộn), 26 em ảo, mỗi em một tài khoản ẩn danh riêng, mọi lần ghi đều qua luật Firebase như máy thật.
Biến cố giữa trận: một em mất mạng 8 giây rồi nối lại và gửi bù; một em rời màn hình; một em ảo và iPad vào muộn; tải lại màn chiếu; thầy cô Tạm dừng rồi Tiếp tục; mạng của máy thầy cô rớt 6 giây.
Đo: độ trễ từ lúc máy chủ nhận bài tới lúc màn chiếu vẽ xong, độ trễ từ lúc em chạm tới lúc thấy đúng sai, khung hình mỗi giây theo từng màn, số lần bị luật từ chối, lỗi mã, số trên màn có khớp máy chủ."""
import http.client, statistics
from bo_thu import *

# ---------- Đo ở màn chiếu ---------- cài lại sau mỗi lần tải trang
DO = r"""(()=>{const h=setInterval(()=>{const L=window.L360;if(!L||!L.Nhin||!L.store||!L.Chieu)return;clearInterval(h);
 const N=L.Nhin,goc=N.tinh,thay=new Set();window.__tre=[];window.__fps={};let lan=0;
 N.tinh=(D,rows)=>{const V=goc(D,rows),moi=[];for(const id in D.ans||{})for(const tr in D.ans[id]||{}){const an=D.ans[id][tr]||{};for(const o in an){const a=an[o],k=id+tr+'.'+o;if(a&&a.t&&!thay.has(k)){thay.add(k);if(lan)moi.push(a.t)}}}lan++;
  if(moi.length)requestAnimationFrame(()=>setTimeout(()=>moi.forEach(t=>window.__tre.push(L.store.now()-t)),0));return V};
 let n=0,t0=performance.now();const f=t=>{n++;if(t-t0>=1000){const m=document.documentElement.dataset.man||'?';(window.__fps[m]=window.__fps[m]||[]).push(Math.round(n*1000/(t-t0)));n=0;t0=t}requestAnimationFrame(f)};requestAnimationFrame(f)},20)})()"""
# ---------- Tay của một em trên máy thật ---------- đợi đọc đề rồi chạm; __key là đáp án để em trả lời đúng khoảng 7/10
TAY = r"""()=>{const L=window.L360,m=document.querySelector('.man');if(!m||!L.HS)return '';const b=window.__bot=window.__bot||{gap:new WeakMap(),tre:[],dap:0,loi:0};
 const nhin=e=>e&&!e.disabled&&e.getClientRects().length>0,ten=m.dataset.ten||'';
 const nx=document.querySelector('#next');if(nhin(nx)){nx.click();return 'tiep'}
 const H=L.HS.Hoi.dang&&L.HS.Hoi.dang();
 if(!H||H.buoc!=='hoi'||ten!=='hoi'){if(!/^(cho|kq|ma|ten|dem)/.test(ten)&&!m.classList.contains('fb')){const c=[...m.querySelectorAll('.nut.chinh')].find(nhin);if(c){c.click();return 'nut '+ten}}return ten}
 if(!b.gap.has(m))b.gap.set(m,performance.now()+1500+Math.random()*3500);if(performance.now()<b.gap.get(m))return 'doc de';
 const k=String((window.__key||{})[H.i]||'').split(','),dung=Math.random()<.7,pa=[...m.querySelectorAll('.pa')].filter(nhin),tf=[...m.querySelectorAll('[data-tf]')],o=m.querySelector('.dien input');
 const canh=()=>{const t0=performance.now(),x=new MutationObserver(()=>{if(m.classList.contains('fb')){x.disconnect();{const ms=Math.round(performance.now()-t0);b.tre.push(ms);if(ms>900)(b.lau=b.lau||[]).push([ms,Math.round(performance.timeOrigin+t0),(L.HS.phien||{}).ma||''])}}});x.observe(m,{attributes:true,attributeFilter:['class']})};
 b.gap.set(m,1e15);b.dap++;const gui=()=>{const g=[...m.querySelectorAll('.h-duoi .nut, .dk .nut')].find(e=>nhin(e)&&/Gửi|Trả lời|Chốt|Xong/.test(e.textContent));canh();if(g)g.click();else b.loi++};
 if(H.q.type==='mcq'){const p=pa.find(e=>dung===k.includes(e.dataset.o))||pa[0];canh();p.click();setTimeout(()=>{if(!m.classList.contains('fb')){const g=[...m.querySelectorAll('.dk .nut')].find(e=>nhin(e)&&/Gửi|Trả lời|Chốt/.test(e.textContent));g&&g.click()}},400)}
 else if(H.q.type==='multi'){pa.filter(e=>dung?k.includes(e.dataset.o):e.dataset.o==='2').forEach(e=>e.click());setTimeout(gui,300)}
 else if(tf.length){[...new Set(tf.map(e=>e.dataset.tf))].forEach(y=>{const l=tf.filter(e=>e.dataset.tf===y);l[dung?((k[0]||'')[y]==='1'?0:1):0].click()});setTimeout(gui,300)}
 else if(o){o.value=dung?'chữ Nôm':'chữ Hán';o.dispatchEvent(new Event('input',{bubbles:true}));setTimeout(gui,300)}
 return 'tra loi'}"""

class Em(threading.Thread):
    """Một em ảo có tài khoản ẩn danh, làm theo đúng thứ tự của máy thật: ghi mốc hiện câu, nghĩ, ghi câu trả lời, sang câu sau."""
    def __init__(s, T, i, tre=0):
        super().__init__(daemon=True); s.T, s.i, s.tre, s.R = T, i, tre, random.Random(i * 31 + 7); s.tai = .45 + .5 * s.R.random(); s.nhanh = .7 + .8 * s.R.random(); s.mat = s.roi = 0; s.xong = False; s.uid = ""
        k = json.dumps({"returnSecureToken": True}); c = http.client.HTTPConnection("127.0.0.1", int(AUP), timeout=30); c.request("POST", "/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake", k, {"Content-Type": "application/json"}); r = json.loads(c.getresponse().read()); s.uid, s.tk = r["localId"], r["idToken"]; s.c = None
    def goi(s, m, p, b=None):
        for lan in (0, 1):
            try:
                if not s.c: s.c = http.client.HTTPConnection("127.0.0.1", int(DBP), timeout=30)
                s.c.request(m, f"/l360/arena/s/{s.T.ma}/{p}.json?ns={NS}&auth={s.tk}", None if b is None else json.dumps(b), {"Content-Type": "application/json"}); r = s.c.getresponse(); d = r.read()
                if r.status in (401, 403):
                    # Bấm đúng lúc thầy cô vừa dừng, hoặc câu vừa công bố đáp án: luật chặn là đúng, đếm riêng
                    mo = str(db(f"arena/s/{s.T.ma}/state/open/{p.split('/')[-1]}")) == "1" if s.T.khu == "dan" else True
                    if db(f"arena/s/{s.T.ma}/meta/status") == "run" and mo: s.T.tuchoi.append((p, m, b))
                    else: s.T.tre += 1
                    return None
                return json.loads(d or b"null")
            except Exception:
                s.c = None
                if lan: s.T.hong += 1
    def ngu(s, giay):
        """Nghĩ `giay` giây, tính cả lúc thầy cô tạm dừng; trả về False nếu trận đã kết thúc."""
        het = time.time() + giay
        while time.time() < het or s.T.tt == "pause":
            if s.T.tt == "end": return False
            if s.T.tt == "pause": het += .1
            time.sleep(.1)
        return s.T.tt != "end"
    def tra(s, i, k, nghi, lai=False):
        """Trả lời câu i, lần thứ k (lai: làm lại ở cuối bài Nhịp độ, ô 500 + i). Trả về đúng hay sai."""
        while s.T.tt == "pause": time.sleep(.1)  # máy thật không mở câu mới lúc đang tạm dừng
        o = 500 + i if lai else i + s.T.N * k; s.goi("PUT", f"st/{s.uid}/1/{o}", TS)
        if not s.ngu(nghi): return None
        if s.mat:  # mất mạng: bài nằm lại trên máy, nối lại mới gửi
            s.goi("DELETE", f"on/{s.uid}"); time.sleep(s.mat); s.mat = 0; s.goi("PUT", f"on/{s.uid}", {"d": 1, "t": TS})
        if s.roi: v = f"v{s.i}"; s.goi("PUT", f"viol/{s.uid}/{v}", {"k": "tab", "t": TS}); time.sleep(s.roi); s.goi("PUT", f"back/{s.uid}/{v}", TS); s.roi = 0
        d = s.R.random() < min(.97, s.tai + .25 * k); s.goi("PUT", f"ans/{s.uid}/1/{o}", {"v": s.T.dap(i, d, s.R), "t": TS}); return d
    def run(s):
        T = s.T; time.sleep(s.tre + s.i * .05); c = "0123456789ab"
        s.goi("PUT", f"p/{s.uid}", {"name": TEN[s.i % 50], "av": "~" + "".join(random.Random(s.i * 77 + 5).choice(c) for _ in range(13)), "try": 1, "at": TS, "dev": "iPad"}); s.goi("PUT", f"on/{s.uid}", {"d": 1, "t": TS})
        while T.tt == "wait": time.sleep(.1)
        time.sleep(3.9 if not s.tre else 1)
        nghi = lambda: T.nghi * s.nhanh * (.6 + .8 * s.R.random())
        if T.khu == "dan":
            da = set()
            while T.tt != "end":
                i = T.st.get("i") or 0; o = T.st.get("open") or {}; mo = (o.get(str(i)) if isinstance(o, dict) else o[i] if i < len(o) else None)
                if mo == 1 and i not in da: da.add(i); s.tra(i, 0, min(9, nghi()))
                time.sleep(.15)
            return
        hang = [(i, 0) for i in s.R.sample(range(T.N), T.N)]; lan = {}; cf = db(f"arena/s/{T.ma}/meta/cfg") or {}
        if T.khu == "tinh" and cf.get("chang"):  # từng chặng: câu sai xuống cuối chặng, đúng hết mới sang chặng sau
            n = T.N; sd = 1 if n < 2 else 2 if n < 6 else 3 if n < 8 else 4 if n < 16 else 5 if n < 25 else 6; moc = [int(j * n / sd + .5) for j in range(sd + 1)]
            for j in range(sd):
                q = [i for i, _ in hang[moc[j]:moc[j + 1]]]
                while q:
                    i = q.pop(0); k = lan.get(i, 0); lan[i] = k + 1; d = s.tra(i, k, nghi())
                    if d is None: return
                    if not d: q.append(i)
                    time.sleep(1.3 if d else 3)
            hang = []
        sai = []
        while hang and T.tt != "end":
            i, _ = hang.pop(0); k = lan.get(i, 0); lan[i] = k + 1; d = s.tra(i, k, nghi())
            if d is None: return
            time.sleep(.5 + s.R.random())
            if T.khu == "tinh":
                if not d: hang.insert(0, (i, 1))
                elif _: hang.insert(min(4, len(hang)), (i, 0))  # sửa đúng rồi: kiểm lại ở chốt sau
            elif not d: sai.append(i)
        for i in sai if cf.get("sua") else []:  # cuối bài: mỗi câu sai làm lại một lần
            if s.tra(i, 1, nghi(), True) is None: return
            time.sleep(1.5)
        if T.tt != "end": s.goi("PUT", f"done/{s.uid}/1", TS); s.xong = True

class Tran:
    def __init__(s, ma, khu, nghi): s.ma, s.khu, s.nghi, s.tuchoi, s.tre, s.hong, s.tt, s.st, s.chay = ma, khu, nghi, [], 0, 0, "wait", {}, True; s.N = db(f"arena/s/{ma}/meta/n"); s.K = db(f"arena/s/{ma}/key"); s.Q = db(f"arena/s/{ma}/q"); threading.Thread(target=s.canh, daemon=True).start()
    def canh(s):  # trạng thái chung, một luồng hỏi cho cả lớp ảo
        while s.chay:
            try: s.tt = db(f"arena/s/{s.ma}/meta/status") or "end"; s.st = db(f"arena/s/{s.ma}/state") or {}
            except Exception: pass
            time.sleep(.15)
    def cau(s, d, i): return d.get(str(i)) if isinstance(d, dict) else d[i]
    def dap(s, i, dung, R):
        q, k = s.cau(s.Q, i), s.cau(s.K, i)["k"]
        if q["type"] == "dien": return "chữ Nôm" if dung else "chữ Hán"
        if q["type"] == "tf": return k if dung else k[:-1] + ("1" if k[-1] == "0" else "0")
        if q["type"] == "multi": return k if dung else "0,2"
        return k if dung else str(R.choice([x for x in range(len(q["opts"])) if str(x) != k]))

so = lambda l: f"trung vị {round(statistics.median(l))}, 95% dưới {round(sorted(l)[int(len(l) * .95) - 1 if len(l) > 1 else 0])}, lâu nhất {round(max(l))}" if l else "không có số"
man = lambda g, k, ms=12000: cho(g, "k=>k.split('|').includes(document.documentElement.dataset.man)", ms, k)
async def mo_phong(M, cua, gv=False):
    db(f"arena/sets/{M.uid}/l/bothu", {"title": "Phong trào Tây Sơn", "n": 12, "mon": "Lịch sử", "lop": 8, "at": int(time.time() * 1000)}, "PUT"); db(f"arena/sets/{M.uid}/q/bothu", bo(8 if gv else 12), "PUT")
    g = M.nghe(await M.T.new_page(), "màn chiếu"); await g.add_init_script(DO); await g.set_viewport_size({"width": 1600, "height": 900}); await g.goto(B + "arena.html#/tochuc/bothu"); await g.click(f"[data-khu={cua}]"); await g.wait_for_selector(".mpn-h [data-ok]")
    if gv: await g.click("[data-cach=gv]")
    await g.click(".mpn-h [data-ok]"); await g.wait_for_url(re.compile("arenachieu"), timeout=20000); await man(g, "cho"); return g, re.search(r"ma=(\d{6})", g.url).group(1)

async def mot_tran(M, khu):
    print(f"\n===== {khu.upper()} =====", flush=True); gv = khu == "dan"; g, ma = await mo_phong(M, "tinh" if khu == "tinh" else "nhip", gv); T = Tran(ma, khu, {"nhip": 5.5, "tinh": 4.5, "dan": 5}[khu]); tre, fps, tam = [], {}, []
    async def gom():
        d = await g.evaluate("({t:window.__tre||[],f:window.__fps||{}})"); tre.extend(d["t"]); [fps.setdefault(k, []).extend(v[1:]) for k, v in d["f"].items()]; await g.evaluate("window.__tre=[],window.__fps={}")
    khoa = {str(i): T.cau(T.K, i)["k"] for i in range(T.N)}
    async def tay(p, ten, w, h):
        x = await M.hs(ma, ten, w, h); await x.evaluate("k=>window.__key=k", khoa); tam.append(x); return x
    dt = await tay(M, "Nguyễn Minh Khôi", 390, 844); em = [Em(T, i) for i in range(25)]; [e.start() for e in em]; muon = Em(T, 25, 1)
    kt(f"{khu}: phòng chờ đủ 26 em", await cho(g, "document.querySelector('.ch-d b') && /^26/.test(document.querySelector('.ch-d b').textContent)", 20000)); await anh(g, f"tran_{khu}_cho")
    bot = True
    async def lam_bai():
        while bot:
            for x in list(tam):
                try: await x.evaluate(TAY)
                except Exception: pass
            await asyncio.sleep(.35)
    chay_tay = asyncio.create_task(lam_bai()); t0 = time.time(); await g.click(".ch-b .nc"); kt("  bấm Bắt đầu: đếm ngược rồi vào trận", await man(g, "dem") and await man(g, {"nhip": "lam", "tinh": "tinh", "dan": "dan"}[khu]))
    giay = lambda: time.time() - t0
    async def den(s):
        while giay() < s: await asyncio.sleep(.1)
    async def buoc_gv():  # thầy cô dẫn: đợi gần đủ bài thì công bố, xem bảng, sang câu
        while T.tt != "end":
            await asyncio.sleep(.4)
            if T.tt != "run": continue
            try: m = await g.evaluate("document.documentElement.dataset.man"); n = await g.evaluate("(document.querySelector('.da-d b')||{textContent:''}).textContent")
            except Exception: continue  # đúng lúc trang đang tải lại
            if m == "xep" or (m == "dan" and (await g.query_selector("#dh") is None or int((re.match(r"\d+", n) or ["0"])[0]) >= len(em) - 1)):
                await asyncio.sleep(1.2)
                try: await g.click(".da-n .nc, .le-n", timeout=1500)
                except Exception: pass
    dan = asyncio.create_task(buoc_gv()) if gv else None
    await den(12); em[4].mat = 8; em[8].roi = 7; await den(18); muon.start(); await tay(M, "Lê Thảo Vy", 1080, 810); kt("  hai em vào muộn: màn chiếu đủ 28", await cho(g, "()=>(L360.AHost.rows()||[]).length===28", 25000)); await anh(g, f"tran_{khu}_giua")
    kt("  em rời màn hình được báo", await cho(g, "id=>{const r=L360.AHost.rows().find(r=>r.uid===id);return r&&r.viol.length>0}", 25000, em[8].uid))
    await den(30); await gom(); a = await g.evaluate("L360.AHost.rows().reduce((s,r)=>s+r.done,0)"); await g.reload(); ok = await cho(g, "a=>window.L360&&L360.AHost&&(L360.AHost.rows()||[]).reduce((s,r)=>s+r.done,0)>=a", 20000, a); kt("  tải lại màn chiếu: bài không mất, vẫn đúng màn", ok and await man(g, "lam|tinh|dan|xep")); print(f"       tải lại xong sau {giay() - 30:.1f} giây (gồm cả nạp trang)")
    await den(42); dung = [time.time()]; await g.click("[data-a=pause]"); kt("  Tạm dừng: màn chiếu và máy em cùng dừng", await cho(g, "document.querySelector('.nghi')") and T.tt in ("pause", "run")); await asyncio.sleep(1); n1 = await g.evaluate("L360.AHost.rows().reduce((s,r)=>s+r.done,0)"); await asyncio.sleep(3.5); n2 = await g.evaluate("L360.AHost.rows().reduce((s,r)=>s+r.done,0)"); await anh(tam[0], f"tran_{khu}_nghi"); kt("  lúc tạm dừng không ai gửi thêm bài", n2 == n1, (n1, n2))
    dung.append(time.time()); await g.click(".nghi [data-a=pause]"); kt("  Tiếp tục: bài chạy tiếp", await cho(g, "n=>!document.querySelector('.nghi') && L360.AHost.rows().reduce((s,r)=>s+r.done,0)>n", 25000, n2) if khu != "dan" else await cho(g, "!document.querySelector('.nghi')"))
    await den(55); await gom(); await M.T.set_offline(True); await asyncio.sleep(6); mang = await cho(g, "document.querySelector('.o-m p')", 12000); await M.T.set_offline(False); kt("  máy thầy cô rớt mạng: báo đang nối lại, rồi tự nối", mang and await cho(g, "!document.querySelector('.o-m p')", 45000)); await g.evaluate("window.__tre=[]")
    het = {"nhip": 240, "tinh": 270, "dan": 230}[khu]; kt("  cả lớp làm hết bài", await cho(g, "()=>{const k=document.querySelector('[data-a=ket2]'),m=document.documentElement.dataset.man;return k||/buc|dinh/.test(m)||L360.AHost.rows().every(r=>r.fin)}", int((het - giay()) * 1000)) or khu == "tinh", await g.evaluate("L360.AHost.rows().filter(r=>!r.fin).map(r=>r.show+' '+r.done)")); await gom(); await anh(g, f"tran_{khu}_cuoi")
    # số trên màn khớp với tính lại từ dữ liệu máy chủ
    D = db(f"arena/s/{ma}"); r1 = await g.evaluate("L360.AHost.rows().map(r=>[r.uid,r.game,r.done,r.ok]).sort()"); r2 = await g.evaluate("D=>L360.Arena.board(Object.assign(D,{code:'x'})).map(r=>[r.uid,r.game,r.done,r.ok]).sort()", D); kt("  điểm trên màn chiếu khớp máy chủ, đủ 28 em", r1 == r2 and len(r1) == 28, [x for x in zip(r1, r2) if x[0] != x[1]][:3])
    if khu == "nhip": kt("  chữ số trên bảng khớp điểm đã tính", await cho(g, "()=>L360.AHost.rows().every(r=>{const e=document.querySelector(`.xh[data-hs=\"${r.uid}\"] .xh-s b`);return e&&Number(e.textContent.replace(/\\D/g,''))===r.game})", 6000))
    print(f"       trận dài {giay():.0f} giây, {sum(x[2] for x in r1)} câu trả lời")
    if T.tt != "end":
        await g.click("[data-a=ket2]") if await g.query_selector("[data-a=ket2]") else await g.click("[data-a=end]"); await asyncio.sleep(.5)
        if await g.query_selector(".hh-n[data-k='1']"): await g.click(".hh-n[data-k='1']")
    kt("  vinh danh", await man(g, "buc|dinh", 15000)); await asyncio.sleep(11); await anh(g, f"tran_{khu}_vinhdanh"); await gom(); bot = False; kt("  máy em sang kết quả", await cho(tam[0], "/^kq/.test((document.querySelector('.man')||{dataset:{}}).dataset.ten||'')", 20000)); await anh(tam[0], f"tran_{khu}_hs_kq"); await g.keyboard.press("Space"); kt("  bấm tiếp: Tổng kết đủ 28 hàng", await man(g, "tong") and await cho(g, "document.querySelectorAll('.tk-x tbody tr').length===28")); await anh(g, f"tran_{khu}_tong"); await gom()
    for x in tam:
        for ms, luc, _ in (await x.evaluate("(window.__bot||{}).lau||[]")): print(f"       lần chờ {ms} ms: chạm ở giây {luc / 1000 - t0:.1f}, trong lúc tạm dừng (giây {dung[0] - t0:.1f} đến {dung[1] - t0:.1f}): {dung[0] - 1 <= luc / 1000 <= dung[1]}")
    cham = [y for x in tam for y in (await x.evaluate("(window.__bot||{tre:[]}).tre"))]
    print(f"   SỐ LIỆU {khu}: bài tới màn chiếu (ms): {so(tre)} ({len(tre)} bài) " + (f" · {T.tre} bài tới sau khi đã công bố, bị chặn đúng luật" if gv else f" · chạm tới lúc thấy đúng sai (ms): {so(cham)} ({len(cham)} lần)")); print("           khung hình/giây ở màn chiếu: " + " · ".join(f"{k} {round(statistics.median(v))} (thấp nhất {min(v)})" for k, v in fps.items() if v))
    kt("  luật không từ chối lần ghi hợp lệ nào", len(T.tuchoi) == 0, T.tuchoi[:6]); kt("  không lần ghi nào hỏng đường truyền", T.hong == 0, T.hong); T.chay = False; T.tt = "end"; chay_tay.cancel(); dan and dan.cancel()
    for x in tam: await x.context.close()
    await g.close()

async def ham(M):
    await M.vao_gv()
    for k in sys.argv[1:] or ["nhip", "tinh", "dan"]:
        try: await mot_tran(M, k)
        except Exception as e: kt(f"{k}: chạy tới cuối", False, f"{type(e).__name__}: {str(e)[:300]}")
chay(ham)
