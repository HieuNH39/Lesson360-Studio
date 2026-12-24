"""20 kiểu tóc: ghép từ các lọn của mẫu CC0, thêm bím tết, uốn xoăn, dựng nhọn; giảm lưới; xuất toc_<số>.bin"""
import pickle,subprocess,sys,struct
from goc import *
from toc import bay
O='/home/claude/nguoi/ra/'
R=pickle.load(open('/home/claude/nguoi/lon.pkl','rb'))
rg=lambda *a:[i for x in a for i in(range(x[0],x[1]+1) if isinstance(x,tuple) else [x])]
L=lambda t,ix:[dict(R[t][i]) for i in ix]
def bd(l,f):
    o=[]
    for d in l:
        d=dict(d);d['P']=f(d['P'],d);d['N']=phap2(d);o.append(d)
    return o
def phap2(d):
    n=phap(d['P'],d['T']);return n
def xoay(P,ax,a,c):
    q=P-c;s,k=np.sin(a),np.cos(a);x,y,z=q.T
    if ax=='x': q=np.stack([x,y*k-z*s,y*s+z*k],1)
    if ax=='y': q=np.stack([x*k+z*s,y,-x*s+z*k],1)
    if ax=='z': q=np.stack([x*k-y*s,x*s+y*k,z],1)
    return q+c
C=np.array([0,.93,0.])
CHOP=rg((22,49),(66,107))            # tóc chải sát đầu của mẫu hai đuôi
def ong(D,r,n=10,uv=(0.,1.),k=3.):
    """ống theo đường D (m,3), bán kính r(t)"""
    D=np.array(D,float);m=len(D);t=np.gradient(D,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);up=np.array([0,0,1.]);P=[];N=[];U=[]
    s=np.cross(t[0],up);s/=np.linalg.norm(s)+1e-9
    for i in range(m):
        s=s-t[i]*(s@t[i]);s/=np.linalg.norm(s);b=np.cross(t[i],s);a=np.linspace(0,2*np.pi,n+1);d=np.cos(a)[:,None]*s+np.sin(a)[:,None]*b;R0=r(i/(m-1)) if callable(r) else r;P.append(D[i]+d*R0);N.append(d);U.append(np.stack([a/(2*np.pi)*.18+uv[0],np.full(n+1,(i/(m-1)*k)%1.0 if False else .08+.84*(i/(m-1)))],1))
    P=np.vstack(P);N=np.vstack(N);U=np.vstack(U);T=[]
    for i in range(m-1):
        for j in range(n):
            a=i*(n+1)+j;T+=[[a,a+1,a+n+1],[a+1,a+n+2,a+n+1]]
    d=dict(P=P,N=N,U=U,T=np.array(T),mat='BIM',B=None);g=np.cross(P[d['T'][0,1]]-P[d['T'][0,0]],P[d['T'][0,2]]-P[d['T'][0,0]])@N[d['T'][0,0]]
    if g<0: d['T']=d['T'][:,[0,2,1]]
    return d
def bim(D,w=.075,day=.055,vong=7,X=(0,220),n=9):
    """bím tết ba lọn chạy theo đường D"""
    from scipy.interpolate import CubicSpline
    D=np.array(D,float);s=np.linspace(0,1,len(D));f=CubicSpline(s,D);M=vong*14;t=np.linspace(0,1,M);c=f(t);tg=f(t,1);tg/=np.linalg.norm(tg,axis=1,keepdims=True);o=[]
    ref=c-C;ref/=np.linalg.norm(ref,axis=1,keepdims=True);sd=np.cross(tg,ref);sd/=np.linalg.norm(sd,axis=1,keepdims=True)+1e-9;nr=np.cross(sd,tg)
    th=1-.35*t
    for q in range(3):
        a=2*np.pi*(t*vong/1.5+q/3);p=c+sd*(np.sin(a)*w)[:,None]*th[:,None]+nr*(np.sin(2*a)*w*.42)[:,None]*th[:,None]
        d=ong(p,lambda x:day*(1-.35*x)*(1 if x<.96 else .5),n,(q*.3+.05,0));d['X']=(X[0]+(X[1]-X[0])*np.repeat(t,n+1)).astype(float);o.append(d)
    # chùm đuôi bím
    return o
def xoan(l,bien=.05,tan=9.,tu=.35,phong_=0.):
    def f(P,d):
        x=d['X']/255. if d['X'].max()>0 else np.zeros(len(P));c=P.mean(0);y=P[:,1];k=muot(1.15,.55,y);ph=c[0]*23+c[2]*17;r=P-C;r[:,1]=0;r/=np.linalg.norm(r,axis=1,keepdims=True)+1e-6;s=np.stack([-r[:,2],np.zeros(len(P)),r[:,0]],1)
        a=y*tan+ph;return P+k[:,None]*(r*(np.cos(a)*bien+phong_)[:,None]+s*(np.sin(a)*bien)[:,None])
    return bd(l,f)
def nhon(l,ra=.16,len_=.22):
    def f(P,d):
        v=d['U'][:,1];v=(v-v.min())/max(1e-6,v.max()-v.min());i,j=P[v<.2],P[v>.8]
        if len(i) and len(j) and i[:,1].mean()<j[:,1].mean(): v=1-v
        c=P.mean(0)-C;c[1]=max(c[1],.05);c/=np.linalg.norm(c);return P+(v**2)[:,None]*(c*ra+np.array([0,len_,0])*np.clip((P.mean(0)[1]-.85)/.3,0,1))
    return bd(l,f)
def den(l,d,s=1.,ax=None,a=0,c=(0,0,0),lat=False):
    c=np.array(c,float);d=np.array(d,float)
    def f(P,q):
        P=(P-c)*s+c
        if ax: P=xoay(P,ax,a,c)
        return P+d
    return bd(l,f)
DUOI=rg((50,53),(58,61));CX=dict(vicmai=rg((15,24)))
def gai(g,cao,x=0.,ng=0.,day=.085):
    """một chóp tóc dựng trên đường giữa đầu; g: góc từ trán (0.6) ra gáy"""
    d=np.array([x,np.sin(g),np.cos(g)]);t=np.array([0,np.cos(g),-np.sin(g)]);p0=C+np.array([0,-.02,-.03])+d*np.array([.42,.47,.47]);D=[p0+d*cao*k+(-t*(-.38)*cao+np.array([ng,0,0]))*k*k for k in np.linspace(0,1,9)]
    q=ong(D,lambda k:day*(1-k)**.75*(1+.5*np.sin(k*3.1))+.002,8,(.1+(g*.37)%.5,0));q['X']=np.zeros(len(q['P']));P=q['P'];return q
def chai(dich,n=17,goc_=1.35,cao=.035,day=.082,cuoi=1.):
    """tóc chải: các dải ôm sọ từ chân tóc trước trán về hướng dich"""
    dich=np.array(dich,float);dich/=np.linalg.norm(dich);o=[]
    for q,f in enumerate(np.linspace(-goc_,goc_,n)):
        el=.80-.42*abs(f/goc_)**2.2;h=np.array([np.sin(f)*np.cos(el),np.sin(el),np.cos(f)*np.cos(el)]);w=np.arccos(np.clip(h@dich,-1,1));D=[]
        for k in np.linspace(0,cuoi,16):
            v=(np.sin((1-k)*w)*h+np.sin(k*w)*dich)/np.sin(w);D.append(C+np.array([0,-.02,-.02])+v*np.array([.455,.475,.49])*(1+cao*np.sin(np.pi*min(1,k*1.25+.12))+.006*((q*7)%3)))
        d=ong(D,lambda k:day*(.55+.45*np.sin(np.pi*min(1,k*.8+.25)))*(1 if k<.93 else .6),8,((q*.17)%.8,0));c=np.array(D);i=np.repeat(np.arange(len(c)),9);r=c[i]-C;r/=np.linalg.norm(r,axis=1,keepdims=True);d['P']=d['P']-r*(((d['P']-c[i])*r).sum(1)*.62)[:,None];d['N']=phap(d['P'],d['T']);d['X']=np.zeros(len(d['P']));o.append(d)
    return o
def kieu():
    K={};mv=den(L('vivi',rg((38,48))),[0,.075,.015],1.03,None,0,(0,1.36,.2))
    hf=lambda *a:L('hf',rg(*a));CHOPl=L('hf',CHOP)
    K[0]=(L('hm',range(len(R['hm']))),[])
    vv=rg((0,37),49,(72,77));K[1]=(L('vivi',vv+rg((38,48))),[])
    K[2]=(L('shibu',[i for i in range(46) if i not in(40,41,42)]),L('shibu',[40,41,42]))
    duoi=den(L('hf',DUOI),[-.33,.02,-.38],1.1,'y',np.pi/2,(.33,1.24,-.05))
    noT=den(L('vivi',[71]),[0,0,0])
    dy=lambda d,s=1.:den(L('vivi',[71]),np.array(d)-np.array([.36,1.22,.03]),s,None,0,(.36,1.22,.03))
    K[3]=(CHOPl+hf((6,21))+duoi,dy([0,1.24,-.45],1.5))
    b1=bim([[.40,.72,-.12],[.50,.50,-.02],[.50,.22,.12],[.46,-.06,.17],[.44,-.32,.16]],.062,.050,6);b2=bim([[-.40,.72,-.12],[-.50,.50,-.02],[-.50,.22,.12],[-.46,-.06,.17],[-.44,-.32,.16]],.062,.050,6)
    K[4]=(CHOPl+mv+hf((14,21))+b1+b2,dy([.44,-.36,.16],.95)+dy([-.44,-.36,.16],.95))
    K[6]=(xoan(L('vivi',vv+rg((38,48))),.045,15.,phong_=.05),[])
    sb=rg((19,42));K[7]=(L('shino',sb+rg((12,18)))+hf((6,13)),[])
    K[8]=(nhon([l for l in L('hm',range(len(R['hm']))) if l['P'][:,1].max()<1.55]),[])
    bu=L('vivi',rg((52,60)));K[9]=(CHOPl+hf(14,15),den(L('vivi',[71]),[-.36,.22,-.06],1.25,None,0,(.36,1.22,.03)));K[9]=(K[9][0]+den(bu,[-.52,.62,-.08],1.05,'z',1.35,(.50,.98,.02)),K[9][1])
    giua=[l for l in L('hm',range(len(R['hm']))) if abs(l['P'][:,0].mean())<.13];K[10]=([gai(g,.30+.17*np.sin((g-.5)*1.25),x,x*.5) for g in np.arange(.62,3.2,.26) for x in(-.10,.10)]+[gai(g,.38+.17*np.sin((g-.5)*1.25)) for g in np.arange(.75,3.2,.26)],[])
    K[11]=(CHOPl+[dict(x) for x in mv]+hf((14,21))+den(bu,[-.10,.38,-.02],1.02,'z',.55,(.50,.98,.02))+den(L('vivi',rg((61,69))),[.10,.38,-.02],1.02,'z',-.55,(-.50,.98,.02)),dy([.34,1.27,0],1.15)+dy([-.34,1.27,0],1.15))
    K[12]=(CHOPl+chai([0,.05,-1]),[]);K[9]=(K[9][0]+chai([0,1,-.12],23,2.6,.02,.075),K[9][1])
    K[13]=(L('fumi',[i for i in range(83) if i not in(16,82)]),[])
    a=np.linspace(-.5*np.pi-0,1.5*np.pi,25);vm=[[np.cos(q)*.47,1.17+.10*np.sin(q),.02+np.sin(q)*.44] for q in a];vm[-1]=vm[0]
    vb=bim(vm,.055,.045,17,(0,0));[x.update(X=np.zeros(len(x['P']))) for x in vb];K[14]=(CHOPl+hf((6,21))+vb,[])
    K[15]=(CHOPl+L('vic',CX['vicmai']+rg((25,28),(30,33))+rg((42,52),58,59)),L('vic',rg((53,57))))
    K[16]=(xoan(L('vic',rg((0,41))),.055,13.,phong_=.03),[])
    K[17]=(hf((6,107)),dy([.38,1.24,-.06],1.1)+dy([-.38,1.24,-.06],1.1))
    K[18]=(L('fumi',[i for i in range(83) if i not in(16,0,4,55,82,1,24)]),[])
    K[19]=(L('shino',rg((0,42)))+vb,L('shino',[46,47]))
    K['th']=(hf((6,17)),[])
    return K
def giam(d,ti,er=.004):
    n=len(d['P']);A=np.hstack([d['N'],d['U']]).astype(np.float32);open('/tmp/g.in','wb').write(struct.pack('<II',n,len(d['T']))+d['P'].astype(np.float32).tobytes()+A.tobytes()+d['T'].astype(np.uint32).tobytes())
    subprocess.run(['node','/home/claude/nguoi/mo/giam.mjs','/tmp/g.in','/tmp/g.out',str(ti),str(er)],check=True);T=np.frombuffer(open('/tmp/g.out','rb').read(),np.uint32).reshape(-1,3);u,iv=np.unique(T,return_inverse=True)
    o={k:d[k][u] for k in('P','N','U','X')};o['T']=iv.reshape(-1,3);o['B']=None;return o
def gopT(l):
    for d in l: d['B']=np.zeros((len(d['P']),1));d['X']=np.asarray(d['X'],float).reshape(-1)
    g=gop(l);g['X']=np.concatenate([d['X'] for d in l]).reshape(-1,1);return g
if __name__=='__main__':
    tot=0;chi=[int(x) if x.isdigit() else x for x in sys.argv[1:]]
    for k,(l,p) in kieu().items():
        if chi and k not in chi: continue
        for d in l:
            if 'X' not in d or len(d['X'])!=len(d['P']): d['X']=bay(d)
        g=gopT(l);n0=len(g['T']);g=giam(g,min(1,9000/n0),.006);b=ghi(O+f'toc_{k}.bin',g);tot+=b;s=''
        if p: q=gopT(p);q['X'][:]=0;q=giam(q,min(1,900/len(q['T'])),.01);s=ghi(O+f'toc_{k}n.bin',q);tot+=s
        print(k,n0,'->',len(g['T']),len(g['P']),b,s)
    print(tot)
