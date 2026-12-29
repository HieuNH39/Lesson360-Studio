#!/usr/bin/env python3
"""Sinh các trang HTML. Chạy lại sau khi sửa tệp JS, CSS, dữ liệu hoặc bài mẫu.
Trang nào nạp tệp nào: xem và sửa trong tools/trang/ (tệp này không chứa danh sách, nên các nhóm gộp nhánh không đụng nhau):
  tools/trang/<trang>.json   ten, moTa, js, css; tuỳ trang có thêm font, mau (màu thanh trình duyệt), them (thẻ trong head), than (phần thân), sanKhau, khungCho, bieuTuong
  tools/trang/<bộ>.txt       một bộ tệp dùng chung, mỗi dòng một tệp; trong js viết "@<bộ>" để nạp cả bộ. "@baimau" = mọi tệp packs/*.js
  tools/trang/luc-chay.txt   tệp nạp lúc chạy, không trang nào nạp sẵn
  tools/trang/arena-cu.json  ba trang 360° Arena bản đang chạy; có tools/trang/arena*.json riêng thì mục nào khai ở đó thay mục cùng tên ở đây"""
import base64, os, glob, hashlib, re, json, time
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DT = os.path.join(root, "tools/trang")
def bo(ten):
    if ten == "baimau": return sorted(os.path.relpath(p, root) for p in glob.glob(os.path.join(root, "packs/*.js")))
    p = os.path.join(DT, ten + ".txt")
    if not os.path.exists(p) and ten == "tohe": return sorted(os.path.relpath(p, root) for p in glob.glob(os.path.join(root, "js/tohe/*.js"))) + ["js/core/tohe.js"]
    ds = [x.strip() for x in open(p, encoding="utf-8") if x.strip() and not x.startswith("#")]
    return list(dict.fromkeys(ds))  # hai nhánh cùng thêm một tệp thì chỉ nạp một lần
PAGES = {}
_cu = os.path.join(DT, "arena-cu.json")
if os.path.exists(_cu): PAGES.update(json.load(open(_cu, encoding="utf-8")))
for p in sorted(glob.glob(os.path.join(DT, "*.json"))):
    n = os.path.basename(p)[:-5]
    if n != "arena-cu": PAGES[n + ".html"] = {**PAGES.get(n + ".html", {}), **json.load(open(p, encoding="utf-8"))}
for n, c in PAGES.items():
    c["tep"] = list(dict.fromkeys(y for x in c["js"] for y in (bo(x[1:]) if x.startswith("@") else [x])))
    thieu = [x for x in c["tep"] + c["css"] + c.get("font", []) if not os.path.exists(os.path.join(root, x))]
    assert not thieu, f"{n}: có tệp không tồn tại: {thieu}"
# Tệp mã không trang nào nạp, cũng không được nạp lúc chạy: hầu như luôn là quên khai trong tools/trang
_nap = {x for c in PAGES.values() for x in c["tep"]}
_ma = "\n".join(open(p, encoding="utf-8").read() for p in glob.glob(os.path.join(root, "js/**/*.js"), recursive=True) if "/vendor/" not in p)
_quen = [x for x in sorted(os.path.relpath(p, root) for d in ("core", "activities", "data", "pages") for p in glob.glob(os.path.join(root, f"js/{d}/*.js"))) if x not in _nap and x not in _ma and x not in bo("luc-chay")]
if _quen: print("CHÚ Ý: chưa trang nào nạp", ", ".join(_quen))
# Khung trang hiện ngay khi mở (trước khi tải xong ~35 tệp mã và đăng nhập): dựng lại thanh trên + menu dọc từ ảnh chụp
# trang trước (sessionStorage, do js/core/shell.js lưu khi rời trang), đánh dấu đúng mục đang mở. Không có ảnh chụp thì bỏ qua.
BOOT = (
    "(function(){try{var r=document.documentElement,a=document.getElementById('app');r.classList.add('l360-boot');"
    "if(/giaodien=ngang/.test(location.search)||localStorage.getItem('l360:menu')==='ngang')return;"
    "var s=JSON.parse(sessionStorage.getItem('l360:shell')||'null');if(!s||s.v!==1||!s.h||!s.a)return;"
    "var f=(location.pathname.split('/').pop()||'index.html').toLowerCase(),home=f==='index.html',sub=__SUB__;if(f==='studio.html')f='giaoan.html';"
    "a.innerHTML=s.h+s.a+'<div class=\"sb-scrim no-print\" id=\"sbScrim\"></div><main class=\"wrap l360-wait\"></main>';"
    "r.classList.add('sb','app');r.classList.remove('sb-live','sb-open');r.classList.toggle('sb-mini',localStorage.getItem('l360:sbmini')==='1');"
    "var on=null;[].forEach.call(a.querySelectorAll('.sb-nav a,.sb-foot a'),function(x){var m=(x.getAttribute('href')||'').split('?')[0].toLowerCase()===f;"
    "x.classList.toggle('on',m);if(m){x.setAttribute('aria-current','page');on=x}else x.removeAttribute('aria-current')});"
    "var g=on&&on.closest('.sb-grp'),sm=a.querySelector('.sb-title small'),b=a.querySelector('.sb-title .sb-sub');r.dataset.tone=g?g.getAttribute('data-tone'):'troi';"
    "if(sm)sm.textContent=g?g.querySelector('.sb-g span').textContent:home?'Trang chủ':'Lesson 360° Studio';if(b)b.textContent=sub||(home?'Tổng quan':'');"
    "var nv=a.querySelector('.sb-nav');if(nv&&s.st)requestAnimationFrame(function(){nv.scrollTop=s.st});"
    "var t=a.querySelector('#sbTog');if(t){var mi=r.classList.contains('sb-mini'),l=mi?'Mở rộng menu':'Thu gọn menu',n=t.querySelector('.nl');t.title=l;if(n)n.textContent=l}"
    "}catch(e){}})();"
)
# ?v=<mã nội dung>: trình duyệt luôn tải bản mới sau mỗi lần cập nhật, không trộn mã cũ – mới.
def V(path):
    try:
        return path + "?v=" + hashlib.md5(open(os.path.join(root, path), "rb").read()).hexdigest()[:8]
    except OSError:
        return path
GOC = "https://hieunh39.github.io/Lesson360-Studio/"
BT = """<link rel="icon" href="assets/img/logo-l360.svg" type="image/svg+xml">
<link rel="icon" href="assets/img/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">"""
BT_ARENA = """<link rel="icon" href="assets/img/logo-arena.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/arena-512m.png">"""
# Cảnh Arena: js/canh/*.js và assets/canh/* nạp lúc chạy, không nằm trong trang, nên mã nội dung của chúng ghi thẳng vào js/core/canh.js (BAN)
_cj = os.path.join(root, "js/core/canh.js")
if os.path.exists(_cj):
    _h = hashlib.md5()
    for _f in sorted(glob.glob(os.path.join(root, "js/canh/*.js")) + glob.glob(os.path.join(root, "assets/canh/*"))):
        _h.update(open(_f, "rb").read())
    _t = open(_cj, encoding="utf-8").read()
    _m = re.sub(r'const BAN = "[0-9a-f]+"', f'const BAN = "{_h.hexdigest()[:8]}"', _t, count=1)
    if _m != _t:
        open(_cj, "w", encoding="utf-8").write(_m)
# Trò Sân chơi cũng nạp lúc chạy: mã nội dung ghi vào js/san/chung.js (BAN)
_sj = os.path.join(root, "js/san/chung.js")
if os.path.exists(_sj):
    _h = hashlib.md5()
    for _f in sorted(glob.glob(os.path.join(root, "js/san/*.js"))) + [os.path.join(root, x) for x in ("assets/css/santro.css", "js/core/anhsang.js")]:
        _h.update(re.sub(rb'const BAN = "[0-9a-f]+"', b"", open(_f, "rb").read()))
    _t = open(_sj, encoding="utf-8").read()
    _m = re.sub(r'const BAN = "[0-9a-f]+"', f'const BAN = "{_h.hexdigest()[:8]}"', _t, count=1)
    if _m != _t:
        open(_sj, "w", encoding="utf-8").write(_m)
# Chính sách nội dung (CSP): trình duyệt chỉ chạy mã nằm trong tệp của ứng dụng. Mã chèn qua ô nhập, bài nộp (<img onerror=…>, <script>…) bị chặn
# ngay cả khi một chỗ nào đó quên thoát kí tự. Đoạn mã viết thẳng trong trang và các onclick cố định trong mã nguồn được nhận bằng mã băm.
def bam(ma): return "'sha256-" + base64.b64encode(hashlib.sha256(ma.encode()).digest()).decode() + "'"
def ma_noi_tuyen():
    ds = set()
    for f in sorted(glob.glob(os.path.join(root, "js/**/*.js"), recursive=True)):
        if "/vendor/" in f: continue
        t = open(f, encoding="utf-8").read()
        for m in re.findall(r"""\son(?:click|change|input|load|error|submit)=(?:"([^"]*)"|'([^']*)')""", t):
            v = m[0] or m[1]
            assert "${" not in v, f"{os.path.relpath(f, root)}: thuộc tính on… có biến bị chính sách bảo mật chặn, dùng addEventListener: {v[:80]}"
            ds.add(v)
        ds.update(m for m in re.findall(r"<script>(.*?)<\\/script>", t, re.S) if "${" not in m)
    return [bam(x) for x in sorted(ds) if x]
NOI_TUYEN = ma_noi_tuyen()
def csp(html):
    rieng = [bam(x) for x in re.findall(r"<script>(.*?)</script>", html, re.S)]
    may = "http://127.0.0.1:* http://localhost:*"  # Firebase giả lập khi kiểm thử trên máy
    return "; ".join([
        "default-src 'self'",
        "script-src 'self' 'wasm-unsafe-eval' 'unsafe-hashes' " + " ".join(rieng + NOI_TUYEN) + " https://apis.google.com https://www.gstatic.com https://*.firebasedatabase.app https://*.firebaseio.com",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https: http:",
        "media-src 'self' data: blob: https:",
        "font-src 'self' data:",
        f"connect-src 'self' data: blob: https: wss: {may} ws://127.0.0.1:* ws://localhost:*",
        "frame-src 'self' data: blob: https:",
        "worker-src 'self' blob:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
    ])
TRANG = {}
FONT = ["assets/fonts/be-vietnam-pro-400-normal.woff2", "assets/fonts/be-vietnam-pro-700-normal.woff2"]
for name, c in PAGES.items():
    stage = c.get("sanKhau", False)  # màn chiếu, máy học sinh: giữ cỡ chữ gốc, không khung chờ, không sáng/tối
    body = c.get("than", '<div id="app"></div>')
    if not stage and c.get("khungCho", True):
        page = next(x for x in reversed(c["tep"]) if x.startswith("js/pages/"))
        m = re.search(r'sub: "([^"]+)"', open(os.path.join(root, page), encoding="utf-8").read())
        body += "\n<script>" + BOOT.replace("__SUB__", json.dumps(m.group(1) if m else "", ensure_ascii=False)) + "</script>"
    # Trang của giáo viên: lớp "app" + chọn sáng/tối ngay khi tải (tránh nháy màu)
    head_js = "" if stage else ("<script>try{var t=localStorage.getItem('l360:theme'),d=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);"
                                "document.documentElement.dataset.theme=d?'dark':'light'}catch(e){}</script>\n")
    phong = "\n".join(f'<link rel="preload" href="{x}" as="font" type="font/woff2" crossorigin>' for x in c.get("font", FONT))
    css = "\n".join(f'<link rel="stylesheet" href="{V(x)}">' for x in c["css"])
    # Chrome, Edge, Cốc Cốc thôi tải trước mã khi trang có thẻ meta chính sách nội dung, nên từng tệp mã phải chờ nhau (50 tệp × 0,3 giây).
    # Khai trước cả danh sách ở đây thì mọi tệp tải cùng lúc; thứ tự chạy vẫn theo các thẻ <script> cuối trang. Đo lại: python3 tools/do_tai_trang.py
    truoc = "\n".join(f'<link rel="preload" href="{V(x)}" as="script">' for x in c["tep"])
    html = f'''<!doctype html>
<html lang="vi" class="{'stage-page' if stage else 'app'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
{'' if stage else '<meta name="l360-ban" content="@BAN@">' + chr(10)}<title>{c["ten"]}</title>
<meta name="description" content="{c.get('moTa', 'Lesson 360° Studio – Xưởng AI kiến tạo bài học số từ giáo án. Trường TH, THCS & THPT FPT Bắc Giang.')}">
<meta name="theme-color" content="{c.get('mau', '#F4F7FA')}">{"".join(chr(10) + x for x in c.get("them", []))}
{head_js}
{BT_ARENA if c.get("bieuTuong") == "arena" else BT}
{phong}
{css}
{truoc}
</head>
<body>
{body}
<div id="toast"></div>
''' + "\n".join(f'<script src="{V(s)}"></script>' for s in c["tep"]) + "\n</body>\n</html>\n"
    # Đặt ngay sau charset để có hiệu lực trước mọi đoạn mã
    html = html.replace('<meta charset="utf-8">\n', '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="' + csp(html) + '">\n', 1)
    TRANG[name] = html
# Mã bản cập nhật: đổi khi bất kì tệp mã, giao diện, dữ liệu nào đổi. Trang ghi mã đang chạy, phienban.json ghi mã trên máy chủ
# kèm nội dung các lần cập nhật (data/capnhat.json); js/core/capnhat.js so hai mã để báo cho giáo viên.
CN = json.load(open(os.path.join(root, "data/capnhat.json"), encoding="utf-8"))
assert [b["id"] for b in CN] == sorted({b["id"] for b in CN}, reverse=True), "data/capnhat.json: bản mới nhất đứng đầu, id không trùng"
assert all(b["ten"].strip() and b["muc"] for b in CN), "data/capnhat.json: thiếu tên hoặc nội dung"
h = hashlib.md5("".join(TRANG[n] for n in sorted(TRANG)).encode())
for d in ("js", "assets/css", "data", "packs"):
    for f in sorted(p for p in glob.glob(os.path.join(root, d, "**/*"), recursive=True) if os.path.isfile(p) and not os.path.basename(p).startswith(".")):
        h.update(open(f, "rb").read())
ma, pb = h.hexdigest()[:8], os.path.join(root, "phienban.json")
cu = json.load(open(pb, encoding="utf-8")) if os.path.exists(pb) else {}
luc = cu["luc"] if cu.get("ma") == ma else int(time.time())
json.dump({"ma": ma, "luc": luc, "ban": CN[:12]}, open(pb, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
for name, html in TRANG.items():
    open(os.path.join(root, name), "w", encoding="utf-8").write(html.replace("@BAN@", f"{ma}|{CN[0]['id']}|{luc}"))
print("Bản", ma, CN[0]["id"])
print("Đã sinh", len(PAGES), "trang;", len(bo("baimau")), "bài mẫu")
