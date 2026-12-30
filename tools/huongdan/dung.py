"""Dựng Hướng dẫn sử dụng Lesson 360° Studio.
    python3 tools/huongdan/dung.py          xem thử: báo trang tràn, ảnh từng trang ở thư mục tạm
    python3 tools/huongdan/dung.py dua      xuất PDF rồi thay assets/huongdan (PDF, ảnh trang, index.json)
Chữ ở noidung.py (nhớ sửa BAN), ảnh gốc ở goc/, khung trang ở khung.py. Cần: playwright, Pillow, segno hoặc qrcode, pdftoppm."""
import sys, asyncio, glob, os, json, shutil, subprocess
sys.dont_write_bytecode = True
from khung import *
for f in glob.glob(RA + 'a*.jpg'): os.remove(f)
import noidung as N
S = N.S
# Mục lục
NH = [('', 'Bắt đầu'), ('Bài học', 'Bài học'), ('Ngân hàng &amp; đề', 'Ngân hàng &amp; đề'), ('Kiểm tra &amp; hồ sơ', 'Kiểm tra &amp; hồ sơ'), ('Công việc', 'Công việc'), ('Theo dõi', 'Theo dõi'), ('Cài đặt', 'Cài đặt'), ('Hỗ trợ', 'Hỗ trợ')]
ml = '<h1>Mục lục</h1><p class="ml-d">Mới dùng: đọc chương 1, rồi chương của việc cần làm trước. Tìm nhanh theo việc ở trang 3.</p><div class="ml-l">'
for k, t in NH:
    c = [x for x in S.ch if x['nhom'] == k]
    if not c: continue
    m, mn, _ = TONG[c[0]['tong']]
    ml += f'<div class="ml-n" style="--m:{m};--mn:{mn}"><b>{t}</b><div>' + ''.join(f'<a href="#p{x["p"]}" style="--m:{TONG[x["tong"]][0]}"><i>{x["so"]}</i><span>{x["ten"]}</span><em>{x["p"]}</em></a>' for x in c) + '</div></div>'
ml += '</div>'
tim = {x['ten']: x for x in S.ch}
tc = '<h1>Tôi muốn… thì vào đâu?</h1>' + bang(['Việc cần làm', 'Mở menu', 'Trang'], *[[a, f'<b>{b}</b>', f'<a class="tr" href="#p{tim[c]["p"] + sum(d)}">{tim[c]["p"] + sum(d)}</a>'] for a, b, c, *d in N.MUON], cot=(56, 34, 10)) + \
    ghi('Cách đọc', 'Chữ trong khung như <span class="nut">Mở phòng</span> là nút bấm. Số trong chấm tròn trên ảnh ứng với số ở bước bên dưới.') + \
    '<h2>Một vòng làm việc với một tiết dạy</h2>' + '<div class="vong">' + ''.join(f'<div><b>{a}</b><span>{b}</span></div>' for a, b in [('Trước giờ', 'Chọn bài theo Phụ lục 1, soạn cùng trợ lý AI, soát lại, tải Word và PowerPoint.'), ('Trong giờ', 'Mở phòng, chiếu mã QR. Cả lớp cùng làm, kết quả hiện ngay.'), ('Cuối giờ', 'Kết thúc tiết, lấy nhận xét học sinh và minh chứng.'), ('Sau giờ', 'Giao luyện tập bằng 360° Arena, xem câu lớp còn sai, điền báo giảng tuần.')]) + '</div>'
try:
    import segno; q = segno.make('https://hieunh39.github.io/Lesson360-Studio/', error='m'); qr = q.svg_inline(scale=5, border=1, dark='#0b1f3f')
except ImportError:
    import qrcode, qrcode.image.svg as Q; im = qrcode.make('https://hieunh39.github.io/Lesson360-Studio/', image_factory=Q.SvgPathImage, box_size=10, border=1); qr = im.to_string(encoding='unicode')
CSS2 = """
.bia,.cuoi{color:#fff;background:#0b1f3f;padding:50px 60px 46px}
.bia .nd,.cuoi .nd{height:100%;gap:0;display:block;position:relative}
.bia::before,.cuoi::before{content:"";position:absolute;inset:0;background:radial-gradient(90% 60% at 88% 8%,#1f6db8 0,transparent 62%),radial-gradient(70% 45% at 6% 96%,#0d7f79 0,transparent 66%),#0b1f3f}
.bia-t{display:flex;justify-content:space-between;align-items:center}.bia-t .fpt{height:46px;background:#fff;border-radius:10px;padding:5px 12px}.bia-t span{border:1px solid #ffffff55;border-radius:99px;padding:5px 15px;font-size:12.5px}
.bia-l{display:flex;align-items:center;gap:14px;margin-top:52px}.bia-l img{width:58px;height:58px;background:#fff;border-radius:15px;padding:7px}.bia-l b{display:block;font-size:21px;font-weight:700}.bia-l span{font-size:13.6px;color:#c7d9f0}
.bia h1{font-size:74px;line-height:1.03;font-weight:800;letter-spacing:-.025em;margin-top:42px}
.bia-d{font-size:16.2px;line-height:1.6;color:#d7e5f7;margin-top:20px;max-width:560px}
.bia-a{position:absolute;left:0;top:528px;width:674px;height:390px}.bia-a .lap{position:absolute;left:0;top:0;border-radius:14px;padding:10px}.bia-a .ipad{position:absolute;right:-8px;top:190px;border-radius:16px;padding:8px}
.bia-c{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #ffffff2e;padding-top:18px}.bia-c b{display:block;font-size:14.5px}.bia-c span{font-size:12.6px;color:#c7d9f0}.bia-c img{height:46px}
.cuoi h1{font-size:62px;line-height:1.06;font-weight:800;letter-spacing:-.02em;margin-top:92px}
.cuoi-b{list-style:none;counter-reset:k;margin-top:34px;display:grid;gap:15px}.cuoi-b li{counter-increment:k;position:relative;padding-left:50px;font-size:17px;line-height:34px}.cuoi-b li::before{content:counter(k);position:absolute;left:0;top:0;width:34px;height:34px;border-radius:11px;background:#fff;color:#0b1f3f;text-align:center;font-weight:800;font-size:16px}
.cuoi-q{display:flex;gap:24px;align-items:center;margin-top:50px;background:#ffffff14;border-radius:20px;padding:20px 24px}.cuoi-q .qr{background:#fff;border-radius:14px;padding:8px;flex:none}.cuoi-q .qr svg{display:block;width:150px;height:150px}.cuoi-q b{display:block;font-size:19px}.cuoi-q span{display:block;margin-top:6px;font-size:13.8px;color:#d7e5f7}
.ml h1{font-size:40px}.ml-d{font-size:14.2px;color:#4c5c70}.ml-l{display:grid;gap:13px;margin-top:8px}
.ml-n{display:grid;grid-template-columns:150px 1fr;gap:10px;border-top:1px solid #dfe5ee;padding-top:12px}.ml-n>b{color:var(--m);font-size:14.6px;font-weight:700;padding-top:5px}
.ml-n a{display:grid;grid-template-columns:32px 1fr auto;gap:12px;align-items:center;color:inherit;text-decoration:none;padding:4px 0;font-size:15.4px;font-weight:600}.ml-n i{font-style:normal;background:var(--m);color:#fff;border-radius:9px;width:30px;height:28px;line-height:28px;text-align:center;font-size:13.4px;font-weight:700}.ml-n em{font-style:normal;color:var(--m);font-weight:700}
a.tr{display:inline-block;min-width:32px;text-align:center;background:var(--mn);color:var(--m);font-weight:700;border-radius:8px;text-decoration:none;padding:0 7px}
.vong{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.vong div{background:var(--mn);border-radius:12px;padding:12px 14px}.vong b{display:block;color:var(--m);font-size:14.4px;font-weight:700;margin-bottom:3px}.vong span{font-size:12.6px;line-height:1.5;display:block}
"""
h = S.html().replace('@@MUCLUC@@', ml).replace('@@TRACUU@@', tc).replace('@@QR@@', qr)
h = f'<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Hướng dẫn sử dụng Lesson 360° Studio</title><meta name="author" content="Nguyễn Hữu Hiệu"><style>{(CSS + CSS2).replace("FONT", "file://" + RP + "assets/fonts")}</style></head><body>{h}</body></html>'
h = h.replace(f'src="{RP}', f'src="file://{RP}')
open(HD + 'index.html', 'w').write(h)

async def main():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files']); t = await b.new_page(viewport={'width': 794, 'height': 1123}, device_scale_factor=1.5)
        await t.goto('file://' + HD + 'index.html'); await t.evaluate('document.fonts.ready'); await t.wait_for_timeout(600)
        r = await t.evaluate("""()=>[...document.querySelectorAll('.pg')].map((p,i)=>{const n=p.querySelector('.nd'),b=n.getBoundingClientRect(),k=[...n.children].filter(x=>getComputedStyle(x).position!=='absolute'),l=k[k.length-1].getBoundingClientRect();const tr=[...n.querySelectorAll('*')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.right>b.right+3||q.left<b.left-14)&&!e.closest('.bia-a')}).slice(0,2).map(e=>e.tagName+'.'+e.className);return [i+1,Math.round(b.bottom-l.bottom),tr.join(','),(p.querySelector('.dau b')||{}).textContent||'']})""")
        for x in r: print(('TRÀN ' if x[1] < 0 else '      ') + f'{x[0]:>2} còn {x[1]:>4}px {x[3][:44]} {x[2]}')
        a = await t.evaluate("[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)"); print('ảnh hỏng', a)
        if 'dua' in sys.argv: await t.pdf(path=HD + 'HuongDan.pdf', prefer_css_page_size=True, print_background=True, outline=True, tagged=True); print('pdf', os.path.getsize(HD + 'HuongDan.pdf') // 1024, 'KB')
        XT = HD + 'trang/'; os.makedirs(XT, exist_ok=True); [os.remove(f) for f in glob.glob(XT + '*.jpg')]; print('ảnh xem thử:', XT)
        for i in range(len(r)): await t.locator(f'#p{i+1}').screenshot(path=f'{XT}{i+1:02d}.jpg', type='jpeg', quality=82)
        chu = await t.evaluate("""()=>({t:[...document.querySelectorAll('.pg')].map(p=>[...p.querySelectorAll('.nd *')].filter(e=>!e.children.length||[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())).filter(e=>!e.closest('.so')&&!e.parentElement.closest('p,li,td,th,h1,h2,figcaption,a')).map(e=>e.textContent.trim()).filter(Boolean).join(' ')),
          c:[...document.querySelectorAll('.pg')].map((p,i)=>{const h=p.querySelector('header.ch h1');return h?{t:p.querySelector('header.ch>i').textContent+'. '+h.textContent,p:i+1}:null}).filter(Boolean)})""")
        await b.close(); return chu


def dua(chu):
    """PDF → ảnh từng trang cho trang huongdan.html, kèm chữ của trang để tìm kiếm"""
    D = RP + 'assets/huongdan/'; T = HD + 'p/'; shutil.rmtree(T, ignore_errors=True); os.makedirs(T); trang = []; tong = 0
    for f in glob.glob(D + 'trang-*.webp'): os.remove(f)
    subprocess.run(['pdftoppm', '-r', '150', '-png', HD + 'HuongDan.pdf', T + 'p'], check=True)
    for i, f in enumerate(sorted(glob.glob(T + 'p-*.png')), 1):
        a = Image.open(f).convert('RGB').resize((1240, 1754), Image.LANCZOS); o = f'{D}trang-{i:02d}.webp'; a.save(o, quality=80, method=6); tong += os.path.getsize(o)
        trang.append(dict(n=i, w=a.width, h=a.height, t=re.sub(r'\s+', ' ', chu['t'][i - 1]).strip()))
    shutil.copy(HD + 'HuongDan.pdf', D + 'HuongDan_Lesson360Studio.pdf')
    ch = [{'t': 'Mục lục', 'p': 2}, {'t': 'Tôi muốn… thì vào đâu?', 'p': 3}] + chu['c'] + [{'t': 'Bắt đầu từ một bài', 'p': len(trang)}]
    json.dump({'ban': N.BAN, 'pdf': 'assets/huongdan/HuongDan_Lesson360Studio.pdf', 'chuong': ch, 'trang': trang}, open(D + 'index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print('đã thay assets/huongdan:', len(trang), 'trang,', tong // 1024, 'KB ảnh,', os.path.getsize(HD + 'HuongDan.pdf') // 1024, 'KB PDF')


r = asyncio.run(main())
if 'dua' in sys.argv: dua(r)
