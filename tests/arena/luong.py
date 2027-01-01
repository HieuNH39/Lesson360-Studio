"""Các luồng chính của 360° Arena, chạy bằng máy thật (trang giáo viên, màn chiếu, máy học sinh) cùng học sinh ảo.
  WT=… DBP=9200 AUP=9299 python3 tests/arena/luong.py [nhip dan tinh thi the nha dong]   (bỏ trống: chạy hết)
  nhip  mở phòng từ giao diện, em tự làm, tải lại và mất mạng giữa chừng, vinh danh, tổng kết, chữa bài, giao lại câu sai
  dan   thầy cô dẫn từng câu: hai trang giáo viên cùng mở, tải lại giữa câu
  tinh  làm lại tới khi đúng, câu sai quay lại, lên đỉnh, tải lại máy học sinh
  thi   Phòng Thi: thêm giờ, nộp bài, không lộ điểm      the  thẻ QR      nha  giao về nhà, gia hạn, đóng bài      dong  50 bạn cùng trả lời"""
import sys
from bo_thu import *

SO = "([q])=>L360.S||1"
async def bo_cau(M):
    db(f"arena/sets/{M.uid}/l/bothu", {"title": "Phong trào Tây Sơn", "n": 12, "mon": "Lịch sử", "lop": 8, "at": int(time.time() * 1000)}, "PUT"); db(f"arena/sets/{M.uid}/q/bothu", bo(), "PUT")
async def mo_phong(M, cua, truoc=None):
    """Bấm qua giao diện thật: ba cửa → cài đặt → Mở phòng. Trả về (màn chiếu, mã)."""
    t = await M.T.new_page(); M.nghe(t, "mở phòng"); await t.set_viewport_size({"width": 1600, "height": 900}); await t.goto(B + "arena.html#/tochuc/bothu"); await t.wait_for_selector("[data-khu]")
    await t.click(f"[data-khu={cua}]"); await t.wait_for_selector(".mpn-h [data-ok]")
    if truoc: await truoc(t)
    await t.click(".mpn-h [data-ok]"); await t.wait_for_url("**/arenachieu.html*", timeout=15000); await man(t, "cho")
    return t, re.search(r"ma=(\d{6})", t.url).group(1)
MAN = {"nhip": "lam", "tk": "tong"}  # tên màn chiếu: xem document.documentElement.dataset.man
man = lambda g, k, ms=9000: cho(g, "k=>document.documentElement.dataset.man===k", ms, MAN.get(k, k))
dem = lambda g, n, ms=12000: cho(g, "n=>document.querySelector('.ch-d b')&&parseInt(document.querySelector('.ch-d b').textContent)===n", ms, n)
async def dong_y(t):
    """Trang giáo viên hỏi lại trước khi kết thúc thì bấm đồng ý (hộp của trang điều khiển hoặc của màn chiếu)."""
    await t.wait_for_timeout(500)
    for s in (".modal .btn.primary", ".hh-n[data-k='1']"):
        if await t.locator(s).count(): await t.click(s); return
hsman = lambda g, k, ms=12000: cho(g, "k=>k.split('|').includes((document.querySelector('.man')||{dataset:{}}).dataset.ten)", ms, k)
st = lambda ma, p="": db(f"arena/s/{ma}/{p}".rstrip("/"))
async def chon(g, ma, dung):
    """Máy học sinh đang ở một câu trắc nghiệm: chạm đúng hoặc sai theo đáp án trên máy chủ; dạng khác thì trả lời cho qua. Trả về loại câu."""
    q = await g.evaluate("""()=>{const e=document.querySelector('.man');const G=L360.HS.G||{};return {t:[...e.querySelectorAll('.pa')].length, o:[...e.querySelectorAll('.pa')].map(x=>x.dataset.o), tf:e.querySelectorAll('[data-tf]').length, i:e.dataset.i||null, nhap:!!e.querySelector('input,textarea')}}""")
    return q

# ------------------------------------------------------------------ HỌC THEO NHỊP ĐỘ
async def nhip(M):
    t = M.gv; await bo_cau(M); g, ma = await mo_phong(M, "nhip"); m = st(ma, "meta")
    kt("nhịp độ: mở phòng từ ba cửa, cấu hình đúng", m["cfg"]["khu"] == "nhip" and m["pace"] == "hs" and m["tries"] == 1 and m["show"] == 2 and m["status"] == "wait", m)
    h = await M.hs(ma, "Nguyễn Minh Khôi"); kt("  em vào bằng tên, tới phòng chờ", await hsman(h, "cho|gap"))
    if await h.evaluate("document.querySelector('.man').dataset.ten") == "gap": await h.click(".man .nut.chinh"); await hsman(h, "cho")
    kt("  màn chiếu thấy em vào", await dem(g, 1))
    L = Lop(ma, 27); L.vao(); kt("  27 bạn nữa vào: hiện 28, có 28 nhân vật", await dem(g, 28) and await cho(g, "document.querySelectorAll('.ng[data-hs]').length===28"))
    await anh(g, "l_nhip_cho"); await t.goto(B + f"arena.html#/phien/{ma}"); kt("  trang điều khiển thấy đủ 28 em", await cho(t, "document.querySelectorAll('.hsv').length===28"))
    await g.click(".ch-b .nc"); kt("  bấm Bắt đầu: vào bảng xếp hạng", await man(g, "nhip", 15000)); kt("  máy em vào câu đầu", await hsman(h, "hoi", 15000)); await anh(h, "l_nhip_hs")
    L.nen(16, .6); await asyncio.sleep(3)
    # em thật trả lời một câu
    u0 = [k for k in st(ma, "p") if not k.startswith("ao")][0]; n0 = len((st(ma, f"ans/{u0}/1") or {}) or {})
    await h.evaluate("""()=>{const p=document.querySelector('.man .pa');if(p)p.click();else{const f=[...document.querySelectorAll('.man [data-tf]')];if(f.length)f.filter((x,i)=>i%2===0).forEach(x=>x.click())}}""")
    if await h.locator(".man .ar-in").count(): await h.fill(".man .ar-in", "Nôm") # câu xáo ngẫu nhiên, có lúc câu điền chữ đứng đầu
    await h.wait_for_timeout(500)
    await h.evaluate("()=>{const b=[...document.querySelectorAll('.man .nut')].find(x=>/Gửi|Trả lời|Chốt/.test(x.textContent));b&&!b.disabled&&b.click()}")
    ok = False
    for _ in range(20):
        a = st(ma, f"ans/{u0}/1"); ok = bool(a) and len([x for x in (a if isinstance(a, list) else a.values()) if x]) > n0
        if ok: break
        await asyncio.sleep(.3)
    kt("  em chạm đáp án: bài lên máy chủ", ok); kt("  màn chiếu: hàng của em có đoạn điểm", await cho(g, "id=>document.querySelectorAll(`.xh[data-hs=\"${id}\"] .xh-b span i`).length>0", arg=u0))
    # tải lại hai trang giáo viên giữa chừng
    truoc = await g.evaluate("[...document.querySelectorAll('.xh')].reduce((s,e)=>s+Number(e.querySelector('.xh-s b').dataset.v||0),0)")
    await g.reload(); kt("  tải lại màn chiếu: vẫn đúng màn, đủ 28 hàng, điểm không mất", await man(g, "nhip") and await cho(g, "v=>document.querySelectorAll('.xh').length===28 && [...document.querySelectorAll('.xh')].reduce((s,e)=>s+Number(e.querySelector('.xh-s b').dataset.v||0),0)>=v", arg=truoc))
    await t.reload(); kt("  tải lại trang điều khiển: đủ 28 em, còn thanh nút", await cho(t, "document.querySelectorAll('.hsv').length===28 && document.querySelector('[data-d=tam]')"))
    # hai trang cùng điều khiển
    await t.click("[data-d=tam]"); kt("  Tạm dừng từ trang điều khiển: màn chiếu và máy em cùng dừng", await cho(g, "document.querySelector('.nghi')") and st(ma, "meta/status") == "pause")
    await g.click(".nghi [data-a=pause]"); kt("  Tiếp tục từ màn chiếu", await cho(t, "document.querySelector('[data-d=tam]') && !/Tiếp tục/.test(document.querySelector('#dkB').textContent)"))
    # mất mạng
    await M.T.set_offline(True); await g.wait_for_timeout(300)
    L.dung = True; await asyncio.sleep(.3); L.dung = False; kt("  mất mạng: màn chiếu báo đang nối lại", await cho(g, "document.querySelector('.o-m p')", 15000)); await anh(g, "l_nhip_matmang")
    d0 = await g.evaluate("[...document.querySelectorAll('.xh-b span i')].length"); await asyncio.to_thread(L.chay, 4, .9); await M.T.set_offline(False)
    kt("  nối lại: hết báo, nhận đủ bài gửi lúc mất mạng", await cho(g, "d=>!document.querySelector('.o-m p') && document.querySelectorAll('.xh-b span i').length>d", 40000, d0))
    # rời màn hình
    L.gui({f"viol/{L.hs[3]['id']}/v1": {"k": "tab", "t": TS}}); kt("  bạn rời màn hình: hàng đổi tình trạng, có dòng tin", await cho(g, "id=>document.querySelector(`.xh[data-hs=\"${id}\"]`).dataset.tt==='roi'", arg=L.hs[3]["id"]) and await cho(g, "document.querySelector('.dt-m[data-k=dangroi]')", 12000))
    L.gui({f"back/{L.hs[3]['id']}/v1": TS}); kt("  bạn quay lại: về bình thường", await cho(g, "id=>document.querySelector(`.xh[data-hs=\"${id}\"]`).dataset.tt!=='roi'", arg=L.hs[3]["id"]))
    for k, s in (("2", ".ca"), ("3", ".th-l,.th-0"), ("1", ".xh")): await g.keyboard.press(k); kt(f"  phím {k}: đổi thẻ", await cho(g, "s=>document.querySelector(s)", arg=s))
    # gọi, nhắc
    await t.click("[data-d=goi]"); kt("  Gọi ngẫu nhiên: màn chiếu hiện một bạn", await cho(g, "document.querySelector('.goi.xong')", 9000)); await g.keyboard.press("Escape")
    # kết thúc
    await asyncio.to_thread(L.chay, 5, 1.0); await t.click("[data-d=ket],[data-d=ket2]"); await dong_y(t)
    kt("  Kết thúc từ trang điều khiển: màn chiếu lên bục vinh danh", await man(g, "buc", 12000)); kt("  máy em sang màn kết quả", await hsman(h, "kq", 20000)); await anh(h, "l_nhip_hs_kq")
    await g.wait_for_timeout(9000); await g.keyboard.press("Space"); kt("  bấm tiếp: Tổng kết", await man(g, "tk")); await anh(g, "l_nhip_tk")
    await g.click("[data-a=tkt][data-i=day]"); await g.wait_for_timeout(300); y = await g.evaluate("[...document.querySelectorAll('.tk-l [data-a=cau]')].map(e=>+e.dataset.i)"); p = await g.evaluate("async ma=>{const d=await L360.store.get(L360.Arena.p(ma));d.code=ma;return L360.Nhin.tinh(d,L360.AHost.rows()).cau.filter(c=>c.p!=null&&c.p<60).map(c=>c.i)}", ma); kt("  Cần dạy lại gồm đúng các câu dưới 60%", sorted(y) == sorted(p), [y, p])
    await g.reload(); kt("  tải lại ở Tổng kết: vẫn ở Tổng kết", await man(g, "tk"))
    await g.click("[data-a=tkt][data-i=bang]"); kt("  bảng từng bạn, từng câu đủ 28 hàng", await cho(g, "document.querySelectorAll('.tk-x tbody tr').length===28"))
    await g.click(".tk-x thead button:not([disabled]) >> nth=2"); kt("  bấm số câu: sang Chữa bài đúng câu 3", await man(g, "dan") and await cho(g, "/câu 3$/.test(document.querySelector('.da-s').textContent)")); await anh(g, "l_nhip_chua")
    await g.reload(); kt("  tải lại khi đang chữa bài: vẫn đúng câu", await cho(g, "document.querySelector('.da-s') && /câu 3$/.test(document.querySelector('.da-s').textContent)"))
    kt("  trang điều khiển báo đang chữa câu 3", await cho(t, "[...document.querySelectorAll('[data-chua].on')].some(b=>/Câu 3/.test(b.textContent))")); await t.click('[data-chua=""]'); kt("  Về màn tổng kết từ trang điều khiển", await man(g, "tk"))
    # báo cáo + giao lại câu sai
    await g.click(".tk-n [data-a=giao]"); await g.wait_for_selector("[data-a=giaoS],[data-a=giaoC]"); co = await g.locator("[data-a=giaoS]").count(); await g.click("[data-a=giaoS]" if co else "[data-a=giaoC]"); await g.wait_for_url(re.compile(r"arena\.html"))
    kt("  Giao luyện lại câu sai: mở đúng trang giao bài", await cho(g, "document.querySelector('[data-ok]') || document.querySelector('.modal')", 12000)); await anh(g, "l_nhip_giaolai")
    await t.goto(B + f"arena.html#/baocao/{ma}"); kt("  báo cáo: 28 em, có bảng tổng quan", await cho(t, "document.querySelectorAll('.mt tbody tr').length===28")); await anh(t, "l_nhip_bc")
    for k in ("hs", "cau", "vi"): await t.click(f"[data-rt={k}]"); kt(f"  báo cáo thẻ {k} có nội dung", await cho(t, "document.querySelector('#rb').textContent.trim().length>40"))
    async with t.expect_download(timeout=20000) as d: await t.click("#xl")
    kt("  tải Excel", (await d.value).suggested_filename.endswith(".xlsx"))
    await h.context.close(); await g.close()

# ------------------------------------------------------------------ THẦY CÔ DẪN TỪNG CÂU
async def dan(M):
    t = M.gv; ma = await tao(t, {"pace": "gv"}, {"cd": "gatroi"}, n=4); g = await M.chieu(ma); h = await M.hs(ma, "Trần Bảo An"); await hsman(h, "cho|gap")
    if await h.evaluate("document.querySelector('.man').dataset.ten") == "gap": await h.click(".man .nut.chinh")
    L = Lop(ma, 20); L.vao(); await dem(g, 21); await t.goto(B + f"arena.html#/phien/{ma}"); await t.wait_for_selector("[data-d=buoc]"); await t.wait_for_timeout(600)
    await t.click("[data-d=buoc]"); kt("thầy cô dẫn: Bắt đầu từ trang điều khiển, màn chiếu hiện câu 1", await man(g, "dan", 12000)); kt("  máy em cùng câu", await hsman(h, "hoi", 15000)); await asyncio.sleep(3.5)
    for i in range(4):
        for x in L.hs[:15]: L.tl(x, i)
        kt(f"  câu {i+1}: màn chiếu đếm 15/21 đã gửi", await cho(g, "document.querySelector('.da-d b') && /^15/.test(document.querySelector('.da-d b').textContent)"))
        if i == 1:
            await g.reload(); kt("  tải lại màn chiếu giữa câu 2: vẫn câu 2, đồng hồ chạy tiếp", await cho(g, "document.querySelector('.da-s') && /^2 /.test(document.querySelector('.da-s').textContent) && document.querySelector('#dh b').textContent && Number(document.querySelector('#dh b').textContent)<30"))
            c0 = await g.evaluate("Number(document.querySelector('#dh b').textContent)"); await t.click("[data-d=gio15]"); kt("  +15 giây từ trang điều khiển", await cho(g, "c=>Number(document.querySelector('#dh b').textContent)>c+8", arg=c0))
        await (g.keyboard.press("Space") if i % 2 else t.click("[data-d=buoc]")); kt(f"  câu {i+1}: công bố đáp án, có lời giải, tỉ lệ", await cho(g, "document.querySelector('.da-g') && document.querySelector('.da-v .vg')"))
        if not i: await anh(g, "l_dan_dapan"); await anh(t, "l_dan_dk")
        await g.wait_for_timeout(500); await g.keyboard.press("Space"); kt(f"  sau câu {i+1}: bảng xếp hạng", await man(g, "xep"))
        await g.wait_for_timeout(500); await t.click("[data-d=buoc]")
        if i < 3: kt(f"  sang câu {i+2} ở cả ba nơi", await cho(g, "n=>document.querySelector('.da-s') && document.querySelector('.da-s').textContent.startsWith(n+' /')", arg=str(i + 2)) and await cho(t, "n=>/Câu/.test(document.querySelector('.dkt-q header').textContent) && document.querySelector('.dkt-q header').textContent.includes('Câu '+n)", arg=str(i + 2)))
    kt("  hết câu cuối: trao giải", await man(g, "buc", 12000)); kt("  máy em có kết quả", await hsman(h, "kq", 20000)); await h.context.close(); await g.close()

# ------------------------------------------------------------------ TINH THÔNG
async def tinh(M):
    t = M.gv; await bo_cau(M); g, ma = await mo_phong(M, "tinh"); m = st(ma, "meta"); kt("tinh thông: mở phòng, không giới hạn lần làm, mục tiêu 80%", m["cfg"]["khu"] == "tinh" and m["tries"] == 0 and m["cfg"]["goal"] == 80 and m["cfg"]["tg"] == "khong", m)
    h = await M.hs(ma, "Lê Thảo Vy"); await hsman(h, "cho|gap")
    if await h.evaluate("document.querySelector('.man').dataset.ten") == "gap": await h.click(".man .nut.chinh")
    L = Lop(ma, 27); L.vao(); await dem(g, 28); await g.keyboard.press("Space"); kt("  vào màn leo núi, đủ 28 nhân vật và danh sách", await man(g, "tinh", 15000) and await cho(g, "document.querySelectorAll('.ti-b').length===28 && [...document.querySelectorAll('.ti-l h2 i')].reduce((s,e)=>s+ +e.textContent,0)===28"))
    kt("  máy em vào câu đầu", await hsman(h, "hoi", 15000)); L.nen(14); await asyncio.sleep(6); await anh(g, "l_tinh_lam")
    VUNG = "L360.AHost.rows().reduce((s,r)=>s+r.tinh.vung,0)"; p = await g.evaluate(VUNG); await g.reload(); kt("  tải lại màn chiếu: số câu đã vững không tụt", await man(g, "tinh") and await cho(g, f"p=>{VUNG}>=p", 9000, p))
    await asyncio.sleep(9); L.dung = True
    # một bạn: sai hai lần rồi đúng
    x = L.hs[0]; D0 = st(ma, f"ans/{x['id']}/1"); kt("  câu sai được làm lại trong cùng lượt (ô thứ hai trở đi)", D0 and (len(D0) > 12 if isinstance(D0, list) else any(int(k) >= 12 for k in D0)), D0)
    await h.reload(); kt("  tải lại máy em: vào tiếp chỗ đang làm", await hsman(h, "hoi|leo|conlai", 20000)); await t.goto(B + f"arena.html#/phien/{ma}"); await cho(t, "document.querySelectorAll('.hsv').length===28"); await anh(t, "l_tinh_dk")
    await t.click("[data-d=ket]"); await dong_y(t)
    kt("  kết thúc: màn cả lớp lên đỉnh", await man(g, "dinh", 12000)); await g.wait_for_timeout(3500); await g.keyboard.press("Space"); kt("  tổng kết có “đúng ngay lần đầu”", await man(g, "tk") and await cho(g, "/đúng ngay lần đầu/.test(document.querySelector('.tk-k').textContent)"))
    await t.goto(B + f"arena.html#/baocao/{ma}"); await cho(t, "document.querySelectorAll('.mt tbody tr').length===28"); await t.click("[data-rt=hs]"); kt("  báo cáo có cột lần đầu và sau khi sửa", await cho(t, "/Lần đầu/.test(document.querySelector('#rb').textContent) && /Sau khi sửa/.test(document.querySelector('#rb').textContent)")); await h.context.close(); await g.close()

# ------------------------------------------------------------------ PHÒNG THI
async def thi(M):
    t = M.gv; await bo_cau(M); g, ma = await mo_phong(M, "thi"); m = st(ma, "meta"); kt("Phòng Thi: không báo đúng sai, 45 phút, bắt toàn màn hình", m["mode"] == "thi" and m["show"] == 0 and m["cfg"]["total"] == 45 and m["cfg"]["guard"], m)
    L = Lop(ma, 28); L.vao(); await dem(g, 28); await g.keyboard.press("Space"); kt("  vào màn coi thi, có đồng hồ", await man(g, "thi") and await cho(g, "/\\d+:\\d\\d/.test(document.querySelector('#tx').textContent)"))
    await asyncio.to_thread(L.chay, 5, .7); await t.goto(B + f"arena.html#/phien/{ma}"); await t.wait_for_selector("[data-d=phut]"); a = await g.evaluate("(x=>+x[0]*60+ +x[1])(document.querySelector('#tx').textContent.split(':'))"); await t.click("[data-d=phut]")
    kt("  +5 phút cho cả lớp: đồng hồ màn chiếu tăng", await cho(g, "a=>(x=>+x[0]*60+ +x[1])(document.querySelector('#tx').textContent.split(':'))>a+200", arg=a))
    await t.click(f"[data-hsv={L.hs[2]['id']}]"); await t.click("[data-x=khoa]"); await asyncio.sleep(.8); kt("  khoá bài một em", st(ma, f"ctl/{L.hs[2]['id']}/lock") is True); await t.wait_for_timeout(400); await t.click(f"[data-hsv={L.hs[2]['id']}]"); await t.click("[data-x=khoa]"); await asyncio.sleep(.8); kt("  mở khoá", not st(ma, f"ctl/{L.hs[2]['id']}/lock"))
    await t.click(f"[data-hsv={L.hs[4]['id']}]"); await t.click("[data-x=nop]"); await asyncio.sleep(.8); kt("  nộp bài thay em", bool(st(ma, f"done/{L.hs[4]['id']}/1")))
    await g.evaluate("L360.AHost.end()"); kt("  kết thúc: thẳng tổng kết, không có bảng điểm từng bạn", await man(g, "tk", 12000) and await g.locator("[data-a=tkt][data-i=bang]").count() == 0); await g.close()

# ------------------------------------------------------------------ THẺ QR
async def the(M):
    t = M.gv; await bo_cau(M); g, ma = await mo_phong(M, "qr"); p = st(ma, "p"); kt("thẻ QR: tạo sẵn 35 thẻ, mỗi thẻ một nhân vật", len(p) == 35 and len({x["av"] for x in p.values()}) > 25, len(p)); kt("  phòng chờ có mã để thầy cô mở máy quét", await cho(g, "/Giơ thẻ/.test(document.querySelector('.ch-k').textContent)"))
    await g.keyboard.press("Space"); await man(g, "dan", 12000); await asyncio.sleep(3)
    for i in range(1, 19): db(f"arena/s/{ma}/ctl/qr{i:02d}/a/0", {"v": str(i % 4), "t": int(time.time() * 1000)}, "PUT")
    kt("  quét 18 thẻ: màn chiếu đếm 18, sáng đúng ô", await cho(g, "/^18/.test(document.querySelector('.da-d b').textContent) && document.querySelectorAll('.da-l .co').length===18")); await anh(g, "l_the"); await g.keyboard.press("Space"); kt("  công bố đáp án", await cho(g, "document.querySelector('.da-c')"))
    await t.goto(B + f"arena.html#/quet/{ma}"); kt("  trang quét mở được, không có máy ảnh thì báo rõ", await cho(t, "document.querySelector('.qt')", 9000)); await anh(t, "l_quet"); await t.goto(B + "arena.html#/the"); kt("  trang in thẻ", await cho(t, "document.querySelectorAll('svg').length>8", 9000)); await g.close()

# ------------------------------------------------------------------ GIAO VỀ NHÀ
async def nha(M):
    t = M.gv; await bo_cau(M)
    for k, khu in (("tinh", "tinh"), ("nhip", "nhip"), ("thi", "thi")):
        await t.goto("about:blank"); await t.goto(B + "arena.html#/giao/bothu"); await t.wait_for_selector("[data-kieu]"); await t.click(f"[data-kieu={k}]"); await t.click("[data-han='7']"); await t.wait_for_timeout(200); await t.click("[data-ok]"); await t.wait_for_url("**#/phien/*", timeout=15000); ma = re.search(r"phien/(\d{6})", t.url).group(1); m = st(ma, "meta")
        kt(f"giao về nhà kiểu {k}: đang mở, hạn 7 ngày, đúng khu", m["kind"] == "home" and m["status"] == "run" and 6 * 864e5 < m["end"] - time.time() * 1000 < 8 * 864e5 and (m["mode"] == "thi" if k == "thi" else m["cfg"]["khu"] == khu), m); kt("  hiện hộp gửi link, mã, QR", await cho(t, "document.querySelector('.cse')")); await t.keyboard.press("Escape")
        if k == "tinh": giao = ma
    h = await M.hs(giao, "Phạm Gia Hân"); await hsman(h, "cho|gap|hoi")
    if await h.evaluate("document.querySelector('.man').dataset.ten") == "gap": await h.click(".man .nut.chinh")
    if not await hsman(h, "hoi", 5000): await h.evaluate("()=>{const b=document.querySelector('.man .nut.chinh');b&&b.click()}")
    kt("  em mở link, làm được ngay không cần thầy cô", await hsman(h, "hoi", 15000)); await anh(h, "l_nha_hs")
    await t.goto(B + f"arena.html#/phien/{giao}"); kt("  trang theo dõi thấy em", await cho(t, "document.querySelectorAll('.hsv').length===1")); await anh(t, "l_nha_dk")
    e0 = st(giao, "meta/end"); await t.click("[data-d=han]"); await t.wait_for_selector(".modal input"); await t.click(".modal .btn.primary"); await asyncio.sleep(1); kt("  gia hạn thêm một ngày", st(giao, "meta/end") > e0 + 80e6, st(giao, "meta/end") - e0)
    await t.goto("about:blank"); await t.goto(B + f"arena.html#/phien/{giao}"); await t.wait_for_selector("[data-d=ket]"); await t.click("[data-d=ket]"); await t.wait_for_selector(".modal .btn.primary"); await t.click(".modal .btn.primary"); await asyncio.sleep(1); kt("  đóng bài", st(giao, "meta/status") == "end"); kt("  máy em sang kết quả (bài về nhà hỏi máy chủ 90 giây một lần cho nhẹ mạng)", await hsman(h, "kq", 100000)); await h.context.close()

# ------------------------------------------------------------------ LỚP ĐÔNG
DO = """()=>new Promise(r=>{let n=0,t0=performance.now(),dai=0,cu=t0;const f=t=>{n++;dai=Math.max(dai,t-cu);cu=t;t-t0<6000?requestAnimationFrame(f):r({fps:Math.round(n/((t-t0)/1000)),dai:Math.round(dai)})};requestAnimationFrame(f)})"""
async def dong(M):
    for so, khu in ((50, "nhip"), (45, "tinh")):
        ma = await tao(M.gv, *(TINH if khu == "tinh" else ({}, {}))); g = await M.chieu(ma); L = Lop(ma, so); L.vao(); kt(f"{so} bạn, {khu}: phòng chờ đếm đủ, không ai ra ngoài màn", await dem(g, so) and await cho(g, "[...document.querySelectorAll('.ng')].every(e=>{const b=e.getBoundingClientRect();return b.left>-20&&b.right<innerWidth+20&&b.bottom<innerHeight+20})")); await anh(g, f"l_dong_{khu}_cho")
        await g.keyboard.press("Space"); await man(g, khu, 15000); await asyncio.sleep(5); trong = await M.T.new_page(); nen = await trong.evaluate(DO); await trong.close(); await g.bring_to_front(); L.nen(4, .6); await asyncio.sleep(6); v = await g.evaluate(DO)
        # Bỏ qua mấy giây đầu cả lớp cùng rời vạch xuất phát; máy thử dùng chung với việc khác nên so với một trang trống
        kt(f"  {so} bạn cùng trả lời: khung hình ít nhất bằng 40% một trang trống", v["fps"] >= min(24, nen["fps"] * .4), [v, nen]); print("       màn chiếu", v, "· trang trống", nen); await anh(g, f"l_dong_{khu}")
        await asyncio.sleep(3); L.dung = True; await asyncio.sleep(2.5)
        if khu == "nhip": kt("  số trên màn khớp máy chủ", await cho(g, "(()=>{const D=L360.AHost.rows();return D.every(r=>{const e=document.querySelector(`.xh[data-hs=\"${r.uid}\"] .xh-s b`);return e&&Number(e.dataset.v)===r.game})})()"))
        await g.close()

async def ham(M):
    await M.vao_gv()
    for k in sys.argv[1:] or ["nhip", "dan", "tinh", "thi", "the", "nha", "dong"]:
        try: await globals()[k](M)
        except Exception as e: kt(f"{k}: chạy tới cuối", False, f"{type(e).__name__}: {e}")
chay(ham)
