import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
D='/home/claude/n2/';ks=sys.argv[1:]
import glob
js=open(D+'ve.js',encoding='utf8').read()+''.join(open(f,encoding='utf8').read() for f in sorted(glob.glob(D+'canh*.js')))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--disable-dev-shm-usage']);g=b.new_page();er=[];g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    g.set_content('<canvas></canvas>');g.add_script_tag(content=js)
    for k in ks:
        r=g.evaluate("k=>{X.save();X.clearRect(0,0,W,H);const t=performance.now();try{C[k]()}catch(e){return 'LOI '+e.stack}X.restore();return [cv.toDataURL('image/png'),performance.now()-t]}",k)
        if isinstance(r,str): print(k,r[:400]);continue
        im=Image.open(io.BytesIO(base64.b64decode(r[0].split(',')[1]))).convert('RGB');im.save(D+f'{k}.png');im.resize((1280,720),Image.LANCZOS).save(f'/tmp/v/n-{k}.jpg',quality=88);print(k,round(r[1]),'ms')
    b.close()
