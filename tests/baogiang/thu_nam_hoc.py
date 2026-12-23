"""Mô phỏng nhiều giáo viên dạy trọn năm học, tính đáp án bằng một cách khác (đi từng buổi dạy) rồi so với bộ tính của web."""
import json,random,subprocess,sys,datetime as dt,os
D=os.path.dirname(os.path.abspath(__file__));R=os.path.join(D,'../..')
SYL={k:json.load(open(f'{R}/data/baogiang/2026-2027/K{k}.json'))['mon'] for k in range(6,13)}
SKIP={'ngữ văn','lịch sử','địa lí','gdcd','gdkt&pl','chuyên đề ngữ văn','chuyên đề lịch sử','chuyên đề địa lí'}
T1=dt.date(2026,9,7)
def seq(k,m):  # các mã được báo, theo thứ tự
    o=[]
    for x in SYL[k][m]:
        c=x[0]
        if c.upper().startswith('TH') and c[2:3].isdigit(): continue
        if m.lower() in SKIP and c.upper().startswith('KT'): continue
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
        for _ in range(per): tk.append((slots.pop(),m,lop,''))
    tk.sort(key=lambda x:(x[0][0],x[0][1]!='SANG',x[0][2]))
    return tk,role
def day(w,t): return T1+dt.timedelta(days=7*(w-1)+t-2)
def run(seed,cases,exp):
    rng=random.Random(seed);tk,role=teacher(rng)
    off=set()
    for _ in range(rng.choice([0,0,1,3])): off.add(day(rng.randint(1,35),rng.randint(2,7)))
    cal=[{'from':d.isoformat(),'to':d.isoformat(),'note':'Nghỉ'} for d in off]
    pos={};truth={}
    for w in range(1,36):
        rows=[];hdc={}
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
                q=seq(k,m);i=pos.get((m,lop),0)
                if not nghi and i<len(q): c=q[i];pos[(m,lop)]=i+1
            rows.append(dict(thu=t,buoi=b,tkb=str(s),mon=m,lop=lop,kieu='Lên lớp',ppct='' if nghi else c))
        truth[w]=rows
    miss={w for w in range(2,35) if rng.random()<rng.choice([0,.05,.2])}
    fmt=rng.random()<.5
    for w in range(1,36):
        led={x:{'rows':[dict(r,thu=str(r['thu'])) for r in truth[x]]} for x in range(1,36) if x not in miss and (x<w or (rng.random()<.1)) and x!=w}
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
    cells=sai=blank=0;ex=[]
    for (seed,w,tr,gp,role),r in zip(exp,res):
        if r['gaps']!=gp: ex.append(('tuần thiếu',seed,w,gp,r['gaps']));sai+=1
        for (c,m,l,t),(o,lv,fl) in zip(tr,r['rows']):
            cells+=1
            if c==o: continue
            if o=='' and lv=='bad': blank+=1;continue
            sai+=1
            if len(ex)<12: ex.append((seed,w,role,m,l,t,'đúng',c,'web',o,lv,fl))
    print(f'{n} giáo viên, {len(cases)} tuần, {cells} tiết: SAI {sai}, để trống có báo {blank}')
    for e in ex[:12]: print('  ',e)
    return sai
if __name__=='__main__': sys.exit(1 if main(int(sys.argv[1]) if len(sys.argv)>1 else 300) else 0)
