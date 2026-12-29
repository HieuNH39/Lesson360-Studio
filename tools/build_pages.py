#!/usr/bin/env python3
"""Sinh các trang HTML với cùng một danh sách thư viện (chạy lại khi thêm tệp JS hoặc bài mẫu)."""
import base64, os, glob, hashlib, re, json, time
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORE = ["js/config.js", "js/vendor/qrcode.js", "js/vendor/firebase/firebase-app-compat.js", "js/vendor/firebase/firebase-auth-compat.js", "js/vendor/firebase/firebase-database-compat.js",
        "js/core/util.js", "js/core/dochu.js", "js/core/congthuc.js", "js/core/store.js", "js/core/design.js", "js/core/nhandien.js", "js/core/sound.js", "js/core/ui.js", "js/core/blocks.js", "js/core/khoimon.js", "js/core/khoihinh.js", "js/core/docai.js",
        "js/data/sgk.js", "js/data/sgkkhac.js", "js/data/eduhistory.js", "js/core/curriculum.js", "js/core/pack.js", "js/core/khobai.js", "js/core/nac.js", "js/core/nhanlop.js", "js/core/viec.js", "js/core/khungday.js", "js/core/room.js", "js/core/shell.js", "js/core/capnhat.js", "js/core/lich.js", "js/core/help.js", "js/core/auth.js", "js/core/library.js", "js/core/ppct.js",
        "js/data/heritage-sites.js", "js/activities/basic.js", "js/activities/game.js", "js/activities/interactive.js", "js/activities/group.js", "js/activities/explore.js", "js/activities/web.js", "js/activities/fun.js", "js/activities/thaoluan.js", "js/activities/cungdo.js"]
LOI_HS = {"js/config.js", "js/vendor/firebase/firebase-app-compat.js", "js/vendor/firebase/firebase-auth-compat.js", "js/vendor/firebase/firebase-database-compat.js",
          "js/core/util.js", "js/core/congthuc.js", "js/core/store.js", "js/core/sound.js", "js/core/ui.js", "js/core/blocks.js"}
PACKS = sorted(os.path.relpath(p, root) for p in glob.glob(os.path.join(root, "packs/*.js")))
NH = ["js/core/nh.js", "js/core/nhxuat.js", "js/core/nhai.js", "js/core/nhedit.js", "js/core/nhde.js"]
STUDIO = ["js/data/mucluc.js", "js/data/nlai2422.js", "js/core/monhoc.js", "js/core/architect.js", "js/core/kichban.js", "js/core/loinhac.js", "js/core/images.js", "js/core/khbd.js", "js/core/pptxkhung.js", "js/core/pptxhauki.js", "js/core/pptxkhoi.js", "js/core/pptx.js"]
PAGES = {
    "index.html": ("Lesson 360° Studio – Xưởng AI kiến tạo bài học số từ giáo án", [], True, "js/pages/portal.js", ""),
    "thuvien.html": ("Thư viện bài học – Lesson 360°", [], True, "js/pages/library.js", ""),
    "studio.html": ("Xem và sửa bài – Lesson 360° Studio", STUDIO, True, "js/pages/studio.js", ""),
    "giaovien.html": ("Dạy học – Lesson 360°", ["js/core/nhanxet.js", "js/core/lophoc.js"], True, "js/pages/host.js", ""),
    "manchieu.html": ("Màn chiếu – Lesson 360°", [], True, "js/pages/screen.js", "screen"),
    "hocsinh.html": ("Vào lớp – Lesson 360°", ["js/core/lock.js"], True, "js/pages/student.js", ""),
    "insight.html": ("Dữ liệu 360 – Lesson 360°", ["js/core/architect.js"], True, "js/pages/insight.js", ""),
    "ppct.html": ("Phụ lục 1 – Kế hoạch dạy học môn – Lesson 360°", [], False, "js/pages/ppct.js", ""),
    "taikhoan.html": ("Tài khoản & quản trị – Lesson 360°", [], False, "js/pages/account.js", ""),
    "giaoan.html": ("Soạn bài: giáo án, PowerPoint, tiết học – Lesson 360°", STUDIO, False, "js/pages/giaoan.js", ""),
    "baogiang.html": ("Báo giảng CSDL – Lesson 360°", ["js/core/baogiang.js"], False, "js/pages/baogiang.js", ""),
    "tiendo.html": ("Tiến độ của tổ – Lesson 360°", [], False, "js/pages/tiendo.js", ""),
    "lophoc.html": ("Danh sách lớp – Lesson 360°", ["js/core/lophoc.js"], False, "js/pages/lophoc.js", ""),
    "tronde.html": ("Trộn đề kiểm tra – Lesson 360°", ["js/core/tronde.js"], False, "js/pages/tronde.js", ""),
    "pdf.html": ("Chuyển Word sang PDF – Lesson 360°", ["js/core/word2pdf.js"], False, "js/pages/pdf.js", ""),
    "anhword.html": ("Chuyển ảnh, PDF sang Word – Lesson 360°", ["js/core/anhword.js"], False, "js/pages/anhword.js", ""),
    "checkdiem.html": ("Check điểm – điền và đối chiếu điểm – Lesson 360°", ["js/core/diem.js"], False, "js/pages/checkdiem.js", ""),
    "nganhang.html": ("Ngân hàng câu hỏi (lớp 6–12) – Lesson 360°", NH, False, "js/pages/nganhang.js", ""),
    "taode.html": ("Tạo đề kiểm tra từ ma trận – Lesson 360°", NH, False, "js/pages/taode.js", ""),
    "khode.html": ("Kho đề – Lesson 360°", NH + ["js/core/tronde.js", "js/core/nhimport.js"], False, "js/pages/khode.js", ""),
    "phieu.html": ("Phiếu bài tập, phiếu ôn tập – Lesson 360°", NH, False, "js/pages/phieu.js", ""),
    "hoclieu.html": ("Thư viện học liệu – Lesson 360°", NH, False, "js/pages/hoclieu.js", ""),
    "quantridl.html": ("Quản trị dữ liệu – Ngân hàng & đề – Lesson 360°", NH + ["js/core/tronde.js", "js/core/nhimport.js"], False, "js/pages/quantridl.js", ""),
    "lich.html": ("Lịch & ghi chú – Lesson 360°", [], False, "js/pages/lich.js", ""),
    "ghichep.html": ("Ghi chép cuộc họp – Lesson 360°", ["js/core/ghichep.js"], False, "js/pages/ghichep.js", ""),
    "bieumau.html": ("Kho biểu mẫu – Lesson 360°", [], False, "js/pages/bieumau.js", ""),
    "arena.html": ("360° Arena – Lesson 360° Studio", ["js/core/lophoc.js", "js/core/ve2d.js", "js/core/ve2dao.js", "js/core/ve2dtrum.js", "js/core/nhanvat.js", "js/core/arena.js", "js/core/chude.js", "js/core/arenahost.js", "js/core/arenatao.js", "js/core/arenaedit.js", "js/core/arenaimport.js", "js/core/arenaquet.js"], False, "js/pages/arena.js", "arena"),
    "arenachoi.html": ("360° Arena – Nhập mã phòng để vào trận", ["js/core/ve2d.js", "js/core/ve2dao.js", "js/core/ve2dtrum.js", "js/core/nhanvat.js", "js/core/arena.js", "js/core/chude.js", "js/core/tudo.js", "js/core/trochoi.js", "js/choi/hinh.js", "js/choi/may.js", "js/choi/leo.js", "js/choi/dua.js", "js/choi/trum.js", "js/choi/xay.js", "js/choi/keoco.js", "js/choi/kho.js", "js/choi/tranh.js", "js/choi/dat.js"], False, "js/pages/arenachoi.js", "arena"),
    "arenachieu.html": ("Màn chiếu 360° Arena – Lesson 360°", ["js/core/ve2d.js", "js/core/ve2dao.js", "js/core/ve2dtrum.js", "js/core/nhanvat.js", "js/core/arena.js", "js/core/chude.js", "js/core/arenahost.js", "js/core/sankhau.js"], False, "js/pages/arenachieu.js", "arena"),
    "huongdan.html": ("Hướng dẫn sử dụng – Lesson 360° Studio", [], False, "js/pages/huongdan.js", ""),
}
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
MO_TA = {"arenachoi.html": "360° Arena: học sinh nhập mã phòng 6 chữ số để vào trận ôn tập, không cần tài khoản. Trường TH, THCS & THPT FPT Bắc Giang.", "arena.html": "360° Arena: giáo viên tải câu hỏi từ Word, PDF, Excel, tổ chức thi đấu, trò chơi, kiểm tra và giao bài về nhà."}
THEM = {"arenachoi.html": f'\n<link rel="canonical" href="{GOC}arenachoi.html">\n<link rel="manifest" href="arena.webmanifest">\n<meta name="apple-mobile-web-app-title" content="360° Arena">\n<meta property="og:title" content="Vào phòng 360° Arena">\n<meta property="og:description" content="Nhập mã phòng 6 chữ số để vào trận.">\n<meta property="og:image" content="{GOC}assets/arena/vutru.webp">', "index.html": f'\n<link rel="canonical" href="{GOC}">'}
BT = """<link rel="icon" href="assets/img/logo-l360.svg" type="image/svg+xml">
<link rel="icon" href="assets/img/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">"""
BT_ARENA = """<link rel="icon" href="assets/img/logo-arena.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/arena-512m.png">"""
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
for name, (title, extra, packs, page, kind) in PAGES.items():
    # Máy học sinh trong Arena chỉ cần phần loi: cả lớp vào cùng lúc nên tải càng ít càng nhanh
    loi = [x for x in CORE if x in LOI_HS] if name == "arenachoi.html" else CORE
    scripts = loi + (PACKS if packs else []) + extra + [page]
    css = f'<link rel="stylesheet" href="{V("assets/css/l360.css")}">' + (f'\n<link rel="stylesheet" href="{V("assets/css/screen.css")}">' if kind == "screen" else "") + (f'\n<link rel="stylesheet" href="{V("assets/css/lop.css")}">' if name in ("hocsinh.html", "giaovien.html") else "") + (f'\n<link rel="stylesheet" href="{V("assets/css/san.css" if name == "arenachoi.html" else "assets/css/arena.css")}">' if kind == "arena" else "") + (f'\n<link rel="stylesheet" href="{V("assets/css/choi.css")}">' if name == "arenachoi.html" else "") + (f'\n<link rel="stylesheet" href="{V("assets/css/arenachieu.css")}">' if name == "arenachieu.html" else "") + (f'\n<link rel="stylesheet" href="{V("assets/css/arenagv.css")}">' if name == "arena.html" else "")
    body = '<div class="stage" id="stage"></div>' if kind == "screen" else '<div id="app"></div>'
    stage = name in ("manchieu.html", "hocsinh.html", "arenachoi.html", "arenachieu.html")
    # 360° Arena có khung riêng nên không dựng lại menu của Lesson 360° lúc tải
    if not stage and kind != "screen" and name != "arena.html":
        m = re.search(r'sub: "([^"]+)"', open(os.path.join(root, page), encoding="utf-8").read())
        body += "\n<script>" + BOOT.replace("__SUB__", json.dumps(m.group(1) if m else "", ensure_ascii=False)) + "</script>"
    # Trang của giáo viên: lớp "app" + chọn sáng/tối ngay khi tải (tránh nháy màu); màn chiếu, máy học sinh giữ cỡ chữ gốc.
    head_js = "" if stage else ("<script>try{var t=localStorage.getItem('l360:theme'),d=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);"
                                "document.documentElement.dataset.theme=d?'dark':'light'}catch(e){}</script>\n")
    html = f'''<!doctype html>
<html lang="vi" class="{'stage-page' if stage else 'app'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
{'' if stage else '<meta name="l360-ban" content="@BAN@">' + chr(10)}<title>{title}</title>
<meta name="description" content="{MO_TA.get(name, 'Lesson 360° Studio – Xưởng AI kiến tạo bài học số từ giáo án. Trường TH, THCS & THPT FPT Bắc Giang.')}">
<meta name="theme-color" content="{'#2C1478' if name == 'arenachoi.html' else '#F4F7FA'}">{THEM.get(name, '')}
{head_js}
{BT_ARENA if name in ("arenachoi.html", "arena.html", "arenachieu.html") else BT}
<link rel="preload" href="assets/fonts/be-vietnam-pro-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/be-vietnam-pro-700-normal.woff2" as="font" type="font/woff2" crossorigin>
{css}
</head>
<body>
{body}
<div id="toast"></div>
''' + "\n".join(f'<script src="{V(s)}"></script>' for s in scripts) + "\n</body>\n</html>\n"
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
print("Đã sinh", len(PAGES), "trang;", len(PACKS), "bài mẫu")
