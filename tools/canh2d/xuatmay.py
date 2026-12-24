import base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
js=open('/home/claude/n2/ve.js',encoding='utf8').read()
D='/home/claude/lesson360-studio/assets/choi/'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.set_content('<canvas></canvas>');g.add_script_tag(content=js)
    for i,(w,s) in enumerate([(700,3),(760,14),(620,8)]):
        r=g.evaluate("([w,s])=>{X.clearRect(0,0,W,H);may(60,160,w,s,{sang:'#ffffff',toi:'#b9cdf2',vien:'#ffffff',lx:s%2?1:-1});return cv.toDataURL('image/png')}",[w,s])
        im=Image.open(io.BytesIO(base64.b64decode(r.split(',')[1])));im=im.crop(im.getbbox());im=im.resize((420,int(im.height*420/im.width)),Image.LANCZOS);im.save(D+f'may{i+1}.webp',quality=84);print(im.size)
    b.close()
for i in range(1,6):
    Image.open(f'/home/claude/n2/leo{i}.png').save(D+f'leo{i}.webp',quality=82,method=6)
