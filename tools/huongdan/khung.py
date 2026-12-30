"""Khung dựng Hướng dẫn sử dụng: cắt ảnh, đánh số trên ảnh, ghép trang A4 (794 × 1123 px)."""
import json, os, re, html, tempfile
from PIL import Image
DAY = os.path.dirname(os.path.abspath(__file__)) + '/'; RP = os.path.abspath(DAY + '../..') + '/'
HD = os.path.join(tempfile.gettempdir(), 'huongdan-l360') + '/'; RA = HD + 'anh/'; os.makedirs(RA, exist_ok=True)  # nơi dựng tạm, ngoài mã nguồn
V5 = DAY + 'goc/'        # ảnh chụp ứng dụng, mỗi điểm giao diện = 2 điểm ảnh
X1 = DAY + 'goc/x1/'     # ảnh lấy từ phim, 1 : 1
SO = json.load(open(V5 + 'so.json'))  # toạ độ nút ghi lúc chụp
TONG = {'troi': ('#1f6db8', '#eaf4fe', '#cbe3fb'), 'tim': ('#4a50ba', '#f0f0fe', '#d9dafb'), 'arena': ('#6a35c9', '#f3eefd', '#dfd2f8'), 'dao': ('#a9522a', '#fdf1ea', '#f8d9c7'),
        'vang': ('#8a5f08', '#fcf5e2', '#f3e0ab'), 'la': ('#127a60', '#e6f7f1', '#bfe9da'), 'hong': ('#a93a62', '#fdeff4', '#f6cfdd'), 'muc': ('#26364a', '#eef2f7', '#d7dfe9')}
_n = 0


def cat(src, crop=None, rong=682, s=2, q=86):
    """Cắt vùng crop=(x, y, w, h) tính theo đơn vị ảnh/s, thu còn tối đa 2 lần bề rộng hiển thị; trả về (tên tệp, w, h)"""
    global _n
    a = Image.open(src).convert('RGB')
    if crop:
        x, y, w, h = crop; a = a.crop((int(x * s), int(y * s), int(min(a.width, (x + w) * s)), int(min(a.height, (y + h) * s))))
    m = int(rong * 2.1)
    if a.width > m: a = a.resize((m, round(a.height * m / a.width)), Image.LANCZOS)
    _n += 1; t = f'a{_n:03d}_{os.path.basename(src).split(".")[0]}.jpg'; a.save(RA + t, quality=q, optimize=True, progressive=True)
    return t, a.width, a.height


def hinh(ten, crop=None, rong=682, so=None, chu='', s=None, goc=None, lop='', vien=True, dx=0, dy=0, doi=None):
    """Ảnh có số. ten: tên ảnh ở V5 (mặc định) hoặc đường dẫn. so: 'tu' lấy mốc đã ghi khi chụp, hoặc [(số, x, y)] theo đơn vị ảnh"""
    src = ten if '/' in ten else V5 + ten + '.webp'
    s = s or (1 if src.startswith(X1) else 2)
    im = Image.open(src); W, H = im.width / s, im.height / s
    x0, y0, w, h = crop or (0, 0, W, H); w = min(w, W - x0); h = min(h, H - y0)
    t, _, _ = cat(src, (x0, y0, w, h), rong, s)
    m = ''
    r = 11.5 * w / rong
    if so == 'tu': so = [(z[0], z[1] - r - 3, z[2] + min(z[4], 44) / 2) for z in SO[ten] if z[1] is not None]
    if doi: so = [doi.get(z[0], z) if len(doi.get(z[0], z)) == 3 else (z[0], *doi[z[0]]) for z in so]
    for n, x, y in so or []:
        px, py = (x + dx - x0) / w * 100, (y + dy - y0) / h * 100
        if -2 <= px <= 102 and -2 <= py <= 102: m += f'<b class="so" style="left:{max(1.7, min(98.3, px)):.2f}%;top:{py:.2f}%">{n}</b>'
    cao = f'{rong * h / w:.1f}'
    return f'<figure class="h {lop}" style="width:{rong}px"><div class="hk {"" if vien else "kv"}" style="height:{cao}px"><img src="anh/{t}" alt="{html.escape(re.sub("<[^>]+>", "", chu))}">{m}</div>{f"<figcaption>{chu}</figcaption>" if chu else ""}</figure>'


def may(ten, crop=None, rong=300, s=None, kieu='ipad'):
    src = ten if '/' in ten else V5 + ten + '.webp'; s = s or (1 if src.startswith(X1) else 2)
    t, w, h = cat(src, crop, rong, s)
    return f'<div class="may {kieu}" style="width:{rong}px"><img src="anh/{t}" alt=""></div>'


def buoc(*l, tu=1, cot=1): return f'<ol class="buoc c{cot}" style="counter-reset:b {tu - 1}">' + ''.join(f'<li>{x}</li>' for x in l) + '</ol>'
def ds(*l, cot=1): return f'<ul class="ds c{cot}">' + ''.join(f'<li>{x}</li>' for x in l) + '</ul>'
def ghi(nhan, x, k=''): return f'<p class="ghi {k}"><b>{nhan}{"" if nhan[-1] in "?!:" else "."}</b> {x}</p>'
def bang(dau, *dong, cot=None):
    c = '<colgroup>' + ''.join(f'<col style="width:{x}%">' for x in cot) + '</colgroup>' if cot else ''
    return f'<table class="b">{c}<tr>' + ''.join(f'<th>{x}</th>' for x in dau) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in d) + '</tr>' for d in dong) + '</table>'
def hai(a, b, ti='1fr 1fr', gap=22): return f'<div class="hai" style="grid-template-columns:{ti};gap:{gap}px"><div>{a}</div><div>{b}</div></div>'
def ba(*l, cot=3, gap=14): return f'<div class="hai" style="grid-template-columns:repeat({cot},1fr);gap:{gap}px">' + ''.join(f'<div>{x}</div>' for x in l) + '</div>'
def nut(x): return f'<span class="nut">{x}</span>'
def h2(x): return f'<h2>{x}</h2>'


class Sach:
    def __init__(s): s.tr = []; s.ch = []; s.cur = None
    def chuong(s, so, ten, tong, nhom, dan, vao=''):
        s.cur = dict(so=so, ten=ten, tong=tong, nhom=nhom, p=len(s.tr) + 1, moi=True); s.ch.append(s.cur)
        s._dau = f'<header class="ch"><i>{so}</i><div><h1>{ten}</h1><p class="dan">{dan}</p>{f"<p class=vao>Vào: <b>{vao}</b></p>" if vao else ""}</div></header>'
    def trang(s, *nd, lop=''):
        c = s.cur; dau = ''
        if c and c.pop('moi', None): dau = s._dau
        m, mn, mv = TONG[c['tong']] if c else TONG['troi']
        s.tr.append(dict(html=dau + ''.join(nd), m=m, mn=mn, mv=mv, ten=(f"{c['so']}. {c['ten']}" if c and c['so'] else (c['ten'] if c else '')), lop=lop, trong=False))
    def tho(s, h, lop='', ten='', tong='troi'):
        m, mn, mv = TONG[tong]; s.tr.append(dict(html=h, m=m, mn=mn, mv=mv, ten=ten, lop=lop, trong=True))
    def html(s):
        out = []
        for i, t in enumerate(s.tr, 1):
            khung = '' if t['lop'] in ('bia', 'cuoi') else f'<div class="dau"><span>Lesson 360° Studio, hướng dẫn sử dụng</span><b>{t["ten"]}</b></div>'
            chan = '' if t['lop'] in ('bia', 'cuoi') else f'<div class="chan"><span>Trường TH, THCS &amp; THPT FPT Bắc Giang</span><b>{i}</b></div>'
            out.append(f'<section class="pg {t["lop"]}" id="p{i}" style="--m:{t["m"]};--mn:{t["mn"]};--mv:{t["mv"]}">{khung}<div class="nd">{t["html"]}</div>{chan}</section>')
        return ''.join(out)


CSS = """
@font-face{font-family:BVP;font-weight:400;src:url(FONT/be-vietnam-pro-400-normal.woff2)}
@font-face{font-family:BVP;font-weight:400;font-style:italic;src:url(FONT/be-vietnam-pro-400-italic.woff2)}
@font-face{font-family:BVP;font-weight:500;src:url(FONT/be-vietnam-pro-500-normal.woff2)}
@font-face{font-family:BVP;font-weight:600;src:url(FONT/be-vietnam-pro-600-normal.woff2)}
@font-face{font-family:BVP;font-weight:700;src:url(FONT/be-vietnam-pro-700-normal.woff2)}
@font-face{font-family:BVP;font-weight:800;src:url(FONT/be-vietnam-pro-800-normal.woff2)}
@page{size:794px 1123px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:400 13.4px/1.55 BVP,sans-serif;color:#1c2937;background:#fff}
.pg{width:794px;height:1123px;position:relative;overflow:hidden;break-after:page;padding:76px 56px 62px}
.nd{height:985px;display:flex;flex-direction:column;gap:12.6px}
.nd>*{flex:none}
.dau,.chan{position:absolute;left:56px;right:56px;display:flex;justify-content:space-between;align-items:center;font-size:11.2px;color:#66758a}
.dau{top:30px;padding-bottom:9px;border-bottom:1px solid #dfe5ee}.dau b{color:var(--m);font-weight:600}
.chan{bottom:24px}.chan b{color:#fff;background:var(--m);border-radius:9px;min-width:30px;text-align:center;padding:2px 8px;font-size:12px;font-weight:700}
h1{font-size:29px;line-height:1.18;font-weight:800;letter-spacing:-.01em}
h2{font-size:17.5px;line-height:1.3;font-weight:700;color:var(--m);margin-top:5px}
b{font-weight:650}
.ch{display:flex;gap:18px;align-items:flex-start;background:var(--mn);border-radius:16px;padding:19px 22px}
.ch>i{flex:none;width:60px;height:60px;border-radius:16px;background:var(--m);color:#fff;font:800 28px/60px BVP;text-align:center;font-style:normal}
.dan{margin-top:6px;font-size:13.8px;color:#33445a}.vao{margin-top:7px;font-size:12.6px;color:#4c5c70}.vao b{color:var(--m);font-weight:650}
figure.h{position:relative;margin:0}.nd>figure.h{margin:0 auto}
.hk{position:relative;border-radius:10px;overflow:visible;border:1px solid #d5dde8;background:#f4f7fa}
.hk img{width:100%;height:100%;display:block;border-radius:9px;object-fit:cover;object-position:0 0}
.hk.kv{border:0;background:none}
figcaption{font-size:11.6px;line-height:1.45;color:#5b6b80;margin-top:6px}
.so{position:absolute;transform:translate(-50%,-50%);width:23px;height:23px;border-radius:50%;background:var(--m);color:#fff;font:700 12.5px/19px BVP;text-align:center;border:2px solid #fff;box-shadow:0 1px 4px #0b1a2b55}
ol.buoc{list-style:none;display:grid;gap:8px}
ol.buoc.c2,ul.ds.c2{grid-template-columns:1fr 1fr;column-gap:24px}
ol.buoc li{counter-increment:b;position:relative;padding-left:32px;min-height:23px}
ol.buoc li::before{content:counter(b);position:absolute;left:0;top:-1px;width:23px;height:23px;border-radius:50%;background:var(--m);color:#fff;font:700 12.5px/23px BVP;text-align:center}
ul.ds{list-style:none;display:grid;gap:5px}ul.ds li{position:relative;padding-left:15px}ul.ds li::before{content:"";position:absolute;left:2px;top:.62em;width:5px;height:5px;border-radius:50%;background:var(--m)}
.ghi{background:var(--mn);border-radius:10px;padding:10px 14px;font-size:13px}.ghi b:first-child{color:var(--m);font-weight:700}
.ghi.canh{background:#fff5e3}.ghi.canh b:first-child{color:#a05a00}
table.b{border-collapse:separate;border-spacing:0;width:100%;font-size:12.7px;line-height:1.45;border:1px solid #dbe2ec;border-radius:10px;overflow:hidden}
table.b th{background:var(--mn);color:var(--m);font-weight:700;text-align:left;padding:7px 11px;border-bottom:1px solid #dbe2ec}
table.b td{padding:6.5px 11px;border-bottom:1px solid #e8edf3;vertical-align:top}table.b tr:last-child td{border-bottom:0}
.hai{display:grid;align-items:start}.hai>div{min-width:0;display:flex;flex-direction:column;gap:11px}
.nut{display:inline-block;border:1px solid #cfd8e4;border-radius:7px;padding:0 7px;font-weight:600;font-size:12.4px;line-height:1.5;background:#fff;white-space:nowrap}
.ma{font-family:"DejaVu Sans Mono",monospace;font-size:12px;background:#f1f4f8;border-radius:5px;padding:1px 6px;white-space:nowrap}
.may{background:#10181f;border-radius:18px;padding:9px;box-shadow:0 10px 26px -12px #0b1a2b80}.may img{display:block;width:100%;border-radius:10px}
.may.dt{border-radius:26px;padding:7px}.may.dt img{border-radius:20px}
.nho{font-size:12.3px;color:#4c5c70}
"""
