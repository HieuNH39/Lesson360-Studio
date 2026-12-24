"""Khuôn mặt: lưới da + lưới nét mặt (mắt, mi, mày, miệng dùng chung một tấm hoạ tiết 1024x1536) và các biến dạng cảm xúc."""
from goc import *
import cv2,os
O='/home/claude/nguoi/ra/'
f=Mau('HairSample_Female');MA=dict((n,i) for i,n in f.mat(0));pr=f.j['meshes'][0]['primitives'];ten=[x.split('Fcl_')[-1] for x in pr[0]['extras']['targetNames']]
Z=lambda k:[i for i,n in f.mat(0) if k in n]
H=f.S if False else None
hd=f.O[f.hb['head']]
MAT=np.array([DAU+(f.O[f.hb[e]]-hd)*HS for e in('leftEye','rightEye')])
# --- nắn mặt kiểu "nhí": mắt to hơn, cằm ngắn, má bầu
def tamMat():
    r=[]
    for i in Z('EyeWhite'):
        d=f.da(0,i);P=d['P']
        for s in(1,-1): q=P[P[:,0]*s>0];r.append((q.min(0)+q.max(0))/2)
    return r
TM=tamMat();print('tâm mắt',np.round(TM,3))
KX,KY,KI=1.17,1.42,1.14 # mắt rộng, cao; lòng đen nở thêm
def nan(P):
    P=P.copy()
    for c in TM:
        d=np.hypot((P[:,0]-c[0])/.15,(P[:,1]-c[1])/.115);w=np.clip(1-(d-1.0)/1.0,0,1);w=w*w*(3-2*w);w=w*(P[:,2]>.12)
        P[:,0]+=w*(P[:,0]-c[0])*(KX-1);P[:,1]+=w*(P[:,1]-c[1])*(KY-1)+w*.012
    # cằm ngắn lại, má đầy
    y0=TM[0][1]-.10;k=np.clip((y0-P[:,1])/.33,0,1);P[:,1]+=k*k*.055
    m=np.exp(-((P[:,1]-(y0-.12))/.13)**2);P[:,0]*=1+.045*m
    return P
CX={'nham':'EYE_Close','nhamP':'EYE_Close_R','nhamT':'EYE_Close_L','cuoi':'EYE_Joy','mCuoi':'MTH_Joy','mVui':'MTH_Fun','mA':'MTH_A','mO':'MTH_O','mBuon':'MTH_Sorrow','mayGian':'BRW_Angry','mayBuon':'BRW_Sorrow','mayVui':'BRW_Joy','matTo':'EYE_Surprised','matDu':'EYE_Angry','mLen':'MTH_Up'}
def noMat(P,k):
    P=P.copy()
    for c in TM:
        m=P[:,0]*c[0]>0;P[m,0]=c[0]*1.0+(P[m,0]-c[0])*k
    return P
def lay(ids,vung=None):
    ds=[]
    for i in ids:
        d=f.da(0,i);d['M']={}
        P1=nan(d['P'])
        for k,t in CX.items():
            tg=pr[i]['targets'][ten.index(t)];D=f.acc(tg['POSITION'])[d['u']].astype(float)*F*HS;d['M'][k]=nan(d['P']+D)-P1
        d['P']=P1;ds.append(d)
    return ds
def gopM(ds):
    o=gop(ds);o['M']={k:np.vstack([d['M'][k] for d in ds]) for k in CX};o['B']=None;return o
def ghiM(ten_,o):
    """biến dạng lưu thưa: chỉ số điểm (uint16) + độ lệch int16 (thang q)"""
    M={}
    for k,D in o['M'].items():
        ix=np.where(np.abs(D).max(1)>4e-4)[0]
        if len(ix)==0: continue
        M[k+'_i']=ix.astype(np.uint16).reshape(-1,1);M[k+'_d']=np.hstack([np.round(D[ix]*8000),np.zeros((len(ix),1))]).astype(np.int16)
    o=dict(o);o['M']=M;return ghi(ten_,o)
sk=gopM(lay(Z('Face_00_SKIN')))
# pháp tuyến mặt làm mượt: gần mặt cầu để bóng đổ sạch
c=np.array([0,sk['P'][:,1].mean()+.02,.02]);n=sk['P']-c;n/=np.linalg.norm(n,axis=1,keepdims=True);front=np.clip((sk['P'][:,2]-.1)/.25,0,1)[:,None];nn=sk['N']*(1-.8*front)+n*.8*front;sk['N']=nn/np.linalg.norm(nn,axis=1,keepdims=True)
print('da mặt',len(sk['P']),len(sk['T']),ghiM(O+'mat_da.bin',sk),sk['P'].min(0).round(3),sk['P'].max(0).round(3))
# --- nét mặt: vùng trên tấm hoạ tiết (x0,y0,w,h theo phần) , gốc toạ độ uv trên-trái như glTF
VG={'EyeWhite':(0.5,2/3,.5,1/3),'EyeIris':(0,0,1,1/3),'FaceEyeline':(0,1/3,1,1/6),'FaceEyelash':(0,.5,.5,1/6),'FaceBrow':(.5,.5,.5,1/6),'FaceMouth':(0,2/3,.5,1/3)}
ds=[]
for k in('FaceMouth','EyeWhite','EyeIris','FaceEyeline','FaceEyelash','FaceBrow'):
    for d in lay(Z(k)):
        if k=='EyeIris': d['P']=noMat(d['P'],KI)
        x,y,w,h=VG[k];d['U']=np.clip(d['U'],0.002,.998)*[w,h]+[x,y]
        if k=='FaceEyelash': d['P'][:,2]+=.004
        ds.append(d)
nt=gopM(ds);nt['N'][:]=[0,0,1];print('nét mặt',len(nt['P']),len(nt['T']),ghiM(O+'mat_net.bin',nt))
def im(i): return cv2.imdecode(np.frombuffer(f.img(i),np.uint8),cv2.IMREAD_UNCHANGED)
ii={k:pr[Z(k)[0]] for k in VG};A=np.zeros((1536,1024,4),np.uint8)
for k,(x,y,w,h) in VG.items():
    if k=='EyeIris': continue
    mt=f.j['materials'][ii[k]['material']];g=im(f.j['textures'][mt['pbrMetallicRoughness']['baseColorTexture']['index']]['source'])
    if g.shape[2]==3: g=np.dstack([g,np.full(g.shape[:2],255,np.uint8)])
    X,Y,W_,H_=int(x*1024),int(round(y*1536)),int(w*1024),int(round(h*1536));pm=g.astype(np.float32);pm[...,:3]*=pm[...,3:]/255;pm=cv2.resize(pm,(W_,H_),interpolation=cv2.INTER_AREA);a=pm[...,3:];pm[...,:3]=np.where(a>0,pm[...,:3]*255/np.maximum(a,1),0);A[Y:Y+H_,X:X+W_]=np.clip(pm,0,255)
cv2.imwrite(O+'net.png',A)
s=im(11).astype(np.float32)[...,:3]
yy,xx=np.mgrid[0:1024,0:1024].astype(np.float32)
for cx in(300,724):
    q=np.exp(-(((xx-cx)/62)**2+((yy-672)/34)**2)*1.1)[...,None]*.62;s=s*(1-q)+np.array([128,120,250.])*q
    for t in range(3):
        a=np.zeros((1024,1024),np.uint8);X=cx-26+t*24;cv2.line(a,(X+7,656),(X-7,688),255,5,cv2.LINE_AA);a=cv2.GaussianBlur(a,(3,3),0)[...,None]/255*.5;s=s*(1-a)+np.array([96,84,232.])*a
cv2.imwrite(O+'da_mat.png',np.clip(s,0,255).astype(np.uint8))
sh=Mau('Sendagaya_Shino');g=cv2.imdecode(np.frombuffer(sh.img(8),np.uint8),-1);print('may',sh.j['images'][8]['name'],g.shape);x,y,w,h=VG['FaceBrow'];X,Y,W_,H_=int(x*1024),int(round(y*1536)),int(w*1024),int(round(h*1536));A[Y:Y+H_,X:X+W_]=cv2.resize(g,(W_,H_),interpolation=cv2.INTER_AREA);cv2.imwrite(O+'net.png',A)
#;b=im(15);cv2.imwrite(O+'da_than_f.png',cv2.resize(b[...,:3],(1024,1024),interpolation=cv2.INTER_AREA))
