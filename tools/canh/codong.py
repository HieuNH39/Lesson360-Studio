#!/usr/bin/env python3
"""Cổ động viên Tò He hai bên Sân trống đồng: 8 bạn × 10 dáng (đu đưa que sáng), nhuộm theo ánh đèn từng bên → assets/canh/sandau-t1.webp
  python3 tools/canh/codong.py [--nhap]   (nhân vật lấy ở js/tohe của kho, hoặc TOHE=đường dẫn kho có js/tohe)"""
import asyncio, base64, os, sys
from playwright.async_api import async_playwright as P
G = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(os.path.join(G, "../..")); T = os.environ.get("TOHE") or (R if os.path.exists(R + "/js/tohe/bot.js") else "/home/claude/wt/tohe")
N, CO = 10, 132
async def main():
    async with P() as p:
        br = await p.chromium.launch(); t = await br.new_page(); t.on("pageerror", lambda e: print("LỖI", str(e)[:300])); await t.set_content("<body></body>"); await t.evaluate("window.L360={}")
        for f in ("tohe/bot", "tohe/do", "tohe/trang", "tohe/phu", "tohe/mu", "tohe/mang", "tohe/ban", "core/tohe"): await t.add_script_tag(path=f"{T}/js/{f}.js")
        kq = await t.evaluate("""async ([N, CO]) => { const TH = L360.TH, d = document.createElement('canvas'); let x, H = 0; const tay = [];
          for (let k = 0; k < 8; k++) { const trai = k < 4, ma = TH.rand('codong' + [3, 12, 71, 21, 33, 47, 52, 90][k]);
            for (let i = 0; i < N; i++) { const pha = ((i / (N - 1)) * 0.5 - 0.25 + 1) % 1; // từ nghiêng trái sang nghiêng phải
              const c = await TH.canvas(ma, { khung: 'than', tt: 'covu', pha, co: CO * 2, bong: false, sang: { vien: trai ? '#FFC79A' : '#B4F0FF', huong: [trai ? 1 : -1, -0.5], troi: trai ? '#7A2436' : '#1C3478' } });
              if (!x) { H = Math.round(c.height / 2); d.width = CO * N; d.height = H * 8; x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; }
              if (!k) { const q = TH.tay(ma, { tt: 'covu', pha }); tay.push(q); }
              const v = document.createElement('canvas'); v.width = c.width; v.height = c.height; const y = v.getContext('2d'); y.drawImage(c, 0, 0);
              y.globalCompositeOperation = 'color'; y.globalAlpha = 0.28; y.fillStyle = trai ? '#D8502E' : '#2E6FC4'; y.fillRect(0, 0, v.width, v.height);
              y.globalCompositeOperation = 'multiply'; y.globalAlpha = 0.86; const g = y.createLinearGradient(0, 0, 0, v.height); g.addColorStop(0, trai ? '#FFC2A8' : '#B4D2FA'); g.addColorStop(1, trai ? '#A84A4C' : '#4E66B8'); y.fillStyle = g; y.fillRect(0, 0, v.width, v.height);
              y.globalCompositeOperation = 'destination-in'; y.globalAlpha = 1; y.drawImage(c, 0, 0); x.drawImage(v, i * CO, k * H, CO, H); } }
          const b = await new Promise((k) => d.toBlob(k, 'image/webp', 0.76)), u = new Uint8Array(await b.arrayBuffer()); let z = ''; for (let i = 0; i < u.length; i += 32768) z += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { z: btoa(z), w: d.width, h: d.height, H, chan: TH.CHAN, tay } }""", [N, CO])
        b = base64.b64decode(kq["z"]); f = "/tmp/canh/sandau-t1.webp" if "--nhap" in sys.argv else R + "/assets/canh/sandau-t1.webp"; open(f, "wb").write(b); print(f, kq["w"], kq["h"], "ô", CO, kq["H"], "chân", kq["chan"], f"{len(b)/1024:.0f} KB"); print(str(kq["tay"])[:900]); await br.close()
asyncio.run(main())
