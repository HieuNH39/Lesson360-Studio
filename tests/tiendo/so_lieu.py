"""Trang Tiến độ: khảo sát trước – sau và tệp báo cáo sử dụng. Giáo viên, lớp, con số đều tự sinh.
Chạy: bật Firebase giả lập như ở tests/arena/bo_thu.py rồi `python3 tests/tiendo/so_lieu.py`."""
import os,sys,tempfile
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../arena'))
from bo_thu import *
import openpyxl
async def ham(M):
    t=await M.vao_gv(1366,900); nay=int(time.time()*1000); ngay=864e5
    for x in ('pilot/survey','sessions',f'arena/idx/{M.uid}','baogiang/reports'): db(x,None,'DELETE')
    db('teachers/gvhai',{'name':'Trần Thị Hai','email':'hai@fpt.edu.vn','subjects':['ngu-van']},'PUT')
    for i,(gv,lop,j,p,c) in enumerate([(M.uid,'10A2',28,100,80),(M.uid,'10A1',30,90,70),('gvhai','11A2',26,95,60)]):
        db(f'sessions/s{i}',{'teacherUid':gv,'teacherName':'x','className':lop,'subject':'Lịch sử','title':f'Bài {i}','startedAt':int(nay-(5-i)*ngay),'joined':j,'participation':p,'correctRate':c,'hs':{'n':20,'vui':[0,2,8,10],'hieu':[2,10,8]},'prepMinutes':50},'PUT')
    db(f'arena/idx/{M.uid}',{'111111':{'title':'Ôn tập','mode':'toc','kind':'home','n':20,'cls':'10A2','at':int(nay-2*ngay),'khu':'tinh','st':'end','hs':25,'ac':72},'222222':{'title':'Thử','mode':'toc','kind':'live','n':5,'at':int(nay-ngay),'khu':'nhip','st':'end','hs':1,'ac':100}},'PUT')
    db('pilot/survey/gvhai',{'name':'Trần Thị Hai','truoc':200,'sau':80,'bgT':40,'bgS':5,'hlT':2,'hlS':5,'de':4,'ich':5,'dung':['Báo giảng'],'gopy':'Tốt','trich':False,'v':2,'ar':{'n':2,'hs':50,'ac':60,'lop':['11A2']},'at':nay},'PUT')
    db('baogiang/reports/gvhai/2026-2027',{'T9':{'tuan':9,'rows':[1]},'T10':{'tuan':10,'rows':[1]}},'PUT'); db(f'baogiang/reports/{M.uid}/2026-2027',{'T9':{'tuan':9,'rows':[1]},'T9_123':{'tuan':9,'rows':[1]}},'PUT')
    await t.goto(B+'tiendo.html'); await t.wait_for_selector('#pvSurvey'); x=await t.inner_text('#khaosat')
    kt('thẻ số liệu: lượt học sinh gồm tiết dạy và Arena, bỏ phiên thầy cô tự thử','Số liệu sử dụng' in x and '159\n' in x and 'thí điểm' not in x.lower(),x); await anh(t,'tiendo')
    await t.click('#pvSurvey'); await t.wait_for_selector('#sv'); await t.fill('[data-so=truoc]','160'); await t.click('#sv'); await t.wait_for_timeout(300)
    kt('ghi thiếu một trong hai con số thì nhắc','ghi đủ cả hai' in await t.inner_text('body'))
    await t.fill('[data-so=sau]','60'); await t.fill('[data-so=bgT]','20'); await t.fill('[data-so=bgS]','5'); await t.click('#sv'); await t.wait_for_timeout(300); kt('chưa chọn mức 1–5 thì nhắc','mức 1–5' in await t.inner_text('body'))
    for k,v in (('hlT',2),('hlS',4),('de',5),('ich',5)): await t.click(f'[data-sc={k}][data-v="{v}"]')
    await t.click('[data-ft="360° Arena"]'); await t.fill('#q6','Tiện'); await t.check('#qTrich'); await anh(t,'khaosat'); await t.click('#sv'); await t.wait_for_function("!document.querySelector('#sv')",timeout=9000); r=db(f'pilot/survey/{M.uid}')
    kt('lưu đủ khảo sát, kèm số phiên Arena của mình',r['truoc']==160 and r['bgS']==5 and r['hlT']==2 and r['ar']['n']==1 and r['ar']['hs']==25 and r['trich'] is True,r)
    async def tai(an):
        await t.wait_for_selector('#pvXlsx'); await t.click('#pvXlsx'); await t.wait_for_selector('#go'); 
        if not an: await t.uncheck('#rAn')
        async with t.expect_download(timeout=30000) as d: await t.click('#go')
        f=await d.value; p=os.path.join(tempfile.mkdtemp(),f.suggested_filename); await f.save_as(p); return f.suggested_filename,openpyxl.load_workbook(p)
    ten,wb=await tai(True); g={r[0]:r[1:] for r in wb['Tổng hợp'].iter_rows(values_only=True) if r[0]}
    kt('tệp báo cáo đủ năm trang',ten.startswith('BaoCao_SuDung_Lesson360_') and wb.sheetnames==['Tổng hợp','Từng tiết học','Phiên 360° Arena','Báo giảng','Khảo sát GV'],(ten,wb.sheetnames))
    kt('  người dùng, lượt học sinh, tuần báo giảng',[g[k][0] for k in ('Giáo viên đã dùng ít nhất một phần','Tiết dạy trên hệ thống','Lượt học sinh tham gia tiết dạy','Phiên 360° Arena (từ 5 học sinh)','Lượt học sinh tham gia 360° Arena','Tuần báo giảng đã làm','Số lớp học trên hệ thống')]==[2,3,84,3,75,4,3],g)
    kt('  trước – sau tính theo phiếu ghi đủ',g['Soạn một tiết (giáo án và bài trình chiếu)'][:4]==(180,70,61,2) and g['Báo giảng một tuần lên CSDL'][:4]==(30,5,83,2) and g['Điền điểm một lớp vào mẫu FSP, CSDL'][0]=='Chưa có số liệu' and g['Mức hài lòng (1–5)'][:2]==(2,4.5),g)
    chu=' '.join(str(c) for ws in wb.worksheets for r in ws.iter_rows(values_only=True) for c in r if c)
    kt('  thay tên bằng mã, chỉ giữ tên người đồng ý trích','Trần Thị Hai' not in chu and 'GV01' in chu and 'chưa đồng ý trích' in chu and 'Tiện' in chu)
    ten,wb=await tai(False); chu=' '.join(str(c) for ws in wb.worksheets for r in ws.iter_rows(values_only=True) for c in r if c); kt('  bỏ chọn thì ghi đúng tên','Trần Thị Hai' in chu and 'GV01' not in chu)
    # Báo giảng còn theo cách cũ: Hai báo Ngữ văn 8A1 tuần 9, 10 toàn chính khoá (cũ), tuần 11 tính bằng bản mới; tài khoản quản trị làm giúp Ba, Ba tự làm lại sau đó
    d=lambda lop,mon,ma,**k:dict({'mon':mon,'lop':lop,'ppct':ma,'thu':'2','tkb':1,'kieu':''},**k)
    van=lambda a,n,th=0:[d('8A1','Ngữ văn',str(a+i)) for i in range(n)]+[d('8A1','Ngữ văn',f'TH{i+1}') for i in range(th)]
    db('baogiang/reports/gvhai/2026-2027',{'T9':{'tuan':9,'at':1,'rows':van(33,6)},'T10':{'tuan':10,'at':1,'rows':van(39,6)},'T11':{'tuan':11,'at':2,'ban':'abc','rows':van(41,6)}},'PUT')
    db(f'baogiang/reports/{M.uid}/2026-2027',{'T9':{'tuan':9,'at':1,'rows':[d('10A2','Lịch sử','9')]},'T9_777':{'tuan':9,'at':1,'gv':'Lê Văn Ba','ma':'777','rows':van(33,6)}},'PUT')
    db('teachers/gvba',{'name':'Lê Văn Ba','email':'ba@fpt.edu.vn'},'PUT'); db('baogiang/reports/gvba/2026-2027',{'T9':{'tuan':9,'at':5,'ban':'abc','gv':'Lê Văn Ba','rows':van(33,4,2)}},'PUT')
    await t.goto(B+'tiendo.html'); await t.wait_for_selector('#bgLai .bg-note',timeout=15000); x=await t.inner_text('#bgLai'); await anh(t,'lamlai')
    kt('chỉ đúng giáo viên, lớp, tuần còn báo theo cách cũ','1 giáo viên' in x and 'Trần Thị Hai: Ngữ văn 8A1, tuần 9, 10' in x and 'Ba' not in x.replace('Báo','') ,x)
    db('baogiang/reports/gvhai/2026-2027',{'T9':{'tuan':9,'at':3,'ban':'abc','rows':van(33,4,2)}},'PUT'); await t.goto(B+'tiendo.html'); await t.wait_for_selector('#bgLai .bg-note',timeout=15000); x=await t.inner_text('#bgLai'); kt('đã làm lại hết thì báo không còn tuần nào thiếu','không còn tuần nào thiếu' in x and '2 giáo viên' in x,x)
    db('baogiang/reports',None,'DELETE'); await t.goto(B+'tiendo.html'); await t.wait_for_selector('#pvSurvey'); await t.wait_for_timeout(800); kt('chưa ai báo giảng thì không hiện gì',await t.inner_text('#bgLai')=='')
chay(ham)
