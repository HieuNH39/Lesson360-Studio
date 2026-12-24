"""Tóc: mỗi mẫu một lưới, chuyển theo hộp sọ của khuôn mặt chung. X = độ bay (0 gốc … 255 ngọn)."""
from goc import *
import cv2
O='/home/claude/nguoi/ra/'
TEN={'shino':'Sendagaya_Shino','shibu':'Sendagaya_Shibu','fumi':'Sakurada_Fumiriya','vic':'Victoria_Rubin','vita':'Vita','vivi':'Vivi','dark':'Darkness_Shibu','hf':'HairSample_Female','hm':'HairSample_Male'}
def manh(M):
    """các lọn: list d (đã tách theo lưới con liền nhau)"""
    r=[]
    for i,n in M.mat(2):
        d=M.da(2,i);d['mat']=n;r.append(d)
    for i,n in M.mat(1):
        if 'HairBack' in n: d=M.da(1,i);d['mat']='BACK';r.append(d)
    return r
def lien(T,n):
    p=np.arange(n)
    def f(a):
        while p[a]!=a:p[a]=p[p[a]];a=p[a]
        return a
    for a,b,c in T:
        x,y,z=f(a),f(b),f(c);p[y]=x;p[f(z)]=x
    return np.array([f(a) for a in range(n)])
def tachlon(d):
    # gộp điểm trùng vị trí để liền lưới
    k=np.round(d['P']*2000).astype(int);_,iv=np.unique(k,axis=0,return_inverse=True);iv=iv.ravel();r=lien(iv[d['T']],iv.max()+1)[iv];o=[]
    for g in np.unique(r):
        ix=np.where(r==g)[0];mp=-np.ones(len(r),int);mp[ix]=np.arange(len(ix));T=d['T'][r[d['T'][:,0]]==g]
        o.append({**{k:d[k][ix] for k in('P','N','U','B')},'T':mp[T],'mat':d['mat']})
    return o
def bay(l):
    P=l['P'];v=l['U'][:,1];v=(v-v.min())/max(1e-6,v.max()-v.min());L=np.linalg.norm(P.max(0)-P.min(0))
    # gốc là đầu gần đỉnh sọ hơn
    c=DAU+[0,.55,0];a=P[v<.2],P[v>.8]
    if len(a[0]) and len(a[1]) and a[0][:,1].mean()<a[1][:,1].mean(): v=1-v
    return np.clip(v*np.clip(L/1.0,.15,1)*255,0,255)
if __name__=='__main__':
    for t,f in TEN.items():
        M=Mau(f);ls=[x for d in manh(M) for x in(tachlon(d) if d['mat']!='BACK' else [d])]
        for l in ls:l['X']=np.zeros(len(l['P'])) if l['mat']=='BACK' else bay(l)
        g=gop([l for l in ls if l['mat']!='BACK']);g['X']=np.concatenate([l['X'] for l in ls if l['mat']!='BACK']).reshape(-1,1);g['B']=None
        print(t,len(ls),'lọn',len(g['P']),len(g['T']),g['P'].min(0).round(2),g['P'].max(0).round(2),ghi(O+'toc_'+t+'.bin',g),[(m,sum(l['mat']==m for l in ls)) for m in sorted({l['mat'] for l in ls})])
        bk=[l for l in ls if l['mat']=='BACK']
        if bk and t=='shino': b=bk[0];b['B']=None;ghi(O+'toc_gay.bin',b)
    v=Mau('Sendagaya_Shino')
    for i,x in enumerate(v.j['images']):
        if x.get('name') and x['name'].endswith(('Hair_00_01','HairBack_00')):
            print(i,x['name'])
            g=cv2.imdecode(np.frombuffer(v.img(i),np.uint8),-1)
            if 'HairBack' in x['name']: cv2.imwrite(O+'toc_gay.png',g);continue
            h=Mau('HairSample_Female');sp=cv2.imdecode(np.frombuffer(h.img(22),np.uint8),0);sp=cv2.resize(sp,(g.shape[1],g.shape[0]));l=cv2.cvtColor(g[...,:3],cv2.COLOR_BGR2GRAY);cv2.imwrite(O+'toc.png',np.dstack([np.zeros_like(l),sp,l]))
