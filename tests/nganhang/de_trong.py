"""Đề, phiếu, ma trận còn phần trống: máy chủ bỏ mảng rỗng, mở lại vẫn phải dùng được.
Chạy: bật Firebase giả lập như ở tests/arena/bo_thu.py rồi `python3 tests/nganhang/de_trong.py`."""
import os,sys
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../arena'))
from bo_thu import *
BUOC=lambda t,n,x:t.locator('main [data-step]',has_text=re.compile(rf'{n}\s*{x}|✓\s*{x}')).first.click()
async def ham(M):
    t=await M.vao_gv(1366,900); db(f'mine/{M.uid}/nh',None,'DELETE'); g=f'mine/{M.uid}/nh'
    # 1. Từ bước Ma trận bấm thẳng tới bước 6: đề phải có câu
    await t.goto(B+'taode.html'); await t.wait_for_selector('main [data-step]'); await t.wait_for_timeout(1500); await BUOC(t,2,'Ma trận'); await t.wait_for_selector('#mAuto'); await BUOC(t,6,'Mã đề'); await t.wait_for_selector('#kGo')
    n=await t.locator('main .nh-mx, main table').first.inner_text(); so=await t.evaluate("[...document.querySelectorAll('main table tr')].map(r=>r.innerText.split('\\t')).find(r=>r[0]==='101')"); kt('bấm thẳng tới bước Mã đề vẫn đủ câu theo ma trận',so and int(so[1])>10,so or n)
    await t.click('#kGo'); await t.wait_for_timeout(1500)
    x=db(g+'/de') or db('nh') or {}; kt('lưu được đề',bool(x),str(x)[:80])
    # 2. Đề cũ có phần không câu nào, đề hoàn toàn trống
    goc=list((db(g+'/de') or {}).values()); 
    if goc:
        e=goc[0]; a=json.loads(json.dumps(e)); a['id']='de_trongphan'; a['ten']='Đề thiếu một phần'; [p.pop('items',None) for v in a['versions'] for p in v['parts'][-1:]]; db(g+'/de/de_trongphan',a,'PUT'); b=json.loads(json.dumps(e)); b['id']='de_trong'; b['ten']='Đề trống'; b.pop('qs',None); b.pop('picks',None); [p.pop('items',None) for v in b['versions'] for p in v['parts']]; db(g+'/de/de_trong',b,'PUT')
    await t.goto(B+'khode.html'); await t.wait_for_timeout(2600); c=await t.inner_text('main'); kt('Kho đề mở được dù có đề trống','Tìm thấy 3 đề' in c and 'Chưa mở được' not in c,c[:300])
    for ten in ('Đề thiếu một phần','Đề trống'):
        await t.get_by_text(ten,exact=True).first.click(); await t.wait_for_selector('.modal',timeout=8000); await t.wait_for_timeout(700); kt(f'  mở xem “{ten}”',ten in await t.inner_text('.modal')); await t.keyboard.press('Escape'); await t.wait_for_timeout(400)
    # 3. Ma trận có chủ đề chưa phân câu
    db(g+'/mt/mt_1',{'id':'mt_1','ten':'Ma trận còn trống','lop':10,'mon':'lich-su','scheme':'3m','parts':[{'ten':'Phần I. Trắc nghiệm','dang':'mc4','diemCau':0.25}],'rows':[{'cd':'x1','ten':'Chủ đề A'},{'cd':'x2','ten':'Chủ đề B','cells':{'0|B':2}}],'tongDiem':10,'tg':45,'up':1},'PUT')
    await t.goto(B+'taode.html'); await t.wait_for_selector('#tOpen'); await t.wait_for_timeout(1200); await t.click('#tOpen'); await t.wait_for_selector('.modal [data-open]'); await t.click('.modal [data-open]'); await t.wait_for_timeout(1500); c=await t.inner_text('main'); kt('mở lại ma trận có chủ đề chưa phân câu','Chủ đề A' in c and 'Chủ đề B' in c,c[:200])
    # 4. Phiếu lưu khi chưa có câu hỏi, mở lại rồi thêm câu
    await t.goto(B+'phieu.html'); await t.wait_for_timeout(2200); await t.evaluate("localStorage.clear()"); await t.goto(B+'phieu.html'); await t.wait_for_timeout(2200)
    await t.click('#wSave'); await t.wait_for_selector('#sOk'); await t.click('#sOk'); await t.wait_for_timeout(1500)
    await t.goto(B+'phieu.html'); await t.wait_for_timeout(2000); await t.get_by_text('Phiếu đã lưu').first.click(); await t.wait_for_selector('.modal [data-open]'); await t.click('.modal [data-open]'); await t.wait_for_timeout(1500); await t.get_by_text('Thêm vào phiếu').first.click(); await t.wait_for_timeout(1800); c=await t.inner_text('main'); kt('phiếu lưu lúc chưa có câu: mở lại vẫn thêm được câu','Câu 1' in c,c[-300:])
    db(g,None,'DELETE')
chay(ham)
