"""Hình minh hoạ cách tổ chức và logo 360° Arena."""
from vatpham import *
CC=['#3B82F6','#8B5CF6','#F59E0B','#EC4899']
def man(w,h,z=0,y=0,x=0,chon=2,thanh=True):
    """Màn hình có câu hỏi và bốn ô đáp án."""
    phang(list(tron_goc(w*.86,h*.26,.06*w).exterior.coords)[:-1],.008,mat('chq','#FFFFFF',.4,emit='#FFFFFF',es=.35),(x,y,z+h*.24),bevel=.004)
    for i in range(2): hop(w*(.6-.16*i),.012,h*.03,mat('dchu','#9FB0D8',.5),(x,y-.02,z+h*(.27-.06*i)),b=.004)
    for i,c in enumerate(CC): 
        sel=i==chon; phang(list(tron_goc(w*.195,h*(.4 if sel else .36),.03*w).exterior.coords)[:-1],.02 if sel else .01,mat('o'+c,c,.3,coat=.8,emit=c,es=.35 if sel else .12),(x+(i-1.5)*w*.215,y-(.05 if sel else 0),z-h*.19),bevel=.008)
def laptop(x=0,y=0,z=0,s=1.):
    v=kim('#C9D1DE',.25); hop(3.1*s,2.05*s,.12*s,v,(x,y,z+.06*s),b=.05); hop(2.7*s,1.0*s,.02,mat('phim','#1A2140',.5),(x,y+.25*s,z+.125*s),b=.01)
    g=nhom('mh'); return v
def nguoi(x,y,c,toc,s=1.,nhin=0.):
    da=mat('danguoi','#E9B48C',.5,sss=.25); xoay([(0,0),(.55,.0),(.62,.15),(.5,.75),(.28,1.05),(.0,1.1)],mat('ao'+c,c,.7,sheen=.5,bump=('noise',30,.15)),48,(x,y,0),sc=s); tru(.14*s,.2*s,da,(x,y,1.0*s)); cau(.4*s,da,(x,y,1.52*s),sc=(1,.98,1.1)); 
    t=mat('toc'+toc,toc,.45,sheen=.3,bump=('noise',18,.5)); cau(.43*s,t,(x,y+.06*s,1.62*s),sc=(1.02,1.0,.98)); 
def nen_mh(c1,c2): 
    hop(14,.2,9,doi(c1,c2,-1,5,.8,0,0),(0,5,2),b=0); tru(9,.1,doi(c2,c1,-1,1,.7,0,0),(0,1,-.1),n=96)
def m_hs():
    nen_mh('#FF7A59','#FFC27A'); mb=mat('nb','#EEF2FA',.35,coat=.4); hop(5.2,2.4,.16,mat('ban','#FFFFFF',.35,coat=.5),(0,0,.55),b=.06)
    v=kim('#C9D1DE',.25); hop(3.0,1.9,.1,v,(0,-.1,.69),b=.04); o=hop(3.0,.09,1.95,mat('mhd','#101833',.25,coat=.8),(0,.98,1.72),(-.18,0,0),b=.04); 
    q=nhom('n'); C0=bpy.context.scene.collection
    n0=set(D.objects); man(2.8,1.75,0,0); ns=[o for o in D.objects if o not in n0]; e=D.objects.new('e',None); C0.objects.link(e); [setattr(o,'parent',e) for o in ns]; e.location=(0,.91,1.72); e.rotation_euler=(-.18,0,0)
    cau(.34,mat('ck','#FFFFFF',.2),(2.05,-.35,.82),sc=(.7,1.1,.4)); 
def m_gv():
    nen_mh('#2F5BFF','#7CC4FF'); hop(6.4,.14,3.7,mat('khungm','#0F1836',.35,coat=.5),(0,2.2,2.75),b=.06); 
    n0=set(D.objects); man(6.0,3.4,0,0,chon=1); e=D.objects.new('e',None); bpy.context.scene.collection.objects.link(e); [setattr(o,'parent',e) for o in D.objects if o not in n0 and o is not e]; e.location=(0,2.09,2.75)
    for i,x in enumerate((-2.4,-.8,.8,2.4)): dt(x,-.6+.18*abs(i-1.5),.55,.62,i)
def dt(x,y,z,s=1.,chon=2,rz=0.):
    n0=set(D.objects); ve_da_giac(tron_goc(1.35,2.6,.24),.05,mat('vdt','#161D3A',.2,metal=.6,coat=1),(0,0,0),RZ,.05); phang(list(tron_goc(1.24,2.48,.2).exterior.coords)[:-1],.004,mat('mdt','#22306B',.2,coat=1),(0,-.1,0),bevel=.002)
    phang(list(tron_goc(1.06,.6,.08).exterior.coords)[:-1],.006,mat('chq','#FFFFFF',.4,emit='#FFFFFF',es=.35),(0,-.12,.75),bevel=.004)
    for i,c in enumerate(CC): phang(list(tron_goc(1.06,.34,.08).exterior.coords)[:-1],.012,mat('o'+c,c,.3,coat=.8,emit=c,es=.4 if i==chon else .1),(0,-.12-(.04 if i==chon else 0),.2-i*.42),bevel=.006)
    e=D.objects.new('e',None); bpy.context.scene.collection.objects.link(e); [setattr(o,'parent',e) for o in D.objects if o not in n0 and o is not e]; e.location=(x,y,z+1.3*s); e.rotation_euler=(-.22,0,rz); e.scale=(s,)*3
def m_qr():
    nen_mh('#12A37A','#A9F0C4'); g=np.random.default_rng(5); N_=7; pat=g.random((N_,N_))>.5
    for k,(x,rz,y) in enumerate(((-1.75,.1,.5),(0,-.05,-.2),(1.75,-.12,.5))):
        n0=set(D.objects); hop(1.9,.05,1.9,mat('giayqr','#FFFFFF',.5),(0,0,0),b=.03); 
        hop(1.45,.02,1.45,mat('denqr','#0B1020',.5),(0,-.03,0),b=.01); pat=g.random((5,5))>.45
        for i in range(5):
            for j in range(5):
                if pat[i,j]: hop(.21,.02,.21,mat('giayqr','#FFFFFF',.5),((i-2)*.21,-.045,(j-2)*.21),b=0)
        for t,(a,b) in zip('ABCD',((0,.84),(.84,0),(0,-.84),(-.84,0))): pass
        e=D.objects.new('e',None); bpy.context.scene.collection.objects.link(e); [setattr(o,'parent',e) for o in D.objects if o not in n0 and o is not e]; e.location=(x,y,2.1); e.rotation_euler=(-.05,rz+k*.0,-rz*2); ong([(x,y+.1,1.2),(x,y+.15,.1)],.09,mat('tayc','#E9B48C',.5,sss=.2))
def m_nha():
    nen_mh('#7C3AED','#F0ABFC'); hop(5.6,2.6,.16,mat('ban2','#F3E3CF',.5,bump=('wave',1.4,.12,4)),(0,.2,.5),b=.06); dt(-.9,-.1,.55,.95,2,.2)
    ve_da_giac(tron_goc(1.9,1.75,.2),.06,mat('lich','#FFFFFF',.4,coat=.3),(1.25,.2,1.62),RZ,.03); hop(1.95,.16,.45,mat('lichd','#EF4444',.35,coat=.6),(1.25,.15,2.32),b=.05); [ong([(1.25+x,.12,2.42),(1.25+x,.12,2.72)],.05,kim('#C9D1DE',.2)) for x in(-.5,0,.5)]
    for i in range(3):
        for j in range(4): hop(.3,.05,.26,mat('ngay','#C7D2FE' if (i,j)!=(1,2) else '#22C55E',.4),(1.25+(j-1.5)*.42,.08,1.92-i*.4),b=.02)
def m_logo():
    ve_da_giac(bo(net_chu('360°',F+'bvn.ttf',1.75),.01),.15,doi('#22D3EE','#FFFFFF',.35,1.5,.15,0,1.),(0,-.3,.98),RZ,.05); ve_da_giac(tron_buf(net_chu('360°',F+'bvn.ttf',1.75),.12),.15,mat('vl','#0B1B4A',.25,coat=1),(0,-.05,.98),RZ,.06)
    ve_da_giac(bo(net_chu('ARENA',F+'saira.ttf',1.9,1.04,.12),.01),.18,doi('#FF7A1A','#FFE06A',-1.5,-.3,.15,0,1.),(0,-.6,-.86),RZ,.055); ve_da_giac(tron_buf(net_chu('ARENA',F+'saira.ttf',1.9,1.04,.12),.13),.16,mat('vl2','#3A0A3F',.25,coat=1),(0,-.32,-.86),RZ,.06); ve_da_giac(tron_buf(net_chu('ARENA',F+'saira.ttf',1.9,1.04,.12),.24),.16,mat('vl3','#FFFFFF',.3,coat=.8),(0,-.05,-.88),RZ,.05)
def tron_buf(P,e): P=P.buffer(e,join_style=1,quad_segs=6); return P.buffer(e*.4,join_style=1).buffer(-e*.4,join_style=1)
if __name__=='__main__':
    for n,f in(('hs',m_hs),('gv',m_gv),('qr',m_qr),('nha',m_nha)):
        if len(sys.argv)>1 and n not in sys.argv[1]: continue
        studio(); D.worlds[-1].node_tree.nodes['Background'].inputs[1].default_value=.55; f(); bpy.context.scene.cycles.use_denoising=True; may_anh(*((0,-10.5,3.3),(0,0,2.15),44,900,500) if n=='gv' else ((0,-9.5,3.1),(0,0,1.75),46,900,500)); ve(f'/home/claude/bl/ra/mh-{n}.png',28,100)
    if len(sys.argv)<2 or 'logo' in sys.argv[1]: studio(); m_logo(); may_anh((0,-14,.4),(0,0,.1),58,1200,700); ve('/home/claude/bl/ra/logo-arena.png',40,100,trong=True)
