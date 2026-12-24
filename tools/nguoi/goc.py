"""Đọc mẫu VRoid CC0, nắn về vóc dáng "3 đầu" dùng chung và xuất từng mảnh gọn cho web."""
import sys,json,struct;sys.path.insert(0,'/home/claude/vrm')
from doc import V
import numpy as np
B='/home/claude/vrm/src/vrm-samples-master/vroid/beta/'
F=np.array([-1,1,-1.])
# --- Khung chuẩn (đơn vị của sân chơi, hông -0.5, đế giày -1.6)
HONG=np.array([0,-0.42,0.]);DAU=np.array([0,0.40,0.02]);CO=np.array([0,0.30,0.0])
VAI=np.array([0.055,0.235,0.0]);TAYT=np.array([0.255,0.205,0.0]);DT1,DT2=0.40,0.36
DUI=np.array([0.135,-0.5,0.0]);GOI=np.array([0.125,-0.96,0.02]);CHAN=np.array([0.12,-1.43,-0.02])
HS=4.75      # đầu
XUONG=['than','nguc','co','dau','vaiL','tayL','khuyuL','banL','vaiR','tayR','khuyuR','banR','duiL','goiL','chanL','duiR','goiR','chanR']
IDX={k:i for i,k in enumerate(XUONG)}
def goc_xuong():
    J={'than':np.zeros(3),'nguc':np.array([0,0.02,0]),'co':CO,'dau':DAU}
    for c,s in(('L',1),('R',-1)):
        f=np.array([s,1,1.]);J['vai'+c]=VAI*f;J['tay'+c]=TAYT*f;J['khuyu'+c]=TAYT*f+[s*DT1,0,0];J['ban'+c]=TAYT*f+[s*(DT1+DT2),0,0]
        J['dui'+c]=DUI*f;J['goi'+c]=GOI*f;J['chan'+c]=CHAN*f
    return J
J0=goc_xuong()
class Mau(V):
    def __init__(s,f):
        super().__init__(B+f+'.vrm');N=s.j['nodes'];s.N=N;s.par={c:i for i,n in enumerate(N) for c in n.get('children',[])}
        s.hb={b['bone']:b['node'] for b in s.j['extensions']['VRM']['humanoid']['humanBones']};s.bn={v:k for k,v in s.hb.items()}
        s.O={i:s.wp(i) for i in range(len(N))};s.dung()
    def wp(s,i):
        p=np.array(s.N[i].get('translation',[0,0,0]),float)
        while i in s.par: i=s.par[i];p=p+np.array(s.N[i].get('translation',[0,0,0]))
        return p*F
    def dung(s,day_chan=2.35,day_tay=2.3,day_than=2.55):
        """Mỗi xương gốc -> (gốc mới, tỉ lệ x,y,z, xương web)"""
        h=lambda k:s.O[s.hb[k]];D=np.diag;s.M={}
        hip,sp,ch,uc,nk,hd=[h(k) for k in('hips','spine','chest','upperChest','neck','head')]
        # thân: ánh xạ y từ hông..cổ
        y0,y1=h('leftUpperLeg')[1],nk[1];ky=(CO[1]-DUI[1])/(y1-y0)
        for k,o,w in(('hips',hip,[('than',1)]),('spine',sp,[('than',.6),('nguc',.4)]),('chest',ch,[('nguc',.8),('than',.2)]),('upperChest',uc,[('nguc',1)])):
            s.M[s.hb[k]]=(np.array([0,DUI[1]+(o[1]-y0)*ky,(o[2]-hip[2])*day_than*.8]),D([day_than,ky,day_than*.98]),w)
        s.M[s.hb['neck']]=(CO,D([2.5,(DAU[1]-CO[1])/(hd[1]-nk[1]),2.5]),[('co',1)])
        s.M[s.hb['head']]=(DAU,D([HS]*3),[('dau',1)])
        for e in('leftEye','rightEye'):
            if e in s.hb: s.M[s.hb[e]]=(DAU+(h(e)-hd)*HS,D([HS]*3),[('dau',1)])
        for c,side,g in(('L','left',1),('R','right',-1)):
            sh,ua,la,ha=[h(side+k) for k in('Shoulder','UpperArm','LowerArm','Hand')]
            J=J0;s.M[s.hb[side+'Shoulder']]=(J['vai'+c],D([(TAYT[0]-VAI[0])/abs(ua[0]-sh[0]),day_than*.9,day_than*.95]),[('vai'+c,1)])
            s.M[s.hb[side+'UpperArm']]=(J['tay'+c],D([DT1/abs(la[0]-ua[0]),day_tay,day_tay]),[('tay'+c,1)])
            s.M[s.hb[side+'LowerArm']]=(J['khuyu'+c],D([DT2/abs(ha[0]-la[0]),day_tay,day_tay]),[('khuyu'+c,1)])
            kt=2.15;s.M[s.hb[side+'Hand']]=(J['ban'+c],D([kt]*3),[('ban'+c,1)])
            for fg in('Thumb','Index','Middle','Ring','Little'):
                for q,sg in enumerate(('Proximal','Intermediate','Distal')):
                    b=s.hb.get(side+fg+sg)
                    if b is None: continue
                    # ngón hơi cong tự nhiên
                    p=s.par[b];No,A,_=s.M[p];n=No+A@(s.O[b]-s.O[p]);a=(-g*(.22+.1*q)) if fg!='Thumb' else 0
                    R=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]]);s.M[b]=(n,R@A if q==0 or fg=='Thumb' else R@A,[('ban'+c,1)])
            ul,ll,ft,to=[h(side+k) for k in('UpperLeg','LowerLeg','Foot','Toes')]
            s.M[s.hb[side+'UpperLeg']]=(J['dui'+c],D([day_chan,(DUI[1]-GOI[1])/(ul[1]-ll[1]),day_chan]),[('dui'+c,1)])
            s.M[s.hb[side+'LowerLeg']]=(J['goi'+c],D([day_chan,(GOI[1]-CHAN[1])/(ll[1]-ft[1]),day_chan]),[('goi'+c,1)])
            kf=(CHAN[1]+1.6)/ft[1];s.M[s.hb[side+'Foot']]=(J['chan'+c],D([1.95,kf,1.75]),[('chan'+c,1)])
            s.M[s.hb[side+'Toes']]=(J['chan'+c]+np.array([1.95,kf,1.75])*(to-ft),D([1.95,kf,1.75]),[('chan'+c,1)])
        for i in range(len(s.N)):s.cho(i)
    def cho(s,i):
        """Xương phụ (váy, tay áo, ngực, tóc) đi theo xương cha"""
        if i in s.M: return s.M[i]
        if i not in s.par: s.M[i]=(np.zeros(3),np.eye(3),[('than',1)]);return s.M[i]
        n,A,w=s.cho(s.par[i]);nm=s.N[i].get('name','')
        A2=A
        if 'Bust' in nm: A2=A@np.diag([.92,.95,.42 if 'Bust1' in nm else .6])
        s.M[i]=(n+A@(s.O[i]-s.O[s.par[i]]),A2,w);return s.M[i]
    def da(s,mi,pi):
        """Một mảnh lưới -> điểm mới, pháp tuyến, uv, xương, trọng số, tam giác, tên xương gốc nặng nhất"""
        m=s.j['meshes'][mi];p=m['primitives'][pi];a=p['attributes'];nd=next(n for n in s.N if n.get('mesh')==mi);jt=np.array(s.j['skins'][nd['skin']]['joints'])
        T=s.acc(p['indices']).reshape(-1,3).astype(int);u,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3)
        P=s.acc(a['POSITION'])[u].astype(float)*F;Nn=s.acc(a['NORMAL'])[u].astype(float)*F;U=s.acc(a['TEXCOORD_0'])[u].astype(float)
        Jn=jt[s.acc(a['JOINTS_0'])[u].astype(int)];W=s.acc(a['WEIGHTS_0'])[u].astype(float);W/=W.sum(1,keepdims=True)
        ks=sorted(set(Jn.ravel()));Q=np.zeros_like(P);QN=np.zeros_like(P);BW=np.zeros((len(P),len(XUONG)))
        for k in ks:
            w=(W*(Jn==k)).sum(1)
            if not w.any(): continue
            n,A,web=s.M[k];Q+=w[:,None]*(n+(P-s.O[k])@A.T);QN+=w[:,None]*(Nn@np.linalg.inv(A))
            for b,f in web: BW[:,IDX[b]]+=w*f
        QN/=np.linalg.norm(QN,axis=1,keepdims=True)+1e-9
        nm=np.array([s.N[k].get('name','') for k in range(len(s.N))]);return dict(P=Q,N=QN,U=U,B=BW,T=T,goc=nm[Jn[np.arange(len(P)),W.argmax(1)]],P0=P,u=u,Jn=Jn,W=W)
    def mat(s,mi): return [(i,s.j['materials'][p['material']]['name']) for i,p in enumerate(s.j['meshes'][mi]['primitives'])]
def phap(P,T):
    k=np.round(P*4000).astype(int);_,iv=np.unique(k,axis=0,return_inverse=True);iv=iv.ravel();fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros((iv.max()+1,3))
    for c in range(3):np.add.at(N,iv[T[:,c]],fn)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12;return N[iv]
def muot(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def dang(d):
    """vóc học trò dùng chung nam nữ: ngực phẳng, hông gọn, eo thẳng"""
    P=d['P'].copy();a=np.clip(d['B'][:,[IDX[k] for k in('tayL','khuyuL','banL','tayR','khuyuR','banR')]].sum(1)*1.6,0,1);x,y,z=P.T
    r=muot(-.24,-.10,y)*muot(.33,.20,y)*(1-a);z0=.145-.05*np.clip(np.abs(x)/.22,0,1.2)**2;ph=np.where(z>z0,z0+(z-z0)*.20,z);z=z+(ph-z)*r
    eo=muot(-.42,-.22,y)*muot(.06,-.10,y);hg=muot(-.18,-.40,y)*muot(-.95,-.62,y);x=x*(1+(.13*eo-.12*hg)*(1-a));z=np.where(z<0,z*(1-.22*hg*(1-a)),z)
    P=np.stack([x,y,z],1)
    # xoa phẳng nếp ngực: làm mượt lưới vùng thân trước
    k=np.round(P*4000).astype(int);_,iv=np.unique(k,axis=0,return_inverse=True);iv=iv.ravel();m=iv.max()+1;Q=np.zeros((m,3));Q[iv]=P;w=np.zeros(m);w[iv]=muot(-.20,-.08,y)*muot(.27,.17,y)*(1-a)*muot(-.02,.05,z)
    E=np.unique(np.sort(iv[np.vstack([d['T'][:,[0,1]],d['T'][:,[1,2]],d['T'][:,[2,0]]])],1),axis=0);E=E[E[:,0]!=E[:,1]]
    for _ in range(26):
        S=np.zeros((m,3));c=np.zeros(m);np.add.at(S,E[:,0],Q[E[:,1]]);np.add.at(S,E[:,1],Q[E[:,0]]);np.add.at(c,E[:,0],1);np.add.at(c,E[:,1],1);Q=Q+(S/np.maximum(c,1)[:,None]-Q)*w[:,None]*.6
    P=Q[iv];o=dict(d);o['P']=P;n=phap(P,d['T']);o['N']=np.where((np.linalg.norm(n,axis=1,keepdims=True)>.5)&((n*d['N']).sum(1,keepdims=True)>0),n,d['N']);return o
def gop(l):
    o={};n=0;Ts=[]
    for d in l: Ts.append(d['T']+n);n+=len(d['P'])
    for k in('P','N','U','B'): o[k]=np.vstack([d[k] for d in l])
    o['T']=np.vstack(Ts);return o
def ghi(ten,d,ex=None):
    """bin: 'NG1\\0' + độ dài đầu json + json + mảng"""
    P=d['P'];lo,hi=P.min(0),P.max(0);r=(hi-lo).max()/65535 or 1
    q=np.round((P-lo)/r).astype(np.uint16);nn=np.round(d['N']*127).astype(np.int8);u=d['U'];ul,uh=u.min(0),u.max(0);uq=np.round((u-ul)/(np.maximum(uh-ul,1e-6))*65535).astype(np.uint16)
    out=[('P',np.hstack([q,np.zeros((len(q),1),np.uint16)])),('N',np.hstack([nn,np.zeros((len(nn),1),np.int8)])),('U',uq)]
    if d.get('B') is not None:
        W=d['B'];o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True)+1e-9;w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1);out+=[('J',o.astype(np.uint8)),('W',w8.astype(np.uint8))]
    if d.get('X') is not None: out.append(('X',d['X'].astype(np.uint8)))
    T=d['T'].astype(np.uint16 if len(P)<65536 else np.uint32);out.append(('T',T))
    for k,v in (d.get('M') or {}).items(): out.append(('M_'+k,v))
    h={'lo':lo.round(6).tolist(),'r':r,'ul':ul.tolist(),'uh':uh.tolist(),'n':len(P)};h.update(ex or {});bl=b'';h['a']={}
    for k,a in out:
        while len(bl)%4: bl+=b'\0'
        h['a'][k]=[a.dtype.name,a.shape[1] if a.ndim>1 else 1,len(bl),a.size];bl+=a.tobytes()
    js=json.dumps(h,separators=(',',':')).encode();js+=b' '*(-(len(js)+8)%4);open(ten,'wb').write(b'NG1\0'+struct.pack('<I',len(js))+js+bl);return len(js)+8+len(bl)
