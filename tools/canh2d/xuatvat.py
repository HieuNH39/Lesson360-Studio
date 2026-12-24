import base64,io,sys
from playwright.sync_api import sync_playwright
from PIL import Image
D='/home/claude/n2/';js=open(D+'ve.js',encoding='utf8').read()+open(D+'vat.js',encoding='utf8').read()
O='/home/claude/lesson360-studio/assets/choi/'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.set_content('<canvas></canvas>');g.add_script_tag(content=js);S=[]
    for k in g.evaluate('Object.keys(VT)'):
        r=g.evaluate("k=>{X.save();X.clearRect(0,0,W,H);X.shadowBlur=0;try{VT[k]()}catch(e){return 'LOI '+e.stack}X.restore();return cv.toDataURL('image/png')}",k)
        if r.startswith('LOI'): print(k,r[:300]);continue
        im=Image.open(io.BytesIO(base64.b64decode(r.split(',')[1])));bb=im.getbbox();im=im.crop((bb[0],bb[1],bb[2],bb[3]));h=360;im=im.resize((max(1,int(im.width*h/im.height)),h),Image.LANCZOS);im.save(O+f'v-{k}.webp',quality=84);S.append((k,im))
    b.close()
W=sum(i.width+10 for _,i in S);n=Image.new('RGB',(W//2+200,740),'#8fc4e8');x=y=0
for k,i in S:
    if x+i.width>n.width: x=0;y+=370
    n.paste(i,(x,y),i);x+=i.width+10
n.save('/tmp/v/vat.jpg',quality=88);print(len(S),n.size)
