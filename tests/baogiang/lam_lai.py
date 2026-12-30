"""Trang Báo giảng: làm lại nhiều tuần đã điền sai một lượt. Giáo viên, lớp và tệp đều là dữ liệu tự sinh.
Chạy: bật Firebase giả lập như ở tests/arena/bo_thu.py rồi `python3 tests/baogiang/lam_lai.py`."""
import datetime as dt,io,os,sys,tempfile,zipfile
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../arena'))
from bo_thu import *
import openpyxl
THU=tempfile.mkdtemp()
# (thứ, buổi, tiết, môn, lớp, kiểu)
TKB=[(2,'SANG',2,'Toán','10A1'),(2,'CHIEU',1,'Công nghệ','8A1'),(3,'SANG',3,'Toán','10A1'),(4,'SANG',4,'GDĐP','10A1'),(5,'SANG',1,'Toán','10A1'),(6,'SANG',4,'Toán','10A1')]
# Mã đã báo theo cách cũ: mọi tiết Toán là chính khoá, có cả tiết kiểm tra tập trung
CU={8:['22','8','23','8','24','OTGHK1'],9:['KTGHK1.1','9','KTGHK1.2','KTGHK1','25','26'],10:['27','10','28','9','29','30']}
DUNG={8:['22','8','23','8','24','TH1'],9:['OTGHK1','10','25','KTGHK1','26','TH2'],10:['27','11','28','9','29','TH3']}
def tep(w,ma,ten,them=(),luc=None):
    wb=openpyxl.Workbook();ws=wb.active;ws.title='Sheet1';a=dt.date(2026,9,7)+dt.timedelta(7*(w-1))
    ws.append(['Lịch báo giảng giáo viên: Trần Thị Thử (1234567890)']);ws.append([f'Tuần học: Tuần {w} ({a:%d/%m/%Y} - {a+dt.timedelta(5):%d/%m/%Y})'])
    ws.append(['STT','Thứ','Buổi học','Tiết học TKB','Kiểu giảng dạy','Môn học','Lớp học','Tiết theo PPCT','Ghi chú'])
    day=[(*x,'Lên lớp',m) for x,m in zip(TKB,ma)]+list(them)
    for i,x in enumerate(sorted(day,key=lambda x:(x[0],x[1]!='SANG',x[2])),1): ws.append([i,x[0],x[1],x[2],x[5],x[3],x[4],x[6],None])
    p=os.path.join(THU,ten);wb.save(p)
    if luc: os.utime(p,(luc,luc))
    return p
def ma(b,kieu='Lên lớp'):
    ws=openpyxl.load_workbook(io.BytesIO(b))['Sheet1'];o={(r[1],r[2],r[3]):r[7] for r in ws.iter_rows(min_row=4,values_only=True) if r[4]==kieu}
    return [str(o.get(x[:3])) for x in TKB] if kieu=='Lên lớp' else [str(v) for v in o.values()]
async def ham(M):
    t=await M.vao_gv(); [db(f'baogiang/{x}/{M.uid}',None,'DELETE') for x in ('reports','progress')]
    async def moi(): await t.goto('about:blank'); await t.goto(B+'baogiang.html'); await t.wait_for_selector('#tplDrop')
    thay=[(3,'SANG',1,'Ngữ Văn','10A2','Dạy thay','19')]
    T=[tep(10,CU[10],'t10.xlsx'),tep(9,['1']*6,'t9_cu.xlsx',luc=1),tep(8,CU[8],'t8.xlsx'),tep(9,CU[9],'t9.xlsx',thay)]
    await moi(); await t.set_input_files('#tplDrop input',T); await t.wait_for_selector('#hangCho'); await t.wait_for_timeout(500)
    kt('chọn 4 tệp của 3 tuần: xếp theo tuần, tệp trùng tuần thì dùng tệp lưu sau','Đã chọn 3 tuần: 8–10' in await t.inner_text('#hangCho'),await t.inner_text('#hangCho'))
    # Sổ trống, tệp cũ không có mã TH nào: hỏi số TH trước khi làm
    async def th(v): await t.wait_for_selector('#moTH'); await t.select_option('[data-nhomth]',v); await t.wait_for_timeout(400)
    await t.click('#caLo'); await t.wait_for_timeout(900); x=await t.inner_text('#moTH')
    kt('chưa rõ số TH: dừng lại hỏi, không tự đánh từ TH1','Đến hết tuần 7 đã báo TH đến số mấy?' in x and 'Toán 10A1' in x and await t.locator('.modal-bg').count()==0 and await t.is_disabled('#dlx'),x)
    await th(''); kt('  chọn xong thì hết việc vướng',await t.locator('#moTH').count()==0 and await t.locator('#vuong').count()==0)
    async with t.expect_download(timeout=60000) as d: await t.click('#caLo')
    f=await d.value; p=os.path.join(THU,'ra.zip'); await f.save_as(p); z=zipfile.ZipFile(p)
    kt('tải một tệp zip gồm ba tuần',f.suggested_filename=='BaoGiang_Tuan8-10_gvthu.zip' and sorted(z.namelist())==['Tuan10_gvthu.xlsx','Tuan8_gvthu.xlsx','Tuan9_gvthu.xlsx'],(f.suggested_filename,z.namelist()))
    for w in (8,9,10): kt(f'  tuần {w} đúng mã',ma(z.read(f'Tuan{w}_gvthu.xlsx'))==DUNG[w],ma(z.read(f'Tuan{w}_gvthu.xlsx')))
    kt('  giữ mã tiết dạy thay',ma(z.read('Tuan9_gvthu.xlsx'),'Dạy thay')==['19'])
    await t.wait_for_timeout(500); g=await t.evaluate("[...document.querySelectorAll('.bg-o s')].map(x=>x.innerText)")
    kt('  bảng các tuần ghi mã cũ cạnh mã mới','22, 23, 24, OTGHK1' in g and 'KTGHK1.1, KTGHK1.2, 25, 26' in g,g)
    kt('  hộp tiến độ đã đóng, không còn việc vướng',await t.locator('.modal-bg').count()==0 and await t.locator('#vuong').count()==0)
    x=await t.inner_text('#xongLo'); kt('  ghi rõ tuần nào đổi mã, phải nộp lại','Đã làm xong tuần 8–10' in x and 'Tuần 8–10 có đổi mã' in x,x)
    # Tuần 11 làm tiếp từ sổ vừa sửa
    await moi(); await t.set_input_files('#tplDrop input',tep(11,[None]*6,'t11.xlsx')); await t.wait_for_selector('#dlx'); await t.wait_for_timeout(500)
    async with t.expect_download(timeout=30000) as d: await t.click('#dlx')
    p=os.path.join(THU,'t11r.xlsx'); await (await d.value).save_as(p); x=ma(open(p,'rb').read()); kt('tuần 11 báo tiếp từ sổ đã sửa',x==['30','12','31','10','32','TH4'],x)
    # Thiếu một tuần ở giữa thì dừng lại hỏi, chọn xong làm tiếp
    [db(f'baogiang/{x}/{M.uid}',None,'DELETE') for x in ('reports','progress')]; await moi(); await t.set_input_files('#tplDrop input',[T[0],T[2]]); await t.wait_for_selector('#hangCho'); await t.wait_for_timeout(300); await th('')
    await t.click('#caLo'); await cho(t,"/Đã xong tuần 8/.test((document.querySelector('#hangCho')||{}).innerText)",20000); await t.wait_for_timeout(500); kt('thiếu tuần 9: dừng ở tuần 10',await t.locator('#gap').count()==1 and await t.locator('.modal-bg').count()==0)
    await t.check('[name=gap][value=du]'); await t.wait_for_timeout(300)
    async with t.expect_download(timeout=60000) as d: await t.click('#caLo')
    p=os.path.join(THU,'ra2.zip'); await (await d.value).save_as(p); z=zipfile.ZipFile(p); x=ma(z.read('Tuan10_gvthu.xlsx')); kt('  tính bù tuần 9 (tuần kiểm tra bớt 2 tiết Toán, 1 tiết Công nghệ) rồi làm tiếp, tuần 10 vẫn có TH',x==['26','10','27','9','28','TH2'],x)
    # Sau tuần thi giữa kì lớp chỉ còn một tiết chính khoá: tuần sau vẫn đúng 3 chính khoá + 1 TH
    [db(f'baogiang/{x}/{M.uid}',None,'DELETE') for x in ('reports','progress')]; await moi(); await t.set_input_files('#tplDrop input',tep(10,[None]*6,'t10b.xlsx')); await t.wait_for_selector('#prevDrop')
    await t.set_input_files('#prevDrop input',[tep(8,['22','8','23','8','24',None],'t8b.xlsx'),tep(9,['OTGHK1',None,None,'KTGHK1',None,None],'t9b.xlsx')]); await cho(t,"/Tuần 9/.test(document.querySelector('.bg-lop').innerText)",15000); await t.wait_for_timeout(700); await th('')
    async with t.expect_download(timeout=30000) as d: await t.click('#dlx')
    p=os.path.join(THU,'t10r.xlsx'); await (await d.value).save_as(p); x=ma(open(p,'rb').read()); kt('sau tuần kiểm tra tập trung (lớp chỉ còn 1 tiết) vẫn 3 chính khoá + 1 TH',x==['25','10','26','9','27','TH1'],x)
    # Các tuần trước báo theo cách cũ: mở tuần mới thì chỉ rõ tuần nào phải làm lại; làm lại xong thì hết nhắc
    [db(f'baogiang/{x}/{M.uid}',None,'DELETE') for x in ('reports','progress')]; await moi(); await t.set_input_files('#tplDrop input',tep(11,[None]*6,'t11c.xlsx')); await t.wait_for_selector('#prevDrop')
    await t.set_input_files('#prevDrop input',[T[2],T[3],T[0]]); await cho(t,"/Tuần 8/.test(document.querySelector('.bg-lop').innerText)",15000); await t.wait_for_timeout(700)
    x=await t.inner_text('#chuaTach'); kt('tuần cũ báo toàn chính khoá: nhắc đúng tuần, đúng lớp','Toán 10A1: tuần 8–10 báo mọi tiết là chính khoá' in x and 'từ tuần 8 đến tuần 11' in x,x)
    await moi(); await t.set_input_files('#tplDrop input',[T[2],T[3],T[0],tep(11,[None]*6,'t11d.xlsx')]); await t.wait_for_selector('#hangCho'); await th('')
    async with t.expect_download(timeout=60000) as d: await t.click('#caLo')
    await (await d.value).path(); await t.wait_for_selector('#xongLo'); a=await t.locator('#chuaTach').count(); await moi(); await t.set_input_files('#tplDrop input',tep(12,[None]*6,'t12.xlsx')); await t.wait_for_selector('.bg-kq'); await t.wait_for_timeout(500)
    kt('  làm lại xong thì hết nhắc, kể cả khi mở tuần sau',a==0 and await t.locator('#chuaTach').count()==0)
    # Trang mở từ trước khi có bản mới: mời tải lại, không tính theo quy tắc cũ
    await moi(); await t.route('**/phienban.json*',lambda r: r.fulfill(json={'ma':'moihon1','luc':9999999999999,'ban':[{'id':'2099-01-01','ten':'Bản mới','muc':['x']}]})); await t.set_input_files('#tplDrop input',T[0]); await t.wait_for_selector('#taiBan',timeout=8000)
    kt('trang bản cũ: mời tải lại trước khi tính',await t.locator('.bg-kq').count()==0); await t.unroute('**/phienban.json*')
chay(ham)
