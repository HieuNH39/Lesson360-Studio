"""Nhạc nền 360° Arena: 10 bản tự soạn (Giáng sinh dùng "Jingle Bells", 1857, đã hết bản quyền).
Giai điệu viết bằng bậc của âm giai, phối bằng bộ tiếng FluidR3 GM (giấy phép MIT) qua FluidSynth, thêm bộ tổng hợp điện tử riêng.
Chạy: python3 soan.py <thư mục ra> [chủ đề…]   (cần: fluidsynth, fluid-soundfont-gm, ffmpeg, pip mido numpy scipy)"""
import sys,os,re,subprocess,tempfile,json,math
import warnings; warnings.filterwarnings('ignore')
import numpy as np, mido
from scipy import signal
from scipy.io import wavfile
SR=44100; SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
SC={'tr':[0,2,4,5,7,9,11],'th':[0,2,3,5,7,8,10],'hj':[0,1,4,5,7,8,10]}
def bac(t,key,sc):
    m=re.match(r"([#b]?)(\d)(['’,]*)$",t); a,d,o=m.groups(); return key+sc[int(d)-1]+(1 if a=='#' else -1 if a=='b' else 0)+12*(o.count("'")-o.count(','))
def gd(ds,key,sc):
    """Giai điệu: mỗi phần tử một ô nhịp, 'bậc:độ dài(1/16)'. → [(bước, cao độ, dài)]"""
    r=[]
    for i,b in enumerate(ds):
        t=0
        for w in b.split():
            n,l=w.split(':'); l=int(l)
            if n!='.': r.append((i*16+t,bac(n,key,sc),l))
            t+=l
        assert t==16,(i,b,t)
    return r
CT={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'m7':[0,3,7,10],'M7':[0,4,7,11],'9':[0,4,7,14],'s':[0,5,7],'5':[0,7,12]}
NN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def ha(c):
    m=re.match(r'([A-G])([#b]?)(.*)$',c); r=NN[m[1]]+(1 if m[2]=='#' else -1 if m[2]=='b' else 0); return r%12,CT[m[3]]
def the(c,lo=55):
    """Hợp âm đặt quanh lo để các hợp âm nối nhau êm."""
    r,iv=ha(c); return sorted({lo+((r+i-lo)%12) for i in iv})
class Bai:
    def __init__(s,ten,bpm,o,swing=0,hat=7): s.ten=ten; s.bpm=bpm; s.o=o; s.N=o*16; s.sw=swing; s.P={}; s.R=np.random.default_rng(hat); s.q=60/bpm/4; s.L=s.N*s.q
    def phan(s,k,prog=0,drum=False,**mix): s.P[k]=dict(prog=prog,drum=drum,n=[],mix=mix); return s.P[k]['n']
    def tg(s,b): return (b+(s.sw if int(b)%2==1 else 0))*s.q
    def them(s,k,b,p,l,v=90,lech=.006): s.P[k]['n'].append((max(0,s.tg(b)+s.R.normal(0,lech)),p,max(.03,l*s.q),int(np.clip(v+s.R.normal(0,4),8,127))))
def ve_midi(b,k,lap=2):
    P=b.P[k]; mf=mido.MidiFile(ticks_per_beat=960); tr=mido.MidiTrack(); mf.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=500000)); ch=9 if P['drum'] else 0
    ev=[(0,0,mido.Message('program_change',channel=ch,program=P['prog'])),(0,0,mido.Message('control_change',channel=ch,control=101,value=0)),(0,0,mido.Message('control_change',channel=ch,control=100,value=0)),(0,0,mido.Message('control_change',channel=ch,control=6,value=4))]
    luyen=P['mix'].get('luyen',0)
    for z in range(lap):
        for t,p,l,v in P['n']:
            t0=int((t+z*b.L)*1920); t1=int((t+z*b.L+l)*1920)
            if luyen and l>.28: # luyến lên nốt dài
                for j in range(7): ev.append((t0+j*22,1,mido.Message('pitchwheel',channel=ch,pitch=int(-8191*luyen/4*(1-j/6)**1.5))))
            ev+=[(t0,2,mido.Message('note_on',channel=ch,note=int(p),velocity=v)),(t1,0,mido.Message('note_off',channel=ch,note=int(p),velocity=0))]
    ev.append((int((lap*b.L)*1920),3,mido.Message('control_change',channel=ch,control=64,value=0))); ev.sort(key=lambda e:(e[0],e[1])); c=0
    for t,_,m in ev: m.time=t-c; c=t; tr.append(m)
    return mf
def fluid(b,k):
    d=tempfile.mkdtemp(); mid=f'{d}/a.mid'; wav=f'{d}/a.wav'; ve_midi(b,k).save(mid)
    subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','0.8','-r',str(SR),'-O','float','-T','wav','-F',wav,SF,mid],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    r,a=wavfile.read(wav); a=a.astype(np.float32); a=a if np.abs(a).max()<4 else a/32768.; n=int(2*b.L*SR)+SR*3; a=np.pad(a,((0,max(0,n-len(a))),(0,0)))[:n]; subprocess.run(['rm','-r',d]); return a
# ---- Bộ tổng hợp điện tử (cho Trạm không gian, Thành phố neon) ----
def saw(f,n,ph=0): t=(np.arange(n)*f/SR+ph)%1; dt=f/SR; y=2*t-1; i=t<dt; y[i]-=2*(t[i]/dt)-(t[i]/dt)**2-1; j=t>1-dt; u=(t[j]-1)/dt; y[j]-=u*u+2*u+1; return y
def loc(y,fc,ty='low',o=2): return signal.sosfilt(signal.butter(o,np.clip(fc,20,SR*.45),ty,fs=SR,output='sos'),y,axis=0)
def loc_dong(y,f0,f1,tau,res=.9):
    """Lọc thông thấp trạng thái, tần số cắt tắt dần f0→f1."""
    n=len(y); out=np.zeros_like(y); k=512; z=None
    for i in range(0,n,k):
        fc=f1+(f0-f1)*math.exp(-i/SR/tau); b,a=signal.iirfilter(2,fc,btype='low',ftype='cheby1',rp=2.2*res,fs=SR); z=signal.lfilter_zi(b,a)*0 if z is None else z; out[i:i+k],z=signal.lfilter(b,a,y[i:i+k],zi=z)
    return out
def adsr(n,a,d,s,r,l): t=np.arange(n)/SR; e=np.where(t<a,t/a,s+(1-s)*np.exp(-(t-a)/d)); return e*np.where(t>l,np.exp(-(t-l)/r),1)
def syn(b,k):
    P=b.P[k]; kd=P['mix']['syn']; N=int(2*b.L*SR)+SR*3; out=np.zeros((N,2),np.float32); nho={}
    for t,p,l,v in P['n']:
        key=(p,round(l,2))
        if key not in nho:
            f=440*2**((p-69)/12); R=np.random.default_rng(int(p*7+l*100)); n=int((l+{'pad':.7,'sieu':.35,'gay':.5,'chi':.5,'bas':.12,'sub':.1}[kd])*SR)
            if kd in('sieu','pad'):
                L=sum(saw(f*2**(d/1200),n,R.random()) for d in(-17,-9,-3,5,12)); Q=sum(saw(f*2**(d/1200),n,R.random()) for d in(-12,-5,3,9,17)); y=np.stack([L,Q],1)*.16; e=adsr(n,.012 if kd=='sieu' else .25,.35,.75,.1 if kd=='sieu' else .3,l); y=loc(y,3800 if kd=='sieu' else 1500)*e[:,None]
            elif kd=='gay': y=saw(f,n,.1)+saw(f*1.004,n,.6); y=loc_dong(y,min(9000,f*14),f*1.5+200,.07)*adsr(n,.002,.13,.12,.09,l)*.36; y=np.stack([y,y],1)
            elif kd=='chi':
                tt=np.arange(n)/SR; vi=1+.006*np.sin(2*np.pi*5.6*tt)*np.clip((tt-.15)*5,0,1); ph=np.cumsum(f*vi)/SR; sq=np.tanh(3*np.sin(2*np.pi*ph))*.55+.5*saw(f*1.003,n,.3)+.18*np.sin(2*np.pi*2*ph); y=loc(sq,3600)*adsr(n,.008,.3,.7,.12,l)*.42; y=np.stack([y,y],1)
            elif kd=='bas': tt=np.arange(n)/SR; y=saw(f,n)+.8*np.sign(np.sin(2*np.pi*f*tt))*.6; y=loc_dong(y,1700,240,.09)+.7*np.sin(2*np.pi*f*tt); y=np.tanh(1.3*y)*adsr(n,.003,.22,.55,.035,l)*.5; y=np.stack([y,y],1)
            else: tt=np.arange(n)/SR; y=np.sin(2*np.pi*f*tt)*adsr(n,.004,.5,.8,.04,l)*.7; y=np.stack([y,y],1)
            nho[key]=y.astype(np.float32)
        y=nho[key]*(v/100)**1.3
        for z in range(2): i=int((t+z*b.L)*SR); m=min(len(y),N-i); out[i:i+m]+=y[:m]
    return out
def kick_dt(): n=int(.42*SR); t=np.arange(n)/SR; f=48+150*np.exp(-t/.028); return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.13)+.25*np.exp(-t/.004)*np.random.default_rng(1).normal(0,1,n))
def vo_dt(kind):
    n=int(.4*SR); t=np.arange(n)/SR; w=np.random.default_rng(3).normal(0,1,n)
    if kind=='vo': e=sum(np.exp(-np.clip(t-d,0,9)/.009)*(t>=d) for d in(0,.011,.021))+np.exp(-np.clip(t-.03,0,9)/.09)*(t>=.03); return loc(w*e,(900,5200),'band')*.8
    if kind=='tr': return (loc(w,(1400,9000),'band')*np.exp(-t/.085)*.7+np.sin(2*np.pi*(185+70*np.exp(-t/.02))*t)*np.exp(-t/.06)*.75)
    return loc(w,7500,'high')*np.exp(-t/{'hd':.028,'hm':.13}[kind])*.6
def trong_dt(b,k):
    N=int(2*b.L*SR)+SR*3; out=np.zeros(N,np.float32); K={36:kick_dt(),39:vo_dt('vo'),38:vo_dt('tr'),42:vo_dt('hd'),46:vo_dt('hm')}
    for t,p,l,v in b.P[k]['n']:
        for z in range(2): y=K[p]*(v/100)**1.4; i=int((t+z*b.L)*SR); m=min(len(y),N-i); out[i:i+m]+=y[:m]
    return np.stack([out,out],1)
# ---- Trộn ----
def vang(y,dai=1.5,sang=5200,tre=.018):
    n=int(dai*SR); R=np.random.default_rng(5); t=np.arange(n)/SR; ir=R.normal(0,1,(n,2))*np.exp(-t/(dai/5.2))[:,None]; ir=loc(ir,sang); ir=loc(ir,240,'high'); ir/=np.sqrt((ir**2).sum(0)); d=int(tre*SR); r=np.stack([signal.oaconvolve(y[:,c],ir[:,c])[:len(y)] for c in(0,1)],1); return np.pad(r,((d,0),(0,0)))[:len(y)]
def tre_nhip(y,b,buoc=3,fb=.38,lan=4):
    o=np.zeros_like(y); g=.5; d=int(buoc*b.q*SR)
    for i in range(1,lan+1): s=np.zeros_like(y); s[i*d:]=y[:-i*d]*g; o+=loc(s[:,::-1] if i%2 else s,3000); g*=fb/.5 if i==1 else fb
    return o
def bom(b,k,sau=.55,ha_=.16):
    """Độ lớn hạ xuống theo từng tiếng trống trầm (nén theo trống)."""
    N=int(2*b.L*SR)+SR*3; g=np.ones(N,np.float32); n=int(ha_*2.2*SR); c=1-sau*np.exp(-np.arange(n)/SR/ha_*1.6)
    for t,p,l,v in b.P[k]['n']:
        if p in(35,36):
            for z in range(2): i=int((t+z*b.L)*SR); m=min(n,N-i); g[i:i+m]=np.minimum(g[i:i+m],c[:m])
    return g[:,None]
def tron(b,trong='trong',vg=1.5,chinh=()):
    mix=None; send=None
    for k,P in b.P.items():
        if not P['n']: continue
        m=P['mix']; y=trong_dt(b,k) if m.get('syn')=='trong' else syn(b,k) if m.get('syn') else fluid(b,k)
        if m.get('hp'): y=loc(y,m['hp'],'high')
        if m.get('lp'): y=loc(y,m['lp'])
        r=np.sqrt((y**2).mean()*1.0)+1e-9; y=y/r*.05*m.get('g',1.)*(1.38 if k in chinh else .86 if k=='bas' else 1)          # đưa mọi phần về cùng mức rồi mới chỉnh
        if m.get('tre'): y=y+tre_nhip(y,b)*m['tre']
        if m.get('bom') and trong in b.P: y=y*bom(b,trong,m['bom'])
        p=m.get('pan',0); y=y*np.array([math.cos((p+1)*math.pi/4),math.sin((p+1)*math.pi/4)])*1.414
        mix=y if mix is None else mix+y; s=y*m.get('v',.15); send=s if send is None else send+s
    mix=mix+vang(send,vg)*1.0
    i0=int(round(b.L*SR)); d=int(.5*SR); y=mix[i0-d:2*i0]
    # nén nhẹ toàn bài, giới hạn mềm
    e=np.abs(y).max(1); e=signal.lfilter([1-math.exp(-1/(.12*SR))],[1,-math.exp(-1/(.12*SR))],e); th=np.percentile(e,60); g=np.where(e>th,(e/th)**-.35,1); y=y*g[:,None]; y=loc(y,32,'high')
    # nối vòng: 40 ms cuối hoà dần sang đúng đoạn đứng trước điểm đầu, rồi kéo dài hai đầu tệp theo chu kì
    n=int(.04*SR); w=np.linspace(0,1,n)[:,None]; v=y[d:].copy(); v[-n:]=v[-n:]*(1-w)+y[d-n:d]*w
    return np.concatenate([v[-int(.25*SR):],v,v[:int(.35*SR)]])
def do_lon(y):
    a=signal.lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],y,axis=0); a=signal.lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],a,axis=0); n=int(.4*SR); e=np.array([(a[i:i+n]**2).mean(0).sum() for i in range(0,len(a)-n,n//2)]); l=-.691+10*np.log10(e+1e-12); e=e[l>-70]; l=l[l>-70]; m=-.691+10*np.log10(e.mean()); return -.691+10*np.log10(e[l>m-10].mean())
def xuat(b,y,ra):
    y=y*10**((-16.5-do_lon(y))/20); y=np.where(np.abs(y)>.6,np.sign(y)*(.6+.32*np.tanh((np.abs(y)-.6)/.32)),y); L=do_lon(y); w=tempfile.mktemp('.wav'); wavfile.write(w,SR,(y*32767).astype(np.int16)); f=f'{ra}/{b.ten}.mp3'; subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-c:a','libmp3lame','-b:a','112k',f],check=True); os.remove(w)
    print(f'{b.ten:9} {b.bpm:4} nhịp/phút  vòng {b.L:6.3f} s  {L:5.1f} LUFS  đỉnh {np.abs(y).max():.2f}  {os.path.getsize(f)//1024} KB'); return round(b.L,5)
# ---- Công cụ phối ----
V={'X':118,'x':96,'o':70,'.':0,'-':46}
def go(b,k,pat,o0,o1,hu=1.):
    """pat: {nốt trống: 'x...'}; chuỗi 16 hoặc 32 bước, lặp từ ô o0 tới o1."""
    for p,s in pat.items():
        s=s.replace(' ','')
        for i in range(o0*16,o1*16):
            c=V[s[i%len(s)]]
            if c: b.them(k,i,p,2,c*hu,.003)
def dan(b,k,m,o0,v=92,cao=0,hoi=.93):
    for t,p,l in m: b.them(k,o0*16+t,p+cao,l*hoi,v+(8 if t%16==0 else 0)-(6 if t%4 else 0))
def be(m,quang,giai): # bè hai thấp hơn theo bậc của âm giai
    r=[]
    for t,p,l in m:
        ds=[x for o in range(-12,140,12) for x in [o+i for i in giai]]; j=min(range(len(ds)),key=lambda a:abs(ds[a]-p)); r.append((t,ds[j-quang],l))
    return r
def dem(b,k,hs,o0,nhip,lo=55,v=74,l=2.5): # hợp âm chặt theo nhịp
    s=nhip.replace(' ','')
    for i,c in enumerate(hs):
        for j,x in enumerate(s):
            if V[x]:
                for p in the(c,lo): b.them(k,(o0+i)*16+j,p,l,v*V[x]/96)
def rai(b,k,hs,o0,mau,lo=55,v=74,l=3,buoc=2): # rải: mẫu chỉ số nốt trong hợp âm
    for i,c in enumerate(hs):
        n=the(c,lo); n=n+[x+12 for x in n]+[x+24 for x in n]
        for j,x in enumerate(mau): 
            if x is not None: b.them(k,(o0+i)*16+j*buoc,n[x],l,v+(8 if j%4==0 else 0))
def tram(b,k,hs,o0,mau,lo=36,v=96): # bè trầm: [(bước, quãng: 0 gốc, 5 bậc năm, 8 quãng tám, dài)]
    for i,c in enumerate(hs):
        r,iv=ha(c); g=lo+((r-lo)%12)
        for s,q,l in mau: b.them(k,(o0+i)*16+s,g+{0:0,5:7,8:12,3:iv[1],-5:-5}[q],l*.9,v)
def nen(b,k,hs,o0,lo=55,v=62):
    for i,c in enumerate(hs):
        for p in the(c,lo): b.them(k,(o0+i)*16,p,15.6,v,.002)
