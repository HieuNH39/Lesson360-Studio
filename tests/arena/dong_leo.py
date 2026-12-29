"""Tinh thông đang chạy: lấy mẫu từng khung hình, đếm cặp đầu nhân vật chạm nhau (đầu đang chạy sau lưng các bạn, lớp .di, tính riêng).
   WT=<bản> python3 dongleo.py [số bạn] [giây]"""
import sys,os,random
G=os.environ.get('WT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));N=int(sys.argv[1]) if len(sys.argv)>1 else 28;GI=int(sys.argv[2]) if len(sys.argv)>2 else 40
sys.argv=['x'];sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bo_thu import *
DO="""()=>{const m=window.__m={khung:0,xau:0,cap:0,nang:0,chay:0,tong:0};const vong=()=>{m.khung++;const L=[...document.querySelectorAll('.ti-n .ti-b, .ti-n .ti-g')].map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect(),k=.07*r.width;return {o:+s.opacity,di:e.classList.contains('di'),l:r.left+k,t:r.top+k,r:r.right-k,b:r.bottom-k}}).filter(x=>x.o>.3);let x=0,c=0,ng=0;
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],w=Math.min(a.r,b.r)-Math.max(a.l,b.l),h=Math.min(a.b,b.b)-Math.max(a.t,b.t);if(w>3&&h>3){const d=w*h/Math.min((a.r-a.l)*(a.b-a.t),(b.r-b.l)*(b.b-b.t));if(a.di||b.di)c++;else if(d>.08){x++;if(d>.35)ng++}}}
 if(x)m.xau++;m.cap+=x;m.nang+=ng;m.chay+=c;m.tong+=L.length;requestAnimationFrame(vong)};requestAnimationFrame(vong)}"""
async def tran(M):
    t=await M.vao_gv();ma=await tao(t,dict(pace='hs'),dict(khu='tinh',cd='hoanglien',tf='bo',time=0),n=12);await t.close()
    L=Lop(ma,N);L.vao(0,N);C=await M.chieu(ma,1600,900);await C.wait_for_timeout(1500);await C.locator('[data-a="step"],[data-a="start"]').first.click();await C.wait_for_timeout(5500);await C.evaluate(DO)
    random.seed(3);het=time.time()+GI;hen={h['id']:time.time()+random.uniform(.5,7) for h in L.hs};lam={h['id']:0 for h in L.hs};k=0
    while time.time()<het:
        for h in L.hs:
            if time.time()>=hen[h['id']] and lam[h['id']]<12:
                dung=random.random()<.72;L.tl(h,lam[h['id']],dung);lam[h['id']]+=1 if dung else 0;hen[h['id']]=time.time()+random.uniform(2.5,8.5)
        await asyncio.sleep(.12);k+=1
    m=await C.evaluate('window.__m');print(f"{os.path.basename(G)} {N} bạn, {GI} giây: {m['khung']} khung hình; {round(100*m['xau']/m['khung'])}% khung có đầu chạm nhau; trung bình {m['cap']/m['khung']:.2f} cặp mỗi khung, {m['nang']/m['khung']:.2f} cặp che quá 1/3; chạy sau lưng {m['chay']/m['khung']:.2f}");L.dung=True
chay(tran)
