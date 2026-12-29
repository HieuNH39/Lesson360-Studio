#!/usr/bin/env python3
"""Soi chín chủ đề trong trang Arena thật (Firebase giả lập): phòng chờ và màn câu hỏi, màn chiếu 1920×1080 và máy học sinh 390×844.
Kiểm: không thứ gì đè lên thứ gì (khong_de.py), không lỗi mã, cảnh vẽ xong, chế độ giảm chuyển động thì cảnh đứng yên.
  WT=<kho đã gộp arena, hocsinh, canh> DBP=9200 AUP=9299 [TRINHDUYET=webkit] [YEN=1] python3 tools/canh/soi.py [mã cảnh…]   ảnh → RA (mặc định /tmp/canh/soi)"""
import asyncio, io, os, sys
from PIL import Image, ImageChops
WT = os.environ["WT"]; sys.path.insert(0, WT + "/tests/arena"); sys.path.insert(0, "/home/claude/bu"); RA = os.environ.get("RA", "/tmp/canh/soi"); os.makedirs(RA, exist_ok=True)
import bo_thu
if os.environ.get("TRINHDUYET") == "webkit": bo_thu.B = "http://l360.test/Lesson360-Studio/"  # WebKit chặn trang https gọi máy chủ giả lập http
from bo_thu import *
from khong_de import JS as DE
CD = sys.argv[1:] or ["sandau", "phoden", "gatroi", "domdom", "vinhdem", "sanhe", "hoanglien", "caythan", "dentroi"]
YEN = {"reduced_motion": "reduce"} if os.environ.get("YEN") else {}; TD = os.environ.get("TRINHDUYET", "chromium"); DUOI = ("" if TD == "chromium" else "-" + TD) + ("-yen" if YEN else "")
TENMAN = "()=>{const m=document.querySelector('.man');return m&&m.dataset.ten||document.documentElement.dataset.man||''}"
CANH = "()=>{const c=[...document.querySelectorAll('.canh canvas')].filter(e=>e.offsetWidth);return c.length?c.every(e=>+getComputedStyle(e).opacity>.9):!!document.querySelector('.hs-canh,.canh')}"
VET = "()=>{const c=[...document.querySelectorAll('.canh canvas')].find(e=>e.offsetWidth);if(!c)return '';const v=document.createElement('canvas');v.width=160;v.height=90;const x=v.getContext('2d');x.drawImage(c,0,0,160,90);return [...x.getImageData(0,0,160,90).data].reduce((h,a)=>(h*31+a)|0,7)}"
async def soi(g, ten, cd):
    for _ in range(6):  # nhân vật còn đang chạy vào chỗ thì đợi đứng yên rồi mới đo
        r = await g.evaluate(DE)
        if not r["tong"]: break
        await g.wait_for_timeout(900)
    kt(f"{cd} · {ten}: không đè ({r['n']} vật)", not r["tong"], [f"{a} × {b} {s}px² {p}%" for a, b, s, p in r["loi"][:5]])
    if YEN:  # không có canvas: trang dùng ảnh tĩnh của cảnh; có canvas: hai lần đo cách 0,9 giây phải y hệt. Hai màn chờ không có đồng hồ nên so cả trang
        # Tinh thông: tiến độ lớp đổi thì cảnh vẽ lại đúng một khung (trời sáng thêm), nên đo tới khi hai lần liền nhau cùng tiến độ
        TD2 = "()=>(document.querySelector('.ti-o')||{textContent:''}).textContent"
        for _ in range(6):
            c0 = await g.evaluate(TD2); a = await g.evaluate(VET); await g.wait_for_timeout(900); b = await g.evaluate(VET)
            if await g.evaluate(TD2) == c0: break
        kt(f"{cd} · {ten}: giảm chuyển động, cảnh {'đứng yên (canvas)' if a else 'là ảnh tĩnh'}", a == b, [a, b])
        if ten.endswith("cho"):
            tu = [Image.open(io.BytesIO(await g.screenshot())).convert("L")]; await g.wait_for_timeout(1100); tu.append(Image.open(io.BytesIO(await g.screenshot())).convert("L")); h = ImageChops.difference(*tu).histogram(); doi = sum(h[9:]) / sum(h); kt(f"{cd} · {ten}: giảm chuyển động, cả trang đứng yên", doi < 0.002, f"{doi * 100:.2f}% điểm ảnh còn đổi")
    await g.screenshot(path=f"{RA}/{cd}-{ten}{DUOI}.jpg", type="jpeg", quality=88)
async def ham(M):
    await M.vao_gv(1366, 768); t = M.gv
    if YEN: await M.T.close(); M.T = await ngu_canh(M.br, 1920, 1080, **YEN); t = M.nghe(await M.T.new_page(), "giáo viên"); await t.goto(B + "arena.html"); await t.wait_for_function("window.L360 && L360.store"); await t.wait_for_timeout(600); await t.evaluate("([e,m])=>L360.store.auth.signInTeacher(e,m)", [EMAIL, MK]); await t.wait_for_timeout(600); await t.goto(B + "arena.html"); await t.wait_for_selector(".gv"); M.gv = t
    for cd in CD:
        tinh = cd in ("hoanglien", "caythan", "dentroi"); m, c = (dict(TINH[0]), {**TINH[1], "cd": cd}) if tinh else ({}, {"cd": cd, "time": 60}); ma = await tao(t, m, c)
        g = await M.chieu(ma, 1920, 1080); h = await M.hs(ma, "Nguyễn Minh Khuê", **YEN); await cho(h, "()=>['cho','gap'].includes((document.querySelector('.man')||{dataset:{}}).dataset.ten)", 15000)
        if await h.evaluate(TENMAN) == "gap": await h.click(".man .nut.chinh"); await cho(h, "()=>document.querySelector('.man').dataset.ten==='cho'", 9000)
        L = Lop(ma, 27); L.vao(); await cho(g, "()=>document.querySelectorAll('.ng[data-hs]').length===28", 12000); await cho(g, CANH, 12000); await cho(h, CANH, 12000); await g.wait_for_timeout(1500)
        await soi(g, "chieu-cho", cd); await soi(h, "may-cho", cd)
        await g.bring_to_front(); await g.click(".ch-b .nc"); await cho(g, "()=>['lam','tinh'].includes(document.documentElement.dataset.man)", 15000); await cho(h, "()=>document.querySelector('.man').dataset.ten==='hoi'", 15000); await asyncio.to_thread(L.chay, 5, .5); await g.wait_for_timeout(1300)
        await soi(g, "chieu-lam", cd); await soi(h, "may-hoi", cd); await h.set_viewport_size({"width": 1920, "height": 1080}); await h.wait_for_timeout(900); await soi(h, "may-hoi-to", cd)
        await h.context.close(); await g.close(); db(f"arena/s/{ma}/meta/status", "end", "PUT")
chay(ham)
