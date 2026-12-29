#!/usr/bin/env python3
"""Chụp cảnh đang chạy để tự xem, và đo nhịp khung hình.
  python3 tools/canh/chup.py <mã> [--co 1600x900,390x844] [--p 0,0.5,1] [--t 12] [--ng 0|28|40] [--do] [--vai chieu] [--ra thư mục]
--ng: đặt n hình nhân giả lên đường (khu tinh) hoặc chỗ đứng phòng chờ để soi chỗ đứng · --do: đo khung/giây"""
import argparse, asyncio, os, sys
from playwright.async_api import async_playwright as P
G = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(G, "../..")
a = argparse.ArgumentParser(); a.add_argument("ma"); a.add_argument("--co", default="1600x900"); a.add_argument("--p", default="0"); a.add_argument("--t", default="12"); a.add_argument("--ng", type=int, default=0); a.add_argument("--do", action="store_true"); a.add_argument("--vai", default="chieu"); a.add_argument("--ra", default="/tmp/canh"); a.add_argument("--ten", default=""); a.add_argument("--tile", type=float, default=1); a.add_argument("--q", type=int, default=88); a.add_argument("--khonghat", action="store_true"); a.add_argument("--duong", type=int, default=1, help="0: không vẽ nét đứt đường lên"); a.add_argument("--cau", action="store_true", help="đặt câu hỏi mẫu lên cảnh để xem chữ và bảng màu"); a = a.parse_args()
MT = {"js": "text/javascript", "webp": "image/webp", "css": "text/css", "woff2": "font/woff2"}
NGUOI = r"""([n,id,doc,lop])=>{const C=L360.Canh,tinh=C.get(id).khu==='tinh',D=tinh?C.duong(id,doc):null,m=['#E4603F','#3B8EA5','#E9B44C','#6A9A4B','#C9738A','#7C6BB0'],L=[];
 if(tinh)for(let i=0;i<n;i++){const p=[0,0.04,0.09,0.13,0.17,0.21,0.25,0.29,0.33,0.36,0.4,0.43,0.46,0.5,0.54,0.58,0.62,0.66,0.7,0.75,0.8,0.86,0.92,1][i%24]+(i>=24?0.018:0);L.push(D.vt(Math.min(1,p)))}else L.push(...C.cho(id,n,doc));
 L.sort((a,b)=>a.y-b.y).forEach((q,i)=>{const e=document.createElement('div'),k=tinh?q.k:q.cao/86;e.style.cssText=`position:absolute;left:${q.x}px;top:${q.y}px;width:0;height:0`;e.innerHTML=`<svg width="${70*k}" height="${84*k}" viewBox="0 0 70 84" style="position:absolute;left:${-35*k}px;top:${-82*k}px;overflow:visible"><ellipse cx="35" cy="82" rx="22" ry="4" fill="rgba(0,0,0,.28)"/><rect x="21" y="66" width="10" height="16" rx="5" fill="#2A2530"/><rect x="39" y="66" width="10" height="16" rx="5" fill="#2A2530"/><path d="M35 6C10 8 9 34 12 54c2 14 12 18 23 18s21-4 23-18C61 34 60 8 35 6z" fill="${m[i%6]}"/><path d="M35 8c-6-4-3-9 2-8 5 2 4 8-2 8" fill="${m[(i+2)%6]}"/><circle cx="26" cy="32" r="4.5" fill="#1B1720"/><circle cx="44" cy="32" r="4.5" fill="#1B1720"/><path d="M29 42q6 6 12 0" stroke="#1B1720" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;lop.append(e)})}"""
CAU = r"""(id)=>{const c=L360.Canh.get(id),m=c.mau,w=innerWidth,doc=innerHeight>w,e=document.createElement('div'),f=doc?17:23;e.style.cssText=`position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:${doc?12:18}px;padding:${doc?16:60}px;font:600 ${f}px/1.4 'Be Vietnam Pro',system-ui;color:${m.chu};box-sizing:border-box`;
 const o=(b,t,x='')=>`<div style="background:${b};border-radius:16px;padding:${doc?14:18}px ${doc?16:22}px;display:flex;align-items:center;gap:12px;box-shadow:0 6px 22px rgba(0,0,0,.22);${x}"><b style="width:1.7em;height:1.7em;flex:none;display:grid;place-items:center;border-radius:9px;background:${m.toi?'rgba(255,255,255,.14)':'rgba(0,0,0,.09)'}">${t[0]}</b>${t.slice(2)}</div>`;
 e.innerHTML=`<div style="width:100%;max-width:980px;background:${m.phien};border-radius:20px;padding:${doc?20:30}px;text-align:center;font-size:${doc?21:31}px;font-weight:700;box-sizing:border-box;box-shadow:0 10px 34px rgba(0,0,0,.3)"><small style="display:block;font-size:.58em;font-weight:600;color:${m.chu2};margin-bottom:6px">Câu 4 trên 10 · <span style="color:${m.dungS}">3 đúng</span> · <span style="color:${m.saiS}">1 sai</span></small>Vì sao nhà Trần <b>không</b> đánh ngay khi quân địch vừa tràn vào nước ta?</div><div style="width:100%;max-width:980px;display:grid;grid-template-columns:${doc?'1fr':'1fr 1fr'};gap:${doc?10:16}px">${o(m.o[0],'A Vì muốn tránh thế mạnh lúc đầu')}${o(m.o[1],'B Vì chưa có vũ khí')}${o(m.o[2],'C Vì chờ viện binh nước ngoài')}${o(m.o[3],'D Vì đang mùa nước nổi')}</div><div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">${o(m.dung,'✓ Đúng rồi')}${o(m.sai,'✕ Chưa đúng')}<div style="background:${m.nhan};color:${m.chuNhan};border-radius:16px;padding:${doc?14:18}px 28px;font-weight:700">Câu tiếp</div></div>`;document.body.append(e)}"""
async def main():
    os.makedirs(a.ra, exist_ok=True)
    async with P() as p:
        br = await p.chromium.launch(); ds = []
        for co in a.co.split(","):
            w, h = map(int, co.split("x")); c = await br.new_context(viewport={"width": w, "height": h}, device_scale_factor=a.tile); t = await c.new_page(); t.on("pageerror", lambda e: print("LỖI", str(e)[:500])); t.on("console", lambda m: m.type in ("error", "warning") and print("  !", m.text[:300]))
            async def pv(r):
                u = r.request.url.split("canh.test/")[1].split("?")[0]
                if u == "": return await r.fulfill(content_type="text/html", body='<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000"><div id="san" style="position:absolute;inset:0;overflow:hidden"></div></body>')
                f = os.path.join(R, u)
                if not os.path.isfile(f): return await r.fulfill(status=404, body="")
                await r.fulfill(path=f, headers={"Content-Type": MT.get(f.rsplit(".", 1)[-1], "application/octet-stream"), "Access-Control-Allow-Origin": "*"})
            await t.route("https://canh.test/**", pv); await t.goto("https://canh.test/"); await t.add_script_tag(url="https://canh.test/js/core/canh.js"); await t.add_style_tag(content="".join("@font-face{font-family:'Be Vietnam Pro';font-weight:%d;src:url(https://canh.test/assets/fonts/be-vietnam-pro-%d-normal.woff2)}" % (w2, w2) for w2 in (400, 600, 700, 800))); await t.evaluate("Promise.all([400,600,700,800].map(w=>document.fonts.load(w+' 20px \"Be Vietnam Pro\"','Ệ')))")
            await t.evaluate("async([id,vai,hat,duong])=>{window.X=L360.Canh.dung(document.getElementById('san'),id,{vai,hat,duong:!!duong&&vai==='chieu'});await X.san;await new Promise(r=>setTimeout(r,600))}", [a.ma, a.vai, not a.khonghat, a.duong])
            def cpu():  # tổng thời gian xử lí (ms) của mọi tiến trình con: không phụ thuộc máy đang bận
                ds2, cha = {}, {}
                for q in os.listdir("/proc"):
                    if q.isdigit():
                        try: f2 = open(f"/proc/{q}/stat").read().rsplit(")", 1)[1].split(); cha[int(q)] = int(f2[1]); ds2[int(q)] = int(f2[11]) + int(f2[12])
                        except OSError: pass
                goc, con = os.getpid(), 0
                for q in ds2:
                    r2 = q
                    while r2 and r2 != goc: r2 = cha.get(r2, 0)
                    con += ds2[q] if r2 == goc else 0
                return con * 1000 / os.sysconf("SC_CLK_TCK")
            if a.do:
                c0 = cpu()
                r = await t.evaluate("async()=>{let n=0,t0=performance.now(),m=0,l=t0;await new Promise(k=>{const f=(q)=>{n++;m=Math.max(m,q-l);l=q;q-t0<4000?requestAnimationFrame(f):k()};requestAnimationFrame(f)});return {fps:+(n/(performance.now()-t0)*1000).toFixed(1),chat:X.S.chat,canvas:[X.S.w,X.S.h],n}}"); r["cpu_ms_moi_khung"] = round((cpu() - c0) / max(1, r.pop("n")), 1); print(co, a.vai, r)
            if a.ng: await t.evaluate("([n,id])=>(%s)([n,id,X.S.doc,X.lop])" % NGUOI, [a.ng, a.ma])
            if a.cau: await t.evaluate("(id)=>(%s)(id)" % CAU, a.ma); await t.wait_for_timeout(150)
            for pp in a.p.split(","):
                await t.evaluate("([p,t])=>{X.ngung(true);X.nhan(p);X.ve(t)}", [float(pp), float(a.t)]); await t.wait_for_timeout(120)
                f = f"{a.ra}/{a.ten or a.ma}-{co}-p{pp}.jpg"; await t.screenshot(path=f, type="jpeg", quality=a.q); ds.append(f)
            await c.close()
        await br.close(); print("\n".join(ds))
asyncio.run(main())
