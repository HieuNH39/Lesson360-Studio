"""Logo 3D của từng trò chơi, vật phẩm, huy hiệu, bục: nền trong suốt."""
from bl import *
import os
F='/home/claude/bl/font/'
def studio(ex=0):
    moi(); s=bpy.context.scene
    den('AREA',(-4,-6,6),620,'#FFFFFF',4,(0,0,0)); den('AREA',(5,-4,3),260,'#CFE0FF',4,(0,0,0)); den('AREA',(0,3,5),420,'#FFE6C8',4,(0,0,0)); den('AREA',(0,-7,-3),110,'#FFFFFF',5,(0,0,0))
    w=D.worlds.new('w'); s.world=w; w.use_nodes=True; nt=w.node_tree; bg=next(n for n in nt.nodes if n.type=='BACKGROUND'); tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); r=nt.nodes.new('ShaderNodeValToRGB'); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=-1; nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs['Z'],mr.inputs[0]); nt.links.new(mr.outputs[0],r.inputs[0]); e=r.color_ramp.elements; e[0].color=rgb('#2A2F45'); e[1].color=rgb('#FFFFFF'); k=e.new(.52); k.color=rgb('#7C86A6'); k=e.new(.6); k.color=rgb('#EEF2FF'); nt.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.75
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'
def doi(c1,c2,z0,z1,rough=.26,metal=0.,coat=.8,name='doi'):
    """Vật liệu chuyển hai màu theo chiều cao."""
    m=D.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); g=N('ShaderNodeNewGeometry'); sp=N('ShaderNodeSeparateXYZ'); L(g.outputs['Position'],sp.inputs[0]); mr=N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=z0; mr.inputs['From Max'].default_value=z1; L(sp.outputs['Z'],mr.inputs[0]); r=N('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=rgb(c1); r.color_ramp.elements[1].color=rgb(c2); r.color_ramp.elements[0].position=.25; r.color_ramp.elements[1].position=.75; L(mr.outputs[0],r.inputs[0]); L(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.05; return m
from fontTools.ttLib import TTFont as _TT
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon,MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
_f={}
def net_chu(t,font,size,sp=1.,shear=0.):
    """Đường viền chữ thành đa giác để nới viền tròn trịa, không bị gai ở góc nhọn."""
    if font not in _f: q=_TT(font); _f[font]=(q.getGlyphSet(),q.getBestCmap(),q['head'].unitsPerEm)
    gs,cm,em=_f[font]; x=0; R_=[]
    for ch in t:
        g=cm[ord(ch)]; pen=DecomposingRecordingPen(gs); gs[g].draw(pen); cur=[];cs=[]
        for op,a in pen.value:
            if op=='moveTo': cur=[a[0]]
            elif op=='lineTo': cur.append(a[0])
            elif op=='qCurveTo':
                P=[cur[-1]]; pts=list(a); 
                for i in range(len(pts)-1):
                    c=pts[i]; e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2); s0=cur[-1]
                    for k in range(1,9): u=k/8; cur.append(((1-u)**2*s0[0]+2*u*(1-u)*c[0]+u*u*e[0],(1-u)**2*s0[1]+2*u*(1-u)*c[1]+u*u*e[1]))
            elif op=='curveTo':
                s0=cur[-1]; c1,c2,e=a
                for k in range(1,11): u=k/10; cur.append(tuple((1-u)**3*s0[j]+3*u*(1-u)**2*c1[j]+3*u*u*(1-u)*c2[j]+u**3*e[j] for j in(0,1)))
            elif op in('closePath','endPath'):
                if len(cur)>2: cs.append(cur)
        ps=sorted([Polygon(c).buffer(0) for c in cs],key=lambda p:-p.area); 
        area=lambda c: sum(c[i][0]*c[(i+1)%len(c)][1]-c[(i+1)%len(c)][0]*c[i][1] for i in range(len(c)))/2
        if cs:
            big=max(cs,key=lambda c:abs(area(c))); sg=area(big)>0; o=unary_union([Polygon(c).buffer(0) for c in cs if (area(c)>0)==sg]); h=[Polygon(c).buffer(0) for c in cs if (area(c)>0)!=sg]
            if h: o=o.difference(unary_union(h))
            R_.append(affinity.translate(o,x,0))
        x+=gs[g].width*sp
    P=unary_union(R_); k=size/em; P=affinity.scale(P,k,k,origin=(0,0)); 
    if shear: P=affinity.affine_transform(P,[1,shear,0,1,0,0])
    a,b,c,d=P.bounds; cap=gs[cm[ord('H')]] ; H=.7*size
    return affinity.translate(P,-(a+c)/2,-H/2)
def ve_da_giac(P,depth,m,loc,rot,bevel):
    for g in (P.geoms if isinstance(P,MultiPolygon) else [P]):
        if g.area<1e-4: continue
        g=g.simplify(.004); phang(list(g.exterior.coords)[:-1],depth,m,loc,rot,bevel,holes=[list(h.coords)[:-1] for h in g.interiors])
def dong(t,font,size,z,mt,vien,nen=None,day=.16,sp=1.,shear=0.,xoay_=0.,x=0,cong=0.):
    """Một dòng chữ ba lớp: mặt, viền dày, bóng khối."""
    r=(math.pi/2,xoay_,0); size*=1.2; T=z<0; z=z*1.32; P=net_chu(t,font,size,sp,shear); yy=-.34 if T else 0; tron=lambda q,e:q.buffer(e,join_style=1,quad_segs=5).buffer(-2*e,join_style=1,quad_segs=5).buffer(e,join_style=1,quad_segs=5)
    ve_da_giac(tron(P.buffer(-.012*size),.012*size),day,mt,(x,-.24+yy,z),r,.03*size)
    ve_da_giac(tron(P.buffer(.062*size,join_style=1),.03*size),day,vien,(x,-.02+yy,z),r,.042*size)
    if nen is not None: ve_da_giac(tron(P.buffer(.135*size,join_style=1),.05*size),day*1.2,nen,(x,.26+yy*.4,z-.03),r,.045*size)
def sao5(r,k=.45,n=5): return [(math.cos(i*math.pi/n+math.pi/2)*(r if i%2==0 else r*k),math.sin(i*math.pi/n+math.pi/2)*(r if i%2==0 else r*k)) for i in range(n*2)]
vang=lambda:mat('vangkim','#F2B632',.2,metal=1.); bac=lambda:mat('backim','#D5DCE8',.2,metal=1.)
def khien(w,h): t=np.linspace(0,1,14); R_=[(w/2*(1-u**2.6),-h/2+h*(1-u)*.62) for u in t]; return [(-w/2,h/2),(0,h/2+.1),(w/2,h/2)]+R_+[(-x,y) for x,y in R_[::-1][1:]]
# ---------- các logo ----------
def l_dua():
    c=mat('co1','#F5F7FB',.4,sheen=.3); d=mat('co2','#14161F',.45,sheen=.3); g=kim('#AEB8C8',.25)
    for s in(-1,1): # hai cờ ca-rô bắt chéo
        n=30; 
        for i in range(8):
            for j in range(5):
                P=[]; 
                for a,b in((i,j),(i+1,j),(i+1,j+1),(i,j+1)): x=a*.235;z=b*.235; P.append((s*(.05+x),.42+.12*math.sin(x*2.6+b*.2),z))
                o=mesh('o',P,[(0,1,2,3)],c if (i+j)%2 else d,True,(s*1.15,.1,.62),(0,s*.42,0)); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.03
        ong([(s*.35,.42,-1.35),(s*1.72,.52,2.05)],.05,g); cau(.1,vang(),(s*1.74,.52,2.12),n=20)
    dong('ĐƯỜNG',F+'kanit.ttf',1.12,.5,doi('#FF7A00','#FFE14A',.1,.95),mat('v','#7A0F1E',.35,coat=.5),mat('n','#FFFFFF',.35,coat=.4),shear=.18)
    dong('ĐUA',F+'kanit.ttf',1.5,-.62,doi('#D91E36','#FF6A3D',-1.2,0),mat('v2','#4A0716',.35,coat=.5),mat('n','#FFFFFF',.35,coat=.4),shear=.18)
    for i in range(4): hop(.9+.35*(i%2),.12,.07,mat('vet','#FFB000',.3,coat=.6),(-2.15-.12*i,-.1,-.25-i*.24),b=.03); hop(.9+.35*(i%2),.12,.07,mat('vet','#FFB000',.3,coat=.6),(2.15-.12*i,-.1,-.25-i*.24),b=.03)
def kiem(x,s):
    g=[]; th=mat('thep2','#DDE5F2',.14,metal=1.); a=s*.72
    root=lambda p:(x+p[0]*math.cos(a)+p[1]*math.sin(a),.5,-.1-p[0]*math.sin(a)*-1*0+p[1]*math.cos(a)-p[0]*math.sin(a))
    P=[(-.13,-.3),(.13,-.3),(.13,1.75),(0,2.1),(-.13,1.75)]; phang([(root(p)[0],root(p)[2]) for p in P],.03,th,(0,.5,0),bevel=.05); 
    P=[(-.42,-.42),(.42,-.42),(.42,-.28),(-.42,-.28)]; phang([(root(p)[0],root(p)[2]) for p in P],.07,vang(),(0,.5,0),bevel=.05); ong([(root((0,-.4))[0],.5,root((0,-.4))[2]),(root((0,-1.0))[0],.5,root((0,-1.0))[2])],.09,mat('da','#5A2A18',.6)); cau(.14,vang(),(root((0,-1.08))[0],.5,root((0,-1.08))[2]),n=24)
def l_trum():
    kiem(-.15,-1); kiem(.15,1); phang(khien(2.5,2.9),.1,doi('#3A0D4A','#8E2A6E',-1.4,1.4),(0,.42,.12),bevel=.08); phang(khien(2.85,3.25),.08,vang(),(0,.56,.12),bevel=.08)
    for s in(-1,1): ong([(s*.55,.2,1.15),(s*1.05,.1,1.5),(s*1.22,.05,2.05),(s*1.0,.0,2.45)],.2,mat('sung','#F1E3C6',.35,coat=.4,bump=('wave',4,.4,1)),taper=[1.15,1,.62,.12],res=6)
    dong('ĐÁNH',F+'alfa.ttf',.92,.52,doi('#FFB01F','#FFF0A6',.2,.9),mat('v3','#4A0E12',.3,coat=.6),mat('n3','#1C0509',.4)); dong('TRÙM',F+'alfa.ttf',1.32,-.55,doi('#E0201B','#FF8A3A',-1.05,0),mat('v3','#4A0E12',.3,coat=.6),mat('n3','#1C0509',.4))
def l_dat():
    cs=['#F43F5E','#F59E0B','#22C55E','#3B82F6']; k=0
    for q in range(-3,4):
        for r in range(-2,3):
            x=.78*(q+r/2)*1.0; z=.675*r
            if abs(x)>2.15 or (abs(r)==2 and abs(x)>1.5): continue
            P=[(math.cos(math.radians(60*i-30))*.42,math.sin(math.radians(60*i-30))*.42) for i in range(6)]; h=.12+.1*((q*3+r*5)%3); phang(P,h,mat('hx'+str(k%4),cs[(q+2*r)%4],.3,coat=.7),(x,.75-h,z+.1),bevel=.04); k+=1
    ong([(1.45,.2,.9),(1.45,.2,2.3)],.045,kim('#C8CDD6',.25)); phang([(0,0),(.95,-.05),(.75,-.3),(.95,-.56),(0,-.5)],.02,mat('cod','#E11D2E',.45,sheen=.4),(1.47,.2,2.25),bevel=.015)
    dong('CHIẾM',F+'blackops.ttf',1.02,.55,doi('#2F6BFF','#8FE3FF',.15,.95),mat('v4','#0B1B4A',.3,coat=.6),mat('n4','#FFFFFF',.35,coat=.4)); dong('ĐẤT',F+'blackops.ttf',1.5,-.62,doi('#17A34A','#B8F26A',-1.2,0),mat('v4','#0B1B4A',.3,coat=.6),mat('n4','#FFFFFF',.35,coat=.4))
def l_dinh():
    def nui(x,w,h,y,c1,c2):
        g=np.random.default_rng(int(w*10)); n=34; P=[(0,0,h)]; V=[];F_=[]; rings=16; 
        for i in range(rings+1):
            t=i/rings; 
            for j in range(n): a=j*2*math.pi/n; r=w*t*(1+.26*float(nhieu(np.array([math.cos(a)*2+x]),np.array([math.sin(a)*2+t*3]))[0])*2*t); V.append((math.cos(a)*r+.0,math.sin(a)*r*.5,h*(1-t**.92)+.18*float(nhieu(np.array([j*.7+x]),np.array([t*7.]))[0])*t))
        for i in range(rings):
            for j in range(n): F_.append((i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n))
        m=doi(c1,c2,h*.28-1.35,h*.62-1.35,.8,0,0); mesh('nui',V,F_,m,False,(x,y,-1.35))
    nui(0,1.9,3.5,1.1,'#3E6E7E','#F4FAFF'); nui(-1.7,1.25,2.2,1.0,'#4F8A7C','#DDEFF0'); nui(1.75,1.35,2.4,1.0,'#4A7F86','#E4F2F5')
    ong([(0,.6,2.0),(0,.6,2.75)],.03,kim('#C8CDD6',.25)); phang([(0,0),(.62,-.18),(0,-.38)],.015,mat('cod','#E11D2E',.45,sheen=.4),(.02,.6,2.72),bevel=.012)
    dong('LEO',F+'dela.ttf',1.05,.35,doi('#FFFFFF','#BFE9FF',0,.8),mat('v5','#0E3B4E',.3,coat=.6),mat('n5','#071F2B',.4)); dong('ĐỈNH',F+'dela.ttf',1.3,-.78,doi('#FF8A1F','#FFE06A',-1.3,-.2),mat('v5','#0E3B4E',.3,coat=.6),mat('n5','#071F2B',.4))
def manh(x,z,c,r=0,s=1.,y=.6):
    P=[]; 
    def canh(p,q,d):
        p,q=np.array(p,float),np.array(q,float); u=q-p; n=np.array([u[1],-u[0]]); out=[p]
        if d:
            for t in np.linspace(-.5*math.pi-.55,.5*math.pi+.55+.0,14): out.append(p+u*(.5+.115*math.sin(t))+n*d*(.13+.115*math.cos(t)) )
        return out
    for (a,b),d in zip([((-.5,-.5),(.5,-.5)),((.5,-.5),(.5,.5)),((.5,.5),(-.5,.5)),((-.5,.5),(-.5,-.5))],[1,-1,1,-1]): P+=canh(a,b,d)
    phang([(p[0]*s,p[1]*s) for p in P],.1,mat('mg'+c,c,.28,coat=.8),(x,y,z),(math.pi/2,r,0),bevel=.045)
def l_tranh():
    for x,z,c,r in((-1.75,.95,'#EC4899',.3),(-1.95,-.55,'#3B82F6',-.25),(1.8,.95,'#22C55E',-.35),(1.95,-.6,'#F59E0B',.28),(-.6,1.45,'#8B5CF6',.12),(.75,1.4,'#F43F5E',-.15)): manh(x,z,c,r,1.05)
    dong('MẢNH',F+'paytone.ttf',1.12,.52,doi('#7C3AED','#F0ABFC',.1,.95),mat('v6','#2A0F57',.3,coat=.6),mat('n6','#FFFFFF',.35,coat=.4)); dong('GHÉP',F+'paytone.ttf',1.3,-.62,doi('#EC4899','#FFC2DD',-1.15,-.1),mat('v6','#2A0F57',.3,coat=.6),mat('n6','#FFFFFF',.35,coat=.4))
def day_thung(p,q,r,m,vong_=9,y=0):
    p,q=np.array(p,float),np.array(q,float); L=np.linalg.norm(q-p); t=np.linspace(0,1,int(L*26)); u=(q-p)/L; n1=np.array([0,1,0.]); n2=np.cross(u,n1)
    for k in range(3): a=t*L*vong_+k*2.094; P=p+np.outer(t*L,u)+np.outer(np.cos(a)*r*.52,n1)+np.outer(np.sin(a)*r*.52,n2); ong([tuple(x) for x in P],r*.56,m,res=3)
def l_keoco():
    m=mat('thung','#D9A860',.85,bump=('noise',40,.6),var=('#B98544',5)); day_thung((-2.75,.1,-.02),(2.75,.1,-.02),.2,m,5.2)
    for s,c in((-1,'#E11D2E'),(1,'#2563EB')): 
        for k in range(3): vong(.21,.045,mat('bg'+c,c,.4,sheen=.5),(s*(1.9+k*.11),.1,-.02),(0,math.pi/2,0),n=32)
    dong('KÉO',F+'bungee.ttf',1.28,.72,doi('#DB2777','#FFC1DD',.2,1.2),mat('v7','#4C0F6B',.3,coat=.6),mat('n7','#FFFFFF',.35,coat=.4),x=0); dong('CO',F+'bungee.ttf',1.42,-.74,doi('#F59E0B','#FFF08A',-1.3,-.2),mat('v7','#4C0F6B',.3,coat=.6),mat('n7','#FFFFFF',.35,coat=.4))
    P=sao5(.34); phang(P,.1,vang(),(0,-.35,-.02),bevel=.04)
def l_xay():
    g=mat('gachx','#B9592F',.8,bump=('brick',2.2,.6),var=('#D67B48',1.5)); dx=mat('dax3','#D9CDB4',.8,bump=('noise',6,.4))
    for x,h in((-2.05,2.5),(2.05,2.5),(0,3.1)):
        hop(1.0,.7,h,g,(x,.7,-1.35+h/2),b=.04); hop(1.2,.85,.16,dx,(x,.7,-1.35+h+.05),b=.03)
        for k in(-.42,0,.42): hop(.24,.8,.26,g,(x+k,.7,-1.35+h+.26),b=.03)
    hop(3.4,.5,1.7,g,(0,.85,-.5),b=.03)
    for x in(-2.05,2.05): ong([(x,.7,1.4),(x,.7,2.2)],.03,kim('#C8CDD6',.25)); phang([(0,0),(.6,-.17),(0,-.36)],.015,mat('cov','#F2B632',.45,sheen=.4),(x+.02,.7,2.18),bevel=.012)
    dong('XÂY',F+'saira.ttf',1.35,.55,doi('#F4EAD2','#FFFFFF',.1,1),mat('v8','#4A1D10',.3,coat=.6),mat('n8','#240C06',.4)); dong('THÀNH',F+'saira.ttf',1.35,-.62,doi('#E2571E','#FFC94A',-1.1,-.1),mat('v8','#4A1D10',.3,coat=.6),mat('n8','#240C06',.4))
def ruong(x=0,y=.6,z=-.9,s=1.,mo_=1.0):
    go=mat('goruong','#7A4320',.5,coat=.3,bump=('wave',3,.5,3),var=('#9A5A2E',2)); v=vang(); 
    hop(2.4*s,1.3*s,1.0*s,go,(x,y,z+.5*s),b=.05); 
    for dx in(-1.02,0,1.02): hop(.2*s,1.38*s,1.05*s,v,(x+dx*s,y,z+.5*s),b=.03)
    hop(2.5*s,1.4*s,.14*s,v,(x,y,z+1.0*s),b=.03); hop(.42*s,.16*s,.5*s,v,(x,y-.7*s,z+.82*s),b=.05); tru(.07*s,.06*s,mat('lk','#2A1608',.5),(x,y-.78*s,z+.86*s),(math.pi/2,0,0),n=20)
    t=np.linspace(0,math.pi,18); r=.68*s; c=(x,y+.62*s,z+1.08*s); a0=mo_
    for k in range(17):
        P=[]; 
        for tt in(t[k],t[k+1]): py=-r-r*math.cos(tt)*1.0; pz=r*.75*math.sin(tt); yy=py*math.cos(a0)+pz*math.sin(a0); zz=-py*math.sin(a0)+pz*math.cos(a0); P.append((yy,zz))
        mesh('nap',[(x-1.2*s,c[1]+P[0][0],c[2]+P[0][1]),(x+1.2*s,c[1]+P[0][0],c[2]+P[0][1]),(x+1.2*s,c[1]+P[1][0],c[2]+P[1][1]),(x-1.2*s,c[1]+P[1][0],c[2]+P[1][1])],[(0,1,2,3)],go).modifiers.new('s','SOLIDIFY').thickness=.08
    g=np.random.default_rng(3)
    for i in range(130): 
        px,py=g.uniform(-1.05,1.05)*s,g.uniform(-.55,.55)*s; pz=z+(1.02+.34*(1-(px/s/1.1)**2)*(1-(py/s/.7)**2)*g.uniform(.5,1))*s; tru(.15*s,.035*s,v,(x+px,y+py,pz),(g.uniform(-.7,.7),g.uniform(-.7,.7),0),n=24,b=.01)
    for i,c_ in enumerate(['#22D3EE','#F43F5E','#A855F7','#34D399','#F43F5E','#22D3EE']): ngoc(x+(-.8+i*.32)*s,y-.25*s+.2*s*(i%2),z+1.38*s+.08*s*(i%2),.17*s,c_)
def ngoc(x,y,z,r,c):
    n=8; V=[(0,0,-r*1.15)]+[(math.cos(i*math.pi/4)*r,math.sin(i*math.pi/4)*r,0) for i in range(n)]+[(math.cos((i+.5)*math.pi/4)*r*.62,math.sin((i+.5)*math.pi/4)*r*.62,r*.45) for i in range(n)]; F_=[(0,1+(i+1)%n,1+i) for i in range(n)]+[(1+i,1+(i+1)%n,9+i) for i in range(n)]+[(1+(i+1)%n,9+(i+1)%n,9+i) for i in range(n)]+[tuple(range(9,17))]
    return mesh('ngoc',V,F_,mat('ngoc'+c,c,.02,trans=.55,ior=1.9,coat=1.,emit=c,es=.25),False,(x,y,z),(.35,.2,x*3))
def l_kho():
    ruong(0,.9,-1.42,1.25,1.05); dong('SĂN',F+'lilita.ttf',.92,1.42,doi('#0EA5E9','#BDF4FF',1.3,2.0),mat('v9','#082F49',.3,coat=.6),mat('n9','#FFFFFF',.35,coat=.4)); dong('KHO BÁU',F+'lilita.ttf',1.2,-1.12,doi('#F59E0B','#FFF3A0',-1.6,-.7),mat('v9','#4A2106',.3,coat=.6),mat('n9b','#FFFFFF',.35,coat=.4))
def l_thi():
    phang(khien(2.9,3.3),.1,doi('#0B2A6B','#2F6BFF',-1.5,1.6),(0,.5,.1),bevel=.09); phang(khien(3.25,3.65),.08,bac(),(0,.66,.1),bevel=.09); phang([(-.5,.02),(-.16,-.34),(.55,.44),(.36,.62),(-.16,.03),(-.32,.2)],.06,mat('tich','#FFFFFF',.25,coat=.8),(0,.28,1.08),bevel=.04)
    dong('PHÒNG',F+'bvn.ttf',.98,.12,doi('#FFFFFF','#DCEBFF',-.2,.5),mat('v10','#071A44',.3,coat=.6),mat('n10','#04102C',.4)); dong('THI',F+'bvn.ttf',1.35,-.92,doi('#22C55E','#C9FFB8',-1.4,-.4),mat('v10','#071A44',.3,coat=.6),mat('n10','#04102C',.4))
LG=dict(dua=l_dua,trum=l_trum,dat=l_dat,dinh=l_dinh,tranh=l_tranh,keoco=l_keoco,xay=l_xay,kho=l_kho,thi=l_thi)
if __name__=='__main__':
    spp=int(sys.argv[2]); pct=int(sys.argv[3]); os.makedirs('ra',exist_ok=True)
    for n in (LG if sys.argv[1]=='all' else sys.argv[1].split(',')):
        studio(); LG[n](); c=may_anh((0,-14,.75),(0,0,.3),60,1120,760); o=f'/home/claude/bl/ra/logo-{n}'; ve(o+'.png',spp,pct,trong=True)
