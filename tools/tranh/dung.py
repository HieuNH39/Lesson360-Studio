#!/usr/bin/env python3
"""Dựng sáu bức tranh có sẵn của trò Lật tranh: tools/tranh/tranh.js, tranh2.js → assets/san/tranh/<tên>.webp (1200 × 800) và <tên>-n.webp (240 × 160, dùng làm ô chọn), thêm gach-n.webp.
Cần playwright và Pillow. Sửa tranh xong thì chạy lại: python3 tools/tranh/dung.py"""
import asyncio, io, os
from PIL import Image
from playwright.async_api import async_playwright
G = os.path.dirname(os.path.abspath(__file__)); RA = os.path.join(G, "../../assets/san/tranh"); TEN = ["motcot", "thaprua", "cotco", "kimtuthap", "pactenong", "truongthanh"]
async def m():
    os.makedirs(RA, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(); t = await b.new_page(viewport={"width": 1200, "height": 800}, device_scale_factor=2); t.on("pageerror", lambda e: print("LỖI", e))
        await t.set_content('<body style="margin:0"><canvas id=c width=2400 height=1600 style="width:1200px;height:800px;display:block"></canvas>')
        for f in ("tranh.js", "tranh2.js"): await t.add_script_tag(path=os.path.join(G, f))
        for k in TEN:
            await t.evaluate("k=>{const x=document.getElementById('c').getContext('2d');x.setTransform(2,0,0,2,0,0);x.clearRect(0,0,1200,800);TRANH.H_.dat(7);TRANH.P[k](x)}", k)
            im = Image.open(io.BytesIO(await t.screenshot())).convert("RGB"); im.resize((1200, 800), Image.LANCZOS).save(f"{RA}/{k}.webp", quality=84, method=6); im.resize((240, 160), Image.LANCZOS).save(f"{RA}/{k}-n.webp", quality=80, method=6); print(k, os.path.getsize(f"{RA}/{k}.webp") // 1024, "KB", os.path.getsize(f"{RA}/{k}-n.webp") // 1024, "KB")
        # ô "Để máy chọn": sáu viên gạch bông
        await t.evaluate("window.L360={San:{}}"); await t.add_script_tag(path=os.path.join(G, "../../js/san/lattranh.ve.js"))
        await t.evaluate("()=>{const x=document.getElementById('c').getContext('2d');x.setTransform(1,0,0,1,0,0);for(let i=0;i<6;i++)x.drawImage(L360.San.latVe.gach((i%3+(i/3|0))%2,800),(i%3)*800,(i/3|0)*800,800,800)}")
        Image.open(io.BytesIO(await t.screenshot())).convert("RGB").resize((240, 160), Image.LANCZOS).save(f"{RA}/gach-n.webp", quality=84, method=6)
        await b.close()
asyncio.run(m())
