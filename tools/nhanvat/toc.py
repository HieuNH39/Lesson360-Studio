"""Các kiểu tóc: chỏm tóc có rãnh theo hướng chải + các lọn cong nặn riêng."""
from nguoi import *
R=np.random.default_rng(3)
def nui(p,s=1.): x,y,z=p[...,0]*s,p[...,1]*s,p[...,2]*s; return np.sin(1.7*x+1.3*y+.5)*np.sin(1.9*z-1.1*y+1.2)+.5*np.sin(3.1*x-2.3*z+.4)
def ngoi(p,cx=.0): return np.arctan2(p[...,0]-cx,p[...,2]+.12)                                  # góc quanh xoáy tóc
def duong(p,truoc=.52,thai=.40,tai=-.02,sau=-.1,gay=-.42):
    f=np.abs(np.arctan2(np.abs(p[...,0]),p[...,2])); return np.interp(f,[0,.55,.95,1.35,1.75,2.3,3.15],[truoc,truoc-.02,thai,tai,sau,gay,gay-.03])
def chom(p,t=.085,ranh=13,cx=.0,sau_ranh=.024,k=.05,**l):
    a=ngoi(p,cx); g=sau_ranh*(np.abs(np.sin(a*ranh/2*1.+1.4*nui(p,1.3)))**.7-.5); d=so(p)-t-g; return si(d,duong(p,**l)-p[...,1],k)
def lon(p,ds,k=.035,ka=.05):
    d=None
    for pts,rs in ds: e=lo(p,pts,rs,ka); d=e if d is None else su(d,e,k)
    return d
def tren(a,h,r=1.0): # điểm trên sọ theo góc phương vị a, độ cao h (0 đỉnh .. 1 xích đạo)
    th=h*np.pi/2; return V(np.sin(a)*np.sin(th)*1.0*r,.08+np.cos(th)*.95*r,-.04+np.cos(a)*np.sin(th)*.94*r)
def loc_quet(goc,h0,h1,day,cong=.25,r=(.13,.11,.03),ngoai=(1.06,1.14,1.1)):
    """Lọn ôm đầu, chạy từ góc goc độ cao h0 tới h1 và lệch ngang cong."""
    P=[tuple(tren(goc+cong*s*s,h0+(h1-h0)*s,ngoai[0]*(1-s)**2+2*ngoai[1]*s*(1-s)+ngoai[2]*s*s)) for s in np.linspace(0,1,5)]; q=np.linspace(0,1,5); return P,list(np.interp(q,[0,.45,1],r))
def bim(p,s,c0,c1,n,r,lech=.0):
    d=None
    for i in range(n):
        t=i/(n-1); c=V(*c0)*(1-t)+V(*c1)*t; rr=r*(1-.42*t); 
        for sg in(-1,1): e=el(p,(c[0]+sg*rr*.42,c[1]+sg*rr*.0,c[2]+.02*sg),(rr*.74,rr*.98,rr*.86),(0,0,sg*.62)); d=e if d is None else su(d,e,.02)
    return d
def t0(p):
    d=chom(p,.075,15,.25,tai=.02,sau=-.05,gay=-.3); L=[loc_quet(-1.15+.24*i,.10+.03*(i%2),.66+.05*np.sin(i*2.),0,.42,(.15,.135,.03),(1.05,1.21,1.09)) for i in range(9)]
    return su(d,lon(p,L),.05)
def t1(p):
    d=chom(p,.09,20,0,truoc=.40,thai=.2,tai=-.22,sau=-.3,gay=-.42,sau_ranh=.02); L=[loc_quet(-.98+.196*i,.30,.93+.02*np.sin(i*3.),0,.0,(.10,.13,.085),(1.05,1.13,1.085)) for i in range(11)]; return su(d,lon(p,L,.03),.05)
def vo(p,day,rong,k=.06,ho=.62,ranh=26):
    """Tóc dài ôm hai bên và sau: vỏ quanh đầu kéo tới y=-day, hở mặt."""
    x,y,z=p[...,0],p[...,1],p[...,2]; a=np.arctan2(x,z+.1); g=.022*(np.abs(np.sin(a*ranh/2+.8*np.sin(2.2*y)+.6*nui(p)))**.7-.5); yy=np.clip(y,None,.08); rr=1.075+rong*np.clip(.1-y,0,2)/1.2; q=np.stack([x/rr,np.where(y>.08,(y-.08)/1.02,0),(z+.06)/(rr*.95)],-1); r=np.linalg.norm(q,axis=-1); d=(r-1)*.95-g-.02
    d=ss(d,el(p,(0,min(-.1,-day/2),.02),(.9,1.1+day*.6,.86)),.04); d=np.maximum(d,-(y+day+.05*np.abs(np.sin(a*ranh/4)))); mat=np.minimum(ho-z*.0-np.abs(x)*1.,z-.1); return ss(d,np.maximum(np.maximum(np.abs(x)-ho,-(z-.12)),y-.62),k)
def mai_lech(s=1): return [loc_quet(s*(-.35+.27*i),.12,.74+.03*i,0,s*.5,(.14,.14,.045),(1.05,1.17,1.09)) for i in range(5)]+[loc_quet(s*(-.5-.24*i),.14,.86+.05*i,0,-s*.25,(.13,.13,.05),(1.05,1.14,1.08)) for i in range(3)]
def t2(p): return su(su(chom(p,.09,20,.3,truoc=.55),vo(p,.74,.06),.05),lon(p,mai_lech(1)),.05)
def keo(p,**k): return chom(p,.07,30,0,truoc=.60,thai=.46,tai=.06,sau=-.02,gay=-.36,sau_ranh=.016,**k)
def duoi(p,g,L,r=.26,z=0):
    d=None
    for i in range(7):
        a=i*2*np.pi/6 if i else 0; rr=0 if i==0 else r*.55; o=V(np.cos(a)*rr,0,np.sin(a)*rr*.8); P=[tuple(V(*q)+o*(1-.35*j/ (len(L)-1))) for j,q in enumerate(L)]; e=lo(p,P,list(np.interp(np.linspace(0,1,len(L)),[0,.3,.7,1],[r*.35,r*.62,r*.55,r*.12])),.06); d=e if d is None else su(d,e,.04)
    return d
def t3(p): d=su(keo(p),duoi(p,0,[(0,.62,-.98),(0,.55,-1.32),(0,.1,-1.5),(0,-.45,-1.42),(0,-.95,-1.28)],.3),.06); return su(d,lon(p,mai_lech(-1)[:6]),.05)
def t4(p):
    d=chom(p,.085,22,0,truoc=.62,thai=.36,tai=-.1,sau=-.16,gay=-.4); d=su(d,lon(p,[loc_quet(s*(.12+.25*i),.05,.70+.09*i,0,s*.35,(.12,.14,.05),(1.05,1.16,1.09)) for s in(-1,1) for i in range(4)]),.05); q=mx(p); return su(d,bim(q,1,(1.02,-.34,-.02),(1.12,-1.25,.12),6,.2),.05)
def t6(p):
    d=chom(p,.12,6,0,truoc=.5,thai=.3,tai=-.1,sau=-.15,gay=-.4,sau_ranh=.0); g=np.random.default_rng(8); L=[]
    for i in range(150):
        y=1-(i/149)*1.32; r=np.sqrt(max(0,1-y*y)); a=i*2.39996; c=V(np.cos(a)*r*1.04,.08+y*1.02,-.05+np.sin(a)*r*1.0)
        if c[2]>.45 and c[1]<.52: continue
        L.append((c*1.02+g.normal(0,.02,3),.17+.05*g.random()))
    e=None
    for c,r in L:
        q=p-c; n=c/np.linalg.norm(c); h=q@n; w=np.linalg.norm(q,axis=-1); s=w-r-.018*np.sin(16*w+9*h); e=s if e is None else su(e,s,.03)
    return su(d,e,.03)
def t7(p):
    d=su(chom(p,.09,20,.0,truoc=.6),vo(p,1.5,.02,ho=.66,ranh=30),.05); return su(d,lon(p,[loc_quet(s*(.1+.25*i),.05,.76+.14*i,0,s*.3,(.12,.15,.07),(1.05,1.17,1.09)) for s in(-1,1) for i in range(4)]),.05)
def gai(p,L): return lon(p,L,.05,.07)
def t8(p):
    d=chom(p,.09,9,0,gay=-.35); L=[]
    for a,h,l,c in [(0,.38,.55,.0),(-.55,.36,.6,-.2),(.55,.36,.6,.2),(-1.15,.5,.6,-.2),(1.15,.5,.6,.2),(-1.9,.5,.55,.1),(1.9,.5,.55,-.1),(2.6,.5,.55,0),(-2.6,.5,.55,0),(0,.02,.62,0),(-.3,.62,.42,-.25),(.3,.62,.42,.25),(-1.5,.8,.45,0),(1.5,.8,.45,0),(3.14,.8,.5,0),(-2.4,.85,.45,0),(2.4,.85,.45,0),(-.85,.72,.4,-.2),(.85,.72,.4,.2)]:
        b=tren(a,h,.98); n=b-V(0,.0,-.04); n/=np.linalg.norm(n); u=n*.8+V(np.sin(c)*.4,.55,.15 if abs(a)<1 else -.2); u/=np.linalg.norm(u); L.append(([tuple(b),tuple(b+n*l*.4+u*l*.15),tuple(b+n*l*.45+u*l*.75)],[.27,.17,.012]))
    return su(d,gai(p,L),.08)
def bui(p,c,r): q=p-V(*c); a=np.arctan2(q[...,0],q[...,2]); h=q[...,1]; return np.linalg.norm(q*V(1,1.15,1),axis=-1)-r-.022*np.abs(np.sin(3*a+11*h))
def t9(p): return su(su(keo(p),bui(p,(0,1.2,-.32),.34),.05),np.abs(np.hypot(np.hypot(p[...,0],p[...,2]+.27)-.24,p[...,1]-.99))-.05,.04)
def t10(p):
    d=chom(p,.035,40,0,truoc=.56,sau_ranh=.006); L=[]
    for i in range(9): a=.75-i*.33; b=V(0,.08+np.cos(a)*.98,-.04+np.sin(a)*.97); n=V(0,np.cos(a),np.sin(a)); u=V(0,.25,-.35 if i>1 else .25); [L.append(([tuple(b+V(s*.09,0,0)),tuple(b+n*.3+u*.12+V(s*.08,0,0)),tuple(b+n*.58+u*.42+V(s*.03,0,0))],[.17,.13,.02])) for s in(-1,1)]
    return su(d,lon(p,L,.04,.05),.05)
def t11(p): q=mx(p); d=keo(p,cx=0) if False else keo(p); d=su(d,bui(q,(.66,.98,-.12),.31),.05); return su(d,lon(p,[loc_quet(s*(.15+.22*i),.1,.72+.06*i,0,s*.2,(.1,.12,.04),(1.05,1.14,1.08)) for s in(-1,1) for i in range(3)]),.05)
def t12(p): # vuốt ngược, hai bên ngắn
    d=chom(p,.05,34,0,truoc=.55,sau_ranh=.012); L=[([(x,.57,.81-.3*x*x),(x*1.06+.03,.86-.5*x*x,.92-.5*x*x),(x*1.02+.05,1.20-1.3*x*x,.58),(x*.95+.03,1.15-1.2*x*x,-.12),(x*.85,.84-.6*x*x,-.74)],[.07,.125,.14,.115,.02]) for x in np.linspace(-.56,.56,9)]; return su(d,lon(p,L,.03,.08),.06)
def t13(p): # tỉa lớp chạm vai
    d=su(chom(p,.10,20,.0,truoc=.55),vo(p,1.02,.05,ho=.64,ranh=18),.05); L=[loc_quet(a,.55,1.42+.1*(i%3),0,.12*(-1)**i,(.13,.14,.03),(1.1,1.2,1.3)) for i,a in enumerate(np.linspace(1.15,5.1,13))]; return su(su(d,lon(p,L,.04),.05),lon(p,[loc_quet(-.6+.2*i,.25,.84+.05*np.sin(i*5),0,.1,(.11,.12,.03),(1.06,1.15,1.09)) for i in range(7)]),.05)
def t14(p): # tết vương miện
    d=chom(p,.075,30,0,truoc=.6,sau_ranh=.018,gay=-.4); e=None; n=26
    for i in range(n):
        a=i*2*np.pi/n; c=(np.sin(a)*.86,.66+.06*np.cos(a),-.06+np.cos(a)*.8); s=el(p,c,(.15,.11,.12),(0,a,.6*(-1)**i)); e=s if e is None else su(e,s,.02)
    return su(su(d,e,.03),lon(p,[loc_quet(s*(.55+.2*i),.55,1.05+.1*i,0,s*.1,(.07,.09,.02),(1.05,1.12,1.1)) for s in(-1,1) for i in range(2)]),.04)
def t15(p): d=su(keo(p),duoi(p,0,[(.62,.82,-.4),(.95,.98,-.45),(1.28,.55,-.35),(1.3,-.05,-.2),(1.2,-.55,-.05)],.27),.06); return su(d,lon(p,mai_lech(1)[:6]),.05)
def t16(p): # lọn xoăn dài
    d=chom(p,.1,14,0,truoc=.58); e=None
    for i,a in enumerate(np.concatenate([np.linspace(.95,5.33,15)])):
        b=tren(a,.72,1.06); n=6; L=[]
        for j in range(26): t=j/25; w=a+t*9+i; L.append((b[0]*(1+.06*t)+np.cos(w)*.075,b[1]-t*(1.35+.12*(i%3)),b[2]*(1+.05*t)+np.sin(w)*.075))
        s=lo(p,L[::1],list(np.linspace(.115,.055,26)),.03); e=s if e is None else np.minimum(e,s)
    return su(su(d,e,.03),lon(p,mai_lech(1)),.05)
T={0:t0,1:t1,2:t2,3:t3,4:t4,6:t6,7:t7,8:t8,9:t9,10:t10,11:t11,12:t12,13:t13,14:t14,15:t15,16:t16}
def bo_mu(f): # bản đội mũ: phần trên ép sát sọ
    return lambda p: si(f(p),np.where(p[...,1]>.2,so(p)-.075,-9.),.03) if True else 0
if __name__=='__main__':
    ks=[int(x) for x in sys.argv[1:]] or list(T)
    for k in ks:
        B=(-1.75,-1.75,-1.8),(1.75,1.95,1.45); f=T[k]; tao(f'toc{k}',f,*B,.026,7000 if k in(6,15,16,13) else 5200)
        if 1: tao(f"toc{k}m",bo_mu(f),*B,.03,2600)
