"""Chụp nhanh nhiều cảnh từ tests/san/xem.html. python3 tests/san/xem.py <thư mục ra> <w>x<h> "<query chung>" "tên|b=danh&e=14" …   (thêm wait=giây để chờ)"""
import sys,os,json,asyncio,urllib.parse
sys.path.insert(0,'/home/claude/bu')
from tro import *
from khong_de import khong_de
async def main():
    ra,kt,chung,*ds=sys.argv[1:];w,h=map(int,kt.split('x'));os.makedirs(ra,exist_ok=True);k=khoa();er=[]
    async with P() as p:
        wk=os.environ.get('WK');br=await (p.webkit.launch() if wk else p.chromium.launch(args=AR));c=await moi(br,w,h,float(os.environ.get('DPR','1')));g=await c.new_page()
        g.on('pageerror',lambda e:er.append(str(e)[:300]));g.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' and 'Failed to load' not in m.text and 'ERR_' not in m.text else None)
        dau=ds[0].split('|')[1];await g.goto(B+f'tests/san/xem.html?{chung}&{dau}');await g.wait_for_function("document.title==='xong'||document.title.startsWith('L')",timeout=40000);t=await g.title()
        if t!='xong': print(t)
        await g.wait_for_timeout(1200)
        for x in ds:
            ten,q=x.split('|',1);o=dict(urllib.parse.parse_qsl(q));cho=float(o.pop('wait','1.6'))
            await g.evaluate("(o)=>DAT(o)",o);await g.wait_for_timeout(int(cho*1000));await g.screenshot(path=f'{ra}/{ten}.jpg',type='jpeg',quality=88)
            if os.environ.get('KD'): await khong_de(g,f'{w}x{h} {chung} {ten}')
        print('ms/khung',await g.evaluate("(TRO.S&&TRO.S.ms||0).toFixed(1)"),'LỖI',er[:8]);await br.close()
asyncio.run(main())
