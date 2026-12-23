import re,json,time,urllib.request,base64,sys,asyncio
from playwright.async_api import async_playwright as P
B='http://localhost:8391/';KEY='fake'
cfg=open('/home/claude/lesson360-studio/js/config.js',encoding='utf8').read()
cfg=re.sub(r'(apiKey\s*:\s*)"[^"]*"',r'\1"fake"',cfg);cfg=re.sub(r'(databaseURL\s*:\s*)"[^"]*"',r'\1"http://127.0.0.1:9000/?ns=demo-l360-default-rtdb"',cfg);cfg=re.sub(r'(projectId\s*:\s*)"[^"]*"',r'\1"demo-l360"',cfg)
cfg+='\ndocument.addEventListener("DOMContentLoaded",()=>document.head.insertAdjacentHTML("beforeend","<style>.firebase-emulator-warning{display:none!important}</style>"));\n(window.L360_CONFIG||(window.L360&&L360.cfg)||{}).emulator={host:"127.0.0.1",dbPort:9000,authPort:9099};'
def post(u,b,m='POST'):
    r=urllib.request.Request(u,data=json.dumps(b).encode(),method=m,headers={'Content-Type':'application/json','Authorization':'Bearer owner'});return json.loads(urllib.request.urlopen(r).read())
def db(path,b=None,m='GET'):
    u=f'http://127.0.0.1:9000/l360/{path}.json?ns=demo-l360-default-rtdb'
    r=urllib.request.Request(u,data=None if b is None else json.dumps(b).encode(),method=m,headers={'Authorization':'Bearer owner'});return json.loads(urllib.request.urlopen(r).read())
N=30
async def main():
    acc=post('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake',{'email':'gv@fpt.edu.vn','password':'test-1234','emailVerified':True,'returnSecureToken':True});uid=acc['localId']
    post('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-l360/accounts:update',{'localId':uid,'emailVerified':True})
    db('teachers/'+uid,{'name':'GV Thử','acc':'gv','subjects':['lich-su'],'dept':'khxh'},'PUT');db('admins/'+uid,True,'PUT')
    db('classes/2026-2027/10a2',{'ten':'10A2','khoi':10,'hs':[f'Nguyễn Văn {x}' for x in 'An Bình Chi Dũng'.split()],'n':4},'PUT')
    async with P() as p:
        br=await p.chromium.launch(args=['--mute-audio','--use-fake-ui-for-media-stream']);wk=await p.webkit.launch()
        er=[]
        async def ctx(b=br,**k):
            c=await b.new_context(service_workers='block',**k)
            await c.route('**/js/config.js*',lambda r:r.fulfill(content_type='text/javascript',body=cfg))
            await c.route(lambda u:not re.match(r'https?://(localhost|127\.0\.0\.1)',u) and not u.startswith(('data:','blob:')),lambda r:r.abort())
            return c
        def watch(g,n): g.on('pageerror',lambda e:er.append((n,str(e)[:300])))
        T=await ctx(viewport={'width':1366,'height':850},accept_downloads=True);t=await T.new_page();watch(t,'GV')
        await t.goto(B+'arena.html');await t.wait_for_timeout(1500)
        await t.evaluate("L360.store.auth.signInTeacher('gv@fpt.edu.vn','test-1234')");await t.wait_for_timeout(800);await t.goto(B+'arena.html');await t.wait_for_timeout(2000)
        sh=lambda g,n:g.screenshot(path=f'/tmp/v/ar-{n}.jpg',type='jpeg',quality=82)

        await t.wait_for_function("L360.store&&L360.store.auth.user",timeout=60000);await t.wait_for_timeout(1500);ws=[]
        async def st(name,**k):
            c=await ctx(viewport={'width':390,'height':844},**k);g=await c.new_page();watch(g,name)
            g.on('websocket',lambda w:ws.append((name,w.url[:60])));return g
        async def click(pg,sel): await pg.click(sel,timeout=15000)
        opts=lambda a,b,c,d:[a,b,c,d]
        qs=[{'id':f'q{i}','type':'mcq','q':f'Câu hỏi số {i+1}: năm nào diễn ra sự kiện {i+1}?','opts':['1945','1954','1975','1986'],'key':str(i%4),'pt':1,'time':30} for i in range(6)]+[{'id':'e1','type':'essay','q':'Tự luận','opts':[],'key':'','pt':1}]
        # tạo phiên bằng giao diện: thêm bộ vào CSDL rồi bấm Chơi
        db(f'arena/sets/{uid}/l/b1',{'title':'Bộ thử đội','at':1798000000000,'n':6},'PUT');PK=None
        import json as J
        mk="""async([uid,qs,o])=>{const A=L360.Arena,q=qs.map(A.norm);return A.create(uid,{title:'Thử đội',id:''},q,o)}"""
        cfgT={'time':30,'show':2,'team':3,'teamBy':'tong','pw':True,'em':True,'game':True,'lb':True,'exp':True,'tf':'bo','tg':'nhanh','shufQ':True,'shufO':True,'th':'kinhbac','nv':3,'act':'bao'}
        await t.evaluate("([uid,qs])=>L360.store.set(`arena/sets/${uid}/q/b1`,JSON.parse(JSON.stringify(qs.map(L360.Arena.norm))))",[uid,qs[:6]])

        import threading,random,http.client,statistics
        N=300
        ma=await t.evaluate(mk,[uid,(qs[:6]*4)[:20],{'mode':'toc','kind':'live','pace':'hs','status':'wait','show':2,'review':2,'tries':0,'cfg':dict(cfgT,team=4)}])
        await t.goto(B+f'arena.html#/phien/{ma}');await t.wait_for_selector('.ct-code')
        pj=await T.new_page();watch(pj,'chiếu');await pj.goto(B+f'arenachieu.html?ma={ma}')
        real=await st('An');await real.goto(B+f'arenachoi.html?ma={ma}');await real.wait_for_selector('#nm',timeout=30000);await real.fill('#nm','Em thật');await real.click('form .ac-btn:not(.ghost)');await real.wait_for_selector('.lobby',timeout=20000)
        NS='demo-l360-default-rtdb';lat=[];bad=[];down=[0];fin=[0];tt=[]
        def stu(k):
            hc=http.client.HTTPConnection('127.0.0.1',9099,timeout=120)
            hc.request('POST','/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake',json.dumps({'returnSecureToken':True}),{'Content-Type':'application/json'});a=json.loads(hc.getresponse().read());tk=a['idToken'];me=a['localId']
            h=http.client.HTTPConnection('127.0.0.1',9000,timeout=120)
            def call(m,p,b=None):
                t0=time.time();h.request(m,f'/l360/arena/s/{ma}/{p}.json?ns={NS}&auth={tk}',None if b is None else json.dumps(b),{'Content-Type':'application/json'});r=h.getresponse();x=r.read();lat.append(time.time()-t0);down[0]+=len(x)+sum(len(a)+len(b)+4 for a,b in r.getheaders())
                if r.status>=400: bad.append((m,p,r.status,x[:80]));return None
                return json.loads(x) if x else None
            TS={'.sv':'timestamp'};time.sleep(random.random()*12)
            call('GET','meta');call('PUT',f'p/{me}',{'name':f'HS {k}','av':'robot','try':1,'at':TS,'dev':'x'});call('PUT',f'on/{me}',{'d':1,'h':1,'t':TS})
            v=None
            while True:
                c=call('GET',f'ctl/{me}') or {}
                if c.get('v')!=v:
                    v=c.get('v')
                    if (call('GET','meta') or {}).get('status')=='run': break
                time.sleep(2.5)
            tt.append(time.time())
            q=call('GET','q')
            for i in range(20):
                call('PUT',f'st/{me}/1/{i}',TS);
                for _ in range(random.randint(1,3)): time.sleep(2.3);call('GET',f'ctl/{me}')
                call('PUT',f'ans/{me}/1/{i}',{'v':str(random.randint(0,3)),'t':TS});call('GET',f'key/{i}')
            call('PUT',f'done/{me}/1',TS);fin[0]+=1
            for _ in range(4): time.sleep(2.5);call('GET',f'ctl/{me}')
        th=[threading.Thread(target=stu,args=(k,),daemon=True) for k in range(N)]
        [x.start() for x in th]
        for _ in range(90):
            await t.wait_for_timeout(1000)
            if len(db(f'arena/s/{ma}/p') or {})>=N+1: break
        await t.wait_for_timeout(2500);print('vào phòng',len(db(f'arena/s/{ma}/p')),await t.inner_text('.ct-wait'))
        t0=time.time();await t.click('#start',timeout=60000)
        await real.wait_for_selector('.ac-dem,.play',timeout=60000);print('máy thật thấy bắt đầu sau',round(time.time()-t0,1))
        await t.wait_for_timeout(20000)
        t1=time.time();await t.evaluate('1');print('trang GV phản hồi',round(time.time()-t1,2),'s');t1=time.time();await pj.evaluate('1');print('màn chiếu phản hồi',round(time.time()-t1,2),'s')
        t1=time.time();n0=len(lat);
        while fin[0]<N and time.time()-t0<330: await t.wait_for_timeout(2000)
        print('xong',fin[0],'/',N,'sau',round(time.time()-t0),'s; bắt đầu trễ nhất',round(max(tt)-t0,1),'s')
        await t.wait_for_timeout(5000)
        print('GV thấy:',(await t.inner_text('.ct-wait')))
        lat.sort();print('yêu cầu',len(lat),'lỗi',len(bad),bad[:3],'độ trễ giữa',round(statistics.median(lat)*1000),'ms, 95%',round(lat[int(len(lat)*.95)]*1000),'ms; tải về',round(down[0]/1e6,1),'MB')
        A_=db(f'arena/s/{ma}/ans');print('câu trả lời',sum(len([y for y in (a.get('1') if isinstance(a,dict) else a[1]) if y]) for a in A_.values()),'/',N*20)
        await pj.wait_for_timeout(1000);
        try: await pj.screenshot(path='/tmp/v/ar-t1.jpg',type='jpeg',timeout=20000)
        except Exception: print('không chụp được')
        print('LỖI',er)
asyncio.run(main())
