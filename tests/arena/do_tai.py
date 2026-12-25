"""Đo lượng tải xuống của cơ sở dữ liệu trong một trận (Firebase Emulator). Tham số: pace=hs|gv n=40 q=10 nhip=9"""
import re,json,time,random,threading,http.client,sys,urllib.request,collections
from playwright.sync_api import sync_playwright
a=dict(x.split('=') for x in sys.argv[1:]);PACE=a.get('pace','hs');N=int(a.get('n',40));Q=int(a.get('q',10));NH=float(a.get('nhip',9))
LOG=[];B='http://localhost:8392/';NS='demo-l360-default-rtdb'
H_REST=327+29   # tiêu đề HTTP thật đo trên máy chủ + bản ghi TLS
def post(u,b):
    r=urllib.request.Request(u,data=json.dumps(b).encode(),method='POST',headers={'Content-Type':'application/json','Authorization':'Bearer owner'});return json.loads(urllib.request.urlopen(r).read())
def db(p,b=None,m='GET'):
    r=urllib.request.Request(f'http://127.0.0.1:9000/l360/{p}.json?ns={NS}',data=None if b is None else json.dumps(b).encode(),method=m,headers={'Authorization':'Bearer owner'});return json.loads(urllib.request.urlopen(r).read())
IT='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/'
acc=post(IT+'accounts:signUp?key=fake',{'email':'gv@fpt.edu.vn','password':'test-1234','returnSecureToken':True});uid=acc['localId'];post(IT+'projects/demo-l360/accounts:update',{'localId':uid,'emailVerified':True})
db('teachers/'+uid,{'name':'GV Thử','acc':'gv','subjects':['lich-su'],'dept':'khxh'},'PUT');db('admins/'+uid,True,'PUT')
def loai(p):
    p=re.sub(r'^/?l360/','',p);p=re.sub(r'arena/s/\d+/?','',p);return p.split('/')[0] or '(gốc)'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--mute-audio']);er=[]
    def ctx(**k):
        c=b.new_context(service_workers='block',**k);c.route(lambda u:not re.match(r'https?://(localhost|127\.0\.0\.1)',u) and not u.startswith(('data:','blob:')),lambda r:r.abort());return c
    dem={}
    def theo(g,ten):
        d=dem[ten]={'ws':collections.Counter(),'rest':collections.Counter(),'n':collections.Counter()}
        g.on('pageerror',lambda e:er.append((ten,str(e)[:200])))
        def ws(w):
            if ':9000' not in w.url: return
            def f(x):
                s=x if isinstance(x,str) else x.decode('utf8','ignore');m=re.search(r'"p":"([^"]*)"',s);k=loai(m[1]) if m else 'khác';d['ws'][k]+=len(s.encode())+33;d['n']['ws '+k]+=1
            w.on('framereceived',f)
        g.on('websocket',ws)
        def rs(r):
            if ':9000/l360' not in r.url: return
            k=r.request.method+' '+loai(r.url.split(':9000')[1].split('.json')[0])
            try: n=len(r.body())
            except Exception: n=0
            if r.status==204: n-=90
            LOG.append((ten,round(time.time()%1000,1),r.request.method,r.url.split('?')[0][-60:],r.status,n))
            d['rest'][k]+=n+H_REST;d['n'][k]+=1
        g.on('response',rs)
    T=ctx(viewport={'width':1366,'height':800});t=T.new_page();t.goto(B+'arena.html');t.wait_for_timeout(1500);t.evaluate("L360.store.auth.signInTeacher('gv@fpt.edu.vn','test-1234')");t.wait_for_timeout(1200)
    qs=[{'type':'mcq','q':f'Câu hỏi số {i+1}: sự kiện nào mở đầu cuộc kháng chiến chống thực dân Pháp của nhân dân ta ở Nam Bộ năm 1945?','opts':['Khởi nghĩa Nam Kì bùng nổ','Quân Pháp đánh úp Uỷ ban Nhân dân','Hội nghị Trung ương lần 8','Nhật đảo chính Pháp'],'key':str(i%4),'exp':'Đêm 22 rạng 23/9/1945, quân Pháp đánh úp trụ sở Uỷ ban Nhân dân Nam Bộ tại Sài Gòn.'} for i in range(Q)]
    ma=t.evaluate("async([uid,qs,o])=>L360.Arena.create(uid,{title:'Đo tải',id:''},qs.map(L360.Arena.norm),o)",[uid,qs,{'mode':'toc','kind':'live','pace':PACE,'status':'wait','show':2,'review':2,'edit':False,'tries':0,'cfg':{'time':0,'team':0,'pw':1,'em':True,'lb':True,'exp':True,'tg':'nhanh','th':'vutru','kc':'dua','gm':0}}])
    db(f'arena/s/{ma}/meta/status','run','PUT') if 0 else None
    dk=T.new_page();theo(dk,'điều khiển');dk.goto(B+f'arena.html#/phien/{ma}');dk.wait_for_selector('.ct-code')
    pj=T.new_page();theo(pj,'màn chiếu');pj.goto(B+f'arenachieu.html?ma={ma}');pj.wait_for_timeout(1500)
    hs=ctx(viewport={'width':1100,'height':700}).new_page();theo(hs,'học sinh');hs.goto(B+f'arenachoi.html?ma={ma}');hs.wait_for_selector('#nm',timeout=30000);hs.fill('#nm','Em thật');hs.click('form .ac-btn:not(.ghost)');hs.wait_for_timeout(1500)
    db('net',{f'x{i}':1 for i in range(60)},'PATCH')
    h2=ctx(viewport={'width':1100,'height':700}).new_page();theo(h2,'học sinh REST');h2.goto(B+f'arenachoi.html?ma={ma}');h2.wait_for_selector('#nm',timeout=30000);h2.fill('#nm','Em hai');h2.click('form .ac-btn:not(.ghost)');h2.wait_for_timeout(1500);print('light',hs.evaluate('L360.store.light'),h2.evaluate('L360.store.light'))
    lat=[];bad=[];chay=threading.Event();het=[0];TS={'.sv':'timestamp'};mo=[-1]
    def stu(k):
        h9=http.client.HTTPConnection('127.0.0.1',9099,timeout=60);h9.request('POST','/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake',json.dumps({'returnSecureToken':True}),{'Content-Type':'application/json'});j=json.loads(h9.getresponse().read());tk,me=j['idToken'],j['localId']
        h=http.client.HTTPConnection('127.0.0.1',9000,timeout=60)
        def call(m,pa,bd=None):
            h.request(m,f'/l360/arena/s/{ma}/{pa}.json?ns={NS}&auth={tk}',None if bd is None else json.dumps(bd),{'Content-Type':'application/json'});r=h.getresponse();x=r.read()
            if r.status>=400: bad.append((m,pa.replace(me,'U'),r.status,x[:60]))
        call('PUT',f'p/{me}',{'name':f'Học sinh {k}','av':'t1'+'0'*12,'try':1,'at':TS,'dev':'Windows'});call('PUT',f'on/{me}',{'d':1,'h':1,'t':TS});chay.wait()
        for i in range(Q):
            if PACE=='gv':
                while mo[0]<i: time.sleep(.2)
            else: time.sleep(random.random()*1.2)
            call('PUT',f'st/{me}/1/{i}',TS);time.sleep(NH*(.35+random.random()*.55));call('PUT',f'ans/{me}/1/{i}',{'v':str(random.randint(0,3)),'t':TS})
        call('PUT',f'done/{me}/1',TS);het[0]+=1
    th=[threading.Thread(target=stu,args=(k,),daemon=True) for k in range(N-2)];[x.start() for x in th]
    for _ in range(60):
        dk.wait_for_timeout(500)
        if len(db(f'arena/s/{ma}/p') or {})>=N: break
    dk.wait_for_timeout(1500);print('vào phòng',len(db(f'arena/s/{ma}/p')))
    vao={k:{x:sum(v[x].values()) for x in('ws','rest')} for k,v in dem.items()}
    for v in dem.values(): [v[x].clear() for x in('ws','rest','n')]
    t0=time.time();dk.click('#start');chay.set()
    if PACE=='gv':
        dk.wait_for_timeout(5000)
        for i in range(Q):
            for _ in range(20):
                if hs.locator('.play:not(.fb) .ar-opt:not(:disabled)').count(): break
                hs.wait_for_timeout(500)
            else:
                hs.screenshot(path='/tmp/v/dl-hs.jpg');pj.screenshot(path='/tmp/v/dl-pj.jpg');dk.screenshot(path='/tmp/v/dl-dk.jpg');print('KẸT câu',i,dk.locator('#buoc').inner_text());break
            mo[0]=i;hs.wait_for_timeout(NH*500);hs.locator('.ar-opt').nth(i%4).click();hs.wait_for_timeout(NH*500+800)
            for _ in range(4):
                if not dk.locator('#buoc').count(): break
                x=dk.locator('#buoc').inner_text();dk.click('#buoc');dk.wait_for_timeout(2200)
                if re.search('tiếp|Câu',x): break
                if i==Q-1 and re.search('Kết thúc',x): break
    else:
        for i in range(Q):
            for z,g in enumerate((hs,h2)):
                g.wait_for_selector('.play:not(.fb) .ar-opt:not(:disabled)',timeout=30000);g.wait_for_timeout(NH*900 if z==0 else 100);g.locator('.ar-opt').nth(random.randint(0,3)).click();g.wait_for_selector('.play.fb,.res',timeout=9000);g.wait_for_timeout(500)
                for q in ('.bh-k','#next','.bh-k'):
                    if g.locator(q).count(): g.locator(q).click(force=True);g.wait_for_timeout(600)
    for _ in range(60):
        dk.wait_for_timeout(500)
        if het[0]>=N-2: break
    dt=time.time()-t0;print('trận',round(dt),'s; đã xong',het[0],'lỗi ghi',bad[:3],len(bad))
    print('LÚC VÀO',json.dumps(vao,ensure_ascii=False))
    tong=0
    for k,v in dem.items():
        s=sum(v['ws'].values())+sum(v['rest'].values());tong+=s*(1 if 'học' not in k else 0)
        print(f'--- {k}: {s/1024:.0f} KB trong {dt:.0f} s');print('   ws',{x:(round(y/1024,1),v['n']['ws '+x]) for x,y in v['ws'].most_common(8)});print('   rest',{x:(round(y/1024,1),v['n'][x]) for x,y in v['rest'].most_common(12)})
    s=db(f'arena/s/{ma}');print('MỘT TRẬN 40 em: REST %.2f MB, thường trực %.2f MB'%tuple((tong+40*(sum(dem[k]['ws'].values())+sum(dem[k]['rest'].values())+vao[k]['ws']+vao[k]['rest']+(4500 if k=='học sinh' else 3500)))/1048576 for k in ('học sinh REST','học sinh')));print('2 trang GV %.2f MB; lưu một phiên %.0f KB'%(tong/1048576,len(json.dumps(s,ensure_ascii=False).encode())/1024),{k:round(len(json.dumps(v,ensure_ascii=False).encode())/1024,1) for k,v in s.items()});print('LỖI',er[:5]);open("/tmp/do_tai.log","w").write('\n'.join(map(str,LOG)));b.close()
