#!/usr/bin/env python3
"""Hai Tò He đánh trống cái hai bên Sân trống đồng: áo tấc khăn đóng, áo tứ thân khăn mỏ quạ; 12 dáng vung dùi → assets/canh/sandau-t1.webp
  python3 tools/canh/danhtrong.py [--nhap]   (nhân vật lấy ở js/tohe của kho, hoặc TOHE=đường dẫn kho có js/tohe). Hình quay sang phải; bên trái lật gương lúc chạy."""
import asyncio, base64, os, sys
from playwright.async_api import async_playwright as P
G = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(os.path.join(G, "../..")); T = os.environ.get("TOHE") or (R if os.path.exists(R + "/js/tohe/bot.js") else "/home/claude/wt/tohe")
N, CO = 12, 190
async def main():
    async with P() as p:
        br = await p.chromium.launch(); t = await br.new_page(); t.on("pageerror", lambda e: print("LỖI", str(e)[:300])); await t.set_content("<body></body>"); await t.evaluate("window.L360={}")
        for f in ("tohe/bot", "tohe/do", "tohe/trang", "tohe/phu", "tohe/mu", "tohe/mang", "tohe/ban", "core/tohe"): await t.add_script_tag(path=f"{T}/js/{f}.js")
        kq = await t.evaluate("""async ([N, CO]) => { const TH = L360.TH, d = document.createElement('canvas'); let x, H = 0; const MA = [Object.assign(TH.doc(TH.rand('danhtrong1')), { da: 3, toc: 4, mautoc: 7, ao: 8, mu: 5, kinh: 0, lung: 0, thu: 0, hieu: 0, mat: 1 }), Object.assign(TH.doc(TH.rand('danhtrong2')), { da: 2, toc: 0, mautoc: 13, ao: 13, mu: 17, kinh: 0, lung: 0, thu: 0, hieu: 0, mat: 1 })].map((o) => TH.ma(o));
          for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { const c = await TH.canvas(MA[k], { khung: 'than', tt: 'danh', pha: i / N, co: CO * 2, bong: false, sang: { vien: '#FFD48A', huong: [-1, 0.25], troi: '#1B2F66' } });
            if (!x) { H = Math.round(c.height / 2); d.width = CO * N; d.height = H * 2; x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; }
            const v = document.createElement('canvas'); v.width = c.width; v.height = c.height; const y = v.getContext('2d'); y.drawImage(c, 0, 0); y.globalCompositeOperation = 'multiply'; const g = y.createLinearGradient(0, 0, 0, v.height); g.addColorStop(0, '#F2E6DC'); g.addColorStop(1, '#B9A9B8'); y.fillStyle = g; y.fillRect(0, 0, v.width, v.height); y.globalCompositeOperation = 'destination-in'; y.drawImage(c, 0, 0); x.drawImage(v, i * CO, k * H, CO, H); }
          const b = await new Promise((k) => d.toBlob(k, 'image/webp', 0.8)), u = new Uint8Array(await b.arrayBuffer()); let z = ''; for (let i = 0; i < u.length; i += 32768) z += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { z: btoa(z), w: d.width, h: d.height, H, chan: TH.CHAN, MA } }""", [N, CO])
        b = base64.b64decode(kq["z"]); f = "/tmp/canh/sandau-t1.webp" if "--nhap" in sys.argv else R + "/assets/canh/sandau-t1.webp"; open(f, "wb").write(b); await br.close(); print(f, kq["w"], kq["h"], "ô", CO, kq["H"], "chân", round(kq["chan"], 4), kq["MA"], f"{len(b)/1024:.0f} KB")
asyncio.run(main())
