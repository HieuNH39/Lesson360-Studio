"""Mười trùm của trò Đánh trùm: thân nặn bằng SDF, màu theo từng đỉnh, mắt mí răng lông dựng riêng, kết xuất Cycles."""
from vatpham import *
sys.path.insert(0,'/home/claude/bl/nv'); import sdf as S
from sdf import su,ss,si,el,cp,lo,bx,mx,hx,tron,buoc
import colorsys
def nh3(p,f,s=0): # nhiễu 3 chiều rẻ
    x,y,z=[p[...,i]*f for i in range(3)]; return nhieu(x+s,y+z*.7)*.6+nhieu(y-s,z+x*.7)*.6
def nan(ten,f,lo_,hi,h,mau,rough=.55,coat=0.,sss=.12,bump=('noise',14,.25),sheen=0.,metal=0.):
    v,t=S.luoi(f,lo_,hi,h); C=np.clip(mau(v,S.grad(f,v,.01)),0,1); C=np.where(C<=.04045,C/12.92,((C+.055)/1.055)**2.4); o=mesh(ten,v,t,None,True); a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).astype(np.float32).ravel())
    m=mat(ten,'#808080',rough,metal,coat=coat,sss=sss,bump=bump,sheen=sheen); nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); q=nt.nodes.new('ShaderNodeVertexColor'); q.layer_name='Col'; nt.links.new(q.outputs[0],b.inputs['Base Color']); 
    if sss: b.inputs['Subsurface Scale'].default_value=.12
    o.data.materials.append(m); return o
def mat_trum(x,y,z,r,iris='#F2B01E',nghieng=.0,mi='#5B2A86',nhin=(0,-.06),mo=.95,phat_=0.,dung=False,duoi=.5):
    """Mắt có lòng trắng, mống mắt sáng, con ngươi, mí trên nghiêng dữ. nghieng>0: đuôi mắt hếch lên."""
    cau(r,mat('long','#F7F1E6',.08,coat=1,var=('#EADCC8',2.)),(x,y,z),n=48); s=1 if x>=0 else -1
    d=Vector((nhin[0]-s*.10,-1,nhin[1])).normalized(); q=d.to_track_quat('Z','Y').to_euler(); c=Vector((x,y,z))
    im=mat('iris'+iris,iris,.12,coat=1,emit=iris,es=.25+phat_,bump=('wave',3,.1)); cau(r*.62,im,tuple(c+d*r*.5),n=40,sc=1); 
    cau(r*.3,mat('ngu','#050305',.05,coat=1),tuple(c+d*r*.86),n=30,sc=(.52,1,1.25) if dung else 1); cau(r*.095,mat('sangm','#FFFFFF',.1,emit='#FFFFFF',es=2.),tuple(c+d*r*1.03+Vector((-r*.2,-.02,r*.27))),n=14)
    t=np.linspace(0,math.pi/2,18); mm=mat('mi'+mi,mi,.5,sss=.15,bump=('noise',16,.2)); g=[(r*1.09*math.sin(a),r*1.09*math.cos(a)) for a in t]+[(r*1.0,-.0)]
    o=xoay(g,mm,48); o.rotation_euler=Euler((mo*-.62+.2,s*-nghieng,0)); o.location=(x,y,z)
    if duoi: o=xoay(g,mm,48); o.rotation_euler=Euler((math.pi+duoi*.75,s*nghieng*.3,0)); o.location=(x,y,z)
def rang(x,y,z,l,r=.09,len_=1,ng=0.,c='#FFF6E0',n=20):
    o=xoay([(0,0),(r,0),(r*.92,l*.35),(r*.55,l*.72),(.0,l)],mat('rang',c,.22,coat=.7,sss=.1),n); o.location=(x,y,z); o.rotation_euler=(0 if len_>0 else math.pi,ng,0); return o
def ph_ngau(f,n,seed=1,loc_=None,lo_=(-2.4,-2.2,-2),hi=(2.4,2.2,2.6),h=.05): # điểm rải trên mặt để cắm lông
    v,t=S.luoi(f,lo_,hi,h); N=S.grad(f,v,.01); g=np.random.default_rng(seed); i=g.integers(0,len(v),n); v,N=v[i]+g.normal(0,h*.5,(n,3)),N[i]; k=loc_(v,N) if loc_ else np.ones(n,bool); return v[k],N[k]
def long_(P,N,L,W,m,xuoi=(0,0,-.6),roi=.3,seed=2,cong=.35): g=np.random.default_rng(seed); return la(P,N+np.array(xuoi)+g.normal(0,roi,N.shape),g.uniform(.7,1.25,len(P))*L,W,m,cong=cong)
H=hx
# 1. Quái Ba Mắt
def b_vutru():
    def f(p):
        q=mx(p); d=su(el(p,(0,0,.35),(1.28,1.02,1.2)),el(p,(0,.05,-.75),(1.12,.95,.75)),.5); d=su(d,el(q,(.62,-.62,.62),(.42,.36,.42)),.16); d=su(d,el(p,(0,-.62,1.18),(.44,.4,.44)),.16)
        d=ss(d,el(p,(0,-1.05,-.36),(.74,.42,.33)),.1); d=su(d,lo(q,[(1.1,-.1,-.1),(1.65,-.45,-.3),(1.78,-.95,.05)],[.27,.2,.2],.1),.18)
        for a in(-.5,0,.5): d=su(d,cp(q,(1.78,-.95,.05),(1.78+math.sin(a)*.3,-1.22,.05+math.cos(a)*.26),.12,.075),.06)
        for s,x,z in((1,.75,2.35),(1,.32,2.6)): d=su(d,lo(q,[(x*.62,.0,1.3),(x*.95,-.02,1.75),(x*1.25,-.1,z-.28)],[.13,.09,.07],.06),.1); d=su(d,el(q,(x*1.3,-.13,z-.18),(.15,.15,.15)),.05)
        for x in(.35,.85): d=su(d,el(q,(x,-.5,-1.42),(.33,.42,.24)),.16)
        return d-.018*nh3(p,2.6)-.05*np.maximum(0,.35-np.abs(np.sin(p[...,0]*3.1+1)*np.sin(p[...,2]*2.7+.5)*np.sin(p[...,1]*2.9)))*0
    def m(v,n):
        c=tron(np.broadcast_to(H('#4B1FA6'),v.shape),np.broadcast_to(H('#8B4DF2'),v.shape),buoc(-1.5,1.6,v[:,2])); c=tron(c,np.broadcast_to(H('#5FE3D0'),v.shape),buoc(1.75,2.25,v[:,2])); g=np.random.default_rng(4); bung=buoc(1.0,.4,np.hypot(v[:,0]/1.0,(v[:,2]+1.0)/.75))*(v[:,1]<0); c=tron(c,np.broadcast_to(H('#B795FF'),v.shape),bung*.75)
        for _ in range(34): p0=v[g.integers(len(v))]; r=g.uniform(.07,.2); c=tron(c,np.broadcast_to(H('#35E0D0'),v.shape),buoc(r,r*.72,np.linalg.norm(v-p0,axis=1))*(v[:,1]>-.75)*.85)
        mi=buoc(.05,-.02,el(v,(0,-1.0,-.36),(.74,.5,.33))); return tron(c,np.broadcast_to(H('#3A0A3E'),v.shape),mi)
    nan('q3m',f,(-2.3,-1.8,-1.8),(2.3,1.3,2.9),.035,m,.28,.7,.25,('noise',10,.12))
    for x,z,r,g_ in((-.63,.66,.37,.32),(.63,.66,.37,.32),(0,1.24,.4,.0)): mat_trum(x,-.74 if x else -.77,z,r,'#FFB21E',g_,'#5B27B8',dung=True)
    for x,l in((-.5,.24),(-.26,.32),(0,.24),(.26,.32),(.5,.24)): rang(x,-1.03+abs(x)*.14,-.09-abs(x)*.12,l,.1,-1)
    for x,l in((-.36,.26),(.36,.26),(-.12,.18),(.12,.18)): rang(x,-1.0+abs(x)*.14,-.64+abs(x)*.12,l,.09)
    cau(.3,mat('luoi','#F0567E',.25,coat=.8,sss=.2),(0,-.82,-.58),sc=(1.3,.8,.5))
# 2. Lân Quậy
def b_tet():
    def f(p):
        q=mx(p); d=su(el(p,(0,0,.45),(1.18,1.0,1.02)),el(q,(.5,-.45,.95),(.5,.5,.45)),.2); d=su(d,el(p,(0,-.95,.05),(.66,.5,.36)),.18); d=su(d,el(q,(.24,-1.32,.2),(.2,.17,.17)),.08); d=su(d,el(p,(0,-1.3,.32),(.2,.2,.17)),.08)
        d=ss(d,el(p,(0,-1.02,-.42),(.82,.62,.3)),.08); d=su(d,el(p,(0,-.72,-.82),(.82,.66,.24)),.1); d=su(d,lo(p,[(0,-.5,1.35),(0,-.86,1.95),(0,-1.0,2.6)],[.26,.17,.03],.06),.1); d=su(d,el(q,(1.22,-.42,1.42),(.2,.14,.4),(0,.75,0)),.1)
        d=su(d,el(q,(.98,-.35,.12),(.34,.4,.34)),.15); return d-.02*np.abs(np.sin(9*np.arctan2(p[...,0],p[...,2]-.2)))*buoc(-.3,.3,p[...,1])
    def m(v,n):
        c=tron(np.broadcast_to(H('#A50E1B'),v.shape),np.broadcast_to(H('#E3262E'),v.shape),buoc(-.8,1.4,v[:,2])); B=lambda k,w: tron(c,np.broadcast_to(H(k),v.shape),w)
        c=B('#F7B52C',buoc(.1,.0,el(mx(v),(.24,-1.32,.2),(.24,.2,.2)))); c=B('#F7B52C',buoc(.08,0,el(v,(0,-1.3,.32),(.23,.23,.2)))); c=B('#F2A81E',buoc(1.55,1.8,v[:,2])); c=B('#19945C',buoc(.09,0,np.abs(el(mx(v),(.5,-.6,1.0),(.52,.5,.46)))-.03)*(v[:,2]>1.05)); c=B('#F7B52C',buoc(.06,.0,np.abs(np.linalg.norm(mx(v)-np.array([.98,-.62,.12]),axis=1)-.17)-.035)*(v[:,1]<-.5)); c=B('#5A0A14',buoc(.06,-.02,el(v,(0,-1.02,-.42),(.82,.68,.31)))); return c
    nan('lan',f,(-1.9,-1.9,-1.4),(1.9,1.4,2.5),.032,m,.36,.55,.05,('noise',20,.12))
    for s in(-1,1): mat_trum(s*.5,-.84,.9,.42,'#FFC21A',.3,'#F2A81E',mo=.98,duoi=.62); vong(.46,.05,mat('vm','#19945C',.4,coat=.6),(s*.5,-.86,.9),(math.pi/2-.05,0,s*.12),n=48); cau(.12,vang(),(s*.98,-.72,.12),n=24)
    for x in(-.52,-.3,-.1,.1,.3,.52): rang(x,-1.32+x*x*.55,-.17,.2,.085,-1); rang(x,-1.22+x*x*.55,-.62,.17,.08)
    [rang(s*.68,-1.02,-.2,.36,.1,-1) for s in(-1,1)]; cau(.42,mat('luoi','#F0567E',.25,coat=.8,sss=.2),(0,-1.0,-.62),sc=(1.05,1.1,.32)); cau(.8,mat('hong','#3A0610',.6),(0,-.2,-.42),sc=(1,.6,.5),n=32)
    tr=la_mat('longtr','#FFF8EA','#FFFFFF',.25,.8); va=la_mat('longva','#F0A21A','#FFD35C',.25,.75); do=la_mat('longdo','#B4121E','#F0403A',.2,.75); g=np.random.default_rng(3)
    # viền lông: quanh miệng, trên mắt, bờm sau, râu
    def vien(pts,N,L,W,m,sd,n=2600,r=.07,xu=(0,0,-.35)): 
        pts=np.array(pts); i=np.sort(g.uniform(0,len(pts)-1,n)); k=i.astype(int).clip(0,len(pts)-2); P=pts[k]*(1-(i-k))[:,None]+pts[k+1]*(i-k)[:,None]+g.normal(0,r,(n,3)); long_(P,np.broadcast_to(np.array(N,float),P.shape).copy() if not callable(N) else N(P),L,W,m,xu,.45,sd)
    vien([(math.cos(a)*.95,-.92-.34*math.cos(a*1.)**2*0-.42*math.sin(a),-.92+.02) for a in np.linspace(0,math.pi,40)],(0,-.8,-.7),.5,.035,tr,1,5200); vien([(math.cos(a)*.93,-.86-.5*math.sin(a),-.14+.1*math.sin(a)) for a in np.linspace(0,math.pi,40)],(0,-1,.05),.2,.03,tr,2,3000,.035)
    for s in(-1,1): vien([(s*(.5+.5*math.cos(a)),-.92-.1*math.sin(a),.98+.42*math.sin(a)) for a in np.linspace(.15,math.pi-.35,30)],(s*.3,-.35,1),.22,.026,tr,3+s,2200,.03,(0,0,.3)); vien([(s*1.12,-.5,1.2),(s*1.36,-.5,1.42),(s*1.5,-.48,1.7)],(s*.5,-.4,1.),.24,.028,va,8+s,1700,.04)
    ra=lambda P: np.stack([P[:,0],P[:,1]*0+.1,P[:,2]-.3],1); vong_=[(math.cos(a)*1.2,.28,.4+math.sin(a)*1.12) for a in np.linspace(-.9,math.pi+.9,70)]
    vien(vong_,ra,.52,.04,va,20,11000,.1,(0,-.25,-.35)); vien([(x*1.12,.5,(z-.4)*1.12+.4) for x,y,z in vong_],ra,.62,.045,do,21,12000,.12,(0,-.1,-.45)); vien([(x*1.0,.0,(z-.4)*1.0+.4) for x,y,z in vong_],ra,.34,.032,tr,22,8000,.06,(0,-.4,-.25))
    for s in(-1,1): P=np.array([s*.72,-1.0,-1.12])+g.normal(0,1,(2600,3))*.02; N=g.normal(0,1,(2600,3)); long_(P,N,.36,.03,va,(0,0,0),.1,30+s); cau(.13,mat('ql','#E3262E',.5,sheen=.6),(s*.28,-.5,2.12),n=20) if 0 else None
    for s in(-1,1): cau(.38,mat('chan','#E3262E',.6,sheen=.6),(s*.62,-.35,-1.45),sc=(1,1.15,.62)); cau(.15,mat('ql','#FFC21A',.5,sheen=.6),(0,-1.02,2.62),n=24) if s>0 else None; [cau(.12,mat('mong','#FFF6E0',.3,coat=.6),(s*.62+x,-.76,-1.54),n=20) for x in(-.2,0,.2)]
# 3. Người Tuyết
def b_noel():
    def f(p):
        q=mx(p); d=su(el(p,(0,.05,-.75),(1.42,1.25,1.12)),el(p,(0,0,.92),(1.0,.95,.9)),.22); d=su(d,cp(q,(.12,-.86,1.12),(.62,-.72,1.42),.13,.17),.12); d=ss(d,el(p,(0,-.95,.5),(.56,.3,.2)),.06); d=su(d,el(q,(1.5,-.35,-.35),(.42,.42,.44)),.18); d=su(d,cp(q,(1.0,-.05,.05),(1.5,-.3,-.3),.34,.3),.2); return d-.035*nh3(p,2.2)-.014*nh3(p,7,3)
    def m(v,n): c=tron(np.broadcast_to(H('#BFD6F2'),v.shape),np.broadcast_to(H('#FFFFFF'),v.shape),buoc(-.7,.5,n[:,2]+.4*nh3(v,2))); return tron(c,np.broadcast_to(H('#16263F'),v.shape),buoc(.05,-.03,el(v,(0,-.95,.5),(.56,.36,.2))))
    nan('tuyet',f,(-2.2,-1.6,-2),(2.2,1.5,2.1),.035,m,.6,0,.35,('noise',26,.3),.2)
    for s in(-1,1): mat_trum(s*.36,-.74,1.0,.23,'#5AC8FF',.4,'#DCEBFB',phat_=.6,mo=.72,duoi=.3)
    o=xoay([(0,0),(.17,0),(.16,.12),(.1,.6),(.03,.98),(0,1.0)],mat('carot','#F2741B',.5,bump=('wave',3,.5,1.5),coat=.2),28); o.location=(0,-.82,.78); o.rotation_euler=(math.pi/2+.12,0,.06)
    for x in(-.38,-.19,0,.19,.38): rang(x,-.98+x*x*.4,.65-abs(x)*.12,.2,.055,-1,c='#D8F0FF')
    k=mat('len','#C81E2A',.9,bump=('wave',9,.8,.6),sheen=.6); k2=mat('len2','#F4EFE4',.9,bump=('wave',9,.8,.6),sheen=.5)
    for i in range(24): a0=i*2*math.pi/24; vong(.86,.2,k if i%4<2 else k2,(0,0,.18),(.05,0,a0),n=12,goc=2*math.pi/24+.02)
    for i in range(6): hop(.4,.14,.17,k if i%2==0 else k2,(.42+.02*i,-1.02-.075*i,-.02-.165*i),(-.4,.1,0),b=.05)
    d=mat('mu','#1B1E2B',.75,sheen=.5,bump=('noise',60,.2)); o=tru(1.0,.09,d,b=.04,n=64); o.location=(0,.02,1.62); o.rotation_euler=(.08,.12,0); o=tru(.66,.85,d,r2=.72,b=.06,n=64); o.location=(0,.02,1.66); o.rotation_euler=(.08,.12,0); o=tru(.69,.17,k,b=.02,n=64); o.location=(0.02,.02,1.7); o.rotation_euler=(.08,.12,0)
    for x,z in((0,-.42),(.02,-.85),(0,-1.25)): cau(.1,mat('than','#1A1C22',.5,bump=('voronoi',5,.8)),(x,-1.2-.04*(z<-.6),z),n=24)
    go=mat('canh','#4A3324',.95,bump=('noise',12,.9))
    for s in(-1,1): 
        for a,l in((-.5,.34),(0,.42),(.45,.34)): ong([(s*1.55,-.7,-.3),(s*(1.62+math.sin(a)*l*.5),-.9,-.25+l*.5),(s*(1.66+math.sin(a)*l),-1.0,-.25+l)],.045,go,taper=[1,.8,.35])
# 4. Siêu Bọ Bug
def b_fpt():
    def f(p):
        q=mx(p); d=su(el(p,(0,.35,.15),(1.3,1.2,1.12)),el(p,(0,-.62,-.15),(.86,.62,.68)),.12); d=np.maximum(d,-(np.abs(p[...,0])-.022+np.where(p[...,1]>-.35,0,9)+np.where(p[...,2]>.35,0,9))); d=ss(d,el(p,(0,-1.2,-.48),(.42,.3,.16)),.05); return d
    def m(v,n):
        L=v[:,1]>-.42; vo=tron(np.broadcast_to(H('#D9480F'),v.shape),np.broadcast_to(H('#FF8A2B'),v.shape),buoc(-.6,1.2,v[:,2])); dau_=tron(np.broadcast_to(H('#0E3B2A'),v.shape),np.broadcast_to(H('#1E8A54'),v.shape),buoc(-.7,.5,v[:,2])); c=np.where(L[:,None],vo,dau_)
        for x,y,z,r in((.62,-.3,.85,.24),(.95,.3,.75,.25),(.5,.35,1.15,.24),(1.12,-.25,.2,.2),(.95,.9,.5,.24)): c=tron(c,np.broadcast_to(H('#14213D'),v.shape),buoc(r+.02,r-.02,np.linalg.norm(mx(v)-np.array([x,y,z]),axis=1))*L)
        c=tron(c,np.broadcast_to(H('#0A2018'),v.shape),buoc(-.35,-.6,v[:,2])*L); return tron(c,np.broadcast_to(H('#3A0A10'),v.shape),buoc(.04,-.02,el(v,(0,-1.2,-.48),(.42,.36,.16))))
    nan('bo',f,(-1.6,-1.5,-1.2),(1.6,1.8,1.5),.028,m,.16,1.,.05,('noise',30,.04))
    for s in(-1,1): mat_trum(s*.38,-1.02,.12,.3,'#FF7A1A',.36,'#1B7A4B',phat_=.5,mo=.78)
    e=mat('sung','#141821',.25,coat=.8)
    for s in(-1,1):
        ong([(s*.3,-.95,.42),(s*.5,-1.1,1.0),(s*.95,-1.2,1.35)],.045,e,taper=[1,.8,.6]); cau(.12,mat('dt','#FFC21A',.2,emit='#FFB21A',es=2.5),(s*.98,-1.21,1.38),n=24)
        ong([(s*.4,-1.1,-.5),(s*.66,-1.5,-.58),(s*.34,-1.78,-.52)],.12,e,taper=[1,.85,.12],res=5); ong([(s*.5,-1.42,-.56),(s*.42,-1.55,-.5)],.05,e,taper=[1,.1])
        for y0,x1,y1 in((-.55,1.75,-1.05),(.1,2.05,-.25),(.75,1.9,.7)): ong([(s*.9,y0,-.35),(s*(x1*.8),(y0+y1)/2,.3),(s*x1,y1,-.55),(s*(x1+.12),y1-.08,-1.35)],.11,e,taper=[1.1,1,.7,.4],res=5); cau(.13,mat('kh','#FF8A2B',.2,coat=1),(s*x1*.93,(y0+y1)/2-.03*0+(y1-y0)*.12,.02),n=20)
    for x in(-.26,-.09,.09,.26): rang(x,-1.2+x*x*.5,-.35,.15,.06,-1)
# 5. Chằn Tinh
def b_kinhbac():
    def f(p):
        q=mx(p); d=su(el(p,(0,.1,-.62),(1.18,.88,.95)),el(q,(.95,.05,-.12),(.6,.55,.52)),.3); d=su(d,el(p,(0,-.28,.78),(.86,.8,.84)),.18); d=su(d,el(p,(0,-.62,.32),(.72,.5,.36)),.15); d=su(d,cp(q,(.06,-1.0,1.0),(.62,-.84,1.28),.13,.2),.1); d=su(d,el(p,(0,-1.12,.66),(.26,.2,.18)),.08); d=su(d,el(q,(.17,-1.08,.6),(.14,.14,.12)),.06)
        d=ss(d,el(p,(0,-1.06,.2),(.56,.36,.17)),.06); d=su(d,el(q,(.88,-.15,.8),(.1,.2,.34),(0,.6,0)),.08); d=su(d,lo(q,[(1.3,.0,-.2),(1.72,-.25,-.85),(1.55,-.85,-1.15)],[.42,.34,.27],.1),.15); d=su(d,el(q,(1.5,-1.05,-1.12),(.34,.34,.32)),.1)
        for i in range(4): d=su(d,cp(q,(1.28+.15*i,-1.25,-.98),(1.28+.14*i,-1.42,-1.28),.11,.09),.04)
        for x in(.45,): d=su(d,el(q,(x,-.35,-1.5),(.42,.55,.3)),.15)
        d=ss(d,el(q,(.42,-.78,-.5),(.02,.3,.5)),.12); return d-.03*nh3(p,2.4)-.012*nh3(p,8,2)
    def m(v,n):
        c=tron(np.broadcast_to(H('#2F5D3A'),v.shape),np.broadcast_to(H('#6E9F4E'),v.shape),buoc(-1.6,1.5,v[:,2]+.5*nh3(v,1.6))); c=tron(c,np.broadcast_to(H('#A9BE6A'),v.shape),buoc(1.,.3,np.hypot(v[:,0]/.9,(v[:,2]+.75)/.8))*(v[:,1]<-.3)*.7); g=np.random.default_rng(7)
        for _ in range(26): p0=v[g.integers(len(v))]; r=g.uniform(.05,.13); c=tron(c,np.broadcast_to(H('#234729'),v.shape),buoc(r,r*.4,np.linalg.norm(v-p0,axis=1))*.7)
        c=tron(c,np.broadcast_to(H('#C0563F'),v.shape),buoc(.12,-.02,el(v,(0,-1.14,.62),(.3,.2,.18)))*.4); return tron(c,np.broadcast_to(H('#3A0710'),v.shape),buoc(.05,-.02,el(v,(0,-1.08,.2),(.56,.42,.17))))
    nan('chan',f,(-2.3,-1.7,-2),(2.3,1.4,2.),.034,m,.55,.15,.12,('noise',18,.35))
    for s in(-1,1): mat_trum(s*.36,-.88,.96,.22,'#FF5A1F',.42,'#3F7043',phat_=1.2,mo=.62,dung=True); o=xoay([(0,0),(.17,0),(.15,.2),(.1,.55),(.03,.85),(0,.88)],mat('sung2','#E9D9B0',.4,coat=.4,bump=('wave',5,.5,1.2),var=('#8A6A3C',2)),24); o.location=(s*.5,-.3,1.4); o.rotation_euler=(.25,s*.55,0); rang(s*.36,-1.24,.2,.52,.13,1,s*.18); vong(.12,.028,vang(),(s*.99,-.28,.46),(math.pi/2,0,.3),n=32)
    for x in(-.18,0,.18): rang(x,-1.27+x*x*.5,.33,.15,.07,-1)
    P,N=ph_ngau(f,16000,3,lambda v,n:(v[:,2]>1.05)&(v[:,1]>-.62)); long_(P,N,.75,.045,la_mat('toc','#14100E','#4A2A1C',.1,.6),(0,.5,.5),.35,4,.5); P,N=ph_ngau(f,9000,5,lambda v,n:(v[:,1]<-.75)&(v[:,2]>-.12)&(v[:,2]<.06)&(np.abs(v[:,0])<.6)); long_(P,N,.42,.035,la_mat('rau','#14100E','#3A2116',.1,.6),(0,0,-1.2),.25,6)
    d=mat('kho','#7A2A1C',.9,bump=('noise',30,.5),sheen=.4); vong(1.12,.12,d,(0,.1,-1.18),(.0,0,0),sc=(1,.78,1.6)); 
    o=xoay([(0,0),(.12,0),(.13,.6),(.2,1.1),(.34,1.7),(.36,2.1),(.22,2.35),(0,2.4)],mat('chuy','#5A3A22',.9,bump=('noise',9,1.),var=('#3A2414',2)),32); o.location=(1.5,-1.12,-1.35); o.rotation_euler=(.1,.28,0); c_=o
    for i in range(16): a=i*2.4; z=1.25+i*.065; r=.27+.05*math.sin(i); p=Vector((math.cos(a)*r,math.sin(a)*r,z)); p.rotate(c_.rotation_euler); q=xoay([(0,0),(.055,0),(0,.2)],kim('#C8CDD6',.3),12); q.location=c_.location+p; n=Vector((math.cos(a),math.sin(a),.15)); n.rotate(c_.rotation_euler); q.rotation_euler=n.to_track_quat('Z','Y').to_euler()
# 6. Quái Bánh Nướng
def b_trungthu():
    n_=12
    def f(p):
        a=np.arctan2(p[...,0],p[...,2]); r=np.hypot(p[...,0],p[...,2]); R0=1.42+.085*np.abs(np.cos(a*n_/2))**.7; d=si(r-R0,np.abs(p[...,1])-.62,.16); q=p.copy(); fr=p[...,1]<0
        d=su(d,np.maximum(np.abs(r-1.22)-.045,np.abs(p[...,1]+.62)-.07),.05); d=su(d,np.maximum(np.abs(np.abs(r-1.02)-.02*0)-.03,np.abs(p[...,1]+.62)-.05)-.0,.04)
        c=np.minimum(np.hypot(p[...,0]-1.22,p[...,2]-1.2)-.6,np.minimum(np.hypot(p[...,0]-.72,p[...,2]-1.5)-.4,np.hypot(p[...,0]-1.56,p[...,2]-.68)-.38)); d=ss(d,c,.03); m2=mx(p); d=ss(d,el(p,(0,-.72,-.42),(.68,.3,.3)),.05); d=su(d,cp(m2,(.1,-.66,.28),(.66,-.62,.6),.1,.13),.07); d=su(d,lo(m2,[(1.35,-.1,-.25),(1.85,-.35,-.55),(1.95,-.75,-.2)],[.19,.15,.16],.08),.08); d=su(d,el(m2,(.55,-.2,-1.6),(.3,.42,.2)),.1); return d-.012*nh3(p,6)
    def m(v,n):
        r=np.hypot(v[:,0],v[:,2]); nau=tron(np.broadcast_to(H('#E9A03A'),v.shape),np.broadcast_to(H('#A3541A'),v.shape),np.clip(.25+buoc(1.05,1.5,r)*.5+.6*nh3(v,1.8)+buoc(-.55,-.75,v[:,1])*.45,0,1)); c1=np.minimum(np.hypot(v[:,0]-1.22,v[:,2]-1.2)-.6,np.minimum(np.hypot(v[:,0]-.72,v[:,2]-1.5)-.4,np.hypot(v[:,0]-1.56,v[:,2]-.68)-.38)); trong_=(np.abs(c1)<.035)&(np.abs(v[:,1])<.5); nh_=tron(np.broadcast_to(H('#5A2A12'),v.shape),np.broadcast_to(H('#8C4A1E'),v.shape),np.clip(.5+nh3(v,5),0,1)); c=np.where(trong_[:,None],nh_,nau); return tron(c,np.broadcast_to(H('#3A0A0A'),v.shape),buoc(.05,-.02,el(v,(0,-.72,-.42),(.68,.34,.3))))
    nan('banh',f,(-2.3,-1.2,-2),(2.3,1.,1.8),.03,m,.42,.45,.1,('noise',22,.2))
    cau(.27,mat('trungm','#FF9A1A',.35,coat=.6,sss=.3),(.86,-.18,.82),n=32); cau(.17,mat('trungm','#FF9A1A',.35,coat=.6,sss=.3),(1.18,-.3,.6),n=32) ; [cau(.05,mat('hat','#F3E3B8',.5),(x,y,z),sc=(1,.6,1.5),n=12) for x,y,z in((.68,-.36,1.1),(.62,-.2,1.24),(.98,-.5,.62),(1.32,-.42,.52),(1.4,-.2,.5))]
    for s in(-1,1): mat_trum(s*.42,-.66,.22,.27,'#E11D2E',.4,'#B96A22',phat_=.5,mo=.66)
    for x in(-.5,-.3,-.1,.1,.3,.5): rang(x,-.78+x*x*.1,-.17-abs(x)*.13,.2,.085,-1); rang(x*.8,-.78,-.68+abs(x)*.1,.16,.07)
    for a in np.linspace(0,2*math.pi,9)[:-1]:
        if 0<a<.0: continue
        x,z=math.sin(a)*1.12,math.cos(a)*1.12
        if x>.4 and z>.3: continue
        cau(.07,mat('noi','#C87A28',.4,coat=.5),(x,-.66,z),n=16)
# 7. Bạch Tuộc Mực
def b_bien():
    g=np.random.default_rng(5); T=[]
    for i,(a,l) in enumerate(((-2.75,1.75),(-2.2,2.0),(-1.75,1.6),(-1.3,1.65),(-.88,2.0),(-.36,1.75),(.35,1.6),(2.8,1.6))):
        P=[];
        for k in range(9): u=k/8; r=.55+l*u; w=.42*math.sin(u*6.5+i*1.7)*u; aa=a+w*.6; P.append((math.cos(aa)*r,math.sin(aa)*r*.82,-.72-.62*math.sin(min(1,u*1.4)*math.pi/2)+(.75*max(0,u-.55)**1.1*1.9 if i in(0,1,4,5) else .16*max(0,u-.7))))
        T.append((P,[.42*(1-u*.9)+.02 for u in np.linspace(0,1,9)]))
    def f(p):
        q=mx(p); d=su(el(p,(0,.15,.75),(1.12,1.05,1.18)),el(p,(0,.0,-.35),(.86,.8,.5)),.35); d=su(d,cp(q,(.12,-.82,.62),(.66,-.68,.92),.1,.14),.1)
        for P,R_ in T: d=su(d,lo(p,P,R_,.08),.16)
        d=ss(d,el(p,(0,-.86,-.2),(.34,.25,.2)),.05); return d-.022*nh3(p,2.6)
    def m(v,n):
        c=tron(np.broadcast_to(H('#5B1B7A'),v.shape),np.broadcast_to(H('#E0457F'),v.shape),buoc(-1.5,1.9,v[:,2]+.45*nh3(v,1.7))); 
        for _ in range(46): p0=v[g.integers(len(v))]; r=g.uniform(.05,.17); c=tron(c,np.broadcast_to(H('#FFB36B'),v.shape),buoc(r,r*.6,np.linalg.norm(v-p0,axis=1))*(n[:,2]>.05)*.75)
        c=tron(c,np.broadcast_to(H('#FFC9B0'),v.shape),buoc(-.2,-.75,n[:,2])*(v[:,2]<-.6)*.85); return tron(c,np.broadcast_to(H('#2A0614'),v.shape),buoc(.05,-.02,el(v,(0,-.88,-.2),(.34,.28,.2))))
    nan('muc',f,(-2.9,-2.6,-2),(2.9,2.2,2.1),.036,m,.2,.9,.22,('noise',12,.1))
    for s in(-1,1): mat_trum(s*.44,-.68,.52,.31,'#FFD21A',.36,'#B03374',mo=.72,phat_=.3); 
    u=mat('giac','#FFD9C4',.35,coat=.6,sss=.2)
    for i in(0,1,3,4,5):
        P,R_=T[i]; P=np.array(P)
        for k in np.linspace(2.2,7.6,11): j=int(k); w=k-j; c=P[j]*(1-w)+P[min(8,j+1)]*w; r=R_[j]*(1-w)+R_[min(8,j+1)]*w; vong(r*.3,r*.13,u,(c[0],c[1]-r*.86,c[2]-r*.32),(math.pi/2-.4,0,0),n=20,k=8)
    for x in(-.13,.13): rang(x,-.95,-.07,.17,.07,-1)
# 8. Nấm Khổng Lồ
def b_rung():
    def f(p):
        q=mx(p); r=np.hypot(p[...,0],p[...,1]); mu=el(p,(0,.0,.75),(1.72,1.55,1.18)); mu=si(mu,-(p[...,2]-.52+.10*np.sin(3*np.arctan2(p[...,1],p[...,0]))*0),.14); mu=ss(mu,el(p,(0,.0,.36),(1.42,1.27,.42)),.08); th=su(el(p,(0,.0,-.72),(.95,.85,.92)),cp(p,(0,0,-.2),(0,0,.8),.66,.6),.25)
        th=su(th,cp(q,(.1,-.8,-.18),(.58,-.68,.06),.1,.14),.1); th=ss(th,el(p,(0,-.86,-.95),(.5,.3,.25)),.05); th=su(th,lo(q,[(.8,-.05,-.55),(1.3,-.35,-.75),(1.42,-.8,-.4)],[.2,.15,.15],.08),.1)
        for a in(-.45,0,.45): th=su(th,cp(q,(1.42,-.8,-.4),(1.42+math.sin(a)*.26,-.98,-.4+math.cos(a)*.24),.09,.05),.05)
        for i,(x,y) in enumerate(((.45,-.55),(.95,-.3),(.9,.4))): th=su(th,lo(q,[(x*.7,y*.7,-1.35),(x*1.15,y*1.2,-1.62),(x*1.6,y*1.55,-1.7)],[.24,.15,.05],.08),.12)
        d=su(mu,th,.06); g=np.random.default_rng(2)
        for _ in range(26):
            a,b=g.uniform(0,6.28),g.uniform(.05,1.35); c=(math.cos(a)*math.sin(b)*1.7,math.sin(a)*math.sin(b)*1.53,.75+math.cos(b)*1.16); s=g.uniform(.09,.23)
            if c[2]<.62: continue
            d=su(d,el(p,c,(s,s,s*.8)),.03)
        return d-.02*nh3(p,2.6)
    dem_=[]; g=np.random.default_rng(2)
    for _ in range(26): a,b=g.uniform(0,6.28),g.uniform(.05,1.35); c=(math.cos(a)*math.sin(b)*1.7,math.sin(a)*math.sin(b)*1.53,.75+math.cos(b)*1.16); s=g.uniform(.09,.23); dem_.append((c,s))
    def m(v,n):
        L=(v[:,2]>.44)&(np.hypot(v[:,0],v[:,1])>.72)|(v[:,2]>.95); do=tron(np.broadcast_to(H('#8E0F1C'),v.shape),np.broadcast_to(H('#E2322B'),v.shape),buoc(.4,1.7,v[:,2]+.4*nh3(v,1.5))); kem=tron(np.broadcast_to(H('#C9AE84'),v.shape),np.broadcast_to(H('#F6E9CC'),v.shape),np.clip(buoc(-1.7,.2,v[:,2])+.5*nh3(v,2.2),0,1)); c=np.where(L[:,None],do,kem)
        for p0,s in dem_:
            if p0[2]>=.62: c=tron(c,np.broadcast_to(H('#FFF4E0'),v.shape),buoc(s*1.12,s*.95,np.linalg.norm(v-np.array(p0),axis=1)))
        a=np.arctan2(v[:,1],v[:,0]); c=tron(c,np.broadcast_to(H('#D8B98A'),v.shape),((v[:,2]<.62)&(n[:,2]<-.2)&(np.hypot(v[:,0],v[:,1])>.7))*(.5+.5*np.sin(a*64))); c=tron(c,np.broadcast_to(H('#4E7A34'),v.shape),buoc(-1.25,-1.6,v[:,2]+.3*nh3(v,3))*.8); return tron(c,np.broadcast_to(H('#3A120A'),v.shape),buoc(.05,-.02,el(v,(0,-.88,-.95),(.5,.34,.25))))
    nan('nam',f,(-2.1,-1.8,-1.9),(2.1,1.8,2.2),.033,m,.38,.4,.2,('noise',16,.22))
    for s in(-1,1): mat_trum(s*.37,-.68,-.36,.25,'#7DDC2A',.4,'#E2CFA4',phat_=.6,mo=.66)
    for x in(-.32,-.11,.11,.32): rang(x,-.92+x*x*.3,-.75-abs(x)*.08,.18,.075,-1); rang(x*.8,-.9,-1.17+abs(x)*.1,.13,.06)
    P,N=ph_ngau(f,5000,4,lambda v,n:v[:,2]<-1.45); long_(P,N,.28,.03,la_mat('co','#2E5A22','#79B04A',.35),(0,0,1.2),.4,5)
# 9. Xác Ướp
def b_aicap():
    def th(p):
        q=mx(p); d=su(el(p,(0,.05,-.7),(1.0,.72,1.0)),el(q,(.72,.0,-.05),(.5,.46,.42)),.25); d=su(d,el(p,(0,-.12,.98),(.78,.74,.86)),.16); d=su(d,lo(q,[(1.0,.0,-.1),(1.42,-.5,-.35),(1.3,-1.12,-.0)],[.3,.24,.2],.1),.14); d=su(d,el(q,(1.28,-1.22,.12),(.24,.24,.24)),.08)
        for i in range(4): d=su(d,cp(q,(1.12+.11*i,-1.32,.25),(1.1+.13*i,-1.5,.44),.075,.06),.03)
        d=su(d,cp(q,(.45,0,-1.3),(.5,-.1,-1.85),.4,.34),.15); return ss(d,el(q,(.32,-.84,1.1),(.26,.2,.16),(0,.28,0)),.05)
    def f(p):
        d=th(p); a=np.arctan2(p[...,0],-p[...,1]); t=p[...,2]*4.6+.55*np.sin(a*1.+p[...,2]*1.7)+.35*np.sin(2.3*p[...,0]+p[...,2]*3.1); s=t-np.floor(t); b=(.055*(1-s)**.8)*(1-buoc(.93,1.,s))-.02; u=p[...,2]*3.4-p[...,0]*2.2+.4*np.sin(p[...,2]*2); s2=u-np.floor(u); w=buoc(.35,.6,np.sin(1.3*np.floor(u)+p[...,2]*.7)); b=b*(1-w)+(.055*(1-s2)**.8-.012)*w; return d-b
    def m(v,n):
        c=tron(np.broadcast_to(H('#A8875A'),v.shape),np.broadcast_to(H('#EAD9B2'),v.shape),np.clip(.62+.7*nh3(v,2.2)+.3*nh3(v,9),0,1)); z=v[:,2]*4.6+.55*np.sin(np.arctan2(v[:,0],-v[:,1])+v[:,2]*1.7)+.35*np.sin(2.3*v[:,0]+v[:,2]*3.1); s=z-np.floor(z); c=c*(1-.35*buoc(.8,1.,s))[:,None]; return tron(c,np.broadcast_to(H('#120A06'),v.shape),buoc(.08,-.0,el(mx(v),(.32,-.84,1.1),(.26,.24,.16),(0,.28,0))))
    nan('uop',f,(-1.9,-1.8,-2.2),(1.9,1.1,2.1),.028,m,.92,0,.05,('noise',60,.5),.3)
    for s in(-1,1): cau(.15,mat('mx','#FFE98A',.3,emit='#FFC23A',es=9),(s*.31,-.68,1.08),sc=(1.15,.8,.72),n=32); cau(.06,mat('mn','#7A2A00',.3),(s*.29,-.82,1.07),n=16)
    # khăn nê-mét, rắn vàng, vòng cổ
    va=vang(); xa=mat('lam','#1D4ED8',.3,coat=.7)
    def kh(p): q=mx(p); d=el(p,(0,.06,1.12),(.98,.86,.92)); d=np.maximum(d,-(p[...,1]+.42+.6*(p[...,2]-1.55))); d=su(d,cp(q,(.92,-.1,1.0),(1.06,-.12,.1),.24,.3),.18); return si(d,-(p[...,2]+.05),.05)
    def km(v,n): t=(v[:,2]*5.2+np.abs(v[:,0])*1.2); return tron(np.broadcast_to(H('#F0B429'),v.shape),np.broadcast_to(H('#1E3FAE'),v.shape),buoc(.45,.5,np.abs((t%1)-.5)*2))
    nan('khan',kh,(-1.6,-1.2,-.2),(1.6,1.2,2.2),.026,km,.3,.6,0,('noise',40,.08),metal=.35)
    vong(.9,.075,va,(0,-.02,1.56),(.32,0,0),sc=(1,.93,1)); ong([(0,-.86,1.5),(0,-1.08,1.68),(0,-.98,1.92),(0,-1.12,2.08)],.1,va,taper=[1.1,1.3,1.,.7],res=5); [cau(.03,mat('mr','#E11D2E',.1,emit='#E11D2E',es=2),(s*.045,-1.17,2.09),n=10) for s in(-1,1)]
    for i,(r,c) in enumerate(((.62,'#F0B429'),(.76,'#1D9A8A'),(.9,'#F0B429'),(1.02,'#C81E2A'))): vong(r,.065,mat('co'+c,c,.25,coat=.7,metal=.5 if c=='#F0B429' else 0),(0,-.06,.2-.07*i),(.28,0,0),sc=(1,.86,1))
    for s,L in((-1,[(-1.35,-1.2,-.05),(-1.42,-1.25,-.6),(-1.3,-1.2,-1.1)]),(1,[(.9,-.6,-1.2),(1.1,-.75,-1.6),(1.35,-.8,-1.75)])): 
        P=np.array(L); V_=[]; n=30
        for k in range(n): u=k/(n-1); c=(1-u)**2*P[0]+2*u*(1-u)*P[1]+u*u*P[2]; V_+= [c+[.0-.09,.03*math.sin(u*9),0],c+[.09,.03*math.cos(u*8),0]]
        mesh('dai',V_,[(2*k,2*k+1,2*k+3,2*k+2) for k in range(n-1)],mat('daiv','#DCC79C',.95,bump=('noise',60,.5)),True)
# 10. Rô-bốt Nhiễu Sóng
def b_neon():
    k=mat('vo','#2A2F4A',.22,metal=.85,coat=.6,noise_rough=.08); k2=kim('#AEB9D6',.2); t=phat('#22D3EE',6.); h=phat('#FF2E93',6.); den_=mat('mhinh','#05060D',.05,coat=1)
    hop(2.7,1.7,1.9,k,(0,0,.75),b=.32,seg=8); hop(2.86,1.3,1.5,k2,(0,.05,.75),b=.2,seg=6); hop(2.2,.12,1.42,den_,(0,-.84,.78),b=.05); P=tron_goc(2.28,1.5,.24); ve_da_giac(P.difference(P.buffer(-.05)),.03,t,(0,-.88,.78),RZ,.01)
    for s in(-1,1): Q=Polygon([(s*.24,.02),(s*.92,.36),(s*.86,-.08),(s*.36,-.2)]); ve_da_giac(Q.buffer(.02),.012,h,(0,-.93,.92),RZ,.0)
    Z=[(-.82,.0)]+[(-.82+.164*i,(-.13 if i%2 else .07)) for i in range(1,10)]+[(.82,0)]; ve_da_giac(__import__('shapely.geometry',fromlist=['x']).LineString(Z).buffer(.04,join_style=2),.012,t,(0,-.93,.4),RZ,.0)
    for x,z,w in((-.55,1.28,.5),(.42,1.18,.7),(-.2,.62,.34),(.6,.6,.3),(-.75,.16,.4),(.2,.12,.6)): hop(w,.012,.035,phat('#A855F7' if w<.45 else '#22D3EE',3.),(x,-.92,z),b=0)
    for s in(-1,1): tru(.36,.3,k2,(s*1.42,0,.75),(0,s*math.pi/2,0),b=.06); vong(.24,.045,h,(s*1.73,0,.75),(0,math.pi/2,0),n=48); ong([(s*.7,0,1.65),(s*.85,0,2.1),(s*1.12,-.05,2.35)],.05,k2); cau(.13,phat('#FF2E93',9.),(s*1.14,-.05,2.38),n=24)
    tru(.42,.35,mat('cao','#12141F',.7,bump=('wave',7,.8,.2)),(0,0,-.5),b=.03); hop(2.0,1.35,1.15,k,(0,0,-1.0),b=.25,seg=8); hop(1.1,.1,.62,den_,(0,-.68,-.98),b=.04); [hop(.09,.03,.1+.1*abs(math.sin(i*1.9)+.6),phat('#22D3EE' if i%2 else '#FF2E93',4.),(-.42+.12*i,-.74,-.98),b=0) for i in range(8)]
    for s in(-1,1):
        cau(.36,k2,(s*1.2,0,-.75),n=40); ong([(s*1.25,0,-.75),(s*1.85,-.15,-1.1),(s*1.85,-.7,-.75)],.17,mat('cao','#12141F',.7,bump=('wave',7,.8,.2)),res=6); tru(.28,.42,k,(s*1.85,-.6,-.72),(math.pi/2+.4,0,0),b=.06)
        for a in(-.9,0,.9): ong([(s*1.85+math.sin(a)*.2,-1.0,-.55+math.cos(a)*.2),(s*1.85+math.sin(a)*.36,-1.25,-.45+math.cos(a)*.34),(s*1.85+math.sin(a)*.2,-1.5,-.4+math.cos(a)*.22)],.07,k2,taper=[1,1,.5]); 
        tru(.34,.22,k,(s*.6,0,-1.78),b=.05); vong(.34,.04,t,(s*.6,0,-1.6),n=48)
    for a,b,c in(((-1.38,-.5,1.5),(-1.0,-.86,1.75),(-.6,-.86,1.62)),((1.3,-.86,.05),(1.0,-.9,-.1),(.8,-.86,.02))): ong([a,b,c],.03,mat('day','#FACC15',.4),res=3)
TR=dict(vutru=b_vutru,tet=b_tet,noel=b_noel,fpt=b_fpt,kinhbac=b_kinhbac,trungthu=b_trungthu,bien=b_bien,rung=b_rung,aicap=b_aicap,neon=b_neon)
if __name__=='__main__':
    a=sys.argv[1:]; ph=float(a[0]); 
    for k in a[1:] or TR: t=time.time(); studio(); TR[k](); may_anh((0,-14,1.1),(0,0,.22),88,820,820); print(k,'dựng',round(time.time()-t),'s'); ve(f'/home/claude/bl/ra/trum-{k}.png',24 if ph<1 else 44,int(100*ph),trong=True,ex=.12)
