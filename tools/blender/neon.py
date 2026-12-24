from bl import *
def dung():
    s=moi()
    HG,LA='#FF2E9A','#1EA7FF'
    san=mat('san','#0B0D16',.16,metal=.2,coat=.6,noise_rough=.1,bump=('noise',1.2,.03))
    luoi(60,60,2,2,0,san)
    den_=mat('den','#0A0B12',.35,metal=.7); xam=mat('xam','#1B1E2B',.4,metal=.8,noise_rough=.12)
    # ô sàn: khe sáng mảnh
    for i in range(-9,10):
        if i: 
            hop(.018,34,.012,phat(HG if i<0 else LA,1.1),(i*1.7,7,.004),b=0)
    for j in range(-3,12): 
        hop(30,.018,.012,phat('#7A6CFF',.7),(0,j*1.9,.004),b=0)
    # bục tròn giữa
    for k,(r,h,z) in enumerate([(5.2,.22,0),(4.3,.24,.22),(3.4,.26,.46)]):
        tru(r,h,xam,(0,6.2,z),n=128,b=.04)
        vong(r+.005,.028,phat(('#FF4FB0','#A974FF','#36C5FF')[k],14),(0,6.2,z+h*.55),n=160,k=10)
    tru(3.25,.02,mat('mat','#11131F',.12,metal=.5,coat=1),(0,6.2,.72),n=128,b=.004)
    # tường LED cong nhiều tầng
    for k in range(5):
        r=11.5+k*1.7; z=1.1+k*1.28
        for sgn,c in((-1,HG),(1,LA)):
            a0=math.pi/2+sgn*(-.02) ; 
            pts=[(math.cos(math.pi/2-sgn*a)*r*1.18,6+math.sin(math.pi/2-sgn*a)*r*.8,z+1.5*math.sin(a*1.15)**2) for a in np.linspace(.07+.02*k,1.32-.05*k,24)]
            ong(pts,.045,phat(c,16-k*1.5),res=2); ong([(x,y+.02,q-.22) for x,y,q in pts],.012,phat('#FFFFFF',5),res=1)
    # vách tấm sau
    for k in range(46):
        a=math.pi*(.02+.96*k/45); x=math.cos(a)*25; y=6+math.sin(a)*19; H=6.5+2.2*math.sin(k*1.7)
        hop(1.65,.35,H,mat('vach','#141627',.32,metal=.75),(x,y,H/2),(0,0,a-math.pi/2),b=.06)
        if k%2: hop(.05,.05,H*.7,phat(HG if x<0 else LA,5),(x*.985,y-.25,H*.45),b=0)
    # khung giàn trên
    for y in(4.5,9):
        for z in(9.3,9.9): ong([(-13,y,z),(13,y,z)],.06,xam)
        for i in range(-12,13): ong([(i,y,9.3),(i+.5,y,9.9)],.03,xam,res=1)
    # đèn rọi
    for i,x in enumerate(np.linspace(-10,10,9)):
        c=HG if x<-.5 else LA if x>.5 else '#FFFFFF'
        tru(.2,.5,den_,(x,4.6,8.8),n=20); den('SPOT',(x,4.6,8.75),5200 if abs(x)>.5 else 6200,c,.05,(x*.45,7.5,0),math.radians(17),.35)
    den('AREA',(-9,-1,6),900,HG,5,(0,6,1)); den('AREA',(9,-1,6),900,LA,5,(0,6,1)); den('AREA',(0,-3,7),260,'#C9C4FF',6,(0,6,.5))
    # cột đèn hai bên
    for sg,c in((-1,HG),(1,LA)):
        for j in range(4):
            x=sg*(8.3+j*1.25); y=2.5+j*2.8; hop(.7,.7,4.2+j*.7,xam,(x,y,2.1+j*.35),(0,0,.3*sg),b=.05)
            for q in range(6): hop(.5,.03,.12,phat(c,9),(x-sg*.02,y-.37,.6+q*.6),(0,0,.3*sg),b=.01)
    troi([(0,'#06060F'),(1,'#0B0820')],.4)
    suong(.012,'#C8C6FF',(44,34,12),(0,8,6))
if __name__=='__main__':
    dung(); may_anh((0,-9.2,3.1),(0,6,3.15),26,dof=15,f=4)
    ve('/tmp/v/neon.png',int(sys.argv[1]) if len(sys.argv)>1 else 24,int(sys.argv[2]) if len(sys.argv)>2 else 50); hau_ki('/tmp/v/neon.png','/tmp/v/neon.jpg')
