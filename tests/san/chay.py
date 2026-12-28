"""Chạy thử một trò của Sân chơi trên Firebase giả lập: 28 học sinh ảo (ghi bằng quyền chủ kho) + vài máy học sinh thật (trình duyệt, đúng luật).
   WT=/home/claude/wt/sanchoi DBP=9300 AUP=9399 python3 tests/san/chay.py trongtran [--n 28] [--doi 4] [--cau 10] [--may ipad,dt] [--ra thư mục] [--hiep số hiệp chụp] [--tong giây tối đa]"""
import sys,os,argparse,random,math
sys.path.insert(0,'/home/claude/bu')
from tro import *
P0=argparse.ArgumentParser();P0.add_argument('tro');P0.add_argument('--n',type=int,default=28);P0.add_argument('--doi',type=int,default=4);P0.add_argument('--cau',type=int,default=10);P0.add_argument('--may',default='ipad');P0.add_argument('--ra',default='/home/claude/bu/xem/sanchoi');P0.add_argument('--tong',type=int,default=900);P0.add_argument('--w',type=int,default=1600);P0.add_argument('--h',type=int,default=900);P0.add_argument('--giay',type=int,default=30);P0.add_argument('--chup',default='');P0.add_argument('--wk',action='store_true');P0.add_argument('--them',default='{}');P0.add_argument('--anh',default='')
KHUNG={'ipad':(1080,810),'dt':(390,844),'may':(1366,768),'dtn':(844,390)}
def patch(path,b):
    return db(path,b,'PATCH')
async def tao(t,a,uid):
    qs=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/cau.json',encoding='utf8'))[:a.cau]
    cfg=dict(khu='san',tro=a.tro,team=a.doi,time=a.giay,tg='nhanh',pw=False,lb=False,gm=0,exp=True,tf='bo');cfg.update(json.loads(a.them))
    return await t.evaluate("([uid,qs,cfg,pace])=>L360.Arena.create(uid,{id:'thu',title:'Ôn tập tổng hợp'},qs,{mode:'toc',kind:'live',pace,status:'wait',show:2,review:2,tries:1,cls:'10A2',cfg})",[uid,qs,cfg,'hs' if a.tro=='vuan' else 'gv'])
def aoVao(ma,n,doi,av):
    now=int(time.time()*1000);o={}
    for i in range(n):
        x=f'ao{i:02d}'+hashlib.md5(f'{ma}{i}'.encode()).hexdigest()[:20]
        o[f'p/{x}']={'name':TEN[i%len(TEN)]+('' if i<len(TEN) else f' {i//len(TEN)+1}'),'av':av[i],'try':1,'at':now-i*1000,'dev':'ao'};o[f'on/{x}']={'d':1,'t':now};
        if doi: o[f'ctl/{x}/tm']=i%doi
    patch(f'arena/s/{ma}',o);return [k[2:] for k in o if k.startswith('p/')]
def tyle(q,k,v):
    if q['type'] in('mcq','khaosat','multi'): return 1 if ','.join(sorted(v.split(',')))==','.join(sorted(str(k).split(','))) else 0
    if q['type']=='tf': return [0,.1,.25,.5,1][sum(a==b for a,b in zip(str(k),v))]
    return 1 if v.strip().lower() in str(k).lower().split('|') else 0
def traloi(q,k,dung):
    if q['type']=='tf': return k if dung else ''.join(random.choice('01') for _ in k)
    if q['type']=='dien': return str(k).split('|')[0] if dung else random.choice(['3','1','4'])
    n=len(q['opts']);return str(k) if dung else str(random.choice([i for i in range(n) if str(i)!=str(k)]))
class Ao:
    """Lớp học ảo cho Trống Trận: trả lời, bỏ phiếu, đánh trống theo đúng bước đang chạy"""
    def __init__(s,ma,ids,doi,TIN,THE):
        s.ma=ma;s.ids=ids;s.doi=doi;s.q=db(f'arena/s/{ma}/q');s.k=db(f'arena/s/{ma}/key');s.b='';s.TIN=TIN;s.THE=THE
        if isinstance(s.q,dict): s.q=[s.q[str(i)] for i in range(len(s.q))];s.k=[s.k[str(i)] for i in range(len(s.k))]
        s.gioi={x:min(.95,max(.25,random.gauss(.66+.05*((i%max(1,doi))==0),.16))) for i,x in enumerate(ids)};s.sai={x:[] for x in ids};s.viec=[];s.dung=False
    async def chay(s):
        while not s.dung:
            st=await asyncio.to_thread(db,f'arena/s/{s.ma}/state/san');now=time.time()*1000
            if st:
                k=f"{st.get('h')}|{st['b']}"
                if k!=s.b:
                    s.b=k
                    if st['b']=='hoi':
                        for x in s.ids:
                            i=st['i'];tl=st['t']+random.uniform(2500,min(st['d'],13)*1000)
                            if i<0:
                                if not s.sai[x]: continue
                                i=s.sai[x].pop(0);o=500+i;d=random.random()<.72
                            else: o=i;d=random.random()<s.gioi[x]
                            v=traloi(s.q[i],s.k[i]['k'],d);c=1 if random.random()<(.75 if d else .33) else 0
                            if st['i']>=0 and tyle(s.q[i],s.k[i]['k'],v)<1: s.sai[x].append(i)
                            s.viec.append((tl,lambda x=x,o=o,v=v,c=c:{f'ans/{x}/1/{o}':{'v':v,'t':int(time.time()*1000)},f'san/c/{x}/{o}':c}))
                    if st['b']=='danh':
                        tin=[int(a) for a in st['tin'].split(',')]
                        for j,x in enumerate(s.ids):
                            tm=j%s.doi;tot=s.THE[s.TIN[tin[tm]][0]]['tot'];l=tot if random.random()<.62 else random.randrange(3);a=random.randint(45,98)
                            s.viec.append((st['t']+random.uniform(2200,9000),lambda x=x,tm=tm,l=l,h=st['h']:{f'san/ph/{h}/{tm}/{x}':l}))
                            for g,(dt,vv) in enumerate(((15600,f'{max(5,a-20)}'),(17600,f'{max(5,a-20)},{a-6}'),(19800,f'{max(5,a-20)},{a-6},{a}'))): s.viec.append((st['t']+dt+random.uniform(0,250),lambda x=x,tm=tm,vv=vv,h=st['h']:{f'san/nh/{h}/{tm}/{x}':vv}))
            o={};con=[]
            for t,f in s.viec: (o.update(f()) if t<=now else con.append((t,f)))
            s.viec=con
            if o: await asyncio.to_thread(patch,f'arena/s/{s.ma}',o)
            await asyncio.sleep(.25)
async def tohe(c):
    """TH_WT: thử với bộ Tò He đang làm dở của nhóm khác (thư mục có tohe.js và tohe/)"""
    d=os.environ.get('TH_WT')
    if not d: return
    gop='\n'.join(open(d+'/'+x,encoding='utf8').read() for x in('tohe/bot.js','tohe/do.js','tohe/phu.js','tohe.js'))
    async def f(r): await r.fulfill(body=gop if 'core/tohe' in r.request.url else '',headers={'Content-Type':'text/javascript; charset=utf-8'})
    await c.route(re.compile(r'/js/(core/tohe|tohe/)'),f)
async def mayThat(br,ma,kieu,i,er,nhe=False,wk=None):
    w,h=KHUNG[kieu];c=await moi(wk or br,w,h,1,has_touch=kieu!='may');await tohe(c);g=await c.new_page()
    g.on('pageerror',lambda e:er.append(f'{kieu}{i} '+str(e)[:300]));g.on('console',lambda m:er.append(f'{kieu}{i} [{m.type}] '+m.text[:260]) if m.type=='error' and 'Failed to load' not in m.text and 'ERR_' not in m.text else None)
    await g.goto(B+f"tests/san/{'arenachoi_thu' if nhe else 'thu'}.html?vai=may&ma={ma}&ten={urllib.parse.quote(['Khánh Vy','Tuấn Minh','Bảo Anh','Nhật Hà'][i%4])}"+('&nhe=1' if nhe else ''));await g.wait_for_function("document.title==='xong'||document.title.startsWith('L')",timeout=40000);return g
async def main():
    a=P0.parse_args();ra=f'{a.ra}/{a.tro}';os.makedirs(ra,exist_ok=True);k=khoa();uid=tk();er=[];random.seed(5)
    async with P() as p:
        br=await p.chromium.launch(args=AR+['--autoplay-policy=no-user-gesture-required']);T=await moi(br,a.w,a.h);await tohe(T);pj=await T.new_page()
        pj.on('pageerror',lambda e:er.append('chiếu '+str(e)[:300]));pj.on('console',lambda m:er.append(f'chiếu [{m.type}] '+m.text[:260]) if m.type=='error' and 'Failed to load' not in m.text and 'ERR_' not in m.text else None)
        await vaoGV(pj,'arena.html');ma=await tao(pj,a,uid);av=await pj.evaluate("n=>Array.from({length:n},(_,i)=>L360.TH.rand('ao'+i))",a.n);ids=aoVao(ma,a.n,a.doi,av);print('mã',ma)
        await pj.goto(B+f'tests/san/thugv.html?vai=chieu&ma={ma}');await pj.wait_for_function("document.title==='xong'||document.title.startsWith('L')",timeout=40000);print('chiếu',await pj.title())
        HS=[await mayThat(br,ma,x,i,er) for i,x in enumerate([y for y in a.may.split(',') if y])]
        await globals()['kich_'+a.tro](a,ra,ma,ids,pj,HS,er,br)
        print('LỖI',er[:12]);await br.close()
async def anh(g,f,q=84):
    await g.screenshot(path=f,type='jpeg',quality=q)
async def kich_trongtran(a,ra,ma,ids,pj,HS,er,br):
    await pj.wait_for_timeout(2500);await anh(pj,f'{ra}/00_cho.jpg')
    TT=await pj.evaluate("({TIN:L360.San.trongtran._.TIN,THE:L360.San.trongtran._.THE})");ao=Ao(ma,ids,a.doi,TT['TIN'],TT['THE']);v=asyncio.ensure_future(ao.chay());await pj.evaluate("TRO.lam('batdau')")
    # mốc chụp: [bước, giây, tên]
    MOC=[('hoi',-1.2,'1_mo'),('hoi',7,'2_hoi'),('xem',2.2,'3_xem'),('danh',4.5,'4_lenh'),('danh',12,'5_suongtan'),('danh','trong+1.2','6_dem'),('danh','danh+2.5','7_trong'),('danh','tran+1.1','8_xung'),('danh','tran+3.2','9_giaptran'),('danh','thang-1.6','a_dua'),('danh','thang+1.6','b_thang')]
    chup=[int(x) for x in a.chup.split(',') if x] if a.chup else [0,1];xong=set();t0=time.time();tapN=0;cuoi=False;cau=set();phieu=set()
    while time.time()-t0<a.tong:
        s=await pj.evaluate("(()=>{const c=TRO.ctx,s=c.san;if(!s)return null;const L=s.b==='danh'?L360.San.trongtran._.lich(s):null;return {b:s.b,h:s.h,N:s.N,i:s.i,c:s.c||0,a:s.a,e:(c.gio()-s.t)/1000,L}})()")
        if not s: await asyncio.sleep(.2);continue
        if s['b']=='ket': break
        h=s['h']
        if h in chup or s['c']:
            for b,g,ten in MOC:
                if isinstance(g,str): 
                    m=re.match(r'(\w+?)([+-][\d.]+)',g);gg=(s['L'] or {}).get(m[1],1e9)+float(m[2])
                else: gg=g
                kk=(h,ten)
                if s['b']==b and s['e']>=gg and s['e']<gg+2.2 and kk not in xong:
                    xong.add(kk);pre=f"{ra}/{'cuoi' if s['c'] else f'h{h+1}'}_{ten}";await asyncio.gather(anh(pj,pre+'.jpg'),*[anh(g2,f'{pre}_hs{i}.jpg') for i,g2 in enumerate(HS)])
        # máy thật chơi thật
        for i,g in enumerate(HS):
            try:
                if s['b']=='hoi' and s['e']>3+i and (h,i) not in cau and await g.locator('.sn-dap button:not(:disabled),.sn-tf button:not(:disabled),.sn-o:not(:disabled)').count():
                    cau.add((h,i));
                    if await g.locator('.sn-tf').count():
                        for r in range(await g.locator('.sn-tf>div').count()): await g.locator('.sn-tf>div').nth(r).locator('button').nth((r+i)%2).click()
                    elif await g.locator('.sn-o').count(): await g.fill('.sn-o','2' if i%2==0 else '3')
                    else: await g.locator('.sn-dap button').nth((h+i)%await g.locator('.sn-dap button').count()).click()
                    if s['h'] in chup: await anh(g,f'{ra}/h{h+1}_1b_chon_hs{i}.jpg')
                    await g.locator('.sn-chac button').nth((h+i)%2).click(timeout=2000)
                if s['b']=='danh' and s['e']>2+i and s['e']<9 and (h,i) not in phieu and await g.locator('.tt-ba button').count(): phieu.add((h,i));await g.locator('.tt-ba button').nth((h+i)%3).click(timeout=1500)
            except Exception as ex: er.append(f'chơi {i} h{h} {s["b"]}: '+str(ex)[:160])
        if s['b']=='danh' and s['L']['trong']-.3<s['e']<s['L']['hetTrong'] and HS:
            # một máy đánh trống theo đúng nhịp bằng bàn phím, do trang tự hẹn giờ
            if (h,'t') not in xong:
                xong.add((h,'t'))
                for i,g in enumerate(HS): await g.evaluate("(lech)=>{const s=TRO.ctx.san,L=L360.San.trongtran._.lich(s);L.m.forEach((m)=>{const t=s.t+(L.danh+m*L.p*.5)*1000-TRO.ctx.gio()+(Math.random()-.5)*lech;t>0&&setTimeout(()=>dispatchEvent(new KeyboardEvent('keydown',{key:' '})),t)})}",[60,160,260,90][i%4])
        if not cuoi and max(chup)<h and s['b']=='hoi' and s['e']>1 and not s['c']: cuoi=True;await pj.evaluate("TRO.lam('cuoi')")
        await asyncio.sleep(.12)
    await pj.wait_for_timeout(3500);await anh(pj,f'{ra}/z_ket.jpg')
    for i,g in enumerate(HS): await anh(g,f'{ra}/z_ket_hs{i}.jpg')
    ao.dung=True;await v;print('kết',await pj.evaluate("JSON.stringify(TRO.ctx.san)"),'giây',round(time.time()-t0));print('fps chiếu',await pj.evaluate("window.__fps||0"));print(json.dumps(await pj.evaluate("(()=>{const r=TRO.tinh();return {doi:r.doi,giai:r.giai,kho:r.kho}})()"),ensure_ascii=False)[:900])
async def kich_vuan(a,ra,ma,ids,pj,HS,er,br):
    """Vụ án: học sinh ảo trả lời dần, họp, bỏ phiếu; máy thật chơi qua giao diện"""
    await pj.wait_for_timeout(1500);await anh(pj,f'{ra}/00_cho.jpg');q=db(f'arena/s/{ma}/q');k=db(f'arena/s/{ma}/key');n=len(q);await pj.evaluate("TRO.lam('batdau')");t0=time.time();xong=set();gioi={x:random.uniform(.45,.92) for x in ids};lam={x:{} for x in ids};hen={x:0 for x in ids};bp=False
    async def chup(ten,tre=0):
        if ten in xong: return
        xong.add(ten);await pj.wait_for_timeout(tre);await asyncio.gather(anh(pj,f'{ra}/{ten}.jpg'),*[anh(g,f'{ra}/{ten}_hs{i}.jpg') for i,g in enumerate(HS)])
    while time.time()-t0<a.tong:
        s=await pj.evaluate("(()=>{const c=TRO.ctx,s=c.san;return s?{b:s.b,e:(c.gio()-s.t)/1000,d:s.d||0,v:s.v}:null})()");now=int(time.time()*1000)
        if not s: await asyncio.sleep(.3);continue
        if s['b']=='mo' and s['e']>2: await chup('1_mo');await pj.evaluate("TRO.lam('dieutra')");await asyncio.sleep(.6);continue
        if s['b']=='dieutra':
            o={}
            for x in ids:
                if time.time()>hen[x]:
                    hen[x]=time.time()+random.uniform(4,9);l=[i for i in range(n) if not any(v==1 for kk,v in lam[x].items() if (kk if kk<500 else (kk-500)%n)==i)]
                    if l and len(lam[x])>0 or l:
                        i=random.choice(l);oo=i
                        if i in lam[x]:
                            oo=500+i
                            while oo in lam[x]: oo+=n
                        d=random.random()<gioi[x];o[f'ans/{x}/1/{oo}']={'v':traloi(q[i],k[i]['k'],d),'t':now};lam[x][oo]=tyle(q[i],k[i]['k'],o[f'ans/{x}/1/{oo}']['v'])
            if o: await asyncio.to_thread(patch,f'arena/s/{ma}',o)
            for i,g in enumerate(HS):
                try:
                    if await g.locator('.va-phong .sn-nut').count(): await chup('3_manhmoi',500);await g.locator('.va-phong .sn-nut').first.click(timeout=1000)
                    if await g.locator('[data-tiep]').count(): await g.locator('[data-tiep]').first.click(timeout=800)
                    elif await g.locator('.sn-dap button:not(:disabled)').count():
                        await g.locator('.sn-dap button').nth(random.randrange(await g.locator('.sn-dap button').count())).click(timeout=800)
                        if '2_cau' not in xong and s['e']>5: await chup('2_cau')
                        await g.locator('.sn-chac button').first.click(timeout=800)
                    elif await g.locator('.sn-tf button:not(:disabled)').count():
                        for r in range(await g.locator('.sn-tf>div').count()): await g.locator('.sn-tf>div').nth(r).locator('button').nth(0 if r<2 else 1).click(timeout=800)
                        await g.locator('.sn-chac button').first.click(timeout=800)
                    elif await g.locator('.sn-o:not(:disabled)').count(): await g.fill('.sn-o','2');await g.locator('.sn-chac button').first.click(timeout=800)
                except Exception as ex: er.append('chơi vụ '+str(ex)[:120])
            if s['e']>26: await chup('4_giua')
            if s['e']>min(75,a.tong*.4): await chup('5_cuoi');await pj.evaluate("TRO.lam('hop')");await asyncio.sleep(1)
        if s['b']=='hop':
            if not bp and s['e']>1.5:
                bp=True;W=await pj.evaluate("(()=>{const w=L360.San.vuan._.vu(TRO.ctx);return w.dap})()");o={}
                for j,x in enumerate(ids): o[f'san/ph/1/{j%a.doi}/{x}']=W if random.random()<.55 else random.randrange(9)
                patch(f'arena/s/{ma}',o)
                for i,g in enumerate(HS):
                    try:
                        for z in (0,3): await g.locator('.va-the').nth(z).click(position={'x':20,'y':20},timeout=1500)
                        await g.locator('.va-the .kl').nth((W+i)%9).click(timeout=1500)
                    except Exception as ex: er.append('kết luận '+str(ex)[:120])
                await chup('6_hop',900);await pj.evaluate("TRO.lam('pha')")
        if s['b']=='pha':
            if s['e']>1.9 and s['e']<2.6: await chup('7_pha_a')
            if s['e']>4: await chup('8_pha_b')
            if await pj.locator('.va-giua.lo').count(): await chup('9_vole',1200)
        if s['b']=='ket': await chup('z_ket',2500);break
        await asyncio.sleep(.25)
    print('kết',await pj.evaluate("JSON.stringify(TRO.ctx.san)"),'giây',round(time.time()-t0));print(json.dumps(await pj.evaluate("(()=>{const r=TRO.tinh();return {doi:r.doi,giai:r.giai,kho:r.kho}})()"),ensure_ascii=False)[:900])
if __name__=='__main__': asyncio.run(main())
