"""360° Arena trên trình giả lập Firebase: 5 kiểu chơi, vòng sửa câu sai, tự chạy, điều khiển từ màn chiếu, thời gian riêng, gọi tên.
   python3 kieu_choi.py <địa chỉ web> [số HS giả lập]"""
import sys,json,time,asyncio,threading,random,http.client,statistics,urllib.request
from playwright.async_api import async_playwright as P
B=sys.argv[1];NS=int(sys.argv[2]) if len(sys.argv)>2 else 38;NSN='demo-l360-default-rtdb'
def post(u,b):
    r=urllib.request.Request(u,data=json.dumps(b).encode(),headers={'Content-Type':'application/json','Authorization':'Bearer owner'});return json.loads(urllib.request.urlopen(r).read())
def db(path,b=None,m='GET'):
    r=urllib.request.Request(f'http://127.0.0.1:9000/l360/{path}.json?ns={NSN}',data=None if b is None else json.dumps(b).encode(),method=m,headers={'Authorization':'Bearer owner'});return json.loads(urllib.request.urlopen(r).read())
A9='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/';TS={'.sv':'timestamp'};bad=[];dung={}
G=lambda d,i:(d.get(str(i)) if isinstance(d,dict) else d[i] if d and i<len(d) else None)
def stu(ma,k,tai,cham,vong):
    """Một học sinh giả lập qua REST, đúng luật bảo mật: vào phòng, trả lời theo năng lực, sửa câu sai nếu có vòng làm lại."""
    hc=http.client.HTTPConnection('127.0.0.1',9099,timeout=120);hc.request('POST','/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake',json.dumps({'returnSecureToken':True}),{'Content-Type':'application/json'});a=json.loads(hc.getresponse().read());tk,me=a['idToken'],a['localId']
    h=http.client.HTTPConnection('127.0.0.1',9000,timeout=120);R=random.Random(k)
    def call(m,p,b=None):
        h.request(m,f'/l360/arena/s/{ma}/{p}.json?ns={NSN}&auth={tk}',None if b is None else json.dumps(b),{'Content-Type':'application/json'});r=h.getresponse();x=r.read()
        if r.status>=400: bad.append((m,p[:40],r.status));return None
        return json.loads(x) if x else None
    c=[R.randrange(5),0 if R.random()<.7 else R.randrange(8),R.randrange(5),R.randrange(4),R.randrange(3),R.randrange(3),R.randrange(6),R.randrange(10),0,0,0,0,0]
    time.sleep(R.random()*4);call('PUT',f'p/{me}',{'name':'Bạn '+str(k),'av':'@'+''.join('0123456789ab'[x] for x in c),'try':1,'at':TS,'dev':'máy ảo'});call('PUT',f'on/{me}',{'t':TS,'h':1})
    m=call('GET','meta')
    while m and m['status']=='wait' and not dung.get(ma): time.sleep(1);m=call('GET','meta')
    if not m: return
    key=KEY[ma];sai=list(range(m['n']));t=1;lam=set()
    while not dung.get(ma):
        if m['pace']=='gv':
            s=call('GET','state') or {};i=s.get('i',0)
            if G(s.get('open') or {},i)==1 and i not in lam and time.time()*1000>(G(s.get('at') or {},i) or 0):
                lam.add(i);time.sleep(R.random()*cham);ok=R.random()<tai;kk=int(key[i]);call('PUT',f'ans/{me}/1/{i}',{'v':str(kk if ok else (kk+1)%4),'t':TS})
            if (call('GET','meta/status'))=='end': return
            time.sleep(1);continue
        w=[]
        for i in sai:
            if dung.get(ma): return
            call('PUT',f'st/{me}/{t}/{i}',TS);time.sleep(.3+R.random()*cham);ok=R.random()<tai+.25*(t-1);kk=int(key[i])
            if call('PUT',f'ans/{me}/{t}/{i}',{'v':str(kk if ok else (kk+1)%4),'t':TS}) is None: return
            if not ok: w.append(i)
        call('PUT',f'done/{me}/{t}',TS)
        if not vong or not w: return
        sai=w;t+=1;call('PUT',f'p/{me}/try',t)
METER='''()=>{const m=window.__m={n:0,cham:0,max:0,l:performance.now()};const f=(t)=>{const d=t-m.l;m.l=t;m.n++;if(d>50)m.cham++;m.max=Math.max(m.max,d);requestAnimationFrame(f)};requestAnimationFrame(f)}'''
KEY={}
async def main():
    acc=post(A9+'accounts:signUp?key=fake',{'email':'gv@fpt.edu.vn','password':'test-1234','returnSecureToken':True});uid=acc['localId']
    post(A9+'projects/demo-l360/accounts:update',{'localId':uid,'emailVerified':True});db('teachers/'+uid,{'name':'GV Thử','acc':'gv','subjects':['lich-su'],'dept':'khxh'},'PUT')
    async with P() as p:
        br=await p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost , EXCLUDE 127.0.0.1','--mute-audio']);er=[]
        def watch(g,n): g.on('pageerror',lambda e:er.append((n,str(e)[:220])))
        T=await br.new_context(service_workers='block',viewport={'width':1366,'height':820});t=await T.new_page();watch(t,'GV');sh=lambda g,n:g.screenshot(path=f'/tmp/v/k_{n}.jpg',type='jpeg',quality=82)
        await t.goto(B+'arena.html');await t.wait_for_timeout(1500);await t.evaluate("L360.store.auth.signInTeacher('gv@fpt.edu.vn','test-1234')");await t.wait_for_timeout(1200);await t.reload();await t.wait_for_selector('#ar')
        async def phong(n,meta,cfg):
            ma=await t.evaluate('''async([n,meta,cfg])=>{const A=L360.Arena;const Q=Array.from({length:n},(_,i)=>Object.assign(A.blank('mcq'),{q:'Câu '+(i+1)+': Người Ai Cập cổ đại viết trên vật liệu nào?',opts:['Giấy pa-pi-rút','Đất sét','Mai rùa','Thẻ tre'],key:String(i%4),exp:'Giải thích câu '+(i+1)}));
              return A.create(L360.store.auth.user.uid,{title:'Ôn tập Ai Cập'},Q,Object.assign({mode:'toc',kind:'live',status:'wait',review:2,edit:false},meta,{cfg:Object.assign({lb:true,exp:true,pw:true,em:true,game:true,tf:'bo'},cfg)}))}''',[n,meta,cfg])
            k=db(f'arena/s/{ma}/key');KEY[ma]=[G(k,i)['k'] for i in range(n)];await t.goto(B+f'arena.html#/phien/{ma}');await t.wait_for_selector('#ctl');return ma
        async def chieu(ma):
            g=await T.new_page();watch(g,'chiếu');await g.set_viewport_size({'width':1600,'height':900});await g.goto(B+f'arenachieu.html?ma={ma}');await g.wait_for_selector('.bang');return g
        async def hs(ma,ten):
            c=await br.new_context(service_workers='block',viewport={'width':390,'height':844});g=await c.new_page();watch(g,ten);await g.goto(B+f'arenachoi.html?ma={ma}');await g.wait_for_selector('#nm',timeout=20000);await g.fill('#nm',ten);await g.click('.ac-btn:not(.ghost)');await g.wait_for_selector('.lobby');return g
        def lop(ma,n,cham,vong=0): [threading.Thread(target=stu,args=(ma,k,.5+.45*random.Random(k).random(),cham,vong),daemon=True).start() for k in range(1,n+1)]
        async def tl(g,ma,dungm,cho=0):
            """Trả lời câu đang hiện; dungm: đúng hay sai"""
            await g.wait_for_selector('.play:not(.fb) .ar-opt:not([disabled])',timeout=60000);tx=await g.locator('.ac-qbox .ar-q').inner_text();i=int(tx.split(':')[0].split()[1])-1;kk=int(KEY[ma][i]);await g.wait_for_timeout(cho);await g.click(f'.ar-opt[data-o="{kk if dungm else (kk+1)%4}"]');return i
        # 1. Leo đỉnh, sửa câu sai đến khi đúng hết
        print('--- LEO ĐỈNH');ma=await phong(6,{'pace':'hs','show':1,'tries':0},{'th':'noel','kc':'dinh','va':99,'goal':80,'tg':'khong','time':0,'pw':False});pj=await chieu(ma);a=await hs(ma,'Minh Anh');lop(ma,NS,2.2,1)
        await pj.wait_for_function(f"document.querySelectorAll('.sk-a').length>={min(60,NS+1)}",timeout=30000);await pj.wait_for_timeout(1500);await sh(pj,'dinh0');await sh(t,'dinh_gv0')
        await pj.bring_to_front();await pj.keyboard.press('PageDown');await a.wait_for_selector('.ac-dem',timeout=9000);print('máy học sinh có đếm ngược');wrong=[]
        for q in range(6):
            i=await tl(a,ma,q not in(1,3));
            if q in(1,3): wrong.append(i)
            await a.wait_for_selector('.fb');
            if q==1: print('phản hồi câu sai vòng 1:',(await a.locator('.ac-kq').inner_text()).replace('\n',' | '),'| lộ đáp án:',await a.locator('.ar-opt.ok').count());await sh(a,'hs_sai')
            await a.evaluate("()=>{const b=document.querySelector('#next');b&&b.click()}")
        await a.wait_for_selector('.ac-vong');print('sau vòng 1:',(await a.locator('.ac-vong').inner_text()).replace('\n',' | '));await a.wait_for_timeout(900);await sh(a,'hs_vong');await sh(pj,'dinh1')
        await a.click('#again');got=[]
        for q in range(2): got.append(await tl(a,ma,True));await a.wait_for_selector('.fb');await a.evaluate("()=>{const b=document.querySelector('#next');b&&b.click()}")
        await a.wait_for_function("/nắm vững/.test(document.body.innerText)",timeout=15000);print('vòng 2 chỉ gồm câu sai:',sorted(got)==sorted(wrong))
        r=await t.evaluate("async m=>{const d=await L360.store.get('arena/s/'+m);d.code=m;const r=L360.Arena.board(d).find(x=>x.name==='Minh Anh');return [r.ok,r.fix,r.first.ok,r.first.d10,r.d10,r.game,r.done]}",ma);print('máy thầy cô tính (đúng, sửa đúng, đúng lần đầu, điểm đầu, điểm sau, điểm trò chơi, đã làm):',r)
        await pj.wait_for_timeout(6000);await sh(pj,'dinh2');await sh(t,'dinh_gv');dung[ma]=1;await pj.keyboard.press('g');await a.wait_for_timeout(1000);await pj.wait_for_timeout(3500);await sh(pj,'goi')
        await pj.keyboard.press('Space');await pj.wait_for_timeout(700)
        if await pj.locator('.modal').count(): await pj.locator('.modal .btn').last.click()
        await pj.wait_for_selector('.fin',timeout=9000);await pj.wait_for_timeout(5200);await sh(pj,'dinh3');await a.wait_for_timeout(3500);await sh(a,'hs_kq');await t.goto(B+f'arena.html#/baocao/{ma}');await t.wait_for_selector('.ar-kpi');await t.wait_for_timeout(500);await sh(t,'bc');await a.context.close();await pj.close()
        # 2. Đánh trùm, thầy cô dẫn nhịp, tự chạy, chỉ dùng màn chiếu
        print('--- ĐÁNH TRÙM, TỰ CHẠY');ma=await phong(3,{'pace':'gv','show':2,'tries':1},{'th':'kinhbac','kc':'trum','kho':'de','time':20,'tg':'nhanh'});pj=await chieu(ma);a=await hs(ma,'Gia Bảo');lop(ma,14,4)
        await pj.wait_for_function("document.querySelectorAll('.sk-a').length>=15",timeout=30000);await t.evaluate("async m=>{const p=await L360.store.get('arena/s/'+m+'/p');const id=Object.keys(p).find(k=>p[k].name==='Gia Bảo');await L360.store.update('arena/s/'+m,{['ctl/'+id+'/x']:2})}",ma)
        await pj.bring_to_front();t0=time.time();await pj.keyboard.press('Space');await pj.wait_for_selector('.dem');await pj.wait_for_selector('.ask');await pj.keyboard.press('a');log=[];old=''
        for q in range(3):
            if q==0: await a.wait_for_selector('.play:not(.fb) #clk');print('thời gian riêng ×2 (cả lớp 20 giây), đồng hồ máy em:',await a.evaluate("document.querySelector('#clk').textContent"))
            await tl(a,ma,True,300)
            if q==0: await a.wait_for_selector('.msg,.play.xem');await sh(pj,'trum_hoi')
        end=time.time()+90
        while time.time()<end:
            c=await pj.evaluate("document.querySelector('.pj').className.trim()+'|'+(document.querySelector('.pjh .chip.dam')||{}).innerText")
            if c!=old: log.append((round(time.time()-t0,1),c));old=c
            if ' fin' in c: break
            if 'trum' in c and 'trum' not in [x for x in log[:-1]]: await sh(pj,'trum')
            await pj.wait_for_timeout(300)
        print('tự chạy từng bước:',log);await pj.wait_for_timeout(4500);await sh(pj,'trum3');dung[ma]=1
        await pj.keyboard.press('Space');await pj.wait_for_timeout(900);print('chữa bài:',await pj.evaluate("document.querySelector('.pj').className+' | '+document.querySelector('.pjh').innerText.replace(/\\n/g,' ')"));await a.context.close();await pj.close()
        # 3. Chiếm đất 4 đội: đo độ mượt của màn chiếu
        print('--- CHIẾM ĐẤT');ma=await phong(15,{'pace':'hs','show':2,'tries':1},{'th':'rung','kc':'dat','team':4,'time':30,'tg':'nhanh'});pj=await chieu(ma);lop(ma,NS,3)
        await pj.wait_for_function(f"document.querySelectorAll('.sk-a').length>={min(60,NS)}",timeout=30000);await pj.wait_for_timeout(2500);await sh(pj,'dat0');await pj.bring_to_front();await pj.evaluate(METER);await pj.keyboard.press('Space');await pj.wait_for_timeout(16000);print('16 giây đầu:',await pj.evaluate('({...__m})'));await sh(pj,'dat1')
        a1=await pj.evaluate("[...document.querySelectorAll('.cot h2 b')].map(x=>x.textContent)");x=await t.evaluate("async m=>{const d=await L360.store.get('arena/s/'+m);d.code=m;const r=L360.Arena.board(d);return L360.Arena.land(r,d.meta).count}",ma);print('ô trên màn chiếu',a1,'| máy khác tính',x)
        await t.goto(B+f'arena.html#/phien/{ma}');await t.wait_for_timeout(3000);await sh(t,'dat_gv');dung[ma]=1
        # 4. Mảnh ghép: ảnh bí ẩn chỉ máy thầy cô đọc được
        print('--- MẢNH GHÉP');ma=await phong(4,{'pace':'hs','show':2,'tries':1},{'th':'vutru','kc':'tranh','manh':12,'time':30});print('lưu ảnh:',await t.evaluate("m=>L360.store.set('arena/s/'+m+'/gr/_tranh',{img:'data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 16 9\"><rect width=\"16\" height=\"9\" fill=\"%23F59E0B\"/></svg>',kw:'Kim tự tháp'}).then(()=>'được',e=>'LỖI '+e.message)",ma))
        pj=await chieu(ma);a=await hs(ma,'Khánh Chi');lop(ma,20,1.2);print('học sinh đọc trộm ảnh:',await a.evaluate("m=>L360.store.get('arena/s/'+m+'/gr/_tranh').then(x=>'LỘ',e=>'bị chặn')",ma));await pj.wait_for_function("document.querySelectorAll('.sk-a').length>=21",timeout=30000)
        await pj.bring_to_front();await pj.keyboard.press('Space');await pj.wait_for_timeout(9500);await sh(pj,'tranh1');dung[ma]=1;print('màn chiếu:',(await pj.inner_text('.bang.doc')).replace('\n',' | '));await pj.mouse.move(700,500);await pj.click('[data-a=pic]');await pj.wait_for_timeout(1500);await sh(pj,'tranh2');print('sau khi mở:',(await pj.inner_text('.bang.doc')).replace('\n',' | ')[:80])
        print('yêu cầu bị từ chối:',len(bad),bad[:4]);print('LỖI',er)
asyncio.run(main())
