"""Phòng chờ lúc các bạn đang vào: lấy mẫu từng khung hình, đếm cặp nhân vật hoặc tên chạm nhau khi cả hai đang hiện rõ.
   WT=<bản> python3 dongcho.py [số bạn]"""
import sys,os,random
G=os.environ.get('WT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));N=int(sys.argv[1]) if len(sys.argv)>1 else 28
sys.argv=['x'];sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bo_thu import *
DO="""()=>{window.__m={khung:0,xau:0,cap:{},max:0};const mo=(e)=>{let o=1;while(e&&e.classList&&!e.classList.contains('ch-n')){o*=+getComputedStyle(e).opacity;e=e.parentElement}return o};
 const vong=()=>{const m=window.__m;m.khung++;const L=[...document.querySelectorAll('.ch-n .ng')].filter(e=>!e.classList.contains('di')).map(e=>{const im=e.querySelector('img'),r=im.getBoundingClientRect(),t=e.querySelector('span').getBoundingClientRect();return {n:e.querySelector('span').textContent,a:[r.left+r.width*.2,r.top+r.height*.12,r.right-r.width*.2,r.bottom],o:mo(im),t:[t.left,t.top,t.right,t.bottom],ot:mo(e.querySelector('span'))}});
 const ch=(p,q)=>Math.max(0,Math.min(p[2],q[2])-Math.max(p[0],q[0]))*Math.max(0,Math.min(p[3],q[3])-Math.max(p[1],q[1]));let x=0;
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],B=L[j];for(const [k,p,op,q,oq] of [['người-người',A.a,A.o,B.a,B.o],['tên-tên',A.t,A.ot,B.t,B.ot],['tên-người',A.t,A.ot,B.a,B.o],['người-tên',A.a,A.o,B.t,B.ot]]){if(op<.25||oq<.25)continue;const s=ch(p,q);if(s>20){x++;m.cap[k]=(m.cap[k]||0)+1;m.max=Math.max(m.max,s);if(!m.vd&&s>120)m.vd=k+': '+A.n+' / '+B.n+' '+Math.round(s)+' px²'}}}
 if(x)m.xau++;requestAnimationFrame(vong)};requestAnimationFrame(vong)}"""
async def tran(M):
    t=await M.vao_gv();ma=await tao(t,dict(pace='hs'),dict(khu='nhip',cd='sandau',tf='nhanh',time=30),n=6);await t.close()
    C=await M.chieu(ma,1600,900);await C.wait_for_timeout(2500);await C.evaluate(DO);L=Lop(ma,N);random.seed(5);a=0
    while a<N:
        b=min(N,a+random.choice((1,1,1,2,3,4)));L.vao(a,b);a=b;await asyncio.sleep(random.choice((.15,.25,.4,.7,1.1)))
    await C.wait_for_timeout(2500);m=await C.evaluate('window.__m');print(f"{os.path.basename(G)} {N} bạn: {m['khung']} khung hình, {m['xau']} khung có chỗ chạm, lớn nhất {round(m['max'])} px²",m['cap'],m.get('vd') or '');L.dung=True
chay(tran)
