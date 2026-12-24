from bl import *
def nen_tru(x): return x
# ========== chi tiết dùng chung ==========
def mai_viet(W, Dp, H, m, cong=.55, loc=(0,0,0), rz=0, col=None, vuot=1.0):
    """Mái ngói bốn đao cong: 4 dốc, sóng ngói, bờ nóc và đầu đao."""
    c=col; P=[]; 
    def doc(W,Dp,nx,ny,xoayz):
        u=np.linspace(-1,1,nx); v=np.linspace(0,1,ny); U,V=np.meshgrid(u,v); hw=W/2-V*Dp/2*.92; x=U*hw; k=np.abs(U)**5*(1-V)**2.2
        y=-(Dp/2)*(1-V)-k*.5*vuot; z=H*(V**1.28)+k*cong*1.7; x=x+np.sign(U)*k*.45*vuot
        z=z+.05*np.abs(np.sin(x*math.pi/.3))**.7+.035*((V*ny*.5)%1)
        ca,sa=math.cos(xoayz),math.sin(xoayz); X=x*ca-y*sa; Y=x*sa+y*ca; i=np.arange(nx*ny).reshape(ny,nx); f=np.stack([i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,1:].ravel(),i[1:,:-1].ravel()],1)
        o=mesh('mai',np.stack([X.ravel(),Y.ravel(),z.ravel()],1),f,m,True,col=c); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.12; P.append(o)
    doc(W,Dp,int(W*22),40,0); doc(W,Dp,int(W*22),40,math.pi); doc(Dp,W if W<Dp else Dp,int(Dp*22),40,math.pi/2) if False else None
    # hai chái
    for s in(-1,1):
        u=np.linspace(-1,1,int(Dp*22)); v=np.linspace(0,1,40); U,V=np.meshgrid(u,v); hw=Dp/2*(1-V); k=np.abs(U)**5*(1-V)**2.2; y=U*hw+np.sign(U)*k*.45*vuot; x=s*(W/2-V*Dp/2*.92+k*.5*vuot); z=H*(V**1.28)+k*cong*1.7+.05*np.abs(np.sin(y*math.pi/.3))**.7+.035*((V*20)%1); n=len(u); i=np.arange(n*40).reshape(40,n); f=np.stack([i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,1:].ravel(),i[1:,:-1].ravel()],1); o=mesh('mai',np.stack([x.ravel(),y.ravel(),z.ravel()],1),f,m,True,col=c); P.append(o)
    bo=mat('bonoc','#8C6A55',.8,bump=('noise',8,.4)); L=W-Dp*.92
    P.append(hop(L+.5,.3,.42,bo,(0,0,H+.12),b=.08,col=c))
    for s in(-1,1): 
        P.append(ong([(s*(L/2+.1),0,H+.25),(s*(L/2+.45),0,H+.5),(s*(L/2+.35),0,H+.95),(s*(L/2+.02),0,H+.9)],.12,bo,c,taper=[1.2,1,.7,.3]))
        for t in(-1,1): 
            q=[]
            for V in np.linspace(1,0,9): k=(1-V)**2.2; q.append((s*(W/2-V*Dp/2*.92+k*.5*vuot),t*(Dp/2*(1-V)+k*.5*vuot),H*V**1.28+k*cong*1.7+.1))
            q.append((q[-1][0]+s*.22,q[-1][1]+t*.22,q[-1][2]+.42)); P.append(ong(q,.1,bo,c,taper=[1.1]*8+[1,.35]))
    for o in P: o.location=Vector(loc)+Matrix.Rotation(rz,3,'Z')@Vector(o.location); o.rotation_euler.z+=rz
    return P
def long_den(c='#E1251B', r=.42, col=None, tua='#F2C230', es=5.5, dang='tron'):
    g=nhom('ld'); m=D.materials.new('giay'); m.use_nodes=True; nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=rgb(c); b.inputs['Roughness'].default_value=.7; b.inputs['Emission Color'].default_value=rgb(c); b.inputs['Emission Strength'].default_value=es
    t=np.linspace(-math.pi/2*.86,math.pi/2*.86,26); n=80; a=np.arange(n)*2*math.pi/n; rib=1-.055*np.abs(np.sin(a*8)); V=[]
    for x in t:
        rr=r*math.cos(x)**(.62 if dang=='tron' else 1.15); V.append(np.stack([np.cos(a)*rr*rib,np.sin(a)*rr*rib,np.full(n,math.sin(x)*r*(.86 if dang=='tron' else 1.25))],1))
    i=np.arange(26*n).reshape(26,n); f=np.stack([i[:-1].ravel(),np.roll(i[:-1],-1,1).ravel(),np.roll(i[1:],-1,1).ravel(),i[1:].ravel()],1); mesh('den',np.concatenate(V),f,m,True,col=g); v=mat('vang','#E8B02E',.28,metal=1.); h=r*(.8 if dang=='tron' else 1.16)
    for s in(-1,1): tru(r*.36,.07,v,(0,0,s*h-.035),n=28,col=g)
    ong([(0,0,h),(0,0,h+.5)],.012,v,g,1); tm=mat('tua',tua,.6,sheen=.5)
    for q in range(10): a1=q*.628; ong([(math.cos(a1)*.05,math.sin(a1)*.05,-h),(math.cos(a1)*.07,math.sin(a1)*.07,-h-r*1.15)],.012,tm,g,1)
    cau(.07,v,(0,0,-h-.03),n=16,col=g); return g
def day_den(p,q,nhoms,n,vong_=1.,den_=True,sc=1.):
    p,q=Vector(p),Vector(q); f=lambda t:p.lerp(q,t)-Vector((0,0,4*vong_*t*(1-t))); ong([tuple(f(t)) for t in np.linspace(0,1,14)],.015,mat('day','#1A1210',.9),res=1)
    for i in range(n): t=(i+.5)/n; x=f(t); dat(nhoms[i%len(nhoms)],(x.x,x.y,x.z-.85*sc),R.uniform(0,3),sc)
def da(r,m,loc,seed=1,sc=(1,1,1),n=40,do=.28,col=None):
    t=np.linspace(0,math.pi,n//2+1); a=np.arange(n)*2*math.pi/n; T,A=np.meshgrid(t,a,indexing='ij'); X=np.sin(T)*np.cos(A);Y=np.sin(T)*np.sin(A);Z=np.cos(T); k=1+do*fbm(X*1.6+seed*3.1+Z,Y*1.6+Z*1.3+seed,5); i=np.arange((n//2+1)*n).reshape(n//2+1,n); f=np.stack([i[:-1].ravel(),i[1:].ravel(),np.roll(i[1:],-1,1).ravel(),np.roll(i[:-1],-1,1).ravel()],1); return mesh('da',np.stack([X*k,Y*k,Z*k],2).reshape(-1,3)*r,f,m,True,loc,sc=sc,col=col)
def co_dai(vung,n,h,m,tranh=None,cao=None,w=.02):
    x0,x1,y0,y1=vung; P=np.stack([_rng_u(x0,x1,n),_rng_u(y0,y1,n)],1); 
    if tranh is not None: P=P[~tranh(P[:,0],P[:,1])]
    z=cao(P[:,0],P[:,1]) if cao else np.zeros(len(P)); G=np.random.default_rng(5); la(np.concatenate([P,z[:,None]],1),G.normal(0,.32,(len(P),3))+[0,0,1],h*G.uniform(.5,1.3,len(P)),w,m,cong=.35)
def _rng_u(a,b,n): return np.random.default_rng(int(abs(a*7+b*13)+n)%99991).uniform(a,b,n)
def lua(loc,r=.35):
    m=D.materials.new('lua'); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value=rgb('#FF8A1F'); b.inputs['Emission Strength'].default_value=26
    for i in range(6): a=i*1.05; xoay([(0,0),(r*.34,.1*r),(r*.42,.5*r),(r*.2,1.3*r),(0,2.1*r*R.uniform(.7,1.15))],m,16,(loc[0]+math.cos(a)*r*.35,loc[1]+math.sin(a)*r*.35,loc[2]))
    den('POINT',(loc[0],loc[1],loc[2]+r*1.4),340*r*2,'#FF9A3D',.25)
# ========== 1. Trạm không gian ==========
def vutru():
    moi(); th=mat('thep','#5B6478',.34,metal=.9,noise_rough=.12,bump=('noise',2.5,.05)); toi=mat('toi','#141A28',.38,metal=.8,noise_rough=.1); tr=mat('trang','#C9D2E2',.32,metal=.15,coat=.5,noise_rough=.08); xanh=phat('#4FD4FF',9); cam=phat('#FFA24A',7)
    for i in range(-8,9):
        for j in range(-4,7):
            if abs(i)<=1: hop(1.86,1.86,.12,mat('go',['#1D2434','#232B3D'][(i+j)%2],.22,metal=.75,noise_rough=.1),(i*1.92,j*1.92,-.06),b=.035)
            else: hop(1.86,1.86,.12,mat('go2',['#2A3245','#323B50'][(i+j)%2],.34,metal=.8,noise_rough=.14,bump=('noise',3,.05)),(i*1.92,j*1.92,-.06),b=.035)
    for s in(-1,1): hop(.07,24,.03,xanh,(s*2.9,2,.005),b=0)
    # bục
    tru(4.1,.2,toi,(0,6.6,0),n=128,b=.05); tru(3.2,.2,tr,(0,6.6,.2),n=128,b=.05); vong(3.23,.03,xanh,(0,6.6,.29),n=160,k=10); vong(4.12,.024,phat('#9BE7FF',5),(0,6.6,.1),n=160,k=10); tru(2.7,.02,toi,(0,6.6,.4),n=96,b=.004)
    # khung cửa kính vòm
    for k,a in enumerate(np.linspace(-1.18,1.18,7)):
        x=math.sin(a)*15.5; y=math.cos(a)*9.5+4.5; q=[(x,y,0),(x*1.0,y,3.8),(x*.93,y-.5,6.6),(x*.72,y-2.2,8.8),(x*.4,y-4.6,10.1)]; ong(q,.27,tr,res=4); ong([(p[0]*.985,p[1]-.2,p[2]) for p in q],.045,phat('#7FDFFF',4),res=1)
    ong([(math.sin(a)*15.4,math.cos(a)*9.4+4.5,1.15) for a in np.linspace(-1.2,1.2,24)],.34,tr); ong([(math.sin(a)*15.2,math.cos(a)*9.2+4.5,1.52) for a in np.linspace(-1.2,1.2,24)],.04,cam)
    ong([(math.sin(a)*14.3,math.cos(a)*8.6+4,6.7) for a in np.linspace(-1.2,1.2,24)],.12,th)
    ong([(math.sin(a)*15.5*.4,math.cos(a)*9.5+4.5-4.6,10.1) for a in np.linspace(-1.35,1.35,24)],.4,tr); ong([(math.sin(a)*15.5*.4,math.cos(a)*9.5+4.5-4.85,9.72) for a in np.linspace(-1.35,1.35,24)],.05,phat('#9BE7FF',9),res=1)
    # tường và bảng điều khiển
    for s in(-1,1):
        for j in range(4): 
            y=-3+j*2.6; x=s*(11.2+j*.3); hop(.5,2.4,6.5,tr,(x,y,3.2),b=.12); hop(.12,1.7,1.5,mat('kinhd','#050A14',.08,coat=1),(x-s*.27,y,2.6),b=.05); 
            for q in range(5): hop(.03,R.uniform(.4,1.3),.07,phat(['#4FD4FF','#8BE9C0','#FFA24A'][q%3],6),(x-s*.35,y-.1,2.1+q*.24),b=0)
            hop(.1,2.2,.09,phat('#DDF6FF',8),(x-s*.28,y,5.2),b=0)
        hop(1.5,3.4,1.05,tr,(s*8.6,2.2,.52),(0,0,s*-.28),b=.14); hop(1.35,3.1,.07,mat('kinhd','#050A14',.08,coat=1),(s*8.6,2.2,1.09),(0,s*.0,s*-.28),b=.03)
        for q in range(7): hop(.55,.04,.02,phat(['#4FD4FF','#8BE9C0'][q%2],5),(s*8.6+R.uniform(-.2,.2),1+q*.4,1.14),(0,0,s*-.28),b=0)
    # hành tinh
    m=D.materials.new('ht'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); co=N('ShaderNodeTexCoord'); t=N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=.055; t.inputs['Detail'].default_value=12; t.inputs['Roughness'].default_value=.6; L(co.outputs['Object'],t.inputs['Vector']); r=N('ShaderNodeValToRGB'); e=r.color_ramp.elements
    for _ in range(4): e.new(.5)
    for i,(p,c) in enumerate([(.0,'#0A2B66'),(.47,'#12509A'),(.505,'#C8B98A'),(.53,'#3F7A43'),(.62,'#6B6A45'),(.75,'#E8EEF2')]): e[i].position=p; e[i].color=rgb(c)
    L(t.outputs[0],r.inputs[0]); t2=N('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value=.09; t2.inputs['Detail'].default_value=12; t2.inputs['Distortion'].default_value=1.2; L(co.outputs['Object'],t2.inputs['Vector']); q=N('ShaderNodeMapRange'); q.inputs['From Min'].default_value=.5; q.inputs['From Max'].default_value=.68; L(t2.outputs[0],q.inputs[0]); x=N('ShaderNodeMix'); x.data_type='RGBA'; L(q.outputs[0],x.inputs[0]); L(r.outputs[0],x.inputs[6]); x.inputs[7].default_value=(.9,.94,1,1); L(x.outputs[2],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.6
    lw=N('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.32; pw=N('ShaderNodeMath'); pw.operation='POWER'; L(lw.outputs['Facing'],pw.inputs[0]); pw.inputs[1].default_value=3; ml=N('ShaderNodeMath'); ml.operation='MULTIPLY'; ml.inputs[1].default_value=1.6; L(pw.outputs[0],ml.inputs[0]); b.inputs['Emission Color'].default_value=rgb('#4AA8FF'); L(ml.outputs[0],b.inputs['Emission Strength'])
    cau(34,m,(-26,96,20),n=128,rot=(.3,.2,.8)); cau(5.4,mat('sao2','#C98A5C',.7,var=('#7A4630',.35)),(37,100,29),n=64); vong(9.4,1.2,mat('vd','#D9B98F',.6),(37,100,29),(1.25,.2,.3),sc=(1,1,.03))
    den('SUN',(0,0,50),5.5,'#FFF1DC',.01,(-22,50,0) if False else None).rotation_euler=(math.radians(58),0,math.radians(48))
    den('AREA',(0,3,9.5),620,'#BFE4FF',7,(0,6,0)); den('AREA',(0,-7,5),260,'#DCE8FF',7,(0,6,1)); den('AREA',(-9,4,5),170,'#6FD8FF',3,(0,6,1)); den('AREA',(9,4,5),170,'#FFB36B',3,(0,6,1))
    troi([(0,'#05070F'),(.5,'#070B1E'),(1,'#04060F')],.8,sao=14,may=.3,may_c='#4A2F8C',mt=((.55,1,.3),'#3B2A86',.16,.55))
    return dict(loc=(0,-8.8,2.7),nhin=(0,6,3.4),lens=25,ex=.35)
# ========== 2. Ai Cập ==========
def kim_tu_thap(S,m,loc,rz=0,n=46):
    H=S*.62; V=[];F=[]; g=np.random.default_rng(int(S*7)); q=0
    for i in range(n):
        z0=H*i/n; z1=H*(i+1)/n; a=S/2*(1-i/n)+g.uniform(-.02,.02)*S/n*4; 
        for z in(z0,z1): V+=[(-a,-a,z),(a,-a,z),(a,a,z),(-a,a,z)]
        F+=[(q,q+1,q+5,q+4),(q+1,q+2,q+6,q+5),(q+2,q+3,q+7,q+6),(q+3,q,q+4,q+7),(q+4,q+5,q+6,q+7)]; q+=8
    return mesh('ktt',V,F,m,False,loc,(0,0,rz))
def co_dua(h=6.,seed=1):
    rd=random.Random(seed); c=nhom('dua'); lx=rd.uniform(-.9,.9); q=[(lx*(t**1.8),.25*math.sin(t*3),h*t) for t in np.linspace(0,1,9)]; vo=mat('vodua','#6E5238',.9,bump=('wave',3.5,1.,1.5),var=('#8D6C49',4)); ong(q,.2,vo,c,taper=list(np.linspace(1.25,.78,9)))
    for i in range(26): t=i/26; vong(.2*(1.25-.45*t)+.01,.03,vo,(lx*t**1.8,.25*math.sin(t*3),h*t+.08),n=20,k=6,col=c)
    lm=la_mat('ladua','#2F4A1E','#7E8F38',.3); top=np.array(q[-1]); P=[];Dn=[];LL=[]
    for i in range(22):
        a=i*2.399+rd.uniform(-.2,.2); up=rd.uniform(-.15,.95); l=rd.uniform(2.1,2.9)*h/6; u=np.array([math.cos(a),math.sin(a),0]); s=np.array([-math.sin(a),math.cos(a),0]); t=np.linspace(0,1,40); r=top+np.outer(t*l*(1-.1*up),u)+np.outer((up*t-1.25*t*t)*l*.75,[0,0,1]); ong([tuple(x) for x in r[::6]],.02,lm,c,1,taper=[1.4,1.2,1,.8,.6,.4,.2])
        for sg in(-1,1): P.append(r[3:]); Dn.append(np.tile(s*sg*.8+u*.75+[0,0,-.38],(37,1))); LL.append(.62*h/6*np.sin(np.linspace(.35,math.pi*.96,37))+.12)
    la(np.concatenate(P),np.concatenate(Dn),np.concatenate(LL),.055*h/6,lm,c); return c
def cot_ai(h,r,m,loc,gay=None):
    H=gay or h; tru(r*1.5,.3,m,loc,n=48,b=.06); P=[(r*1.05,.3),(r*1.12,.9),(r,1.6),(r*.93,h*.55),(r*.86,h*.82)]
    if gay: P=[(r*1.05,.3),(r*1.12,.9),(r,1.6),(r*.95,gay*.9),(r*.7,gay),(0,gay-.1)]
    else: P+=[(r*.9,h*.83),(r*.9,h*.85),(r*1.02,h*.87),(r*1.5,h*.97),(r*1.52,h),(0,h)]
    o=xoay([(0,.3)]+P,m,64,loc)
    for z in np.arange(1.9,H*.82,.62): vong(r*(1.0-.12*z/h)+.01,.028,m,(loc[0],loc[1],loc[2]+z),n=64,k=8)
    return o
def aicap():
    moi(); cat=mat('cat','#C98F4E',.95,bump=('noise',38,.12),var=('#E2B273',.16)); d=mat('dada','#C39A66',.88,bump=('brick',.55,.5),var=('#A37B4C',.5)); dg=mat('dag','#B88C58',.85,bump=('noise',4.5,.75),var=('#8F6A40',1.2)); xanh=mat('men','#1F6E8C',.4,coat=.3); vg=mat('vangk','#D9A233',.3,metal=1.)
    f=lambda x,y: np.where(np.hypot(x,y-5)<7,0,1)*0+np.clip((np.hypot(x*.8,(y-5))-6.5)/9,0,1)*(fbm(x*.055,y*.075,4)*2.1+.7)+.022*np.sin((y+.5*fbm(x*.3,y*.3,3))*9)*np.clip(np.hypot(x,y-5)/5,.25,1)
    luoi(170,120,620,520,f,cat,(0,46,0))
    kim_tu_thap(46,d,(17,78,-1.5),.5); kim_tu_thap(34,d,(-27,92,-1.2),.35); kim_tu_thap(17,d,(-3,96,-1),.6)
    # thềm và cột đền
    hop(13,5.6,.22,dg,(0,6.4,.05),b=.05); hop(11.6,4.4,.22,dg,(0,6.7,.25),b=.05)
    for s in(-1,1):
        cot_ai(7.4,.72,dg,(s*8.3,3.4,-.1)); cot_ai(7.4,.72,dg,(s*10.6,6.6,-.1)); hop(5.2,1.7,1.0,dg,(s*9.6,5.0,7.85),(0,0,s*1.0),b=.08); hop(5.35,1.85,.2,xanh,(s*9.6,5.0,8.42),(0,0,s*1.0),b=.04)
        cot_ai(7,.62,dg,(s*7.7,10.6,-.1),gay=2.6 if s<0 else 3.8)
        for k in range(4): da(R.uniform(.25,.6),dg,(s*R.uniform(6,8.5),R.uniform(7,12),.1),k+3,(1.2,1,.7))
        # lò lửa
        xoay([(0,0),(.4,0),(.32,.12),(.1,.3),(.1,1.0),(.34,1.25),(.55,1.55),(.5,1.55),(.3,1.35),(0,1.3)],mat('dong','#8A5A2A',.35,metal=.95,noise_rough=.15),48,(s*5.1,4.1,.2)); lua((s*5.1,4.1,1.62),.36)
    # tháp bút
    for x,y,h in((13.6,17,9.5),(-15.5,20,8)): 
        v=[(-.62,-.62,0),(.62,-.62,0),(.62,.62,0),(-.62,.62,0),(-.42,-.42,h),(.42,-.42,h),(.42,.42,h),(-.42,.42,h)]; bev(mesh('thap',v,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],dg,loc=(x,y,-.3),rot=(0,0,.3)),.05); mesh('chop',[(-.42,-.42,0),(.42,-.42,0),(.42,.42,0),(-.42,.42,0),(0,0,.75)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],vg,loc=(x,y,h-.3),rot=(0,0,.3))
    p=[co_dua(6.2,i) for i in(1,4,7)]
    for i,(x,y,s) in enumerate([(-12.5,13,1.05),(-15,15.5,.9),(-10.8,17,.8),(16.5,13.5,1.1),(18.5,16.5,.85),(12,22,.7),(-20,24,.9),(23,27,.9)]): dat(p[i%3],(x,y,-.1),i*1.3,s)
    den('SUN',(0,0,50),4.4,'#FFB26B',.012).rotation_euler=(math.radians(74),0,math.radians(152)); den('AREA',(0,-8,7),520,'#FFE0C2',9,(0,6,1)); den('AREA',(-10,0,6),620,'#8FA8FF',6,(0,6,1)); den('AREA',(10,0,6),260,'#8FA8FF',6,(0,6,1))
    troi([(0,'#F7B267'),(.1,'#F08A5D'),(.28,'#B95A7B'),(.55,'#4B3F7F'),(1,'#1D2350')],.85,sao=2,may=.42,may_c='#FFC48A',mt=((-.3,1,.1),'#FFD59A',.02,1.7))
    suong(.0014,'#FFC890',(120,110,16),(0,48,7.5))
    return dict(loc=(0,-9.6,2.7),nhin=(0,7,3.5),lens=26,ex=.1)
# ========== 3. Rừng ==========
def rung():
    moi(); dat_=mat('datr','#3E3323',.95,bump=('noise',6,.7),var=('#4E5A2A',.5)); vo=mat('vocay','#43382B',.95,bump=('wave',1.6,1.2,7),var=('#5E6B3A',.9))
    duong=lambda x,y: np.abs(x-1.1*np.sin(y*.16))<2.3+.35*np.sin(y*.9)
    f=lambda x,y: fbm(x*.12,y*.12,5)*.55*np.clip((np.abs(x)-2)/4,.12,1)+np.clip((np.abs(x)-9)/16,0,1)*2.4
    luoi(70,64,520,480,f,dat_,(0,20,0))
    lm=[la_mat('l1','#1E4A1A','#7FA83A',.45),la_mat('l2','#2B5A22','#A8B84A',.5),la_mat('l3','#1C3F24','#4F8A3C',.4)]
    C=[cay(12,4.6,lm[i],vo,26000,seed=i+2,dl=.3,goc_r=.42,tang=5) for i in range(3)]
    g=np.random.default_rng(3)
    for i,(x,y,s) in enumerate([(-8.5,9,1.0),(9,10,1.05),(-12.5,14,1.15),(13,15,1.1),(-6.8,18,.95),(7.4,19,1),(-16,22,1.2),(17,23,1.2),(-10,26,1.1),(10.5,28,1.15),(-4.2,31,1.1),(4.8,33,1.1),(-20,32,1.3),(20,33,1.3),(0,40,1.2),(-13,40,1.3),(13,41,1.3)]): dat(C[i%3],(x,y,float(f(np.array([x]),np.array([y]))[0])-.1),i*2.1,s)
    # hai gốc lớn cận cảnh
    for s in(-1,1):
        x=s*8.6;y=.8; q=[(x,y,-.3),(x+s*.1,y,1.5),(x+s*.35,y+.1,4),(x+s*.2,y+.2,7),(x+s*.9,y+.3,11)]; ong(q,.95,vo,res=6,taper=[1.5,1.05,.9,.82,.75])
        for a in np.linspace(0,6.28,8)[:-1]: ong([(x+math.cos(a)*.7,y+math.sin(a)*.7,.9),(x+math.cos(a)*1.5,y+math.sin(a)*1.5,.3),(x+math.cos(a)*2.6,y+math.sin(a)*2.4,-.05)],.32,vo,res=3,taper=[1.1,.8,.25])
    co_dai((-22,22,-4,34),90000,.34,la_mat('co','#2C5A1C','#9CC04A',.45),duong,f,.022)
    # dương xỉ
    dx=nhom('dx'); P=[];Q=[];LL=[]
    for i in range(15):
        a=i*2.399; l=1.05; u=np.array([math.cos(a),math.sin(a),0]); s=np.array([-math.sin(a),math.cos(a),0]); t=np.linspace(0,1,30); r=np.outer(t*l,u)+np.outer((1.15*t-1.1*t*t)*l,[0,0,1])
        for sg in(-1,1): P.append(r[2:]); Q.append(np.tile(s*sg+u*.35+[0,0,-.08],(28,1))); LL.append(.24*np.sin(np.linspace(.4,3.05,28))+.02)
    la(np.concatenate(P),np.concatenate(Q),np.concatenate(LL),.05,la_mat('dxm','#255A22','#86B83E',.5),dx)
    for i in range(130):
        x=g.uniform(-15,15); y=g.uniform(-2.5,26)
        if not duong(np.array([x]),np.array([y]))[0]: dat(dx,(x,y,float(f(np.array([x]),np.array([y]))[0])),g.uniform(0,6),g.uniform(.6,1.35))
    dm=mat('darung','#6A6B5E',.9,bump=('noise',5,.8),var=('#55682F',.9))
    for i in range(26): x=g.uniform(-12,12); y=g.uniform(-1,20); (abs(x)>2.6) and da(g.uniform(.2,.75),dm,(x,y,.05),i,(1.2,1,.75))
    for i in range(70): cau(g.uniform(.015,.035),phat('#F6FF9A',30),(g.uniform(-10,10),g.uniform(1,18),g.uniform(.4,4.5)),n=8)
    den('SUN',(0,0,50),9,'#FFEDB8',.012).rotation_euler=(math.radians(50),0,math.radians(155)); den('AREA',(0,-7,7),420,'#DDF5D0',8,(0,6,1))
    troi([(0,'#A9C98A'),(.2,'#8DBB86'),(1,'#4E8C78')],.75); suong(.0042,'#E8F5C8',(60,60,18),(0,20,8.5),.75)
    for i in range(46): x=g.uniform(-34,34); y=g.uniform(36,52); dat(C[i%3],(x,y,1.2*(abs(x)>9)),g.uniform(0,6),g.uniform(.95,1.4))
    return dict(loc=(0,-9.4,2.5),nhin=(0,8,3.5),lens=26,ex=.25)
SC=dict(vutru=vutru,aicap=aicap,rung=rung)
if __name__=='__main__':
    import canh2, neon as NE
    SC.update(canh2.SC); SC['neon']=lambda:(NE.dung(),dict(loc=(0,-9.2,3.1),nhin=(0,6,3.15),lens=26))[1]
    n=sys.argv[1]; spp=int(sys.argv[2]); pct=int(sys.argv[3]); doc=len(sys.argv)>4 and sys.argv[4]=='doc'
    t=time.time(); k=SC[n](); print('dựng',round(time.time()-t),'s',flush=True)
    lens=k['lens']; w,h=(1000,1780) if doc else (1920,1080)
    may_anh(k['loc'],k['nhin'],lens*(1.18 if doc else 1),w,h,dof=k.get('dof',15),f=k.get('f',5.6))
    o=f'/home/claude/bl/ra/{n}{"-doc" if doc else ""}'; os.makedirs('/home/claude/bl/ra',exist_ok=True); ve(o+'.png',spp,pct,ex=k.get('ex',0)); hau_ki(o+'.png',o+'.jpg',**k.get('hk',{}))
