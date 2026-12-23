"""Lớp học trực tuyến: 1 màn chiếu + 1 bảng điều khiển + máy học sinh thật + N học sinh giả lập (REST, đúng luật). Đo độ giật của màn chiếu.
   python3 lop_hoc.py <địa chỉ web> <số phòng> <số HS mỗi phòng>"""
import sys,json,time,asyncio,threading,random,http.client,statistics,urllib.request
from playwright.async_api import async_playwright as P
B=sys.argv[1];NR=int(sys.argv[2]);NS=int(sys.argv[3]);NSN='demo-l360-default-rtdb'
def post(u,b):
    r=urllib.request.Request(u,data=json.dumps(b).encode(),headers={'Content-Type':'application/json','Authorization':'Bearer owner'});return json.loads(urllib.request.urlopen(r).read())
def db(path,b=None,m='GET'):
    r=urllib.request.Request(f'http://127.0.0.1:9000/l360/{path}.json?ns={NSN}',data=None if b is None else json.dumps(b).encode(),method=m,headers={'Authorization':'Bearer owner'});return json.loads(urllib.request.urlopen(r).read())
A9='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/'
stop=False;lat=[];bad=[];down=[0];late=[]
opened={}
def stu(room,k,groups):
    hc=http.client.HTTPConnection('127.0.0.1',9099,timeout=120)
    hc.request('POST','/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake',json.dumps({'returnSecureToken':True}),{'Content-Type':'application/json'});a=json.loads(hc.getresponse().read());tk,me=a['idToken'],a['localId']
    h=http.client.HTTPConnection('127.0.0.1',9000,timeout=120);code=f'S{k:02d}'
    def call(m,p,b=None):
        t0=time.time();h.request(m,f'/l360/rooms/{room}/{p}.json?ns={NSN}&auth={tk}',None if b is None else json.dumps(b),{'Content-Type':'application/json'});r=h.getresponse();x=r.read();lat.append(time.time()-t0);down[0]+=len(x)+sum(len(a)+len(b)+4 for a,b in r.getheaders())
        if r.status>=400: bad.append((m,p,r.status,x[:80]));return None
        return json.loads(x) if x else None
    TS={'.sv':'timestamp'};time.sleep(random.random()*8)
    call('GET','meta');call('GET','roster');call('PUT',f'roster/{code}',{'uid':me,'name':f'Em {k}','group':groups[k%len(groups)],'t':TS});call('PUT',f'uids/{me}',code);call('PUT',f'presence/{code}',{'on':True,'h':1,'t':TS})
    seen=None;sub=set();call('GET','pub/meta');n=0
    while not stop:
        s=call('GET','state') or {};v=s.get('v');n+=1
        if n%12==0: call('PUT',f'presence/{code}',{'on':True,'h':1,'t':TS})
        if v!=seen:
            seen=v
            if s.get('phase')=='open' and s.get('openedAt'): late.append(time.time()*1000-s['openedAt'])
        key=opened.get(room)
        if s.get('phase')=='open' and key and key[0] not in sub:
            call('GET','pub/items/'+key[0]);time.sleep(random.random()*9);sub.add(key[0])
            if (call('GET','state') or {}).get('phase')=='open': call('PUT',f'subs/{key[0]}/{code}',{'v':random.choice(key[1]),'t':TS});
        time.sleep(1.5*(.85+random.random()*.3))
METER='''()=>{const m=window.__m={zoom:0,add:0,frames:0,slow:0,last:performance.now()};let z='';const s=()=>document.querySelector('#smi');
 new MutationObserver(l=>{const x=s();l.forEach(r=>{if(x&&x.contains(r.target))m.add+=r.addedNodes.length})}).observe(document.body,{childList:true,subtree:true});
 const f=(t)=>{const d=t-m.last;m.last=t;m.frames++;if(d>50)m.slow++;const x=s();const v=x?x.style.zoom+'|'+(x.querySelector('h1,h2,.pg-t,.scr-q')?getComputedStyle(x.querySelector('h1,h2,.pg-t,.scr-q')).fontSize:''):'';if(v!==z){z=v;m.zoom++}requestAnimationFrame(f)};requestAnimationFrame(f)}'''
async def main():
    global stop
    acc=post(A9+'accounts:signUp?key=fake',{'email':'gv@fpt.edu.vn','password':'test-1234','returnSecureToken':True});uid=acc['localId']
    post(A9+'projects/demo-l360/accounts:update',{'localId':uid,'emailVerified':True});db('teachers/'+uid,{'name':'GV Thử','acc':'gv','subjects':['lich-su'],'dept':'khxh'},'PUT');db('admins/'+uid,True,'PUT')
    async with P() as p:
        br=await p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost , EXCLUDE 127.0.0.1','--mute-audio']);er=[]
        def watch(g,n): g.on('pageerror',lambda e:er.append((n,str(e)[:200])))
        T=await br.new_context(service_workers='block',viewport={'width':1366,'height':820});t=await T.new_page();watch(t,'GV')
        await t.goto(B+'giaovien.html');await t.wait_for_timeout(1500);await t.evaluate("L360.store.auth.signInTeacher('gv@fpt.edu.vn','test-1234')");await t.wait_for_timeout(1500)
        rooms=[f'LOP{i}' for i in range(NR)]
        info=await t.evaluate('''async([rooms,size])=>{const L=L360,src=(Array.isArray(L.packs)?L.packs:Object.values(L.packs||{})).find(p=>/Ai C|EGYPT/i.test(p.title));let g;
          for(const r of rooms){const x=await L.Room.create({pack:JSON.parse(JSON.stringify(src)),room:r,className:'10A2',classSize:size,groupCount:4,lock:false,teacher:{uid:L.store.auth.user.uid,name:'GV'}});g=x.meta.groups.map(a=>a.id);window.PK=x.pack}
          return {g,steps:PK.steps.map((s,i)=>[i,s.type,s.pages?s.pages.length:0])}}''',[rooms,NS+2])
        pr=await T.new_page();watch(pr,'chiếu');await pr.set_viewport_size({'width':1600,'height':900});await pr.goto(B+'manchieu.html?phong=LOP0');await pr.wait_for_timeout(1500)
        ho=await T.new_page();watch(ho,'điều khiển');await ho.goto(B+'giaovien.html?phong=LOP0');await ho.wait_for_timeout(2500)
        ws=[];C=await br.new_context(service_workers='block',viewport={'width':390,'height':800});st=await C.new_page();watch(st,'HS');st.on('websocket',lambda w:ws.append(1))
        await st.goto(B+'hocsinh.html?phong=LOP0');await st.wait_for_selector('[data-code]',timeout=30000);await st.click(f'[data-code="S{NS+1:02d}"]');await st.locator('#grp [data-g]').first.click();await st.click('#go');await st.wait_for_selector('#stepHead',state='attached',timeout=20000)
        th=[threading.Thread(target=stu,args=(r,k,info['g']),daemon=True) for r in rooms for k in range(1,NS+1)];[x.start() for x in th]
        await t.wait_for_timeout(11000);print('đã vào lớp',[len([1 for x in db(f'rooms/{r}/roster').values() if x.get('uid')]) for r in rooms][:6])
        await pr.evaluate(METER)
        async def act(js): await asyncio.gather(*[t.evaluate('async([r,j])=>{const h=(window.HH=window.HH||{})[r]=(window.HH||{})[r]||new L360.Room.Host(r,PK);if(!h.data.meta)await new Promise(x=>setTimeout(x,900));return await eval(j)}',[r,js]) for r in rooms])
        async def meter(lab,ms):
            a=await pr.evaluate('({...__m})');await pr.wait_for_timeout(ms);b=await pr.evaluate('({...__m})');print(f"  {lab}: khung hình {b['frames']-a['frames']} (chậm {b['slow']-a['slow']}), đổi cỡ chữ {b['zoom']-a['zoom']}, nút dựng lại {b['add']-a['add']}")
        slide=([i for i,k,n in info['steps'] if k=='slide']+[0])[0];print([k for i,k,n in info['steps']]);await act(f'h.goto({slide})');await t.wait_for_timeout(1500);t0=time.time()
        await meter('bài giảng, 10 giây',10000);await pr.screenshot(path='/tmp/v/lh1.jpg',type='jpeg',quality=85)
        done=0
        for i,k,n in info['steps']:
            if k not in('quiz','poll2','wordcloud','text','sort','order') or done>=3: continue
            done+=1;await act(f'h.goto({i})');key=await t.evaluate(f'L360.subKey(PK.steps[{i}],{{step:{i},q:0,round:1}})');await t.wait_for_timeout(800)
            for r in rooms: opened[r]=(key,[0,1,2,3] if k in('quiz','poll2') else ['Sông Nin','Kim tự tháp','Chữ viết'])
            await act('h.open(120)');t0=time.time();await st.wait_for_function("document.querySelector('[data-opt],[data-send]')",timeout=15000);print(k,'máy thật thấy câu hỏi sau',round(time.time()-t0,1),'s')
            await act("h.setScreen('live')");await meter(f'{k} đang nhận bài, 12 giây',12000);await pr.screenshot(path=f'/tmp/v/lh{done+1}.jpg',type='jpeg',quality=85)
            o=st.locator('[data-opt]');
            if await o.count(): await o.first.click();await st.click('[data-send]');await st.wait_for_timeout(600);print('  bài của máy thật:',db(f'rooms/LOP0/subs/{key}/S{NS+1:02d}'))
            t0=time.time();await act('h.reveal()');await meter('công bố, 4 giây',4000);print('  đã nộp',[len(db(f'rooms/{r}/subs/{key}') or {}) for r in rooms][:6])
        await st.screenshot(path='/tmp/v/lh9.jpg',type='jpeg',quality=80);await ho.screenshot(path='/tmp/v/lh8.jpg',type='jpeg',quality=80)
        stop=True;await t.wait_for_timeout(2500);lat.sort()
        print('kết nối thường trực trên máy học sinh thật:',len(ws),'| yêu cầu',len(lat),'lỗi',len(bad),bad[:2],'| trễ giữa',round(statistics.median(lat)*1000),'ms, 95%',round(lat[int(len(lat)*.95)]*1000),'ms | thấy lệnh mở bài sau',round(statistics.median(late)/1000,1) if late else None,'s, chậm nhất',round(max(late)/1000,1) if late else None,'s | tải',round(down[0]/1e6,1),'MB')
        print('LỖI',er)
asyncio.run(main())
