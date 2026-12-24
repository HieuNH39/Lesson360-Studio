"""Bộ nặn hình bằng trường khoảng cách (SDF) → lưới tam giác → tệp nhị phân nhỏ cho three.js."""
import numpy as np, struct, os
from skimage import measure
import fast_simplification as fs
OUT='/home/claude/lesson360-studio/assets/nv/'
os.makedirs(OUT,exist_ok=True)
V=lambda *a: np.array(a,float)
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)      # hợp mềm
def ss(a,b,k): h=np.clip(.5-.5*(a+b)/k,0,1); return a*(1-h)-b*h+k*h*(1-h)      # trừ mềm (a trừ b)
def si(a,b,k): h=np.clip(.5-.5*(b-a)/k,0,1); return b*(1-h)+a*h+k*h*(1-h)      # giao mềm
def rot(p,r):
    x,y,z=r; q=p
    if z: c,s=np.cos(z),np.sin(z); q=np.stack([c*q[...,0]+s*q[...,1],-s*q[...,0]+c*q[...,1],q[...,2]],-1)
    if y: c,s=np.cos(y),np.sin(y); q=np.stack([c*q[...,0]-s*q[...,2],q[...,1],s*q[...,0]+c*q[...,2]],-1)
    if x: c,s=np.cos(x),np.sin(x); q=np.stack([q[...,0],c*q[...,1]+s*q[...,2],-s*q[...,1]+c*q[...,2]],-1)
    return q
def el(p,c,r,ro=None):
    q=p-V(*c); q=rot(q,ro) if ro else q; r=V(*r); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1); return np.where(k1>1e-9,k0*(k0-1)/np.maximum(k1,1e-9),-r.min())
def cp(p,a,b,ra,rb=None):
    """Viên nang hai đầu khác bán kính."""
    rb=ra if rb is None else rb; a,b=V(*a),V(*b); ba=b-a; t=np.clip(((p-a)@ba)/(ba@ba),0,1); return np.linalg.norm(p-a-t[...,None]*ba,axis=-1)-(ra+(rb-ra)*t)
def lo(p,pts,rs,k=.05,det=1.):
    """Lọn cong: chuỗi viên nang, có thể ép dẹt theo trục z cục bộ."""
    d=None
    for i in range(len(pts)-1): e=cp(p,pts[i],pts[i+1],rs[i],rs[i+1]); d=e if d is None else su(d,e,k)
    return d
def bx(p,c,b,r,ro=None):
    q=p-V(*c); q=rot(q,ro) if ro else q; q=np.abs(q)-V(*b)+r; return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def mx(p): q=p.copy(); q[...,0]=np.abs(q[...,0]); return q
def luoi(f,lo_,hi,h):
    ax=[np.arange(lo_[i],hi[i]+h,h) for i in range(3)]; P=np.stack(np.meshgrid(*ax,indexing='ij'),-1); D=np.empty(P.shape[:3])
    for i in range(0,P.shape[0],24): D[i:i+24]=f(P[i:i+24])
    v,t,_,_=measure.marching_cubes(D,0.,spacing=(h,)*3); return v+V(*lo_),t[:,::-1]
def grad(f,v,e=.004): 
    g=np.stack([f(v+V(*d)*e)-f(v-V(*d)*e) for d in((1,0,0),(0,1,0),(0,0,1))],-1); n=np.linalg.norm(g,axis=-1,keepdims=True); return g/np.maximum(n,1e-9)
def tao(ten,f,lo_,hi,h=.022,n=4000,mau=None,giu=None):
    """f: SDF, n: số tam giác, mau(v,n)->rgb 0..1 cho màu từng đỉnh."""
    v,t=luoi(f,lo_,hi,h)
    if giu is not None: t=t[giu(v[t].mean(1))]
    v,t=fs.simplify(v.astype(np.float32),t.astype(np.int64),target_count=min(n,len(t)-1)) if len(t)>n else (v,t)
    u=np.unique(t); m=-np.ones(len(v),int); m[u]=np.arange(len(u)); v=v[u].astype(float); t=m[t]
    for _ in range(2): v-=np.clip(f(v),-.02,.02)[:,None]*grad(f,v)                       # kéo đỉnh về đúng mặt sau khi giảm lưới
    N=grad(f,v); w=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); bad=(w*N[t].mean(1)).sum(-1)<0; t[bad]=t[bad][:,::-1]
    # sắp chỉ số cho đỉnh dùng gần nhau
    o={}; 
    for i in t.ravel(): o.setdefault(int(i),len(o))
    pv=np.array(sorted(o,key=o.get)); t=np.vectorize(o.get)(t); v=v[pv]; N=N[pv]; C=None if mau is None else np.clip(mau(v,N),0,1)
    a,b=v.min(0),v.max(0); q=np.round((v-a)/(b-a)*65535).astype('<u2'); assert len(v)<65536
    with open(OUT+ten+'.bin','wb') as F:
        F.write(struct.pack('<4sIII',b'NV1C' if C is not None else b'NV1 ',len(v),len(t),0)); F.write(np.concatenate([a,b]).astype('<f4').tobytes()); F.write(q.tobytes()); F.write(np.round(N*127).astype('i1').tobytes()); 
        if C is not None: F.write(np.round(C*255).astype('u1').tobytes())
        F.write(b'\0'*((-F.tell())%4)); F.write(t.astype('<u2').tobytes())
    print(f'{ten:10s} {len(v):6d} đỉnh {len(t):6d} tam giác {os.path.getsize(OUT+ten+".bin")/1024:6.1f} KB'); return v,t,N,C
def hx(c): return np.array([int(c[i:i+2],16) for i in(1,3,5)])/255.
def tron(a,b,t): t=np.clip(t,0,1)[...,None]; return a*(1-t)+b*t
def buoc(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
