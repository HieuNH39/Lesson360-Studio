"""Rập quần áo: mỗi rập một lưới có xương, uv trải theo hình trụ (u quanh người, 0.5 là chính diện; v từ trên xuống) + tấm nếp vải nướng từ mẫu."""
from goc import *
import cv2
O='/home/claude/nguoi/ra/'
F_=Mau('HairSample_Female');M_=Mau('HairSample_Male');S_=Mau('Sendagaya_Shino')
def anh(M,i): 
    g=cv2.imdecode(np.frombuffer(M.img(i),np.uint8),-1).astype(np.float32);return g
def loc(d,giu):
    """giữ các tam giác có cả 3 đỉnh thoả"""
    T=d['T'][giu[d['T']].all(1)];u,iv=np.unique(T,return_inverse=True);o={k:v[u] for k,v in d.items() if k!='T' and isinstance(v,np.ndarray) and len(v)==len(d['P'])};o['T']=iv.reshape(-1,3);return o
def phong(d,r):
    """phình theo pháp tuyến (gộp pháp tuyến điểm trùng)"""
    k=np.round(d['P']*3000).astype(int);_,iv=np.unique(k,axis=0,return_inverse=True);iv=iv.ravel();N=np.zeros((iv.max()+1,3));np.add.at(N,iv,d['N']);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;d=dict(d);d['P']=d['P']+N[iv]*(r if np.isscalar(r) else np.asarray(r)[:,None]);d['N']=N[iv];return d
def noi(d):
    """tách điểm ở đường nối u=0/1"""
    U=d['U'].copy();T=d['T'].copy();n=len(U);them=[];mp={}
    for t in range(len(T)):
        u=U[T[t],0]
        if u.max()-u.min()>.5:
            for c in range(3):
                i=T[t,c]
                if U[i,0]<.5:
                    if i not in mp: mp[i]=n+len(them);them.append(i)
                    T[t,c]=mp[i]
    o=dict(d)
    for k in('P','N','B','U0','U'):
        if k in d: o[k]=np.vstack([d[k],d[k][them]]) if them else d[k]
    if them:o['U'][n:,0]+=1
    o['T']=T;return o
def tru(P,cx,cz): return .5+np.arctan2(P[:,0]-cx,P[:,2]-cz)/(2*np.pi)
arm=lambda d:d['B'][:,[IDX[k] for k in('tayL','khuyuL','banL','tayR','khuyuR','banR')]].sum(1)
def nuong(ds,tex,W,H,nen=1.):
    """nướng độ đậm nhạt của mẫu (theo uv gốc U0) sang uv trải trụ U"""
    out=np.full((H,W),np.nan,np.float32);h,w=tex.shape
    for d in ds:
        A=d['U']*[W,H];B=d['U0']*[w,h]
        for t in d['T']:
            a=A[t];b=B[t]
            for dx in(0,-W):
                q=a+[dx,0];x0,y0=np.floor(q.min(0)).astype(int);x1,y1=np.ceil(q.max(0)).astype(int)
                if x1<0 or x0>=W: continue
                x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,W-1),min(y1,H-1)
                if x1<x0 or y1<y0: continue
                yy,xx=np.mgrid[y0:y1+1,x0:x1+1];D=(q[1,1]-q[2,1])*(q[0,0]-q[2,0])+(q[2,0]-q[1,0])*(q[0,1]-q[2,1])
                if abs(D)<1e-6: continue
                l0=((q[1,1]-q[2,1])*(xx-q[2,0])+(q[2,0]-q[1,0])*(yy-q[2,1]))/D;l1=((q[2,1]-q[0,1])*(xx-q[2,0])+(q[0,0]-q[2,0])*(yy-q[2,1]))/D;l2=1-l0-l1
                m=(l0>-.02)&(l1>-.02)&(l2>-.02)
                if not m.any(): continue
                sx=np.clip((l0*b[0,0]+l1*b[1,0]+l2*b[2,0]).round().astype(int),0,w-1);sy=np.clip((l0*b[0,1]+l1*b[1,1]+l2*b[2,1]).round().astype(int),0,h-1);out[yy[m],xx[m]]=tex[sy[m],sx[m]]
    miss=np.isnan(out)
    if miss.any():
        g=np.nan_to_num(out,nan=0);w8=(~miss).astype(np.float32);k=41;gb=cv2.GaussianBlur(g,(k,k),0);wb=cv2.GaussianBlur(w8,(k,k),0);out=np.where(miss,np.where(wb>.01,gb/np.maximum(wb,.01),nen),out)
    return cv2.GaussianBlur(out,(3,3),0)
def dam(g,sang=None,k=1.):
    """ảnh mẫu -> hệ số nếp 0..1 (1 = không tối)"""
    l=g[...,:3].mean(2)
    a=g[...,3]>200 if g.shape[2]==4 else np.ones(l.shape,bool)
    if sang is None: # vải trắng
        s=np.percentile(l[a],88);return np.clip(l/s,.35,1.03)
    m=cv2.GaussianBlur(np.where(a,l,l[a].mean()),(0,0),sang);r=l/np.maximum(m,1);return np.clip(1+(r-1)*k,.45,1.18)
def xuat(ten,d,**k):
    o={q:d[q] for q in('P','N','U','B','T')};print(f'{ten:9s}',len(o['P']),len(o['T']),o['P'].min(0).round(2),o['P'].max(0).round(2),'u',o['U'].min(0).round(2),o['U'].max(0).round(2),ghi(O+ten+'.bin',o,k))
def luuNep(ten,g): cv2.imwrite(O+'nep_'+ten+'.png',np.clip(g*235,0,255).astype(np.uint8))
def uvThan(d,y0,y1,cz=.03): d['U0']=d['U'];d['U']=np.stack([tru(d['P'],0,cz),(y0-d['P'][:,1])/(y0-y1)],1);return noi(d)
def uvTay(d,a0,a1):
    P=d['P'];s=np.sign(P[:,0]);d['U0']=d['U'];cy=.205;d['U']=np.stack([.5+np.arctan2(P[:,1]-cy,P[:,2]-.0)*s/(2*np.pi),(np.abs(P[:,0])-a0)/(a1-a0)],1);return noi(d)
def uvChan(d,y0,y1):
    P=d['P'];s=np.where(P[:,0]>=0,1,-1);t=np.clip((-.5-P[:,1])/.9,0,1);cx=s*(.150-.02*t);cz=.0-.03*t;d['U0']=d['U'];d['U']=np.stack([.5+np.arctan2(P[:,0]-cx,P[:,2]-cz)/(2*np.pi),(y0-P[:,1])/(y0-y1)],1);return noi(d)
if __name__=='__main__':
    wF=dam(anh(F_,17));wM=dam(anh(M_,17));dQ=dam(anh(M_,18),40,1.25);dV=dam(anh(S_,17),40,2.);dX=dam(anh(S_,20),30,2.)
    da=dang(gop([F_.da(1,i) for i in range(4)]));A=arm(da);y=da['P'][:,1];x=np.abs(da['P'][:,0])
    # 1. áo ôm: vỏ thân
    d=loc(da,(A<.9)&(y>-.60)&(y<.365)&(da['B'][:,IDX['dau']]<.5)&(x<.42));d=phong(d,.016+.026*muot(-.14,-.42,d['P'][:,1]));om=uvThan(d,.36,-.58);xuat('ao_om',om)
    # nếp cho áo ôm: thân váy liền (trên) + áo len của mẫu Shino (dưới)
    t=dang(F_.da(1,4));at=arm(t);ty=t['P'][:,1];u0=t['U'];td=loc(t,(at<.55)&(u0[:,1]<.515)&(u0[:,0]>.25)&(u0[:,0]<.75)&(u0[:,1]>.25));td=uvThan(td,.36,-.58)
    v=dang(S_.da(1,[i for i,n in S_.mat(1) if 'Tops' in n][0]));v0=v['U'];vd=loc(v,(v0[:,1]>.365)&(v0[:,0]>.05)&(v0[:,0]<.95));vd=uvThan(vd,.36,-.58)
    a=nuong([td],wF,1024,512);b=nuong([vd],dV,1024,512);k=np.clip((np.arange(512)/512-.46)/.12,0,1)[:,None];g=a*(1-k)+np.clip(b,.6,1.05)*k;U_,V_=np.meshgrid((np.arange(1024)+.5)/1024,(np.arange(512)+.5)/512);q=np.exp(-(((U_-.5)/.2)**4+((V_-.30)/.17)**4))[...,None][...,0];luuNep('om',g*(1-q*.8)+(cv2.GaussianBlur(g,(0,0),22)*.3+.7)*q*.8)
    # 2. áo rộng: thân áo nỉ, mũ trùm, tay
    h=M_.da(1,4);ah=arm(h);u=h['U'];than=(u[:,1]>.46)&(u[:,0]>.09)&(u[:,0]<.91);than&=~((u[:,1]<.63)&(np.abs(u[:,0]-.5)>.13)&(np.abs(u[:,0]-.5)<.19)&(u[:,1]<.62)&(ah<.3)&(h['P'][:,2]>.2))
    tay=(u[:,1]<.5)&((u[:,0]<.305)|(u[:,0]>.695));mu=(~tay)&(u[:,1]<.40)
    tr=uvThan(loc(h,than),.36,-.62);xuat('ao_rong',tr);luuNep('rong',nuong([tr],wM,1024,512))
    ts=uvTay(loc(h,tay),.22,1.06);xuat('tay_rong',ts);luuNep('trong',nuong([ts],wM,512,512))
    mt=loc(h,mu);xuat('mu_trum',mt)
    # 3. tay ôm, tay phồng, tay loe
    q=loc(da,(A>.45)&(x>.215)&(x<1.03));q=phong(q,.013);to=uvTay(q,.22,1.03);xuat('tay_om',to)
    n_=dict(to);P=n_['P'].copy();k=muot(.30,.62,np.abs(P[:,0]));cy=.205;P[:,1]=cy+(P[:,1]-cy)*(1.12+.42*k);P[:,2]=P[:,2]*(1.12+.42*k);n_['P']=P;n_['N']=phap(P,n_['T']);xuat('tay_ngan',n_)
    fs=loc(t,(u0[:,1]<.53)&((u0[:,0]<.262)|(u0[:,0]>.738)));fs=uvTay(fs,.22,1.10);xuat('tay_phong',fs);np_=nuong([fs],wF,512,512);luuNep('tphong',np_)
    l=dict(to);P=l['P'].copy();k=np.clip((np.abs(P[:,0])-.36)/.62,0,1);s=np.sign(P[:,0]);dy=P[:,1]-.205;P[:,1]=.205+dy*(1.25+.9*k)-np.where(dy<0,1,0)*(k**1.25)*.30*np.clip(-dy/.05,0,1);P[:,2]*=1.25+.55*k;l['P']=P;l['N']=phap(P,l['T']);xuat('tay_loe',l)
    # 4. quần
    g=M_.da(1,5);P=g['P'].copy();k=1-.23*muot(-.70,-.40,P[:,1]);P[:,0]*=k;P[:,2]=.01+(P[:,2]-.01)*k;g['P']=P;g['N']=phap(P,g['T']);gs=uvChan(g,-.26,-1.52);xuat('quan_tay',gs);luuNep('quan',nuong([gs],np.clip(dQ,.62,1.06),1024,1024))
    q=loc(da,(A<.1)&(y<-.27)&(y>-1.50)&(x<.40));q=phong(q,.011);q=uvChan(q,-.26,-1.52);xuat('quan_om',q)
    r=dict(q);P=r['P'].copy();sg=np.where(P[:,0]>=0,1,-1);k=muot(-.45,-1.35,P[:,1]);t0=np.clip((-.5-P[:,1])/.9,0,1);cx0=sg*(.140-.02*t0);cz0=.0-.03*t0;rr=np.hypot(P[:,0]-cx0,P[:,2]-cz0)+1e-6;an=np.arctan2(P[:,0]-cx0,P[:,2]-cz0);R1=rr*(1-k)+(.215+.008*np.cos(an*7))*k;R1=np.maximum(R1,rr*(1+.12*muot(-.4,-.6,P[:,1])));P[:,0]=cx0+sg*.045*k+np.sin(an)*R1*np.where(np.sin(an)*sg<0,.86,1);P[:,2]=cz0+np.cos(an)*R1;P[:,1]-=.07*k;r['P']=P;r['N']=phap(P,r['T']);xuat('quan_rong',r)
    # 5. váy
    vs=loc(t,(u0[:,1]>.515));P=vs['P'];ang=(vs['U'][:,0]-.5)*2*np.pi;vs['U0']=vs['U'];vs['U']=np.stack([vs['U0'][:,0],(vs['U0'][:,1]-.527)/(.955-.527)],1);print('váy',vs['U'].min(0),vs['U'].max(0),P[:,1].max(),P[:,1].min())
    luuNep('vay',cv2.resize(wF[int(.53*2048):int(.955*2048)],(1024,512),interpolation=cv2.INTER_AREA))
    xp=S_.da(1,[i for i,n in S_.mat(1) if 'Bottoms' in n][0]);print('váy xếp',xp['U'].min(0),xp['U'].max(0),xp['P'].min(0),xp['P'].max(0))
    # 6. giày
    for M,i,tn,im in((F_,5,'giay_bup',18),(M_,6,'giay_tay',19),(S_,[i for i,n in S_.mat(1) if 'Shoes' in n][0],'giay_nu',21)):
        e=M.da(1,i);xuat(tn,e)
    # 7. nơ, cà vạt, áo gi-lê + sơ mi
    e=S_.da(1,[i for i,n in S_.mat(1) if 'AccessoryNeck' in n][0]);xuat('no_co',e)
    fu=Mau('Sakurada_Fumiriya');e=fu.da(1,[i for i,n in fu.mat(1) if 'AccessoryNeck' in n][0]);xuat('ca_vat',e);xuat('gile',v)
    # 8. da: đánh dấu từng vùng để giấu phần nằm trong quần áo
    B=da['B'];vung=np.zeros(len(da['P']),int);nhat_=B.argmax(1)
    vung[:]=0 # thân
    vung[(y>.25)&(A<.3)]=1 # cổ, gáy
    vung[A>.5]=2;vung[(A>.5)&(x>.62)]=3;vung[(A>.5)&(x>.985)]=4
    leg=(A<.3)&(y<-.42);vung[leg]=5;vung[leg&(y<-.96)]=6;vung[leg&(y<-1.42)]=7
    V=vung[da['T']].min(1);o=np.argsort(V,kind='stable');da['T']=da['T'][o];dem=[int((V==k).sum()) for k in range(8)];print('vùng da',dem);xuat('da',da,vung=dem)
