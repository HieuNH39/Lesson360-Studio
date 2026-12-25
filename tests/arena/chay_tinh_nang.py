import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from uimoi import tao
import re,json,time,urllib.request,base64,sys,asyncio
from playwright.async_api import async_playwright as P
B='http://localhost:8392/';KEY='fake'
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
    await g.wait_for_selector('#go,.play,.exam',timeout=60000)
    if await g.locator('#go').count(): await g.click('#go')
def lbmo(v):
    if not isinstance(v,str): return v or []
    K='unaschgt';o=[]
    for d in v.split('\n'):
        c=d.split('|');c+=['']*(8-len(c));o.append({k:(x if k in 'una' else (float(x) if x else None)) for k,x in zip(K,c)})
    return o
async def main():
    acc=post('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake',{'email':'gv@fpt.edu.vn','password':'test-1234','emailVerified':True,'returnSecureToken':True});uid=acc['localId']
    post('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-l360/accounts:update',{'localId':uid,'emailVerified':True})
    db('teachers/'+uid,{'name':'GV Thử','acc':'gv','subjects':['lich-su'],'dept':'khxh'},'PUT');db('admins/'+uid,True,'PUT')
    db('classes/2026-2027/10a2',{'ten':'10A2','khoi':10,'hs':[f'Nguyễn Văn {x}' for x in 'An Bình Chi Dũng'.split()],'n':4},'PUT')
    async with P() as p:
        br=await p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost , EXCLUDE 127.0.0.1','--mute-audio','--disable-3d-apis']);wk=await p.webkit.launch()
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
        
        async def sh(g,n):
            try: await g.screenshot(path=f'/tmp/v/ar-{n}.jpg',type='jpeg',quality=82,timeout=15000)
            except Exception: print('bỏ ảnh',n)
        await sh(t,'01list')
        await t.click('#imp');await t.set_input_files('#fi','/home/claude/ar/l12.docx');await t.wait_for_selector('#sv',timeout=30000);await t.wait_for_timeout(500);await sh(t,'02review');print('thống kê:',await t.inner_text('#st'))
        await t.click('[data-ft=tf]');await t.wait_for_timeout(300);await sh(t,'03reviewtf')
        await t.click('#sv');await t.wait_for_selector('#pl',timeout=15000);await t.wait_for_timeout(500);await t.locator('[data-a=edit]').first.click();await t.wait_for_selector('.qe');await sh(t,'04edit');await t.click('#qeX')
        await t.click('#pl');await t.wait_for_selector('.tch')
        await sh(t,'05create')
        # Phiên 1: Tốc Chiến tự nhịp, 6 câu, 30 học sinh
        ma=await tao(t,B,'hs',n=6);print('mã',ma)
        pj=await T.new_page();watch(pj,'chiếu');await pj.set_viewport_size({'width':1600,'height':900});await pj.goto(B+'arenachieu.html?ma='+ma)
        S=[]
        names=['An','Bình','Chi','Dũng','Giang','Hà','Khánh','Lan','Minh','Nam']
        async def join(i,b=br,m=ma,vp=(390,844)):
            c=await ctx(b,viewport={'width':vp[0],'height':vp[1]},has_touch=True,is_mobile=True) if b is br and vp[0]<500 else await ctx(b,viewport={'width':vp[0],'height':vp[1]})
            g=await c.new_page();watch(g,f'HS{i}');await g.goto(B+f'arenachoi.html?ma={m}')
            await g.wait_for_selector('#nm',timeout=40000);await g.fill('#nm',f'{names[i%10]} {i+1}');await g.click('form .ac-btn:not(.ghost)');await g.wait_for_selector('.lobby,.ready',timeout=70000);return g
        for k in range(0,N,5): S+=await asyncio.gather(*[join(i,wk if i==2 else br) for i in range(k,min(N,k+5))])
        await t.wait_for_timeout(1200);await sh(pj,'06lobby');await sh(S[0],'07hslobby');print('phòng chờ',await t.inner_text('.ct-wait'))
        await t.click('#start')
        KEY=db(f'arena/s/{ma}/key');Q=db(f'arena/s/{ma}/q')
        KEY=KEY if isinstance(KEY,list) else [KEY[str(i)] for i in range(len(KEY))]
        async def play(i,g):
            ok=0
            try:
                await vao(g)
                for n in range(6):
                    await g.wait_for_selector('.play:not(.fb)',timeout=60000)
                    if i==0 and n==0: await sh(g,'08hsq')
                    so=await g.inner_text('.ac-cnt')
                    # lấy câu đang hiện theo nội dung
                    if await g.locator('.ar-opt').count():
                        await g.locator('.ar-opt').nth((i+n)%4).click()
                    else:
                        for r in range(4): await g.locator('.ar-tf-r').nth(r).locator('button').nth((i+r)%2).click()
                        if i==0: await sh(g,'09hstf')
                        await g.click('#send')
                    # máy chậm có thể đã tự sang câu sau trước khi kịp nhìn thấy khung kết quả
                    await g.wait_for_function("n=>document.querySelector('.fb,.res')||document.querySelector('.ac-cnt').textContent!==n",arg=so,timeout=60000)
                    if i in(0,1) and n==i: await sh(g,f'10fb{i}')
                    if n==2 and i==0: await sh(pj,'11race')
                    await g.evaluate("()=>{const b=document.querySelector('#next');b&&b.click()}")
                await g.wait_for_selector('.res',timeout=120000)
            except Exception as e: er.append((f'chơi{i}',str(e)[:200]))
        t0=time.time();await asyncio.gather(*[play(i,g) for i,g in enumerate(S)]);print('HS chơi xong sau',round(time.time()-t0),'s',er);[await sh(g,f'ket{i}') for i,g in enumerate(S)]
        await t.wait_for_timeout(1500);await sh(t,'12control')
        if '--ngan' in sys.argv: return;await sh(S[0],'13res')
        D=db(f'arena/s/{ma}');n=sum(len([x for x in (a['1'] if isinstance(a,dict) else a[1]) if x]) for a in D['ans'].values());print('câu trả lời ghi được',n,'/',N*6,'| nộp',len(D['done']),'| BXH',len(lbmo(D['lb'])))
        # chấm độc lập
        def ratio(k,v): return 1.0 if len(k)!=4 and k==v else ([0,.1,.25,.5,1][sum(a==b for a,b in zip(k,v))] if len(k)==4 and set(k)<=set('01') else 0.0)
        ex={};
        for u_,a in D['ans'].items():
            a=a['1'] if isinstance(a,dict) else a[1];it=a.items() if isinstance(a,dict) else enumerate(a)
            ex[D['p'][u_]['name']]=sum(1 for i,x in it if x and ratio(KEY[int(i)]['k'],x['v'])==1)
        lb={x['n']:x['c'] for x in lbmo(D['lb'])};print('đúng khớp chấm độc lập:',lb==ex)
        if lb!=ex: print(lb,ex,list(D['ans'].values())[0])
        if '--ngan' in sys.argv: await t.wait_for_timeout(6000);D=db(f'arena/s/{ma}');print('sau 6 s: nộp',len(D['done']),sum(len([x for x in (a['1'] if isinstance(a,dict) else a[1]) if x]) for a in D['ans'].values()));return
        await t.click('#end');await t.wait_for_timeout(300)
        if await t.locator('[data-ok]').count(): await t.click('[data-ok]')
        await t.wait_for_timeout(1500);await sh(pj,'14fin');await sh(S[1],'15rev')
        await t.goto(B+f'arena.html#/baocao/{ma}');await t.wait_for_selector('.bc-k',timeout=15000);await sh(t,'16report');await t.click('[data-rt=cau]');await sh(t,'17cau')
        async with t.expect_download() as d: await t.click('#xl')
        await (await d.value).save_as('/home/claude/ar/bc.xlsx')
        for g in S[4:]: await g.context.close()
        # Phiên 2: GV dẫn nhịp
        async def mk(cach,n='3',**k):
            await t.goto(B+'arena.html#/');await t.reload();await t.wait_for_selector('[data-play]',timeout=15000);await t.locator('[data-play]').first.click();return await tao(t,B,cach,n=n,**k)
            for c in ():
                if c.startswith('sel:'): _,s,v=c.split(':');await t.select_option(s,v)
                elif c.startswith('open'): await t.locator('.ar-dt summary').last.click()
                else: await t.click(c)
        ma=await mk('gv');g1=await join(0,m=ma);g2=await join(1,wk,ma)
        await pj.goto(B+'arenachieu.html?ma='+ma);await t.wait_for_timeout(800);await t.click('#start')
        for g in(g1,g2): await vao(g)
        await g1.wait_for_selector('.play');await sh(pj,'18gvask')
        for q in range(3):
            for g in(g1,g2):
                await g.wait_for_selector('.ar-opt,.ar-tf',timeout=15000)
                if await g.locator('.ar-opt').count(): await g.locator('.ar-opt').nth(q).click()
                else:
                    for r in range(4): await g.locator('.ar-tf-r').nth(r).locator('button').nth(r%2).click()
                    await g.click('#send')
            await g1.wait_for_selector('.msg,.play.xem');await t.wait_for_timeout(500)
            if q==0: await sh(t,'19gvct')
            await t.click('#buoc');await g1.wait_for_selector('.fb',timeout=10000);await g2.wait_for_selector('.fb',timeout=10000)
            if q==0: await t.wait_for_timeout(500);await sh(pj,'20gvrev')
            await tiep(t);await t.wait_for_timeout(500)
        await g1.wait_for_selector('.res',timeout=10000);print('GV dẫn nhịp: xong')
        # Phiên 3: Phòng Thi, lớp 10A2, khoá khi rời 3 lần
        ma=await mk('thi',n='5',lop='10a2',them=[('gian','[data-c=act]','khoa')])
        c=await ctx(viewport={'width':1280,'height':800});g=await c.new_page();watch(g,'thi');await g.goto(B+'arenachoi.html?ma='+ma);await g.wait_for_selector('[data-sid]');await g.click('[data-sid=S01]');await g.wait_for_timeout(800);await sh(g,'21join');await g.click('form .ac-btn:not(.ghost)');await g.wait_for_selector('.lobby')
        c2=await ctx(viewport={'width':390,'height':844});h=await c2.new_page();await h.goto(B+'arenachoi.html?ma='+ma);await h.wait_for_selector('[data-sid]');print('tên đã nhận bị khoá:',await h.locator('[data-sid=S01]').is_disabled())
        await t.wait_for_timeout(500);await t.click('#start');await vao(g);await g.wait_for_selector('.exam')
        print('toàn màn hình:',await g.evaluate('!!document.fullscreenElement'));await g.wait_for_timeout(500)
        await g.locator('.ar-opt,[data-tf]').first.click();await g.wait_for_timeout(700);await g.click('#flag');await sh(g,'22exam')
        ans=lambda:db(f'arena/s/{ma}/ans')
        print('đã lưu',ans());await g.locator('.ar-opt,[data-tf]').nth(1).click();await g.wait_for_timeout(600);print('sửa được',ans())
        print('đọc trộm đáp án:',await g.evaluate(f"L360.store.get('arena/s/{ma}/key').then(x=>'LỘ',e=>'bị chặn')"))
        for k in range(3):
            await g.wait_for_timeout(1700);await g.evaluate('document.exitFullscreen()');await g.wait_for_selector('.ac-veil',timeout=12000);await g.wait_for_timeout(700)
            if k==0: await sh(g,'23veil')
            print('  ',(await g.inner_text('.ac-veil')).replace('\n',' | ')[:110])
            if k<2: await g.click('#vback')
        await t.wait_for_timeout(500);await sh(t,'24viol');print('khoá:',await g.locator('.ac-veil h1').inner_text(),'| ghi khi khoá:',await g.evaluate(f"L360.store.set('arena/s/{ma}/ans/'+L360.store.auth.user.uid+'/1/2',{{v:'1',t:L360.store.TS}}).then(x=>'GHI ĐƯỢC',e=>'bị chặn')"))
        await t.click('[data-ul]');await g.wait_for_timeout(4200);print('sau mở khoá còn màn che:',await g.locator('.ac-veil').count())
        if await g.locator('#vback').count(): await g.click('#vback')
        await g.wait_for_timeout(600);await g.click('#sub');await g.wait_for_selector('[data-ok]');await sh(g,'25sub');await g.click('[data-ok]');await g.wait_for_selector('.res');print('kết quả HS thấy:',(await g.inner_text('.kq')).replace('\n',' | '))
        await t.wait_for_timeout(500);await t.click('#end');await t.wait_for_timeout(300)
        if await t.locator('[data-ok]').count(): await t.click('[data-ok]')
        await t.wait_for_selector('#rv');await t.select_option('#rv','2');await g.wait_for_selector('.ac-rev .ok',timeout=10000);print('GV cho xem: HS thấy đáp án')
        # Phiên 4: về nhà, 2 lượt
        ma=await mk('nha',n='2',truoc='diem',sel=[('[data-c=tries]','2')])
        g=await join(3,m=ma)
        for L in(1,2):
            await vao(g)
            for q in range(2):
                await g.wait_for_selector('.play:not(.fb)')
                if await g.locator('.ar-opt').count(): await g.locator('.ar-opt').first.click()
                else:
                    for r in range(4): await g.locator('.ar-tf-r').nth(r).locator('button').first.click()
                    await g.click('#send')
                await g.wait_for_selector('.play.fb,.res',timeout=15000)
                await g.evaluate("()=>{const b=document.querySelector('#next');b&&b.click()}")
            await g.wait_for_selector('.res');print('lượt',L,'nút làm lại:',await g.locator('#again').count())
            if L==1: await g.click('#again');await g.wait_for_selector('.ready')
        print('LỖI:',er)
asyncio.run(main())
