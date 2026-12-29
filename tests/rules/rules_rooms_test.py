"""Kiểm luật phần rooms (tiết trực tiếp) trên Firebase giả lập. Chạy: DBP=9100 AUP=9199 python3 tests/rules/rules_rooms_test.py"""
import json,os,time,urllib.request,urllib.parse,urllib.error
D=os.environ.get('DBP','9000');A=os.environ.get('AUP','9099');NS='demo-l360-default-rtdb';TS={'.sv':'timestamp'}
def goi(m,p,b=None,tk=None,own=False):
    q={'ns':NS}
    if tk: q['auth']=tk
    r=urllib.request.Request(f'http://127.0.0.1:{D}/l360/{p}.json?'+urllib.parse.urlencode(q),data=None if b is None else json.dumps(b).encode(),method=m,headers={'Content-Type':'application/json',**({'Authorization':'Bearer owner'} if own else {})})
    try: x=urllib.request.urlopen(r).read();return 200,json.loads(x) if x else None
    except urllib.error.HTTPError as e: return e.code,None
def tk(mail=None):
    u=f'http://127.0.0.1:{A}/identitytoolkit.googleapis.com/v1/accounts:'
    def p(k,b): return json.loads(urllib.request.urlopen(urllib.request.Request(u+k+'?key=fake',data=json.dumps(b).encode(),headers={'Content-Type':'application/json'})).read())
    if not mail: a=p('signUp',{'returnSecureToken':True})
    else:
        b={'email':mail,'password':'test-1234','returnSecureToken':True}
        try: a=p('signUp',b)
        except urllib.error.HTTPError: a=p('signInWithPassword',b)
    return a['idToken'],a['localId']
sai=[];dem=0
def kiem(ten,co,phai):
    global dem;dem+=1
    if co!=phai: sai.append(ten);print('SAI ',ten,'→',co,'cần',phai)
OK,CAM=200,401
gt,gu=tk('gvrooms@fpt.edu.vn');goi('PUT','teachers/'+gu,{'name':'GV','email':'gvrooms@fpt.edu.vn'},own=True)
R='LUATDH';goi('DELETE','rooms/'+R,own=True)
def st(**k): kiem('GV đổi trạng thái',goi('PATCH',f'rooms/{R}/state',k,gt)[0],OK)
kiem('GV tạo phòng',goi('PUT',f'rooms/{R}/meta',{'teacherUid':gu,'title':'x','classSize':28,'maMax':'S28','status':'open'},gt)[0],OK)
goi('PUT',f'rooms/{R}/pub/meta',{'title':'x'},gt);st(step=-1,phase='observe',v=1)
kiem('GV đặt sẵn tên',goi('PATCH',f'rooms/{R}',{'roster/S05':{'name':'Lan'}},gt)[0],OK)
t1,u1=tk();t2,u2=tk()
vao=lambda ma,u,g='g1',ten='An':{f'roster/{ma}':{'uid':u,'name':ten,'group':g,'t':TS},f'uids/{u}':ma}
kiem('vào phòng không có thật',goi('PATCH','rooms/KHONGCO',vao('S01',u1),t1)[0],CAM)
kiem('vào lớp gộp một lần',goi('PATCH',f'rooms/{R}',vao('S01',u1),t1)[0],OK)
kiem('nhận thêm mã thứ hai',goi('PATCH',f'rooms/{R}',vao('S02',u1),t1)[0],CAM)
kiem('nhận mã không ghi ánh xạ',goi('PUT',f'rooms/{R}/roster/S03',{'uid':u1,'name':'','group':'g1','t':TS},t1)[0],CAM)
kiem('mã S99 ngoài sĩ số',goi('PATCH',f'rooms/{R}',vao('S99',u2),t2)[0],CAM)
kiem('mã chứa HTML',goi('PATCH',f'rooms/{R}',{'uids/'+u2:'S9<img>'},t2)[0],CAM)
kiem('chiếm mã của bạn',goi('PATCH',f'rooms/{R}',vao('S01',u2),t2)[0],CAM)
kiem('trường lạ trong roster',goi('PATCH',f'rooms/{R}',{'roster/S02':{'uid':u2,'name':'B','group':'g2','t':TS,'x':'a'*999},f'uids/{u2}':'S02'},t2)[0],CAM)
kiem('bạn thứ hai vào',goi('PATCH',f'rooms/{R}',vao('S02',u2,'g2','Bình'),t2)[0],OK)
kiem('đổi tên, nhóm của mình',goi('PATCH',f'rooms/{R}',vao('S01',u1,'g1','An Bình'),t1)[0],OK)
kiem('có mặt',goi('PUT',f'rooms/{R}/presence/S01',{'on':True,'h':1,'t':TS},t1)[0],OK)
kiem('nhồi 2 MB vào presence',goi('PUT',f'rooms/{R}/presence/S01',{'on':True,'t':TS,'z':'a'*2000000},t1)[0],CAM)
bai=lambda v,**k:{'v':v,'t':TS,**k}
sub=lambda k,ma,v,t,**kw:goi('PUT',f'rooms/{R}/subs/{k}/{ma}',bai(v,**kw),t)[0]
kiem('nộp khi chưa mở',sub('s1__q0','S01',1,t1),CAM)
st(step=0,phase='open',k='s1__q0',openedAt=TS)
kiem('nộp câu đang mở',sub('s1__q0','S01',1,t1),OK)
kiem('nộp hộ bạn',sub('s1__q0','S02',1,t1),CAM)
kiem('nộp câu khác',sub('s1__q1','S01',1,t1),CAM)
kiem('đọc bài của bạn',goi('GET',f'rooms/{R}/subs/s1__q0/S02',tk=t1)[0],CAM)
kiem('đọc cả phòng',goi('GET',f'rooms/{R}',tk=t1)[0],CAM)
for ten,v,p in (('chữ',"trả lời",OK),('đúng sai',[True,False,-1,True],OK),('phiếu thoát',{'text':'Em hiểu','level':2,'doubt':'?'},OK),('thẻ',{'picks':[0,3],'text':'a'},OK),('ghép',{'m':[1,0,2],'why':'vì'},OK),('ma trận',{'p':[[10,20],[30.5,40]]},OK),('kế hoạch',{'o':['Mục tiêu','Nếu … thì …']},OK),('số đo',{'d':[[1,2],[2,4.1]]},OK),
    ('2 MB chữ','a'*2000000,CAM),('trường lạ',{'zzz':'1'},CAM),('lồng quá sâu',{'text':{'0':{'0':{'0':1}}}},CAM),('khoá mảng lạ',{'picks':{'abc':1}},CAM)):
    kiem('giá trị '+ten,sub('s1__q0','S01',v,t1),p)
kiem('kèm trường lạ',goi('PUT',f'rooms/{R}/subs/s1__q0/S01',{'v':1,'t':TS,'html':'<img>'},t1)[0],CAM)
st(phase='locked',lockAt=TS);kiem('gửi nốt ngay sau khi khoá',sub('s1__q0','S01','gửi nốt',t1,n=True),OK)
goi('PATCH',f'rooms/{R}/state',{'lockAt':int(time.time()*1000)-13000},gt);kiem('khoá quá 12 giây',sub('s1__q0','S01','muộn',t1),CAM)
st(phase='locked',lockAt=TS);st(phase='revealed');kiem('sửa sau khi công bố',sub('s1__q0','S01',2,t1),CAM)
st(phase='open',k='s2',kc='s1__q0',kcAt=TS);kiem('câu vừa chuyển đi, còn hạn',sub('s1__q0','S01','kịp',t1),OK)
goi('PATCH',f'rooms/{R}/state',{'kcAt':int(time.time()*1000)-13000},gt);kiem('câu vừa chuyển đi, hết hạn',sub('s1__q0','S01','trễ',t1),CAM)
g=lambda k,gr,v,by,t:goi('PUT',f'rooms/{R}/gsubs/{k}/{gr}',{'v':v,'by':by,'t':TS},t)[0]
gia={'item':1,'amount':50,'reason':'vì đẹp'}
kiem('nhóm mình gửi',g('s2','g1',gia,'S01',t1),OK);kiem('gửi cho nhóm khác',g('s2','g2',gia,'S01',t1),CAM);kiem('mạo danh bạn',g('s2','g1',gia,'S02',t1),CAM)
kiem('giá là HTML',g('s2','g1',{**gia,'amount':'<img src=x>'},'S01',t1),CAM)
st(tr=True);goi('PUT',f'rooms/{R}/pub/truong',{'g1':'S07','g2':'S02'},gt)
kiem('thành viên đặt giá khi chỉ trưởng nhóm được đặt',g('s2','g1',gia,'S01',t1),CAM);kiem('trưởng nhóm đặt giá',g('s2','g2',gia,'S02',t2),OK)
kiem('thành viên góp ý',goi('PUT',f'rooms/{R}/gwork/s2/g1/yk/S01',2,t1)[0],OK)
kiem('đóng góp',goi('PUT',f'rooms/{R}/gwork/s2/g1/contrib/a1',{'code':'S01','field':'A','text':'ý','t':TS},t1)[0],OK)
kiem('đóng góp quá dài',goi('PUT',f'rooms/{R}/gwork/s2/g1/contrib/a2',{'code':'S01','field':'A','text':'a'*5000,'t':TS},t1)[0],CAM)
kiem('hồ sơ nhóm',g('s2','g2',{'fields':{'A':'x','B':'y'}},'S02',t2),OK)
kiem('tín hiệu hiểu bài',goi('PATCH',f'rooms/{R}/fb/S01',{'trang/t1s1__p0':{'s':2,'t':TS}},t1)[0],OK);kiem('tín hiệu sai mức',goi('PATCH',f'rooms/{R}/fb/S01',{'trang/t1s1__p0':{'s':9,'t':TS}},t1)[0],CAM)
kiem('góp ý cuối giờ',goi('PATCH',f'rooms/{R}/fb/S01',{'vui':4,'hieu':3,'t':TS},t1)[0],OK);kiem('rời bài',goi('PUT',f'rooms/{R}/focus/S01',{'away':True,'out':1,'why':'tab','t':1},t1)[0],OK)
kiem('học sinh sửa đáp án',goi('PUT',f'rooms/{R}/pub/answers/s2',{'answer':1},t1)[0],CAM);kiem('học sinh sửa trạng thái',goi('PATCH',f'rooms/{R}/state',{'phase':'open'},t1)[0],CAM)
kiem('GV giải phóng mã',goi('PATCH',f'rooms/{R}',{'roster/S01/uid':None,'presence/S01':None},gt)[0],OK);kiem('sau giải phóng, chọn mã khác',goi('PATCH',f'rooms/{R}',vao('S03',u1),t1)[0],OK)
goi('PATCH',f'rooms/{R}/state',{'k':None,'kc':None,'phase':'open','tr':None},gt);kiem('phòng mở bằng bản cũ vẫn nộp được',sub('s9','S03',1,t1),OK)
goi('PATCH',f'rooms/{R}/meta',{'status':'ended'},gt);t3,u3=tk();kiem('vào sau khi kết thúc',goi('PATCH',f'rooms/{R}',vao('S04',u3),t3)[0],CAM)
kiem('GV xoá phòng',goi('DELETE','rooms/'+R,tk=gt)[0],OK)
print(f'{dem-len(sai)}/{dem} đạt',sai)
