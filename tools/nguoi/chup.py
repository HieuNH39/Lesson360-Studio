"""Chụp nhóm nhân vật nền trong suốt làm tranh minh hoạ: chup.py [tên…]  → assets/arena/tr-<tên>.webp
Mỗi cảnh: [rộng, cao, (y nhìn), danh sách người]. Người: mã đồ, x, z, xoay, dáng, cao."""
import sys,re,base64,io,os
from PIL import Image
from playwright.sync_api import sync_playwright
R='/home/claude/lesson360-studio';CFG=open(R+'/js/config.js',encoding='utf8').read()
for k in('apiKey','authDomain','databaseURL','projectId','appId'): CFG=re.sub(k+r'\s*:\s*"[^"]*"',k+':""',CFG)
C={
 'thidau':[1100,1000,.98,3.15,[['da=0,toc=7,mautoc=1,mat=2,mieng=1,ao=4,mauao=5,mu=6',0,.5,0,'vui:.2',1.75],['toc=13,mautoc=0,mieng=1,ao=2,mauao=1,mu=18',-1.05,-.1,.28,'chao',1.72],['da=1,toc=17,mautoc=2,mat=1,ao=23,mu=24',1.05,-.1,-.3,'chaot',1.66]]],
 'dinh':[900,1000,.95,2.9,[['da=2,toc=8,mautoc=0,mieng=1,ao=22,mauao=0,mu=19,lung=1',-.45,.3,.35,'chi',1.75],['da=0,toc=3,mautoc=2,mat=2,mieng=1,ao=22,mauao=5,mu=20,lung=1',.72,-.2,-.35,'vui:.5',1.62]]],
 'dua':[1100,1000,.95,3.0,[['da=1,toc=0,mautoc=1,mieng=1,ao=3,mauao=3,mu=20',.1,.7,.32,'chay:.9',1.75],['da=0,toc=15,mautoc=4,mat=2,mieng=1,ao=3,mauao=4',-.95,-.3,.32,'chay:2.6',1.62],['da=3,toc=10,mautoc=7,mieng=1,ao=18,mauao=2',1.15,-.8,.32,'chay:4.4',1.68]]],
 'trum':[1000,1000,.95,3.0,[['da=1,toc=12,mautoc=0,mat=3,ao=16,mu=15,lung=14',-.7,.3,.45,'nem:.5',1.75],['da=0,toc=11,mautoc=5,mat=3,mieng=1,ao=9,mauao=6',.75,0,.2,'nem:.05',1.62]]],
 'kho':[1000,1000,.95,3.0,[['da=2,toc=6,mautoc=2,mat=4,mieng=1,ao=33,mauao=4,mu=19',-.5,.3,.3,'vui:.3',1.7],['da=0,toc=2,mautoc=0,mat=4,mieng=3,ao=21',.7,0,-.3,'vui:.75',1.62]]],
 'keoco':[1400,900,.78,3.0,[['da=1,toc=0,mautoc=1,mat=3,ao=0,mauao=3,mu=20',-1.05,.2,1.45,'keo:.4',1.6],['da=3,toc=5,mautoc=0,mieng=1,ao=0,mauao=3',-2.0,.1,1.45,'keo:1.4',1.7],['da=0,toc=3,mautoc=2,mat=3,ao=0,mauao=1,mu=20',1.05,.2,-1.45,'keo:.9',1.6],['da=2,toc=12,mautoc=0,mieng=1,ao=0,mauao=1',2.0,.1,-1.45,'keo:2',1.7]]],
 'xay':[1000,1000,.95,3.0,[['da=2,toc=0,mautoc=0,mieng=1,ao=33,mauao=0,mu=22',-.55,.3,.3,'chi',1.7],['da=0,toc=4,mautoc=1,mat=2,ao=26,mu=22',.7,0,-.3,'chaot',1.62]]],
 'dat':[1000,1000,.95,3.0,[['da=1,toc=13,mautoc=0,mat=3,ao=17,mu=14,lung=30',-.6,.3,.3,'co',1.72],['da=0,toc=16,mautoc=0,mat=2,mieng=1,ao=24,mu=23',.75,0,-.3,'chaot',1.62]]],
 'tranh':[1000,1000,.95,3.0,[['da=0,toc=18,mautoc=2,mat=2,mieng=3,ao=19,mauao=2,kinh=1',-.6,.2,.4,'nghi',1.7],['da=1,toc=1,mautoc=0,mat=0,mieng=1,ao=34,mauao=5',.65,.1,-.4,'chi',1.62]]],
 'thi':[1000,1000,.95,3.0,[['da=0,toc=7,mautoc=0,mat=0,ao=4,mauao=7,kinh=1',-.55,.3,.22,'nghi',1.7],['da=2,toc=0,mautoc=0,mat=0,ao=1,mu=8',.72,0,-.25,'chaot',1.72]]],
 'doi':[1400,1000,.95,3.1,[['da=0,toc=19,mautoc=1,mat=2,mieng=1,ao=8,mauao=3,mu=5',-1.65,-.1,.3,'vui:.2',1.62],['da=1,toc=17,mautoc=0,mat=1,ao=25,mu=25',-.6,.4,.12,'vui:.5',1.68],['da=2,toc=8,mautoc=0,mieng=1,ao=32,mauao=8',.6,.4,-.12,'vui:.8',1.72],['da=0,toc=2,mautoc=5,mat=1,ao=27,mu=21',1.65,-.1,-.3,'vui:.35',1.62]]],
 'gv':[1000,1000,.95,3.0,[['da=0,toc=9,mautoc=1,mat=0,ao=4,mauao=9',-.5,.3,.3,'chi',1.8],['da=1,toc=0,mautoc=0,mieng=1,ao=1',.75,0,-.4,'gio',1.55]]],
 'soan':[1000,1000,.95,3.0,[['da=0,toc=16,mautoc=1,mat=2,mieng=1,ao=4,mauao=6,lung=7',-.1,.3,-.12,'chi',1.75]]],
 'nhap':[1000,1000,.95,3.0,[['da=1,toc=18,mautoc=2,mat=2,mieng=1,ao=2,mauao=0,mu=18,thu=5',-.2,.3,.2,'chaot',1.72]]],
 'khotr':[1000,1000,.95,3.0,[['da=0,toc=14,mautoc=1,mat=0,mieng=1,ao=20,kinh=6',-.5,.3,.3,'chi',1.72],['da=2,toc=12,mautoc=0,mat=1,mieng=1,ao=6,mauao=1',.7,0,-.3,'chaot',1.78]]],
 'nha':[1000,1000,.95,3.0,[['da=1,toc=6,mautoc=2,mat=1,mieng=1,ao=19,mauao=0,mu=18',-.4,.3,.2,'chaot',1.7],['da=0,toc=4,mautoc=0,mat=2,ao=35,mauao=5,mu=3',.8,0,-.3,'vui:.3',1.6]]],
}
JS='''async([W,H,y,xa,ng])=>{const NV=L360.NV,CH=L360.CHOI,T=THREE;await NV.ready();await CH.nap([]);
 const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);
 const S=new T.Scene(),C=new T.PerspectiveCamera(24,W/H,.1,60);C.position.set(0,y+.35,xa*2.35);C.lookAt(0,y,0);
 for(const [ma,x,z,ry,dang,cao] of ng){const o={};ma.split(',').forEach(q=>{const[a,b]=q.split('=');o[a]=+b});
  const n=await CH.nhan(NV.code(NV.SLOTS.map(s=>o[s[0]]||0)),cao),[k,v]=dang.split(':'),t=+(v||0.4),d=n.d;n.g.position.set(x,0,z);n.g.rotation.y=ry;
  if(d.tranh)await d.tranh;n.dung(.6);
  if(k==='vui')n.vuiMung(t);if(k==='chay')n.chay(t);if(k==='nem')n.nem(t);if(k==='keo')n.keo(t,.6);
  if(k==='chao'){d.arms[0].rotation.set(-.15,0,-2.5);d.kt[0].rotation.set(0,0,-.35);d.head.rotation.z=-.1}
  if(k==='chaot'){d.arms[1].rotation.set(-.15,0,2.5);d.kt[1].rotation.set(0,0,.35);d.head.rotation.z=.1}
  if(k==='chi'){d.arms[1].rotation.set(-.5,0,2.15);d.kt[1].rotation.set(-.1,0,.1);d.arms[0].rotation.set(.1,0,-.74);d.kt[0].rotation.set(-.1,0,1.3)}
  if(k==='gio'){d.arms[0].rotation.set(-.1,0,-2.95);d.kt[0].rotation.set(0,0,.1)}
  if(k==='co'){d.arms[0].rotation.set(.1,0,-.74);d.kt[0].rotation.set(-.1,0,1.3)}
  if(k==='nghi'){d.arms[1].rotation.set(-.75,0,.05);d.kt[1].rotation.set(-1.9,0,-.35);d.head.rotation.set(.08,.1,.12);d.arms[0].rotation.set(-.7,0,.12);d.kt[0].rotation.set(-1.15,0,.9)}
  d.fx.forEach(f=>f(.6));NV.dua(d,.6,k==='chay'?-1.1:0,k==='vui'?.4:0);S.add(n.g)}
 if(ng.some(q=>q[4].startsWith('keo'))){const c=new T.CatmullRomCurve3([[-1.9,.62],[-1,.7],[0,.66],[1,.7],[1.9,.62]].map(([a,b])=>new T.Vector3(a,b,.42))),d=new T.Mesh(new T.TubeGeometry(c,60,.035,10),new T.MeshBasicMaterial({color:0xE9B872})),v=new T.Mesh(new T.TubeGeometry(c,60,.05,10),new T.MeshBasicMaterial({color:0x3A1D12,side:T.BackSide}));S.add(d,v);const n=new T.Mesh(new T.SphereGeometry(.1,20,14),new T.MeshBasicMaterial({color:0xE11D48}));n.position.set(0,.66,.44);n.scale.set(.8,1.2,.8);S.add(n)}
 R.render(S,C);return R.domElement.toDataURL('image/png')}'''
if __name__=='__main__':
    ten=sys.argv[1:] or list(C)
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--disable-dev-shm-usage','--enable-unsafe-swiftshader']);c=b.new_context(service_workers='block')
        c.route('**/js/config.js*',lambda r:r.fulfill(body=CFG,content_type='text/javascript'));c.route(re.compile(r'^https?://(?!localhost)'),lambda r:r.abort())
        g=c.new_page();g.on('pageerror',lambda e:print('LỖI',str(e)[:400]));g.goto('http://localhost:8391/arenachoi.html');g.wait_for_timeout(500)
        for k in ten:
            W,H,y,xa,ng=C[k];xa*=.92 if k=='keoco' else .84;ng=[[q[0],q[1]*(.6 if k=='keoco' else .72)]+q[2:] for q in ng];im=Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS,[W,H,y,xa,ng]).split(',')[1])));bb=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();im=im.crop(bb)
            f=f'{R}/assets/arena/tr-{k}.webp';im.save(f,quality=88,method=6);print(k,im.size,os.path.getsize(f)//1024,'KB',bb)
        b.close()
