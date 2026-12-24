"""Ngọn núi của trò Leo đỉnh: địa hình nhiễu nhiều lớp, đường mòn bám đúng 41 điểm DM trong sankhau.js, thông, lều, cờ. Và cổng đích, thuyền rồng."""
from trum import *
import re,json
DM=json.loads(re.search(r'const DM = (\[\[.*?\]\]);',open('/home/claude/lesson360-studio/js/core/sankhau.js').read())[1])
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def nui(ph=1.):
    moi(); s=bpy.context.scene; s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    den('SUN',(-5,-6,9),3.4,'#FFF1DC',.06,(0,0,0)); den('AREA',(9,-9,8),500,'#A9C8FF',8,(0,0,3)); den('AREA',(0,9,10),900,'#CFE0FF',7,(0,0,4))
    w=D.worlds.new('w'); s.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=rgb('#9FC2F2'); bg.inputs[1].default_value=.55
    cam=may_anh((0,-30,10.5),(0,0,2.75),82,1200,1024)
    def H0(x,y):
        x=x-.42
        r=np.sqrt((x/6.3)**2+(np.where(y<0,y/4.7,y/4.2))**2); an=np.arctan2(y,x); r=r*(1+.10*np.sin(3*an+.6)+.05*np.sin(7*an+2)); b=np.clip(1-r,0,1); z=1.0*smooth(0,.25,b)+5.95*np.power(b,1.34)
        g=fbm(x*.55+3,y*.55,6,ridge=True)*.44+fbm(x*1.7,y*1.7+5,5)*.24; return z+(g-.12)*smooth(.02,.35,b)*(.55+.7*b)*(1-.75*smooth(.86,1,b))+.12*fbm(x*.6,y*.6,3)+.10*smooth(.1,.5,b)*fbm(x*4.2,y*4.2,4,ridge=True)
    n=860; X,Y=np.meshgrid(np.linspace(-6.9,6.9,n),np.linspace(-6.6,4.8,int(n*.75))); Z=H0(X,Y); hh=lambda Zz:mesh('dia',np.stack([X.ravel(),Y.ravel(),Zz.ravel()],1),FA,None,True); ii=np.arange(X.size).reshape(X.shape); FA=np.stack([ii[:-1,:-1].ravel(),ii[:-1,1:].ravel(),ii[1:,1:].ravel(),ii[1:,:-1].ravel()],1)
    o=hh(Z); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    # bắn tia từ máy ảnh qua từng điểm của đường mòn
    fr=[cam.matrix_world@v for v in cam.data.view_frame(scene=s)]; tr_,br,bl_,tl=fr; org=cam.matrix_world.translation; P=[]; d=np.array(DM); k=np.linspace(0,len(d)-1,260); dx=np.interp(k,range(len(d)),d[:,0]); dy=np.interp(k,range(len(d)),d[:,1])
    for u,v in zip(dx,dy):
        q=tl.lerp(tr_,u).lerp(bl_.lerp(br,u),v); ok,hit,*_=s.ray_cast(dg,org,(q-org).normalized()); P.append(np.array(hit) if ok else None)
    kq=[i for i,p in enumerate(P) if p is not None]; print('trúng',len(kq),'/',len(P)); P=np.stack([np.interp(range(len(P)),kq,[P[i][c] for i in kq]) for c in range(3)],1); P=np.array(P); ker=np.hanning(21); ker/=ker.sum(); Q=np.stack([np.convolve(np.pad(P[:,i],10,'edge'),ker,'valid') for i in range(3)],1)
    # san nền dọc đường
    F=np.stack([X.ravel(),Y.ravel()],1); dm=np.full(len(F),9.); zt=np.zeros(len(F))
    for i in range(0,len(Q),1):
        e=np.hypot(F[:,0]-Q[i,0],F[:,1]-Q[i,1]); b=e<dm; dm[b]=e[b]; zt[b]=Q[i,2]
    t=1-smooth(.20,.62,dm); Zn=(Z.ravel()*(1-t)+(zt-.02)*t).reshape(Z.shape); D.objects.remove(o); keep=((np.abs(X)/(6.62+.10*fbm(Y*1.5,X*0,3)))**3.2+(np.abs(Y)/np.where(Y<0,6.0+.18*fbm(X*1.3,X*0+4,3),4.6))**3.2<1.0).ravel()
    o=hh(Zn); me=o.data; N=np.zeros(len(F)*3); me.vertices.foreach_get('normal',N); N=N.reshape(-1,3); V_=np.stack([X.ravel(),Y.ravel(),Zn.ravel()],1)
    f1=fbm(V_[:,0]*1.1,V_[:,1]*1.1+V_[:,2],5); f2=fbm(V_[:,0]*4,V_[:,1]*4+V_[:,2]*2,4); cl=lambda h:np.broadcast_to(H(h),V_.shape)
    co=tron(cl('#3F7A33'),cl('#8DBB4E'),np.clip(.5+f1*.9+f2*.4,0,1)); da_=tron(cl('#6B6467'),cl('#B9AFA5'),np.clip(.55+f2*.45+.22*np.sin(V_[:,2]*13+f1*5),0,1)); tu=tron(cl('#D5E4F7'),cl('#FFFFFF'),np.clip(.6+f1+N[:,2]*.3,0,1))
    doc=smooth(.60,.46,N[:,2]+.16*f2+.10*f1); C=tron(co,da_,np.clip(np.maximum(doc,smooth(2.6,3.7,V_[:,2]+f1*1.3)),0,1)); C=tron(C,tu,smooth(4.25,4.6,V_[:,2]+f1*1.1+f2*.25-.75*smooth(.62,.45,N[:,2]))); C=tron(C,tron(cl('#A87B4C'),cl('#D9B27C'),np.clip(.5+f2,0,1)),1-smooth(.17,.24,dm+.03*f2))
    from scipy.ndimage import gaussian_filter as gf; lp=((Zn-gf(Zn,3))*9+(Zn-gf(Zn,12))*2.6).ravel(); C=np.clip(C*(1+np.clip(lp,-.55,.14))[:,None],0,1)
    a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); C=np.where(C<=.04045,C/12.92,((C+.055)/1.055)**2.4); a.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).astype(np.float32).ravel())
    m=mat('dianui','#808080',.92,bump=('noise',16,.7)); nt=m.node_tree; b=next(q for q in nt.nodes if q.type=='BSDF_PRINCIPLED'); q=nt.nodes.new('ShaderNodeVertexColor'); q.layer_name='Col'; nt.links.new(q.outputs[0],b.inputs['Base Color']); me.materials.append(m)
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not keep[v.index]],context='VERTS'); bm.to_mesh(me); bm.free()
    g=np.random.default_rng(6); zat=lambda x,y: float(Zn[int(np.clip((y+6.6)/11.4*(X.shape[0]-1),0,X.shape[0]-1)),int(np.clip((x+6.9)/13.8*(n-1),0,n-1))]); dat_=lambda x,y: float(np.min(np.hypot(Q[:,0]-x,Q[:,1]-y)))
    # đá viền đường, đá tảng
    dm_=mat('datang','#8C857E',.9,bump=('noise',9,.8),var=('#B5ADA2',3.))
    def hon(x,y,r):
        if not keep.reshape(X.shape)[int(np.clip((y+6.6)/11.4*(X.shape[0]-1),0,X.shape[0]-1)),int(np.clip((x+6.9)/13.8*(n-1),0,n-1))]: return
        me_=cau(r,dm_,(x,y,zat(x,y)+r*.25),sc=(g.uniform(.8,1.3),g.uniform(.8,1.2),g.uniform(.6,.95)),n=12,rot=(g.uniform(0,6),g.uniform(0,6),g.uniform(0,6))); return me_
    for i in range(4,len(Q)-4,3):
        T_=Q[i+3]-Q[i-3] if i+3<len(Q) else Q[i]-Q[i-3]; nn=np.array([-T_[1],T_[0]]); l=np.linalg.norm(nn); 
        if l<1e-4: continue
        nn/=l
        for sg in(-1,1):
            if g.random()<.8: hon(Q[i,0]+nn[0]*.235*sg+g.normal(0,.015),Q[i,1]+nn[1]*.235*sg,g.uniform(.035,.07))
    for _ in range(60):
        x,y=g.uniform(-5.2,5.2),g.uniform(-4.2,.5); z=zat(x,y)
        if z>.5 and dat_(x,y)>.42: hon(x,y,g.uniform(.07,.2))
    # rừng thông
    lm=la_mat('kimx','#2C6A35','#7DB552',.35); tuy=mat('tuyc','#FFFFFF',.8,sss=.2); c1=[thong(1.3,lm,None,i,n=2600) for i in range(3)]; c2=[thong(1.1,lm,tuy,i+5) for i in range(2)]; dem_=0; cho_=[]
    for _ in range(4200):
        x,y=g.uniform(-6.2,6.2),g.uniform(-4.7,1.5); z=zat(x,y)
        if z<.35 or z>3.9 or dat_(x,y)<.42 or g.random()<smooth(1.2,3.9,z)*.95: continue
        e=.12; sl=math.hypot(zat(x+e,y)-zat(x-e,y),zat(x,y+e)-zat(x,y-e))/(2*e)
        if any(math.hypot(x-a,y-b)<.27 for a,b in cho_): continue
        cho_.append((x,y))
        if sl>1.7 or fbm(np.array([x*.8]),np.array([y*.8+9]),3)[0]<-.05: continue
        tuyet_=z>3.2; dat((c2 if tuyet_ else c1)[g.integers(0,2)],(x,y,z-.04),g.uniform(0,6),(lambda k:(k*1.25,k*1.25,k))(g.uniform(.45,.9)*(.72 if tuyet_ else 1))); dem_+=1
        if dem_>190: break
    print('cây',dem_)
    # lều ở ba trạm nghỉ, biển gỗ
    for i,c in((78,'#2F7DE1'),(140,'#F2A81E'),(196,'#E5383B')):
        p=Q[i]; T_=Q[i+3]-Q[i-3]; nn=np.array([-T_[1],T_[0]]); nn/=np.linalg.norm(nn)+1e-9; nn*=np.sign(nn[1])*-1 if False else 1; x,y=p[0]+(.0),p[1]+.52; z=zat(x,y-.1); m1=mat('leu'+c,c,.7,sheen=.4,bump=('noise',30,.15)); L=.38
        v=[(-L,-.3,0),(L,-.3,0),(0,-.3,.56),(-L,.4,0),(L,.4,0),(0,.4,.5)]; t_=mesh('leu',v,[(0,3,5,2),(1,2,5,4),(3,4,5)],m1); t_.location=(x,y-.05,z+.02); t_.rotation_euler=(0,0,g.uniform(-.3,.3)); t_.modifiers.new('s','SOLIDIFY').thickness=.02; u=mesh('cua',[(-L*.96,-.27,0),(L*.96,-.27,0),(0,-.27,.54)],[(0,1,2)],mat('toi','#1A1420',.9)); u.location=t_.location; u.rotation_euler=t_.rotation_euler
        for sg in(-1,1): f_=mesh('vat',[(sg*L,-.3,0),(sg*L*.42,-.42,0),(0,-.3,.56)],[(0,1,2)],m1); f_.location=t_.location; f_.rotation_euler=t_.rotation_euler; f_.modifiers.new('s','SOLIDIFY').thickness=.015
    # cờ trên đỉnh
    p=Q[-1]; ong([(p[0]+.12,p[1]+.1,p[2]-.1),(p[0]+.12,p[1]+.1,p[2]+1.35)],.028,kim('#E3E8F2',.25)); cau(.05,vang(),(p[0]+.12,p[1]+.1,p[2]+1.38),n=16); V2=[];F2=[]
    for i in range(22):
        for j in range(12): u=i/21*.95; V2.append((u,.06*math.sin(u*7)*(.3+u),j/11*.56))
    for i in range(21):
        for j in range(11): F2.append((i*12+j,(i+1)*12+j,(i+1)*12+j+1,i*12+j+1))
    c=mesh('cod',V2,F2,mat('codo','#DA251D',.6,sheen=.5),True); c.location=(p[0]+.15,p[1]+.1,p[2]+.76); c.modifiers.new('s','SOLIDIFY').thickness=.012; ve_da_giac(Polygon(sao5(.17,.4)).buffer(0),.008,mat('saov','#FFDD00',.4,emit='#FFCC00',es=.2),(p[0]+.58,p[1]+.02,p[2]+1.04),RZ,.0)
    ve('/home/claude/bl/ra/nui.png',int(20+44*(ph>=1)),int(100*ph),trong=True,ex=.05)
def thuyen(i,c,ph=1.):
    studio(); s=bpy.context.scene; may_anh((0,-20,2.5),(0.08,0,1.2),1,1300,470); bpy.context.scene.camera.data.type='ORTHO'; bpy.context.scene.camera.data.ortho_scale=7.3
    c2=sang(c,.62); c3=sang(c,1.25); vg=mat('vangt','#F2B632',.22,metal=1.)
    # thân thuyền: các mặt cắt chữ U nối nhau
    nx,ny=90,28; V_=[]; F_=[]
    for a in range(nx):
        u=a/(nx-1); x=-2.72+5.0*u; w=.62*(math.sin(math.pi*min(1,max(0,u*.94+.03)))**.45); day=.03+.62*(abs(2*u-1)**5.); mep=.86+.30*abs(2*u-1)**4
        for b in range(ny): t=-math.pi/2+math.pi*b/(ny-1); V_.append((x,math.sin(t)*w,mep-(mep-day)*abs(math.cos(t))**.62))
    for a in range(nx-1):
        for b in range(ny-1): F_.append((a*ny+b,(a+1)*ny+b,(a+1)*ny+b+1,a*ny+b+1))
    h=mesh('than',V_,F_,mat('go'+c,c,.32,coat=.8,bump=('voronoi',5.5,.55),var=(c2,1.2)),True); h.modifiers.new('s','SOLIDIFY').thickness=.05
    me=lambda dz,sg:[(-2.72+5.0*u,sg*.64*(math.sin(math.pi*min(1,max(0,u*.94+.03)))**.45),.86+.30*abs(2*u-1)**4+dz) for u in np.linspace(0,1,40)]
    ong(me(.02,-1),.055,vg); ong(me(.02,1),.055,vg); ong(me(-.17,-1),.022,vg)
    for k in range(9): x=-1.75+.42*k; tru(.13,.05,vg,(x,-.6,.46),(math.pi/2,0,0),n=32,b=.015); tru(.085,.06,mat('den'+c3,c3,.2,coat=1),(x,-.62,.46),(math.pi/2,0,0),n=32,b=.02)
    # sóng vàng dưới mạn
    ong([(-2.25+.05*k,-.60+.07*abs(k/43-1)**3,.2+.045*math.sin(k*.9)) for k in range(86)],.02,vg)
    # mái chèo
    for k in range(6): x=-1.55+.62*k; ong([(x+.12,-.35,1.0),(x-.22,-.95,.22)],.022,mat('chg','#B98550',.7,bump=('noise',20,.4))); o=hop(.13,.025,.36,mat('chg2'+c,c3,.4,coat=.5),(x-.27,-1.02,.1),(-.5,-.38,0),b=.012)
    # đầu rồng và đuôi (nặn)
    def f(p):
        q=p.copy(); q[...,1]=np.abs(q[...,1]); d=lo(p,[(2.0,0,.85),(2.3,0,1.2),(2.22,0,1.55),(2.42,0,1.82)],[.3,.24,.2,.2],.12); d=su(d,el(p,(2.55,0,1.86),(.3,.22,.21)),.1); d=su(d,el(p,(2.86,0,1.79),(.25,.17,.115)),.08); d=su(d,el(q,(3.04,.075,1.87),(.065,.055,.055)),.04); d=su(d,cp(p,(2.6,0,1.66),(2.98,0,1.585),.095,.06),.05); d=ss(d,cp(p,(2.72,0,1.70),(3.12,0,1.675),.028,.05),.02); d=su(d,cp(q,(2.52,.13,2.03),(2.72,.16,2.0),.055,.035),.05)
        d=su(d,lo(p,[(-2.45,0,.95),(-2.78,0,1.25),(-2.72,0,1.62),(-2.95,0,1.95),(-3.05,0,2.12)],[.25,.17,.13,.08,.02],.1),.05); return d
    def m(v,n):
        cc=tron(np.broadcast_to(H(c2),v.shape),np.broadcast_to(H(c),v.shape),np.clip(.6+1.2*nh3(v,5),0,1)); bung=((v[:,0]>2.1)&(n[:,0]>.45)&(v[:,2]<1.62))|((v[:,0]>2.55)&(v[:,2]<1.70)&(n[:,2]<-.1)); return np.where(bung[:,None],H('#F6D27A'),tron(cc,np.broadcast_to(H('#FFE3A0'),v.shape),buoc(1.0,.5,np.abs(v[:,2]*0+9))))
    nan('dau'+c,f,(-3.25,-.45,.5),(3.3,.45,2.35),.018,m,.32,.7,.1,('voronoi',14,.35))
    for sg in(-1,1):
        mat_trum(2.7,sg*.165,1.945,.075,'#FFC21A',0,c2,nhin=(.2,0),mo=.8,duoi=0) if sg<0 else None
        ong([(2.42,sg*.12,2.0),(2.22,sg*.18,2.2),(2.24,sg*.2,2.34)],.035,vg,taper=[1.2,.8,.1]); ong([(2.3,sg*.18,2.16),(2.12,sg*.2,2.22)],.022,vg,taper=[1,.1]); ong([(3.0,sg*.13,1.78),(3.2,sg*.26,1.84),(3.1,sg*.34,1.62),(3.2,sg*.36,1.46)],.014,vg,taper=[1.2,1,.7,.1])
        for x,l in((2.84,.07),(2.92,.06),(3.0,.055),(3.06,.05)): rang(x,sg*.1,1.715,l,.018,-1,n=8)
    lg=la_mat('bom'+c,'#F6B81E','#FFE08A',.3,.6); g=np.random.default_rng(3); pts=np.array([(2.45,0,2.08),(2.2,0,1.9),(2.02,0,1.6),(2.05,0,1.3),(1.85,0,1.05)]); n_=2600; u=np.sort(g.uniform(0,3.99,n_)); k=u.astype(int); P=pts[k]*(1-(u-k))[:,None]+pts[k+1]*(u-k)[:,None]+g.normal(0,.05,(n_,3)); long_(P,np.stack([-np.ones(n_),g.normal(0,.35,n_),np.full(n_,.35)],1),.3,.03,lg,(0,0,0),.25,4)
    n_=700; P=np.array([2.72,0,1.56])+g.normal(0,.035,(n_,3)); long_(P,np.stack([np.full(n_,.1),g.normal(0,.2,n_),-np.ones(n_)],1),.2,.022,lg,(0,0,0),.2,5); n_=1300; P=np.array([-3.0,0,2.02])+g.normal(0,.05,(n_,3)); long_(P,np.stack([np.full(n_,-.55),g.normal(0,.3,n_),np.full(n_,.6)],1),.3,.03,lg,(0,0,0),.35,6)
    for k in range(7): u=k/6; pp=[(-2.6,1.12),(-2.86,1.3),(-2.86,1.46),(-2.84,1.62),(-2.92,1.76),(-3.02,1.88),(-3.08,1.98)][k]; phang([(-.07,0),(.07,0),(-.06,.17)],.008,vg,(pp[0]-.06,0,pp[1]),(math.pi/2,.9,0),bevel=.006)
    ve(f'/home/claude/bl/ra/thuyen{i}.png',36,int(100*ph),trong=True,ex=.1)
def cong(ph=1.):
    studio(); may_anh((0,-24,2.6),(0,0,2.72),1,1200,1000); s=bpy.context.scene; s.camera.data.type='ORTHO'; s.camera.data.ortho_scale=7.6
    st=kim('#D3DBEA',.22); do=mat('dob','#D81F2A',.45,sheen=.4,bump=('noise',3,.12)); t=mat('trg','#F5F7FB',.45); d=mat('den1','#12151F',.45); k=mat('de','#1A1F33',.3,metal=.6,coat=.7); led=phat('#FFD54A',5.)
    for x in(-3.1,3.1):
        hop(1.15,1.15,.22,k,(x,0,.11),b=.06); hop(.95,.95,.12,mat('vd','#F2B632',.25,metal=1.),(x,0,.27),b=.03)
        for a in(-.2,.2):
            for b in(-.2,.2): ong([(x+a,b,.2),(x+a,b,5.2)],.045,st)
        for q in range(9):
            z=.45+q*.53
            for b in(-.2,.2): ong([(x-.2,b,z),(x+.2,b,z+.27)],.022,st); ong([(x+.2,b,z+.27),(x-.2,b,z+.53)],.022,st)
        ong([(x,-.24,.4),(x,-.24,5.1)],.028,led); cau(.2,phat('#FFE9A8',4.),(x,0,5.42),n=32); tru(.24,.1,k,(x,0,5.18),n=40)
        for sg in(-1,1): 
            V2=[]; F2=[]
            for i in range(16):
                for j in range(8): u=i/15*.8; V2.append((sg*u,.05*math.sin(u*8+sg),j/7*.46-u*.06))
            for i in range(15):
                for j in range(7): F2.append((i*8+j,(i+1)*8+j,(i+1)*8+j+1,i*8+j+1))
    P=tron_goc(6.0,1.5,.1); ve_da_giac(P,.09,do,(0,-.05,4.45),RZ,.03); ve_da_giac(P.buffer(.05).difference(P.buffer(-.02)),.1,mat('vd','#F2B632',.25,metal=1.),(0,-.05,4.45),RZ,.02)
    ve_da_giac(net_chu('VỀ ĐÍCH',F+'bvn.ttf',.86),.05,mat('chut','#FFFFFF',.25,coat=.8,emit='#FFFFFF',es=.25),(0,-.19,4.38),RZ,.022)
    for i in range(18):
        for j in range(2): hop(.32,.05,.27,(t if (i+j)%2 else d),(-2.72+.32*i,-.05,3.42+.27*j),b=.004)
    for x in(-2.3,2.3): ve_da_giac(bo(Polygon(sao5(.26,.45)).buffer(0),.02),.04,mat('vd','#F2B632',.25,metal=1.),(x*1.13,-.2,4.45),RZ,.02)
    for x in np.linspace(-2.7,2.7,10): cau(.055,phat('#FFE9A8',6.),(x,-.2,5.24),n=12)
    ve('/home/claude/bl/ra/cong.png',40,int(100*ph),trong=True,ex=.08)
if __name__=='__main__':
    a=sys.argv[1:]; ph=float(a[0]) if a else 1.
    if 'nui' in a: nui(ph)
    if 'cong' in a: cong(ph)
    for i,c in enumerate(['#F43F5E','#F59E0B','#22C55E','#3B82F6','#8B5CF6','#EC4899']):
        if f't{i}' in a or 'thuyen' in a: thuyen(i,c,ph)
    for i,(c,c1) in enumerate([('#F2B632','#E11D2E'),('#D5DCE8','#2F6BFF'),('#D98A4A','#14935A')]):
        if 'hc' in a:
            studio(); v=mat('hc'+c,c,.2,metal=1.)
            for s_ in(-1,1): phang([(-.32,.1),(.32,.1),(.32,1.35),(-.32,1.35)],.03,mat('ruy'+c1,c1,.5,sheen=.6),(s_*.42,.22,.35),(math.pi/2,s_*.42,0),bevel=.02); phang([(-.1,.1),(.1,.1),(.1,1.34),(-.1,1.34)],.034,mat('ruyt','#FFFFFF',.5,sheen=.6),(s_*.42,.215,.35),(math.pi/2,s_*.42,0),bevel=.01)
            tru(1.06,.2,v,(0,.1,-.35),(math.pi/2,0,0),n=128,b=.07); vong(.86,.05,v,(0,-.12,-.35),(math.pi/2,0,0),n=96); xoay([(0,.05),(.5,.045),(.8,.0)],doi(sang(c,.8),sang(c,1.15),-1.2,.6,.2,.9,.4),72,(0,-.08,-.35),(math.pi/2,0,0)); ve_da_giac(net_chu(str(i+1),F+'bvn.ttf',1.15),.05,mat('sohc','#FFFFFF',.2,coat=1),(0,-.18,-.37),RZ,.03)
            may_anh((0,-9,.3),(0,0,.12),72,220,260); ve(f'/home/claude/bl/ra/do-hc{i+1}.png',40,100,trong=True,ex=.05)
