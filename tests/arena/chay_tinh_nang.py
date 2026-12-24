import re,json,time,urllib.request,base64,sys,asyncio
from playwright.async_api import async_playwright as P
B='http://localhost:8392/';KEY='fake'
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
        br=await p.chromium.launch(args=['--mute-audio']);wk=await p.webkit.launch()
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
        await sh(t,'01list')

        await t.click('#new');await t.wait_for_selector('.qk');await t.wait_for_timeout(300);await sh(t,'e1pick')
        ty=lambda sel,x:t.locator(sel).first.click()
        async def rt(k,x,i=None):
            l=t.locator(f'.qe .rt[data-k="{k}"]'+(f'[data-i="{i}"]' if i is not None else ''));await l.click();await t.keyboard.type(x)
        await t.click('[data-k=mcq]');await t.wait_for_selector('.qe');await sh(t,'e2blank')
        # dán cả câu
        await t.evaluate(r"""()=>{const r=document.querySelector('.qe .rt[data-k="q"]');const d=new DataTransfer();d.setData('text/plain','Câu 5. Thủ đô của Việt Nam là\nA. Huế.\nB. Hà Nội.\nC. Đà Nẵng.\nD. Cần Thơ.\nĐáp án: B');r.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))}""");await t.wait_for_timeout(300);await t.select_option('.qe [data-f=time]','20');await t.select_option('.qe [data-f=lv]','B');await sh(t,'e3mcq')
        await t.set_input_files('#qeI','/home/claude/lesson360-studio/assets/img/'+__import__('os').environ['IMG']);await t.wait_for_timeout(600);await t.set_input_files('.qe [data-oimg="0"]','/home/claude/lesson360-studio/assets/img/'+__import__('os').environ['IMG']);await t.wait_for_timeout(500);await sh(t,'e4img')
        await t.click('#qeV');await t.wait_for_timeout(400);await sh(t,'e5prev');await t.keyboard.press('Escape');await t.wait_for_timeout(200)
        if await t.locator('.modal').count(): await t.locator('.modal-x').click()
        async def add(k): await t.click('#qeAd');await t.click(f'.qk [data-k={k}]');await t.wait_for_timeout(200)
        await add('dien');await rt('q','Chiến thắng Điện Biên Phủ diễn ra năm nào?');await rt('opt','1954',0);await t.click('.qe [data-ao]');await t.keyboard.type('năm 1954');await t.click('#nd');await sh(t,'e6dien')
        await add('ghep');await rt('q','Nối sự kiện với năm')
        for i,(x,y) in enumerate([('Cách mạng tháng Tám','1945'),('Điện Biên Phủ','1954'),('Thống nhất đất nước','1975')]): await rt('opt',x,i);await rt('rs',y,i)
        await t.click('.qe [data-xo="3"]');await sh(t,'e7ghep')
        await add('sapxep');await rt('q','Xếp các triều đại theo thời gian')
        for i,x in enumerate(['Nhà Lý','Nhà Trần','Nhà Lê sơ','Nhà Nguyễn']): await rt('opt',x,i)
        await sh(t,'e8sx')
        await add('tf');await rt('q','Xét các nhận định')
        for i in range(4): await rt('opt',f'Nhận định {i+1}',i);await t.click(f'.qe [data-tk="{i}"][data-x="{1-i%2}"]')
        await sh(t,'e9tf')
        await add('mcq');await rt('q','Nghiệm dương của ');await t.click('#qeM');await t.fill('#mi','x^2 = (a+1)/4 + sqrt(2)');await t.wait_for_timeout(200);await sh(t,'e10math');await t.click('#mk');await t.wait_for_timeout(200)
        for i in range(4): await rt('opt',str(i),i)
        await t.click('.qe [data-mk="2"]');await sh(t,'e11mathq')
        await add('essay');await t.click('#qeX');await t.wait_for_timeout(1800);await sh(t,'e12list');print('số câu sau khi đóng (bỏ câu trống):',await t.locator('[data-q]').count(),'|',(await t.inner_text('#st')).replace('\n',' '),'|',await t.inner_text('#sum'),'|',await t.inner_text('#svd'))
        await t.locator('[data-a=rm]').first.click();await t.click('.ar-undo button');print('hoàn tác xoá:',await t.locator('[data-q]').count())
        await t.reload();await t.wait_for_selector('[data-q]');print('tải lại còn',await t.locator('[data-q]').count(),'câu')
        T0=None
        S=__import__('random')
        async def sess(*clicks,opts=()):
            await t.click('#pl');await t.wait_for_selector('#cd h2')
            for c in clicks: await t.click(c)
            await t.click('#ok');await t.wait_for_selector('.ct-num',timeout=15000);return (await t.inner_text('.ct-num')).replace(' ','')
        await t.click('#pl');await t.wait_for_selector('.ar-ths');await t.click('[data-th=tet]');await t.wait_for_timeout(600);await sh(t,'f1create');await t.click('#ok');await t.wait_for_selector('.ct-num');ma=(await t.inner_text('.ct-num')).replace(' ','')
        c=await ctx(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);g=await c.new_page();watch(g,'HS')
        c2=await ctx(wk,viewport={'width':1024,'height':768});h=await c2.new_page();watch(h,'HSwk')
        async def join(g,m,n): await g.goto(B+f'arenachoi.html?ma={m}');await g.wait_for_selector('#nm');await g.fill('#nm',n);await g.click('form .ac-btn:not(.ghost)');await g.wait_for_selector('.lobby,.ready')
        
        await g.goto(B+'arenachoi.html');await g.wait_for_timeout(1500);acc2=post('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake',{'email':'hs@gmail.com','password':'test-1234','returnSecureToken':True})
        await g.evaluate("L360.store.auth.signOut().then(()=>L360.store.auth.signInTeacher('hs@gmail.com','test-1234'))");await g.goto(B+f'arenachoi.html?ma={ma}');await g.wait_for_selector('#nm');await g.wait_for_timeout(1500);await sh(g,'f2join')
        await join(g,ma,'An');await join(h,ma,'Bình');await g.wait_for_timeout(1200);await g.click('[data-em=tim]');await sh(g,'f3lobby')
        pj=await T.new_page();watch(pj,'chiếu0');await pj.set_viewport_size({'width':1600,'height':900});await pj.goto(B+'arenachieu.html?ma='+ma);await pj.wait_for_timeout(2500);await sh(pj,'f4pj');await t.bring_to_front();await t.click('#start')
        Q=db(f'arena/s/{ma}/q');K=db(f'arena/s/{ma}/key');print('đề công khai của câu điền:',[q.get('opts') for q in Q if q['type']=='dien'],'| khoá',[(q['type'],k['k']) for q,k in zip(Q,K)])
        async def ans(g,right,tag=''):
            await g.wait_for_timeout(250)
            txt=await g.inner_text('.ar-q');i=next(i for i,q in enumerate(Q) if re.sub(r'<[^>]+>','',q['q'])[:12]==re.sub(r'\s+',' ',txt).strip()[:12]);ty=Q[i]['type'];k=K[i]['k']
            if ty=='mcq': await g.click(f'.ar-opt[data-o="{k if right else (int(k)+1)%4}"]')
            elif ty=='tf':
                for r in range(4): await g.click(f'[data-tf="{r}"][data-x="{k[r] if right else 1-int(k[r])}"]')
            elif ty=='dien': await g.fill('.ar-in','NAM  1954. ' if right else '1955')
            elif ty=='ghep':
                ks=k.split(',');
                if not right: ks=[ks[0],ks[2],ks[1]]
                for j in ks: await g.click(f'[data-gr2="{j}"]')
            elif ty=='sapxep':
                want=k.split(',')
                if not right: want[0],want[1]=want[1],want[0]
                for p,w in enumerate(want):
                    while True:
                        l=await g.locator('.ar-sx li').evaluate_all('a=>a.map(x=>x.dataset.it)')
                        at=l.index(w)
                        if at==p: break
                        await g.locator('.ar-sx li').nth(at).locator('[data-mv]').first.click()
                if right and l==[str(z) for z in range(4)]: pass
            if tag and ty in('dien','ghep','sapxep'): await sh(g,f'{tag}{ty}')
            if ty!='mcq' and await g.locator('#send').count(): await g.click('#send')
            return ty
        for (g_,right,tag) in ((g,True,'p'),(h,False,'w')):
            await vao(g_)
            for n in range(len(Q)):
                await g_.wait_for_selector('.play:not(.fb)');await sh(g_,f'{tag}q{n}');pp=await g_.locator('[data-pw]').count();
                if pp: await g_.locator('[data-pw]').first.click();await g_.wait_for_selector('.ac-pw .on');print('   dùng',(await g_.inner_text('.ac-pw')).replace('\n',' '))
                ty_=await ans(g_,right,tag);await g_.wait_for_selector('.fb');r=(await g_.inner_text('.ac-kq')).replace('\n',' ');print('  ',tag,ty_,'→',r)
                if ty_ in('ghep','sapxep','dien'): await sh(g_,f'{tag}f{ty_}')
                await g_.evaluate("()=>{const b=document.querySelector('#next');b&&b.click()}")
            await g_.wait_for_selector('.res')
        await t.wait_for_timeout(1000);D=db(f'arena/s/{ma}');print('BXH',[(x['n'],x['c'],x['s']) for x in D['lb']])
        
        print('nút làm lại',await h.locator('#again').inner_text());await h.click('#mini');await h.wait_for_timeout(400);await sh(h,'f13mini')
        for k_,w_ in (('lat',900),('chim',300),('hung',2600),('rong',900)):
            await h.click(f'[data-g={k_}]')
            if k_=='lat': await h.wait_for_timeout(1500);await h.locator('.tc-g button').nth(0).click();await h.locator('.tc-g button').nth(5).click()
            if k_=='chim':
                for z in range(9): await h.keyboard.press(' ');await h.wait_for_timeout(330)
            await h.wait_for_timeout(w_ if k_!='lat' else 420);await sh(h,f'g{k_}');await h.click('[data-b]')
        await h.click('[data-b]');await h.click('[data-em=vo]');await pj.wait_for_timeout(900);await sh(pj,'f5race')
        await h.click('#again');await vao(h)
        for n in range(len(Q)):
            await h.wait_for_selector('.play:not(.fb)');await ans(h,n%2==0);await h.wait_for_selector('.fb');await h.evaluate("()=>{const b=document.querySelector('#next');b&&b.click()}")
        await h.wait_for_selector('.res');await t.wait_for_timeout(1500);await sh(pj,'f14star');print('BXH sau làm lại',[(x['n'],x['c'],x['s'],x['r']) for x in db(f'arena/s/{ma}/lb')]);await sh(t,'f15ct')
        await t.click('#end');await t.wait_for_timeout(500)
        if await t.locator('[data-ok]').count(): await t.click('[data-ok]')
        await t.wait_for_timeout(1500);await sh(pj,'f6fin');await sh(g,'f7res');D=db(f'arena/s/{ma}');print('xu thưởng',D.get('aw'),'| ví',db('arena/w'),'| vật phẩm',D.get('pw'))
        await g.locator('[data-td]').click();await g.wait_for_selector('.td');await g.wait_for_timeout(2500);await sh(g,'f8td')
        n8=await g.locator('.td-g button').count();print('món trang phục:',n8);await g.locator('.td-g [data-i="12"]').click();await g.wait_for_timeout(300);await g.click('#tdB');await g.wait_for_timeout(1500);print('sau mua: ví',db('arena/w'),'| kho',db('arena/own'));await sh(g,'f9buy')
        await h.locator('[data-td]').click();await h.wait_for_selector('.td');await h.locator('[data-t="8"]').click();await h.wait_for_timeout(2500);await h.locator('.td-g [data-i="12"]').click();await h.wait_for_timeout(1200);await sh(h,'f10tdw');await pj.close()
        await t.goto(B+f'arena.html#/baocao/{ma}');await t.wait_for_selector('.ar-kpi');await t.click('[data-rt=cau]');await t.wait_for_timeout(300);await t.screenshot(path='/tmp/v/ar-e13rep.jpg',type='jpeg',full_page=True)
        await t.click('#re');await t.wait_for_selector('#cd h2');await t.click('#ok');await t.wait_for_selector('.ct-num');m2=(await t.inner_text('.ct-num')).replace(' ','');await t.wait_for_timeout(500);print('giao lại:',[(q['type'],k['k']) for q,k in zip(db(f'arena/s/{m2}/q'),db(f'arena/s/{m2}/key'))])
        await t.goto(B+'arena.html#/');await t.reload();await t.wait_for_selector('[data-more]');await t.click('[data-fav]');await t.locator('[data-more]').first.click();await t.fill('#mf','Ôn giữa kì');await t.keyboard.press('Tab');await t.wait_for_timeout(300);await t.click('[data-x=sh]');await t.wait_for_timeout(300);await t.click('[data-ok]');await t.wait_for_timeout(700);await sh(t,'f11lib');print('kho trường',list((db('arena/lib') or {}).values()))
        await t.click('[data-t=kho]');await t.click('[data-see]');await t.wait_for_timeout(300);await sh(t,'f12kho');await t.click('[data-k=sv]');await t.wait_for_selector('.ar-qc');print('lưu về:',await t.locator('[data-q]').count(),'câu')
        # GV dẫn nhịp, màn chiếu
        await t.goto(B+'arena.html#/');await t.reload();await t.wait_for_selector('[data-play]');await t.locator('[data-play]').first.click();await t.wait_for_selector('#cd h2');await t.click('[data-th=noel]');await t.click('[data-v=gv]');await t.click('#ok');await t.wait_for_selector('.ct-num');ma=(await t.inner_text('.ct-num')).replace(' ','')
        await c.close();c=await ctx(viewport={'width':390,'height':844});g=await c.new_page();watch(g,'HSgv');await join(g,ma,'Chi')
        pj=await T.new_page();watch(pj,'chiếu');await pj.set_viewport_size({'width':1600,'height':900});await pj.goto(B+'arenachieu.html?ma='+ma);await t.click('#start');await vao(g)
        Q=db(f'arena/s/{ma}/q');K=db(f'arena/s/{ma}/key')
        for i,q in enumerate(Q):
            await g.wait_for_selector('.play .ac-qbox');await g.wait_for_timeout(300);await sh(pj,f'j{i}a');await ans(g,True);await g.wait_for_selector('.msg,.play.xem');await t.click('#buoc');await g.wait_for_selector('.fb');await pj.wait_for_timeout(500);await sh(pj,f'j{i}b');print('  gv',q['type'],(await g.inner_text('.ac-kq b')))
            await tiep(t)
        await g.wait_for_selector('.res')
        print('LỖI:',er)
asyncio.run(main())
