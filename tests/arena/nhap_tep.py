"""Kiểm thử nhập câu hỏi vào Arena (L08, L27, L30): Word tô đỏ / gạch chân / "Đáp án: C" / bảng đáp án cuối đề / danh sách 1-A, câu Đ/S, trả lời ngắn;
Excel mẫu do chính ứng dụng xuất ra; tệp hỏng phải báo bằng tiếng Việt.
Chạy: WT=<thư mục mã nguồn> python3 tests/arena/nhap_tep.py   (cần Chromium của Playwright, python-docx)"""
import asyncio, base64, functools, http.server, io, os, sys, threading
import docx
from docx.shared import RGBColor
from playwright.async_api import async_playwright

GOC = os.environ.get("WT") or os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DUNG = "CABDACBDBA"  # đáp án của mười câu trắc nghiệm

def tai(d):
    b = io.BytesIO(); d.save(b); return base64.b64encode(b.getvalue()).decode()

def de(kieu):
    d = docx.Document()
    d.add_paragraph("PHẦN I. TRẮC NGHIỆM NHIỀU PHƯƠNG ÁN LỰA CHỌN")
    for i, k in enumerate(DUNG):
        d.add_paragraph(f"Câu {i+1}. Nội dung câu hỏi số {i+1} dùng để thử nhận đáp án?")
        mot = i % 2 == 0  # nửa số câu để bốn phương án trên một dòng
        p = d.add_paragraph() if mot else None
        for j, c in enumerate("ABCD"):
            if not mot: p = d.add_paragraph()
            r = p.add_run(f"{c}. "); r2 = p.add_run(f"Phương án {c} của câu {i+1}." + ("\t" if mot and c != "D" else ""))
            if kieu != "dam": r.bold = True
            if c == k and kieu == "do": r2.font.color.rgb = RGBColor(0xC0, 0, 0)
            if c == k and kieu == "gach": r.underline = True
            if c == k and kieu == "dam": r.bold = r2.bold = True
        if kieu == "dong": d.add_paragraph(["Đáp án: %s", "Chọn %s.", "Đáp án đúng là %s", "⇒ Chọn đáp án %s. Vì ý này đủ và đúng nhất."][i % 4] % k); d.add_paragraph("Lời giải: xem lại mục 1 trong sách giáo khoa.")
    d.add_paragraph("PHẦN II. TRẮC NGHIỆM ĐÚNG SAI")
    d.add_paragraph("Câu 1. Đọc các nhận định sau.")
    for y in "abcd": d.add_paragraph(f"{y}) Nhận định {y} của câu này.")
    if kieu == "dong": d.add_paragraph("Đáp án: Đ, S, S, Đ")
    d.add_paragraph("PHẦN III. TRẮC NGHIỆM TRẢ LỜI NGẮN")
    d.add_paragraph("Câu 1. Kết quả của phép tính là bao nhiêu?")
    if kieu == "dong": d.add_paragraph("Đáp án: 12,5")
    if kieu in ("bang", "doc", "ds", "tung"):
        d.add_paragraph("ĐÁP ÁN"); d.add_paragraph("PHẦN I")
        if kieu == "bang":
            for a in (0, 5):
                t = d.add_table(2, 6); t.cell(0, 0).text = "Câu"; t.cell(1, 0).text = "Đáp án"
                for j in range(5): t.cell(0, j + 1).text = str(a + j + 1); t.cell(1, j + 1).text = DUNG[a + j]
        if kieu == "doc":
            t = d.add_table(6, 4)
            for c, x in enumerate(["Câu", "Đáp án", "Câu", "Đáp án"]): t.cell(0, c).text = x
            for j in range(10): t.cell(j % 5 + 1, j // 5 * 2).text = str(j + 1); t.cell(j % 5 + 1, j // 5 * 2 + 1).text = DUNG[j]
        if kieu == "ds": d.add_paragraph("  ".join(f"{i+1}-{k}" for i, k in enumerate(DUNG)))
        if kieu == "tung":
            for i, k in enumerate(DUNG): d.add_paragraph(f"Câu {i+1}: {k}"); d.add_paragraph("Giải thích ngắn cho câu này.")
        d.add_paragraph("PHẦN II"); d.add_paragraph("Câu 1: a-Đ, b-S, c-S, d-Đ")
    return tai(d)

DOC = """async ([ten, b64]) => { const b = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); try { const q = await L360.ArenaImport.read(new File([b], ten)); return { q: q.map((x) => ({ type: x.type, key: x.key, opts: x.opts.length, o0: x.opts[0], exp: x.exp, warn: x.warn, part: x.part, no: x.no })), nguon: L360.ArenaImport.nguon(q) }; } catch (e) { return { loi: e.message }; } }"""
dat = truot = 0
def kt(ten, ok, them=""):
    global dat, truot
    dat, truot = dat + bool(ok), truot + (not ok)
    print(("ĐẠT   " if ok else "TRƯỢT ") + ten + ("" if ok else f"  → {them}"))

async def main():
    h = functools.partial(type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None}), directory=GOC)
    sv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); threading.Thread(target=sv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        br = await p.chromium.launch(); t = await br.new_page(accept_downloads=True)
        await t.goto(f"http://127.0.0.1:{sv.server_port}/arena.html?emu=1"); await t.wait_for_function("window.L360 && L360.ArenaImport")
        for k, ten in [("do", "tô đỏ"), ("gach", "gạch chân"), ("dam", "in đậm một phương án"), ("dong", "dòng “Đáp án: C”"), ("bang", "bảng ngang cuối đề"), ("doc", "bảng dọc cuối đề"), ("ds", "danh sách 1-A 2-B"), ("tung", "từng dòng “Câu 1: C”")]:
            r = await t.evaluate(DOC, [k + ".docx", de(k)])
            if r.get("loi"): kt(f"Word {ten}", False, r["loi"]); continue
            q = r["q"]; tn = [x for x in q if x["type"] == "mcq" and "PHẦN I." in x["part"]]; key = "".join("ABCD"[int(x["key"])] if x["key"] else "?" for x in tn)
            kt(f"Word {ten}: đủ 12 câu, đúng 10/10 đáp án, không câu nào phải xem lại", len(q) == 12 and key == DUNG and not any(x["warn"] for x in tn), f"{len(q)} câu, {key}, {[x['warn'] for x in tn]} nguồn {r['nguon']}")
            if k in ("dong", "bang", "doc", "ds", "tung"): kt(f"  … câu Đúng/Sai nhận 1001", q[10]["type"] == "tf" and q[10]["key"] == "1001", str(q[10]))
            if k == "dong": kt("  … trả lời ngắn thành câu điền, đáp án 12,5", q[11]["type"] == "dien" and q[11]["o0"] == "12,5", str(q[11])); kt("  … lời giải đi theo câu", all("sách giáo khoa" in x["exp"] for x in tn), tn[3]["exp"])
            if k == "tung": kt("  … lời giải trong mục đáp án đi theo câu", all("Giải thích ngắn" in x["exp"] or "cho câu này" in x["exp"] for x in tn), str([x["exp"] for x in tn][:2]))
        # Excel: đúng tệp mẫu do ứng dụng tạo ra
        x = await t.evaluate("""async () => { await L360.u.loadScript("js/vendor/xlsx.full.min.js"); const X = XLSX, wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([["Dạng", "Câu hỏi", "Phương án A", "Phương án B", "Phương án C", "Phương án D", "Đáp án", "Mức độ", "Thời gian", "Giải thích"], ["Trắc nghiệm", "Thủ đô của Việt Nam?", "Huế", "Hà Nội", "Đà Nẵng", "Cần Thơ", "B", "NB", 20, "Hà Nội là thủ đô."], ["Đúng/Sai", "Nhận định", "a", "b", "c", "d", "Đ,S,S,Đ", "TH", "", ""], ["Tự luận", "Nêu ý nghĩa.", "", "", "", "", "Đủ hai ý", "VD", "", ""]]), "CauHoi"); return X.write(wb, { type: "base64", bookType: "xlsx" }); }""")
        r = await t.evaluate(DOC, ["mau.xlsx", x]); q = r.get("q") or []
        kt("Excel mẫu: 3 câu, đáp án B, 1001, tự luận", len(q) == 3 and q[0]["key"] == "1" and q[1]["key"] == "1001" and q[2]["type"] == "essay", str(r)[:300])
        for ten, b in [("hong.docx", b"khong phai zip"), ("hong.xlsx", b"PK\x03\x04hong"), ("hong.pdf", b"%PDF-1.4 hong")]:
            r = await t.evaluate(DOC, [ten, base64.b64encode(b).decode()]); l = r.get("loi") or ""
            kt(f"{ten}: báo lỗi tiếng Việt, chỉ cách sửa", "Thầy cô" in l and "central" not in l, l or str(r)[:200])
        await br.close()
    sv.shutdown(); print(f"{dat}/{dat+truot} đạt"); sys.exit(1 if truot else 0)
asyncio.run(main())
