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
async def tiep(t):
    """Sang câu tiếp: bỏ qua cảnh trận nếu có"""
    await t.wait_for_function("(document.querySelector('#buoc')||{}).textContent!=='Công bố đáp án'",timeout=15000);await t.wait_for_timeout(500)
    await t.click('#nx' if await t.locator('#nx').count() else '#buoc')
async def vao(g):
    """Trận trực tiếp không giám sát thì vào thẳng câu hỏi, không còn nút Bắt đầu trên máy học sinh"""
    await g.wait_for_selector('#go,.play,.exam',timeout=20000)
    if await g.locator('#go').count(): await g.click('#go')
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

        ws=[]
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
        ma=await t.evaluate(mk,[uid,qs[:6],{'mode':'toc','kind':'live','pace':'hs','status':'wait','show':2,'review':2,'tries':0,'cfg':cfgT}])
        await t.goto(B+f'arena.html#/phien/{ma}');await t.wait_for_selector('.ct-code')
        pj=await T.new_page();watch(pj,'chiếu');await pj.set_viewport_size({'width':1600,'height':900});await pj.goto(B+f'arenachieu.html?ma={ma}')
        S=[]
        for n in ['An','Bình','Chi','Dũng','Giang','Hà']:
            g=await st(n);await g.goto(B+f'arenachoi.html?ma={ma}');await g.wait_for_selector('#nm',timeout=30000);await g.fill('#nm',n);await g.click('form .ac-btn:not(.ghost)');await g.wait_for_selector('.lobby',timeout=20000);S.append(g)
        await S[5].wait_for_selector('.ac-tm',timeout=20000);await t.wait_for_timeout(1500)
        print('đội',[ (x or {}).get('tm') for x in db(f'arena/s/{ma}/ctl').values()])
        await sh(t,'g1ct');await sh(pj,'g2lob');await sh(S[5],'g3hs')
        # chuyển đội
        await t.locator('[data-m]').first.click();await sh(t,'g4menu');await t.locator('[data-tm]:not([disabled])').first.click();await t.wait_for_timeout(700)
        t0=time.time();await t.click('#start');await S[0].wait_for_selector('.ac-dem,.play',timeout=15000);print('trễ bắt đầu',round(time.time()-t0,1),'s')
        KEY=db(f'arena/s/{ma}/key');Q=db(f'arena/s/{ma}/q')
        async def play(k,g):
            await vao(g)
            for n in range(6):
                await g.wait_for_selector('.play:not(.fb)',timeout=20000)
                tx=await g.inner_text('.ar-q');qi=int(re.search(r'số (\d+)',tx).group(1))-1
                want=int(KEY[qi]['k']) if (k==0 or n<6-k) else (int(KEY[qi]['k'])+1)%4
                await g.click(f'.ar-opt[data-o="{want}"]');await g.wait_for_selector('.fb',timeout=20000)
                if k==5 and n==2: await pj.wait_for_timeout(500);await sh(pj,'g5race')
                await g.evaluate("()=>{const b=document.querySelector('#next');b&&b.click()}")
            await g.wait_for_selector('.res',timeout=20000)
        await asyncio.gather(*[play(k,g) for k,g in enumerate(S)])
        await S[0].wait_for_function("document.querySelectorAll('.ac-stats b').length>0",timeout=15000);await sh(S[0],'g6res')
        # làm lại để lấy huy hiệu Vượt chính mình
        await S[5].click('#again');await play(0,S[5])
        await t.click('#pz');await t.wait_for_timeout(800);await t.click('#pz')
        await t.wait_for_timeout(500);t0=time.time();await t.click('#end')
        await S[0].wait_for_selector('.ac-bds',timeout=20000);print('trễ huy hiệu',round(time.time()-t0,1),'s');await S[0].wait_for_timeout(1500);await sh(S[0],'g7bd');await sh(pj,'g8fin');await sh(t,'g9ct')
        C=db(f'arena/s/{ma}/ctl');P0=db(f'arena/s/{ma}/p')
        for u_,x in C.items(): print(P0[u_]['name'],x)
        print('xu',db(f'arena/s/{ma}/aw'))
        await S[0].click('[data-td]');await S[0].wait_for_selector('.td');await S[0].click('[data-t="-1"]');await S[0].wait_for_timeout(700);await sh(S[0],'g10tu');
        await t.goto(B+f'arena.html#/baocao/{ma}');await t.wait_for_selector('.ar-kpi');await sh(t,'g11bc')
        print('WebSocket trên máy học sinh tự nhịp:',len(ws))
        # GV dẫn nhịp: phải chuyển sang thời gian thực
        m2=await t.evaluate(mk,[uid,qs[:2],{'mode':'toc','kind':'live','pace':'gv','status':'wait','show':2,'review':2,'tries':1,'cfg':dict(cfgT,team=0)}])
        g=await st('GVN');await g.goto(B+f'arenachoi.html?ma={m2}');await g.wait_for_selector('#nm',timeout=30000);await g.fill('#nm','Khoa');await g.click('form .ac-btn:not(.ghost)');await g.wait_for_selector('.lobby',timeout=20000)
        print('GV dẫn nhịp: light =',await g.evaluate('L360.store.light'),'ws',len(ws))
        # ---- Thẻ QR qua giao diện
        await t.goto(B+'arena.html');await t.wait_for_timeout(1500);await t.reload();await t.wait_for_timeout(1800);await sh(t,'h0')
        await t.evaluate("location.hash='#/the/10a2'");await t.wait_for_selector('.qt-c');await sh(t,'h1the')
        await t.pdf(path='/tmp/v/the.pdf',prefer_css_page_size=True,format='A4') 
        await t.evaluate("location.hash='#/'");await t.wait_for_timeout(900)
        await t.locator('button:has-text("Chơi")').first.click();await t.wait_for_selector('[data-v="qr"]');await t.click('[data-v="qr"]');await t.select_option('#cl','10a2');await t.select_option('[data-c="team"]','2');await t.wait_for_timeout(300);await sh(t,'h2tao');await t.click('#ok');await t.wait_for_selector('.ct-code',timeout=15000)
        m3=re.search(r'phien/(\d+)',t.url).group(1);print('phiên thẻ',m3,{k:v['name'] for k,v in db(f'arena/s/{m3}/p').items()})
        await pj.goto(B+f'arenachieu.html?ma={m3}');await pj.wait_for_selector('.bang.the');await pj.wait_for_timeout(1500);await sh(pj,'h3lob');await sh(t,'h4ct')
        sc=await T.new_page();watch(sc,'quét');await sc.set_viewport_size({'width':390,'height':780})
        await sc.add_init_script("""navigator.mediaDevices.getUserMedia=async()=>{const c=window.__c=document.createElement('canvas');c.width=1280;c.height=720;const x=c.getContext('2d');window.__v=[0,0,0,0];const im={};
          const go=async()=>{x.fillStyle='#777064';x.fillRect(0,0,1280,720);const D=window.L360AR&&new L360AR.Dictionary('ARUCO_MIP_25h7');if(D)window.__v.forEach((v,i)=>{if(v==null)return;const code=D.codeList[i],k=16;x.save();x.translate(170+i*310,340);x.rotate(-v*Math.PI/2+.12);x.fillStyle='#fff';x.fillRect(-80,-80,160,160);x.fillStyle='#111';x.fillRect(-56,-56,112,112);x.fillStyle='#fff';for(let r=0;r<5;r++)for(let q=0;q<5;q++)if(code[r*5+q]==='1')x.fillRect(-56+(q+1)*k,-56+(r+1)*k,k+.4,k+.4);x.restore()})};setInterval(go,100);go();return c.captureStream(10)}""")
        await sc.goto(B+f'arena.html#/quet/{m3}');await sc.wait_for_selector('[data-k="start"]',timeout=20000);await sc.click('[data-k="start"]')
        K3=db(f'arena/s/{m3}/key');n3=db(f'arena/s/{m3}/meta/n');exp=[0]*4
        for q in range(n3):
            await sc.wait_for_selector('[data-k="rv"]',timeout=15000)
            k=int(K3[q]['k']);v=[k,k if q%2 else (k+1)%4,(k+2)%4,k];
            for a in range(4): exp[a]+= v[a]==k
            if q==0: await sc.evaluate("window.__v=[null,null,null,null]");await sc.wait_for_timeout(300);await sc.evaluate(f"window.__v=[{v[0]},{v[1]},null,{v[3]}]");await sc.wait_for_timeout(3500);await sh(sc,'h5q');await sh(pj,'h6ask')
            await sc.evaluate(f"window.__v={v}")
            await sc.wait_for_selector('.qt-ok',timeout=20000)
            await sc.wait_for_timeout(1500)
            got=[db(f'arena/s/{m3}/ctl/qr0{a+1}/a/{q}/v') for a in range(4)]
            if got!=[str(x) for x in v]: er.append(('thẻ',f'câu {q}: {got} khác {v}'))
            await sc.click('[data-k="rv"]');await sc.wait_for_selector('[data-k="nx"],[data-k="fin"]')
            if q==1: await pj.wait_for_timeout(900);await sh(pj,'h7rv')
            await sc.click('[data-k="nx"],[data-k="fin"]')
        await sc.wait_for_selector('footer a',timeout=15000);await pj.wait_for_timeout(1500);await sh(pj,'h8fin')
        await t.goto(B+f'arena.html#/baocao/{m3}');await t.wait_for_selector('.ar-tb');await sh(t,'h9bc')
        rows=await t.evaluate("[...document.querySelectorAll('.ar-tb tbody tr')].map(r=>[...r.cells].map(c=>c.innerText))");print(rows,'mong đợi',exp)
        ph=await st('lạc');await ph.goto(B+f'arenachoi.html?ma={m3}');await ph.wait_for_timeout(2500);print('HS vào nhầm:',(await ph.inner_text('.ac-err')))
        print('LỖI:',er)
asyncio.run(main())
