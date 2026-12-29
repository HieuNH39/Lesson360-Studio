"""Đo thời gian mở trang khi mạng có độ trễ như thật: máy chủ tệp tĩnh ngay trong máy, mỗi yêu cầu chờ TRE giây (mặc định 0,3).
   python3 tools/do_tai_trang.py arenachoi hocsinh index      CA=1: đo cả Safari (WebKit)
   dcl = mili giây tới lúc chạy xong mã; cuoi = lúc tệp mã cuối cùng bắt đầu tải (tải song song thì dưới 1500)."""
import sys,os,asyncio,mimetypes,urllib.parse
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';TR=sys.argv[1:] or ['index','studio','giaovien','manchieu','hocsinh','arena','arenachieu','arenachoi'];TRE=float(os.environ.get('TRE','.3'));CONG=int(os.environ.get('CONG','8461'));mimetypes.add_type('font/woff2','.woff2');mimetypes.add_type('image/webp','.webp');mimetypes.add_type('text/javascript','.js')
async def phuc(rd,wr):
    try:
        while True:
            d=await rd.readuntil(b'\r\n\r\n');p=urllib.parse.unquote(d.split(b' ')[1].decode().split('?')[0]).lstrip('/') or 'index.html';await asyncio.sleep(TRE);f=R+p
            ok=os.path.isfile(f);b=open(f,'rb').read() if ok else b'';wr.write(f"HTTP/1.1 {200 if ok else 404} OK\r\nContent-Type: {mimetypes.guess_type(f)[0] or 'application/octet-stream'}\r\nContent-Length: {len(b)}\r\nCache-Control: no-store\r\n\r\n".encode()+b);await wr.drain()
    except Exception: wr.close()
async def main():
    sv=await asyncio.start_server(phuc,'127.0.0.1',CONG)
    async with async_playwright() as p:
        for ten,mo in (('chromium',p.chromium),('webkit',p.webkit)) if os.environ.get('CA') else (('chromium',p.chromium),):
            br=await mo.launch()
            for t in TR:
                c=await br.new_context(service_workers='block');g=await c.new_page();lo=[];g.on('pageerror',lambda e:lo.append(str(e)[:120]))
                await g.goto(f'http://127.0.0.1:{CONG}/{t}.html',wait_until='domcontentloaded',timeout=90000)
                x=await g.evaluate("()=>{const n=performance.getEntriesByType('navigation')[0],r=performance.getEntriesByType('resource').filter(x=>/\\.js/.test(x.name));return {dcl:Math.round(n.domContentLoadedEventEnd),js:r.length,cuoi:Math.round(Math.max(...r.map(x=>x.startTime)))}}");print(ten,t,x,'lỗi',lo or 'không');await c.close()
            await br.close()
    sv.close()
asyncio.run(main())
