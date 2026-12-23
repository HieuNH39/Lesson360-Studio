"""Làm việc nhóm trong tiết học trực tuyến: ba máy học sinh thật cùng nhóm ở chế độ tiết kiệm kết nối, một bảng điều khiển.
   python3 lam_nhom.py <địa chỉ web>"""
import sys,json,time,asyncio,threading,random,http.client,statistics,urllib.request
from playwright.async_api import async_playwright as P
B=sys.argv[1];NSN='demo-l360-default-rtdb'
def post(u,b):
    r=urllib.request.Request(u,data=json.dumps(b).encode(),headers={'Content-Type':'application/json','Authorization':'Bearer owner'});return json.loads(urllib.request.urlopen(r).read())
def db(path,b=None,m='GET'):
    r=urllib.request.Request(f'http://127.0.0.1:9000/l360/{path}.json?ns={NSN}',data=None if b is None else json.dumps(b).encode(),method=m,headers={'Authorization':'Bearer owner'});return json.loads(urllib.request.urlopen(r).read())
A9='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/'
async def main():
    acc=post(A9+'accounts:signUp?key=fake',{'email':'gv@fpt.edu.vn','password':'test-1234','returnSecureToken':True});uid=acc['localId']
    post(A9+'projects/demo-l360/accounts:update',{'localId':uid,'emailVerified':True});db('teachers/'+uid,{'name':'GV Thử','acc':'gv','subjects':['lich-su'],'dept':'khxh'},'PUT');db('admins/'+uid,True,'PUT')
    async with P() as p:
        br=await p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost , EXCLUDE 127.0.0.1','--mute-audio']);er=[]
        def watch(g,n): g.on('pageerror',lambda e:er.append((n,str(e)[:200])))
        T=await br.new_context(service_workers='block',viewport={'width':1366,'height':820});t=await T.new_page();watch(t,'GV')
        await t.goto(B+'giaovien.html');await t.wait_for_timeout(1500);await t.evaluate("L360.store.auth.signInTeacher('gv@fpt.edu.vn','test-1234')");await t.wait_for_timeout(1500)
        info=await t.evaluate('''async()=>{const L=L360,l=Array.isArray(L.packs)?L.packs:Object.values(L.packs||{});const src=l.find(p=>(p.steps||[]).some(s=>s.type==='groupwork'));if(!src)return l.map(p=>[p.title,(p.steps||[]).map(s=>s.type)]);
          const x=await L.Room.create({pack:JSON.parse(JSON.stringify(src)),room:'NHOM',className:'10A2',classSize:12,groupCount:3,lock:false,teacher:{uid:L.store.auth.user.uid,name:'GV'}});window.PK=x.pack;return {t:src.title,g:x.meta.groups.map(a=>a.id),i:PK.steps.findIndex(s=>s.type==='groupwork')}}''');print(info)
        S=[];ws=[]
        for k in (1,2,3):
            C=await br.new_context(service_workers='block',viewport={'width':390,'height':844});g=await C.new_page();watch(g,f'HS{k}');g.on('websocket',lambda w:ws.append(1))
            await g.goto(B+'hocsinh.html?phong=NHOM');await g.wait_for_selector('[data-code]',timeout=30000);await g.click(f'[data-code="S{k:02d}"]');await g.locator('#grp [data-g]').first.click();await g.click('#go');await g.wait_for_selector('#stepHead',state='attached',timeout=20000);S.append(g)
        await t.evaluate('async i=>{window.H=new L360.Room.Host("NHOM",PK);await new Promise(x=>setTimeout(x,1200));await H.goto(i);await new Promise(x=>setTimeout(x,900));await H.open(600)}',info['i'])
        a,b,c=S;t0=time.time();await a.wait_for_selector('[data-tab=role]',timeout=20000);await a.click('[data-tab=role]');await b.wait_for_selector('[data-tab=role]',timeout=20000);await b.click('[data-tab=role]');print('thấy nhiệm vụ nhóm sau',round(time.time()-t0,1),'s')
        async def tab(g,re_): await g.evaluate("r=>{const x=[...document.querySelectorAll('button,[role=tab]')].find(e=>new RegExp(r,'i').test(e.textContent)&&e.offsetParent);x&&x.click()}",re_)
        await a.click('[data-act="role"][data-r="0"]');t0=time.time();await b.wait_for_function("/S01|Thư kí/i.test(document.querySelector('[data-act=role][data-r=\"0\"] .small').textContent)||document.querySelector('[data-act=role][data-r=\"0\"] .small').textContent.trim().length>0",timeout=20000);print('bạn cùng nhóm thấy thư kí sau',round(time.time()-t0,1),'s')
        await b.click('[data-act="role"][data-r="1"]');await tab(b,'hồ sơ');await b.wait_for_timeout(400);await b.screenshot(path='/tmp/v/n1.jpg',type='jpeg')
        await b.fill('[data-ct]','Sông Nin bồi đắp phù sa.');await b.click('[data-act="contrib"]');await tab(c,'hồ sơ');await c.fill('[data-ct]','Cư dân đắp đê, đào kênh.');await c.click('[data-act="contrib"]')
        await tab(a,'hồ sơ');t0=time.time();await a.wait_for_function("document.querySelectorAll('[data-ins]').length>=2",timeout=20000);print('thư kí nhận đủ 2 đóng góp sau',round(time.time()-t0,1),'s')
        await a.locator('[data-ins]').nth(0).click();await a.locator('[data-ins]').nth(1).click();f=a.locator('[data-f]').nth(1);await f.click();await f.type('Ý thư kí đang gõ dở',delay=60);await a.wait_for_timeout(3500);print('ô thư kí đang gõ còn nguyên:',await f.input_value());await a.screenshot(path='/tmp/v/n2.jpg',type='jpeg')
        t0=time.time();await b.wait_for_function("/phù sa/.test((document.querySelector('[data-live=draft]')||{}).textContent||'')",timeout=20000);print('bạn thấy bản nháp sau',round(time.time()-t0,1),'s')
        await a.click('[data-act="send"]');await a.wait_for_timeout(500)
        if await a.locator('.modal').count(): await a.locator('.modal .btn').last.click()
        t0=time.time();await b.wait_for_function("/đã nộp hồ sơ/.test(document.body.innerText)",timeout=20000);print('cả nhóm thấy đã nộp sau',round(time.time()-t0,1),'s')
        r=await t.evaluate("JSON.stringify([H.data.gsubs||H.data.gsub,Object.keys(H.data.gwork||{})])");print('máy thầy cô:',r[:300]);print('kết nối thường trực:',len(ws),'| LỖI',er)
asyncio.run(main())
