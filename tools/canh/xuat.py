#!/usr/bin/env python3
"""Vẽ các lớp tĩnh của cảnh Arena thành webp.
  python3 tools/canh/xuat.py <mã cảnh> [--nhap 0.5] [--huong ngang|doc] [--lop tên,tên] [--ra thư mục]
Mỗi tệp tools/canh/<mã>.js đặt CANH.<mã> = async (K) => ({ tên: canvas | {c: canvas, q: chất lượng} }), K = {doc, W, H, s, muc}.
Bản nháp ghi vào thư mục --ra (mặc định /tmp/canh), bản thật ghi vào assets/canh/<mã>-<tên>.webp."""
import argparse, asyncio, base64, os, sys, time
from playwright.async_api import async_playwright as P
G = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(G, "../..")
THREE = os.environ.get("THREE", "/home/claude/three/node_modules/three")
a = argparse.ArgumentParser(); a.add_argument("ma"); a.add_argument("--nhap", type=float, default=0); a.add_argument("--huong", default="ngang,doc"); a.add_argument("--lop", default=""); a.add_argument("--ra", default="/tmp/canh"); a = a.parse_args()
async def main():
    os.makedirs(a.ra, exist_ok=True)
    async with P() as p:
        br = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]); t = await br.new_page()
        t.on("console", lambda m: print("  ·", m.text[:400])); t.on("pageerror", lambda e: print("LỖI", str(e)[:800]))
        async def pv(r):
            u = r.request.url.split("canh.test/")[1].split("?")[0]; f = os.path.join(THREE, u[6:]) if u.startswith("three/") else os.path.join(G, u) if u.startswith("ve/") is False else os.path.join(G, u[3:])
            if u == "": return await r.fulfill(content_type="text/html", body='<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><body></body>')
            if u.startswith("fonts/"): f = os.path.join(R, "assets", u)
            if not os.path.isfile(f): return await r.fulfill(status=404, body="")
            await r.fulfill(path=f, headers={"Content-Type": "text/javascript" if f.endswith(".js") else "font/woff2"})
        await t.route("https://canh.test/**", pv); await t.goto("https://canh.test/")
        for w, f in ((400, "be-vietnam-pro-400-normal"), (700, "be-vietnam-pro-700-normal"), (800, "be-vietnam-pro-800-normal")):
            await t.evaluate("([w,f])=>{const x=new FontFace('Be Vietnam Pro',`url(/fonts/${f}.woff2)`,{weight:w});document.fonts.add(x);return x.load().then(()=>1)}", [w, f])
        await t.add_script_tag(url="https://canh.test/ve.js"); await t.add_script_tag(url="https://canh.test/phang.js"); await t.evaluate("window.CANH={}")
        await t.add_script_tag(url=f"https://canh.test/{a.ma}.js", type="module" if "import " in open(os.path.join(G, a.ma + ".js"), encoding="utf8").read()[:3000] else "text/javascript")
        await t.wait_for_function(f"!!CANH['{a.ma}']", timeout=20000)
        tong = 0
        for h in a.huong.split(","):
            t0 = time.time(); ra = 1.0 if h == "ngang" else 0.85; s = ra * (a.nhap or 1.4)  # vẽ to hơn 1,4 lần rồi thu lại cho mép mịn
            ds = await t.evaluate("""async ([ma,doc,s,lop,nhap])=>{const K={doc,W:doc?900:1600,H:doc?1600:900,s,muc:lop?lop.split(','):null,nhap};const r=await CANH[ma](K);const o=[];for(const [ten,v] of Object.entries(r)){if(!v)continue;let c=v.c||v;const q=v.q||.8;if(!nhap&&(v.thu||(Math.abs(c.width-K.W*s)<3&&Math.abs(c.height-K.H*s)<3))){const to=v.to||(doc?.85:1),d=document.createElement('canvas');d.width=Math.round(c.width/s*to);d.height=Math.round(c.height/s*to);const y=d.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,0,0,d.width,d.height);c=d}const b=await new Promise(k=>c.toBlob(k,'image/webp',q));const u=new Uint8Array(await b.arrayBuffer());let z='';for(let i=0;i<u.length;i+=32768)z+=String.fromCharCode.apply(null,u.subarray(i,i+32768));o.push([ten,c.width,c.height,btoa(z)])}return o}""", [a.ma, h == "doc", s, a.lop, a.nhap])
            for ten, w, hh, b in ds:
                b = base64.b64decode(b); f = os.path.join(a.ra if a.nhap else os.path.join(R, "assets/canh"), f"{a.ma}-{ten}.webp"); open(f, "wb").write(b); tong += len(b); print(f"{h} {ten} {w}×{hh} {len(b)/1024:.0f} KB")
            print(f"  {time.time()-t0:.1f}s")
        print(f"tổng {tong/1024:.0f} KB"); await br.close()
asyncio.run(main())
