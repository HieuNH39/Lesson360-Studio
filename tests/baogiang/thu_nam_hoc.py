"""Mô phỏng nhiều giáo viên dạy trọn năm học, tính đáp án bằng một cách khác (đi từng buổi dạy) rồi so với bộ tính của web.
Thời khoá biểu theo bảng phân chia số tiết của trường (Sử, Địa THCS đổi số tiết theo chặng; Toán, Văn, môn tự chọn 12 có tiết TH)."""
import json,random,subprocess,sys,datetime as dt,os,re,unicodedata
D=os.path.dirname(os.path.abspath(__file__));R=os.path.join(D,'../..')
SYL={k:json.load(open(f'{R}/data/baogiang/2026-2027/K{k}.json'))['mon'] for k in range(6,13)}
ST=json.load(open(f'{R}/data/baogiang/2026-2027/sotiet.json'))['khoi']
laTH=lambda c:c.upper().startswith('TH') and c[2:3].isdigit()
def ke(k,m,w):  # số tiết chính khoá, TH của môn trong tuần theo bảng của trường
    o=next((v for x,v in ST[str(k)].items() if x.lower()==m.lower()),None)
    if not o: return None
    d=lambda t:sum(n for a,b,n in o.get(t,[]) if a<=w<=b)
    return d('c'),d('th')
# Sáu môn kiểm tra tại lớp; các môn còn lại kiểm tra tập trung, không báo tiết kiểm tra
TAILOP={'gdđp','hđtn','mĩ thuật','âm nhạc','giáo dục thể chất','tin học'}
def khongdau(s): return ''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c)).lower().replace('đ','d')
def laKT(r):
    t=khongdau(str(r[1]))
    if r[0].upper().startswith('KT') or re.match(r'(kiem tra|danh gia) (giua|cuoi)',t) and 'bao cao' not in t: return True
    return bool(re.match(r'((1st|2nd)[ -])?(mid-)?term test|(final|semester \d final) (term )?test|final exam',t)) and not re.search('correction|feedback|revision|review',t)
def bo(m,r): return m.lower() not in TAILOP and laKT(r)
T1=dt.date(2026,9,7)
def cat(k,m,w):  # tuần kiểm tra chung: tiết kiểm tra diễn ra ngoài thời khoá biểu nên thời khoá biểu bớt đúng số tiết ấy
    q=ke(k,m,w)
    if not q: return 0
    a=sum(ke(k,m,x)[0] for x in range(1,w));L=[r for r in SYL[k][m] if not laTH(r[0])]
    return sum(1 for r in L[a:a+q[0]] if bo(m,r))
def hetki1(k,m):  # bao nhiêu mã chính khoá thuộc học kì I theo bảng của trường
    if not ke(k,m,1): return 999
    a=sum(ke(k,m,x)[0] for x in range(1,19));L=[r for r in SYL[k][m] if not laTH(r[0])]
    return sum(1 for r in L[:a] if not bo(m,r))
def seq(k,m):  # các mã được báo, theo thứ tự
    o=[]
    for x in SYL[k][m]:
        c=x[0]
        if c.upper().startswith('TH') and c[2:3].isdigit(): continue
        if bo(m,x): continue
        o.append(c)
    return o
def teacher(rng):
    slots=[(t,b,s) for t in range(2,8) for b in ('SANG','CHIEU') for s in range(1,6)];rng.shuffle(slots)
    mon1=(2,'SANG',1)
    if mon1 in slots: slots.remove(mon1)
    tk=[];used=set()
    role=rng.choice(['cn','bm2','bm1','full','cn+bm','none'])
    k=rng.randint(6,12);lop=f'{k}A{rng.randint(1,6)}'
    hd=[m for m in SYL[k] if m.startswith('HĐTN')][0]
    if role in('cn','full','cn+bm'): tk.append((mon1,hd,lop,'cn'))
    if role in('bm2','full'): tk+= [(slots.pop(),hd,lop,'bm') for _ in range(2)]
    if role=='bm1': tk.append((slots.pop(),hd,lop,'bm'))
    if role=='cn+bm':
        k2=rng.randint(6,12);l2=f'{k2}E{rng.randint(1,4)}';tk+=[(slots.pop(),'HĐTN',l2,'bm') for _ in range(2)]
    for _ in range(rng.randint(1,6)):
        k=rng.randint(6,12);m=rng.choice([m for m in SYL[k] if not m.startswith('HĐTN')]);lop=f'{k}A{rng.randint(1,6)}'
        if (m,lop) in used: continue
        used.add((m,lop));n=len(seq(k,m));per=rng.choice([1,2,3]) if n>=70 else 1
        # Môn có trong bảng số tiết: xếp đủ chỗ cho tuần nhiều tiết nhất, mỗi tuần dạy đúng số tiết của tuần đó
        if ke(k,m,1): per=max(sum(ke(k,m,w)) for w in range(1,36))
        if per>len(slots)-4: continue
        for j in range(per): tk.append((slots.pop(),m,lop,f'#{j}'))
    tk.sort(key=lambda x:(x[0][0],x[0][1]!='SANG',x[0][2]))
    return tk,role
def day(w,t): return T1+dt.timedelta(days=7*(w-1)+t-2)
def run(seed,cases,exp):
    rng=random.Random(seed);tk,role=teacher(rng)
    off=set();coNghi=rng.random()<.5  # giáo viên có ngày nghỉ thì sổ đủ tuần, giáo viên thiếu tuần thì không có ngày nghỉ
    for _ in range(rng.choice([1,3,8]) if coNghi else 0): off.add(day(rng.randint(1,35),rng.randint(2,7)))
    cal=[{'from':d.isoformat(),'to':d.isoformat(),'note':'Nghỉ'} for d in off]
    pos={};truth={};no={};bat={}
    for w in range(1,36):
        rows=[];hdc={};dem={};dau={}
        # Số tiết thật còn lại của từng lớp trong tuần (đã trừ ngày nghỉ) → bao nhiêu tiết chính khoá
        con={}
        for (t,b,s),m,lop,kind in tk:
            k=int(''.join(c for c in lop[:2] if c.isdigit()));q=ke(k,m,w)
            if kind.startswith('#') and q and int(kind[1:])>=sum(q)-cat(k,m,w): continue
            if day(w,t) not in off: con[(m,lop)]=con.get((m,lop),0)+1
        for (t,b,s),m,lop,kind in tk:
            k=int(''.join(c for c in lop[:2] if c.isdigit()));nghi=day(w,t) in off;c=''
            if m.startswith('HĐTN'):
                L=SYL[k][m];base=3*(w-1)
                if kind=='cn': c=L[base][0]
                else:
                    # hai tiết sau của tuần; khối 6–8 tiết thứ ba là WELL nhưng ai dạy đủ 2 buổi thì lấy cả
                    i=hdc.get(lop,0)+1;c=L[base+i][0]
                    if not nghi: hdc[lop]=i
            else:
                q=ke(k,m,w);x=(m,lop)
                if kind.startswith('#') and q and int(kind[1:])>=sum(q)-cat(k,m,w): continue
                S=seq(k,m);T=[r[0] for r in SYL[k][m] if laTH(r[0])];i,j=pos.get(x,(0,0));tach=bool(T) and q and q[1]>0
                if x not in dau: dau[x]=i  # đã báo bao nhiêu mã chính khoá khi vào tuần
                gh=hetki1(k,m) if w<=18 else len(S)
                chinh=min(con.get(x,0),q[0]+no.get(x,0),max(0,gh-dau[x])) if tach else 99
                if not nghi:
                    if dem.get(x,0)<chinh and i<len(S): c=S[i];i+=1
                    elif tach and j<len(T): c=T[j];j+=1
                    elif not tach and i<len(S): c=S[i];i+=1
                    dem[x]=dem.get(x,0)+1;pos[x]=(i,j)
            rows.append(dict(thu=t,buoi=b,tkb=str(s),mon=m,lop=lop,kieu='Lên lớp',ppct='' if nghi else c))
        truth[w]=rows
        # Phần chính khoá tuần này chưa đủ (vì mất tiết) thì tuần sau báo bù
        for x,(i,j) in pos.items():
            k=int(''.join(c for c in x[1][:2] if c.isdigit()));q=ke(k,x[0],w)
            if not q or not q[1]: continue
            cu=bat.get(x);gh=hetki1(k,x[0])
            if w<=18 and cu is not None and cu>=gh or w==19 and cu is not None and cu>=gh: no[x]=0  # xong chính khoá học kì I thì hết nợ
            han=min(q[0],max(0,gh-cu)) if w<=18 and cu is not None else q[0]
            if cu is not None:
                di=i-cu
                if di<han and con.get(x,0)<han: no[x]=no.get(x,0)+han-di
                elif di>han: no[x]=max(0,no.get(x,0)-(di-han))
            bat[x]=i
            if w==18 and i>=gh: no[x]=0
    miss=set() if coNghi else {w for w in range(2,35) if rng.random()<rng.choice([0,.05,.2])}
    fmt=rng.random()<.5
    for w in range(1,36):
        led={x:{'rows':[dict(r,thu=str(r['thu'])) for r in truth[x]]} for x in range(1,36) if x not in miss and x<w}
        if w>1 and not any(x<w for x in led): continue
        if rng.random()<.3: led[w]={'rows':[dict(r,ppct='99') for r in truth[w]]}   # làm lại tuần đã làm
        rows=[]
        for i,r in enumerate(truth[w]):
            d=day(w,r['thu']);thu=f"Thứ {r['thu']}\n{d.strftime('%d/%m/%Y')}" if fmt else str(r['thu'])
            rows.append(dict(r,r=9+i,stt=str(i+1),thu=thu,buoi={'SANG':'Sáng','CHIEU':'Chiều'}[r['buoi']] if fmt else r['buoi'],ppct='',note=''))
        offm={str(t):'Nghỉ' for t in range(2,8) if day(w,t) in off}
        cases.append({'tpl':{'tuan':w,'from':day(w,2).isoformat(),'rows':rows},'opt':{'ledger':led,'off':offm,'cal':cal}})
        first=min(led) if led else 0
        exp.append((seed,w,[ (r['ppct'],r['mon'],r['lop'],r['thu']) for r in truth[w]],sorted(x for x in miss if x<w and led and x>min(min(led),w)),role))
def main(n):
    cases=[];exp=[]
    for s in range(n): run(s,cases,exp)
    json.dump(cases,open('/tmp/bg_case.json','w'));res=json.loads(subprocess.run(['node',f'{D}/dong_co.js','/tmp/bg_case.json'],capture_output=True,text=True,check=True).stdout)
    cells=sai=blank=uoc=0;ex=[]
    for (seed,w,tr,gp,role),r in zip(exp,res):
        if r['gaps']!=gp: ex.append(('tuần thiếu',seed,w,gp,r['gaps']));sai+=1
        for (c,m,l,t),(o,lv,fl) in zip(tr,r['rows']):
            cells+=1
            if c==o: continue
            if c=='' and lv=='bad' and laTH((o or 'TH1')): blank+=1;continue
            if o=='' and lv=='bad': blank+=1;continue
            if gp: uoc+=1;continue  # sổ thiếu tuần: phần tính bù là ước lượng, web bắt thầy cô xác nhận
            sai+=1
            if len(ex)<12: ex.append((seed,w,role,m,l,t,'đúng',c,'web',o,lv,fl))
    print(f'{n} giáo viên, {len(cases)} tuần, {cells} tiết: SAI {sai}, để trống có báo {blank}, lệch ở lớp phải tính bù tuần thiếu {uoc}')
    for e in ex[:12]: print('  ',e)
    return sai or uoc>cells*.0005
if __name__=='__main__': sys.exit(1 if main(int(sys.argv[1]) if len(sys.argv)>1 else 300) else 0)
