"""Vật phẩm, icon thả, huy hiệu, xu, rương, đá quý, thành, dây kéo co, bục: ảnh nền trong suốt."""
from chudep import *
from fontTools.svgLib.path import parse_path
from fontTools.pens.recordingPen import RecordingPen
def svg(d,k=1.,n=10):
    pen=RecordingPen(); parse_path(d,pen); cs=[];cur=[]
    for op,a in pen.value:
        if op=='moveTo': cur=[a[0]]
        elif op=='lineTo': cur.append(a[0])
        elif op=='curveTo':
            s0=cur[-1]; c1,c2,e=a
            for q in range(1,n+1): u=q/n; cur.append(tuple((1-u)**3*s0[j]+3*u*(1-u)**2*c1[j]+3*u*u*(1-u)*c2[j]+u**3*e[j] for j in(0,1)))
        elif op=='qCurveTo':
            s0=cur[-1]; c,e=a[0],a[-1]
            for q in range(1,n+1): u=q/n; cur.append(tuple((1-u)**2*s0[j]+2*u*(1-u)*c[j]+u*u*e[j] for j in(0,1)))
        elif op in('closePath','endPath') and len(cur)>2: cs.append(Polygon(cur).buffer(0)); cur=[]
    cs.sort(key=lambda p:-p.area); P=None
    for c in cs: P=c if P is None else (P.difference(c) if P.contains(c.representative_point()) else P.union(c))
    return affinity.scale(P,k,-k,origin=(0,0))
def bo(P,e): return P.buffer(-e,join_style=1).buffer(e*2,join_style=1).buffer(-e,join_style=1)
def tron_goc(w,h,r): return Polygon([(-w/2+r,-h/2+r),(w/2-r,-h/2+r),(w/2-r,h/2-r),(-w/2+r,h/2-r)]).buffer(r,join_style=1,quad_segs=12)
RZ=(math.pi/2,0,0)
def the(c1,c2):
    """Thẻ vật phẩm: viền kim loại sáng, lòng kính màu."""
    P=tron_goc(2.5,2.5,.62); ve_da_giac(P,.16,kim('#E9EEF7',.16),(0,.25,0),RZ,.12); ve_da_giac(P.buffer(-.17),.16,doi(c2,c1,-1.1,1.1,.12,0,1.),(0,.02,0),RZ,.1); 
    ve_da_giac(affinity.translate(affinity.scale(tron_goc(2.0,.75,.3),1,1),0,.66).intersection(P.buffer(-.28)),.004,mat('bongk','#FFFFFF',.1,alpha=.16),(0,-.27,0),RZ,.0)
def chu3(t,size,z=0,x=0,c=('#FFE36E','#FFFFFF'),v='#3B1D0A',f='bvn.ttf',yy=0,vien_=.075):
    P=net_chu(t,F+f,size); ve_da_giac(bo(P.buffer(-.01*size),.01*size),.13,doi(c[0],c[1],z-size*.35,z+size*.35,.18,0,1.),(x,-.55+yy,z),RZ,.035*size); ve_da_giac(bo(P.buffer(vien_*size,join_style=1),.02*size),.1,mat('vc'+v,v,.3,coat=.8),(x,-.36+yy,z),RZ,.03*size)
def v_x2(): the('#FFC24A','#F0561D'); chu3('×2',1.75,-.02,f='lilita.ttf',v='#7A1E08',c=('#FFD84A','#FFFFFF'))
def v_bang(): the('#5CC8FF','#3B46E0'); chu3('50',.98,.5,-.38,f='lilita.ttf',v='#101A66',c=('#B9ECFF','#FFFFFF')); chu3('50',.98,-.5,.38,f='lilita.ttf',v='#101A66',c=('#B9ECFF','#FFFFFF')); ong([(-.95,-.45,-.7),(.95,-.45,.7)],.055,mat('gachs','#FFFFFF',.2,coat=1))
def v_khien():
    the('#5BE59A','#0E7A6B'); P=Polygon(khien(1.42,1.62)).buffer(0); ve_da_giac(bo(P,.04),.09,vang(),(0,-.3,-.02),RZ,.07); ve_da_giac(bo(P.buffer(-.15),.04),.09,doi('#0E9F6E','#C9FFE0',-.7,.7,.15),(0,-.44,-.02),RZ,.05)
    t=np.linspace(math.radians(-215),math.radians(70),40); m=mat('mt','#FFFFFF',.2,coat=1); ong([(math.cos(a)*.36,-.66,math.sin(a)*.36+.02) for a in t],.075,m,res=5); a=t[-1]; phang([(-.2,-.02),(.2,-.02),(0,.27)],.05,m,(math.cos(a)*.36,-.66,math.sin(a)*.36+.02),(math.pi/2,-a-math.pi*0,0),bevel=.03)
def v_lua(): the('#FF86B4','#B5123F'); ve_da_giac(bo(Polygon(sao5(.62)).buffer(0),.05),.1,vang(),(0,-.36,.52),RZ,.07); chu3('+300',.98,-.5,f='lilita.ttf',v='#5A0622',c=('#FFE36E','#FFFFFF'))
VP=dict(x2=v_x2,bang=v_bang,khien=v_khien,lua=v_lua)
def cau_mat(c1='#FFB800',c2='#FFE76A'): cau(1.15,doi(c1,c2,-1.1,1.1,.22,0,1.),n=96)
def mat_(x,z,s=1.): cau(.17*s,mat('mt2','#2A1406',.08,coat=1),(x,-1.02,z),sc=(1,.45,1.35),n=32); cau(.055*s,mat('sg','#FFFFFF',.1,emit='#FFFFFF',es=.6),(x+.05,-1.1,z+.09),n=16)
def e_tim(): t=np.linspace(0,2*math.pi,90)[:-1]; P=Polygon([(16*math.sin(a)**3/15,(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))/15+.12) for a in t]).buffer(0); ve_da_giac(P.buffer(-.22),.22,doi('#C8102E','#FF7A93',-1.1,1.,.12,0,1.),(0,0,0),RZ,.3)
def e_lua():
    P=svg('M1-14c1 6 9 8 9 17a10 10 0 0 1-20 0c0-4 2-6 4-8 0 3 1 4 3 5 0-6 1-10 4-14z',.095); ve_da_giac(bo(P.buffer(-.12),.05),.16,doi('#E11D06','#FFB01F',-1.2,1.1,.15,0,1.),(0,.1,0),RZ,.2); ve_da_giac(bo(affinity.translate(affinity.scale(P,.55,.55,origin=(0,0)),0,-.42).buffer(-.05),.03),.12,doi('#FFB01F','#FFF6B0',-1.1,.4,.15,0,1.),(0,-.32,0),RZ,.09)
def e_sao(): ve_da_giac(bo(Polygon(sao5(1.25,.5)).buffer(-.05),.12),.16,doi('#F59E0B','#FFF08A',-1.,1.1,.14,0,1.),(0,0,0),RZ,.24); [mat_(s*.26,.02,.72) for s in()]
def e_cuoi():
    cau_mat(); m=mat('mt2','#2A1406',.1,coat=1)
    for s in(-1,1): ong([(s*.42+.19*math.cos(a),-1.0+.06*abs(s),.2+.2*math.sin(a)) for a in np.linspace(.25,math.pi-.25,12)],.052,m)
    P=Polygon([(-.62,.0)]+[(.62*math.cos(a),-.62*abs(math.sin(a))) for a in np.linspace(math.pi,2*math.pi,24)]).buffer(.03); ve_da_giac(P,.05,mat('mieng','#6B0F1A',.3,coat=.6),(0,-.98,-.08),(math.pi/2-.12,0,0),.04); ve_da_giac(Polygon([(-.5,-.0),(.5,0),(.46,-.14),(-.46,-.14)]),.05,mat('rang','#FFFFFF',.2,coat=1),(0,-1.04,-.08),(math.pi/2-.12,0,0),.03)
def e_wow(): cau_mat(); mat_(-.4,.2,1.1); mat_(.4,.2,1.1); cau(.26,mat('mieng','#6B0F1A',.3,coat=.6),(0,-1.0,-.42),sc=(1,.35,1.3),n=40); [ong([(s*.6,-.92,.62),(s*.4,-1.0,.72),(s*.22,-1.0,.68)],.045,mat('mt2','#2A1406',.1,coat=1)) for s in(-1,1)]
def tay(x,rz,c='#FFC93C'):
    m=mat('tay',c,.35,coat=.4,sss=.2); q=nhom('t'); 
    for i,(dx,l) in enumerate([(-.27,.62),(-.09,.74),(.09,.72),(.26,.56)]): ong([(dx,0,.25),(dx*1.12,0,.25+l)],.105,m,q,5)
    ve_da_giac_col(tron_goc(.76,.8,.2),.1,m,(0,0,-.02),.09,q); ong([(-.36,-.03,-.1),(-.62,-.05,.12),(-.66,-.06,.4)],.115,m,q,5); hop(.72,.36,.32,mat('cotay','#2F6BFF',.4,coat=.5),(0,0,-.55),b=.08,col=q); o=dat(q,(x,0,-.1),0,1.15); o.rotation_euler=(0,rz,0); return o
def ve_da_giac_col(P,depth,m,loc,bevel,col): phang(list(P.exterior.coords)[:-1],depth,m,loc,RZ,bevel,col=col)
def e_vo(): tay(-.34,.42); o=tay(.36,-.42); o.scale=(-1.15,1.15,1.15); [ong([(math.cos(a)*1.25,0,math.sin(a)*1.25+.15),(math.cos(a)*1.55,0,math.sin(a)*1.55+.15)],.055,mat('vch','#FFB01F',.3,coat=.6)) for a in(.95,1.57,2.19)]
def e_co():
    n=26; V=[];F_=[]
    for i in range(n):
        for j in range(16): x=i/(n-1)*2.0; z=j/15*1.3; V.append((x-.75,.13*math.sin(x*3.1+z*.3)*(.3+x*.5),z-.35))
    for i in range(n-1):
        for j in range(15): F_.append((i*16+j,(i+1)*16+j,(i+1)*16+j+1,i*16+j+1))
    mesh('co',V,F_,mat('coduo','#DA251D',.45,sheen=.4),True).modifiers.new('s','SOLIDIFY').thickness=.03; ve_da_giac(Polygon(sao5(.36,.4)).buffer(0),.012,mat('saovang','#FFDD00',.3,coat=.6,emit='#FFCC00',es=.15),(.2,-.17,.3),(math.pi/2,0,.12),.01); ong([(-.8,0,-1.3),(-.8,0,1.1)],.05,kim('#D5DCE8',.2)); cau(.1,vang(),(-.8,0,1.15),n=24)
def e_hoa():
    m=doi('#E8487E','#FFD0E0',-1.2,1.2,.35,0,.5)
    for i in range(5):
        a=i*2*math.pi/5+math.pi/2; P=Polygon([(-.1,0),(.1,0)]+[(.5*math.cos(t)*(1.02 if abs(t-math.pi/2)>.25 else .93),.72+.5*math.sin(t)) for t in np.linspace(-.6,math.pi+.6,40)]).buffer(-.05); P=affinity.rotate(P,math.degrees(a)-90,origin=(0,0)); ve_da_giac(P,.07,m,(0,.02*(i%2),.0),RZ,.1)
    for i in range(12): a=i*.5236; r=.2+.1*(i%2); ong([(0,-.15,0),(math.cos(a)*r,-.34,math.sin(a)*r)],.018,mat('nhi','#FFF3C4',.4)); cau(.05,mat('nhid','#FFB400',.3,coat=.5),(math.cos(a)*r,-.36,math.sin(a)*r),n=12)
    cau(.13,mat('nhid','#FFB400',.3,coat=.5),(0,-.16,0),n=24)
EMO=dict(hoa=e_hoa,tim=e_tim,vo=e_vo,lua=e_lua,sao=e_sao,cuoi=e_cuoi,wow=e_wow,co=e_co)
# ---------- huy hiệu ----------
G=dict(sao="M0-13 3.8-4.6 13-3.8 6 2.2 8.2 11.2 0 6.4-8.2 11.2-6 2.2-13-3.8-3.8-4.6z",chop="M3-14-9 2h7l-3 12L9-3H1z",lua="M1-14c1 6 9 8 9 17a10 10 0 0 1-20 0c0-4 2-6 4-8 0 3 1 4 3 5 0-6 1-10 4-14z",cup="M-7-12H7v6A7 7 0 0 1 2 .8V6h4v5H-6V6h4V.8A7 7 0 0 1-7-6zM-9-10h-4c0 6 2 8 5 8zM9-10h4c0 6-2 8-5 8z",buc="M-4-10h8v20h-8zM-13-2h8v12h-8zM5 2h8v8H5z",len="M0-13 11 0H5v5H-5V0h-6zM-5 7H5v5H-5z",doi="M-6-5a4 4 0 1 1 .1 0zM6-5a4 4 0 1 1 .1 0zM-13 10c0-8 3-12 7-12 3 0 5 1 6 3 1-2 3-3 6-3 4 0 7 4 7 12z",gio="M0-13a13 13 0 1 0 .1 0zM-1.8-8h3.6v7l5 3-1.8 3-6.8-4z",ten="M0-14c6 5 7 11 6 17l4 5v5l-6-3h-8l-6 3V8l4-5c-1-6 0-12 6-17zM0-6a3 3 0 1 0 .1 0z",ao="M-5-12-13-7l3 6 3-1v14H7V-2l3 1 3-6-8-5c-1 3-9 3-10 0z")
HH=dict(td=('#F59E0B','sao'),c5=('#F97316','lua'),c10=('#DC2626','lua'),nh=('#0EA5E9','chop'),qq=('#EAB308','cup'),bd=('#A16207','buc'),vm=('#10B981','len'),dd=('#8B5CF6','doi'),ns=('#14B8A6','gio'),p1=('#3B82F6','ten'),p10=('#6366F1','ten'),p50=('#9333EA','ten'),d5=('#EC4899','ao'),d20=('#BE185D','ao'))
import colorsys
def sang(h,k): r,g,b=[int(h[i:i+2],16)/255 for i in(1,3,5)]; H,L_,S=colorsys.rgb_to_hls(r,g,b); r,g,b=colorsys.hls_to_rgb(H,min(1,L_*k),S); return '#%02X%02X%02X'%tuple(int(x*255) for x in(r,g,b))
def huy(c,g,k):
    vien=vang() if k!='bac' else bac()
    for s in(-1,1):
        P=[(-.34,.2),(.34,.2),(.34,-1.25),(0,-.98),(-.34,-1.25)]; o=phang(P,.03,mat('ruyb'+c,sang(c,.78),.5,sheen=.6),(s*.42,.3,-.55),(math.pi/2,s*-.3,0),bevel=.02); phang([(-.1,.2),(.1,.2),(.1,-1.06),(-.1,-1.06)],.032,mat('ruyb2','#FFFFFF',.5,sheen=.6),(s*.42,.285,-.55),(math.pi/2,s*-.3,0),bevel=.01)
    n=16; t=np.linspace(0,2*math.pi,n*12+1)[:-1]; P=Polygon([(math.cos(a)*(1.18+.075*math.cos(a*n)),math.sin(a)*(1.18+.075*math.cos(a*n))) for a in t]); ve_da_giac(P,.09,vien,(0,.05,.15),RZ,.08); vong(.98,.075,vien,(0,-.12,.15),(math.pi/2,0,0),n=96)
    xoay([(0,.17),(.35,.155),(.65,.11),(.93,.0)],doi(sang(c,.72),sang(c,1.35),-.8,1.1,.1,0,1.),96,(0,-.1,.15),(math.pi/2,0,0))
    ve_da_giac(bo(svg(G[g],.047).buffer(-.012),.012),.05,mat('trgh','#FFFFFF',.18,coat=1),(0,-.28,.15),RZ,.035); ve_da_giac(bo(svg(G[g],.047).buffer(.05),.015),.04,mat('nenh'+c,sang(c,.55),.3,coat=.8),(0,-.2,.15),RZ,.02)
    for a in range(24): cau(.028,vien,(math.cos(a*math.pi/12)*1.09,-.06,.15+math.sin(a*math.pi/12)*1.09),n=10)
# ---------- đồ của các trò chơi ----------
def xu(): tru(1.2,.2,vang(),(0,.1,0),(math.pi/2,0,0),n=128,b=.06); vong(1.02,.055,vang(),(0,-.12,0),(math.pi/2,0,0),n=96); ve_da_giac(net_chu('360',F+'bvn.ttf',.95),.03,vang(),(-.06,-.13,.02),RZ,.03); vong(.13,.045,vang(),(.88,-.14,.4),(math.pi/2,0,0),n=32)
def r_dong(): ruong(0,0,-1.0,1.05,3.05)
def r_mo(): ruong(0,.3,-1.25,1.0,1.05)
def ngoc_(c): return lambda: ngoc_to(c)
def ngoc_to(c):
    o=ngoc(0,0,0,1.15,c); o.rotation_euler=(.42,.1,.2)
def buc3():
    trg=mat('bucd','#1B2240',.22,metal=.5,coat=1,noise_rough=.05)
    for x,h,c,t in((0,2.05,'#F2B632','1'),(-2.75,1.45,'#D5DCE8','2'),(2.75,1.05,'#D98A4A','3')):
        hop(2.62,2.2,h,trg,(x,0,h/2),b=.09); m=mat('vb'+t,c,.2,metal=1.); hop(2.7,2.3,.13,m,(x,0,h+.03),b=.05); hop(2.66,2.24,.07,phat(c,2.2),(x,0,h-.13),b=.02); hop(2.7,2.3,.1,m,(x,0,.05),b=.04)
        ve_da_giac(net_chu(t,F+'bvn.ttf',.95 if h>1.2 else .72),.05,m,(x,-1.13,h*.5-.02),RZ,.03)
def thanh_tang(c):
    """Một tầng thành gạch để xếp chồng."""
    g=mat('gachx','#C56A3E',.8,bump=('brick',1.7,.7),var=('#E08E5A',1.3)); d=mat('dax4','#EADFC8',.75,bump=('noise',6,.35)); hop(3.6,2.2,1.0,g,(0,0,.5),b=.05); hop(3.74,2.34,.16,d,(0,0,1.02),b=.05); 
    for x in(-1.2,0,1.2): P=Polygon([(-.17,0),(.17,0),(.17,.34)]+[(.17*math.cos(a),.34+.17*math.sin(a)) for a in np.linspace(0,math.pi,14)]+[(-.17,.34)]).buffer(.0); ve_da_giac(P,.03,mat('cs','#2A1810',.5),(x,-1.11,.2),RZ,.0); ve_da_giac(P.buffer(.07).difference(P.buffer(.0)),.05,d,(x,-1.12,.2),RZ,.02)
    hop(3.62,.05,.13,mat('sn'+c,c,.35,coat=.7),(0,-1.11,.86),b=.02)
def thanh_dinh(c):
    g=mat('gachx','#C56A3E',.8,bump=('brick',1.7,.7),var=('#E08E5A',1.3)); d=mat('dax4','#EADFC8',.75,bump=('noise',6,.35))
    for x in np.linspace(-1.55,1.55,6): hop(.42,.42,.42,g,(x,-.9,.21),b=.04); hop(.42,.42,.42,g,(x,.9,.21),b=.04)
    hop(1.5,1.3,.95,g,(0,.1,.47),b=.04); mai_v(c); ong([(0,.1,1.7),(0,.1,3.1)],.035,kim('#C8CDD6',.25)); phang([(0,0),(1.05,-.08),(.8,-.33),(1.05,-.6),(0,-.6)],.015,mat('cc'+c,c,.45,sheen=.4),(.02,.1,3.05),bevel=.012)
def mai_v(c):
    import canh; n0=set(D.objects); canh.mai_viet(8.2,6.6,2.5,mat('ngoi5','#A34429',.75,bump=('noise',14,.3),var=('#7A3020',1.4)),.42,(0,0,0),vuot=.8)
    e=D.objects.new('emai',None); bpy.context.scene.collection.objects.link(e); [setattr(o,'parent',e) for o in D.objects if o not in n0 and o is not e and o.parent is None]; e.location=(0,.1,.95); e.scale=(.33,)*3
def day_co(): 
    m=mat('thung','#D9A860',.85,bump=('noise',40,.6),var=('#B98544',5)); day_thung((-9,0,0),(9,0,0),.2,m,4.4); 
    for x in(-6,-3,3,6): vong(.23,.04,mat('bgx','#E11D2E' if x<0 else '#2563EB',.4,sheen=.5),(x,0,0),(0,math.pi/2,0),n=32)
    phang([(-.3,0),(.3,0),(.3,-1.0),(0,-.75),(-.3,-1.0)],.03,mat('coruy','#F2B632',.45,sheen=.5),(0,-.18,.05),bevel=.02); vong(.24,.07,vang(),(0,0,0),(0,math.pi/2,0),n=40)
DO=dict(xu=(xu,(0,-9,.2),62,320,320),ruong=(r_dong,(0,-11,3.2),62,520,460),ruongmo=(r_mo,(0,-11,2.6),62,520,520),buc=(buc3,(0,-15,2.9),50,1400,560),day=(day_co,(0,-30,.0),48,2000,180),
    **{f'ngoc{i}':(ngoc_(c),(0,-7,.3),62,260,260) for i,c in enumerate(['#22D3EE','#F43F5E','#A855F7','#34D399','#FBBF24'])},
    **{f'tang{i}':((lambda c:lambda:thanh_tang(c))(c),(0,-15,1.5),62,620,300) for i,c in enumerate(['#F43F5E','#F59E0B','#22C55E','#3B82F6','#8B5CF6','#EC4899'])},
    **{f'dinh{i}':((lambda c:lambda:thanh_dinh(c))(c),(0,-15,2.5),62,620,560) for i,c in enumerate(['#F43F5E','#F59E0B','#22C55E','#3B82F6','#8B5CF6','#EC4899'])})
if __name__=='__main__':
    what=sys.argv[1]; spp=int(sys.argv[2]); O='/home/claude/bl/ra/'; os.makedirs(O,exist_ok=True)
    def chup(n,f,cam,lens,w,h,nh=(0,0,0)): studio(); f(); may_anh(cam,nh,lens,w,h); ve(O+n+'.png',spp,100,trong=True)
    if what in('vp','all'): [chup('vp-'+k,f,(0,-9,.35),62,360,360) for k,f in VP.items()]
    if what in('em','all'): [chup('em-'+k,f,(0,-9,.35),62,320,320) for k,f in EMO.items()]
    if what in('hh','all'): [chup('hh-'+k,(lambda c=c,g=g:huy(c,g,'')),(0,-9.4,.25),62,360,400,(0,0,-.08)) for k,(c,g) in HH.items()]
    if what in('do','all'): 
        for k,(f,c,l,w,h) in DO.items(): chup('do-'+k,f,c,l,w,h,(0,0,.4 if k.startswith('ruong') else 1.0 if k=='buc' else .55 if k[:4]=='tang' else 1.55 if k[:4]=='dinh' else 0))
