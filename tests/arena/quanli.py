"""Trang quản lí 360° Arena: soạn đủ mười hai dạng câu, tự lưu, nhập Word có rà soát, thư viện (tìm, lọc, thư mục, nhân bản, xoá), kho của trường, phiên và báo cáo.
  WT=… DBP=9200 AUP=9299 python3 tests/arena/quanli.py [soan nhap thuvien kho phien]"""
import base64, io
import docx
from docx.shared import RGBColor
from bo_thu import *

async def go(t, sel, chu):
    """Gõ vào ô soạn thảo (contenteditable) như người dùng"""
    await t.click(sel); await t.keyboard.press("Control+A"); await t.keyboard.type(chu)
async def dem(t, js, arg=None): return await cho(t, js, 9000, arg)
bo_q = lambda M, id: [x for x in ((lambda v: v if isinstance(v, list) else list((v or {}).values()))(db(f"arena/sets/{M.uid}/q/{id}"))) if x]

async def soan(M):
    t = M.gv; await t.goto(B + "arena.html#/"); await t.wait_for_selector("#new"); await t.click("#new"); await t.wait_for_url("**#/soan/*"); id = t.url.split("/soan/")[1]; await t.wait_for_selector(".qk")
    kt("soạn: bấm “Soạn từng câu” mở bảng chọn dạng câu", await t.locator(".qk [data-k]").count() >= 12, await t.locator(".qk [data-k]").count()); await anh(t, "q_chon")
    K = await t.evaluate("[...document.querySelectorAll('.qk [data-k]')].map(b=>b.dataset.k)"); dau = True
    async def them(k):
        nonlocal dau
        if not dau: await t.click("#qeAd"); await t.wait_for_selector(".qk")
        dau = False; await t.click(f".qk [data-k='{k}']"); await t.wait_for_selector(".qe .rt[data-k=q]"); await t.wait_for_timeout(120)
    for k in K:
        await them(k); q = '.qe .rt[data-k="q"]'
        await go(t, q, f"Câu dạng {k} để thử" if k != "chotrong" else "Khởi nghĩa Tây Sơn do ba anh em lãnh đạo")
        n = await t.locator('.qe .rt[data-k="opt"]').count()
        for i in range(n):
            if k == "tf1": break
            await go(t, f'.qe .rt[data-k="opt"][data-i="{i}"]', f"Mục {i + 1}")
        for i in range(await t.locator('.qe .rt[data-k="rs"]').count()): await go(t, f'.qe .rt[data-k="rs"][data-i="{i}"]', f"Nhóm {i + 1}")
        if await t.locator(".qe [data-mk]").count(): await t.click('.qe [data-mk="1"]')
        if k == "multi": await t.click('.qe [data-mk="2"]')
        for i in range(await t.locator('.qe [data-tk][data-x="1"]').count()): await t.click(f'.qe [data-tk="{i}"][data-x="{i % 2}"]')
        if await t.locator(".qe [data-pk]").count():
            for i in range(n): await t.click(f'.qe [data-pk="{i}"][data-x="{i % 2}"]')
        if k == "chotrong":
            await t.evaluate("""()=>{const r=document.querySelector('.qe .rt[data-k="q"]'),n=r.firstChild,g=document.createRange(),i=n.textContent.indexOf('ba anh em');g.setStart(n,i);g.setEnd(n,i+9);const s=getSelection();s.removeAllRanges();s.addRange(g)}"""); await t.click("#qeLo"); await t.click(".qe .qe-add"); await go(t, '.qe .rt[data-k="opt"][data-i="0"]', "hai anh em")
        x = await t.text_content("#qeP"); kt(f"  dạng {k}: đủ nội dung, sẵn sàng dùng", "đủ" in x, x)
    await anh(t, "q_qe"); await t.click("#qeX"); await t.wait_for_timeout(1800); l = bo_q(M, id); kt(f"  tự lưu đủ {len(K)} câu", len(l) == len(K), len(l)); kt("  không câu nào bị coi là chưa hoàn chỉnh", await t.evaluate("L=>L.map(L360.Arena.norm).filter(L360.Arena.problem).length", l) == 0)
    await t.fill("#ti", "Bộ đủ dạng câu"); await t.fill("#mon", "Lịch sử"); await t.select_option("#lop", "8"); await t.wait_for_timeout(1700); i = db(f"arena/sets/{M.uid}/l/{id}"); kt("  đổi tên, môn, khối tự lưu", i["title"] == "Bộ đủ dạng câu" and i["mon"] == "Lịch sử" and str(i["lop"]) == "8" and i["n"] == len(K), i)
    await t.reload(); kt("  tải lại trang: còn đủ câu", await dem(t, "n=>document.querySelectorAll('.ar-qc').length===n", len(K))); await anh(t, "q_soan")
    await t.click('.ar-qc >> nth=0 >> [data-a=dup]'); await t.wait_for_timeout(200); await t.click('.ar-qc >> nth=0 >> [data-a=rm]'); await t.click(".ar-undo button"); await t.wait_for_timeout(1700); kt("  nhân bản, xoá rồi hoàn tác", len(bo_q(M, id)) == len(K) + 1, len(bo_q(M, id)))
    await t.click("#xt"); f = await cho(t, "document.querySelector('.xt iframe')"); await t.wait_for_timeout(3500); fr = [x for x in t.frames if "xem=1" in x.url]; kt("  Xem trước chạy đúng máy học sinh", bool(fr) and await fr[0].evaluate("!!document.querySelector('.man')")); await anh(t, "q_xem"); await t.click(".xt-x")
    return id

def de_word():
    d = docx.Document()
    for i, k in enumerate("CABD"):
        d.add_paragraph(f"Câu {i+1}. Nội dung câu hỏi số {i+1}?")
        for c in "ABCD":
            p = d.add_paragraph(f"{c}. "); r = p.add_run(f"Phương án {c} câu {i+1}")
            if c == k and i < 3: r.font.color.rgb = RGBColor(0xC0, 0, 0)
    b = io.BytesIO(); d.save(b); return b.getvalue()
async def nhap(M):
    t = M.gv; await t.goto(B + "arena.html#/"); await t.wait_for_selector("#imp"); await t.click("#imp"); await t.wait_for_selector("#fi", state="attached"); await anh(t, "q_nhap")
    await t.set_input_files("#fi", {"name": "De_thu_8A.docx", "mimeType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "buffer": de_word()}); kt("nhập Word: sang trang rà soát, đủ 4 câu", await dem(t, "document.querySelectorAll('.ar-qc').length===4")); await anh(t, "q_ra")
    kt("  chỉ câu thiếu đáp án bị nhắc", await t.locator(".ar-qc.w").count() == 1 and "Chưa thấy đáp án" in await t.text_content(".ar-qc.w .ar-w")); await t.click(".ar-qc.w [data-mk='3']"); await t.wait_for_timeout(200); kt("  bấm phương án đúng là hết nhắc", await t.locator(".ar-qc.w").count() == 0)
    await t.click("#sv"); await t.wait_for_url("**#/soan/*"); id = t.url.split("/soan/")[1]; await t.wait_for_timeout(700); l = bo_q(M, id); kt("  lưu thành bộ mới, đáp án đúng C A B D", "".join("ABCD"[int(x["key"])] for x in l) == "CABD", [x["key"] for x in l])
    await t.click("#s1"); await t.wait_for_selector("#fi", state="attached"); await t.set_input_files("#fi", {"name": "them.docx", "mimeType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "buffer": de_word()}); await t.wait_for_selector("#sv"); await t.click(".ar-qc.w [data-mk='3']"); await t.click("#sv"); await t.wait_for_timeout(1500); kt("  nhập thêm vào bộ đang có: 8 câu", len(bo_q(M, id)) == 8, len(bo_q(M, id)))
    async with t.expect_download(timeout=20000) as d: await t.goto(B + "arena.html#/"); await t.wait_for_selector("#imp"); await t.click("#imp"); await t.click("#tw")
    kt("  tải Word mẫu", (await d.value).suggested_filename.endswith(".docx"))

async def thuvien(M):
    t = M.gv; n = int(time.time() * 1000)
    for i, (ten, mon, lop) in enumerate([("Phong trào Tây Sơn", "Lịch sử", 8), ("Định lí Thalès", "Toán", 8), ("Quang hợp", "Khoa học tự nhiên", 7)]): db(f"arena/sets/{M.uid}/l/tv{i}", {"title": ten, "n": 6, "mon": mon, "lop": lop, "at": n - i * 1000}, "PUT"); db(f"arena/sets/{M.uid}/q/tv{i}", bo(6), "PUT")
    await t.goto("about:blank"); await t.goto(B + "arena.html#/"); await t.wait_for_selector(".bo"); await t.fill("#lq", "thales"); kt("thư viện: tìm không dấu", await dem(t, "document.querySelectorAll('.bo').length>=1 && [...document.querySelectorAll('.bo h2')].every(e=>/Thal/.test(e.textContent))")); await t.fill("#lq", ""); await t.select_option("#ll", "7"); kt("  lọc theo khối", await dem(t, "[...document.querySelectorAll('.bo h2')].some(e=>/Quang hợp/.test(e.textContent)) && ![...document.querySelectorAll('.bo h2')].some(e=>/Tây Sơn/.test(e.textContent))")); await t.select_option("#ll", "")
    await t.click('[data-fav=tv1]'); await t.wait_for_timeout(700); kt("  đánh dấu yêu thích", db(f"arena/sets/{M.uid}/l/tv1/fav") == 1); await t.click('[data-more=tv0]'); await t.fill("#mf", "Ôn giữa kì"); await t.keyboard.press("Tab"); await t.wait_for_timeout(700); kt("  xếp vào thư mục", db(f"arena/sets/{M.uid}/l/tv0/fd") == "Ôn giữa kì")
    await t.keyboard.press("Escape"); await t.wait_for_timeout(300); await t.click('[data-more=tv0]'); await t.click("[data-cv=hoanglien]"); await t.wait_for_timeout(700); kt("  đổi ảnh bìa", db(f"arena/sets/{M.uid}/l/tv0/th") == "hoanglien")
    await t.click('[data-more=tv2]'); await t.click('[data-x=dup]'); await t.wait_for_url("**#/soan/*"); await t.wait_for_timeout(600); kt("  nhân bản", len(bo_q(M, t.url.split('/soan/')[1])) == 6); await t.goto(B + "arena.html#/"); await t.wait_for_selector('[data-more=tv2]'); await t.click('[data-more=tv2]'); await t.click('[data-x=rm]'); await t.click(".modal .btn.primary"); await t.wait_for_timeout(900); kt("  xoá", db(f"arena/sets/{M.uid}/l/tv2") is None and db(f"arena/sets/{M.uid}/q/tv2") is None)

async def kho(M):
    t = M.gv; db(f"arena/sets/{M.uid}/l/khoa", {"title": "Bộ chia sẻ thử", "n": 6, "mon": "Lịch sử", "lop": 8, "at": int(time.time() * 1000)}, "PUT"); db(f"arena/sets/{M.uid}/q/khoa", bo(6), "PUT")
    await t.goto("about:blank"); await t.goto(B + "arena.html#/"); await t.wait_for_selector("[data-more=khoa]"); await t.click("[data-more=khoa]"); await t.click("[data-x=sh]"); await t.click(".modal .btn.primary"); await t.wait_for_timeout(1200); k = db(f"arena/sets/{M.uid}/l/khoa/sh"); kt("kho của trường: chia sẻ", bool(k) and db(f"arena/lib/{k}/n") == 6)
    await t.goto(B + "arena.html#/kho"); kt("  thấy bộ trong kho", await dem(t, "k=>document.querySelector(`[data-see=\"${k}\"]`)", k)); await anh(t, "q_kho"); await t.click(f'[data-see="{k}"]'); kt("  xem trước cả sáu câu", await dem(t, "document.querySelectorAll('.ar-pk article').length===6")); await t.click("[data-k=sv]"); await t.wait_for_url("**#/soan/*"); await t.wait_for_timeout(600); kt("  lưu về thư viện của mình", len(bo_q(M, t.url.split('/soan/')[1])) == 6)
    await t.goto(B + "arena.html#/kho"); await t.wait_for_selector(f'[data-see="{k}"]'); await t.click(f'[data-see="{k}"]'); await t.click("[data-k=pl]"); kt("  Chơi ngay: ra ba cửa", await dem(t, "document.querySelectorAll('.cua-o').length===3"))
    await t.click("[data-khu=tinh]"); await t.wait_for_selector(".mpn-h [data-ok]"); await t.click(".mpn-h [data-ok]"); await t.wait_for_url("**/arenachieu.html*", timeout=15000); kt("  mở phòng được với bộ chưa lưu", await dem(t, "document.querySelector('.ch-ma')"))
    await t.goto(B + "arena.html#/"); await t.wait_for_selector("[data-more=khoa]"); await t.click("[data-more=khoa]"); await t.click("[data-x=un]"); await t.wait_for_timeout(900); kt("  gỡ khỏi kho", db(f"arena/lib/{k}") is None)

async def phien(M):
    t = M.gv; ma = await tao(t, {"status": "end"}, ten="Phiên đã xong"); L = Lop(ma, 28); L.vao(); db(f"arena/s/{ma}/state", {"t0": int(time.time() * 1000) - 300000}, "PATCH")
    for h in L.hs:
        for i in range(12): L.tl(h, i)
    m2 = await tao(t, ten="Phiên đang mở"); await t.goto("about:blank"); await t.goto(B + "arena.html#/lichsu"); await t.wait_for_selector(".phi"); kt("phiên và báo cáo: có phiên vừa tạo, nhãn khu mới", await dem(t, "m=>[...document.querySelectorAll('.phi')].some(e=>e.innerHTML.includes(m)&&/Học theo nhịp độ/.test(e.textContent))", ma)); await t.fill("#pq", m2); kt("  tìm theo mã phòng", await dem(t, "document.querySelectorAll('.phi').length===1")); await anh(t, "q_phien")
    await t.click(".phi [data-pm]"); await t.click("[data-x=ten]"); await t.fill(".modal input", "Tên mới của phiên"); await t.keyboard.press("Enter"); await t.wait_for_timeout(800); kt("  đổi tên phiên", db(f"arena/s/{m2}/meta/title") == "Tên mới của phiên"); await t.click(".phi [data-pm]"); await t.click("[data-x=rm]"); await t.click(".modal .btn.primary"); await t.wait_for_timeout(1000); kt("  xoá phiên", db(f"arena/s/{m2}/meta") is None)
    await t.goto(B + f"arena.html#/baocao/{ma}"); await t.wait_for_selector(".mt"); y = await t.evaluate("[...document.querySelectorAll('[data-cau] b')].map(e=>parseInt(e.textContent))"); kt("  báo cáo: “cần dạy lại” toàn câu dưới 60%", all(x < 60 for x in y), y); await t.click(".mt tbody tr"); kt("  bấm một em: xem từng câu", await dem(t, "document.querySelectorAll('.modal .ar-dl').length===12")); await t.keyboard.press("Escape"); await t.wait_for_timeout(300)
    so = await t.evaluate("parseInt(document.querySelectorAll('.bc-c h3')[1].textContent)||0")
    if so: await t.click("#re"); kt(f"  Giao lại câu sai: lấy đúng {so} câu dưới 60%", await dem(t, "n=>document.querySelector('#o-n') && Number(document.querySelector('#o-n').value)===n", so)); await anh(t, "q_giaolai")

async def ham(M):
    await M.vao_gv()
    for k in sys.argv[1:] or ["soan", "nhap", "thuvien", "kho", "phien"]:
        try: await globals()[k](M)
        except Exception as e: kt(f"{k}: chạy tới cuối", False, f"{type(e).__name__}: {str(e)[:260]}"); await anh(M.gv, f"q_loi_{k}")
chay(ham)
