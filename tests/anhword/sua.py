"""Thử sửa trực tiếp trong khung xem trước của trang Ảnh, PDF → Word: bấm chuột, gõ phím như thầy cô rồi so màn hình với văn bản trong máy.
  python3 tests/anhword/sua.py [chromium|webkit] [nhau=<số lượt bấm ngẫu nhiên>] [WT=<thư mục web>]
  webkit là nhân của Safari. Cần playwright, Pillow, python-docx. Đề mẫu tự đặt trong mau.py, không cần mạng, không cần tài khoản."""
import asyncio, os, sys, json, random, tempfile, urllib.parse
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import mau
B = 'https://hieunh39.github.io/Lesson360-Studio/'; G = os.environ.get('WT', os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))); IN = tempfile.mkdtemp() + '/'; C = 'Control'
MIME = dict(html="text/html; charset=utf-8", js="text/javascript; charset=utf-8", mjs="text/javascript; charset=utf-8", css="text/css; charset=utf-8", json="application/json", svg="image/svg+xml", png="image/png", webp="image/webp", jpg="image/jpeg", woff2="font/woff2", ttf="font/ttf", wasm="application/wasm", gz="application/gzip")
KQ = []
def kt(ten, dat, them=''): KQ.append((ten, bool(dat))); print(('ĐẠT   ' if dat else 'TRƯỢT ') + ten, '' if dat else '→ ' + str(them)[:700], flush=True)
class May:
    def __init__(s, loai='chromium', w=1512, h=1000): s.loai, s.w, s.h = loai, w, h; s.loi = []
    async def __aenter__(s):
        s.p = await async_playwright().start(); s.b = await getattr(s.p, s.loai).launch(); s.c = await s.b.new_context(viewport={'width': s.w, 'height': s.h}, locale='vi-VN', service_workers='block', accept_downloads=True)
        async def r(x):
            u = x.request.url
            if not u.startswith(B): return await x.abort() if u.startswith('http') else await x.continue_()
            f = G + '/' + (urllib.parse.unquote(u[len(B):].split('?')[0].split('#')[0]) or 'index.html')
            if os.path.isfile(f): await x.fulfill(path=f, headers={'Content-Type': MIME.get(f.rsplit('.', 1)[-1], 'application/octet-stream')})
            else: await x.fulfill(status=404, body='')
        await s.c.route('**/*', r)
        return s
    async def __aexit__(s, *a): await s.b.close(); await s.p.stop()
    async def trang(s, w=None, h=None):
        t = await s.c.new_page(); t.on('pageerror', lambda e: s.loi.append('LỖI ' + str(e)[:300])); t.on('console', lambda m: s.loi.append('BÁO ' + m.text[:300]) if m.type == 'error' and 'Failed to load' not in m.text else None)
        if w: await t.set_viewport_size({'width': w, 'height': h})
        await t.goto(B + 'anhword.html?che-do=dien-tap&dev=1'); await t.wait_for_selector('#awGo, button:has-text("Bắt đầu")', timeout=20000)
        if not await t.locator('#awGo').count(): await t.get_by_role('button', name='Lịch sử').first.click(); await t.wait_for_timeout(200); await t.get_by_role('button', name='Bắt đầu').first.click()
        await t.wait_for_selector('#awGo', timeout=20000); return t
    async def doc(s, t, tep, cho=240):
        tep = [tep] if isinstance(tep, str) else tep; pdf = tep[0].endswith('.pdf'); await t.click(f'#awSrc [data-src="{"pdf" if pdf else "img"}"]'); await t.wait_for_timeout(200)
        await t.set_input_files('#awFile', tep); await t.wait_for_function('n=>document.querySelectorAll(".aw-th").length>=n&&!document.querySelector("#awGo").disabled', arg=1, timeout=60000); await t.wait_for_timeout(300); await t.click('#awGo'); await t.wait_for_selector('#awDl', timeout=cho * 1000); await t.wait_for_timeout(500)
JS = r'''()=>{ if(window.T) return; const V=L360.SuaVB, mo=V.mo; V.mo=(g,o)=>{const e=mo(g,o); window.D=o.doc; window.E=e; window.G=g; window.K=o.khung||g; return e;};
 const svs=(el)=>el.matches('.sv')?[el]:[...el.querySelectorAll('.sv')];
 window.T={ van:()=>D.blocks.map(b=>b.type==='tabs'?b.tabs.map(t=>V.noi(t.words)).join(' ⇥ '):b.type==='img'?'[hình]':b.type==='table'?'[bảng] '+b.t.cells.map(c=>c.paras.map(V.noi).join(' ¶ ')).join(' | '):V.noi(b.words)),
  khoi:(i)=>D.blocks[i], ws:(i,o=0)=>V.oCua(D.blocks[i])[o].ws,
  khop:()=>{ const e=[...G.querySelectorAll('[data-b]')]; if(e.length!==D.blocks.length) return 'số khối '+e.length+' ≠ '+D.blocks.length; const id=new Set();
    for(let i=0;i<e.length;i++){ const b=D.blocks[i]; if(id.has(b.id)) return 'trùng mã '+b.id; id.add(b.id); if(e[i].dataset.b!==b.id) return 'lệch thứ tự khối '+i; const s=svs(e[i]), O=V.oCua(b); if(s.length!==O.length) return 'khối '+i+' số ô '+s.length+' ≠ '+O.length;
      for(let k=0;k<s.length;k++){ const a=s[k].textContent.replace(/\u00a0/g,' '), c=V.noi(O[k].ws); if(a!==c) return 'khối '+i+' ô '+k+': «'+a.slice(0,80)+'» ≠ «'+c.slice(0,80)+'»';
        const m=document.createElement('div'); m.innerHTML=V.veO(O[k].ws); const kieu=(r)=>{const w=document.createTreeWalker(r,4);let n,z=[];while(n=w.nextNode()){const p=n.parentElement,c=p.closest('b,strong')?'b':'',y=p.closest('i,em')?'i':'',t=p.closest('u')?'u':'';for(const h of n.nodeValue)if(h.trim())z.push(h+c+y+t)}return z.join('')}; if(kieu(m)!==kieu(s[k])) return 'khối '+i+' ô '+k+' khác kiểu chữ'; } }
    return ''; },
  cho:(tim,off,lan=0)=>{ const l=[...G.querySelectorAll('.sv')].filter(s=>s.textContent.includes(tim)); const s=l[lan]; if(!s) return null; const k=s.textContent.indexOf(tim)+(off<0?tim.length+1+off:off); const w=document.createTreeWalker(s,4); let n,p=0; while(n=w.nextNode()){ if(k<=p+n.nodeValue.length){ const r=document.createRange(); r.setStart(n,k-p); r.collapse(true); const g=K.getBoundingClientRect(); let q=r.getClientRects()[0]||s.getBoundingClientRect(); if(q.top<g.top+20||q.bottom>g.bottom-20){ K.scrollTop+=q.top-g.top-200; q=r.getClientRects()[0]||s.getBoundingClientRect(); } if(q.top<90||q.bottom>innerHeight-10){ window.scrollBy(0,q.top-innerHeight/2); q=r.getClientRects()[0]||s.getBoundingClientRect(); } return [q.left,q.top+q.height/2,k]; } p+=n.nodeValue.length } return null; },
  vung:()=>{ const v=E._.vung(); return v&&{a:[v.a.bi,v.a.oi,v.a.k],b:[v.b.bi,v.b.oi,v.b.k]}; } };
}'''
class Sua:
    def __init__(s, t): s.t = t; s.k = t.keyboard
    async def gan(s): await s.t.evaluate(JS)
    async def van(s): return await s.t.evaluate('T.van()')
    async def khop(s): return await s.t.evaluate('T.khop()')
    async def bam(s, tim, off=0, lan=0, shift=False):
        q = await s.t.evaluate('([a,b,c])=>T.cho(a,b,c)', [tim, off, lan]); assert q, 'không thấy ' + tim
        if shift: await s.k.down('Shift')
        await s.t.mouse.click(q[0] + 0.3, q[1])
        if shift: await s.k.up('Shift')
        await s.t.wait_for_timeout(30); return q
    async def chon(s, a, oa, b, ob, la=0, lb=0): await s.bam(a, oa, la); await s.bam(b, ob, lb, True)
    async def go(s, c): await s.k.type(c); await s.t.wait_for_timeout(20)
    async def phim(s, *p):
        for x in p: await s.k.press(x); await s.t.wait_for_timeout(15)
    async def vung(s): return await s.t.evaluate('T.vung()')
    async def buoc(s): return await s.t.evaluate('E._.lichSu()')

async def dan(S, html, chu):
    await S.t.evaluate('''([h,c])=>{const d=new DataTransfer(); if(h) d.setData('text/html',h); d.setData('text/plain',c); (document.activeElement).dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}));}''', [html, chu]); await S.t.wait_for_timeout(40)
def hieu(t, S, v0, ten):
    async def het(viec, dat, them='', lui=1):
        v = await S.van(); k = await S.khop(); kt(f'{ten}: {viec}', dat(v) if callable(dat) else dat, them or v); kt('   khớp màn hình', not k, k)
        for _ in range(lui): await S.phim(C+'+z')
        v = await S.van(); kt('   hoàn tác', v == v0, [(a, b) for a, b in zip(v, v0) if a != b][:2] or (len(v), len(v0)))
    return het
I = lambda v, d: next(k for k, x in enumerate(v) if d in x)
async def mo(M, tep='mau.pdf', cho=600):
    t = await M.trang(); S = Sua(t); await S.gan(); await M.doc(t, IN+tep if isinstance(tep, str) else [IN+x for x in tep]); await t.wait_for_timeout(cho); kt('mở đề mẫu, màn hình khớp văn bản', not await S.khop(), await S.khop()); return t, S, await S.van()
async def dong_cot_bang(M, loai):
    t, S, v0 = await mo(M); het = hieu(t, S, v0, loai)
    a = I(v0, 'A. Hoa Lư')
    # ---- dòng phương án có tab
    await S.bam('B. Thăng Long', -1); await S.go(' xưa'); await het('gõ trong cột thứ hai', lambda v: v[a] == 'A. Hoa Lư. ⇥ B. Thăng Long xưa. ⇥ C. Phú Xuân. ⇥ D. Cổ Loa.')
    await S.bam('C. Phú Xuân', 0); await S.phim('Backspace'); await het('Backspace đầu cột ba nối vào cột hai', lambda v: v[a] == 'A. Hoa Lư. ⇥ B. Thăng Long.C. Phú Xuân. ⇥ D. Cổ Loa.')
    await S.bam('C. Phú Xuân', 0); await S.phim('Enter'); await het('Enter trước cột ba', lambda v: v[a] == 'A. Hoa Lư. ⇥ B. Thăng Long. ⇥ ' and v[a+1] == 'C. Phú Xuân. ⇥ D. Cổ Loa.')
    await S.bam('D. Cổ Loa', 0); await S.phim('Enter'); v = await S.van(); b = await t.evaluate(f'T.khoi({a+1}).type'); await het('Enter trước cột cuối thành dòng thường', v[a+1] == 'D. Cổ Loa.' and b == 'p', (v[a:a+2], b))
    await S.bam('D. Cổ Loa.', -1); await S.phim('Delete'); await het('Delete cuối dòng tab nối câu sau', lambda v: v[a].endswith('⇥ D. Cổ Loa.Câu 2. Chiến thắng nào của quân dân ta diễn ra trên sông Bạch Đằng năm 938?') and len(v) == len(v0) - 1)
    await S.chon('B. Thăng Long', 5, 'C. Phú Xuân', 5); await S.phim('Delete'); await het('xoá vùng qua hai cột', lambda v: v[a] == 'A. Hoa Lư. ⇥ B. Thú Xuân. ⇥ D. Cổ Loa.', await S.van() and (await S.van())[a])
    await S.chon('Kinh đô của nước', 11, 'C. Phú Xuân', 0); await S.phim('Backspace'); await het('xoá từ câu dẫn tới giữa dòng tab', lambda v: v[a-1] == 'Câu 1. Kinh đô củaC. Phú Xuân. ⇥ D. Cổ Loa.', (await S.van())[a-1:a+1])
    # ---- bảng
    b = I(v0, '[bảng]')
    await S.bam('Dời đô ra', 0); await S.go('Vua '); await het('gõ trong ô bảng', lambda v: '| Vua Dời đô ra' in v[b])
    await S.bam('Dời đô ra', 7); await S.phim('Enter'); await het('Enter trong ô bảng', lambda v: 'Dời đô  ¶ ra Thăng Long' in v[b] or 'Dời đô ¶ ra Thăng Long' in v[b], (await S.van())[b])
    await S.bam('Dời đô ra', 0); await S.phim('Backspace'); await het('Backspace đầu ô không phá bảng', lambda v: v == v0, lui=0)
    await S.bam('Thời Lý', -1); await S.phim('Delete'); await het('Delete cuối ô không phá bảng', lambda v: v == v0, lui=0)
    await S.chon('Năm 1010', 4, 'Dựng Văn', 5); await S.phim('Backspace'); await het('xoá qua nhiều ô chỉ xoá chữ', lambda v: v[b] == '[bảng] Thời gian | Sự kiện | Ghi chú | Năm  |  |  |  | Văn Miếu', (await S.van())[b])
    await S.chon('chọn nhận xét', 5, 'Dời đô ra', 7); await S.phim('Backspace'); await het('xoá từ đoạn trên vào trong bảng', lambda v: v[b-1].endswith('sự kiện, chọn ') and v[b] == '[bảng]  |  |  |  | ra Thăng Long | Thời Lý | Năm 1070 | Dựng Văn Miếu', (await S.van())[b-1:b+1])
    await S.bam('Hai sự kiện đều', 0); await S.phim('Home', 'Backspace'); v = await S.van(); kt('Backspace dòng ngay sau bảng: con trỏ vào ô cuối', v == v0 and (await S.vung())['a'][0] == b, await S.vung())
    # ---- hình
    h = I(v0, '[hình]'); await S.bam('A. Núi', 0); await S.phim('Backspace'); kt('Backspace ngay sau hình: chọn hình', await t.locator('.aw-h.chon').count() == 1); await S.phim('Backspace'); await het('Backspace lần nữa xoá hình', lambda v: len(v) == len(v0)-1 and '[hình]' not in v)
    await t.locator('.aw-h img').click(); await S.phim('Delete'); await het('bấm hình rồi Delete', lambda v: '[hình]' not in v)
    # ---- xoá hết
    await S.bam('Kinh đô', 0); await S.phim(C+'+a', 'Backspace'); v = await S.van(); kt('chọn hết rồi xoá', len(v) <= 3 and not ''.join(x for x in v if x != '[hình]').strip(), v); kt('   khớp', not await S.khop(), await S.khop()); await S.go('Mới'); v = await S.van(); kt('gõ được sau khi xoá hết', 'Mới' in ''.join(v), v); await S.phim(C+'+z', C+'+z', C+'+z'); kt('   hoàn tác hết', await S.van() == v0, (await S.van())[:3])
    await S.bam('Kinh đô', 0); await S.phim(C+'+a'); await S.go('X'); v = await S.van(); kt('chọn hết rồi gõ đè', v == ['X'], v); kt('   khớp', not await S.khop(), await S.khop()); await S.phim(C+'+z'); kt('   hoàn tác', await S.van() == v0, (await S.van())[:3])
async def dinh_dang_chep_dan(M, loai):
    t, S, v0 = await mo(M); het = hieu(t, S, v0, loai)
    kieu = lambda i, o=0: t.evaluate(f'T.ws({i},{o}).map(w=>w.t+(w.d?"~":"")+(w.b?"/b":"")+(w.i?"/i":"")+(w.gc?"/u":""))')
    q = I(v0, 'Kinh đô của nước')
    # ---- đậm nghiêng gạch chân
    await S.chon('Kinh đô của nước', 0, 'Kinh đô của nước', 7); await S.phim(C+'+b'); await t.wait_for_timeout(250); w = await kieu(q); kt(loai+': ⌘B in đậm vùng chọn', w[:5] == ['Câu/b', '1./b', 'Kinh/b', 'đô/b', 'của'], w); kt('   nút B sáng', await t.locator('[data-v=b].on').count() == 1); await S.phim(C+'+b'); w = await kieu(q); kt('   ⌘B lần nữa bỏ đậm', w[:4] == ['Câu/b', '1./b', 'Kinh', 'đô'], w); await S.phim(C+'+z', C+'+z')
    await t.click('[data-v=gc]'); await t.click('[data-v=i]'); w = await kieu(q); kt(loai+': nút gạch chân, nghiêng giữ vùng chọn', w[2:4] == ['Kinh/i/u', 'đô/i/u'], w); await het('khớp', True, lui=2)
    await S.chon('Kinh đô của nước', 2, 'Kinh đô của nước', 6); await S.phim(C+'+u'); w = await kieu(q); kt(loai+': gạch chân nửa chữ', w[2:7] == ['Ki', 'nh~/u', 'đ/u', 'ô~', 'của'], w); await het('khớp', True)
    await S.chon('Chiến thắng nào', 0, 'Bảng dưới đây', 4); await S.phim(C+'+i'); w = await t.evaluate(f'[{q+2},{q+3},{q+4},{q+5}].map(i=>L360.SuaVB.oCua(D.blocks[i]).flatMap(o=>o.ws).filter(w=>w.i).length)'); kt(loai+': nghiêng qua nhiều dòng, nhiều cột', w == [15, 11, 10, 3], w); await het('khớp', True)
    # gõ tiếp trong chữ đậm và bật đậm rồi gõ
    await S.bam('Kinh đô của nước', 7); await S.phim(C+'+b'); await S.go(' XƯA'); w = await kieu(q); kt(loai+': bật đậm rồi gõ', 'XƯA/b' in w, w); await S.phim(C+'+b'); await S.go(' nay'); w = await kieu(q); kt('   tắt đậm rồi gõ', 'nay' in w, w); kt('   khớp', not await S.khop(), await S.khop())
    for _ in range(4): await S.phim(C+'+z')
    kt('   hoàn tác', await S.van() == v0)
    # ---- chép, cắt, dán trong khung
    await S.chon('Kinh đô của nước', 0, 'Kinh đô của nước', 8); await S.phim(C+'+c'); await S.bam('Hoa Lư', 0); await S.phim(C+'+v'); await het('chép dán chữ trong dòng', lambda v: v[q+1].startswith('A. Kinh đô Hoa Lư.'), (await S.van())[q+1])
    await S.bam('A. Hoa Lư', 0); await S.phim('Shift+ArrowDown'); u = await S.vung(); await S.phim(C+'+x'); v = await S.van(); kt(loai+': cắt cả dòng phương án', v == v0[:q+1]+v0[q+2:], (u, v[q:q+3])); await S.bam('Câu 5.', 0); await S.phim(C+'+v'); v = await S.van(); z = I(v, 'Câu 5.'); kt('   dán dòng phương án giữ nguyên 4 cột', v[z-1] == v0[q+1] and v[z] == v0[I(v0, 'Câu 5.')], v[z-2:z+1]); await het('khớp', True, lui=2)
    await S.chon('Bảng dưới đây', 0, 'Hai sự kiện đều diễn ra dưới thời Trần', 7); await S.phim(C+'+c'); await S.bam('Cả ba điều trên.', -1); await S.phim('Enter', C+'+v'); v = await S.van(); z = I(v, 'Cả ba điều trên'); kt(loai+': chép cả bảng sang chỗ khác', v[z+1].startswith('Bảng dưới đây') and v[z+2] == v0[I(v0, '[bảng]')] and v[z+3].strip() == 'A. Hai sự', v[z:z+4]); await het('khớp', True, lui=2)
    await S.bam('Dời đô ra', 0); await S.phim(C+'+v'); v = await S.van(); kt(loai+': dán nhiều đoạn vào ô bảng', 'Bảng dưới đây' in v[I(v, '[bảng]')] and len(v) == len(v0), v[I(v, '[bảng]')][:200]); await het('khớp', True)
    # ---- dán từ Word, web, chữ thường
    await S.bam('Địa thế.', -1); await dan(S, '<html><body><!--StartFragment--><p class=MsoNormal><b><span style="font-size:12pt">Câu 7.</span></b><span lang=VI> Dòng <i>nghiêng</i> và <span style="text-decoration:underline">gạch</span></span><o:p></o:p></p><p>A.&nbsp;Một</p><p><span style="font-weight:700">B.</span> Hai<script>window.HONG=1</script></p><!--EndFragment--></body></html>', 'x'); v = await S.van(); z = I(v, 'Địa thế.'); kt(loai+': dán từ Word', v[z] == 'A. Địa thế.Câu 7. Dòng nghiêng và gạch' and v[z+1] == 'A. Một' and v[z+2] == 'B. Hai' and not await t.evaluate('window.HONG'), v[z:z+3]); w = await kieu(z); kt('   giữ đậm, nghiêng, gạch chân', '7./b' in w and 'nghiêng/i' in w and 'gạch/u' in w, w); w = await kieu(z+1); kt('   nhãn phương án tự đậm', w == ['A./b', 'Một'], w); await het('khớp', True)
    await S.bam('Địa thế.', -1); await S.phim('Enter'); await dan(S, '', 'dòng một\r\ndòng  hai\r\n\r\ndòng bốn'); v = await S.van(); z = I(v, 'Địa thế.'); kt(loai+': dán chữ thường nhiều dòng', v[z+1:z+5] == ['dòng một', 'dòng  hai', '', 'dòng bốn'], v[z:z+5]); await het('khớp', True, lui=2)
    await S.bam('Kinh đô của nước', 0); await dan(S, '', '<b>không phải thẻ</b> & "x"'); v = await S.van(); kt(loai+': dán chữ có dấu < >', v[q].startswith('Câu 1. <b>không phải thẻ</b> & "x"Kinh'), v[q]); await het('khớp', True)
    # ---- nhãn mới gõ tự đậm
    await S.bam('Địa thế.', -1); await S.phim('Enter'); await S.go('Câu 8. Nội dung'); v = await S.van(); z = I(v, 'Câu 8.'); w = await kieu(z); kt(loai+': gõ “Câu 8. ” nhãn tự đậm, chữ sau thường', w == ['Câu/b', '8./b', 'Nội', 'dung'], w); kt('   khớp', not await S.khop(), await S.khop())
    for _ in range(6): await S.phim(C+'+z')
    kt('   hoàn tác', await S.van() == v0, [(a, b) for a, b in zip(await S.van(), v0) if a != b][:2])
    # chọn hết bằng lệnh của trình đơn
    await S.bam('Kinh đô', 0); await t.evaluate('document.execCommand("selectAll")'); await t.wait_for_timeout(50); print('   selectAll của trình duyệt:', await S.vung(), len(v0))
    # hình dán vào
    await S.bam('Địa thế.', -1); await t.evaluate('''async()=>{const c=document.createElement('canvas');c.width=300;c.height=120;const x=c.getContext('2d');x.fillStyle='#39c';x.fillRect(0,0,300,120);const b=await new Promise(r=>c.toBlob(r,'image/png'));const d=new DataTransfer();d.items.add(new File([b],'a.png',{type:'image/png'}));document.activeElement.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))}'''); await t.wait_for_timeout(400); v = await S.van(); z = I(v, 'Địa thế.'); await het('dán hình', v[z+1:z+3] == ['[hình]', ''], v[z:z+3])
async def phim_mui_ten(M, loai):
    t, S, v0 = await mo(M); het = hieu(t, S, v0, loai)
    v = v0; J = lambda d: I(v0, d); a = J('Hoa Lư'); vt = lambda x: (x['b'][0], x['b'][1])
    await S.bam('Hoa Lư', 3); d = []
    for _ in range(4): await S.phim('ArrowDown'); d.append(vt(await S.vung()))
    kt(loai+': mũi tên xuống từ cột A', d == [(a+1,0),(a+2,0),(a+3,0),(a+4,0)], d)
    await S.bam('C. Phú Xuân', 4); d = []
    for _ in range(3): await S.phim('ArrowDown'); d.append(vt(await S.vung()))
    kt(loai+': xuống từ cột C rồi vào cột hai dòng dưới', d == [(a+1,0),(a+2,1),(a+3,1)], d)
    d = []
    for _ in range(3): await S.phim('ArrowUp'); d.append(vt(await S.vung()))
    kt(loai+': lên lại đúng cột C', d == [(a+2,1),(a+1,0),(a,2)], d)
    b = J('[bảng]'); await S.bam('Sự kiện', 3, 0); d = []
    for _ in range(4): await S.phim('ArrowDown'); d.append(vt(await S.vung()))
    kt(loai+': xuống trong bảng theo cột', d == [(b,4),(b,7),(b+1,0),(b+2,0)], d)
    d = []
    for _ in range(4): await S.phim('ArrowUp'); d.append(vt(await S.vung()))
    kt(loai+': lên trong bảng theo cột', d == [(b+1,0),(b,7),(b,4),(b,1)], d)
    h = J('[hình]'); await S.bam('Quan sát hình', 5); await S.phim('ArrowDown'); kt(loai+': xuống qua hình', vt(await S.vung()) == (h+1, 0), await S.vung()); await S.phim('ArrowUp'); kt('   lên qua hình', vt(await S.vung()) == (h-1, 0), await S.vung())
    await S.bam('A. Hoa Lư', 0); await S.phim('Shift+ArrowDown'); u = await S.vung(); kt(loai+': Shift xuống chọn cả dòng phương án', u == {'a': [a,0,0], 'b': [a+1,0,0]}, u)
    await S.bam('Nội dung nào', 3); await S.phim('ArrowDown'); u = await S.vung(); kt(loai+': đoạn dài hai dòng, xuống trong đoạn', u['a'][0] == J('Câu 5.') and u['a'][2] > 60, u); await S.phim('ArrowDown'); u = await S.vung(); kt('   xuống tiếp sang phương án A', u['a'][0] == J('Câu 5.')+1, u)
async def chon_ca_dong(M, loai):
    t, S, v0 = await mo(M); het = hieu(t, S, v0, loai)
    a = I(v0, 'Hoa Lư'); b = I(v0, '[bảng]')
    async def ba(tim, off=2): q = await t.evaluate('([a,b])=>T.cho(a,b,0)', [tim, off]); await t.mouse.click(q[0]+1, q[1], click_count=3); await t.wait_for_timeout(40)
    await ba('B. Thăng Long'); u = await S.vung(); await S.phim('Delete'); await het('bấm ba lần cột B rồi Delete', lambda v: v[a] == 'A. Hoa Lư. ⇥  ⇥ C. Phú Xuân. ⇥ D. Cổ Loa.', (u, (await S.van())[a:a+2]))
    await ba('D. Cổ Loa'); u = await S.vung(); await S.phim('Backspace'); await het('bấm ba lần cột D rồi Backspace', lambda v: v[a] == 'A. Hoa Lư. ⇥ B. Thăng Long. ⇥ C. Phú Xuân. ⇥ ' and v[a+1] == v0[a+1], (u, (await S.van())[a:a+2]))
    await ba('Kinh đô của nước'); u = await S.vung(); await S.phim('Delete'); await het('bấm ba lần một đoạn rồi Delete', lambda v: v[a-1] in ('', v0[a]), (u, (await S.van())[a-1:a+1]))
    await ba('Kinh đô của nước'); await S.go('Mới'); await het('bấm ba lần rồi gõ', lambda v: v[a-1] == 'Mới' and v[a] == v0[a], (await S.van())[a-1:a+1])
    await ba('Dời đô ra'); await S.go('X'); await het('bấm ba lần trong ô bảng rồi gõ', lambda v: '| Năm 1010 | X | Thời Lý' in v[b], (await S.van())[b])
    await S.chon('Thời gian', 0, 'Dựng Văn Miếu', 13, 1); await S.phim('Delete'); await het('chọn hết bảng, Delete: xoá chữ', lambda v: v[b].startswith('[bảng]') and not v[b].replace('[bảng]', '').replace('|', '').strip(), (await S.van())[b])
    await S.chon('Thời gian', 0, 'Dựng Văn Miếu', 13, 1); await S.phim('Backspace'); await het('chọn hết bảng, Backspace: bỏ bảng', lambda v: v[b] == '', (await S.van())[b])
    # xoá theo từ, theo dòng
    await S.bam('Kinh đô của nước', 11); await S.phim('Control+Backspace'); await het('xoá cả từ', lambda v: v[a-1].startswith('Câu 1. Kinh đô  nước') or v[a-1].startswith('Câu 1. Kinh đô nước'), (await S.van())[a-1])
async def dap_an_trang(M, loai):
    t, S, v0 = await mo(M); het = hieu(t, S, v0, loai)
    tom = lambda: t.inner_text('#awTom'); khoa = lambda: t.evaluate('[...document.querySelectorAll(".aw-da")].map(x=>x.value||"?").join("")'); warn = lambda: t.inner_text('#awWarn'); nghi = lambda ms=500: t.wait_for_timeout(ms)
    kieu = lambda i, o=0: t.evaluate(f'T.ws({i},{o}).map(w=>w.t+(w.d?"~":"")+(w.b?"/b":""))')
    kt(loai+': đáp án nhận được', await khoa() == 'BACAD?ĐSĐS72', await khoa()); print('  ', await tom(), '|', (await warn()).replace('\n', ' '))
    # nhãn sai sửa lại cho đúng
    a = I(v0, 'C. Phú Xuân'); await S.chon('C. Phú Xuân', 0, 'C. Phú Xuân', 2); await S.go('G,'); w = await kieu(a, 2); await S.phim('Backspace', 'Backspace'); await S.go('C.'); w2 = await kieu(a, 2); kt('sửa nhãn cho đúng thì nhãn đậm', w2[0] == 'C./b', (w, w2)); kt('   khớp', not await S.khop(), await S.khop())
    for _ in range(8): await S.phim(C+'+z')
    kt('   hoàn tác', await S.van() == v0)
    # gõ đáp án vào bảng
    l = t.locator('.aw-da'); await l.nth(5).click(); await t.keyboard.type('d'); await nghi(); kt('gõ d vào ô thiếu: D, hết cảnh báo câu 6', (await khoa())[5] == 'D' and 'Câu 6' not in await warn(), (await khoa(), await warn())); print('  ', await tom())
    await l.nth(0).click(); await t.keyboard.type('cbda'); await nghi(); kt('gõ liền bốn đáp án, tự sang ô', (await khoa())[:6] == 'CBDADD', await khoa())
    await t.keyboard.press('Backspace'); kt('Backspace xoá ô đang đứng', (await khoa())[4] == '?', await khoa())
    await l.nth(6).click(); await nghi(50); kt('bấm ô đúng sai: Đ → S', (await khoa())[6] == 'S', await khoa()); await t.keyboard.type('đ'); kt('gõ đ', (await khoa())[6] == 'Đ', await khoa()); await t.keyboard.press('ArrowRight'); await t.keyboard.type('d'); kt('mũi tên phải rồi gõ d', (await khoa())[7] == 'Đ', await khoa()); await t.keyboard.press('ArrowUp'); print('   lên →', await t.evaluate('document.activeElement.dataset.da'))
    await l.nth(10).fill('73'); await nghi(); kt('trả lời ngắn', (await khoa()).endswith('73'), await khoa())
    for _ in range(12): await t.keyboard.press(C+'+z')
    await nghi(); kt('hoàn tác hết trong bảng', await khoa() == 'BACAD?ĐSĐS72', await khoa())
    for _ in range(12): await t.keyboard.press(C+'+Shift+z')
    await nghi(); kt('làm lại', await khoa() == 'CBDA?DĐĐĐS73', await khoa())
    # sửa văn bản làm đổi đáp án: gạch chân phương án
    for _ in range(12): await t.keyboard.press(C+'+z')
    await S.chon('C. Đường giao thông', 0, 'C. Đường giao thông', 19); await S.phim(C+'+u'); await nghi(); kt('gạch chân một phương án: bảng nhận đáp án C', (await khoa())[5] == 'C' and not (await warn()).strip(), (await khoa(), await warn())); kt('   tóm tắt 8/8', '8/8' in await tom(), await tom())
    # tắt mở bảng đáp án, giữ tô đỏ
    await t.uncheck('#awKey'); await nghi(100); kt('bỏ bảng đáp án', await l.count() == 0); await t.check('#awKey'); await nghi(100); kt('mở lại', (await khoa())[5] == 'C'); m = lambda: t.evaluate('getComputedStyle(document.querySelector(".aw-red")).color'); x = await m(); await t.check('#awKeep'); y = await m(); kt('giữ tô đỏ', x != y and y == 'rgb(224, 0, 0)', (x, y)); await t.uncheck('#awKeep')
    # đổi loại văn bản khi đã sửa
    v1 = await S.van(); await t.click('#awMode [data-mode=vb]'); await nghi(200); kt('đổi sang văn bản thường: giữ chỗ sửa, bỏ bảng đáp án', await S.van() == v1 and await l.count() == 0 and 'văn bản thường' in await tom(), await tom()); await t.click('#awMode [data-mode=auto]'); await nghi(200); kt('đổi lại tự nhận biết', await S.van() == v1 and (await khoa())[5] == 'C', await khoa()); kt('   khớp', not await S.khop(), await S.khop())
    # đổi thứ tự trang, bỏ trang
    await t.click('#awPages [data-up="1"]'); await nghi(200); v = await S.van(); p = await t.evaluate('[...G.querySelectorAll(".aw-pg")].map(x=>x.textContent)'); z = I(v1, 'Câu 5.'); kt('đưa trang 2 lên trước: chữ đi theo', v == v1[z:]+v1[:z] and p == ['Trang 1', 'Trang 2'], (v[:2], p)); kt('   khớp', not await S.khop(), await S.khop()); await t.click('#awPages [data-down="0"]'); await nghi(200); kt('   đổi lại', await S.van() == v1)
    await t.click('#awPages [data-rm="1"]'); await t.click('.modal [data-ok]'); await nghi(300); v = await S.van(); kt('bỏ trang 2', v == v1[:z], len(v)); kt('   hoàn tác không kéo lại trang đã bỏ', not await t.evaluate('E.coLui()'))
    # thêm trang mới khi đã sửa
    await S.bam('Kinh đô của', 0); await S.go('XX '); await t.set_input_files('#awFile', IN+'mau.pdf'); await t.wait_for_function('()=>document.querySelectorAll(".aw-th").length===3'); await nghi(200); await t.click('#awGo'); await t.wait_for_function('()=>!document.querySelector("#awGo").disabled'); await nghi(600); v = await S.van(); kt('thêm trang khi đã sửa: giữ chỗ sửa, nối trang mới', any('XX Kinh đô' in x for x in v) and sum('Câu 5.' in x for x in v) == 1 and sum('Kinh đô của nước' in x for x in v) == 2, (len(v), v[:5])); kt('   khớp', not await S.khop(), await S.khop()); print('  ', await t.evaluate('[...G.querySelectorAll(".aw-pg")].map(x=>x.textContent)'), await tom())
    await t.click('#awGo'); await nghi(300); print('   bấm chuyển lần nữa:', (await t.inner_text('#toast')).replace('\n', ' | '))
    await t.click('#awAgain'); print('  ', (await t.inner_text('.modal')).replace('\n', ' | ')); await t.click('.modal [data-ok]'); await nghi(1500); v = await S.van(); kt('chuyển lại: dựng từ đầu', not any('XX' in x for x in v), v[:4])
async def nhau(M, loai, hat, n=250):
    """Bấm, gõ, xoá, dán ngẫu nhiên; việc nào xong màn hình cũng phải khớp văn bản, hoàn tác hết phải về như đầu"""
    random.seed(hat); t, S, v0 = await mo(M)
    await t.evaluate('''()=>{ window.dat=(a,b)=>{const l=[...G.querySelectorAll('.sv')]; const f=([i,k])=>{const s=l[i%l.length], n=s.textContent.length; let c=k%(n+1); const w=document.createTreeWalker(s,4); let x,p=0; while(x=w.nextNode()){ if(c<=p+x.nodeValue.length) return [x,c-p]; p+=x.nodeValue.length } return [s,0]}; const [x,i]=f(a),[y,j]=f(b||a); G.focus({preventScroll:true}); getSelection().setBaseAndExtent(x,i,y,j); };
      window.gon=()=>JSON.stringify(D.blocks.map(b=>[b.type,b.type==='p'?[b.center||0,b.right||0]:0,L360.SuaVB.oCua(b).map(o=>L360.SuaVB.manh(o.ws).map(m=>[m.t,m.b||0,m.i||0,m.gc||0,m.red||0,m.low||0]).reduce((r,m)=>{const c=r[r.length-1];if(c&&String(c.slice(1))===String(m.slice(1)))c[0]+=m[0];else r.push(m);return r},[]))])); }''')
    await t.evaluate('dat([3,5])'); g0 = await t.evaluate('gon()'); nhat = []; loi = 0
    for i in range(n):
        nsv = await t.evaluate('G.querySelectorAll(".sv").length'); r = lambda: [random.randrange(nsv), random.randrange(400)]
        v = random.choices(['go','cham','enter','bs','del','vungxoa','vunggo','vungenter','dam','nghieng','cat','chep','dan','danngoai','lui','toi','tu','muiten','tab'], [14,3,8,9,8,6,5,2,4,3,3,3,7,4,8,4,3,5,2])[0]; a = r()
        if v in ('go','cham','enter','bs','del','dan','danngoai','tu'):
            if random.random() < .6: await t.evaluate('([a])=>dat(a)', [a])
            if random.random() < .25: await t.evaluate('([a])=>dat([a[0],0])', [a])
        else:
            if v in ('vungxoa','vunggo','vungenter','dam','nghieng','cat','chep'): b = [min(nsv-1, a[0]+random.choice([0,0,0,1,1,2,4])), random.randrange(400)]; a, b = (a, b) if random.random() < .7 else (b, a); await t.evaluate('([a,b])=>dat(a,b)', [a, b])
        if v == 'go': await t.keyboard.type(random.choice(['x', ' ', 'ab c', 'Câu 9. ', 'B. ', 'đẹp', '  ', 'a) ']))
        elif v == 'cham': await t.keyboard.type('.')
        elif v == 'enter': await t.keyboard.press(random.choice(['Enter','Shift+Enter']))
        elif v == 'bs': [await t.keyboard.press('Backspace') for _ in range(random.randint(1, 4))]
        elif v == 'del': [await t.keyboard.press('Delete') for _ in range(random.randint(1, 4))]
        elif v == 'tu': await t.keyboard.press(random.choice(['Control+Backspace','Control+Delete']))
        elif v == 'vungxoa': await t.keyboard.press(random.choice(['Backspace','Delete']))
        elif v == 'vunggo': await t.keyboard.type(random.choice(['z','tre', ' ']))
        elif v == 'vungenter': await t.keyboard.press('Enter')
        elif v == 'dam': await t.keyboard.press(C+'+b')
        elif v == 'nghieng': await t.keyboard.press(C+'+u')
        elif v == 'cat': await t.keyboard.press(C+'+x')
        elif v == 'chep': await t.keyboard.press(C+'+c')
        elif v == 'dan': await t.keyboard.press(C+'+v')
        elif v == 'danngoai': await t.evaluate('''([h,c])=>{const d=new DataTransfer(); if(h) d.setData('text/html',h); d.setData('text/plain',c); G.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}));}''', random.choice([['', 'một dòng'], ['', 'hai\ndòng'], ['<p>Một <b>đậm</b></p><p><i>hai</i></p><p>ba</p>', 'x']]))
        elif v == 'lui': await t.keyboard.press(C+'+z')
        elif v == 'toi': await t.keyboard.press(C+'+Shift+z')
        elif v == 'muiten': [await t.keyboard.press(random.choice(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Shift+ArrowDown','Shift+ArrowRight','Home','End'])) for _ in range(3)]
        elif v == 'tab': await t.keyboard.press('Tab') if await t.locator('mark.aw-low').count() else None
        nhat.append((v, a)); k = await S.khop()
        if k: loi += 1; print('LỆCH sau', nhat[-3:], k); break
        u = await t.evaluate('''()=>{const s=getSelection(); return s.rangeCount&&G.contains(s.anchorNode)&&!!T.vung()||!!document.querySelector('.aw-h.chon')}''')
        if not u and v not in ('tab',): loi += 1; print('mất con trỏ sau', nhat[-3:], await t.evaluate('''()=>{const s=getSelection();return [s.rangeCount, s.anchorNode&&(s.anchorNode.nodeName+'.'+s.anchorNode.className), document.activeElement.className]}''')); break
    g1 = await t.evaluate('gon()'); b = await S.buoc()
    for _ in range(b[1]+2): await t.keyboard.press(C+'+z')
    g2 = await t.evaluate('gon()'); kk = await S.khop()
    for _ in range(b[1]+2): await t.keyboard.press(C+'+Shift+z')
    g3 = await t.evaluate('gon()')
    kt(f'{loai}: {n} việc ngẫu nhiên (hạt {hat}), hoàn tác hết về như đầu', not loi and g2 == g0 and not kk, nhat[-3:])
async def ra_chu_luu(M, loai):
    t, S, v0 = await mo(M, ['mau_anh-1.jpg', 'mau_anh-2.jpg'], 700)
    kt(loai+': ảnh mẫu, khớp', not await S.khop(), await S.khop()); dem = lambda: t.evaluate('document.querySelector("#awDem").textContent'); chon = lambda: t.evaluate('getSelection().toString()'); n0 = int(await dem()); print('   chữ vàng', n0)
    await t.click('[data-v=sau]'); w = await chon(); kt('› chọn chữ vàng đầu', bool(w.strip()), w); await S.go('ĐÃSỬA'); v = await S.van(); kt('gõ đè sửa chữ', sum('ĐÃSỬA' in x for x in v) == 1, v); await t.wait_for_timeout(500); kt('số chữ vàng giảm', int(await dem()) == n0-1, await dem()); kt('   khớp', not await S.khop(), await S.khop())
    g = await t.evaluate('D.blocks.flatMap(b=>L360.SuaVB.oCua(b)).map(o=>o.ws).find(ws=>ws.some(w=>w.t.includes("ĐÃSỬA"))).map(w=>[w.t,w.low||0,w.g&&w.g.slice(1)])'); kt('chữ vừa sửa vẫn nhớ chỗ trên bản gốc', all(x[2] for x in g), g)
    await S.phim('Tab'); a = await chon(); await t.wait_for_timeout(450); await S.phim('Tab'); b = await chon(); await t.wait_for_timeout(450); kt('Tab: sang chữ kế, Tab nữa: xác nhận và sang tiếp', a and b and a != b and int(await dem()) == n0-2, (a, b, await dem())); await S.phim('Shift+Tab'); print('   Shift Tab', await chon())
    await t.click('[data-v=dung]'); await t.wait_for_timeout(450); print('   Đúng rồi →', await chon(), await dem()); kt('   khớp', not await S.khop(), await S.khop())
    co = await t.evaluate('''()=>{const c=document.querySelector('.aw-goc canvas'),x=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let d=0;for(let i=0;i<x.length;i+=4)if(x[i]<110&&x[i+1]<110&&x[i+2]<110)d++;return [c.width,c.height,d,document.querySelector('.aw-gocn').textContent]}'''); kt('dải bản gốc có chữ', co[2] > 300, co)
    await t.wait_for_timeout(1500); kt('tự lưu', 'Đã lưu' in await t.inner_text('.aw-luu'), await t.inner_text('.aw-luu')); v1 = await S.van(); nl = await dem()
    await t.wait_for_timeout(1500)
    # đóng trang, mở lại
    await t.reload(); await t.wait_for_selector('#awGo'); await S.gan(); await t.wait_for_selector('.aw-bl'); print('  ', (await t.inner_text('#awDs')).replace('\n', ' | '))
    await t.click('[data-mo]'); await t.wait_for_selector('#awPaper [data-b]'); await t.wait_for_timeout(900); v = await S.van(); kt(loai+': mở lại bản đang sửa y nguyên', v == v1, [(a, b) for a, b in zip(v, v1) if a != b][:2]); kt('   khớp', not await S.khop(), await S.khop()); kt('   số chữ vàng', await dem() == nl, (await dem(), nl)); kt('   ẩn nút Chuyển lại, danh sách', not await t.is_visible('#awAgain') and not await t.is_visible('#awDs'))
    await S.bam('Kinh đô của', 5); await t.wait_for_timeout(500); co = await t.evaluate('''()=>{const c=document.querySelector('.aw-goc canvas'),x=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let d=0;for(let i=0;i<x.length;i+=4)if(x[i]<110&&x[i+1]<110&&x[i+2]<110)d++;return [c.width,c.height,d]}'''); kt('   vẫn đối chiếu được bản gốc', co[2] > 300, co); await S.go('!'); await t.wait_for_timeout(1300)
    async with t.expect_download() as d: await t.click('[data-v=tai]')
    f = await d.value; p = IN+f.suggested_filename; await f.save_as(p); print('  ', f.suggested_filename); import docx; D = docx.Document(p); kq = [x.text for x in D.paragraphs]; kt('Word tải về là bản đã sửa', any('ĐÃSỬA' in x for x in kq) and any('!' in x for x in kq), kq[:6])
    # phiên mới: danh sách có 1 bản; xoá bản
    await t.click('#awNew'); await t.wait_for_selector('.aw-bl'); kt('tạo phiên mới: bản cũ vẫn trong danh sách', await t.locator('.aw-bl').count() == 1); await t.click('[data-xoa]'); await t.click('.modal [data-ok]'); await t.wait_for_timeout(300); kt('xoá bản', not await t.is_visible('#awDs'))
async def main():
    loai = 'webkit' if 'webkit' in sys.argv else 'chromium'; so = int(next((x[5:] for x in sys.argv if x.startswith('nhau=')), 2))
    async with May('chromium') as M: await mau.pdf(M.b, IN+'mau.pdf'); await mau.anh(M.b, IN+'mau_anh-%d.jpg')
    for f in (dong_cot_bang, dinh_dang_chep_dan, phim_mui_ten, chon_ca_dong, dap_an_trang, ra_chu_luu):
        print('\n==', f.__name__, loai); 
        async with May(loai) as M: await f(M, loai); kt('trang không báo lỗi', not [x for x in M.loi if x.startswith('LỖI')], M.loi[:3])
    for h in range(so):
        async with May(loai) as M: await nhau(M, loai, h + 1); kt('trang không báo lỗi', not [x for x in M.loi if x.startswith('LỖI')], M.loi[:3])
    print(f"\n{sum(1 for _, d in KQ if d)}/{len(KQ)} đạt", [t for t, d in KQ if not d]); return all(d for _, d in KQ)
if __name__ == '__main__': sys.exit(0 if asyncio.run(main()) else 1)
