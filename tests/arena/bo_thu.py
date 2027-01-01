"""Bộ chạy thử 360° Arena trên Firebase giả lập (không chạm dữ liệu thật).
  Khởi động giả lập:  firebase emulators:start --only auth,database --project demo-l360   (luật lấy từ firebase/database.rules.json)
  Biến môi trường:    WT = thư mục mã nguồn (mặc định: kho này) · DBP, AUP = cổng database, auth (9000, 9099) · ANH = thư mục lưu ảnh chụp (bỏ trống thì không chụp)
                      TRINHDUYET = chromium hoặc webkit (nhân của Safari; trang được phục vụ qua một máy chủ nhỏ ở 127.0.0.1) · THANHKEO=1: ảnh chụp có cả thanh kéo
Trang được phục vụ thẳng từ thư mục mã nguồn, mọi địa chỉ mạng khác đều bị chặn. Tên học sinh là tên giả lập."""
import asyncio, json, os, random, re, sys, threading, time, urllib.parse, urllib.request
from playwright.async_api import async_playwright

GOC = os.environ.get("WT") or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
DBP, AUP, ANH = os.environ.get("DBP", "9000"), os.environ.get("AUP", "9099"), os.environ.get("ANH", "")
B, NS = "https://hieunh39.github.io/Lesson360-Studio/", "demo-l360-default-rtdb"
TS = {".sv": "timestamp"}
MIME = dict(html="text/html; charset=utf-8", js="text/javascript; charset=utf-8", css="text/css; charset=utf-8", json="application/json", svg="image/svg+xml", png="image/png", jpg="image/jpeg", webp="image/webp", woff2="font/woff2", mp3="audio/mpeg")
TEN = "Hoài An|Gia Bảo|Minh Châu|Thuỳ Dương|Quốc Đạt|Hương Giang|Ngọc Hà|Đức Huy|Khánh Linh|Tuấn Kiệt|Bảo Long|Phương Mai|Hải Nam|Bích Ngọc|Yến Nhi|Hồng Phúc|Minh Quân|Như Quỳnh|Thái Sơn|Thanh Tâm|Phương Thảo|Đức Thịnh|Anh Thư|Thu Trang|Quang Trung|Cẩm Tú|Hà Vy|Hải Yến|Trường An|Diệu Anh|Nhật Bình|Kim Chi|Việt Cường|Mỹ Duyên|Tiến Đạt|Trà Giang|Thu Hằng|Quang Hải|Mai Hương|Gia Khánh|Đăng Khoa|Thuỳ Linh|Hoàng Long|Trà My|Bảo Nam|Kim Ngân|Thảo Nguyên|Minh Nhật|Lan Phương|Anh Tú".split("|")

def _goi(m, u, b=None):
    r = urllib.request.Request(u, data=None if b is None else json.dumps(b).encode(), method=m, headers={"Content-Type": "application/json", "Authorization": "Bearer owner"})
    return json.loads(urllib.request.urlopen(r).read() or b"null")
def db(p, b=None, m="GET"): return _goi(m, f"http://127.0.0.1:{DBP}/l360/{p}.json?ns={NS}", b)
def ghi(p, o): return _goi("PATCH", f"http://127.0.0.1:{DBP}/l360/{p}.json?ns={NS}", o)

EMAIL, MK = "gv.thu@fpt.edu.vn", "test-1234"
def tai_khoan():
    a = f"http://127.0.0.1:{AUP}/identitytoolkit.googleapis.com/v1/"
    k = {"email": EMAIL, "password": MK, "returnSecureToken": True}
    try: r = _goi("POST", a + "accounts:signUp?key=fake", k)
    except Exception: r = _goi("POST", a + "accounts:signInWithPassword?key=fake", k)
    uid = r["localId"]
    _goi("POST", a + "projects/demo-l360/accounts:update", {"localId": uid, "emailVerified": True})
    db("teachers/" + uid, {"name": "Giáo viên thử", "acc": "gvthu", "email": EMAIL, "subjects": ["lich-su"], "dept": "khxh", "role": "admin"}, "PUT"); db("admins/" + uid, True, "PUT")
    db("classes/2026-2027/8athu", {"ten": "8A thử", "khoi": 8, "hs": TEN[:28], "n": 28}, "PUT")
    return uid

_c = open(GOC + "/js/config.js", encoding="utf-8").read()
_c = re.sub(r'(apiKey\s*:\s*)"[^"]*"', r'\1"fake"', _c); _c = re.sub(r'(databaseURL\s*:\s*)"[^"]*"', rf'\1"http://127.0.0.1:{DBP}/?ns={NS}"', _c); _c = re.sub(r'(projectId\s*:\s*)"[^"]*"', r'\1"demo-l360"', _c)
_c += '\ndocument.addEventListener("DOMContentLoaded",()=>document.head.insertAdjacentHTML("beforeend","<style>.firebase-emulator-warning,.cn-the{display:none!important}</style>"));'
_c += '\n(window.L360_CONFIG||(window.L360&&L360.cfg)||{}).emulator={host:"127.0.0.1",dbPort:%s,authPort:%s};' % (DBP, AUP)
if os.environ.get("TRINHDUYET") == "webkit": # WebKit chặn trang https gọi máy chủ giả lập http
    import http.server
    class _May(http.server.BaseHTTPRequestHandler):
        def log_message(s, *a): pass
        def do_GET(s):
            f = urllib.parse.unquote(s.path.split("?")[0]).lstrip("/") or "index.html"; d = _c.encode() if f == "js/config.js" else open(f"{GOC}/{f}", "rb").read() if os.path.isfile(f"{GOC}/{f}") else None
            s.send_response(404 if d is None else 200); s.send_header("Content-Type", MIME.get(f.rsplit(".", 1)[-1], "application/octet-stream")); s.send_header("Content-Length", str(len(d or b""))); s.end_headers()
            try: s.wfile.write(d or b"")
            except OSError: pass
    _may = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _May); threading.Thread(target=_may.serve_forever, daemon=True).start(); B = f"http://127.0.0.1:{_may.server_address[1]}/"
async def ngu_canh(br, w=1600, h=900, **k):
    c = await br.new_context(service_workers="block", bypass_csp=os.environ.get("CSP") != "1", viewport={"width": w, "height": h}, **k)
    async def phuc_vu(r):
        u = r.request.url
        if u.startswith(("data:", "blob:")) or re.match(r"(https?|wss?)://(localhost|127\.0\.0\.1)", u): return await r.continue_()
        if not u.startswith(B): return await r.abort()
        f = urllib.parse.unquote(u[len(B):].split("?")[0].split("#")[0]) or "index.html"
        if f == "js/config.js": return await r.fulfill(content_type="text/javascript", body=_c)
        if not os.path.isfile(f"{GOC}/{f}"): return await r.fulfill(status=404, body="")
        if os.environ.get("TRE"): await asyncio.sleep(float(os.environ["TRE"])) # TRE=0.3: mỗi tệp tĩnh tới chậm 0,3 giây như mạng thật
        if f.endswith(".html") and os.environ.get("CSP") == "1": # CSP=1: giữ chính sách bảo mật như trang thật, chỉ thêm máy chủ giả lập
            return await r.fulfill(content_type="text/html; charset=utf-8", body=open(f"{GOC}/{f}", encoding="utf-8").read().replace("https://*.firebaseio.com;", "https://*.firebaseio.com http://127.0.0.1:*;", 1).replace("frame-src 'self'", "frame-src 'self' http://127.0.0.1:*", 1))
        await r.fulfill(path=f"{GOC}/{f}", headers={"Content-Type": MIME.get(f.rsplit(".", 1)[-1], "application/octet-stream"), "Access-Control-Allow-Origin": "*"})
    await c.route("**/*", phuc_vu)
    return c

# ---------- Bộ câu thử: đủ dạng thường gặp, đáp án đúng xoay vòng A–D ----------
def bo(n=12):
    L = [("mcq", "Khởi nghĩa Tây Sơn bùng nổ năm 1771 ở vùng nào?", ["Tây Sơn thượng đạo", "Lam Sơn", "Yên Thế", "Ba Tơ"], "0"), ("mcq", "Trận Rạch Gầm – Xoài Mút đánh tan quân nào?", ["Quân Xiêm", "Quân Thanh", "Quân Pháp", "Quân Minh"], "0"),
         ("mcq", "Nguyễn Huệ lên ngôi năm 1788, lấy niên hiệu là gì?", ["Quang Trung", "Thái Đức", "Gia Long", "Cảnh Thịnh"], "0"), ("tf", "Đọc các nhận định về phong trào Tây Sơn.", ["Lật đổ cả chúa Nguyễn và chúa Trịnh.", "Thất bại trước quân Thanh ở Ngọc Hồi.", "Đánh tan quân Xiêm năm 1785.", "Kết thúc năm 1789."], "1010"),
         ("dien", "Chữ viết được Quang Trung đề cao là chữ gì?", ["Nôm", "chữ Nôm"], ""), ("multi", "Những việc nào là chính sách của Quang Trung?", ["Ban Chiếu lập học", "Dùng chữ Nôm trong thi cử", "Đóng cửa hoàn toàn với nước ngoài", "Cấp thẻ tín bài"], "0,1,3")]
    o = []
    for i in range(n):
        t, q, op, k = L[i % len(L)]; op = list(op)
        if t == "mcq": j = (i * 3 + 1) % 4; op[0], op[j] = op[j], op[0]; k = str(j)
        o.append(dict(id=f"c{i}", type=t, q=q if i < len(L) else f"{q} ({i + 1})", mat="", opts=op, rs=[], key=k, exp="Xem lại bài Phong trào Tây Sơn.", lv="B", tag="Phong trào Tây Sơn", pt=1, time=0, img="", media="", nodau=1 if t == "dien" else 0))
    return o
async def tao(t, meta=None, cfg=None, n=12, ten="Phong trào Tây Sơn"):
    """Tạo phiên bằng chính A.create của ứng dụng; trả về mã phòng."""
    m = dict(mode="toc", kind="live", pace="hs", status="wait", show=2, review=2, edit=False, tries=1); m.update(meta or {})
    c = dict(khu="nhip", cd="phoden", kc="dua", gm=0, time=30, tg="nhanh", lb=True, exp=True, pw=2, em=True, tf="bo", shufQ=True, shufO=True, theo=True); c.update(cfg or {}); m["cfg"] = {k: v for k, v in c.items() if v is not None}
    return await t.evaluate("([q,m,t])=>L360.Arena.create(L360.store.auth.user.uid,{title:t,id:'bothu'},q,m)", [bo(n), m, ten])
TINH = ({"show": 2, "tries": 0}, {"khu": "tinh", "cd": "hoanglien", "kc": "dinh", "tg": "khong", "time": 0, "pw": False, "goal": 80, "va": 99, "chang": 1})

class Lop:
    """Học sinh ảo ghi thẳng bằng quyền chủ, đúng khuôn dữ liệu của máy học sinh. tai: khả năng làm đúng."""
    def __init__(s, ma, n=28, hat=1):
        s.ma, s.R, s.dung = ma, random.Random(hat), False
        s.m = db(f"arena/s/{ma}/meta"); s.N = s.m["n"]; s.K = db(f"arena/s/{ma}/key"); s.Q = db(f"arena/s/{ma}/q")
        c = "0123456789ab"
        s.hs = [dict(id=f"ao{ma[-3:]}{i:02d}", ten=TEN[i % 50] + (f" {i // 50 + 1}" if i > 49 else ""), tai=.42 + .55 * s.R.random(), nhanh=.5 + s.R.random(), av="~" + "".join(random.Random(i * 77 + 5).choice(c) for _ in range(13)), lan={}) for i in range(n)]
    def gui(s, o): ghi(f"arena/s/{s.ma}", o)
    def vao(s, a=0, b=None):
        o = {}
        for h in s.hs[a:b]: o[f"p/{h['id']}"] = {"name": h["ten"], "av": h["av"], "try": 1, "at": TS, "dev": "iPad"}; o[f"on/{h['id']}"] = {"d": 1, "t": TS}
        s.gui(o)
    def dap(s, i, dung):
        g = lambda d: d.get(str(i)) if isinstance(d, dict) else d[i]
        q, k = g(s.Q), g(s.K)["k"]
        if q["type"] == "dien": return "chữ Nôm" if dung else "chữ Hán"
        if q["type"] == "tf": return k if dung else k[:-1] + ("1" if k[-1] == "0" else "0")
        if q["type"] == "multi": return k if dung else "0,2"
        return k if dung else str(s.R.choice([x for x in range(4) if str(x) != k]))
    def tl(s, h, i, dung=None, ms=None):
        k = h["lan"].get(i, 0); h["lan"][i] = k + 1; o = i + s.N * k
        if dung is None: dung = s.R.random() < min(.97, h["tai"] + .22 * k)
        nay = int(time.time() * 1000); ms = ms or int(3000 + 9000 * h["nhanh"] * s.R.random())
        s.gui({f"st/{h['id']}/1/{o}": nay - ms, f"ans/{h['id']}/1/{o}": {"v": s.dap(i, dung), "t": nay}}); return dung
    def xong(s, h): s.gui({f"done/{h['id']}/1": TS})
    def chay(s, giay=10, phan=1.0):
        tinh = (s.m.get("cfg") or {}).get("khu") == "tinh"; het = time.time() + giay; dich = int(s.N * phan + .5)
        for h in s.hs: h.setdefault("hang", s.R.sample(range(s.N), s.N)); h.setdefault("lam", 0)
        moi = {h["id"]: time.time() + s.R.random() * giay / s.N for h in s.hs}
        while time.time() < het and not s.dung:
            for h in s.hs:
                q = h["hang"]
                if not q or time.time() < moi[h["id"]] or (not tinh and h["lam"] >= dich): continue
                i = q.pop(0); d = s.tl(h, i); h["lam"] += 1
                if tinh and not d: q.insert(min(4, len(q)), i)
                if not q: s.xong(h)
                moi[h["id"]] = time.time() + giay / s.N / (1.7 if tinh else 1.25) * h["nhanh"] * (.6 + .8 * s.R.random())
            time.sleep(.04)
    def nen(s, *a, **k): t = threading.Thread(target=s.chay, args=a, kwargs=k, daemon=True); t.start(); return t

# ---------- Đếm kết quả ----------
KQ = dict(dat=0, truot=[])
def kt(ten, ok, them=""):
    if ok: KQ["dat"] += 1
    else: KQ["truot"].append(ten)
    print(("ĐẠT   " if ok else "TRƯỢT ") + ten + ("" if ok or them == "" else f"  → {str(them)[:300]}"), flush=True)
def ket_qua(loi=()):
    kt("không có lỗi mã trên trang nào", not loi, sorted(set(loi)))
    print(f"{KQ['dat']}/{KQ['dat'] + len(KQ['truot'])} đạt"); return 1 if KQ["truot"] else 0
async def anh(g, ten):
    if ANH: await g.screenshot(path=f"{ANH}/{ten}.jpg", type="jpeg", quality=82)
async def cho(g, js, ms=9000, arg=None):
    """Đợi điều kiện đúng; trả về True/False thay vì ném lỗi."""
    if os.environ.get("CSP") == "1" or os.environ.get("TRINHDUYET") == "webkit": # chính sách bảo mật của trang chặn eval mà wait_for_function cần, nên tự hỏi lại theo nhịp
        het = time.time() + ms / 1000
        while time.time() < het:
            try:
                if await g.evaluate(js, arg): return True
            except Exception: pass
            await asyncio.sleep(.04)
        return False
    try: await g.wait_for_function(js, arg=arg, timeout=ms); return True
    except Exception: return False

class May:
    """Các máy trong một buổi thử: gv (trang quản lí, điều khiển), chieu(ma), hs(ma, tên)."""
    def __init__(s, br): s.br, s.loi = br, []
    def nghe(s, g, ten): g.on("pageerror", lambda e: s.loi.append(f"{ten}: {str(e)[:240]}")); g.on("console", lambda m: s.loi.append(f"{ten}: {m.text[:240]}") if "Content Security Policy" in m.text else None); return g
    async def vao_gv(s, w=1366, h=768):
        s.T = await ngu_canh(s.br, w, h, accept_downloads=True); t = s.nghe(await s.T.new_page(), "giáo viên")
        await t.goto(B + "arena.html"); await t.wait_for_function("window.L360 && L360.store"); await t.wait_for_timeout(800)
        await t.evaluate("([e,m])=>L360.store.auth.signInTeacher(e,m)", [EMAIL, MK]); await t.wait_for_timeout(700); await t.goto(B + "arena.html"); await t.wait_for_selector(".gv")
        s.uid = await t.evaluate("L360.store.auth.user.uid"); s.gv = t; return t
    async def chieu(s, ma, w=1600, h=900):
        g = s.nghe(await s.T.new_page(), "màn chiếu"); await g.set_viewport_size({"width": w, "height": h}); await g.goto(B + f"arenachieu.html?ma={ma}"); await cho(g, "document.querySelector('.man') && !document.querySelector('.m-loi')"); return g
    async def hs(s, ma, ten=None, w=390, h=844, **k):
        k.setdefault("has_touch", True); c = await ngu_canh(s.br, w, h, **k); g = s.nghe(await c.new_page(), f"học sinh {ten or ''}"); await g.goto(B + f"arenachoi.html?ma={ma}")
        if ten: await g.wait_for_selector("#nm", timeout=20000); await g.fill("#nm", ten); await g.keyboard.press("Enter")
        return g
def chay(ham):
    async def main():
        khoa = None
        try:
            import fcntl
            if os.path.isdir("/home/claude/ra"):  # máy dựng dùng chung: tối đa ba trình duyệt cùng lúc
                while not khoa:
                    for i in (1, 2, 3):
                        f = open(f"/home/claude/ra/khoa{i}", "w")
                        try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); khoa = f; break
                        except OSError: f.close()
                    else: await asyncio.sleep(1.5)
        except ImportError: pass
        tai_khoan()
        async with async_playwright() as p:
            tuy = dict(ignore_default_args=["--hide-scrollbars"]) if os.environ.get("THANHKEO") and os.environ.get("TRINHDUYET", "chromium") == "chromium" else {}
            br = await getattr(p, os.environ.get("TRINHDUYET", "chromium")).launch(**tuy, args=["--mute-audio", "--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessSendPreflights,BlockInsecurePrivateNetworkRequests"] if os.environ.get("TRINHDUYET", "chromium") == "chromium" else [])
            M = May(br)
            try: await ham(M)
            finally: await br.close()
        sys.exit(ket_qua(M.loi))
    asyncio.run(main())
