from bl import *
from canh import *
import canh as K
# ========== Đại dương ==========
def bien():
    moi(); g=np.random.default_rng(4)
    m=D.materials.new('catb'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=rgb('#A8946A'); b.inputs['Roughness'].default_value=.95
    co=N('ShaderNodeTexCoord'); ds=N('ShaderNodeTexNoise'); ds.inputs['Scale'].default_value=.6; L(co.outputs['Object'],ds.inputs['Vector']); ad=N('ShaderNodeVectorMath'); ad.operation='MULTIPLY_ADD'; L(ds.outputs[1],ad.inputs[0]); ad.inputs[1].default_value=(1.3,1.3,1.3); L(co.outputs['Object'],ad.inputs[2])
    out=None
    for sc in(.85,1.5):
        v=N('ShaderNodeTexVoronoi'); v.feature='SMOOTH_F1'; v.inputs['Scale'].default_value=sc; L(ad.outputs[0],v.inputs['Vector']); p=N('ShaderNodeMath'); p.operation='POWER'; L(v.outputs['Distance'],p.inputs[0]); p.inputs[1].default_value=5; out=(out or [])+[p]
    a=N('ShaderNodeMath'); a.operation='ADD'; L(out[0].outputs[0],a.inputs[0]); L(out[1].outputs[0],a.inputs[1]); mu=N('ShaderNodeMath'); mu.operation='MULTIPLY'; L(a.outputs[0],mu.inputs[0]); mu.inputs[1].default_value=.42; b.inputs['Emission Color'].default_value=rgb('#BDF5EE'); L(mu.outputs[0],b.inputs['Emission Strength'])
    f=lambda x,y: fbm(x*.1,y*.12,4)*1.1*np.clip((np.hypot(x*.8,y-5)-5)/7,0.05,1)+np.clip((np.abs(x)-10)/14,0,1)*3+.03*np.sin((y+.6*fbm(x*.4,y*.4,3))*7)
    luoi(80,70,560,520,f,m,(0,22,0)); H=lambda x,y: float(f(np.array([x]),np.array([y]))[0])
    dm=mat('dab','#4C5A5C',.9,bump=('noise',4,.9),var=('#7A6A5E',.9)); 
    for i in range(46):
        x=g.uniform(-17,17); y=g.uniform(1,26)
        if abs(x)>5.2 or y>17: r=g.uniform(.5,1.9)*(1+y*.03); da(r,dm,(x,y,H(x,y)),i,(1.2,1,g.uniform(.6,1.3)))
    def san_ho(c,seed,h=1.7):
        q=nhom('sh'); mm=mat('sh',c,.6,sss=.25,bump=('noise',22,.4)); rd=random.Random(seed)
        def nh(p,d,l,r,k):
            e=p+d*l; ong([tuple(p),tuple(p.lerp(e,.5)+Vector((rd.uniform(-.04,.04),rd.uniform(-.04,.04),0))),tuple(e)],1,mm,q,2,[r,r*.9,r*.8])
            if k==0: cau(r*.95,mat('dausan','#FFF1E0',.5,sss=.4),tuple(e),n=10,col=q); return
            for _ in range(rd.choice((2,3))): nd=(d+Vector((rd.uniform(-.75,.75),rd.uniform(-.75,.75),rd.uniform(.05,.4)))).normalized(); nh(e,nd,l*.8,r*.78,k-1)
        for _ in range(4): nh(Vector((0,0,0)),Vector((rd.uniform(-.5,.5),rd.uniform(-.5,.5),1)).normalized(),h*.3,.075*h,4)
        return q
    def ong_bien(c,seed):
        q=nhom('ob'); mm=mat('ob',c,.7,sss=.3,bump=('voronoi',14,.5)); rd=random.Random(seed)
        for i in range(9): r=rd.uniform(.12,.24); h=rd.uniform(.5,1.7); a=i*2.4; xoay([(0,0),(r*.8,0),(r,h*.5),(r*1.12,h*.92),(r*1.05,h),(r*.8,h*.96),(r*.66,h*.4),(0,h*.3)],mm,24,(math.cos(a)*.32,math.sin(a)*.32,0),(rd.uniform(-.2,.2),rd.uniform(-.2,.2),0),col=q)
        return q
    def nao(c,r=.7):
        q=nhom('nao'); xoay([(r*math.cos(t),r*.8*math.sin(t)) for t in np.linspace(0,math.pi/2,24)],mat('nao',c,.75,sss=.2,bump=('wave',5,1.,14)),64,col=q); return q
    S=[san_ho('#FF6F61',1),san_ho('#FFB13D',2,1.4),san_ho('#E05AA8',3),san_ho('#7E6BE8',5,1.5),ong_bien('#F58A3C',1),ong_bien('#B45AD6',2),ong_bien('#F2D04A',3),nao('#57B894'),nao('#D98A5B',.9),nao('#C4577E',.6)]
    for i in range(120):
        s=1 if i%2 else -1; x=s*g.uniform(4.6,14); y=g.uniform(-1.5,17)
        if abs(x)<5.6 and y<10: x=s*(5.9+g.uniform(0,3))
        dat(S[g.integers(len(S))],(x,y,H(x,y)-.05),g.uniform(0,6),g.uniform(.6,1.35))
    tm=la_mat('tao','#2B6B3A','#9CB84A',.45)
    for i in range(70):
        s=1 if i%2 else -1; x=s*g.uniform(6.5,17); y=g.uniform(0,24); h=g.uniform(2,6.5); n=26; t=np.linspace(0,1,n); z0=H(x,y); P=np.stack([x+.5*np.sin(t*4+i)*t,y+.3*np.cos(t*3+i)*t,z0+t*h],1); ong([tuple(p) for p in P[::4]],.02,tm,res=1); la(np.repeat(P[2:],2,0),np.tile([[1,.2,.6],[-1,.1,.6]],(n-2,1))+g.normal(0,.3,((n-2)*2,3)),.55,.13,tm)
    # cá
    def ca(c1,c2):
        q=nhom('ca'); mm=mat('ca',c1,.35,coat=.5); xoay([(0,-.5),(.07,-.42),(.15,-.2),(.17,.05),(.12,.32),(.04,.46),(0,.5)],mm,24,rot=(0,math.pi/2,0),sc=(1.35,.55,1),col=q); mv=mat('vay',c2,.5)
        for P in([(-.42,0),(-.72,.24),(-.64,0),(-.72,-.24)],[(-.2,.17),(.14,.19),(-.12,.36)],[(-.1,-.17),(.1,-.18),(-.12,-.32)]): phang(P,.004,mv,col=q,bevel=.004)
        for s in(-1,1): cau(.026,mat('matca','#0A0A0A',.1),(.36,s*.055,.04),n=10,col=q)
        return q
    F=[ca('#FF9A2E','#FFF1DC'),ca('#3FA9F5','#FFE05A'),ca('#FFD84A','#FFFFFF')]
    for k,(cx,cy,cz) in enumerate([(-6,12,6.2),(7.5,15,5),(1,20,8.2)]):
        for i in range(17): dat(F[k],(cx+g.normal(0,1.5),cy+g.normal(0,1.2),cz+g.normal(0,.7)),(0 if k!=1 else math.pi)+g.normal(0,.25),g.uniform(.55,1))
    for i in range(130): cau(g.uniform(.02,.075),mat('bot','#FFFFFF',.02,trans=1.,ior=1.1),(g.uniform(-9,9),g.uniform(0,12),g.uniform(.3,8.5)),n=12)
    den('SUN',(0,0,50),2.6,'#D8FFF6',.05).rotation_euler=(math.radians(18),0,math.radians(170))
    for i,x in enumerate(np.linspace(-13,13,11)): den('SPOT',(x*1.05-1,16+2*math.sin(i*2),17),9500*(1+.5*math.sin(i*3)),'#C8FFF4',.12,(x*.9+2,9+2*math.cos(i*2.4),0),math.radians(8+3*math.sin(i*1.7)),.8)
    den('AREA',(0,-7,8),620,'#CFF7FF',9,(0,6,1)); den('AREA',(-9,2,5),420,'#FFD9B0',5,(-6,8,1)); den('AREA',(9,2,5),300,'#FFD9B0',5,(6,8,1))
    troi([(0,'#052C52'),(.3,'#0A5486'),(.7,'#1590B4'),(1,'#7FE3E0')],.8); suong(.0075,'#3FB4D8',(60,56,19),(0,20,9),.6)
    return dict(loc=(0,-9.4,2.7),nhin=(0,8,3.9),lens=26,ex=.15)
# ========== Giáng sinh ==========
def nha_go(seed=1,w=4.2,d=3.6,h=2.5,mai='#6E2D26'):
    q=nhom('nha'); rd=random.Random(seed); go=mat('gov','#6B4128',.8,bump=('wave',2.4,.9,2.5),var=('#8A5A38',2)); vien=mat('vien','#EFE7DA',.7); ty=mat('tuyet','#EDF3FF',.75,sss=.35,bump=('noise',5,.25)); am=phat('#FFB45E',7.5); dn=mat('dach','#6E4A3E',.9,bump=('brick',3,.8))
    n=int(h/.26)
    for i in range(n):
        z=.13+i*.26
        for s in(-1,1): tru(.14,w+.5,go,(-(w+.5)/2,s*d/2,z),(0,math.pi/2,0),n=18,col=q); tru(.14,d+.5,go,(s*w/2,-(d+.5)/2,z),(-math.pi/2,0,0),n=18,col=q)
    H=h; rf=1.9
    mesh('dauhoi',[(-w/2,-d/2,H),(w/2,-d/2,H),(0,-d/2,H+rf),(-w/2,d/2,H),(w/2,d/2,H),(0,d/2,H+rf)],[(0,1,2),(3,5,4)],go,col=q)
    a=math.atan2(rf,w/2); L=math.hypot(rf,w/2)+.75
    for s in(-1,1):
        cx=s*(math.cos(a)*(L/2-.0)); cz=H+rf-math.sin(a)*L/2; hop(L,d+1.3,.12,mat('maig',mai,.8,bump=('brick',2,.7)),(cx,0,cz+.06),(0,s*a,0),b=.02,col=q); o=hop(L+.12,d+1.42,.34,ty,(cx*1.0,0,cz+.28),(0,s*a,0),b=.15,seg=5,col=q)
    tru(.24,d+1.5,ty,(0,-(d+1.5)/2,H+rf+.36),(-math.pi/2,0,0),n=20,col=q)
    hop(.75,.75,2,dn,(w*.27,.4,H+1.5),b=.03,col=q); hop(.9,.9,.3,ty,(w*.27,.4,H+2.6),b=.12,seg=5,col=q)
    y=-d/2-.16
    hop(1.0,.12,1.9,mat('cua','#3E2417',.6,bump=('wave',3,.6)),(0,y,.95),b=.03,col=q); hop(1.25,.1,.14,vien,(0,y-.02,1.97),b=.02,col=q); vong(.26,.07,mat('vongla','#1F5A2C',.9,bump=('noise',30,1.)),(0,y-.1,1.45),(math.pi/2,0,0),n=32,col=q); cau(.05,mat('no','#D21F2B',.4),(0,y-.17,1.2),n=10,col=q)
    for x in(-w*.32,w*.32):
        hop(.85,.05,.95,am,(x,y+.02,1.45),b=0,col=q)
        for dx in(-.45,.45): hop(.09,.14,1.12,vien,(x+dx,y-.02,1.45),b=.02,col=q)
        for dz in(-.52,.52): hop(1.0,.16,.09,vien,(x,y-.02,1.45+dz),b=.02,col=q)
        hop(.05,.1,.95,vien,(x,y-.02,1.45),b=0,col=q); hop(.85,.1,.05,vien,(x,y-.02,1.45),b=0,col=q); hop(1.0,.26,.13,ty,(x,y-.07,.98),b=.06,seg=4,col=q)
    hop(.55,.05,.55,am,(0,-d/2-.02,H+.72),b=0,col=q); return q
def noel():
    moi(); g=np.random.default_rng(6); ty=mat('tuyetd','#E8F0FF',.7,sss=.4,bump=('noise',16,.16))
    f=lambda x,y: fbm(x*.09,y*.09,5)*.75*np.clip((np.hypot(x*.7,y-4)-3.5)/6,.03,1)+np.clip((np.abs(x)-8)/14,0,1)*2.2+np.clip((y-24)/30,0,1)*4
    luoi(110,90,560,480,f,ty,(0,30,0)); H=lambda x,y: float(f(np.array([x]),np.array([y]))[0])
    N_=[nha_go(1),nha_go(2,4.8,3.8,2.7,'#3D4E63'),nha_go(3,3.8,3.4,2.3,'#4C5B3A')]
    for i,(x,y,r,s) in enumerate([(-9.2,9.5,.5,1.15),(9.6,10.5,-.55,1.2),(-14,17,.45,1.2),(14.5,18.5,-.5,1.2),(-7,21,.25,1.1),(7.5,22.5,-.3,1.1),(0.5,28,0,1.2),(-18,27,.4,1.3),(19,29,-.4,1.3)]): dat(N_[i%3],(x,y,H(x,y)-.12),r,s); 
    for x,y in((-9.2,9.5),(9.6,10.5),(-7,21),(7.5,22.5)): den('POINT',(x*.86,y-3.6,1.7),170,'#FFA552',.5)
    TS=mat('tuyetla','#F2F6FF',.7,sss=.3); T_=[thong(6.5,None,TS,1),thong(8.5,None,TS,2),thong(5,None,TS,3)]
    for i,(x,y,s) in enumerate([(-6.3,14.5,.8),(6.4,15.5,.85),(-12.5,13,1),(13,14,1),(-4.2,25,.95),(4.6,26,1),(-16.5,21.5,1.2),(17,23,1.2),(-11,25,1.1),(11.5,26,1.1),(-9.8,3.6,.95),(10.2,4.2,1.0),(-2,33,1.1),(3,34,1.1)]): dat(T_[i%3],(x,y,H(x,y)-.1),i*1.4,s)
    for i in range(90): x=g.uniform(-45,45); y=g.uniform(34,62); dat(T_[i%3],(x,y,H(x,y)-.2),g.uniform(0,6),g.uniform(1,1.7))
    # cây thông trang trí
    k=dat(T_[1],(-5.2,6.4,.02),.4,.72); cs=['#FF3B3B','#FFD23F','#3FA7FF','#FF7AC6','#4BE38A']
    for i in range(150):
        z=g.uniform(.06,.93); r=(1-z)**.86*8.5*.3*.72*1.0+.04; a=i*2.399; p=(-5.2+math.cos(a)*r,6.4+math.sin(a)*r,z*8.5*.72-.32*r*.6); 
        if i%3==0: cau(.095,mat('qua',cs[i%5],.12,metal=.85),p,n=20)
        else: cau(.034,phat(cs[i%5],26),p,n=8)
    phang([(math.cos(q*math.pi/5+math.pi/2)*(.42 if q%2==0 else .19),math.sin(q*math.pi/5+math.pi/2)*(.42 if q%2==0 else .19)) for q in range(10)],.05,phat('#FFD95A',14),(-5.2,6.4,6.3))
    # hộp quà
    for i,(x,y,s,c,c2) in enumerate([(-4.3,4.7,.8,'#B3202C','#F3D27A'),(-6.1,4.6,.65,'#1F6B45','#F6F1E6'),(-3.6,5.4,.5,'#2C5AA8','#F3D27A'),(-5.3,4.2,.5,'#F3E9D6','#B3202C')]):
        hop(s,s,s*.8,mat('giayg',c,.45,coat=.2),(x,y,s*.4+.02),(0,0,i*.4),b=.02); hop(s*1.02,s*.16,s*.82,mat('ruy',c2,.35,sheen=.4),(x,y,s*.4+.03),(0,0,i*.4),b=.01); hop(s*.16,s*1.02,s*.82,mat('ruy',c2,.35,sheen=.4),(x,y,s*.4+.03),(0,0,i*.4),b=.01)
        for sg in(-1,1): vong(s*.17,s*.04,mat('ruy',c2,.35,sheen=.4),(x+sg*s*.12,y,s*.92),(math.pi/2,sg*.7,i*.4),n=24,k=8)
    # đèn đường
    for x,y in((-3.6,12),(3.7,12.6),(5.4,5.6)):
        sd=mat('sat','#1C2028',.45,metal=.8); tru(.16,.4,sd,(x,y,H(x,y)),n=20); ong([(x,y,.2),(x,y,3.3)],.055,sd); hop(.36,.36,.5,mat('kd','#FFE2AE',.2,emit='#FFB95E',es=16),(x,y,3.6),b=.02); xoay([(0,.34),(.32,0),(.34,-.03),(0,-.03)],mat('tuyetla','#F2F6FF',.7,sss=.3),24,(x,y,3.9)); den('POINT',(x,y,3.5),260,'#FFB45E',.2)
    for a,b_ in(((-9.2,6.8,5.0),(9.6,7.6,5.0)),((-13,11,6.5),(13,12,6.5))):
        for i in range(44): t=(i+.5)/44; x=a[0]+(b_[0]-a[0])*t; z=a[2]-4*1.1*t*(1-t); cau(.05,phat(['#FFD27A','#FF6B5E','#FFD27A','#7FD0FF'][i%4],20),(x,a[1]+(b_[1]-a[1])*t,z-.07),n=8)
        ong([(a[0]+(b_[0]-a[0])*t,a[1]+(b_[1]-a[1])*t,a[2]-4.4*t*(1-t)) for t in np.linspace(0,1,16)],.013,mat('day','#1A1210',.9),res=1)
    den('SUN',(0,0,50),.75,'#A9C4FF',.02).rotation_euler=(math.radians(50),0,math.radians(-140)); den('AREA',(0,-8,8),420,'#9FB8FF',9,(0,6,1)); den('AREA',(3,-5,5),160,'#FFD0A0',5,(0,5,1))
    troi([(0,'#5E5C9E'),(.18,'#3B4384'),(.5,'#1B2658'),(1,'#0A1233')],.8,sao=7,may=.25,may_c='#8C7FC4',mt=((0,1,.02),'#B48AC8',.1,.45)); suong(.0035,'#B9C8FF',(110,90,16),(0,34,7.5),.4)
    return dict(loc=(0,-9.6,2.7),nhin=(0,8,3.5),lens=26,ex=.35)
# ========== Tết ==========
def chau(m,r=.75,h=.95,col=None): return xoay([(0,0),(r*.6,0),(r*.66,.06),(r*.95,h*.45),(r,h*.72),(r*.86,h*.9),(r*1.02,h*.95),(r*1.02,h),(r*.84,h),(r*.8,h*.9),(0,h*.88)],m,64,col=col)
def cay_hoa(seed,c1,c2,n=5200,rr=.115,h=3.9,laC=None):
    q=nhom('ch'); hm=la_mat('hoa'+str(seed),c1,c2,.35,.6); vo=mat('vodao','#3A2822',.95,bump=('noise',9,1.),var=('#5A4438',3)); cay(h,1.6,laC,vo,900 if laC else 0,seed=seed,col=q,dl=.13,goc_r=.17,tang=5,hoa=(hm,n,rr)); return q
def cong_tam_quan():
    q=nhom('ctq'); tg=mat('tuongv','#D8A24A',.9,bump=('noise',3,.4),var=('#B87F36',.7)); vn=mat('vienv','#EFE2C4',.85,bump=('noise',6,.3)); ng=mat('ngoi','#8E3B26',.75,bump=('noise',14,.3),var=('#6A2A1E',1.4)); do=mat('sondo','#8E1B16',.35,coat=.5); vg=mat('vangk','#E0AC3A',.3,metal=1.)
    def vom(w,h,W,H,x):
        t=np.linspace(0,math.pi,24); P=[(-W/2,0),(-w/2,0),(-w/2,h-w/2)]+[(-math.cos(a)*w/2,h-w/2+math.sin(a)*w/2) for a in t[1:-1]]+[(w/2,h-w/2),(w/2,0),(W/2,0),(W/2,H),(-W/2,H)]; phang(P,.65,tg,(x,0,0),col=q,bevel=.03)
        Q=[(-math.cos(a)*(w/2+.09),0,h-w/2+math.sin(a)*(w/2+.09)) for a in t]; ong([(x+a,-.7,b) for a,_,b in Q],.07,vn,q)
        for s in(-1,1): hop(.35,1.6,.0+H,vn,(x+s*W/2,0,H/2),b=.04,col=q)
    vom(2.4,3.7,4.6,4.9,0); vom(1.35,2.5,2.8,3.4,-3.9); vom(1.35,2.5,2.8,3.4,3.9)
    mai_viet(6.4,3.2,1.25,ng,.55,(0,0,4.95),col=q); hop(3.4,1.5,1.35,tg,(0,0,6.5),b=.04,col=q); 
    for x in(-1.1,0,1.1): hop(.62,.05,.8,do,(x,-.76,6.55),b=.02,col=q)
    mai_viet(4.9,2.6,1.15,ng,.5,(0,0,7.2),col=q)
    for s in(-1,1): mai_viet(3.7,2.4,.95,ng,.42,(s*3.9,0,3.45),col=q); hop(.7,.7,5,vn,(s*5.75,0,2.5),b=.05,col=q); xoay([(0,0),(.5,0),(.5,.12),(.3,.3),(.42,.6),(.2,1),(0,1.25)],vn,32,(s*5.75,0,5),col=q)
    hop(2.6,.1,.62,do,(0,-.72,4.35),b=.03,col=q); hop(2.75,.06,.77,vg,(0,-.69,4.35),b=.03,col=q)
    return q
def tet():
    moi(); g=np.random.default_rng(8); gach=mat('gach','#8A5A45',.6,bump=('brick',1.25,.55),var=('#A8806A',.8),coat=.18)
    luoi(80,70,2,2,0,gach,(0,22,0),False); 
    for i in range(1,8): hop(34,.05,.02,mat('ron','#5C2A1E',.9),(0,i*2.2-3,.004),b=0)
    dat(cong_tam_quan(),(0,15.5,.18),0,1.12); hop(17,5.4,.2,mat('dax','#A89A86',.85,bump=('noise',5,.4)),(0,15.4,.1),b=.05); hop(15,6.6,.1,mat('dax','#A89A86',.85,bump=('noise',5,.4)),(0,14.9,.05),b=.04)
    # tường và mái dãy nhà hai bên
    tg=mat('tuongv','#D8A24A',.9,bump=('noise',3,.4),var=('#B87F36',.7)); ng=mat('ngoi','#8E3B26',.75,bump=('noise',14,.3),var=('#6A2A1E',1.4)); do=mat('sondo','#8E1B16',.35,coat=.5)
    for s in(-1,1):
        hop(4,16,3.6,tg,(s*13.2,8.5,1.8),b=.05); mai_viet(17,6,2,ng,.6,(s*13.2,8.5,3.6),math.pi/2)
        for j in range(5): y=2.4+j*3.1; hop(.12,1.7,2.4,do,(s*11.15,y,1.4),b=.03); hop(.06,1.3,1.5,phat('#FFB55E',3.2),(s*11.08,y,1.75),b=0); [hop(.1,.05,1.55,do,(s*11.04,y+k*.33,1.75),b=0) for k in(-1,0,1)]; tru(.19,3.6,do,(s*10.4,y+1.55,0),n=28)
    dao=cay_hoa(3,'#E8487E','#FFC1D6',6800,.12); mai=cay_hoa(5,'#F2A900','#FFE45C',6000,.12,laC=la_mat('lamai','#6FA03A','#C6D86A',.4))
    men=mat('menlam','#EDF2F6',.15,coat=1.,var=('#2D5FA8',3.2)); 
    for x,y,t,s in((-6.4,5.4,dao,1.12),(6.5,5.6,mai,1.08),(-9.2,9.6,mai,.9),(9.3,10,dao,.95)): 
        c=chau(men,.8*s,.95*s); c.location=(x,y,0); dat(t,(x,y,.8*s),x,s); 
    P=np.stack([g.uniform(-9,9,900),g.uniform(-2,12,900),np.full(900,.012)],1); la(P[:450],g.normal(size=(450,3))*[1,1,.12],.1,.085,la_mat('canhd','#E8487E','#FFC1D6',.3)); la(P[450:],g.normal(size=(450,3))*[1,1,.12],.1,.085,la_mat('canhm','#F2A900','#FFE45C',.3))
    L1=[long_den('#D8140E',.46,es=1.5),long_den('#E8330E',.4,es=1.5,dang='dai')]
    day_den((-11,3.6,7.4),(11,3.6,7.4),L1,9,.75,sc=1.05); day_den((-11,8.4,8.2),(11,8.4,8.2),L1,9,.8,sc=1.05); day_den((-11,12.6,9),(11,12.6,9),L1,8,.7,sc=1.05)
    for x,y in((-7,4,),(7,4),(-5,9),(5,9),(0,11)): den('POINT',(x,y,4.6),120,'#FFB07A',.5)
    # bánh chưng, bao lì xì, hộp mứt
    lab=mat('laban','#3E6B2A',.5,bump=('wave',3,.5,2),var=('#2A4E1E',2)); lat=mat('lat','#E4D7A0',.7)
    def banh(x,y,z,r):
        hop(.85,.85,.3,lab,(x,y,z+.15),(0,0,r),b=.05)
        for k in(-.2,.2): 
            for a in(0,math.pi/2): c,s_=math.cos(r+a),math.sin(r+a); hop(.045,.88,.32,lat,(x+c*k,y+s_*k,z+.15),(0,0,r+a),b=.01)
    for q in((5.1,3.2,0,.2),(6.05,3.0,0,-.15),(5.55,3.15,.31,.35)): banh(*q)
    for i in range(6): hop(.42,.03,.7,mat('lixi','#C8141C',.4,coat=.3),(-5.6+i*.16,3.2+i*.05,.33),(-.25,0,.3-i*.13),b=.012); hop(.2,.034,.2,mat('vangk','#E0AC3A',.3,metal=1.),(-5.6+i*.16,3.195+i*.05,.38),(-.25,0,.3-i*.13),b=.01)
    for cx,cz,r,c in((-9.5,17.5,3.2,'#FFD27A'),(8.5,19,3.8,'#FF9AC2'),(1.5,22,2.8,'#FFF0C0')):
        for i in range(64):
            a=g.uniform(0,2*math.pi); e=math.asin(g.uniform(-1,1)); u=np.array([math.cos(e)*math.cos(a),math.cos(e)*math.sin(a),math.sin(e)]); q=[tuple(np.array([cx,52,cz])+u*r*t-[0,0,.5*t*t]) for t in(.35,.6,.8,1)]; ong(q,.035,phat(c,16),res=1,taper=[.3,.7,1,1.3])
    den('AREA',(0,-8,8),620,'#FFEBD6',9,(0,6,1)); den('AREA',(-9,-2,7),240,'#A9B4FF',5,(0,7,1)); den('AREA',(9,-2,7),240,'#A9B4FF',5,(0,7,1)); den('SUN',(0,0,50),.8,'#8FA2FF',.03).rotation_euler=(math.radians(48),0,math.radians(140))
    troi([(0,'#E07A4A'),(.1,'#A8455A'),(.35,'#4A2A66'),(1,'#141338')],.8,sao=5,may=.3,may_c='#E07A5A'); suong(.0028,'#FFB58A',(90,80,16),(0,30,7.5),.4)
    return dict(loc=(0,-9.6,2.8),nhin=(0,8,3.9),lens=26,ex=.3)
# ========== Kinh Bắc ==========
def dinh():
    q=nhom('dinh'); go=mat('gol','#5E2A1A',.45,coat=.25,bump=('wave',1.6,.3,4),var=('#7A3B22',1.5)); ng=mat('ngoi2','#7A3A28',.85,bump=('noise',12,.4),var=('#4E3A2E',1.1)); dx=mat('dax2','#9B9384',.9,bump=('noise',5,.5),var=('#7C8068',1)); am=phat('#FFC06A',2.4)
    hop(17.5,9.6,.5,dx,(0,0,.25),b=.05,col=q); hop(16.6,8.8,.35,dx,(0,0,.66),b=.05,col=q); 
    for i in range(3): hop(3.6-.0*i,.42,.2*(4-i),dx,(0,-4.95-i*.4,.1*(4-i)),b=.03,col=q)
    for x in np.linspace(-7.2,7.2,8):
        for y in(-3.4,3.4): tru(.24,3.3,go,(x,y,.8),n=28,col=q); tru(.36,.16,dx,(x,y,.8),n=28,col=q)
    for i,x in enumerate(np.linspace(-6.17,6.17,7)): hop(1.75,.1,2.7,go,(x,-2.7,2.2),b=.02,col=q); hop(1.4,.06,1.5,am,(x,-2.76,2.55),b=0,col=q); [hop(.05,.09,1.55,go,(x+k*.23,-2.8,2.55),b=0,col=q) for k in range(-3,4)]
    hop(15.4,.3,.4,go,(0,-3.4,4.2),b=.03,col=q); hop(15.4,.14,.5,go,(0,-3.4,3.72),b=.03,col=q); hop(14.6,6.6,3,go,(0,.4,2.3),b=0,col=q)
    mai_viet(20,12.4,4.3,ng,1.05,(0,0,4.25),col=q,vuot=1.6); return q
def sen(col=None):
    q=nhom('sen'); lm=mat('lasen','#3E7D4A',.5,var=('#6BA65A',2),sheen=.2); hm=la_mat('hoasen','#E85A93','#FFD6E6',.45,.5); g=np.random.default_rng(2)
    for i in range(7): a=i*2.4; r=.75+.35*(i%3); x=math.cos(a)*r; y=math.sin(a)*r; R0=.42+.12*(i%3); xoay([(0,.02+.0),(R0*.4,.0),(R0*.85,.03),(R0,.08)],lm,40,(x,y,.03+.02*(i%3)+(.32 if i%4==0 else 0)),(g.uniform(-.12,.12),g.uniform(-.12,.12),0),col=q)
    for x,y,z in((.1,.1,.75),(.95,-.4,.5)): 
        ong([(x*.8,y*.8,0),(x,y,z)],.02,lm,q,1); k=22; a=np.arange(k)*2.399; up=np.linspace(1.7,.35,k); la(np.tile([[x,y,z]],(k,1)),np.stack([np.cos(a),np.sin(a),up],1),np.linspace(.3,.42,k),.22,hm,q,cong=-.22); xoay([(0,0),(.06,0),(.1,.13),(0,.14)],mat('gs','#D9C24A',.6),16,(x,y,z+.03),col=q)
    return q
def kinhbac():
    moi(); g=np.random.default_rng(9); dc=mat('datco','#5B5A2C',.95,bump=('noise',7,.6),var=('#7E7A3C',.35)); nuoc=mat('nuoc','#16382F',.045,coat=.4,ior=1.33,bump=('noise',1.3,.05))
    ho=lambda x,y: np.hypot((x-9.4)/8.2,(y-5.2)/5.6)
    f=lambda x,y: np.where(ho(x,y)<1,-(1-ho(x,y))*2.2,0)+fbm(x*.09,y*.09,5)*.32*np.clip((np.hypot(x,y-4)-4)/6,.05,1)*np.clip(ho(x,y)-1,0,1)+np.clip((y-40)/40,0,1)*2
    luoi(150,110,600,500,f,dc,(0,42,0)); luoi(24,16,2,2,0,nuoc,(9.6,5.2,-.13),False); H=lambda x,y: float(f(np.array([x]),np.array([y]))[0])
    # lối gạch
    duong=lambda x,y: (np.abs(x+.4*np.sin(y*.2))<2.0)|(ho(x,y)<1.02)|((np.abs(x+1)<11)&(np.abs(y-21)<6.4))|(np.hypot((x)/4.5,(y-5)/3.3)<1)
    gm=mat('gachl','#9C5A40',.8,bump=('brick',1.6,.6),var=('#7E4634',.7))
    for i in range(18): hop(3.9,1.02,.1,gm,(-.4*math.sin((-6+i*1.05)*.2),-6+i*1.05,.0),b=.03)
    tru(4.3,.1,gm,(0,5,0),n=72); dat(dinh(),(-1,22,-.1),0,1)
    # cây đa
    da_=nhom('cayda'); vo=mat('voda','#5A4A3A',.95,bump=('wave',1.3,1.2,9),var=('#7C6E50',1)); cay(9.5,4.6,la_mat('lada','#2C4F1E','#8FAE3E',.4),vo,42000,seed=11,col=da_,dl=.24,goc_r=.85,tang=5)
    for i in range(16): a=i*.39; r=1.1; ong([(math.cos(a)*r*1.9,math.sin(a)*r*1.9,-.1),(math.cos(a)*r*.95,math.sin(a)*r*.95,.5),(math.cos(a)*.5,math.sin(a)*.5,2.6)],.24,vo,da_,taper=[.5,1.1,.7])
    for i in range(34): a=g.uniform(0,6.28); r=g.uniform(1.2,3.6); z=g.uniform(4.6,6.4); ong([(math.cos(a)*r,math.sin(a)*r,z),(math.cos(a)*r*1.02,math.sin(a)*r*1.0,z-g.uniform(1.5,3.8))],.028,vo,da_,1,taper=[1,.5])
    dat(da_,(-9.4,8.2,-.05),.6,1.08)
    # tre
    tre=nhom('tre'); tm=mat('thantre','#6F8A3C',.45,coat=.2,var=('#A6A84E',1.5)); P=[];Q=[]
    for i in range(20):
        x,y=g.normal(0,.65,2); h=g.uniform(6,9.5); l=g.normal(0,1.5,2); t=np.linspace(0,1,9); pts=np.stack([x+l[0]*t**2.2,y+l[1]*t**2.2,h*t-.8*t**4],1); ong([tuple(p) for p in pts],.065,tm,tre,2,taper=list(np.linspace(1.1,.35,9)))
        for k in range(1,22): u=k/22; vong(.066*(1.1-.7*u),.012,tm,(x+l[0]*u**2.2,y+l[1]*u**2.2,h*u-.8*u**4),n=10,k=4,col=tre)
        n=190; u=g.uniform(.3,1,n); P.append(np.stack([x+l[0]*u**2.2,y+l[1]*u**2.2,h*u-.8*u**4],1)+g.normal(0,.5,(n,3))*[1,1,.4]); Q.append(g.normal(size=(n,3))*[1,1,.4]+[0,0,-.6])
    la(np.concatenate(P),np.concatenate(Q),.42,.055,la_mat('latre','#4F7A2A','#B8C45A',.45),tre)
    for x,y,s in((16.5,14,1),(19,18,1.1),(14.5,24,1.05),(-15.5,20,1.1),(-19,16,1),(22,25,1.2)): dat(tre,(x,y,H(x,y)),x,s)
    S=sen()
    for i in range(26): a=g.uniform(0,6.28); r=g.uniform(.25,.86); x=9.6+math.cos(a)*r*7.8; y=5.2+math.sin(a)*r*5.2; dat(S,(x,y,-.13),g.uniform(0,6),g.uniform(.75,1.25))
    # thuyền
    go=mat('gothuyen','#5A3A22',.6,bump=('wave',2,.6,3),var=('#7C5432',1.4)); V=[];F=[]; n=26
    for i in range(n):
        t=-1+2*i/(n-1); w=.62*(1-abs(t)**2.6)+.04; z=.12+.55*abs(t)**2.4; 
        for a in np.linspace(-1,1,9): V.append((t*2.5,a*w,z+.42*abs(a)**2.2-.1))
    for i in range(n-1):
        for j in range(8): F.append((i*9+j,(i+1)*9+j,(i+1)*9+j+1,i*9+j+1))
    o=mesh('thuyen',V,F,go,True,(6.6,3.6,-.18),(0,0,.42)); m_=o.modifiers.new('s','SOLIDIFY'); m_.thickness=.06
    for t in(-1.1,0,1.1): hop(.3,1.05,.05,go,(6.6+math.cos(.42)*t,3.6+math.sin(.42)*t,.2),(0,0,.42),b=.01)
    co_dai((-24,24,-5,36),110000,.22,la_mat('cok','#5F7A2A','#C2B85A',.4),duong,f,.018)
    nm=[mat('nui%d'%i,c,.95,bump=('noise',.4,.6),var=(c2,.12)) for i,(c,c2) in enumerate([('#4F6A52','#6A7C58'),('#5C7A72','#7C8E78')])]
    for i,(x,y,r,h) in enumerate([(-30,86,13,20),(-14,96,11,26),(3,104,14,19),(20,92,10,24),(36,98,14,21),(-46,92,14,18),(50,90,12,22)]): da(1,nm[i%2],(x,y,-1),i+2,(r,r*.9,h),n=90,do=.34)
    den('SUN',(0,0,50),7,'#FFD3A0',.012).rotation_euler=(math.radians(70),0,math.radians(148)); den('AREA',(0,-8,8),420,'#FFE4C2',9,(0,6,1)); den('POINT',(-1,15,2.4),330,'#FFB45E',.8)
    troi([(0,'#FCD7A0'),(.12,'#F6B58A'),(.32,'#C99AA8'),(.65,'#7F9CC4'),(1,'#4E78B0')],.95,may=.6,may_c='#FFE6C8',mt=((-.34,1,.12),'#FFDFA8',.03,1.5)); suong(.0015,'#FFDDB0',(130,110,14),(0,48,6.5),.6)
    return dict(loc=(0,-9.6,2.7),nhin=(0,8,3.6),lens=26,ex=.4)
# ========== Trung thu ==========
def nha_pho(seed,c='#D9A441'):
    q=nhom('np'); rd=random.Random(seed); tg=mat('tuongp',c,.92,bump=('noise',3,.5),var=('#9A6A30',.6)); go=mat('gop','#4A2A1C',.55,bump=('wave',2,.4,3),var=('#653A24',1.5)); ng=mat('ngoi3','#6E3A2A',.88,bump=('noise',12,.4),var=('#3F2E28',1)); am=phat('#FFB65C',5)
    w=5.2; hop(w,5,3.1,tg,(0,0,1.55),b=.04,col=q); hop(w,5,2.7,tg,(0,.25,4.7),b=.04,col=q); mai_viet(w+1.2,2.6,.75,ng,.18,(0,-2.2,3.1),col=q,vuot=.4); mai_viet(w+1.3,6.6,1.9,ng,.4,(0,.2,6.05),col=q,vuot=.7)
    for x in(-1.65,0,1.65): 
        hop(1.35,.12,2.35,go,(x,-2.52,1.25),b=.02,col=q); hop(1.05,.05,1.35,am,(x,-2.57,1.65),b=0,col=q); [hop(.05,.1,1.4,go,(x+k*.26,-2.6,1.65),b=0,col=q) for k in(-1,0,1)]
        hop(1.15,.12,1.5,go,(x,-2.28,4.75),b=.02,col=q); hop(.8,.05,1.1,am if (x+seed)%2<1.2 else mat('toip','#1A1512',.3),(x,-2.33,4.8),b=0,col=q); [hop(.05,.1,1.15,go,(x+k*.2,-2.36,4.8),b=0,col=q) for k in(-1,0,1)]
    hop(w,.9,.1,go,(0,-2.7,3.62),b=.02,col=q); [ong([(x,-3.1,3.65),(x,-3.1,4.35)],.03,go,q,1) for x in np.linspace(-w/2,w/2,12)]; ong([(-w/2,-3.1,4.36),(w/2,-3.1,4.36)],.045,go,q); return q
def den_sao(c='#E62B2B'):
    q=nhom('ds'); P=[(math.cos(i*math.pi/5+math.pi/2)*(.5 if i%2==0 else .21),math.sin(i*math.pi/5+math.pi/2)*(.5 if i%2==0 else .21)) for i in range(10)]; phang(P,.07,mat('giays',c,.5,emit=c,es=1.6),col=q,bevel=.03); vong(.56,.022,mat('vien2','#F2C84A',.4,emit='#FFB03A',es=1.2),(0,0,0),(math.pi/2,0,0),n=60,k=8,col=q); vong(.13,.02,mat('vien2','#F2C84A',.4,emit='#FFB03A',es=1.2),(0,-.1,0),(math.pi/2,0,0),n=30,k=8,col=q); return q
def trungthu():
    moi(); g=np.random.default_rng(12); da_=mat('dalat','#6B6257',.6,bump=('brick',1.1,.5),var=('#4C463F',.8),coat=.25); nuoc=mat('nuocd','#071018',.05,ior=1.33,bump=('noise',1.6,.09))
    hop(30,18,.5,da_,(0,1.4,-.25),b=.05); hop(30,.5,.35,mat('bo','#8A7E6C',.85,bump=('noise',6,.4)),(0,10.3,.12),b=.05); luoi(120,70,2,2,0,nuoc,(0,45,-.75),False)
    N_=[nha_pho(1),nha_pho(2,'#C98A3A'),nha_pho(3,'#E0B45C')]
    for i in range(4): 
        for s in(-1,1): dat(N_[(i+(s>0))%3],(s*(11.4+(.2*i)),1.5+i*5.6-(0 if i<2 else -5),0),-s*math.pi/2,1.0)
    for i,(x,s) in enumerate([(-19,1),(-13,1.1),(-7.2,1),(-1.4,1.05),(4.4,1),(10.2,1.1),(16.2,1)]): dat(N_[i%3],(x,44,-.6),0,s)
    hop(60,8,1,mat('bo','#8A7E6C',.85,bump=('noise',6,.4)),(0,45,-.95),b=.05)
    cs=['#F5B02E','#E62B2B','#F0641E','#E84A8A','#8E5AE0','#2FA8D8','#52B84A']; L_=[long_den(c,.42,es=1.5,dang='tron' if i%2 else 'dai') for i,c in enumerate(cs)]; S_=[den_sao('#E62B2B'),den_sao('#F5A623'),den_sao('#2FA8D8')]
    for k,(y,z) in enumerate([(1.2,6.9),(4.2,7.4),(7.2,7.9),(9.9,8.4)]): day_den((-9.4,y,z),(9.4,y,z),L_[k:]+L_[:k],12,.62,sc=1.0)
    for x in np.linspace(-16,16,12): dat(L_[int(abs(x*3))%7],(x,40.8,3.2),0,1.5); den('POINT',(x,40,2.6),180,'#FFB05A',.5) if abs(x)<13 else None
    for x,y,z,k in((-7.9,3.4,2.6,0),(7.9,3.2,2.6,1),(-7.7,7.2,2.7,2),(7.8,7.4,2.6,0)): dat(S_[k],(x,y,z),0,1.25); ong([(x,y,.0),(x,y,z-.45)],.03,mat('cant','#A98A4A',.6))
    # hoa đăng trên sông
    hd=nhom('hd'); k=10; a=np.arange(k)*2*math.pi/k; la(np.zeros((k,3)),np.stack([np.cos(a),np.sin(a),np.full(k,.55)],1),.34,.24,la_mat('hdg','#FF7FAF','#FFD9A0',.6),hd,cong=-.2); cau(.07,phat('#FFC56A',40),(0,0,.12),n=10,col=hd)
    for i in range(60): x=g.uniform(-17,17); y=g.uniform(12.5,37); dat(hd,(x,y,-.72),g.uniform(0,6),g.uniform(.9,1.6)); (i%6==0) and den('POINT',(x,y,-.35),24,'#FFA85A',.1)
    mt=D.materials.new('trang'); mt.use_nodes=True; nt=mt.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); t=nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=.13; t.inputs['Detail'].default_value=9; r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[1].position=.62; r.color_ramp.elements[0].color=rgb('#C99A55'); r.color_ramp.elements[1].color=rgb('#FFF0C4'); co=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(co.outputs['Object'],t.inputs['Vector']); nt.links.new(t.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.05; b.inputs['Base Color'].default_value=(0,0,0,1); cau(13.5,mt,(3,130,36),n=96)
    for x,y in((-6.5,2),(6.5,2),(-6.5,7),(6.5,7),(0,4.5),(0,9)): den('POINT',(x,y,5.2),240,'#FFA04A',.6)
    den('AREA',(0,-8,8),420,'#FFC890',9,(0,6,1)); den('SUN',(0,0,50),.8,'#A9B8FF',.02).rotation_euler=(math.radians(62),0,math.radians(170))
    troi([(0,'#3E3A78'),(.2,'#24245C'),(.6,'#10143C'),(1,'#070A22')],.75,sao=8,may=.4,may_c='#5C4C8C',mt=((.02,1,.27),'#FFC97A',.02,.35)); suong(.0022,'#C8B0FF',(110,90,18),(0,34,8),.4)
    return dict(loc=(0,-9.2,2.7),nhin=(0,8,4.0),lens=26,ex=.35)
# ========== Khuôn viên hiện đại (FPT) ==========
def fpt():
    moi(); g=np.random.default_rng(15); lat=mat('lat','#C9CDD3',.55,bump=('noise',4,.08),noise_rough=.08); lat2=mat('lat2','#AEB4BD',.55,noise_rough=.08); tr=mat('trangk','#F2F4F7',.4,coat=.3); cam=mat('camk','#F37021',.35,coat=.6); xl=mat('xlk','#50B848',.35,coat=.6); xd=mat('xdk','#0F5FA8',.35,coat=.6); kinh=mat('kinhn','#7FA8C4',.04,metal=.75,coat=1); sat=mat('satx','#4A515E',.4,metal=.8)
    for i in range(-11,12):
        for j in range(-5,13): hop(1.96,1.96,.1,lat if (i+j)%2 else lat2,(i*2,j*2,-.05),b=.02,seg=2)
    f=lambda x,y: np.clip((np.abs(x)-9)/6,0,1)*.55*(1+fbm(x*.15,y*.15,3)*.4)*(y<26)
    cm=mat('nenco','#4C7A2E',.95,var=('#6F9A3E',.6)); luoi(26,60,140,240,lambda x,y:f(x,y),cm,(-22,16,.02)); luoi(26,60,140,240,lambda x,y:f(x,y),cm,(22,16,.02))
    co=la_mat('cof','#4E8A2C','#A8CC52',.45); co_dai((-30,-9.4,-4,30),45000,.16,co,None,lambda x,y:f(x,y)+.02,.016); co_dai((9.4,30,-4,30),45000,.16,co,None,lambda x,y:f(x,y)+.02,.016)
    # toà nhà cong
    n=60; Rk=30
    for tang in range(5):
        z=.6+tang*2.9
        for i in range(n):
            a=math.radians(56+68*i/(n-1)); x=math.cos(a)*Rk; y=-4+math.sin(a)*Rk; hop(.6,.12,2.35,kinh,(x,y,z+1.35),(0,0,a-math.pi/2),b=0)
            if tang<4 or i%2: hop(.07,.5,2.45,[cam,xl,xd,tr,tr][(i//4+tang*2)%5],(math.cos(a)*(Rk-.35),-4+math.sin(a)*(Rk-.35),z+1.35),(0,0,a-math.pi/2),b=.01)
        ong([(math.cos(a)*(Rk-.5),-4+math.sin(a)*(Rk-.5),z+2.72) for a in np.radians(np.linspace(55,125,40))],.2,tr); 
    ong([(math.cos(a)*(Rk-1.2),-4+math.sin(a)*(Rk-1.2),15.1) for a in np.radians(np.linspace(54,126,40))],.42,tr)
    # sảnh vào
    for s in(-1,1): 
        for k in range(3): ong([(s*(3.4+k*1.5),24.4-k*.35,0),(s*(3.4+k*1.5),24.2-k*.35,3.4),(s*(2.9+k*1.3),22.8,4.9)],.17,[cam,xl,xd][k],res=4)
    hop(12.5,3.6,.32,tr,(0,23.2,5.0),b=.1)
    # cây, bồn, ghế
    lm=la_mat('laf','#2F6A24','#9CC84A',.5); C=[cay(6.2,2.4,lm,None,20000,seed=i+20,dl=.2,goc_r=.17) for i in range(2)]
    for i,(x,y,s) in enumerate([(-9.6,5.5,1.05),(9.7,6,1.1),(-12.5,11.5,1.15),(12.6,12,1.1),(-10.5,17.5,1),(10.8,18,1.05),(-17,15,1.3),(17.5,16,1.3),(-20,8,1.2),(20,9,1.2)]): 
        if abs(x)<11: tru(1.25,.55,tr,(x,y,0),n=64,b=.06); tru(1.1,.06,mat('datb','#4A3626',.95),(x,y,.52),n=48)
        dat(C[i%2],(x,y,.3),i,s)
    bh=nhom('bh'); P=g.normal(0,.5,(900,3))*[1,1,.25]+[0,0,.25]; la(P,g.normal(size=(900,3))+[0,0,.8],.16,.07,lm,bh); la(P[:260]+[0,0,.14],g.normal(size=(260,3))+[0,0,.6],.1,.1,la_mat('hoaf','#F37021','#FFD23F',.3),bh)
    for x in(-9.6,9.7,-10.5,10.8): 
        for k in range(5): a=k*1.257; dat(bh,(x+math.cos(a)*.75,{-9.6:5.5,9.7:6,-10.5:17.5,10.8:18}[x]+math.sin(a)*.75,.45),a,.62)
    for s in(-1,1):
        hop(2.6,.55,.12,mat('goghe','#B07A45',.5,bump=('wave',2.5,.3,2)),(s*6.9,8.8,.52),(0,0,s*-.5),b=.03); [hop(.12,.5,.5,sat,(s*6.9+k*math.cos(s*-.5),8.8+k*math.sin(s*-.5),.25),(0,0,s*-.5),b=.02) for k in(-1,1)]
        for j in range(3): x=s*(7.2+j*.15); y=1.5+j*6.5; ong([(x,y,0),(x,y,3.9),(x-s*.5,y,4.25)],.055,sat); hop(.7,.2,.07,mat('denp','#FFFFFF',.3,emit='#FFF6E0',es=3),(x-s*.75,y,4.24),b=.03)
        for k,c in enumerate((cam,xl,xd)): ong([(s*(7.9+k*.75),12.5+k*.4,0),(s*(7.9+k*.75),12.5+k*.4,5.6)],.045,sat); o=luoi(1.25,3.2,20,40,lambda x,y:.09*np.sin(y*2.4+k),c,(0,0,0)); o.rotation_euler=(math.pi/2,0,s*.15); o.location=(s*(7.9+k*.75)+.68,12.5+k*.4,3.95)
    den('SUN',(0,0,50),5.2,'#FFF1D6',.01).rotation_euler=(math.radians(46),0,math.radians(38)); den('AREA',(0,-8,8),260,'#FFFFFF',9,(0,6,1))
    troi([(0,'#DCEBFA'),(.12,'#B5D6F5'),(.4,'#6FAEE8'),(1,'#2C74C4')],1.0,may=.95,may_c='#FFFFFF')
    return dict(loc=(0,-9.6,2.7),nhin=(0,9,3.9),lens=26,ex=-.1,hk=dict(bloom=.12,nguong=.9,vig=.16))
SC=dict(bien=bien,noel=noel,tet=tet,kinhbac=kinhbac,trungthu=trungthu,fpt=fpt)
