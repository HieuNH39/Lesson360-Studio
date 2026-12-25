import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from uimoi import tao
import re,json,time,urllib.request,base64,sys,asyncio
from playwright.async_api import async_playwright as P
B='http://localhost:8391/';KEY='fake'
cfg=open('/home/claude/lesson360-studio/js/config.js',encoding='utf8').read()
cfg=re.sub(r'(apiKey\s*:\s*)"[^"]*"',r'\1"fake"',cfg);cfg=re.sub(r'(databaseURL\s*:\s*)"[^"]*"',r'\1"http://127.0.0.1:9000/?ns=demo-l360-default-rtdb"',cfg);cfg=re.sub(r'(projectId\s*:\s*)"[^"]*"',r'\1"demo-l360"',cfg)
cfg+='\ndocument.addEventListener("DOMContentLoaded",()=>document.head.insertAdjacentHTML("beforeend","<style>.firebase-emulator-warning{display:none!important}</style>"));\n(window.L360_CONFIG=Object.assign(window.L360_CONFIG||{},{gm:0,nvTinh:1}));(window.L360_CONFIG||(window.L360&&L360.cfg)||{}).emulator={host:"127.0.0.1",dbPort:9000,authPort:9099};'
def post(u,b,m='POST'):
    r=urllib.request.Request(u,data=json.dumps(b).encode(),method=m,headers={'Content-Type':'application/json','Authorization':'Bearer owner'});return json.loads(urllib.request.urlopen(r).read())
def db(path,b=None,m='GET'):
    u=f'http://127.0.0.1:9000/l360/{path}.json?ns=demo-l360-default-rtdb'
    r=urllib.request.Request(u,data=None if b is None else json.dumps(b).encode(),method=m,headers={'Authorization':'Bearer owner'});return json.loads(urllib.request.urlopen(r).read())
N=10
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
        br=await p.chromium.launch(args=['--mute-audio','--disable-3d-apis','--use-fake-ui-for-media-stream']);wk=await p.webkit.launch()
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
        # e5: vào thẳng màn trò chơi, biểu cảm qua chế độ tiết kiệm kết nối, ngăn quản lí
        await t.goto(B+'arena.html');await t.wait_for_selector('.bo');await t.click('[data-play="b1"]');await t.click('.tch [data-k="hs"]');await t.click('[data-do="tro"]');await t.click('[data-tro="kho"]');await t.locator('[data-ok]').first.click();await t.wait_for_url('**/arenachieu.html**',timeout=20000);await t.wait_for_selector('.nut-to')
        ma=re.search(r'ma=(\d{6})',t.url).group(1);print('vào thẳng màn trò chơi',ma,'| nút bắt đầu khoá khi chưa có ai:',await t.locator('.nut-to').is_disabled())
        async def vaoP(n):
            g=await st(n);await g.goto(B+f'arenachoi.html?ma={ma}');await g.wait_for_selector('#nm',timeout=40000);await g.fill('#nm',n);await g.click('form .ac-btn:not(.ghost)');await g.wait_for_selector('.lobby',timeout=40000);return g
        S=[await vaoP(n) for n in('An','Bình','Chi')]
        await t.wait_for_timeout(1500);print('chế độ tiết kiệm:',await S[0].evaluate('L360.store.light'),'| WebSocket máy HS:',len(ws))
        t0=time.time();await S[0].click('[data-em="lua"]');await t.wait_for_selector('.pj-em',state='attached',timeout=8000);t1=time.time();await asyncio.gather(*[g.wait_for_selector('.ac-bay span',state='attached',timeout=9000) for g in S[1:]]);print(f'biểu cảm: lên màn chiếu {t1-t0:.1f} s, tới máy các bạn {time.time()-t0:.1f} s','| tên:',await S[1].locator('.ac-bay span').first.inner_text())
        await t.click('[data-a="em"]');await S[1].wait_for_selector('.ac-em',state='detached',timeout=9000);print('tắt biểu cảm: thanh trên máy HS ẩn');await t.wait_for_timeout(900);await t.click('[data-a="em"]');await S[1].wait_for_selector('.ac-em',timeout=9000)
        await t.click('[data-a="ql"]');fr=t.frame_locator('.ql iframe');await fr.locator('.ct-wait').wait_for(timeout=20000);print('ngăn quản lí:',(await fr.locator('.ct-wait').inner_text()));await t.wait_for_timeout(700);await sh(t,'e5ql');await t.click('.ql header button');await t.wait_for_timeout(400)
        t0=time.time();await t.click('.nut-to');await S[0].wait_for_selector('.play',timeout=15000);print(f'bắt đầu từ màn trò chơi: HS vào câu sau {time.time()-t0:.1f} s')
        K=db(f'arena/s/{ma}/key')
        async def choi(g,sai=()):
            for q in range(6):
                await g.wait_for_selector('.play:not(.fb)',timeout=20000)
                await g.locator('.play .ar-opt:not([disabled])').first.click();await g.wait_for_timeout(300)
                await g.evaluate("()=>{const b=document.querySelector('#next');b&&b.click()}");await g.wait_for_timeout(350)
            await g.wait_for_selector('.res',timeout=20000)
        await asyncio.gather(*[choi(g) for g in S]);await t.wait_for_timeout(2500);await sh(t,'e5kho')
        await t.click('[data-a="step"]');await t.wait_for_timeout(300)
        if await t.locator('.modal [data-ok]').count(): await t.click('.modal [data-ok]')
        await t.wait_for_selector('[data-a="phat"]',timeout=12000);await t.wait_for_timeout(6500);await sh(t,'e5fin');await t.click('.thd-m[data-a="step"]');await t.wait_for_selector('.tk-p');await sh(t,'e5tk')
        b=t.locator('.tk-n [data-a=chua]')
        if await b.count(): await b.click();await t.wait_for_selector('.ask.done',timeout=8000);print('chữa từng câu từ bảng tổng kết: được');await t.click('[data-a=an]');await t.wait_for_timeout(500);print('ẩn đáp án:',await t.locator('.ar-opt.ok').count()==0);await t.keyboard.press('Escape');await t.wait_for_selector('.tk-k',timeout=8000);await t.wait_for_timeout(800);print('danh sách phiên:',[ (v.get('st'),v.get('hs'),v.get('ac')) for v in (list((db('arena/idx') or {}).values()) or [{}])[0].values() if isinstance(v,dict)]);await t.click('.thd-m.do');await t.wait_for_selector('.bh.bc',timeout=15000);print('thoát về báo cáo:',t.url.split('#')[1])
        hi=await t.evaluate("location.search");print('LỖI:',er)
asyncio.run(main())
